// sound.js — bunyi-bunyi kecil yang disintesis sendiri dengan WebAudio.
// Tidak ada berkas audio: setiap bunyi dibuat dari osilator dan noise
// pada saat dibutuhkan, jadi game tetap diam sampai pemain berinteraksi.

let ctx = null;
let rainNode = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freqFrom, freqTo, seconds, type, volume, when = 0) {
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

// Langkah kaki lembut di tanah basah.
export function stepSound() {
  tone(140, 70, 0.07, 'triangle', 0.05);
}

// Klik antarmuka dan denting kecil saat hotspot dijawab.
export function clickSound() {
  tone(660, 520, 0.06, 'sine', 0.08);
}

// Bunyi "pop" hangat saat benda masuk tas.
export function pickupSound() {
  tone(300, 620, 0.12, 'sine', 0.12);
  tone(450, 900, 0.12, 'sine', 0.07, 0.05);
}

// Nada bingung pelan untuk gabungan benda yang tidak nyambung.
export function puzzledSound() {
  tone(220, 185, 0.16, 'triangle', 0.08);
}

// Lonceng kecil dua nada saat teka-teki selesai.
export function chimeSound() {
  tone(784, 784, 0.35, 'sine', 0.10);
  tone(1175, 1175, 0.5, 'sine', 0.08, 0.12);
}

// Dengung kucing: osilator rendah yang bergetar pelan.
export function purrSound() {
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const lfo = ac.createOscillator();
  const lfoGain = ac.createGain();
  osc.type = 'sawtooth';
  osc.frequency.value = 52;
  lfo.frequency.value = 24;
  lfoGain.gain.value = 0.035;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.05, t0 + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
  lfo.connect(lfoGain).connect(gain.gain);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0); lfo.start(t0);
  osc.stop(t0 + 1); lfo.stop(t0 + 1);
}

// Hujan latar: noise putih yang disaring rendah, sangat pelan,
// dimulai sekali setelah interaksi pertama pemain.
export function startRainAmbience() {
  const ac = ensureAudio();
  if (!ac || rainNode) return;
  const seconds = 2;
  const buffer = ac.createBuffer(1, ac.sampleRate * seconds, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 480;
  const gain = ac.createGain();
  gain.gain.value = 0.016;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
  rainNode = src;
}
