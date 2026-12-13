import reducer, { setQuery, setCategory, setSort, seatTaken, seatFreed, selectFilteredEvents, selectCategories } from './eventsSlice';
import locationReducer from './locationSlice';

const init = () => reducer(undefined, { type: '@@init' });
const stateOf = (events, coords = null) => ({ events, location: { ...locationReducer(undefined, { type: '@@init' }), coords } });
const ids = (state) => selectFilteredEvents(state).map((e) => e.id);

test('starts with the sample events', () => {
  expect(init().list).toHaveLength(6);
});

test('search matches title, place and skills, ignoring capital letters', () => {
  expect(ids(stateOf(reducer(init(), setQuery('PYTHON'))))).toEqual([1, 5]);
  expect(ids(stateOf(reducer(init(), setQuery('figma'))))).toEqual([4]);
});

test('category filter keeps only that type', () => {
  expect(ids(stateOf(reducer(init(), setCategory('Training')))).sort()).toEqual([4, 6]);
  expect(selectCategories(stateOf(init()))).toContain('Internship');
});

test('search with no match gives an empty list', () => {
  expect(ids(stateOf(reducer(init(), setQuery('zzzz'))))).toEqual([]);
});

test('default order is soonest first, and "seats" puts the most free seats first', () => {
  expect(ids(stateOf(init()))[0]).toBe(1);
  expect(ids(stateOf(reducer(init(), setSort('seats'))))[0]).toBe(3);
});

test('a taken seat is counted, and a full event never goes over capacity', () => {
  let s = reducer(init(), seatTaken(1));
  expect(s.list.find((e) => e.id === 1).registered).toBe(25);
  s = reducer(init(), seatTaken(4)); // event 4 is already full
  expect(s.list.find((e) => e.id === 4).registered).toBe(25);
});

test('a freed seat is counted and never goes below zero', () => {
  const s = reducer(init(), seatFreed(1));
  expect(s.list.find((e) => e.id === 1).registered).toBe(23);
});

test('with a location every event gets a distance and "near" sorts by it', () => {
  const muscat = { lat: 23.588, lng: 58.3829 };
  const list = selectFilteredEvents(stateOf(reducer(init(), setSort('near')), muscat));
  expect(list[0].id).toBe(5); // the internship in Muscat is the closest one
  expect(list.every((e) => typeof e.distanceKm === 'number')).toBe(true);
});

test('"near" without a location falls back to the date order', () => {
  expect(ids(stateOf(reducer(init(), setSort('near'))))[0]).toBe(1);
});
