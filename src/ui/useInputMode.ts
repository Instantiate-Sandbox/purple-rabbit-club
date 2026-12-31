import { useEffect, useState } from 'react';
import type { InputMode } from './instructions';

function detect(): InputMode {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'desktop';
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const noHover = window.matchMedia('(hover: none)').matches;
    return coarse && noHover ? 'touch' : 'desktop';
  } catch {
    return 'desktop';
  }
}

/** 'touch' on coarse-pointer, no-hover devices; flips to 'desktop' on the first real keydown. */
export function useInputMode(): InputMode {
  const [mode, setMode] = useState<InputMode>(detect);
  useEffect(() => {
    if (mode !== 'touch') return;
    const onKey = (e: KeyboardEvent) => {
      if ((e as KeyboardEvent & { fromTouchPad?: boolean }).fromTouchPad) return; // on-screen Grab, not a real key
      setMode('desktop');
      window.removeEventListener('keydown', onKey);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode]);
  return mode;
}
