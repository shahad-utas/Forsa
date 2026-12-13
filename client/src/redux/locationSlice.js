import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from './api';

// Two ways to find the student, both kept in memory only (never saved):
//  1) GPS/Wi-Fi from the browser (precise, needs permission)
//  2) IP address through our RESTful endpoint GET /location, which calls a geolocation API (approximate, city level)
const byIp = async () => {
  const d = await api('/location');
  return { lat: d.lat, lng: d.lng, source: 'ip', label: [d.city, d.country].filter(Boolean).join(', ') };
};

const byGps = () => new Promise((resolve, reject) => {
  if (!navigator.geolocation) return reject(new Error('unsupported'));
  navigator.geolocation.getCurrentPosition(
    (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, source: 'gps', label: '' }),
    reject,
    { timeout: 10000, maximumAge: 300000 }
  );
});

export const locateByIp = createAsyncThunk('location/ip', async (_, { rejectWithValue }) => {
  try { return await byIp(); } catch (e) { return rejectWithValue(e.message); }
});

// GPS first; if it is blocked or unavailable, fall back to the IP service
export const locateMe = createAsyncThunk('location/locate', async (_, { rejectWithValue }) => {
  try {
    return await byGps();
  } catch (gpsError) {
    try {
      return await byIp();
    } catch {
      return rejectWithValue(gpsError?.code === 1
        ? 'Location is blocked. Allow it from the lock icon in the address bar, then try again.'
        : 'Could not find your location. Try again.');
    }
  }
});

const initial = { coords: null, source: null, label: '', status: 'idle', error: null };

const locationSlice = createSlice({
  name: 'location',
  initialState: initial,
  reducers: { clearLocation: () => initial },
  extraReducers: (b) => {
    [locateMe, locateByIp].forEach((t) => {
      b.addCase(t.pending, (s) => { s.status = 'loading'; s.error = null; })
       .addCase(t.fulfilled, (s, a) => {
         s.status = 'succeeded';
         s.coords = { lat: a.payload.lat, lng: a.payload.lng };
         s.source = a.payload.source ?? 'gps';
         s.label = a.payload.label ?? '';
       })
       .addCase(t.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload || a.error.message; });
    });
  },
});
export const { clearLocation } = locationSlice.actions;
export default locationSlice.reducer;
