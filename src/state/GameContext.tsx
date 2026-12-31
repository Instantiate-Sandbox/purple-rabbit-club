import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';
import { reduce } from '../logic/game';
import { listSlots, loadSlot, saveSlot, type Avatar, type Slot, type SlotSummary } from '../logic/save';
import type { GameAction, GameState } from '../logic/types';

type SlotAction =
  | { type: 'open'; slot: Slot | null }
  | { type: 'game'; action: GameAction; now: number }
  | { type: 'avatar'; avatar: Avatar; now: number };

function slotReducer(slot: Slot | null, a: SlotAction): Slot | null {
  if (a.type === 'open') return a.slot;
  if (!slot) return slot;
  if (a.type === 'avatar') return { ...slot, avatar: a.avatar, updatedAt: a.now };
  const next = reduce(slot, a.action);
  return next === slot ? slot : { ...slot, ...next, updatedAt: a.now };
}

export interface GameApi {
  slot: Slot | null;
  state: GameState | null;
  dispatch: (a: GameAction) => void;
  setAvatar: (a: Avatar) => void;
  openSlot: (slot: Slot | null) => void;
  resumeSlot: (id: string) => boolean;
  paused: boolean;
  setPaused: (p: boolean) => void;
  saveFailed: boolean;
  summaries: SlotSummary[];
  warnings: string[];
  refreshSlots: () => void;
}

const Ctx = createContext<GameApi | null>(null);

export function GameProvider({ children, initial = null }: { children: ReactNode; initial?: Slot | null }) {
  const [slot, send] = useReducer(slotReducer, initial);
  const [paused, setPaused] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [list, setList] = useState(() => listSlots());

  useEffect(() => {
    if (!slot) return;
    const ok = saveSlot(slot);
    // Syncing React state with an external system (localStorage) after a save.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaveFailed(!ok);
    setList(listSlots());
  }, [slot]);

  const refreshSlots = useCallback(() => setList(listSlots()), []);
  const dispatch = useCallback((action: GameAction) => send({ type: 'game', action, now: Date.now() }), []);
  const setAvatar = useCallback((avatar: Avatar) => send({ type: 'avatar', avatar, now: Date.now() }), []);
  const openSlot = useCallback((s: Slot | null) => {
    send({ type: 'open', slot: s });
    setPaused(false);
    setList(listSlots());
  }, []);
  const resumeSlot = useCallback(
    (id: string) => {
      const s = loadSlot(id);
      if (s) openSlot(s);
      return !!s;
    },
    [openSlot],
  );

  const api = useMemo<GameApi>(
    () => ({
      slot,
      state: slot,
      dispatch,
      setAvatar,
      openSlot,
      resumeSlot,
      paused,
      setPaused,
      saveFailed,
      summaries: list.slots,
      warnings: list.warnings,
      refreshSlots,
    }),
    [slot, dispatch, setAvatar, openSlot, resumeSlot, paused, saveFailed, list, refreshSlots],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useGame(): GameApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useGame outside GameProvider');
  return c;
}
