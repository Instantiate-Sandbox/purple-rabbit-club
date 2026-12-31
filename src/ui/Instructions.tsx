import { useEffect, useState } from 'react';
import { loadInstructionsVisible, saveInstructionsVisible } from '../logic/ui-pref';
import { getHideHint, getInstructions, type InstructionPhase } from './instructions';
import { useInputMode } from './useInputMode';

function isTyping(t: EventTarget | null): boolean {
  const el = t as HTMLElement | null;
  if (!el || !el.tagName) return false;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable === true;
}

export default function Instructions({ phase }: { phase: InstructionPhase }) {
  const mode = useInputMode();
  const [visible, setVisible] = useState(loadInstructionsVisible);
  const set = (v: boolean) => {
    setVisible(v);
    saveInstructionsVisible(v);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'h' || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      setVisible((v) => {
        saveInstructionsVisible(!v);
        return !v;
      });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!visible) {
    return (
      <div className="instructions-wrap">
        <button type="button" className="instructions-toggle" aria-label="Show instructions" onClick={() => set(true)}>?</button>
      </div>
    );
  }
  return (
    <div className="instructions-wrap">
      <aside className="instructions" role="complementary" aria-label="Instructions">
        <button type="button" className="instructions-close" aria-label="Hide instructions" onClick={() => set(false)}>×</button>
        <ul>
          {getInstructions(phase, mode).map((l) => <li key={l}>{l}</li>)}
        </ul>
        <p className="instructions-hint">{getHideHint(mode)}</p>
      </aside>
    </div>
  );
}
