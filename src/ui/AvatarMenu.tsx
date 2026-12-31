import { AVATAR_PRESETS, COSMETICS, SUPER_AVATARS, isCosmeticOwned } from '../config';
import { canSelectAvatar } from '../logic/unlocks';
import { useGame } from '../state/GameContext';

export default function AvatarMenu() {
  const { slot, setAvatar } = useGame();
  if (!slot) return null;
  const a = slot.avatar;
  return (
    <section aria-label="Avatar" className="card">
      <h3>Your avatar</h3>
      <div role="group" aria-label="Characters">
        {AVATAR_PRESETS.map((p) => (
          <button key={p.id} className="btn" aria-pressed={a.preset === p.id} onClick={() => setAvatar({ ...a, preset: p.id })}>{p.name}</button>
        ))}
        {SUPER_AVATARS.map((p) => {
          const ok = canSelectAvatar(slot, p.id);
          return (
            <button key={p.id} className="btn" disabled={!ok} aria-pressed={a.preset === p.id} onClick={() => setAvatar({ ...a, preset: p.id })}>
              {ok ? p.name : `${p.name} (locked)`}
            </button>
          );
        })}
      </div>
      <div role="group" aria-label="Colours">
        {COSMETICS.colors.filter((c) => isCosmeticOwned(c, slot.unlockedCosmetics)).map((c) => (
          <button key={c} className="swatch" style={{ background: c }} aria-label={`Colour ${c}`} aria-pressed={a.color === c} onClick={() => setAvatar({ ...a, color: c })} />
        ))}
      </div>
      <div role="group" aria-label="Hats">
        <button className="btn" aria-pressed={a.hat === null} onClick={() => setAvatar({ ...a, hat: null })}>No hat</button>
        {COSMETICS.hats.filter((h) => isCosmeticOwned(h, slot.unlockedCosmetics)).map((h) => (
          <button key={h} className="btn" aria-pressed={a.hat === h} onClick={() => setAvatar({ ...a, hat: h })}>{h}</button>
        ))}
      </div>
    </section>
  );
}
