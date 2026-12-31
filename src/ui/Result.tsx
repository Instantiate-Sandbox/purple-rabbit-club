import { WIN_COINS } from '../config';
import { useGame } from '../state/GameContext';

export default function Result({ onShop }: { onShop?: () => void }) {
  const { state, dispatch } = useGame();
  if (!state) return null;
  const o = state.lastOutcome;
  return (
    <section className="screen" aria-label="Result">
      {o === 'win' && (<><h2>You did it! 🎉</h2><p>All 3 rabbits are home. You earned {WIN_COINS} Purple Rabbit Coins!</p></>)}
      {o === 'some' && (<><h2>Nearly there!</h2><p>Some rabbits came home, but the others hopped far away. Let's go find them!</p></>)}
      {o === 'none' && (<><h2>Oh dear!</h2><p>The rabbits are still partying. Time to find them all again!</p></>)}
      <p>Coins: <strong>{state.coins}</strong></p>
      <button className="btn big" onClick={() => dispatch({ type: 'continueCycle' })}>Continue</button>
      {onShop && <button className="btn" onClick={onShop}>Shop</button>}
    </section>
  );
}
