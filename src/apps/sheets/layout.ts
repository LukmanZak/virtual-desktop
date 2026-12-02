import {parseRange} from '../../engine/a1';
import type {NumFmt} from '../../engine/formula';
import type {Rect} from '../../core/types';

export type {NumFmt} from '../../engine/formula';

export interface CellStyle {
  bold?: boolean;
  italic?: boolean;
  bg?: string;
  color?: string;
  align?: 'left' | 'center' | 'right';
  /** ukuran huruf (px); bawaan 13 */
  size?: number;
  /** format angka tampilan (mis. ribuan, persen) */
  fmt?: NumFmt;
  /** tampilkan sel sebagai chip dropdown (validasi data) */
  chip?: string;
  /** sel gabung: jumlah kolom yang digabung ke kanan (teks rata tengah di seluruh lebar gabungan) */
  merge?: number;
}

/** Objek mengambang di atas sel (grafik, kartu skor). Koordinat px relatif ke sudut kiri-atas area sel. */
export interface SheetObj {
  id: string;
  kind: 'scorecard' | 'line' | 'column';
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  /** warna latar kartu (pastel) */
  tint: string;
  /** warna utama seri/aksen */
  color: string;
  value?: string; // scorecard: sel nilai
  baseline?: string; // scorecard: sel pembanding
  labels?: string; // grafik: rentang label
  values?: string; // grafik: rentang nilai
  fmt?: NumFmt;
  /** warna tiap batang (grafik batang) */
  colors?: string[];
  /** sel yang berisi nomor minggu terpilih (grafik garis menyorot titik dengan label ini) */
  hi?: string;
  /** objek baru tampil setelah kejadian sheet.obj */
  hidden?: boolean;
}

export interface DdItem {
  label: string;
  sub?: boolean;
  children?: string[];
}

export interface SheetTab {
  name: string;
  base: Record<string, string>;
  styles?: {range: string; style: CellStyle}[];
  cols?: number[];
  defColW?: number;
  /** warna latar kanvas area sel (menggantikan putih) */
  bg?: string;
  objects?: SheetObj[];
  /** sel dropdown: ref -> pilihan */
  dropdowns?: Record<string, string[]>;
  /** jumlah grafik kecil berwarna-warni yang memenuhi tab sebelum dirapikan (sheet.declutter) */
  clutter?: number;
  /** nama tab tambahan yang dihapus ketika dirapikan */
  extraTabs?: string[];
  /** sel yang ditempel bertahap per baris oleh kejadian sheet.paste (tidak ada di `base` sebelum ditempel) */
  paste?: Record<string, string>;
  /** beberapa set tempel bernama (sheet.paste {set}) */
  pastes?: Record<string, Record<string, string>>;
  /** tab baru tampil di bilah tab hanya setelah kejadian sheet.addtab */
  late?: boolean;
}

export interface SheetCfg {
  skin: 'google' | 'excel';
  title: string; // judul dokumen / nama berkas
  tabs: string[]; // nama sheet di bawah (yang pertama aktif) bila sheets tidak dipakai
  /** lebar kolom A, B, C ... ; sisanya memakai defColW */
  cols: number[];
  defColW: number;
  base: Record<string, string>;
  styles: {range: string; style: CellStyle}[];
  menus: string[]; // menu atas (tanpa menu kustom)
  /** isi dropdown Extensions (Google) */
  extItems: {label: string; sub?: boolean}[];
  customMenu?: {label: string; items: string[]};
  /** dropdown menu lain (View, Format, ...) */
  menuItems?: Record<string, DdItem[]>;
  /** beberapa sheet (tab). Bila ada, base/cols/styles di atas tidak dipakai kecuali sebagai bawaan. */
  sheets?: SheetTab[];
  rowCount?: number;
  /** tanggal aktif (episode Hari Kerja): teks dd/mm/yyyy dibaca sebagai tanggal dan TODAY() = `today` (dd/mm/yyyy) */
  dates?: {today: string};
  /** tampilkan kotak "Sum: ..." di kanan bilah tab saat beberapa sel angka terpilih (episode StokP1) */
  sumBar?: boolean;
}

export interface Lay {
  titleH: number;
  menuY: number;
  menuH: number;
  toolbarY: number;
  toolbarH: number;
  formulaY: number;
  formulaH: number;
  hdrY: number; // atas header kolom
  colHdrH: number;
  bodyY: number; // atas baris pertama
  rowH: number;
  rowHdrW: number;
  tabsH: number;
}

export const layoutFor = (skin: 'google' | 'excel'): Lay =>
  skin === 'google'
    ? {titleH: 60, menuY: 60, menuH: 30, toolbarY: 90, toolbarH: 44, formulaY: 134, formulaH: 34, hdrY: 168, colHdrH: 24, bodyY: 192, rowH: 25, rowHdrW: 46, tabsH: 38}
    : // Excel: pita (tab + isi) lebih tinggi, tanpa bilah judul dokumen sendiri
      {titleH: 0, menuY: 0, menuH: 34, toolbarY: 34, toolbarH: 96, formulaY: 130, formulaH: 34, hdrY: 164, colHdrH: 24, bodyY: 188, rowH: 25, rowHdrW: 46, tabsH: 34};

