// Conditional formatting Google Sheets (mulai episode Warna, L1-6). Murni (tanpa React): dipakai state.ts (aturan),
// Sheets.tsx/CfUI.tsx (gambar), resolve.ts (sasaran kursor/kamera), dan tes. Koordinat lokal konten aplikasi Sheets.
//  - Panel "Conditional format rules" di kanan (naskah/tampilan_spreadsheet/conditional_formatting.png): tab
//    Single color / Color scale, Apply to range, Format rules (Format cells if… + kotak nilai), Formatting style
//    (pratinjau + bilah gaya dengan ember warna isi), Cancel / Done, + Add another rule.
//  - Popup daftar kondisi di bawah dropdown (sheet.cfdrop) dan palet warna isi di bawah ember (sheet.cfpalette).
// Aturan dievaluasi per sel seperti Sheets: custom formula ditulis untuk sel kiri atas rentang lalu digeser relatif
// (shiftFormula) ke tiap sel; rujukan bertanda $ tidak bergeser.
import type {Rect} from '../../core/types';
import {parseRange} from '../../engine/a1';
import {shiftFormula} from '../../engine/fill';

export const CF_CONDS = ['Is not empty', 'Is empty', 'Text contains', 'Less than', 'Greater than or equal to', 'Is equal to', 'Custom formula is'];
/** warna isi bawaan Sheets untuk aturan baru (hijau muda) */
export const CF_DEFAULT_BG = '#b7e1cd';

/** Satu aturan seperti terlihat di panel (isi kotak-kotaknya). */
export interface CfDraft {
  id: string;
  range: string;
  cond: string;
  /** isi kotak nilai/rumus, mis. "100%" atau "=$E2<100%" */
  value: string;
  bg: string;
}

/** Nilai teks kotak (mis. "100%", "0,95") sebagai angka; null bila bukan angka. */
export const cfNumber = (s: string): number | null => {
  const t = s.trim().replace(',', '.');
  const m = /^(-?\d+(?:\.\d+)?)(%?)$/.exec(t);
  if (!m) return null;
  return parseFloat(m[1]) / (m[2] ? 100 : 1);
};

export type CfVal = number | string | boolean | undefined | object;
/**
 * Apakah aturan berlaku di sel (c, r). `val` = nilai sel itu; `evalAt` = nilai rumus lepas di sheet ini.
 * Aturan yang belum lengkap (kondisi bawaan "Is not empty" yang baru dibuka, nilai kosong) tidak mewarnai apa pun.
 */
export const cfHit = (d: CfDraft, c: number, r: number, val: CfVal, evalAt: (raw: string) => CfVal): boolean => {
  const rg = parseRange(d.range);
  if (!rg || c < rg.c0 || c > rg.c1 || r < rg.r0 || r > rg.r1) return false;
  if (d.cond === 'Less than' || d.cond === 'Greater than or equal to' || d.cond === 'Is equal to') {
    const n = cfNumber(d.value);
    if (n === null || typeof val !== 'number') return false;
    return d.cond === 'Less than' ? val < n : d.cond === 'Is equal to' ? val === n : val >= n;
  }
  if (d.cond === 'Custom formula is') {
    if (!d.value.startsWith('=') || d.value.length < 2) return false;
    return evalAt(shiftFormula(d.value, r - rg.r0, c - rg.c0)) === true;
  }
  return false;
};

/**
 * Color scale (episode Laporan): gradasi putih (nilai terkecil di rentang) -> `bg` (terbesar), seperti pratinjau bawaan
 * Sheets "Min value / Max value". Sel kosong/teks tidak diwarnai. null = sel di luar aturan.
 */
export const cfScale = (d: CfDraft, c: number, r: number, val: CfVal, evalAt: (raw: string) => CfVal): string | null => {
  const rg = parseRange(d.range);
  if (!rg || c < rg.c0 || c > rg.c1 || r < rg.r0 || r > rg.r1 || typeof val !== 'number') return null;
  const lo = evalAt(`=MIN(${d.range})`);
  const hi = evalAt(`=MAX(${d.range})`);
  if (typeof lo !== 'number' || typeof hi !== 'number' || hi <= lo) return null;
  return mixHex('#ffffff', d.bg, Math.max(0, Math.min(1, (val - lo) / (hi - lo))));
};

/** Warna isi sel (c, r) dari daftar aturan: aturan teratas yang berlaku menang (seperti Sheets). */
export const cfColor = (rules: CfDraft[], c: number, r: number, val: CfVal, evalAt: (raw: string) => CfVal): string | undefined => {
  for (const d of rules) {
    if (d.cond === 'Color scale') {
      const col = cfScale(d, c, r, val, evalAt);
      if (col) return col;
    } else if (cfHit(d, c, r, val, evalAt)) return d.bg;
  }
  return undefined;
};

