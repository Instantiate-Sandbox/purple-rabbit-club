import { LOW_TIME_SECONDS } from '../config';
import type { TimerState } from '../logic/timer';
import { useGame } from '../state/GameContext';

export function formatTime(sec: number): string {
  const s = Math.ceil(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function Bar({ label, value }: { label: string; value: number }) {
  return (
    <span>
      {label}{' '}
      <span className="bar" role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
        <i style={{ width: `${value}%` }} />
      </span>
    </span>
  );
}

export default function Hud({ timer, tip }: { timer?: TimerState; tip?: string }) {
  const { state } = useGame();
  if (!state) return null;
  const home = Object.values(state.rabbits).filter((r) => r === 'home').length;
  const low = timer ? timer.remaining < LOW_TIME_SECONDS : false;
  return (
    <div className="hud" aria-label="Game status">
      <span>🪙 {state.coins}</span>
      <span>Rabbits home: {home}/3</span>
      {timer && (
        <span className={low ? 'low' : undefined} role="timer">
          ⏱ {formatTime(timer.remaining)}{low ? ' Hurry!' : ''}
        </span>
      )}
      <Bar label="Hunger" value={state.care.hunger} />
      <Bar label="Happy" value={state.care.happiness} />
      {tip && <span>{tip}</span>}
    </div>
  );
}
