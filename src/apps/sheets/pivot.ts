// Tata letak UI pivot table Google Sheets (mulai episode Pivot, L1-4). Murni (tanpa React): dipakai Sheets.tsx (gambar),
// resolve.ts (sasaran kursor/kamera), dan tes. Koordinat lokal konten aplikasi Sheets.
//  - Panel "Pivot table editor" di kanan: kotak Range, lalu bagian Rows / Columns / Values / Filters, masing-masing
//    berjudul + tombol Add, dan kartu field yang sudah ditambahkan.
//  - Popup pemilih field di bawah tombol Add (kejadian sheet.pvadd).
//  - Popover "Filter by values" di bawah kartu filter (kejadian sheet.pvfilter).
//  - Dialog "Create pivot table" (kejadian sheet.pvdialog).
//  - Menu klik kanan sel + submenu (kejadian sheet.ctx), mis. Create pivot date group > Year-Month.
import type {Rect} from '../../core/types';
import {cellRectL, type SheetCfg} from './layout';

export const PV_SECS = ['Rows', 'Columns', 'Values', 'Filters'] as const;
export type PvSec = (typeof PV_SECS)[number];
export interface PvCard {
  field: string;
  /** baris kecil di bawah nama field (mis. "Summarise by: SUM") */
  sub: string;
  /** frame kartu muncul */
  t: number;
}
export type PvFields = Record<PvSec, PvCard[]>;
export const emptyFields = (): PvFields => ({Rows: [], Columns: [], Values: [], Filters: []});

export const PVW = 360;
export const PV = {head: 60, rangeLabel: 66, rangeBox: 80, rangeH: 34, secTop: 124, secH: 36, cardH: 52, cardGap: 6, gap: 8, addW: 66, addH: 28};

/** panel penuh (kanan, dari bilah rumus sampai bilah tab) */
export const pvPanelRect = (w: number, h: number, formulaY: number, tabsH: number): Rect => ({x: w - PVW, y: formulaY, w: PVW, h: h - formulaY - tabsH});

export interface PvSecLay {
  sec: PvSec;
  head: Rect;
  add: Rect;
  cards: Rect[];
}
/** posisi bagian dan kartu: tinggi bagian mengikuti jumlah kartu yang sudah ada */
export const pvLayout = (panel: Rect, fields: PvFields): {range: Rect; secs: PvSecLay[]} => {
  const x = panel.x + 18;
  const w = panel.w - 36;
  let y = panel.y + PV.secTop;
  const secs = PV_SECS.map((sec) => {
    const head = {x, y, w, h: PV.secH};
    const add = {x: x + w - PV.addW, y: y + (PV.secH - PV.addH) / 2, w: PV.addW, h: PV.addH};
    y += PV.secH;
    const cards = fields[sec].map(() => {
      const r = {x, y, w, h: PV.cardH};
      y += PV.cardH + PV.cardGap;
      return r;
    });
    y += PV.gap;
    return {sec, head, add, cards};
  });
  return {range: {x, y: panel.y + PV.rangeBox, w, h: PV.rangeH}, secs};
};

export const PICK_ITEM = 32;
/** jarak dari dasar panel: popup yang melewatinya dibuka ke atas */
export const FLIP = 140;
/** popup di bawah tombol Add; dibalik ke atas bila melewati `bottom` (batas bawah panel) */
export const pvPickerRect = (add: Rect, n: number, bottom = Infinity): Rect => {
  const h = n * PICK_ITEM + 12;
  const below = add.y + add.h + 4;
  // popup yang turun melewati (bottom - FLIP) dibuka ke atas: di portrait, bagian bawah panel jatuh di pita subtitle
  return {x: add.x + add.w - 210, y: below + h > bottom - FLIP ? add.y - h - 4 : below, w: 210, h};
};
export const pvPickItemRect = (add: Rect, options: string[], opt: string, bottom = Infinity): Rect => {
  const p = pvPickerRect(add, options.length, bottom);
  const i = options.indexOf(opt);
  if (i < 0) throw new Error(`field pivot tidak ada: ${opt}`);
  return {x: p.x + 6, y: p.y + 6 + i * PICK_ITEM, w: p.w - 12, h: PICK_ITEM};
};

/** popover Filter by values di bawah kartu filter; dibalik ke atas kartu bila melewati `bottom` */
export const FP = {head: 40, links: 30, search: 44, item: 32, foot: 52, w: 290};
/** jangkar popover filter kolom: sel kepala (kiri popover = kiri sel) */
export const colFilterAnchor = (tc: SheetCfg, ref: string, scroll: number): Rect => {
  const c = cellRectL(tc, ref);
  return {x: c.x, y: c.y - scroll, w: FP.w, h: c.h};
};

export const pvFilterRect = (card: Rect, n: number, bottom = Infinity): Rect => {
  const h = FP.head + FP.links + FP.search + n * FP.item + FP.foot;
  const below = card.y + card.h + 4;
  return {x: card.x + card.w - FP.w, y: below + h > bottom - FLIP ? card.y - h - 4 : below, w: FP.w, h};
};
export const pvFilterItemRect = (card: Rect, values: string[], v: string, bottom = Infinity): Rect => {
  const p = pvFilterRect(card, values.length, bottom);
  const i = values.indexOf(v);
  if (i < 0) throw new Error(`nilai filter tidak ada: ${v}`);
  return {x: p.x + 10, y: p.y + FP.head + FP.links + FP.search + i * FP.item, w: p.w - 20, h: FP.item};
};
export const pvFilterOkRect = (card: Rect, n: number, bottom = Infinity): Rect => {
  const p = pvFilterRect(card, n, bottom);
  return {x: p.x + p.w - 84, y: p.y + p.h - 44, w: 70, h: 34};
};

