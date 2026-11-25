import type {Fmt, FormatId} from './types';

export const FPS = 30;
export const WORLD = {w: 1920, h: 1080};

export const FORMATS: Record<FormatId, Fmt> = {
  // Landscape: desktop utuh pada zoom 1, kamera hanya mendekat ringan.
  '16x9': {id: '16x9', w: 1920, h: 1080, portrait: false, minZoom: 1, maxZoom: 2.2, safe: {x: 0, y: 0, w: 1920, h: 940}},
  // Portrait: kanvas 1080x1920 hanya memuat irisan desktop 607x1080, jadi kamera selalu memperbesar (>=1,78x).
  // Zona aman mengikuti proyek Reels lain: konten y 300-1400, caption sekitar y 1496.
  '9x16': {id: '9x16', w: 1080, h: 1920, portrait: true, minZoom: 1920 / 1080, maxZoom: 3.2, safe: {x: 0, y: 300, w: 1080, h: 1100}},
};

export const sec = (s: number) => Math.round(s * FPS);
