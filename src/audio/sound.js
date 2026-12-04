import { MOODS, noteFreq } from './music.js';

// Semua suara disintesis dengan Web Audio, jadi tidak ada file audio yang perlu dimuat.
// Browser baru mengizinkan suara setelah pemain menyentuh/menekan tombol, jadi konteks audio
// dibuat pada interaksi pertama, lalu musik yang sudah diminta langsung diputar.

const STORAGE_KEY = 'roro_mute';
const MUSIC_LEVEL = 0.16;
const SFX_LEVEL = 0.45;

let ctx = null;
let master = null;
let musicBus = null;
let sfxBus = null;
let noiseBuf = null;
let wanted = null;
let current = null;
const muteListeners = new Set();

const readMuted = () => {
  try { return globalThis.localStorage?.getItem(STORAGE_KEY) === '1'; } catch { return false; }
};
let muted = readMuted();

const AudioCtor = () => (typeof window === 'undefined' ? null : window.AudioContext || window.webkitAudioContext || null);

const ensureContext = () => {
  if (ctx) return true;
  const Ctor = AudioCtor();
  if (!Ctor) return false;
  ctx = new Ctor();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 1;
  master.connect(ctx.destination);
  musicBus = ctx.createGain();
  musicBus.gain.value = MUSIC_LEVEL;
  musicBus.connect(master);
  sfxBus = ctx.createGain();
  sfxBus.gain.value = SFX_LEVEL;
  sfxBus.connect(master);
  return true;
};

// ---------- bunyi dasar ----------
const envelope = (gain, t, attack, peak, decay) => {
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
};

const tone = (dest, { freq, t, type = 'sine', attack = 0.004, peak = 0.3, decay = 0.4, slideTo = null, detune = 0 }) => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + attack + decay);
  osc.detune.value = detune;
  envelope(gain, t, attack, peak, decay);
  osc.connect(gain).connect(dest);
  osc.start(t);
  osc.stop(t + attack + decay + 0.05);
};

const noiseBuffer = () => {
  if (noiseBuf) return noiseBuf;
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  return noiseBuf;
};

const noise = (dest, t, dur, peak, cutoff, type = 'bandpass') => {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer();
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = cutoff;
  const gain = ctx.createGain();
  envelope(gain, t, 0.003, peak, dur);
  src.connect(filter).connect(gain).connect(dest);
  src.start(t);
  src.stop(t + dur + 0.05);
};

// Bilah logam (saron/bonang): nada dasar plus parsial tak harmonis yang cepat hilang.
const metal = (dest, freq, t, peak = 0.25, decay = 1) => {
  tone(dest, { freq, t, peak, decay });
  tone(dest, { freq: freq * 2.76, t, peak: peak * 0.25, decay: decay * 0.35 });
  tone(dest, { freq: freq * 5.4, t, peak: peak * 0.08, decay: decay * 0.15 });
};

// Gong: dua nada rendah yang sedikit berbeda sehingga berdenyut ("ombak").
const gong = (dest, t, peak = 0.45, freq = 62) => {
  tone(dest, { freq, t, attack: 0.02, peak, decay: 4 });
  tone(dest, { freq: freq * 1.012, t, attack: 0.02, peak: peak * 0.7, decay: 3.5 });
  tone(dest, { freq: freq * 2.02, t, attack: 0.01, peak: peak * 0.2, decay: 1.5 });
};

const kendang = (dest, t, strong) => {
  tone(dest, { freq: strong ? 170 : 240, slideTo: strong ? 70 : 140, t, attack: 0.002, peak: strong ? 0.5 : 0.25, decay: strong ? 0.22 : 0.12 });
  noise(dest, t, 0.05, strong ? 0.12 : 0.06, 1800);
};

