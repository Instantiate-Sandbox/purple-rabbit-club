import { useEffect, useState } from 'react';
import { CATCH_TOAST_MS } from '../config';

interface Props {
  rescued: number;
  total: number;
  onLeave: () => void;
}

export default function ClubHud({ rescued, total, onLeave }: Props) {
  const [dismissed, setDismissed] = useState(0);
  const shown = rescued > 0 && dismissed !== rescued ? rescued : 0;
  useEffect(() => {
    if (rescued <= 0) return;
    const id = setTimeout(() => setDismissed(rescued), CATCH_TOAST_MS);
    return () => clearTimeout(id);
  }, [rescued]);
  return (
    <>
      {shown > 0 && (
        <div role="status" className="catch-toast">
          Caught! {shown} of {total} rescued
        </div>
      )}
      <button type="button" className="btn leave-btn" onClick={onLeave}>
        Leave party
      </button>
    </>
  );
}