export const tabNames = (cfg: SheetCfg): string[] => (cfg.sheets ? cfg.sheets.map((t) => t.name) : cfg.tabs);

/** Konfigurasi efektif satu tab: kolom, isi, gaya, dropdown, objek (tab menimpa bawaan sheet). */
export const tabCfg = (cfg: SheetCfg, name?: string): SheetCfg & {tab?: SheetTab} => {
  const t = cfg.sheets?.find((x) => x.name === name) ?? cfg.sheets?.[0];
  if (!t) return cfg;
  return {...cfg, base: t.base, styles: t.styles ?? [], cols: t.cols ?? cfg.cols, defColW: t.defColW ?? cfg.defColW, tab: t};
};

export const colW = (cfg: SheetCfg, c: number) => cfg.cols[c] ?? cfg.defColW;
export const colX = (cfg: SheetCfg, c: number) => {
  const lay = layoutFor(cfg.skin);
  let x = lay.rowHdrW;
  for (let i = 0; i < c; i++) x += colW(cfg, i);
  return x;
};

export const cellRectL = (cfg: SheetCfg, ref: string): Rect => {
  const lay = layoutFor(cfg.skin);
  const rg = parseRange(ref);
  if (!rg) throw new Error(`sel tidak valid: ${ref}`);
  const x0 = colX(cfg, rg.c0);
  const x1 = colX(cfg, rg.c1) + colW(cfg, rg.c1);
  return {x: x0, y: lay.bodyY + rg.r0 * lay.rowH, w: x1 - x0, h: (rg.r1 - rg.r0 + 1) * lay.rowH};
};

/** Rect (lokal, tanpa gulir) sebuah objek mengambang. */
export const objectRectL = (cfg: SheetCfg, o: SheetObj): Rect => {
  const lay = layoutFor(cfg.skin);
  return {x: lay.rowHdrW + o.x, y: lay.bodyY + o.y, w: o.w, h: o.h};
};

const LABEL_W = (s: string) => Math.round(s.length * 7.6 + 26);

export interface MenuItem {
  label: string;
  x: number;
  w: number;
}

/** Posisi label menu atas (Google Sheets). Menu kustom disisipkan sebelum Help. */
export const menuItems = (cfg: SheetCfg, custom: boolean): MenuItem[] => {
  const names = [...cfg.menus];
  if (custom && cfg.customMenu) names.splice(Math.max(0, names.length - 1), 0, cfg.customMenu.label);
  let x = cfg.skin === 'google' ? 10 : 16;
  return names.map((label) => {
    const w = LABEL_W(label);
    const it = {label, x, w};
    x += w;
    return it;
  });
};

export const DD_ITEM_H = 34;
export const DD_W = 260;
export const SUB_W = 250;

export const dropdownItems = (cfg: SheetCfg, name: string): DdItem[] => {
  if (cfg.customMenu && name === cfg.customMenu.label) return cfg.customMenu.items.map((label) => ({label}));
  if (cfg.menuItems?.[name]) return cfg.menuItems[name];
  if (name === 'Extensions') return cfg.extItems;
  return [];
};

export const dropdownRect = (cfg: SheetCfg, name: string, custom: boolean): Rect => {
  const lay = layoutFor(cfg.skin);
  const mi = menuItems(cfg, custom).find((m) => m.label === name);
  const n = dropdownItems(cfg, name).length;
  return {x: mi?.x ?? 0, y: lay.menuY + lay.menuH + 2, w: DD_W + (name === cfg.customMenu?.label ? 40 : 0), h: n * DD_ITEM_H + 16};
};

export const dropdownItemRect = (cfg: SheetCfg, name: string, label: string, custom: boolean): Rect => {
  const dd = dropdownRect(cfg, name, custom);
  const i = dropdownItems(cfg, name).findIndex((x) => x.label === label);
  if (i < 0) throw new Error(`item menu tidak ada: ${name} > ${label}`);
  return {x: dd.x + 6, y: dd.y + 8 + i * DD_ITEM_H, w: dd.w - 12, h: DD_ITEM_H};
};

/** Panel submenu di sebelah kanan item induk, dan item di dalamnya. */
export const subPanelRect = (cfg: SheetCfg, name: string, label: string, custom: boolean): Rect => {
  const it = dropdownItemRect(cfg, name, label, custom);
  const n = dropdownItems(cfg, name).find((x) => x.label === label)?.children?.length ?? 0;
  const dd = dropdownRect(cfg, name, custom);
  return {x: dd.x + dd.w - 2, y: it.y - 8, w: SUB_W, h: n * DD_ITEM_H + 16};
};
export const subItemRect = (cfg: SheetCfg, name: string, label: string, child: string, custom: boolean): Rect => {
  const p = subPanelRect(cfg, name, label, custom);
  const kids = dropdownItems(cfg, name).find((x) => x.label === label)?.children ?? [];
  const i = kids.indexOf(child);
  if (i < 0) throw new Error(`submenu tidak ada: ${name} > ${label} > ${child}`);
  return {x: p.x + 6, y: p.y + 8 + i * DD_ITEM_H, w: p.w - 12, h: DD_ITEM_H};
};

