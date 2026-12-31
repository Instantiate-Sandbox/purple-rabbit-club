import { getControlsList } from './instructions';
import { useInputMode } from './useInputMode';

export default function Controls() {
  const mode = useInputMode();
  return (
    <section aria-label="Controls" className="card">
      <h3>Controls</h3>
      <ul style={{ textAlign: 'left' }}>
        {getControlsList(mode).map((l) => <li key={l}>{l}</li>)}
      </ul>
    </section>
  );
}
