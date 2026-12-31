import { useEffect, type MutableRefObject } from 'react';
import { sharedKeys } from '../scene/useKeys';
import { useInputMode } from './useInputMode';

const PAD: { label: string; key: string; glyph: string }[] = [
  { label: 'Move up', key: 'w', glyph: '▲' },
  { label: 'Move left', key: 'a', glyph: '◀' },
  { label: 'Move down', key: 's', glyph: '▼' },
  { label: 'Move right', key: 'd', glyph: '▶' },
];

export default function TouchControls({ keys, onGrab }: { keys?: MutableRefObject<Set<string>>; onGrab?: () => void }) {
  const mode = useInputMode();
  const set = keys ? keys.current : sharedKeys;
  useEffect(() => () => PAD.forEach((p) => set.delete(p.key)), [set]);
  if (mode !== 'touch') return null;
  const grab = onGrab ?? (() => {
    const ev = new KeyboardEvent('keydown', { key: 'e' });
    Object.defineProperty(ev, 'fromTouchPad', { value: true });
    window.dispatchEvent(ev);
  });
  return (
    <div className="touch-controls">
      <div role="group" aria-label="Move pad" className="touch-pad">
        {PAD.map((p) => {
          const release = () => set.delete(p.key);
          return (
            <button
              key={p.key}
              type="button"
              className={`touch-btn touch-${p.key}`}
              aria-label={p.label}
              onPointerDown={() => set.add(p.key)}
              onPointerUp={release}
              onPointerCancel={release}
              onPointerLeave={release}
              onContextMenu={(e) => e.preventDefault()}
            >
              {p.glyph}
            </button>
          );
        })}
      </div>
      <button type="button" className="touch-btn touch-grab" onClick={grab}>Grab</button>
    </div>
  );
}
