import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { listSlots, loadSlot } from './logic/save';

vi.mock('./scene/SearchScene', () => ({
  default: (p: { hidden: string[]; onAdopt: (t: string) => void }) => (
    <div>{p.hidden.map((t) => <button key={t} onClick={() => p.onAdopt(t)}>find {t}</button>)}</div>
  ),
}));
vi.mock('./scene/ClubMap', () => ({
  default: (p: { inClub: string[]; onCaught: (t: string) => void }) => (
    <div>{p.inClub.map((t) => <button key={t} onClick={() => p.onCaught(t)}>catch {t}</button>)}</div>
  ),
}));
vi.mock('./scene/Hotel', () => ({ default: () => <div>hotel</div> }));

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as never);
});
afterEach(() => vi.restoreAllMocks());

test('full loop: new game, search, care, club, win, reload restores', async () => {
  const u = userEvent.setup();
  const first = render(<App />);
  await u.click(screen.getByRole('button', { name: 'Skip' }));
  await u.click(screen.getByRole('button', { name: 'New game' }));
  await u.type(screen.getByLabelText('Your name'), 'Robin');
  await u.click(screen.getByRole('button', { name: 'Start' }));
  // map picker -> search
  await u.click(screen.getByRole('button', { name: 'Start' }));
  expect(await screen.findByText(/Move: W A S D/)).toBeInTheDocument(); // controls hint on first search
  for (const t of ['basic', 'normal', 'epic']) await u.click(await screen.findByRole('button', { name: `find ${t}` }));
  // care
  const pet = await screen.findByRole('button', { name: /Pet/ });
  for (let i = 0; i < 12; i++) await u.click(screen.getByRole('button', { name: /Pet/ }));
  expect(pet).toBeDefined();
  // club
  for (const t of ['basic', 'normal', 'epic']) await u.click(await screen.findByRole('button', { name: `catch ${t}` }));
  expect(await screen.findByText(/You did it/)).toBeInTheDocument();
  const slotId = listSlots().slots[0].id;
  expect(loadSlot(slotId)).toMatchObject({ coins: 5, phase: 'result', name: 'Robin' });

  first.unmount();
  render(<App />);
  const row = screen.getByText('Robin').closest('li')!;
  await u.click(within(row).getByRole('button', { name: 'Resume' }));
  expect(await screen.findByText(/You did it/)).toBeInTheDocument();
  expect(screen.getByText('5')).toBeInTheDocument();
  await u.click(screen.getByRole('button', { name: 'Continue' }));
  expect(await screen.findByText('Rabbit hotel')).toBeInTheDocument();
});

test('Esc opens the menu and Resume closes it', async () => {
  const u = userEvent.setup();
  render(<App />);
  await u.click(screen.getByRole('button', { name: 'Skip' }));
  await u.click(screen.getByRole('button', { name: 'New game' }));
  await u.click(screen.getByRole('button', { name: 'Start' }));
  await u.keyboard('{Escape}');
  expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument();
  await u.click(screen.getByRole('button', { name: 'Resume' }));
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('intro is shown once only', async () => {
  const u = userEvent.setup();
  const a = render(<App />);
  expect(screen.getByRole('region', { name: 'Introduction' })).toBeInTheDocument();
  await u.click(screen.getByRole('button', { name: 'Skip' }));
  a.unmount();
  render(<App />);
  expect(screen.queryByRole('region', { name: 'Introduction' })).toBeNull();
  expect(screen.getByRole('button', { name: 'New game' })).toBeInTheDocument();
});

async function toClub(u: ReturnType<typeof userEvent.setup>) {
  await u.click(screen.getByRole('button', { name: 'Skip' }));
  await u.click(screen.getByRole('button', { name: 'New game' }));
  await u.type(screen.getByLabelText('Your name'), 'Robin');
  await u.click(screen.getByRole('button', { name: 'Start' }));
  await u.click(screen.getByRole('button', { name: 'Start' }));
  for (const t of ['basic', 'normal', 'epic']) await u.click(await screen.findByRole('button', { name: `find ${t}` }));
  await screen.findByRole('button', { name: /Pet/ });
  for (let i = 0; i < 12; i++) await u.click(screen.getByRole('button', { name: /Pet/ }));
  await screen.findByRole('button', { name: 'catch basic' });
}

test('club: Leave party visible, catch toast, leave after one catch, continue searches', async () => {
  const u = userEvent.setup();
  render(<App />);
  await toClub(u);
  expect(screen.getByRole('button', { name: 'Leave party' })).toBeEnabled();
  expect(screen.getByText(/leave the party any time/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Instantiate/ })).toBeInTheDocument();
  await u.click(screen.getByRole('button', { name: 'catch basic' }));
  expect(screen.getByRole('status')).toHaveTextContent('Caught! 1 of 3 rescued');
  await u.click(screen.getByRole('button', { name: 'catch normal' }));
  expect(screen.getByRole('status')).toHaveTextContent('Caught! 2 of 3 rescued');
  await u.click(screen.getByRole('button', { name: 'Leave party' }));
  expect(await screen.findByText(/Nearly there/)).toBeInTheDocument();
  await u.click(screen.getByRole('button', { name: 'Continue' }));
  expect(await screen.findByRole('button', { name: /find epic/ })).toBeInTheDocument();
});

test('club: catching the last rabbit goes to result without errors; continue goes to care', async () => {
  const err = vi.spyOn(console, 'error').mockImplementation(() => {});
  const u = userEvent.setup();
  render(<App />);
  await toClub(u);
  for (const t of ['basic', 'normal', 'epic']) await u.click(screen.getByRole('button', { name: `catch ${t}` }));
  expect(await screen.findByText(/You did it/)).toBeInTheDocument();
  await u.click(screen.getByRole('button', { name: 'Continue' }));
  expect(await screen.findByText('Rabbit hotel')).toBeInTheDocument();
  expect(err).not.toHaveBeenCalled();
});

test('club: leave with none caught, and Leave works after pause menu', async () => {
  const u = userEvent.setup();
  render(<App />);
  await toClub(u);
  await u.keyboard('{Escape}');
  expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument();
  await u.click(screen.getByRole('button', { name: 'Resume' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  await u.click(screen.getByRole('button', { name: 'Leave party' }));
  expect(await screen.findByText(/Oh dear/)).toBeInTheDocument();
});
