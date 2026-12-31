import { render, screen } from '@testing-library/react';
import App from './App';

afterEach(() => vi.restoreAllMocks());

test('shows the WebGL fallback and footer when WebGL is missing', () => {
  render(<App />);
  expect(screen.getByRole('alert')).toBeInTheDocument();
  expect(screen.getByText('An Instantiate app')).toBeInTheDocument();
});

test('renders the title once WebGL is available', () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as never);
  localStorage.clear();
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Purple Rabbit Club' })).toBeInTheDocument();
});
