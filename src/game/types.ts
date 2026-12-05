export const N = 7;                 // board is N x N
export const CELL = 24;
export const COLOR_NAMES = ['ember', 'sun', 'jade', 'frost', 'aether'] as const;
export const EMBER = 0, SUN = 1, JADE = 2, FROST = 3, AETHER = 4;

export type Mark =
  | 'none'
  | 'needleH' | 'needleV' | 'kiln' | 'moth'          // blast starters
  | 'bell' | 'dye' | 'quill' | 'leaf' | 'pearl' | 'wild' // other helpers
  | 'knot' | 'briar' | 'snuff' | 'press';             // threats

export const BLASTERS: Mark[] = ['needleH', 'needleV', 'kiln', 'moth'];
export const HELPERS: Mark[] = [...BLASTERS, 'bell', 'dye', 'quill', 'leaf', 'pearl', 'wild'];
export const THREATS: Mark[] = ['knot', 'briar', 'snuff', 'press'];

export const isBlaster = (m: Mark) => BLASTERS.includes(m);
export const isHelper = (m: Mark) => HELPERS.includes(m);
export const isThreat = (m: Mark) => THREATS.includes(m);

export interface Gem {
  id: number;
  color: number;       // 0..4
  mark: Mark;
  n: number;           // countdown for snuff / press
}

export const idx = (r: number, c: number) => r * N + c;
export const rowOf = (i: number) => Math.floor(i / N);
export const colOf = (i: number) => i % N;
export const inside = (r: number, c: number) => r >= 0 && r < N && c >= 0 && c < N;

export const MARK_INFO: Record<Mark, { name: string; desc: string }> = {
  none: { name: 'Gem', desc: 'Match 3 or more of a colour.' },
  needleH: { name: 'Leyneedle', desc: 'When matched or hit, cuts its whole row.' },
  needleV: { name: 'Leyneedle', desc: 'When matched or hit, cuts its whole column.' },
  kiln: { name: 'Kilnheart', desc: 'When matched or hit, bursts the 3x3 around it.' },
  moth: { name: 'Wickmoth', desc: 'When matched or hit, flies to the nearest threat and hits it.' },
  bell: { name: 'Bellwire', desc: 'When matched or hit, strikes the nearest other helper of its colour.' },
  dye: { name: 'Dyewell', desc: 'When matched or hit, dyes the gems beside it its colour.' },
  quill: { name: 'Quillseed', desc: 'When matched or hit, writes a column needle on a gem above.' },
  leaf: { name: 'Gilt Leaf', desc: 'Pays double Ink when broken.' },
  pearl: { name: 'Ink Pearl', desc: 'The first one broken each swipe draws a card. Later ones pay double.' },
  wild: { name: 'Borrowglass', desc: 'Counts as any colour in a line.' },
  knot: { name: "Binder's Knot", desc: 'Threat. Cannot be swiped. Match or hit it to clear it.' },
  briar: { name: 'Glass Briar', desc: 'Threat. Stops beams. A hit strips its shell; a match clears it.' },
  snuff: { name: 'Snuffbell', desc: 'Threat. Counts down each swap, then erases a helper mark. Match or hit it.' },
  press: { name: 'Thorn Press', desc: 'Threat. Every 2 swaps it binds a gem beside it with a knot.' },
};
