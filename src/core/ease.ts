import {Easing} from 'remotion';

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const prog = (f: number, t0: number, d: number) => (d <= 0 ? (f >= t0 ? 1 : 0) : clamp((f - t0) / d));

export const inOut = Easing.bezier(0.45, 0, 0.2, 1);
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const move = Easing.bezier(0.33, 0, 0.15, 1);
export const backOut = (p: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};

/** Acak deterministik (mulberry32) berbasis biji. */
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Jumlah karakter yang sudah diketik pada progres p (0..1): hampir seragam dengan sedikit ketidakteraturan. */
export const typedCount = (len: number, p: number) => {
  const q = clamp(p + 0.012 * Math.sin(p * 58) * (1 - p) * p * 4);
  return Math.floor(clamp(q) * len + (p >= 1 ? 1e-6 : 0));
};
