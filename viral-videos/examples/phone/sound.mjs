// Soundtrack for index.html. Run with: node sound.mjs
// Writes sound.wav next to this file: 12 s, 48 kHz, 16-bit stereo. No packages.

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SR = 48000, DUR = 12, N = SR * DUR, TAU = 2 * Math.PI;

/* ---------- levels, as peak amplitude (1 = full scale) ---------- */
const CHIME_PEAK = 0.5;      // -6 dBFS, the loudest thing in the film
const BED_CEILING = 0.25;    // -12 dBFS, the most everything else may reach together
const HUM = 0.075, CLICK = 0.06, COVER = 0.08, TAP = 0.15;
const ROOM_RMS = 0.0025;     // about -52 dBFS

/* ---------- moments fixed in index.html ---------- */
const COVER_SEATS = 9.12;    // posePhone: the back cover finishes its drop
const PHONE_LANDS = 10.40;   // posePhone: 9.15 + 1.25, the rig is at rest again
const SCREEN_WAKES = 10.62;  // the wave starts at 10.45, its first pixels light here

/* ---------- helpers ---------- */
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const sm = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const dB = x => (20 * Math.log10(Math.max(x, 1e-9))).toFixed(1) + ' dBFS';
const stereo = () => [new Float64Array(N), new Float64Array(N)];
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function peakOf([L, R]) {
  let p = 0;
  for (let i = 0; i < N; i++) p = Math.max(p, Math.abs(L[i]), Math.abs(R[i]));
  return p;
}
function scale([L, R], g) {
  for (let i = 0; i < N; i++) { L[i] *= g; R[i] *= g; }
}

/* ---------- the camera, with the same keys and smoothing as index.html ---------- */
function track(keys, sigma) {
  const n = keys.length, T = keys.map(k => k[0]), V = keys.map(k => k[1]);
  const del = [], m = [];
  for (let i = 0; i < n - 1; i++) del.push((V[i + 1] - V[i]) / (T[i + 1] - T[i]));
  m[0] = del[0]; m[n - 1] = del[n - 2];
  for (let i = 1; i < n - 1; i++) {
    m[i] = del[i - 1] * del[i] <= 0 ? 0 : 2 * del[i - 1] * del[i] / (del[i - 1] + del[i]);
  }
  const raw = x => {
    if (x <= T[0]) return V[0] + m[0] * (x - T[0]);
    if (x >= T[n - 1]) return V[n - 1] + m[n - 1] * (x - T[n - 1]);
    let i = 0;
    while (x > T[i + 1]) i++;
    const h = T[i + 1] - T[i], s = (x - T[i]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * V[i] + (s3 - 2 * s2 + s) * h * m[i]
         + (-2 * s3 + 3 * s2) * V[i + 1] + (s3 - s2) * h * m[i + 1];
  };
  const STEP = 1 / 120, count = Math.round(DUR / STEP) + 1, table = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    let a = 0, w = 0;
    for (let k = -15; k <= 15; k++) {
      const o = k / 15 * 3, g = Math.exp(-0.5 * o * o);
      a += g * raw(i * STEP + o * sigma); w += g;
    }
    table[i] = a / w;
  }
  return x => {
    const f = clamp(x / STEP, 0, count - 1), i = Math.min(count - 2, Math.floor(f));
    return mix(table[i], table[i + 1], f - i);
  };
}
const lnD = track([
  [0, Math.log(0.030)], [1.2, Math.log(0.046)], [2.6, Math.log(0.16)], [4.1, Math.log(1.0)],
  [5.5, Math.log(6.5)], [6.8, Math.log(28)], [8.0, Math.log(115)], [8.9, Math.log(245)],
  [9.7, Math.log(325)], [12, Math.log(372)]
], 0.24);
const fieldOfView = track([[0, 40], [2, 38], [5, 31], [6.5, 28], [12, 28]], 0.4);

// 0 inside the chip, 1 at the end of the pull-back. Even steps are even zooms.
const LN_A = lnD(0), LN_B = lnD(DUR);
const openness = t => clamp((lnD(t) - LN_A) / (LN_B - LN_A), 0, 1);

// The moment something `half` mm from the centre reaches the side of the frame.
const halfWidth = t => Math.exp(lnD(t)) * Math.tan(fieldOfView(t) * Math.PI / 360) * 16 / 9;
function comesIntoView(half) {
  let lo = 0, hi = 10;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (halfWidth(mid) < half) lo = mid; else hi = mid;
  }
  return hi;
}
const reveals = [
  [0.0325, 'glowing lanes around the first cells'],
  [0.1, 'edge of the transistor lattice'],
  [0.325, 'streets of the logic block'],
  [0.75, 'edge of the logic block'],
  [2.5, 'light lines across the die'],
  [5.1, 'edge of the die'],
  [9, 'shield frame around the chip'],
  [23, 'edge of the logic board'],
  [36, 'the phone\'s metal band']
].map(([half, name]) => ({ t: comesIntoView(half), name }));

