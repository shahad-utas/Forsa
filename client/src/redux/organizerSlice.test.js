import reducer, { fetchStats, saveEvent, selectOrganizerRows, selectOrganizerSummary } from './organizerSlice';
import eventsReducer from './eventsSlice';

const init = () => reducer(undefined, { type: '@@init' });
const stateOf = (stats) => ({ events: eventsReducer(undefined, { type: '@@init' }), organizer: { ...init(), stats } });
const stats = [
  { eventId: 1, registered: 4, attended: 2, ratings: 2, avgRating: 4.5 },
  { eventId: 2, registered: 4, attended: 2, ratings: 0, avgRating: null },
];

test('the numbers from the server are stored', () => {
  expect(reducer(init(), { type: fetchStats.fulfilled.type, payload: stats }).stats).toHaveLength(2);
});

test('each event gets its signups, attendance and rating; events without numbers get zeros', () => {
  const rows = selectOrganizerRows(stateOf(stats));
  const one = rows.find((r) => r.id === 1);
  expect(one.signups).toBe(4);
  expect(one.attended).toBe(2);
  expect(one.avgRating).toBe(4.5);
  const three = rows.find((r) => r.id === 3);
  expect(three.signups).toBe(0);
  expect(three.avgRating).toBeNull();
});

test('the summary adds everything up', () => {
  const sum = selectOrganizerSummary(stateOf(stats));
  expect(sum.events).toBe(6);
  expect(sum.signups).toBe(8);
  expect(sum.attended).toBe(4);
  expect(sum.attendanceRate).toBe(50);
  expect(sum.avgRating).toBe(4.5);
});

test('with no numbers the rate is 0 and the rating is empty', () => {
  const sum = selectOrganizerSummary(stateOf([]));
  expect(sum.attendanceRate).toBe(0);
  expect(sum.avgRating).toBeNull();
});

test('a failed save shows the message and a new save clears it', () => {
  const failed = reducer(init(), { type: saveEvent.rejected.type, payload: 'Date must look like 2027-02-15.', error: {} });
  expect(failed.status).toBe('failed');
  expect(failed.error).toBe('Date must look like 2027-02-15.');
  expect(reducer(failed, { type: saveEvent.pending.type }).error).toBeNull();
});
