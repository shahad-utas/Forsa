import { createSlice, createSelector, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from './api';
import { distanceKm, hasCoords } from '../utils/geo';

// Sample data shown only if the server is offline. The real events live in MongoDB (GET /events).
const initialEvents = [
  { id: 1, lat: 24.3491, lng: 56.7047, type: 'Workshop', title: 'AI & Machine Learning Workshop', place: 'Engineering Building, Room 101', date: '2026-11-20', capacity: 30, registered: 24, skills: ['Python', 'Data Analysis'], about: 'A hands-on day building your first machine learning model with real student data.' },
  { id: 2, lat: 24.3482, lng: 56.7059, type: 'Competition', title: 'Startup Pitch Competition', place: 'Innovation Hub, Main Campus', date: '2026-11-25', capacity: 80, registered: 41, skills: ['Public Speaking', 'Project Planning'], about: 'Pitch your idea to a panel of founders and investors. Teams of up to four.' },
  { id: 3, lat: 24.3478, lng: 56.7036, type: 'Career Fair', title: 'Career Fair 2026', place: 'University Hall, Main Auditorium', date: '2026-12-02', capacity: 300, registered: 120, skills: ['Communication', 'Networking'], about: 'Meet hiring teams from local and regional companies and drop off your CV.' },
  { id: 4, lat: 24.3487, lng: 56.7052, type: 'Training', title: 'Figma UI/UX Bootcamp', place: 'Design Lab, Block C', date: '2026-12-09', capacity: 25, registered: 25, skills: ['Figma', 'UI/UX'], about: 'Two days from wireframe to clickable prototype, with a mentor reviewing your work.' },
  { id: 5, lat: 23.588, lng: 58.3829, type: 'Internship', external: true, title: 'Junior Data Analyst Internship', place: 'External: Muscat (hybrid)', date: '2027-01-15', capacity: 5, registered: 2, skills: ['SQL', 'Python', 'Data Analysis'], about: 'An 8-week paid internship with a partner company. Apply through FORSA.' },
  { id: 6, lat: 24.348, lng: 56.7041, type: 'Training', title: 'Leadership Training Camp', place: 'Student Center', date: '2027-01-22', capacity: 40, registered: 18, skills: ['Leadership', 'Teamwork', 'Public Speaking'], about: 'Weekend camp on leading teams, running meetings and giving feedback.' },
];

export const fetchEvents = createAsyncThunk('events/fetch', async (_, { rejectWithValue }) => {
  try { return (await api('/events')).events; } catch (e) { return rejectWithValue(e.message); }
});

const eventsSlice = createSlice({
  name: 'events',
  initialState: { list: initialEvents, query: '', category: 'All', sort: 'date', offline: false },
  reducers: {
    setQuery: (s, a) => { s.query = a.payload; },
    setCategory: (s, a) => { s.category = a.payload; },
    setSort: (s, a) => { s.sort = a.payload; },
    seatTaken: (s, a) => { const e = s.list.find((x) => x.id === a.payload); if (e && e.registered < e.capacity) e.registered += 1; },
    seatFreed: (s, a) => { const e = s.list.find((x) => x.id === a.payload); if (e && e.registered > 0) e.registered -= 1; },
  },
  extraReducers: (b) => {
    b.addCase(fetchEvents.fulfilled, (s, a) => { s.offline = false; s.list = a.payload; })
     .addCase(fetchEvents.rejected, (s) => { s.offline = true; });
  },
});

export const { setQuery, setCategory, setSort, seatTaken, seatFreed } = eventsSlice.actions;

const root = (s) => s.events;
export const selectCategories = createSelector(root, (e) => ['All', ...new Set(e.list.map((x) => x.type))]);
// location is optional: with it every event also gets distanceKm and "near" sorting works
export const selectFilteredEvents = createSelector(root, (s) => s.location?.coords, ({ list, query, category, sort }, coords) => {
  const q = query.trim().toLowerCase();
  const out = list
    .filter((e) => (category === 'All' || e.type === category) &&
      (!q || [e.title, e.type, e.place, ...e.skills].some((t) => t.toLowerCase().includes(q))))
    .map((e) => (coords && hasCoords(e) ? { ...e, distanceKm: distanceKm(coords, e) } : e));
  const byDate = (a, b) => a.date.localeCompare(b.date);
  const bySeats = (a, b) => (b.capacity - b.registered) - (a.capacity - a.registered);
  const byNear = (a, b) => (a.distanceKm ?? 1e9) - (b.distanceKm ?? 1e9);
  return out.sort(sort === 'seats' ? bySeats : sort === 'near' && coords ? byNear : byDate);
});

export default eventsSlice.reducer;
