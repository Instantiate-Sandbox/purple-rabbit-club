import { useEffect, useState } from 'react';
import { isIntroSeen, markIntroSeen } from './logic/save';
import { GameProvider, useGame } from './state/GameContext';
import { registerFullscreenToggle } from './scene/controls';
import EscMenu from './ui/EscMenu';
import Footer from './ui/Footer';
import Instructions from './ui/Instructions';
import Intro from './ui/Intro';
import SlotList from './ui/SlotList';
import { CareView, ClubView, MenuView, ResultView, SearchView } from './ui/Views';
import WebGLGate from './ui/WebGLGate';
import './theme/theme.css';

function Screens() {
  const { state, slot, paused, setPaused, saveFailed } = useGame();
  const [introDone, setIntroDone] = useState(() => isIntroSeen());

  useEffect(() => registerFullscreenToggle(document), []);
  useEffect(() => {
    if (!slot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPaused(!paused);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slot, paused, setPaused]);

  let body;
  if (!introDone) {
    body = <Intro onDone={() => { markIntroSeen(); setIntroDone(true); }} />;
  } else if (!state) {
    body = <SlotList />;
  } else {
    body = {
      menu: <MenuView />,
      search: <SearchView />,
      care: <CareView />,
      club: <ClubView />,
      result: <ResultView />,
    }[state.phase];
  }
  return (
    <>
      <div className="main">
        {saveFailed && <p className="notice" role="status">Your progress can't be saved right now, but you can keep playing.</p>}
        {body}
        {introDone && state && <Instructions phase={state.phase} />}
        {slot && paused && <EscMenu />}
      </div>
    </>
  );
}

export default function App() {
  return (
    <div className="app">
      <GameProvider>
        <WebGLGate>
          <Screens />
        </WebGLGate>
      </GameProvider>
      <Footer />
    </div>
  );
}
