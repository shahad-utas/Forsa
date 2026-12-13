import { createSlice, createSelector, nanoid } from '@reduxjs/toolkit';

export const CATEGORIES = ['Technology', 'Arts & Design', 'Sports', 'Community Service', 'Business', 'Culture'];

// Temporary data. Later this can be replaced with an API call (createAsyncThunk).
const initialClubs = [
  { id: 'c1', name: 'Code Club', category: 'Technology', about: 'Weekly coding sessions, hackathon prep and project teams for all levels.', president: 'Khalid', members: 42 },
  { id: 'c2', name: 'Design Collective', category: 'Arts & Design', about: 'UI/UX, graphic design and portfolio reviews with student mentors.', president: 'Aisha', members: 31 },
  { id: 'c3', name: 'Volunteers United', category: 'Community Service', about: 'Organises campus and community volunteering days.', president: 'Salem', members: 58 },
  { id: 'c4', name: 'Entrepreneurs Circle', category: 'Business', about: 'Startup talks, pitch practice and meetups with local founders.', president: 'Maryam', members: 27 },
];

const clubsSlice = createSlice({
  name: 'clubs',
  initialState: { clubs: initialClubs, requests: [], joined: [] },
  reducers: {
    toggleJoin: (s, a) => { s.joined = s.joined.includes(a.payload) ? s.joined.filter((x) => x !== a.payload) : [...s.joined, a.payload]; },
    submitRequest: {
      reducer: (s, a) => { s.requests.unshift(a.payload); },
      prepare: (data) => ({ payload: { id: nanoid(), status: 'Pending', submittedAt: new Date().toISOString(), ...data } }),
    },
    withdrawRequest: (s, a) => { s.requests = s.requests.filter((r) => !(r.id === a.payload && r.status === 'Pending')); },
    // Demo only: stands in for the university's student-affairs office approving the request.
    approveRequest: (s, a) => {
      const r = s.requests.find((x) => x.id === a.payload);
      if (!r || r.status !== 'Pending') return;
      r.status = 'Approved';
      s.clubs.push({ id: r.id, name: r.name, category: r.category, about: r.purpose, president: r.founder, members: r.members, founded: true });
      if (!s.joined.includes(r.id)) s.joined.push(r.id);
    },
  },
});
export const { toggleJoin, submitRequest, withdrawRequest, approveRequest } = clubsSlice.actions;

// clubs with the member count including the current student if they joined
export const selectClubs = createSelector((s) => s.clubs.clubs, (s) => s.clubs.joined, (clubs, joined) =>
  clubs.map((c) => {
    const isMember = joined.includes(c.id);
    return { ...c, isMember, count: c.members + (isMember && !c.founded ? 1 : 0) };
  }));

export default clubsSlice.reducer;
