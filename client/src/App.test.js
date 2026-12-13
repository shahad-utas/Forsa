import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import App from './App';

beforeEach(() => {
  // no server in the test: every request fails, the app must still render
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
});

test('the home page renders the brand and the main navigation', () => {
  render(<Provider store={store}><App /></Provider>);
  expect(screen.getAllByText(/forsa/i).length).toBeGreaterThan(0);
  expect(screen.getAllByRole('link', { name: /events/i }).length).toBeGreaterThan(0);
});
