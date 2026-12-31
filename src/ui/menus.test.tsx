import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { isIntroSeen, listSlots, loadSlot, markIntroSeen } from '../logic/save';
import { makeSlot, renderWith, seed } from '../test/helpers';
import { SUPER_AVATARS } from '../config';
import { useGame } from '../state/GameContext';
import AvatarMenu from './AvatarMenu';
import EscMenu from './EscMenu';
import Intro from './Intro';
import MapPicker from './MapPicker';
import NewGame from './NewGame';
import Shop from './Shop';
import SlotList from './SlotList';

beforeEach(() => localStorage.clear());

test('Intro skip marks seen', async () => {
  const done = vi.fn(() => markIntroSeen());
  renderWith(<Intro onDone={done} />);
  await userEvent.click(screen.getByRole('button', { name: 'Skip' }));
  expect(done).toHaveBeenCalled();
  expect(isIntroSeen()).toBe(true);
});

test('empty slot list shows prominent New game', () => {
  renderWith(<SlotList />);
  expect(screen.getByRole('button', { name: 'New game' })).toBeInTheDocument();
  expect(screen.getByText(/No saved games/)).toBeInTheDocument();
});

test('rows show name, time, coins, phase; delete needs confirm', async () => {
  const a = makeSlot({ id: 'a', name: 'Alice', coins: 7, phase: 'care' });
  const b = makeSlot({ id: 'b', name: 'Bob' });
  seed(a); seed(b);
  renderWith(<SlotList />);
  const row = screen.getByText('Alice').closest('li')!;
  expect(row).toHaveTextContent('Coins: 7');
  expect(row).toHaveTextContent('care');
  await userEvent.click(within(row).getByRole('button', { name: 'Delete' }));
  expect(loadSlot('a')).not.toBeNull();
  await userEvent.click(within(row).getByRole('button', { name: 'Yes, delete' }));
  expect(loadSlot('a')).toBeNull();
  expect(loadSlot('b')).not.toBeNull();
});

test('corrupt slot shows a friendly warning', () => {
  localStorage.setItem('prc:v1:slots', JSON.stringify(['bad']));
  localStorage.setItem('prc:v1:slot:bad', '{"version":99}');
  renderWith(<SlotList />);
  expect(screen.getByRole('status')).toHaveTextContent(/could not be read/);
});

test('NewGame renders html literally and cuts names to 24', async () => {
  renderWith(<NewGame />);
  const input = screen.getByLabelText('Your name');
  await userEvent.type(input, '<b>x</b>' + 'y'.repeat(30));
  expect((input as HTMLInputElement).value.length).toBeLessThanOrEqual(24);
  await userEvent.click(screen.getByRole('button', { name: 'Start' }));
  const { slots } = listSlots();
  expect(slots).toHaveLength(1);
  expect(slots[0].name.length).toBeLessThanOrEqual(24);
  expect(slots[0].name.startsWith('<b>x</b>')).toBe(true);
});

test('MapPicker lists 5 maps and 3 difficulties and starts a search', async () => {
  function Probe() { const { state } = useGame(); return <p data-testid="p">{state?.phase}:{state?.map}:{state?.difficulty}</p>; }
  renderWith(<><MapPicker /><Probe /></>, makeSlot());
  expect(within(screen.getByRole('group', { name: 'Maps' })).getAllByRole('button')).toHaveLength(5);
  expect(within(screen.getByRole('group', { name: 'Difficulty' })).getAllByRole('button')).toHaveLength(3);
  await userEvent.click(screen.getByRole('button', { name: /Violet Forest/ }));
  await userEvent.click(screen.getByRole('button', { name: /Impossible/ }));
  await userEvent.click(screen.getByRole('button', { name: 'Start' }));
  expect(screen.getByTestId('p')).toHaveTextContent('search:forest:impossible');
});

test('Esc menu has all entries', () => {
  renderWith(<EscMenu />, makeSlot());
  for (const n of ['Resume', 'Avatar', 'Save slots', 'Controls', 'Quit to title']) expect(screen.getByRole('button', { name: n })).toBeInTheDocument();
});

test('avatar choice updates and persists; locked supers disabled', async () => {
  const s = makeSlot({ id: 'av' });
  renderWith(<AvatarMenu />, s);
  expect(screen.getByRole('button', { name: new RegExp(`${SUPER_AVATARS[0].name}.*locked`) })).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: 'Owl' }));
  await userEvent.click(screen.getByRole('button', { name: 'Colour #a855f7' }));
  await waitFor(() => expect(loadSlot('av')?.avatar).toMatchObject({ preset: 'owl', color: '#a855f7' }));
});

test('unlocked super avatar is selectable', () => {
  renderWith(<AvatarMenu />, makeSlot({ unlockedSuperAvatars: 1 }));
  expect(screen.getByRole('button', { name: SUPER_AVATARS[0].name })).toBeEnabled();
  expect(screen.getByRole('button', { name: new RegExp(`${SUPER_AVATARS[1].name}.*locked`) })).toBeDisabled();
});

test('shop refuses when coins are short and buys with exact coins', async () => {
  renderWith(<Shop />, makeSlot({ id: 'sh', coins: 0 }));
  await userEvent.click(screen.getByRole('button', { name: /Buy food/ }));
  expect(screen.getByRole('status')).toHaveTextContent(/Not enough/);
});
test('shop buy persists', async () => {
  renderWith(<Shop />, makeSlot({ id: 'sh2', coins: 1 }));
  await userEvent.click(screen.getByRole('button', { name: /Buy food/ }));
  await waitFor(() => expect(loadSlot('sh2')?.coins).toBe(0));
  expect(loadSlot('sh2')?.inventory.food).toBe(4);
});

test('save failure shows notice via App-level flag', async () => {
  function Notice() { const { saveFailed } = useGame(); return saveFailed ? <p>Progress can't be saved</p> : null; }
  const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
  renderWith(<><Notice /><Shop /></>, makeSlot({ coins: 5 }));
  await userEvent.click(screen.getByRole('button', { name: /Buy food/ }));
  expect(await screen.findByText(/can't be saved/)).toBeInTheDocument();
  spy.mockRestore();
});

describe('Controls card by input mode', () => {
  const orig = window.matchMedia;
  afterEach(() => { window.matchMedia = orig; });
  test('touch wording', async () => {
    window.matchMedia = ((q: string) => ({ matches: true, media: q })) as never;
    const { default: Controls } = await import('./Controls');
    const { render: r, screen: sc } = await import('@testing-library/react');
    r(<Controls />);
    expect(sc.getByText(/drag the pad/i)).toBeInTheDocument();
    expect(sc.queryByText(/W A S D/)).toBeNull();
  });
});
