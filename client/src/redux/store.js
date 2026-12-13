import { configureStore } from '@reduxjs/toolkit';
import eventsReducer from './eventsSlice';
import authReducer from './authSlice';
import skillsReducer from './skillsSlice';
import registrationsReducer from './registrationsSlice';
import clubsReducer from './clubsSlice';
import locationReducer from './locationSlice';
import organizerReducer from './organizerSlice';


const STORAGE_KEY = 'forsaReduxData';
const DATA_TTL = 24 * 60 * 60 * 1000;

const readSavedData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return undefined;

    const { state, lastUpdated } = JSON.parse(saved);
    if (!state || !Number.isFinite(lastUpdated) || Date.now() - lastUpdated >= DATA_TTL) {
      localStorage.removeItem(STORAGE_KEY);
      return undefined;
    }

    return state;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return undefined;
  }
};

const savedData = readSavedData();
const initialData = savedData && {
  ...savedData,
  events: { ...eventsReducer(undefined, { type: '@@init' }), ...savedData.events },
  skills: { ...skillsReducer(undefined, { type: '@@init' }), ...savedData.skills },
  registrations: { ...registrationsReducer(undefined, { type: '@@init' }), ...savedData.registrations },
  clubs: { ...clubsReducer(undefined, { type: '@@init' }), ...savedData.clubs },
};

export const store = configureStore({
  reducer: { events: eventsReducer, auth: authReducer, skills: skillsReducer, registrations: registrationsReducer, clubs: clubsReducer, location: locationReducer, organizer: organizerReducer },
  preloadedState: initialData,
});

const getPersistedData = (state) => ({
  events: { list: state.events.list },
  skills: state.skills,
  registrations: state.registrations,
  clubs: state.clubs,
});

let lastSavedData = initialData ? JSON.stringify(getPersistedData(store.getState())) : null;

store.subscribe(() => {
  const data = getPersistedData(store.getState());
  const serializedData = JSON.stringify(data);
  if (serializedData === lastSavedData) return;

  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: data, lastUpdated: Date.now() }));
    lastSavedData = serializedData;
  } catch {
    // Keep the app usable when browser storage is unavailable or full.
  }
});
