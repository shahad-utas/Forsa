import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';
import { api } from './api';
import { fetchEvents } from './eventsSlice';

// Organizer module: manage events and see signups, attendance and feedback (saved in MongoDB).
export const fetchStats = createAsyncThunk('organizer/stats', async (_, { rejectWithValue }) => {
  try { return (await api('/organizer/stats')).stats; } catch (e) { return rejectWithValue(e.message); }
});

export const saveEvent = createAsyncThunk('organizer/save', async ({ id, ...body }, { dispatch, rejectWithValue }) => {
  try {
    await api(id ? `/events/${id}` : '/events', { method: id ? 'PUT' : 'POST', body });
    await dispatch(fetchEvents());
    dispatch(fetchStats());
    return true;
  } catch (e) { return rejectWithValue(e.message); }
});

export const deleteEvent = createAsyncThunk('organizer/delete', async (id, { dispatch, rejectWithValue }) => {
  try {
    await api(`/events/${id}`, { method: 'DELETE' });
    await dispatch(fetchEvents());
    dispatch(fetchStats());
    return id;
  } catch (e) { return rejectWithValue(e.message); }
});

const organizerSlice = createSlice({
  name: 'organizer',
  initialState: { stats: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchStats.fulfilled, (s, a) => { s.stats = a.payload; });
    [saveEvent, deleteEvent].forEach((t) => {
      b.addCase(t.pending, (s) => { s.status = 'saving'; s.error = null; })
       .addCase(t.fulfilled, (s) => { s.status = 'idle'; })
       .addCase(t.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload || a.error.message; });
    });
  },
});

// every event with its signups, attendance and rating
export const selectOrganizerRows = createSelector((s) => s.events.list, (s) => s.organizer.stats, (list, stats) =>
  list.map((e) => {
    const x = stats.find((r) => r.eventId === e.id);
    return { ...e, signups: x?.registered ?? 0, attended: x?.attended ?? 0, ratings: x?.ratings ?? 0, avgRating: x?.avgRating ?? null };
  })
);

export const selectOrganizerSummary = createSelector(selectOrganizerRows, (rows) => {
  const signups = rows.reduce((n, r) => n + r.signups, 0);
  const attended = rows.reduce((n, r) => n + r.attended, 0);
  const ratings = rows.reduce((n, r) => n + r.ratings, 0);
  const stars = rows.reduce((n, r) => n + (r.avgRating ?? 0) * r.ratings, 0);
  return {
    events: rows.length, signups, attended,
    attendanceRate: signups ? Math.round((attended / signups) * 100) : 0,
    avgRating: ratings ? Math.round((stars / ratings) * 10) / 10 : null,
  };
});

export default organizerSlice.reducer;
