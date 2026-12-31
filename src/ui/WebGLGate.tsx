import type { ReactNode } from 'react';

export function detectWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function WebGLGate({ children }: { children: ReactNode }) {
  if (!detectWebGL()) {
    return (
      <div className="screen" role="alert">
        <h2>Oh no! This game needs 3D.</h2>
        <p>Your browser can't show 3D graphics (WebGL) right now. Try a different browser, turn on hardware acceleration, or ask a grown-up to help.</p>
      </div>
    );
  }
  return <>{children}</>;
}
