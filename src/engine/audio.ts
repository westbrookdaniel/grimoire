// Procedural sound: every effect is synthesised with WebAudio, so there are no audio
// assets. Music is a soft generative arpeggio over a pad, one key per place.
import { settings } from './store';

let ac: AudioContext | null = null;
let sfxBus: GainNode, musicBus: GainNode, comp: DynamicsCompressorNode;
let noiseBuf: AudioBuffer;

export function unlockAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try {
    ac = new AudioContext();
    comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4;
    comp.connect(ac.destination);
    sfxBus = ac.createGain(); sfxBus.connect(comp);
    musicBus = ac.createGain(); musicBus.connect(comp);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVolumes();
  } catch { ac = null; }
}

export function applyVolumes() {
  if (!ac) return;
  sfxBus.gain.value = Math.pow(settings.sfx / 10, 1.6) * 0.7;
  musicBus.gain.value = Math.pow(settings.music / 10, 1.6) * 0.32;
}

function tone(freq: number, dur: number, opts: { type?: OscillatorType; vol?: number; at?: number; slide?: number; attack?: number } = {}) {
  if (!ac) return;
  const t0 = ac.currentTime + (opts.at ?? 0);
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = opts.type ?? 'square';
  o.frequency.setValueAtTime(freq, t0);
  if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * opts.slide), t0 + dur);
  const v = opts.vol ?? 0.2, a = opts.attack ?? 0.004;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(v, t0 + a);
  g.gain.exponentialRampToValueAtTime(0.0005, t0 + dur);
  o.connect(g); g.connect(sfxBus);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

function noise(dur: number, opts: { freq?: number; q?: number; vol?: number; at?: number; sweep?: number; type?: BiquadFilterType } = {}) {
  if (!ac) return;
  const t0 = ac.currentTime + (opts.at ?? 0);
  const src = ac.createBufferSource(); src.buffer = noiseBuf;
  const f = ac.createBiquadFilter(); f.type = opts.type ?? 'bandpass';
  f.frequency.setValueAtTime(opts.freq ?? 1200, t0);
  if (opts.sweep) f.frequency.exponentialRampToValueAtTime(opts.sweep, t0 + dur);
  f.Q.value = opts.q ?? 1.2;
  const g = ac.createGain();
  g.gain.setValueAtTime(opts.vol ?? 0.3, t0);
  g.gain.exponentialRampToValueAtTime(0.0005, t0 + dur);
  src.connect(f); f.connect(g); g.connect(sfxBus);
  src.start(t0); src.stop(t0 + dur + 0.02);
}