/** menu "Filter by condition" di bawah sel kepala (sheet.condfilter, episode StokP2); rata kanan dengan sel */
export const FC = {w: 300, h: 176, title: 14, field: 48, fieldH: 40, input: 100, inputH: 40, item: 32, foot: 44};
export const FC_CONDS = ['None', 'Cell is empty', 'Text contains', 'Text does not contain', 'Text starts with'];
export const condFilterRect = (tc: SheetCfg, ref: string, scroll: number): Rect => {
  const c = cellRectL(tc, ref);
  return {x: c.x + c.w - FC.w, y: c.y - scroll + c.h + 4, w: FC.w, h: FC.h};
};
export const condFieldRect = (p: Rect): Rect => ({x: p.x + 14, y: p.y + FC.field, w: p.w - 28, h: FC.fieldH});
export const condListRect = (p: Rect): Rect => ({x: p.x + 14, y: p.y + FC.field + FC.fieldH + 2, w: p.w - 28, h: FC_CONDS.length * FC.item + 12});
export const condOptRect = (p: Rect, cond: string): Rect => {
  const l = condListRect(p);
  const i = FC_CONDS.indexOf(cond);
  if (i < 0) throw new Error(`kondisi saringan tidak ada: ${cond}`);
  return {x: l.x + 6, y: l.y + 6 + i * FC.item, w: l.w - 12, h: FC.item};
};
export const condInputRect = (p: Rect): Rect => ({x: p.x + 14, y: p.y + FC.input, w: p.w - 28, h: FC.inputH});
export const condOkRect = (p: Rect): Rect => ({x: p.x + p.w - 84, y: p.y + p.h - FC.foot, w: 70, h: 34});

/** dialog Create pivot table (tengah konten) */
export const PVD = {w: 470, h: 318};
export const pvDialogRect = (w: number, h: number): Rect => ({x: (w - PVD.w) / 2, y: (h - PVD.h) / 2 - 60, w: PVD.w, h: PVD.h});
export const pvDialogRangeRect = (w: number, h: number): Rect => {
  const d = pvDialogRect(w, h);
  return {x: d.x + 26, y: d.y + 88, w: d.w - 52, h: 40};
};
export const pvDialogCreateRect = (w: number, h: number): Rect => {
  const d = pvDialogRect(w, h);
  return {x: d.x + d.w - 118, y: d.y + d.h - 60, w: 94, h: 40};
};

/** menu klik kanan sel */
export const CTX_ITEMS: {label: string; sub?: boolean; sep?: boolean}[] = [
  {label: 'Cut'},
  {label: 'Copy'},
  {label: 'Paste'},
  {label: 'Insert 1 row above', sep: true},
  {label: 'Delete row'},
  {label: 'Create pivot date group', sub: true, sep: true},
  {label: 'Refresh pivot table'},
];
// submenu Create pivot date group (bagian bawah daftar asli Sheets; pilihan jam/menit/detik tidak ditampilkan supaya muat di portrait)
export const CTX_SUB = ['Day of the month', 'Month', 'Quarter', 'Year', 'Year-Month', 'Year-Quarter'];
export const CTX_ITEM = 32;
export const CTX_W = 256;
export const CTX_SUB_W = 196;
/** menu muncul di titik klik kanan (sedikit ke kanan-bawah dari tengah sel) */
export const ctxRect = (cell: Rect, items = CTX_ITEMS): Rect => ({x: cell.x + cell.w * 0.5, y: cell.y + cell.h * 0.6, w: CTX_W, h: items.length * CTX_ITEM + 16});
/** daftar item menu klik kanan: bawaan CTX_ITEMS, atau label pengganti (kejadian sheet.ctx {items}) */
export const ctxItemsOf = (labels?: string[]) => (labels ? labels.map((label, i) => ({label, sub: false, sep: i > 0 && /^(Insert|Show edit|View more)/.test(label)})) : CTX_ITEMS);
export const ctxItemRect = (cell: Rect, label: string, items = CTX_ITEMS): Rect => {
  const m = ctxRect(cell, items);
  const i = items.findIndex((x) => x.label === label);
  if (i < 0) throw new Error(`item menu klik kanan tidak ada: ${label}`);
  return {x: m.x + 6, y: m.y + 8 + i * CTX_ITEM, w: m.w - 12, h: CTX_ITEM};
};
export const ctxSubRect = (cell: Rect, label: string): Rect => {
  const it = ctxItemRect(cell, label);
  return {x: it.x + it.w + 4, y: it.y - 8, w: CTX_SUB_W, h: CTX_SUB.length * CTX_ITEM + 16};
};
export const ctxSubItemRect = (cell: Rect, label: string, child: string): Rect => {
  const p = ctxSubRect(cell, label);
  const i = CTX_SUB.indexOf(child);
  if (i < 0) throw new Error(`submenu klik kanan tidak ada: ${child}`);
  return {x: p.x + 6, y: p.y + 8 + i * CTX_ITEM, w: p.w - 12, h: CTX_ITEM};
};