/** Popup dropdown sel (validasi data) di bawah sel; posisi lokal (tanpa gulir). */
export const cellPopupRect = (cfg: SheetCfg, ref: string, n: number): Rect => {
  const c = cellRectL(cfg, ref);
  return {x: c.x, y: c.y + c.h + 4, w: Math.max(c.w + 40, 170), h: n * 30 + 12};
};
export const cellPopupItemRect = (cfg: SheetCfg, ref: string, options: string[], opt: string): Rect => {
  const p = cellPopupRect(cfg, ref, options.length);
  const i = options.indexOf(opt);
  if (i < 0) throw new Error(`pilihan dropdown tidak ada: ${ref} > ${opt}`);
  return {x: p.x + 6, y: p.y + 6 + i * 30, w: p.w - 12, h: 30};
};

/** Pratinjau tautan (sel HYPERLINK diklik, episode Teks) di bawah sel, dan baris URL-nya; posisi lokal (tanpa gulir). */
export const linkPopRect = (cfg: SheetCfg, ref: string): Rect => {
  const c = cellRectL(cfg, ref);
  return {x: c.x - 4, y: c.y + c.h + 6, w: 300, h: 58};
};
export const linkPopUrlRect = (cfg: SheetCfg, ref: string): Rect => {
  const p = linkPopRect(cfg, ref);
  return {x: p.x + 46, y: p.y + 10, w: 200, h: 20};
};

export const formulaInputRect = (cfg: SheetCfg, w: number): Rect => {
  const lay = layoutFor(cfg.skin);
  return {x: 150, y: lay.formulaY + 4, w: w - 160, h: lay.formulaH - 8};
};
export const nameBoxRect = (cfg: SheetCfg): Rect => {
  const lay = layoutFor(cfg.skin);
  return {x: 10, y: lay.formulaY + 4, w: 96, h: lay.formulaH - 8};
};

/** kotak "Sum: ..." di kanan bilah tab sheet */
export const sumBarRect = (cfg: SheetCfg, w: number, h: number): Rect => {
  const lay = layoutFor(cfg.skin);
  return {x: w - 170, y: h - lay.tabsH + 5, w: 158, h: lay.tabsH - 10};
};

/** kartu utas komentar di samping sel (sheet.comment); r = rect sel (lokal, sudah dikurangi gulir) */
export const COMMENT_W = 264;
export const commentRect = (r: Rect, side: 'right' | 'below', n: number): Rect => {
  const h = 46 + n * 24 + 8;
  return side === 'below' ? {x: r.x, y: r.y + r.h + 6, w: COMMENT_W, h} : {x: r.x + r.w + 8, y: r.y - 6, w: COMMENT_W, h};
};

export const tabRect = (cfg: SheetCfg, h: number, name: string): Rect => {
  const lay = layoutFor(cfg.skin);
  let x = 56;
  for (const t of tabNames(cfg)) {
    const w = Math.round(t.length * 8 + 40);
    if (t === name) return {x, y: h - lay.tabsH, w, h: lay.tabsH};
    x += w + 4;
  }
  throw new Error(`tab sheet tidak ada: ${name}`);
};

/** Panel samping kanan (Chart editor, Data validation rules): lokal konten aplikasi. */
export const PANEL_W = 340;
export const panelRect = (cfg: SheetCfg, w: number, h: number): Rect => {
  const lay = layoutFor(cfg.skin);
  return {x: w - PANEL_W, y: lay.formulaY, w: PANEL_W, h: h - lay.formulaY - lay.tabsH};
};

/** Kalender kecil (sheet.datepick) di bawah sel: 7 kolom × 6 baris tanggal. */
export const DP = {w: 266, head: 74, cell: 36, pad: 10};
export const datePickRect = (cfg: SheetCfg, ref: string): Rect => {
  const c = cellRectL(cfg, ref);
  return {x: c.x, y: c.y + c.h + 4, w: DP.w, h: DP.head + 6 * DP.cell + DP.pad};
};
/** kotak tanggal `day` (1..) pada kalender yang hari pertamanya jatuh di kolom `first` (0 = Minggu) */
export const datePickDayRect = (cfg: SheetCfg, ref: string, first: number, day: number): Rect => {
  const p = datePickRect(cfg, ref);
  const i = first + day - 1;
  return {x: p.x + DP.pad + (i % 7) * DP.cell, y: p.y + DP.head + Math.floor(i / 7) * DP.cell, w: DP.cell, h: DP.cell};
};

export const DIALOG = {w: 420, h: 190};
export const dialogRect = (w: number, h: number): Rect => ({x: (w - DIALOG.w) / 2, y: (h - DIALOG.h) / 2 - 40, w: DIALOG.w, h: DIALOG.h});
export const dialogOkRect = (w: number, h: number): Rect => {
  const d = dialogRect(w, h);
  return {x: d.x + d.w - 110, y: d.y + d.h - 62, w: 86, h: 38};
};
