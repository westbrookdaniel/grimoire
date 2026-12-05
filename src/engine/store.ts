// Settings and saves in localStorage. Every access is guarded: private windows and
// blocked storage must never break the game.
export interface Settings {
  music: number;          // 0..10
  sfx: number;            // 0..10
  scaling: 'fit' | 'pixel';
  shake: 'full' | 'low' | 'off';
  motion: 'auto' | 'reduced' | 'full';
  flashes: 'on' | 'reduced';
  speed: 1 | 1.5 | 2;
  bgMotion: boolean;
  hints: boolean;
  haptics: boolean;
  fps: boolean;
  confirmAbandon: boolean;
  leftHanded: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  music: 5, sfx: 7, scaling: 'fit', shake: 'full', motion: 'auto', flashes: 'on', speed: 1,
  bgMotion: true, hints: true, haptics: true, fps: false, confirmAbandon: true, leftHanded: false,
};

export interface Records {
  bestRounds: number;
  bestSwipe: number;
  bestChain: number;
  runs: number;
  daily: Record<string, number>;   // date -> rounds survived
  tutorialDone: boolean;
  seenTips: string[];
}

const DEFAULT_RECORDS: Records = { bestRounds: 0, bestSwipe: 0, bestChain: 0, runs: 0, daily: {}, tutorialDone: false, seenTips: [] };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    return { ...structuredClone(fallback), ...JSON.parse(raw) };
  } catch { return structuredClone(fallback); }
}
function write(key: string, v: unknown) { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage unavailable */ } }

export const settings: Settings = read('grimoire.settings', DEFAULT_SETTINGS);
export const records: Records = read('grimoire.records', DEFAULT_RECORDS);

export function saveSettings() { write('grimoire.settings', settings); }
export function saveRecords() { write('grimoire.records', records); }

export function loadRun<T>(): T | null {
  try { const raw = localStorage.getItem('grimoire.run'); return raw ? JSON.parse(raw) as T : null; } catch { return null; }
}
export function saveRun(run: unknown) { write('grimoire.run', run); }
export function clearRun() { try { localStorage.removeItem('grimoire.run'); } catch { /* ignore */ } }

export function resetProgress() {
  Object.assign(records, structuredClone(DEFAULT_RECORDS));
  saveRecords(); clearRun();
}

export function reducedMotion(): boolean {
  if (settings.motion === 'reduced') return true;
  if (settings.motion === 'full') return false;
  try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
}

export function seenTip(id: string): boolean { return records.seenTips.includes(id); }
export function markTip(id: string) { if (!seenTip(id)) { records.seenTips.push(id); saveRecords(); } }
