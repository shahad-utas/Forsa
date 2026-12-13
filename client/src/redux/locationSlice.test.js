import reducer, { locateMe, locateByIp, clearLocation } from './locationSlice';

const init = () => reducer(undefined, { type: '@@init' });

test('location starts empty', () => {
  expect(init()).toEqual({ coords: null, source: null, label: '', status: 'idle', error: null });
});

test('a position from the browser is stored as precise (gps)', () => {
  const s = reducer(init(), { type: locateMe.fulfilled.type, payload: { lat: 24.3, lng: 56.7 } });
  expect(s.coords).toEqual({ lat: 24.3, lng: 56.7 });
  expect(s.source).toBe('gps');
  expect(s.status).toBe('succeeded');
});

test('a position from the IP service is stored with its source and place name', () => {
  const s = reducer(init(), { type: locateByIp.fulfilled.type, payload: { lat: 24.35, lng: 56.71, source: 'ip', label: 'Sohar, Oman' } });
  expect(s.coords).toEqual({ lat: 24.35, lng: 56.71 });
  expect(s.source).toBe('ip');
  expect(s.label).toBe('Sohar, Oman');
});

test('a failed lookup shows the message and keeps no position', () => {
  const s = reducer(init(), { type: locateMe.rejected.type, payload: 'Location is blocked.', error: {} });
  expect(s.coords).toBeNull();
  expect(s.error).toBe('Location is blocked.');
  expect(s.status).toBe('failed');
});

test('clearLocation forgets the position and its source', () => {
  const found = reducer(init(), { type: locateByIp.fulfilled.type, payload: { lat: 1, lng: 2, source: 'ip', label: 'X' } });
  expect(reducer(found, clearLocation())).toEqual(init());
});