/* ---------- one struck object: decaying sines, [Hz, amplitude, decay in s] ---------- */
function strike([L, R], at, partials, gain, pan, attack) {
  const start = Math.round(at * SR), rise = Math.max(1, Math.round(attack * SR));
  const angle = (pan + 1) * Math.PI / 4;                    // equal power, 1 per side at centre
  const gl = gain * Math.SQRT2 * Math.cos(angle), gr = gain * Math.SQRT2 * Math.sin(angle);
  for (const [hz, amp, decay] of partials) {
    const len = Math.min(N - start, Math.ceil(decay * 10 * SR));
    for (let n = 0; n < len; n++) {
      const a = n < rise ? 0.5 - 0.5 * Math.cos(Math.PI * n / rise) : 1;
      const v = a * amp * Math.exp(-n / (decay * SR)) * Math.sin(TAU * hz * n / SR);
      L[start + n] += v * gl; R[start + n] += v * gr;
    }
  }
}

/* ---------- a small room: damped combs, then allpasses, different on each side ---------- */
const ROOM_L = { combs: [1427, 1601, 1723, 1867, 1999, 2137], passes: [557, 211] };
const ROOM_R = { combs: [1451, 1567, 1747, 1873, 2011, 2113], passes: [571, 223] };
function reverb(input, { combs, passes }, seconds) {
  const out = new Float64Array(N), DAMP = 0.45;
  for (const size of combs) {
    const buf = new Float64Array(size), g = Math.pow(10, -3 * size / (seconds * SR));
    let p = 0, low = 0;
    for (let i = 0; i < N; i++) {
      const y = buf[p];
      low = y * (1 - DAMP) + low * DAMP;
      buf[p] = input[i] + low * g;
      out[i] += y / combs.length;
      if (++p === size) p = 0;
    }
  }
  for (const size of passes) {
    const buf = new Float64Array(size);
    let p = 0;
    for (let i = 0; i < N; i++) {
      const x = out[i], y = buf[p] - 0.5 * x;
      buf[p] = x + 0.5 * y;
      out[i] = y;
      if (++p === size) p = 0;
    }
  }
  return out;
}
function addRoom(bus, send, seconds) {                      // send(t): how much goes to the room
  const [L, R] = bus, input = new Float64Array(N);
  for (let i = 0; i < N; i++) input[i] = 0.5 * (L[i] + R[i]) * send(i / SR);
  const wl = reverb(input, ROOM_L, seconds), wr = reverb(input, ROOM_R, seconds);
  for (let i = 0; i < N; i++) { L[i] += wl[i]; R[i] += wr[i]; }
}

/* ======================= the bed: hum, clicks, tap, room ======================= */
const bed = stereo();

// Mains hum. It starts close and mono. As the camera leaves, it recedes and its
// upper harmonics drift apart between the ears. It is gone before the phone lands.
{
  // [Hz, amplitude, how far the right side drifts in phase]
  const harmonics = [[60, 0.8, 0], [120.05, 0.7, 0.5], [180, 0.35, -0.9], [240.1, 0.22, 1.3], [300, 0.12, -1.7], [420.1, 0.06, 2.1], [540, 0.03, -2.4]];
  const [L, R] = bed;
  for (let i = 0; i < N; i++) {
    const t = i / SR, open = openness(t);
    const level = HUM * sm(0, 0.25, t) * (1 - open) * (1 - sm(8.3, 10.2, t)) * (1 + 0.04 * Math.sin(TAU * 0.45 * t));
    if (level <= 0) continue;
    for (let k = 0; k < harmonics.length; k++) {
      const [hz, amp, drift] = harmonics[k], phase = TAU * hz * t + k * 1.1;
      L[i] += level * amp * Math.sin(phase);
      R[i] += level * amp * Math.sin(phase + drift * open);
    }
  }
}

// One soft click per reveal: high for tiny parts, lower as the parts get bigger,
// and further off centre as the space widens.
reveals.forEach(({ t }, i) => {
  const hz = 2600 * Math.pow(1200 / 2600, i / (reveals.length - 1));
  const pan = (i % 2 ? 1 : -1) * 0.5 * openness(t);
  strike(bed, t, [[hz, 1, 0.005], [hz * 1.52, 0.35, 0.003], [hz * 0.5, 0.4, 0.008]], CLICK, pan, 0.001);
});
strike(bed, COVER_SEATS, [[900, 1, 0.006], [1370, 0.4, 0.004], [310, 0.6, 0.014]], COVER, 0, 0.001);

