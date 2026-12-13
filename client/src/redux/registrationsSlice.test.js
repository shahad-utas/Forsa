import reducer, { registered, cancelled, attended, rated, clearRegistrations } from './registrationsSlice';

const init = () => reducer(undefined, { type: '@@init' });

test('registering twice for the same event counts once', () => {
  const s = reducer(reducer(init(), registered(2)), registered(2));
  expect(s.ids).toEqual([2]);
});

test('cancelling removes the registration, the attendance and the rating', () => {
  let s = [registered(2), attended(2), rated({ id: 2, stars: 4 })].reduce(reducer, init());
  expect(s.attended).toEqual([2]);
  expect(s.ratings[2]).toBe(4);
  s = reducer(s, cancelled(2));
  expect(s).toEqual({ ids: [], attended: [], ratings: {} });
});

test('attendance is recorded once', () => {
  const s = reducer(reducer(init(), attended(3)), attended(3));
  expect(s.attended).toEqual([3]);
});

test('clearRegistrations empties everything (used on log out)', () => {
  const s = reducer([registered(1), attended(1)].reduce(reducer, init()), clearRegistrations());
  expect(s).toEqual({ ids: [], attended: [], ratings: {} });
});
