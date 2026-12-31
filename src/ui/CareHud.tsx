import { useState } from 'react';
import { careRequired, doCare } from '../logic/care';
import type { CareKind } from '../logic/types';
import { useGame } from '../state/GameContext';
import { Bar } from './Hud';

const ACTIONS: { kind: CareKind; label: string }[] = [
  { kind: 'feed', label: 'Feed 🥕' },
  { kind: 'water', label: 'Water 💧' },
  { kind: 'pet', label: 'Pet 💜' },
  { kind: 'play', label: 'Play 🎾' },
];

export default function CareHud({ onShop }: { onShop?: () => void }) {
  const { state, dispatch } = useGame();
  const [msg, setMsg] = useState('Take care of your rabbits!');
  if (!state) return null;
  const need = careRequired(state);
  const act = (kind: CareKind) => {
    const r = doCare(state, kind);
    setMsg(r.ok && r.state.care.count >= need ? 'Oh no… the rabbits are sneaking off to the Club!' : r.message);
    if (r.ok) dispatch({ type: 'careAction', kind });
  };
  return (
    <div className="screen" aria-label="Care">
      <h2>Rabbit hotel</h2>
      <p>Care actions: {state.care.count}/{need}</p>
      <p>
        <Bar label="Hunger" value={state.care.hunger} /> <Bar label="Happy" value={state.care.happiness} />
      </p>
      <p>Food: {state.inventory.food} · Water: {state.inventory.water} · Coins: {state.coins}</p>
      <div>
        {ACTIONS.map((a) => (
          <button key={a.kind} className="btn" onClick={() => act(a.kind)}>{a.label}</button>
        ))}
        {onShop && <button className="btn" onClick={onShop}>Shop</button>}
      </div>
      <p role="status">{msg}</p>
    </div>
  );
}
