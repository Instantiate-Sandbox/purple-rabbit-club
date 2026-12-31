export default function Controls() {
  return (
    <section aria-label="Controls" className="card">
      <h3>Controls</h3>
      <ul style={{ textAlign: 'left' }}>
        <li>Move: W A S D or the arrow keys</li>
        <li>Look: drag with the mouse</li>
        <li>Grab a rabbit: press E or click it</li>
        <li>Menu: Esc</li>
        <li>Full screen: press F twice, quickly</li>
      </ul>
    </section>
  );
}
