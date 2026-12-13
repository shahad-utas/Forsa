import reducer, { loginUser, registerUser, updateProfile, logout, clearError } from './authSlice';

const init = () => reducer(undefined, { type: '@@init' });
const user = { _id: '1', name: 'Aisha', email: 'a@b.c' };

beforeEach(() => localStorage.clear());

test('a successful login stores the user and the token', () => {
  const s = reducer(init(), { type: loginUser.fulfilled.type, payload: { user, token: 'tok' } });
  expect(s.user).toEqual(user);
  expect(s.status).toBe('succeeded');
  expect(localStorage.getItem('forsaToken')).toBe('tok');
});

test('a failed login keeps the user empty and shows the message', () => {
  const s = reducer(init(), { type: loginUser.rejected.type, payload: 'Wrong email or password.', error: {} });
  expect(s.user).toBeNull();
  expect(s.status).toBe('failed');
  expect(s.error).toBe('Wrong email or password.');
});

test('registering logs the new student in', () => {
  const s = reducer(init(), { type: registerUser.fulfilled.type, payload: { user, token: 't2' } });
  expect(s.user.name).toBe('Aisha');
});

test('saving the profile updates the user without touching the token', () => {
  localStorage.setItem('forsaToken', 'keep');
  const s = reducer(init(), { type: updateProfile.fulfilled.type, payload: { ...user, city: 'Sohar' } });
  expect(s.user.city).toBe('Sohar');
  expect(localStorage.getItem('forsaToken')).toBe('keep');
});

test('logout clears the user and the token', () => {
  const logged = reducer(init(), { type: loginUser.fulfilled.type, payload: { user, token: 'tok' } });
  const s = reducer(logged, logout());
  expect(s.user).toBeNull();
  expect(localStorage.getItem('forsaToken')).toBeNull();
});

test('clearError resets the error', () => {
  const failed = reducer(init(), { type: loginUser.rejected.type, payload: 'x', error: {} });
  expect(reducer(failed, clearError()).error).toBeNull();
});
