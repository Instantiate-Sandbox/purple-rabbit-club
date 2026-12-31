import { useState } from 'react';
import { deleteSlot, renameSlot } from '../logic/save';
import { useGame } from '../state/GameContext';
import NewGame from './NewGame';

export default function SlotList({ onResumed }: { onResumed?: () => void }) {
  const { summaries, warnings, resumeSlot, refreshSlots, slot } = useGame();
  const [creating, setCreating] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null);

  if (creating) return <NewGame onCancel={() => setCreating(false)} />;
  return (
    <section className="screen" aria-label="Saved games">
      <h1>Purple Rabbit Club</h1>
      {warnings.map((w, i) => (
        <p key={i} className="notice" role="status">{w}</p>
      ))}
      {summaries.length === 0 ? (
        <p>No saved games yet. Start your first adventure!</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {summaries.map((s) => (
            <li key={s.id} className="card">
              <div className="row">
                {renaming?.id === s.id ? (
                  <input
                    type="text"
                    aria-label="New name"
                    value={renaming.name}
                    maxLength={24}
                    onChange={(e) => setRenaming({ id: s.id, name: e.target.value })}
                  />
                ) : (
                  <strong>{s.name}</strong>
                )}
                <span>{new Date(s.updatedAt).toLocaleString()}</span>
              </div>
              <div>Coins: {s.coins} · Stage: {s.phase}</div>
              <button
                className="btn"
                onClick={() => {
                  if (resumeSlot(s.id)) onResumed?.();
                }}
              >
                {slot?.id === s.id ? 'Continue' : 'Resume'}
              </button>
              {renaming?.id === s.id ? (
                <button className="btn" onClick={() => { renameSlot(s.id, renaming.name); setRenaming(null); refreshSlots(); }}>Save name</button>
              ) : (
                <button className="btn" onClick={() => setRenaming({ id: s.id, name: s.name })}>Rename</button>
              )}
              {confirmId === s.id ? (
                <>
                  <button className="btn" onClick={() => { deleteSlot(s.id); setConfirmId(null); refreshSlots(); }}>Yes, delete</button>
                  <button className="btn" onClick={() => setConfirmId(null)}>Cancel</button>
                </>
              ) : (
                <button className="btn" onClick={() => setConfirmId(s.id)}>Delete</button>
              )}
            </li>
          ))}
        </ul>
      )}
      <button className="btn big" onClick={() => setCreating(true)}>New game</button>
    </section>
  );
}
