import { useState } from 'react';
import { COSMETICS, PRICES, UPGRADES, isCosmeticOwned } from '../config';
import { buy } from '../logic/economy';
import type { ShopItem } from '../logic/types';
import { useGame } from '../state/GameContext';

export default function Shop({ onClose }: { onClose?: () => void }) {
  const { state, dispatch } = useGame();
  const [msg, setMsg] = useState('');
  if (!state) return null;

  const attempt = (item: ShopItem) => {
    const r = buy(state, item);
    setMsg(r.message);
    if (r.ok) dispatch({ type: 'buy', item });
  };
  const nextUpgrade = UPGRADES.find((u) => !state.upgrades.includes(u.id));
  const cosmetics = [...COSMETICS.colors, ...COSMETICS.hats].filter((c) => !isCosmeticOwned(c, state.unlockedCosmetics));
  return (
    <section className="screen" aria-label="Shop">
      <h2>Shop</h2>
      <p>Coins: <strong>{state.coins}</strong> · Food: {state.inventory.food} · Water: {state.inventory.water}</p>
      <button className="btn" onClick={() => attempt({ kind: 'food', id: 'food' })}>Buy food ({PRICES.food})</button>
      <button className="btn" onClick={() => attempt({ kind: 'water', id: 'water' })}>Buy water ({PRICES.water})</button>
      {nextUpgrade && (
        <button className="btn" onClick={() => attempt({ kind: 'upgrade', id: String(nextUpgrade.id) })}>
          Hotel upgrade: {nextUpgrade.name} ({nextUpgrade.price})
        </button>
      )}
      <div>
        {cosmetics.map((c) => (
          <button key={c} className="btn" onClick={() => attempt({ kind: 'cosmetic', id: c })}>
            {c.startsWith('#') ? `Colour ${c}` : `Hat: ${c}`} ({PRICES.cosmetic})
          </button>
        ))}
      </div>
      <p role="status">{msg}</p>
      {onClose && <button className="btn" onClick={onClose}>Back</button>}
    </section>
  );
}