// ---------- efek suara ----------
const SFX = {
  ketik: (t, d) => tone(d, { freq: 620 + Math.random() * 90, type: 'triangle', t, peak: 0.05, decay: 0.03 }),
  pilih: (t, d) => tone(d, { freq: 880, type: 'triangle', t, peak: 0.1, decay: 0.05 }),
  konfirmasi: (t, d) => { metal(d, 784, t, 0.16, 0.3); metal(d, 1046, t + 0.07, 0.16, 0.4); },
  mulai: (t, d) => { gong(d, t, 0.5); metal(d, 392, t, 0.2, 1.4); metal(d, 587, t + 0.25, 0.16, 1.2); },
  ambil: (t, d) => [523, 659, 784, 1046].forEach((f, i) => metal(d, f, t + i * 0.07, 0.18, 0.5)),
  padam: (t, d) => noise(d, t, 0.35, 0.3, 900, 'lowpass'),
  titikAman: (t, d) => { gong(d, t, 0.25, 98); metal(d, 1175, t, 0.12, 0.9); },
  ketahuan: (t, d) => {
    tone(d, { freq: 880, type: 'square', t, peak: 0.1, decay: 0.12 });
    tone(d, { freq: 622, type: 'square', t: t + 0.14, peak: 0.1, decay: 0.3 });
    kendang(d, t, true);
  },
  curiga: (t, d) => {
    tone(d, { freq: 150, slideTo: 110, type: 'sawtooth', t, peak: 0.1, decay: 0.35 });
    tone(d, { freq: 159, slideTo: 116, type: 'sawtooth', t, peak: 0.08, decay: 0.35 });
  },
  pukul: (t, d) => { noise(d, t, 0.12, 0.4, 1200); tone(d, { freq: 200, slideTo: 60, t, peak: 0.4, decay: 0.15 }); },
  ilusi: (t, d) => [0, 1, 2, 3, 4].forEach((i) => tone(d, { freq: 600 + i * 90, t: t + i * 0.05, peak: 0.08, decay: 0.4, detune: i % 2 ? 25 : -25 })),
  pulih: (t, d) => [659, 784, 988, 1318].forEach((f, i) => tone(d, { freq: f, t: t + i * 0.06, peak: 0.1, decay: 0.5 })),
  menang: (t, d) => { [523, 659, 784, 1046].forEach((f, i) => metal(d, f, t + i * 0.12, 0.2, 0.8)); gong(d, t + 0.5, 0.35, 78); },
  kalah: (t, d) => [392, 330, 262, 196].forEach((f, i) => metal(d, f, t + i * 0.18, 0.18, 0.7)),
  sihir: (t, d) => {
    for (let i = 0; i < 8; i += 1) tone(d, { freq: 1200 + i * 150, t: t + i * 0.04, peak: 0.05, decay: 0.6 });
    noise(d, t, 0.6, 0.06, 4000, 'highpass');
  },
  gong: (t, d) => gong(d, t, 0.4),
};

export const SFX_NAMES = Object.keys(SFX);

export const sfx = (name) => {
  if (!ctx || muted || !SFX[name]) return;
  SFX[name](ctx.currentTime + 0.01, sfxBus);
};

// ---------- musik ----------
const schedule = (track) => {
  const { mood } = track;
  // Tab di latar belakang membuat timer tertinggal; lompat ke sekarang daripada memutar tumpukan nada.
  if (track.nextTime < ctx.currentTime - 0.1) track.nextTime = ctx.currentTime + 0.05;
  while (track.nextTime < ctx.currentTime + 0.2) {
    const i = track.step % mood.melody.length;
    const t = track.nextTime;
    const note = mood.melody[i];
    if (i === 0) gong(track.gain, t, 0.35);
    if (note !== null) {
      metal(track.gain, noteFreq(mood, note), t, 0.2, mood.beat * 3);
      if (i % 4 === 0) metal(track.gain, noteFreq(mood, note) / 2, t, 0.13, mood.beat * 4);
    }
    const hit = mood.drum?.[i % mood.drum.length];
    if (hit) kendang(track.gain, t, hit === 2);
    track.nextTime += mood.beat;
    track.step += 1;
  }
};

const stopMusic = (fade = 0.6) => {
  if (!current) return;
  const { gain, timer } = current;
  clearInterval(timer);
  const now = ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + fade);
  setTimeout(() => gain.disconnect(), fade * 1000 + 200);
  current = null;
};

const startMusic = (name) => {
  const mood = MOODS[name];
  if (!mood) return;
  stopMusic();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(mood.volume, now + 0.8);
  gain.connect(musicBus);
  const track = { name, mood, gain, step: 0, nextTime: now + 0.15 };
  track.timer = setInterval(() => schedule(track), 50);
  current = track;
  schedule(track);
};

// Minta suasana musik. Aman dipanggil berulang: suasana yang sama tidak diulang dari awal.
export const playMusic = (name) => {
  wanted = name;
  if (!ctx || current?.name === name) return;
  startMusic(name);
};

// ---------- mute ----------
export const isMuted = () => muted;

export const onMuteChange = (fn) => {
  muteListeners.add(fn);
  return () => muteListeners.delete(fn);
};

export const toggleMute = () => {
  muted = !muted;
  try { globalThis.localStorage?.setItem(STORAGE_KEY, muted ? '1' : '0'); } catch { /* penyimpanan tidak tersedia */ }
  if (master) master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.05);
  muteListeners.forEach((fn) => fn(muted));
  return muted;
};

// ---------- izin audio dari browser ----------
if (typeof window !== 'undefined') {
  // Untuk pengujian otomatis di browser.
  window.__sound = { state: () => ctx?.state ?? 'belum dibuat', music: () => current?.name ?? null, muted: () => muted };
  const unlock = () => {
    if (!ensureContext()) return;
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
    if (wanted && !current) startMusic(wanted);
  };
  ['pointerdown', 'keydown', 'touchend'].forEach((type) => window.addEventListener(type, unlock, { capture: true }));
  window.addEventListener('keydown', (e) => { if (e.key === 'm' || e.key === 'M') toggleMute(); });
  // HP: hentikan suara saat aplikasi ditinggal, lanjutkan saat kembali.
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  });
}