// The phone set down on wood: a short low knock with a little contact noise.
strike(bed, PHONE_LANDS, [[140, 0.8, 0.035], [230, 0.6, 0.022], [410, 0.3, 0.012]], TAP, 0, 0.002);
{
  const r = rng(41), [L, R] = bed, start = Math.round(PHONE_LANDS * SR);
  let low = 0;
  for (let n = 0; n < 0.06 * SR; n++) {
    low += ((r() * 2 - 1) - low) * 0.12;
    const v = 2 * TAP * low * sm(0, 0.002, n / SR) * Math.exp(-n / (0.006 * SR));
    L[start + n] += v; R[start + n] += v;
  }
}

addRoom(bed, t => 0.04 + 0.4 * openness(t), 0.55);

// Room tone. Its filter never moves and it rises over several seconds at a very
// low level, so it is felt as space and never heard as a sweep.
{
  const hiss = seed => {
    const r = rng(seed), out = new Float64Array(N);
    const a = 1 - Math.exp(-TAU * 500 / SR), b = 1 - Math.exp(-TAU * 50 / SR);
    let x = 0, y = 0, z = 0;
    for (let i = -SR; i < N; i++) {                         // one second to settle first
      x += ((r() * 2 - 1) - x) * a;
      y += (x - y) * a;
      z += (y - z) * b;
      if (i >= 0) out[i] = y - z;
    }
    let sum = 0;
    for (let i = 0; i < N; i++) sum += out[i] * out[i];
    const g = 1 / Math.sqrt(sum / N);
    for (let i = 0; i < N; i++) out[i] *= g;
    return out;
  };
  const both = hiss(101), left = hiss(202), right = hiss(303), [L, R] = bed;
  for (let i = 0; i < N; i++) {
    const g = ROOM_RMS * sm(3, 9.5, i / SR);
    L[i] += g * (0.6 * both[i] + 0.8 * left[i]);
    R[i] += g * (0.6 * both[i] + 0.8 * right[i]);
  }
}

/* ======================= the chime ======================= */
// A single note at 480 Hz, three octaves above the hum, so the two agree.
const chime = stereo();
for (const [pan, hz] of [[-1, 479.9], [1, 480.1]]) {
  strike(chime, SCREEN_WAKES, [
    [hz * 0.5, 0.22, 0.26], [hz, 1, 0.30], [hz * 2, 0.32, 0.20], [hz * 3, 0.1, 0.11], [hz * 5.04, 0.03, 0.04]
  ], 1, pan, 0.006);
}
addRoom(chime, () => 0.22, 0.55);

/* ======================= balance, mix, write ======================= */
scale(chime, CHIME_PEAK / peakOf(chime));
const bedPeak = peakOf(bed);
if (bedPeak > BED_CEILING) scale(bed, BED_CEILING / bedPeak);

const master = stereo();
for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) {
  const ends = Math.min(1, (N - 1 - i) / (0.04 * SR));      // 40 ms, so the file ends without a tick
  master[c][i] = (bed[c][i] + chime[c][i]) * ends;
}

const bytes = N * 2 * 2, wav = Buffer.alloc(44 + bytes);
wav.write('RIFF', 0, 'ascii');
wav.writeUInt32LE(36 + bytes, 4);
wav.write('WAVE', 8, 'ascii');
wav.write('fmt ', 12, 'ascii');
wav.writeUInt32LE(16, 16);           // fmt chunk size
wav.writeUInt16LE(1, 20);            // PCM
wav.writeUInt16LE(2, 22);            // channels
wav.writeUInt32LE(SR, 24);
wav.writeUInt32LE(SR * 4, 28);       // bytes per second
wav.writeUInt16LE(4, 32);            // bytes per stereo sample
wav.writeUInt16LE(16, 34);           // bits per sample
wav.write('data', 36, 'ascii');
wav.writeUInt32LE(bytes, 40);
const dither = rng(7);
for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) {
  const v = Math.round(master[c][i] * 32767 + dither() - dither());
  wav.writeInt16LE(clamp(v, -32768, 32767), 44 + (i * 2 + c) * 2);
}
const file = fileURLToPath(new URL('./sound.wav', import.meta.url));
writeFileSync(file, wav);

const line = (t, name) => console.log(t.toFixed(2).padStart(6) + ' s  ' + name);
console.log('Wrote ' + file);
for (const { t, name } of reveals) line(t, 'click: ' + name);
line(COVER_SEATS, 'click: back cover seats');
line(PHONE_LANDS, 'tap: phone lands');
line(SCREEN_WAKES, 'chime: screen wakes');
console.log('Chime peak ' + dB(peakOf(chime)) + ', everything else ' + dB(peakOf(bed)) + ', full mix ' + dB(peakOf(master)));
