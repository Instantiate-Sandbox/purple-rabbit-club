import { Suspense, lazy, useMemo, useRef, useState } from 'react';
import { makeRng } from '../logic/rng';
import { drawSearchSeconds } from '../logic/timer';
import { TIERS, type RabbitTier } from '../logic/types';
import { useCountdown } from '../state/useCountdown';
import { useGame } from '../state/GameContext';
import CareHud from './CareHud';
import ClubHud from './ClubHud';
import Hud from './Hud';
import MapPicker from './MapPicker';
import Result from './Result';
import Shop from './Shop';
import TouchControls from './TouchControls';
import { useInputMode } from './useInputMode';

const SearchScene = lazy(() => import('../scene/SearchScene'));
const ClubMap = lazy(() => import('../scene/ClubMap'));
const Hotel = lazy(() => import('../scene/Hotel'));

export function Loading() {
  return (
    <div role="status" aria-label="Loading" className="screen">
      <div className="spinner" />
      <p>Loading the adventure…</p>
    </div>
  );
}

const HINT = 'Move: W A S D / arrows · Look: drag · Grab: E or click · Menu: Esc';
const TOUCH_HINT = 'Move: drag the pad · Look: drag · Grab: tap the rabbit or Grab';

function SearchRun() {
  const { state, slot, dispatch, paused } = useGame();
  const seconds = useMemo(() => drawSearchSeconds(state!.difficulty, makeRng(state!.seed)), [state]);
  const timer = useCountdown(seconds, paused, () => dispatch({ type: 'searchExpired' }));
  const [near, setNear] = useState<RabbitTier | null>(null);
  const hidden = TIERS.filter((t) => state!.rabbits[t] === 'hidden');
  const touch = useInputMode() === 'touch';
  const tip = near ? (touch ? 'Tap Grab to grab the rabbit!' : 'Press E or click to grab the rabbit!') : state!.cycle === 1 ? (touch ? TOUCH_HINT : HINT) : undefined;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Hud timer={timer} tip={tip} />
      <Suspense fallback={<Loading />}>
        <SearchScene
          map={state!.map}
          seed={state!.seed}
          hidden={hidden}
          avatar={slot!.avatar}
          paused={paused}
          onAdopt={(t) => dispatch({ type: 'adopt', tier: t })}
          onNear={setNear}
        />
      </Suspense>
      <TouchControls />
    </div>
  );
}

export function SearchView() {
  const { state } = useGame();
  const [shop, setShop] = useState(false);
  if (!state) return null;
  if (shop) return <Shop onClose={() => setShop(false)} />;
  if (state.needsRetry) return <MapPicker onShop={() => setShop(true)} />;
  return <SearchRun key={`${state.cycle}:${state.seed}:${state.map}:${state.difficulty}`} />;
}

export function CareView() {
  const { state } = useGame();
  const [shop, setShop] = useState(false);
  if (!state) return null;
  if (shop) return <Shop onClose={() => setShop(false)} />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ flex: 1, minHeight: 200, position: 'relative' }}>
        <Suspense fallback={<Loading />}>
          <Hotel upgradeLevel={state.upgrades.length} homeTiers={TIERS.filter((t) => state.rabbits[t] === 'home')} />
        </Suspense>
      </div>
      <CareHud onShop={() => setShop(true)} />
    </div>
  );
}

function ClubRun() {
  const { state, slot, dispatch, paused } = useGame();
  const seconds = useMemo(() => drawSearchSeconds(state!.difficulty, makeRng(state!.seed ^ 0xabc)), [state]);
  const timer = useCountdown(seconds, paused, () => dispatch({ type: 'clubExpired' }));
  const touch = useInputMode() === 'touch';
  const inClub = TIERS.filter((t) => state!.rabbits[t] === 'club');
  const total = useRef(inClub.length).current;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Hud timer={timer} tip={touch ? 'The rabbits are at the party! Follow the glowing trail, then tap Grab. You can leave the party any time.' : 'The rabbits are at the party! Follow the glowing trail, then press E or click to grab. You can leave the party any time.'} />
      <ClubHud rescued={total - inClub.length} total={total} onLeave={() => dispatch({ type: 'leaveClub' })} />
      <Suspense fallback={<Loading />}>
        <ClubMap seed={state!.seed} inClub={inClub} avatar={slot!.avatar} paused={paused} onCaught={(t) => dispatch({ type: 'retrieve', tier: t })} />
      </Suspense>
      <TouchControls />
    </div>
  );
}

export function ClubView() {
  const { state } = useGame();
  if (!state) return null;
  return <ClubRun key={`${state.cycle}:${state.seed}`} />;
}

export function ResultView() {
  const [shop, setShop] = useState(false);
  if (shop) return <Shop onClose={() => setShop(false)} />;
  return <Result onShop={() => setShop(true)} />;
}

export function MenuView() {
  const [shop, setShop] = useState(false);
  if (shop) return <Shop onClose={() => setShop(false)} />;
  return <MapPicker onShop={() => setShop(true)} />;
}
