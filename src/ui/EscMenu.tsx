import { useState } from 'react';
import { useGame } from '../state/GameContext';
import AvatarMenu from './AvatarMenu';
import Controls from './Controls';
import SlotList from './SlotList';

type View = 'main' | 'avatar' | 'slots' | 'controls';

export default function EscMenu() {
  const { setPaused, openSlot } = useGame();
  const [view, setView] = useState<View>('main');
  return (
    <div className="overlay" role="dialog" aria-label="Menu">
      <div className="screen">
        <h2>Paused</h2>
        {view === 'main' && (
          <>
            <button className="btn big" onClick={() => setPaused(false)}>Resume</button>
            <button className="btn" onClick={() => setView('avatar')}>Avatar</button>
            <button className="btn" onClick={() => setView('slots')}>Save slots</button>
            <button className="btn" onClick={() => setView('controls')}>Controls</button>
            <button className="btn" onClick={() => openSlot(null)}>Quit to title</button>
          </>
        )}
        {view === 'avatar' && <AvatarMenu />}
        {view === 'slots' && <SlotList onResumed={() => setPaused(false)} />}
        {view === 'controls' && <Controls />}
        {view !== 'main' && <button className="btn" onClick={() => setView('main')}>Back</button>}
      </div>
    </div>
  );
}
