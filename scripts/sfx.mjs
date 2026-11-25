// Efek suara prosedural (tanpa hak cipta, dibuat dari rumus). Mono 44,1 kHz -> public/sfx/*.wav
// Usage: node scripts/sfx.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const R = 44100;
const TAU = Math.PI * 2;

// noise ber-biji (deterministik)
let seed = 20261117;
const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1;

const gen = (sec, fn) => {
  const n = Math.floor(sec * R), a = new Float32Array(n);
  for (let i = 0; i < n; i++) a[i] = fn(i / R, i);
  return a;
};
const sine = (f, t) => Math.sin(TAU * f * t);
const env = (t, atk, dec) => Math.min(1, t / atk) * Math.exp(-t / dec);
const lowpass = (a, k) => { let y = 0; for (let i = 0; i < a.length; i++) { y += k * (a[i] - y); a[i] = y; } return a; };
const mix = (...arrs) => {
  const n = Math.max(...arrs.map((x) => x.length)), o = new Float32Array(n);
  for (const x of arrs) for (let i = 0; i < x.length; i++) o[i] += x[i];
  return o;
};
const norm = (a, peak = 0.9) => {
  let m = 0; for (const v of a) m = Math.max(m, Math.abs(v));
  const g = m ? peak / m : 1;
  const fade = Math.floor(0.012 * R);
  return a.map((v, i) => v * g * (i > a.length - fade ? (a.length - i) / fade : 1));
};
// hamparan ketikan harus menyatu saat diulang: tanpa fade akhir dari norm()
const wav = (f32) => {
  const pcm = Buffer.alloc(f32.length * 2);
  f32.forEach((v, i) => pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(R, 24); h.writeUInt32LE(R * 2, 28);
  h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
};

// satu ketukan tombol (nada dan kecerahan bervariasi)
const keyHit = (pitch, amp) => gen(0.07, (t) => (rnd() * 0.55 + sine(pitch, t) * 0.45) * env(t, 0.0003, 0.012) * amp);
// hamparan ketikan 1,2 dtk yang bisa diulang: ±11 ketukan/dtk dengan jarak tak teratur
const keysbed = (() => {
  const out = new Float32Array(Math.floor(R * 1.2));
  let t = 0.02;
  while (t < 1.12) {
    const hit = keyHit(1100 + (rnd() + 1) * 700, 0.55 + (rnd() + 1) * 0.22);
    const at = Math.floor(t * R);
    for (let i = 0; i < hit.length && at + i < out.length; i++) out[at + i] += hit[i];
    t += 0.06 + (rnd() + 1) * 0.045;
  }
  return out;
})();

const fx = {
  // klik mouse: ketukan pendek dengan sedikit bodi
  click: mix(
    gen(0.06, (t) => (rnd() * 0.4 + sine(1300, t) * 0.6) * env(t, 0.0002, 0.009)),
    gen(0.08, (t) => sine(180, t) * env(t, 0.0005, 0.02) * 0.5),
  ),
  keysbed,
  // benturan berat untuk pembuka dan cap
  impact: mix(
    gen(1.1, (t) => sine(52 - 18 * Math.min(1, t * 3), t) * env(t, 0.002, 0.28)),
    lowpass(gen(0.6, (t) => rnd() * env(t, 0.001, 0.07)), 0.18),
  ),
  stamp: mix(
    gen(0.6, (t) => sine(96 - 40 * Math.min(1, t * 6), t) * env(t, 0.001, 0.12)),
    gen(0.25, (t) => rnd() * env(t, 0.0005, 0.018) * 0.7),
    gen(0.4, (t) => sine(1850, t) * env(t, 0.0005, 0.05) * 0.18),
  ),
  // letupan kecil saat kata muncul
  pop: gen(0.2, (t) => sine(520 + 520 * Math.min(1, t * 22), t) * env(t, 0.002, 0.045)),
  // geseran
  whoosh: (() => { const x = gen(0.75, (t) => rnd() * Math.sin(Math.PI * (t / 0.75)) ** 1.5); let y = 0; for (let i = 0; i < x.length; i++) { const k = 0.015 + 0.34 * Math.sin(Math.PI * (i / x.length)); y += k * (x[i] - y); x[i] = y * 2.4; } return x; })(),
  swipe: (() => { const x = gen(0.4, (t) => rnd() * Math.sin(Math.PI * (t / 0.4))); let y = 0; for (let i = 0; i < x.length; i++) { y += (0.05 + 0.25 * (i / x.length)) * (x[i] - y); x[i] = y * 2.2; } return x; })(),
  tick: gen(0.05, (t) => (rnd() * 0.6 + sine(2400, t) * 0.4) * env(t, 0.0003, 0.008)),
  key: gen(0.06, (t) => (rnd() * 0.5 + sine(1500, t) * 0.5) * env(t, 0.0003, 0.011)),
  // sonar
  ping: mix(
    gen(1.6, (t) => sine(1480 + 6 * Math.sin(TAU * 5 * t), t) * env(t, 0.004, 0.32)),
    gen(1.6, (t) => (t > 0.22 ? sine(1480, t) * env(t - 0.22, 0.004, 0.3) * 0.35 : 0)),
  ),
  riser: (() => { const x = gen(1.5, (t) => (rnd() * 0.5 + sine(160 + 1100 * (t / 1.5) ** 2, t) * 0.5) * (t / 1.5) ** 1.6); return lowpass(x, 0.35); })(),
  chime: mix(
    gen(1.4, (t) => (sine(880, t) + 0.5 * sine(1760, t)) * env(t, 0.003, 0.34) * 0.5),
    gen(1.4, (t) => (t > 0.14 ? (sine(1318.5, t) + 0.5 * sine(2637, t)) * env(t - 0.14, 0.003, 0.4) * 0.5 : 0)),
  ),
  ding: gen(1.0, (t) => (sine(1320, t) + 0.3 * sine(2640, t)) * env(t, 0.002, 0.25)),
};

const out = path.join(ROOT, 'public/sfx');
fs.mkdirSync(out, {recursive: true});
for (const [name, a] of Object.entries(fx)) fs.writeFileSync(path.join(out, `${name}.wav`), wav(name === 'keysbed' ? a : norm(a)));
console.log('sfx:', Object.keys(fx).join(', '));
