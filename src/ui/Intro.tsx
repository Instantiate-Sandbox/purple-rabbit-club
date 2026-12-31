import { useState } from 'react';

const CARDS = [
  'Welcome to the Purple Rabbit Club! Three little rabbits have gone hiding.',
  'Explore the map and find them before the timer runs out. Walk with W A S D or the arrow keys.',
  'Take care of your rabbits in their cosy hotel: feed, water, pet and play!',
  'But beware… the rabbits love to sneak off to the Purple Rabbit Club party. Can you bring them back?',
];

export default function Intro({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const last = i === CARDS.length - 1;
  return (
    <section className="screen" aria-label="Introduction">
      <h1>Purple Rabbit Club</h1>
      <div className="card" aria-live="polite">{CARDS[i]}</div>
      <button className="btn big" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? "Let's play!" : 'Next'}</button>
      <button className="btn" onClick={onDone}>Skip</button>
    </section>
  );
}
