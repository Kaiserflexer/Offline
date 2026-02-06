import type { EngineState } from './types';

const KEY = 'offline-save-v1';

export function saveState(state: EngineState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function loadState(): EngineState | null {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as EngineState;
  } catch {
    localStorage.removeItem(KEY);
    return null;
  }
}
