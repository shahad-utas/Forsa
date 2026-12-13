import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from './api';

const read = () => { try { return JSON.parse(localStorage.getItem('forsaUser')); } catch { return null; } };
const persist = (u) => { try { u ? localStorage.setItem('forsaUser', JSON.stringify(u)) : localStorage.removeItem('forsaUser'); } catch { /* storage unavailable */ } };
const saveToken = (t) => { try { t ? localStorage.setItem('forsaToken', t) : localStorage.removeItem('forsaToken'); } catch { /* storage unavailable */ } };
const run = (fn) => async (arg, { rejectWithValue }) => { try { return await fn(arg); } catch (e) { return rejectWithValue(e.message); } };

export const loginUser = createAsyncThunk('auth/login', run(async (c) => api('/login', { method: 'POST', body: c })));
export const registerUser = createAsyncThunk('auth/register', run(async (d) => api('/registerUser', { method: 'POST', body: d })));
export const updateProfile = createAsyncThunk('auth/updateProfile', run(async ({ id, ...rest }) => (await api(`/users/${id}`, { method: 'PUT', body: rest })).user));

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: read(), status: 'idle', error: null },
  reducers: {
    logout: (s) => { s.user = null; s.status = 'idle'; s.error = null; persist(null); saveToken(null); },
    clearError: (s) => { s.error = null; s.status = 'idle'; },
  },
  extraReducers: (b) => {
    [loginUser, registerUser, updateProfile].forEach((t) => {
      b.addCase(t.pending, (s) => { s.status = 'loading'; s.error = null; })
       .addCase(t.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload || a.error.message; });
    });
    // login and register return { user, token }; saving the profile returns just the user
    [loginUser, registerUser].forEach((t) => {
      b.addCase(t.fulfilled, (s, a) => { s.status = 'succeeded'; s.user = a.payload.user; persist(a.payload.user); saveToken(a.payload.token); });
    });
    b.addCase(updateProfile.fulfilled, (s, a) => { s.status = 'succeeded'; s.user = a.payload; persist(a.payload); });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
