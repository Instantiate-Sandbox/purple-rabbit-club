import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

vi.mock('./scene/SearchScene', () => ({ default: () => <div>search scene</div> }));
vi.mock('./scene/ClubMap', () => ({ default: () => <div>club scene</div> }));
vi.mock('./scene/Hotel', () => ({ default: () => <div>hotel</div> }));

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as never);
});
afterEach(() => vi.restoreAllMocks());

function expectFooter() {
  const a = screen.getByRole('link', { name: 'An Instantiate app' });
  expect(a).toHaveAttribute('href', 'https://instantiate.com.au/apps');
}

test('footer is on every screen', async () => {
  const u = userEvent.setup();
  render(<App />);
  expectFooter(); // intro
  await u.click(screen.getByRole('button', { name: 'Skip' }));
  expectFooter(); // slot list
  await u.click(screen.getByRole('button', { name: 'New game' }));
  expectFooter(); // new game
  await u.type(screen.getByLabelText('Your name'), 'Robin');
  await u.click(screen.getByRole('button', { name: 'Start' }));
  expectFooter(); // map picker
  expect(screen.getByRole('complementary', { name: 'Instructions' })).toBeInTheDocument();
  await u.click(screen.getByRole('button', { name: 'Start' }));
  await screen.findByText('search scene');
  expectFooter(); // search
  expect(screen.getByText(/Press E or click when a rabbit glows/)).toBeInTheDocument();
});
test('WebGL fallback keeps the footer and has no instructions pane', () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  render(<App />);
  expectFooter();
  expect(screen.queryByRole('complementary', { name: 'Instructions' })).toBeNull();
});