const PENTA = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24];
const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export const sfx = {
  tap() { tone(1320, 0.04, { vol: 0.08, type: 'square' }); },
  hover() { tone(1760, 0.025, { vol: 0.03, type: 'square' }); },
  swap() { tone(520, 0.06, { vol: 0.1, type: 'triangle', slide: 1.5 }); },
  bump() { tone(180, 0.09, { vol: 0.14, type: 'square', slide: 0.6 }); },
  match(wave: number, size: number) {
    const n = PENTA[Math.min(PENTA.length - 1, wave + (size >= 5 ? 2 : size >= 4 ? 1 : 0))];
    tone(midi(72 + n), 0.16, { vol: 0.12, type: 'triangle' });
    tone(midi(84 + n), 0.09, { vol: 0.05, type: 'square', at: 0.02 });
  },
  shatter() { noise(0.12, { freq: 3200, q: 0.8, vol: 0.12 }); },
  beam() { noise(0.25, { freq: 900, sweep: 5000, q: 2, vol: 0.18 }); tone(220, 0.2, { vol: 0.08, slide: 3, type: 'sawtooth' }); },
  boom() { noise(0.35, { freq: 600, sweep: 90, q: 0.7, vol: 0.4, type: 'lowpass' }); tone(110, 0.3, { vol: 0.22, slide: 0.4, type: 'sine' }); },
  moth() { tone(900, 0.18, { vol: 0.06, type: 'sine', slide: 1.8 }); tone(1300, 0.12, { vol: 0.04, type: 'sine', at: 0.06, slide: 1.4 }); },
  bell() { tone(midi(88), 0.5, { vol: 0.09, type: 'sine' }); tone(midi(95), 0.35, { vol: 0.04, type: 'sine', at: 0.01 }); },
  dye() { tone(660, 0.12, { vol: 0.07, type: 'triangle', slide: 0.7 }); },
  arm() { tone(880, 0.05, { vol: 0.08, type: 'triangle' }); tone(1320, 0.06, { vol: 0.05, type: 'triangle', at: 0.04 }); },
  cast() { noise(0.22, { freq: 600, sweep: 3800, q: 1.4, vol: 0.18 }); tone(midi(79), 0.2, { vol: 0.07, type: 'triangle', at: 0.05 }); },
  draw() { noise(0.07, { freq: 2400, q: 1, vol: 0.06 }); },
  coin(i = 0) { tone(midi(91 + (i % 3) * 2), 0.09, { vol: 0.07, type: 'square', at: i * 0.05 }); tone(midi(98 + (i % 3) * 2), 0.12, { vol: 0.05, type: 'square', at: i * 0.05 + 0.05 }); },
  tick() { tone(1900, 0.02, { vol: 0.03, type: 'square' }); },
  power(level: number) { tone(midi(60 + PENTA[Math.min(10, level)]), 0.18, { vol: 0.09, type: 'sawtooth', slide: 1.02 }); },
  score() { tone(midi(84), 0.08, { vol: 0.08, type: 'square' }); tone(midi(91), 0.14, { vol: 0.08, type: 'square', at: 0.07 }); },
  threat() { tone(150, 0.25, { vol: 0.12, type: 'sawtooth', slide: 0.7 }); },
  win() { [0, 4, 7, 12, 16].forEach((n, i) => tone(midi(72 + n), 0.35, { vol: 0.1, type: 'triangle', at: i * 0.08 })); },
  lose() { [12, 7, 3, 0, -5].forEach((n, i) => tone(midi(60 + n), 0.4, { vol: 0.1, type: 'triangle', at: i * 0.13 })); },
  whoosh() { noise(0.3, { freq: 300, sweep: 2200, q: 0.9, vol: 0.1 }); },
  crit() { tone(midi(96), 0.3, { vol: 0.1, type: 'square' }); tone(midi(103), 0.3, { vol: 0.07, type: 'square', at: 0.08 }); },
  error() { tone(200, 0.08, { vol: 0.1, type: 'square' }); tone(150, 0.1, { vol: 0.1, type: 'square', at: 0.07 }); },
};

// ---------------- generative music ----------------
let musicTimer: number | null = null;
let musicRoot = 57;
let step = 0;
export function setMusicRoot(root: number) { musicRoot = root; }

export function startMusic() {
  if (!ac || musicTimer !== null) return;
  const beat = 0.34;
  let next = ac.currentTime + 0.1;
  const pattern = [0, 7, 12, 15, 12, 7, 10, 7];
  const chords = [0, -4, -7, -2];
  const tick = () => {
    if (!ac) return;
    while (next < ac.currentTime + 0.3) {
      const bar = Math.floor(step / 8) % chords.length;
      const root = musicRoot + chords[bar];
      if (settings.music > 0) {
        // arpeggio voice
        const n = root + 12 + pattern[step % 8];
        playMusic(midi(n), beat * 0.9, 0.05, 'triangle', next);
        // pad on bar start
        if (step % 8 === 0) {
          for (const iv of [0, 3, 7]) playMusic(midi(root + iv), beat * 8, 0.035, 'sine', next, 0.4);
          playMusic(midi(root - 12), beat * 8, 0.05, 'triangle', next, 0.2);
        }
      }
      step++; next += beat;
    }
  };
  musicTimer = window.setInterval(tick, 80);
}

function playMusic(freq: number, dur: number, vol: number, type: OscillatorType, t0: number, attack = 0.01) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0005, t0 + dur);
  o.connect(g); g.connect(musicBus);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

export function suspendAudio(on: boolean) {
  if (!ac) return;
  if (on) ac.suspend(); else ac.resume();
}
