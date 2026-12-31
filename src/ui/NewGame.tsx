import { useState } from 'react';
import { AVATAR_PRESETS, COSMETICS, DIFFICULTIES, NAME_MAX } from '../config';
import { createSlot, sanitizeName } from '../logic/save';
import type { Difficulty } from '../logic/types';
import { useGame } from '../state/GameContext';

export default function NewGame({ onCancel }: { onCancel?: () => void }) {
  const { openSlot } = useGame();
  const [name, setName] = useState('');
  const [preset, setPreset] = useState<string>(AVATAR_PRESETS[0].id);
  const [color, setColor] = useState<string>(COSMETICS.colors[0]);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');

  const start = () => {
    openSlot(createSlot(sanitizeName(name), { preset, color, hat: null }, difficulty, Date.now()));
  };
  return (
    <section className="screen" aria-label="New game">
      <h2>New game</h2>
      <label>
        Your name
        <input type="text" value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)} placeholder="Player" />
      </label>
      <h3>Pick your character</h3>
      <div role="group" aria-label="Character">
        {AVATAR_PRESETS.map((p) => (
          <button key={p.id} className="btn" aria-pressed={preset === p.id} onClick={() => setPreset(p.id)}>
            {preset === p.id ? '★ ' : ''}{p.name}
          </button>
        ))}
      </div>
      <h3>Pick a colour</h3>
      <div role="group" aria-label="Colour">
        {COSMETICS.colors.slice(0, 3).map((c) => (
          <button key={c} className="swatch" style={{ background: c }} aria-label={`Colour ${c}`} aria-pressed={color === c} onClick={() => setColor(c)} />
        ))}
      </div>
      <h3>How hard?</h3>
      <div role="group" aria-label="Difficulty">
        {DIFFICULTIES.map((d) => (
          <button key={d.id} className="btn" aria-pressed={difficulty === d.id} onClick={() => setDifficulty(d.id)}>
            {difficulty === d.id ? '★ ' : ''}{d.name}
          </button>
        ))}
      </div>
      <div>
        <button className="btn big" onClick={start}>Start</button>
        {onCancel && <button className="btn" onClick={onCancel}>Back</button>}
      </div>
    </section>
  );
}
