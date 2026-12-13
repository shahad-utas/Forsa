import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from './api';
import { seatTaken, seatFreed, fetchEvents } from './eventsSlice';

// Registrations, attendance and feedback are saved in MongoDB (collection "registrations").
export const loadRegistrations = createAsyncThunk('registrations/load', async (userId, { rejectWithValue }) => {
  try { return (await api(`/registrations/${userId}`)).registrations; } catch (e) { return rejectWithValue(e.message); }
});

const registrationsSlice = createSlice({
  name: 'registrations',
  initialState: { ids: [], attended: [], ratings: {} },
  reducers: {
    registered: (s, a) => { if (!s.ids.includes(a.payload)) s.ids.push(a.payload); },
    cancelled: (s, a) => { s.ids = s.ids.filter((i) => i !== a.payload); s.attended = s.attended.filter((i) => i !== a.payload); delete s.ratings[a.payload]; },
    attended: (s, a) => { if (!s.attended.includes(a.payload)) s.attended.push(a.payload); },
    rated: (s, a) => { s.ratings[a.payload.id] = a.payload.stars; },
    clearRegistrations: () => ({ ids: [], attended: [], ratings: {} }),
  },
  extraReducers: (b) => {
    b.addCase(loadRegistrations.fulfilled, (s, a) => {
      s.ids = a.payload.map((r) => r.eventId);
      s.attended = a.payload.filter((r) => r.attended).map((r) => r.eventId);
      s.ratings = Object.fromEntries(a.payload.filter((r) => r.rating).map((r) => [r.eventId, r.rating]));
    });
  },
});
export const { registered, cancelled, attended, rated, clearRegistrations } = registrationsSlice.actions;

// if the server refuses a change, reload the truth from the database
const resync = (dispatch, getState) => {
  dispatch(fetchEvents());
  const u = getState().auth.user;
  if (u) dispatch(loadRegistrations(u._id));
};

export const toggleRegistration = (event) => async (dispatch, getState) => {
  const user = getState().auth.user;
  if (!user) return;
  const isReg = getState().registrations.ids.includes(event.id);
  if (!isReg && event.registered >= event.capacity) return;
  if (isReg) { dispatch(cancelled(event.id)); dispatch(seatFreed(event.id)); } else { dispatch(registered(event.id)); dispatch(seatTaken(event.id)); }
  try {
    if (isReg) await api(`/registrations/${user._id}/${event.id}`, { method: 'DELETE' });
    else await api('/registrations', { method: 'POST', body: { userId: user._id, eventId: event.id } });
  } catch { resync(dispatch, getState); }
};

export const checkIn = (id) => async (dispatch, getState) => {
  const user = getState().auth.user;
  if (!user) return;
  dispatch(attended(id));
  try { await api(`/registrations/${user._id}/${id}/attend`, { method: 'PATCH' }); } catch { resync(dispatch, getState); }
};

export const rateEvent = ({ id, stars }) => async (dispatch, getState) => {
  const user = getState().auth.user;
  if (!user) return;
  dispatch(rated({ id, stars }));
  try { await api(`/registrations/${user._id}/${id}/rate`, { method: 'PATCH', body: { stars } }); } catch { resync(dispatch, getState); }
};

export default registrationsSlice.reducer;
