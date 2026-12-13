import { createSlice, createSelector } from '@reduxjs/toolkit';
import { api } from './api';

// "mine" is saved on the student's profile in MongoDB when they are logged in.
const skillsSlice = createSlice({
  name: 'skills',
  initialState: { mine: [] },
  reducers: {
    toggleSkill: (s, a) => { s.mine = s.mine.includes(a.payload) ? s.mine.filter((x) => x !== a.payload) : [...s.mine, a.payload]; },
    setSkills: (s, a) => { s.mine = a.payload; },
  },
});
export const { toggleSkill, setSkills } = skillsSlice.actions;

export const toggleSkillSaved = (skill) => async (dispatch, getState) => {
  dispatch(toggleSkill(skill));
  const user = getState().auth.user;
  if (!user) return;
  try { await api(`/users/${user._id}`, { method: 'PUT', body: { skills: getState().skills.mine } }); } catch { /* kept locally; saved on next change */ }
};

export const selectAllSkills = createSelector((s) => s.events.list, (l) => [...new Set(l.flatMap((e) => e.skills))].sort());
// every event with the skills the student has / is missing, best match first
export const selectMatches = createSelector((s) => s.events.list, (s) => s.skills.mine, (list, mine) =>
  list.map((e) => {
    const have = e.skills.filter((k) => mine.includes(k));
    return { ...e, have, missing: e.skills.filter((k) => !mine.includes(k)), pct: Math.round((have.length / e.skills.length) * 100) };
  }).sort((a, b) => b.pct - a.pct));

export default skillsSlice.reducer;
