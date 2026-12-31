import { useState } from 'react';
import { DIFFICULTIES, MAPS } from '../config';
import type { Difficulty, MapId } from '../logic/types';
import { useGame } from '../state/GameContext';

export default function MapPicker({ onShop }: { onShop?: () => void }) {
  const { state, dispatch } = useGame();
  const [map, setMap] = useState<MapId>(state?.map ?? 'meadow');
  const [difficulty, setDifficulty] = useState<Difficulty>(state?.difficulty ?? 'easy');
  const missing = state ? Object.values(state.rabbits).filter((r) => r !== 'home').length : 3;
  return (
    <section className="screen" aria-label="Choose a map">
      <h2>{state?.needsRetry ? "Time's up! Search again" : 'Where shall we look?'}</h2>
      <p>Rabbits to find: {missing}</p>
      <div role="group" aria-label="Maps">
        {MAPS.map((m) => (
          <button key={m.id} className="btn" aria-pressed={map === m.id} onClick={() => setMap(m.id)}>
            {map === m.id ? '★ ' : ''}{m.name}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Difficulty">
        {DIFFICULTIES.map((d) => (
          <button key={d.id} className="btn" aria-pressed={difficulty === d.id} onClick={() => setDifficulty(d.id)}>
            {difficulty === d.id ? '★ ' : ''}{d.name}
          </button>
        ))}
      </div>
      <button className="btn big" onClick={() => dispatch({ type: 'startSearch', map, difficulty })}>Start</button>
      {onShop && <button className="btn" onClick={onShop}>Shop</button>}
    </section>
  );
}
