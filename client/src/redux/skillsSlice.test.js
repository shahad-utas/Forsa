import reducer, { toggleSkill, setSkills, selectMatches, selectAllSkills } from './skillsSlice';
import eventsReducer from './eventsSlice';

const init = () => reducer(undefined, { type: '@@init' });
const stateOf = (skills) => ({ events: eventsReducer(undefined, { type: '@@init' }), skills });
const match = (state, id) => selectMatches(state).find((e) => e.id === id);

test('toggling a skill adds it and a second toggle removes it', () => {
  const on = reducer(init(), toggleSkill('Python'));
  expect(on.mine).toEqual(['Python']);
  expect(reducer(on, toggleSkill('Python')).mine).toEqual([]);
});

test('setSkills replaces the list (used when a student logs in)', () => {
  expect(reducer(init(), setSkills(['SQL', 'Figma'])).mine).toEqual(['SQL', 'Figma']);
});

test('the skill list is built from the events, without duplicates', () => {
  const all = selectAllSkills(stateOf(init()));
  expect(all).toContain('Python');
  expect(new Set(all).size).toBe(all.length);
});

test('match percentage counts the skills the student already has', () => {
  const s = stateOf({ mine: ['Python'] });
  expect(match(s, 1).pct).toBe(50); // Python + Data Analysis
  expect(match(s, 1).missing).toEqual(['Data Analysis']);
  expect(match(s, 3).pct).toBe(0);
});

test('with all required skills the match is 100 and best matches come first', () => {
  const s = stateOf({ mine: ['Figma', 'UI/UX'] });
  expect(match(s, 4).pct).toBe(100);
  expect(selectMatches(s)[0].id).toBe(4);
});
