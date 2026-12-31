import { getItem, setItem } from './storage';

export const UI_KEY = 'prc:v1:ui';

/** Whether the instructions pane is shown. Defaults to true on any missing or bad data. */
export function loadInstructionsVisible(): boolean {
  try {
    const raw = getItem(UI_KEY);
    if (raw === null) return true;
    const v: unknown = JSON.parse(raw);
    if (v && typeof v === 'object' && typeof (v as { instructionsVisible?: unknown }).instructionsVisible === 'boolean') {
      return (v as { instructionsVisible: boolean }).instructionsVisible;
    }
  } catch {
    /* fall through */
  }
  return true;
}

export function saveInstructionsVisible(v: boolean): void {
  setItem(UI_KEY, JSON.stringify({ instructionsVisible: v }));
}
