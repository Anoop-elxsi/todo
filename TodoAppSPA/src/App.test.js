import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Add a task heading', () => {
  render(<App />);
  const heading = screen.getByRole('heading', { name: /add a task/i });
  expect(heading).toBeInTheDocument();
});

test('renders filter controls', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: /all/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /active/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /completed/i })).toBeInTheDocument();
});