/** tab Single color / Color scale di panel (cftab:<nama>) */
export const cfTabRect = (L: CfLay, name: string): Rect => {
  const i = name === 'Color scale' ? 1 : 0;
  return {x: L.tabs.x + (i * L.tabs.w) / 2, y: L.tabs.y, w: L.tabs.w / 2, h: L.tabs.h};
};

/** Campuran dua warna hex (#rrggbb) */
export const mixHex = (a: string, b: string, p: number): string => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const x = h(a);
  const y = h(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * p).toString(16).padStart(2, '0')).join('')}`;
};

// ---------------------------------------------------------------- geometri panel
export const CFW = 340;
/** panel penuh (kanan, dari bilah rumus sampai bilah tab) */
export const cfPanelRect = (w: number, h: number, formulaY: number, tabsH: number): Rect => ({x: w - CFW, y: formulaY, w: CFW, h: h - formulaY - tabsH});

export interface CfLay {
  title: Rect;
  tabs: Rect;
  rangeLabel: Rect;
  range: Rect;
  rulesHead: Rect;
  condLabel: Rect;
  cond: Rect;
  value: Rect;
  styleLabel: Rect;
  style: Rect;
  tools: Rect;
  fill: Rect;
  cancel: Rect;
  done: Rect;
  divider: number;
  add: Rect;
}
export const cfLayout = (p: Rect): CfLay => {
  const x = p.x + 20;
  const w = p.w - 40;
  const y = p.y;
  return {
    title: {x, y: y + 14, w, h: 34},
    tabs: {x: p.x + 20, y: y + 58, w: p.w - 40, h: 42},
    rangeLabel: {x, y: y + 116, w, h: 22},
    range: {x, y: y + 142, w, h: 40},
    rulesHead: {x, y: y + 202, w, h: 24},
    condLabel: {x, y: y + 236, w, h: 18},
    cond: {x, y: y + 258, w, h: 40},
    value: {x, y: y + 308, w, h: 40},
    styleLabel: {x, y: y + 356, w, h: 18},
    style: {x, y: y + 376, w, h: 34},
    tools: {x, y: y + 410, w, h: 38},
    fill: {x: x + 196, y: y + 414, w: 40, h: 30},
    cancel: {x: x + w - 194, y: y + 462, w: 96, h: 38},
    done: {x: x + w - 86, y: y + 462, w: 86, h: 38},
    divider: y + 514,
    add: {x: x - 4, y: y + 522, w: 200, h: 34},
  };
};

/** popup daftar kondisi di bawah dropdown */
export const CF_ITEM = 32;
export const cfDropRect = (L: CfLay): Rect => ({x: L.cond.x, y: L.cond.y + L.cond.h + 4, w: L.cond.w, h: CF_CONDS.length * CF_ITEM + 12});
export const cfDropItemRect = (L: CfLay, cond: string): Rect => {
  const p = cfDropRect(L);
  const i = CF_CONDS.indexOf(cond);
  if (i < 0) throw new Error(`kondisi conditional formatting tidak ada: ${cond}`);
  return {x: p.x + 6, y: p.y + 6 + i * CF_ITEM, w: p.w - 12, h: CF_ITEM};
};

/** palet warna isi di bawah ember: baris 1 warna standar, baris 2 pastel proyek */
export const CF_SWATCHES = [
  ['#000000', '#5f6368', '#ea4335', '#fbbc04', '#34a853', '#4285f4', '#9334e6', '#ffffff'],
  ['#ffd6cc', '#ffe3c2', '#fff0b3', '#cdeedd', '#d4ecfb', '#e4ddfb', '#f8d7ea', '#eef1f4'],
];
export const SW = {cell: 30, pad: 12, head: 34};
export const cfPaletteRect = (L: CfLay): Rect => {
  const w = SW.pad * 2 + 8 * SW.cell;
  return {x: L.fill.x + L.fill.w - w + 20, y: L.fill.y + L.fill.h + 6, w, h: SW.head + 2 * SW.cell + SW.pad};
};
export const cfSwatchRect = (L: CfLay, color: string): Rect => {
  const p = cfPaletteRect(L);
  for (let r = 0; r < CF_SWATCHES.length; r++) {
    const c = CF_SWATCHES[r].indexOf(color);
    if (c >= 0) return {x: p.x + SW.pad + c * SW.cell, y: p.y + SW.head + r * SW.cell, w: SW.cell, h: SW.cell};
  }
  throw new Error(`warna palet tidak ada: ${color}`);
};
