// Geometri UI kerja tim di Sheets (episode ManualVsRumus, Long 3): dialog Share, panel Version history,
// panel Protected sheets & ranges + dialog izin, kotak Show edit history, dan penanda kursor kolaborator.
// Dipakai TeamUI.tsx (gambar) dan resolve.ts (sasaran kursor/kamera), jadi kursor mendarat di tombol yang benar.
// Semua kejadian memakai `steps: [{at, ...}]` (at = frame relatif awal kejadian): keadaan = gabungan langkah yang sudah lewat.
import type {Rect} from '../../core/types';
import {cellRectL, panelRect, type SheetCfg} from './layout';

/** gabungan langkah `steps` yang sudah lewat pada frame relatif `rel` */
export const stepsAt = <T extends Record<string, unknown>>(steps: ({at: number} & T)[] | undefined, rel: number): Partial<T> => {
  const out: Record<string, unknown> = {};
  for (const s of steps ?? []) if (rel >= s.at) Object.assign(out, s);
  delete out.at;
  return out as Partial<T>;
};

// ------------------------------------------------------------------ Share
export const SHARE = {w: 560, h: 486, row: 46};
export const SHARE_ROLES = ['Viewer', 'Commenter', 'Editor'];
export const SHARE_GENERAL = ['Restricted', 'Anyone with the link'];
export const shareRect = (w: number, h: number): Rect => ({x: Math.round((w - SHARE.w) / 2), y: Math.round((h - SHARE.h) / 2) - 10, w: SHARE.w, h: SHARE.h});
export const shareParts = (w: number, h: number) => {
  const d = shareRect(w, h);
  const genY = d.y + 330;
  return {
    box: d,
    input: {x: d.x + 24, y: d.y + 66, w: d.w - 48, h: 46},
    /** baris orang ke-i (0 = pemilik) */
    person: (i: number): Rect => ({x: d.x + 24, y: d.y + 150 + i * SHARE.row, w: d.w - 48, h: SHARE.row}),
    general: {x: d.x + 76, y: genY + 30, w: 230, h: 30},
    role: {x: d.x + d.w - 24 - 130, y: genY + 30, w: 130, h: 34},
    copy: {x: d.x + 24, y: d.y + d.h - 62, w: 140, h: 40},
    done: {x: d.x + d.w - 24 - 92, y: d.y + d.h - 62, w: 92, h: 40},
    genY,
  };
};
/** menu pilihan di bawah tombol `anchor` */
export const menuRect = (anchor: Rect, n: number, w = 230): Rect => ({x: anchor.x, y: anchor.y + anchor.h + 4, w, h: n * 40 + 12});
export const menuItemRect = (anchor: Rect, n: number, i: number, w = 230): Rect => {
  const m = menuRect(anchor, n, w);
  return {x: m.x + 6, y: m.y + 6 + i * 40, w: m.w - 12, h: 40};
};

// ------------------------------------------------------------------ Version history (panel kanan)
export const verParts = (cfg: SheetCfg, w: number, h: number) => {
  const pr = panelRect(cfg, w, h);
  return {
    panel: pr,
    head: {x: pr.x, y: pr.y, w: pr.w, h: 150},
    restore: {x: pr.x + 20, y: pr.y + 62, w: 210, h: 40},
    item: (i: number): Rect => ({x: pr.x + 8, y: pr.y + 124 + i * 76, w: pr.w - 16, h: 70}),
  };
};

// ------------------------------------------------------------------ Protected sheets & ranges
export const protParts = (cfg: SheetCfg, w: number, h: number) => {
  const pr = panelRect(cfg, w, h);
  return {
    panel: pr,
    head: {x: pr.x, y: pr.y, w: pr.w, h: 330},
    desc: {x: pr.x + 20, y: pr.y + 110, w: pr.w - 40, h: 44},
    range: {x: pr.x + 20, y: pr.y + 196, w: pr.w - 40, h: 44},
    setperm: {x: pr.x + pr.w - 20 - 168, y: pr.y + 268, w: 168, h: 40},
  };
};
export const PERM = {w: 540, h: 330};
export const permParts = (w: number, h: number) => {
  const d: Rect = {x: Math.round((w - PERM.w) / 2), y: Math.round((h - PERM.h) / 2) - 20, w: PERM.w, h: PERM.h};
  return {
    box: d,
    warn: {x: d.x + 26, y: d.y + 76, w: d.w - 52, h: 40},
    restrict: {x: d.x + 26, y: d.y + 128, w: d.w - 52, h: 40},
    who: {x: d.x + 62, y: d.y + 178, w: 220, h: 40},
    done: {x: d.x + d.w - 26 - 92, y: d.y + d.h - 62, w: 92, h: 40},
  };
};

// ------------------------------------------------------------------ Show edit history (kotak di kanan sel)
export const editHistRect = (cfg: SheetCfg, ref: string, scroll: number): Rect => {
  const c = cellRectL(cfg, ref);
  return {x: c.x + c.w + 8, y: c.y - scroll - 12, w: 340, h: 132};
};
