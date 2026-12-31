import { render, screen } from '@testing-library/react';
import WebGLGate from './WebGLGate';

test('shows fallback when WebGL is unavailable (jsdom has none)', () => {
  render(<WebGLGate><p>game</p></WebGLGate>);
  expect(screen.queryByText('game')).toBeNull();
  expect(screen.getByRole('alert')).toHaveTextContent(/3D/);
});
