// Long 1 (YouTube, landscape saja): "Bikin Sheet Input Penjualan yang Anti-Salah" (naskah/long-1-sheet-input-anti-salah.md).
// Satu cerita dari Reels L1-1..L1-3: file cantik -> tabel rapi (Data Formatting) -> isian dikunci (Data Validation)
// -> nama dan harga terisi sendiri (XLOOKUP) -> uji coba satu baris dari nol.
// Waktu adegan dari suara Achird (vo.json); kejadian visual disinkronkan ke kata yang diucapkan (t() ±0,5 dtk).
// Hook = kilas maju di jendela terpisah (app `hk`); cerita utama di app `sh`.
// Tata letak landscape (core/layout.ts): kartu teks di ATAS atau di BAWAH mengikuti aksi, kamera memusatkan data
// yang ditunjuk di zona kosong (safeL); test/layout.test.ts memeriksa kursor, klik, data, dan Lottie.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {CARD_SIZE_L, CARD_TOP_L, ZONE_L, type TitlePos} from '../../core/layout';
import {chunkWords, wordTimes} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {CellStyle, SheetCfg, SheetTab} from '../../apps/sheets/layout';
import vo from './vo.json';
import voice from './voice.json';
import {
  ANS,
  ANS_LABEL,
  ANSWER_F,
  BAD_CABANG,
  BAD_JUMLAH,
  BAD_PROMO,
  BOX_ROW,
  CABANG,
  CB_JUMLAH,
  CB_ROW,
  CHIP,
  COLD_BREW,
  DAFTAR,
  INI_LAST,
  INI_ROWS,
  JKT_LATTE,
  LALU_LAST,
  LAPORAN,
  MENU,
  MENU_CB_ROW,
  MENU_RANGE,
  NEW,
  NEW_ROW,
  PJ,
  PRODUK,
  TABLE_INI,
  TABLE_LALU,
  TOTAL_F,
  TYPO_ROW,
  boxProd,
  boxTotal,
  hargaF,
  iniCells,
  iniRow,
  kodeCells,
  laluPaste,
  laluPromo,
  laporanCells,
  laporanStyles,
  manualCells,
  menuCells,
  namaF,
  omzetF,
} from './data';

const SH = 'sh';
const HK = 'hk';
const PINK = '#ffd3df';
const BUTTER = '#fff4c2';
const MINT = '#d6f2e6';
const PEACH = '#ffe3d4';
const LAV = '#e4ddfb';
const SKY = '#d7ecff';
const CODES = [...PRODUK, COLD_BREW].map((p) => p.kode);
const ROWS_MAX = 40;
const col = (c: string, r0 = 2, r1 = ROWS_MAX) => `${c}${r0}:${c}${r1}`;

// ---------- Google Sheets ----------
const menus = ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'];
const menuItems = {
  Insert: [{label: 'Rows'}, {label: 'Columns', sub: true, children: ['Insert 1 column left', 'Insert 1 column right']}, {label: 'Chart'}, {label: 'Image'}, {label: 'Checkbox'}, {label: 'Dropdown'}, {label: 'Function'}],
  Format: [{label: 'Theme'}, {label: 'Number'}, {label: 'Text'}, {label: 'Alignment'}, {label: 'Merge cells', sub: true, children: ['Merge all', 'Merge horizontally', 'Unmerge']}, {label: 'Convert to table'}, {label: 'Conditional formatting'}],
  Data: [{label: 'Sort sheet'}, {label: 'Sort range'}, {label: 'Create a filter'}, {label: 'Data validation'}, {label: 'Data cleanup'}, {label: 'Split text to columns'}],
};
const INT: CellStyle = {fmt: 'int'};
const PJ_COLS = [84, 116, 96, 112, 88, 76, 76, 108, 30, 280];
const ansStyles = [
  {range: ANS_LABEL, style: {bold: true, bg: BUTTER} as CellStyle},
  {range: ANS, style: {bold: true, size: 15, bg: BUTTER, align: 'center', fmt: 'int'} as CellStyle},
];

const laporanTab: SheetTab = {name: LAPORAN, base: laporanCells('cantik'), styles: laporanStyles(), cols: [130, 74, 74, 74, 74, 74, 74, 74, 30, 170], defColW: 80};
const penjualanTab: SheetTab = {
  name: PJ,
  base: {},
  styles: [{range: 'A1:H1', style: {bold: true}}],
  cols: PJ_COLS,
  defColW: 80,
  late: true,
  pastes: {lalu: laluPaste(), ini: iniBody(), harga: hargaPaste()},
};
const daftarTab: SheetTab = {name: DAFTAR, base: {A1: 'Cabang', A2: 'Bandung', A3: 'Jakarta', A4: 'Yogyakarta'}, styles: [{range: 'A1', style: {bold: true}}], cols: [140], defColW: 80, late: true};
const menuTab: SheetTab = {name: MENU, base: {}, styles: [{range: `C3:D${MENU_CB_ROW}`, style: INT}], cols: [128, 70, 88, 88], defColW: 80, late: true, pastes: {menu: menuCells(false)}};

/** isi minggu ini tanpa kepala (ditempel bertahap: "diisi admin bergantian") */
function iniBody(): Record<string, string> {
  const c = iniCells();
  for (const k of ['A1', 'B1', 'C1', 'D1', 'E1']) delete c[k];
  return c;
}
/** kolom Harga yang diketik manual (bab 3a) */
function hargaPaste(): Record<string, string> {
  const m = manualCells();
  return Object.fromEntries(Object.entries(m).filter(([k]) => /^D\d+$/.test(k) && k !== 'D1'));
}

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Penjualan Kopi Senja',
  tabs: [LAPORAN, PJ, DAFTAR, MENU],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [laporanTab, penjualanTab, daftarTab, menuTab],
  menus,
  extItems: [],
  menuItems,
};

// hook: kilas maju (file minggu ini yang berantakan, lalu file jadi)
const hookCfg: SheetCfg = {
  ...sheetCfg,
  tabs: [PJ, MENU],
  sheets: [
    {name: PJ, base: {...iniCells(), [ANS_LABEL]: 'Latte · Jakarta · minggu ini', [ANS]: ANSWER_F}, styles: [...ansStyles, {range: 'A1:H1', style: {bold: true}}, {range: 'E2:E40', style: INT}, {range: 'H2:H40', style: INT}], cols: PJ_COLS, defColW: 80},
    {name: MENU, base: menuCells(true), styles: [], cols: [128, 70, 88, 88], defColW: 80},
  ],
};

const apps: AppDef[] = [
  {id: HK, type: 'sheets', cfg: hookCfg},
  {id: SH, type: 'sheets', cfg: sheetCfg},
];
// jendela sedikit lebih pendek dari biasa: bilah tab sheet (y ±946–984) tetap di atas pita subtitle
const RECT = {x: 60, y: 40, w: 1800, h: 944};
const windows: WindowDef[] = [
  {id: 'chromeH', kind: 'chrome', title: 'Chrome', dock: 'chrome', rect: RECT, tabs: [{app: HK, title: 'Penjualan Kopi Senja - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KoPiSeNjA…/edit', icon: 'sheets.svg'}]},
  {id: 'chrome', kind: 'chrome', title: 'Chrome', dock: 'chrome', rect: RECT, tabs: [{app: SH, title: 'Penjualan Kopi Senja - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KoPiSeNjA…/edit', icon: 'sheets.svg'}]},
];

// ---------- waktu adegan dari suara ----------
const KEYS = [
  'hook', 'hook2', 'peta',
  'b1a', 'b1b', 'b1c', 'b1d', 'b1e', 'b1f', 'b1g', 'b1h', 'b1i', 'b1j', 'b1k',
  'b2a', 'b2b', 'b2c', 'b2d', 'b2e', 'b2f', 'b2g', 'b2h', 'b2i', 'b2j', 'b2k',
  'b3a', 'b3b', 'b3c', 'b3d', 'b3e', 'b3f', 'b3g', 'b3h', 'b3i', 'b3j', 'b3k', 'b3l', 'b3m', 'b3n',
  'b4a', 'b4b', 'b4c', 'b4d',
  'r1', 'r2', 'r3', 'cta',
] as const;
type Key = (typeof KEYS)[number];
type VoInfo = {dur: number; seg: [number, number][]};
const info = (k: Key) => (vo as unknown as Record<string, VoInfo>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;
/** kartu bab (±2,6 dtk, tanpa narasi) sebelum adegan ini */
const CH = 2.6;
const PRE: Partial<Record<Key, number>> = {b1a: CH + 0.2, b2a: CH + 0.2, b3a: CH + 0.2, b4a: CH + 0.2, r1: 0.4};
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {hook2: 0.6, b1d: 1.6, b1e: 0.8, b1g: 0.6, b1h: 0.6, b1i: 0.6, b1j: 0.8, b2b: 0.4, b2d: 0.6, b2e: 2.4, b2g: 1.6, b2h: 0.6, b2i: 0.8, b2j: 1.2, b3a: 0.6, b3b: 0.8, b3c: 0.8, b3d: 1.2, b3e: 0.8, b3h: 0.6, b3i: 0.8, b3j: 0.8, b3k: 0.8, b3l: 1.4, b3m: 1.6, b3n: 1.0, b4b: 2.2, b4c: 1.4, b4d: 0.8};
const LEAD = 0.4;
const GAP = 0.4;
export const S = {} as Record<Key, number>;
let cursor = LEAD;
for (const k of KEYS) {
  cursor += PRE[k] ?? 0;
  S[k] = cursor;
  cursor += dur(k) + (PAD[k] ?? 0) + GAP;
}
const END = cursor - GAP;
const endOf = (k: Key) => S[k] + dur(k) + (PAD[k] ?? 0);

const wcache = new Map<Key, ReturnType<typeof wordTimes>>();
const words = (k: Key) => {
  if (!wcache.has(k)) wcache.set(k, wordTimes(narr(k), info(k).seg, dur(k)));
  return wcache.get(k)!;
};
const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/** Detik absolut saat kata ke-`nth` diucapkan (perkiraan ±0,5 dtk); melempar galat bila kata tidak ada. */
const t = (k: Key, kata: string, nth = 0, plus = 0): number => {
  const hit = words(k).filter((w) => clean(w.w) === clean(kata))[nth];
  if (!hit) throw new Error(`kata "${kata}" (ke-${nth}) tidak ada di adegan ${k}`);
  return S[k] + hit.t0 + plus;
};

export const CHAPTERS: {key: Key; title: string}[] = [
  {key: 'hook', title: 'Hook'},
  {key: 'peta', title: 'Peta jalan: 3 langkah'},
  {key: 'b1a', title: 'Data Formatting: file cantik yang ngga bisa dihitung'},
  {key: 'b2a', title: 'Data Validation: dropdown, aturan angka, checkbox'},
  {key: 'b3a', title: 'XLOOKUP: nama dan harga terisi sendiri'},
  {key: 'b4a', title: 'Uji coba: isi satu baris dari nol'},
  {key: 'r1', title: 'Rangkuman'},
];
/** detik mulai bab (kartu bab muncul sebelum adegan pertamanya) */
export const chapterStart = (k: Key) => S[k] - (PRE[k] ?? 0);

export const buildAntisalah = (): Episode => {
  const s = new Scene();
  const evA = (app: string) => (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app, ...p}, d);
  const sh = evA(SH);
  const hk = evA(HK);

  // ---------- helper ----------
  const card = (from: number, to: number, text: string, tint: string, pos: TitlePos, size = CARD_SIZE_L) => s.at(from).cap(text, to - from, {style: 'card', tint, top: CARD_TOP_L[pos], size, pos});
  // free: kamera boleh melihat sedikit di luar jendela (baris bawah jendela tetap bisa dipusatkan di atas pita subtitle)
  const cam = (at: number, target: string, d: number, pos: TitlePos, opts: Record<string, any> = {}) => s.at(at).cam(target, d, {zmaxL: 1.9, free: target !== 'wide', ...opts, safeL: ZONE_L[pos]});
  const lottie = (from: number, to: number, name: string, p: Record<string, any>) => s.at(from).ev('lottie', {name, ...p}, to - from);
  /** pindah tab sheet: kamera mundur ke tampilan penuh (bilah tab di bawah jendela), kursor klik tab. Kembali: waktu klik. */
  const goTab = (app: string, at: number, name: string) => {
    s.at(at).cam('wide', 0.35, {whoosh: false});
    s.at(at + 0.05).cur(`${app}:tab:${name}`, 0.38).click(0.05);
    s.ev('sheet.tab', {app, name});
    const done = s.t;
    // kursor menyingkir dari bilah tab (bilah tab turun ke bawah layar saat kamera mendekat lagi)
    s.cur(`${app}:H6`, 0.3);
    return done;
  };
  /** tab baru lewat tombol + */
  const addTab = (app: string, at: number, name: string) => {
    s.at(at).cam('wide', 0.35, {whoosh: false});
    s.at(at + 0.05).cur(`${app}:newtab`, 0.38).click(0.05);
    s.ev('sheet.addtab', {app, name});
    s.sfx('pop', 0.45);
    s.cur(`${app}:H6`, 0.3);
    s.at(at + 0.75);
    s.ev('sheet.tab', {app, name});
    s.ev('sheet.select', {app, a: 'A1'});
    return at + 0.75;
  };
  /** klik sel lalu ketik; kembali: waktu selesai */
  const typeCell = (app: string, at: number, ref: string, text: string, d: number, o: {typeD?: number; move?: number} = {}) => {
    s.at(at).cur(`${app}:${ref}`, o.move ?? 0.25).click(0.04);
    s.ev('sheet.select', {app, a: ref});
    s.at(at + (o.move ?? 0.25) + 0.05);
    s.ev('sheet.type', {app, ref, text, enter: false, ...(o.typeD ? {typeD: sec(o.typeD)} : {})}, d);
    return at + (o.move ?? 0.25) + 0.05 + d;
  };
  /** seret gagang isi dari `from` ke bawah sampai baris `toRow` */
  const fill = (app: string, at: number, from: string, toRow: number, d = 0.6) => {
    const c = from.replace(/\d+/g, '');
    const to = `${c}${toRow}`;
    s.at(at).cur(`${app}:handle:${from}`, 0.28).click(0.04);
    s.par(
      (b) => b.cur(`${app}:handle:${to}`, d),
      (b) => b.ev('sheet.fill', {app, from, to}, d),
    );
    // seperti Sheets: bilah rumus menampilkan sel teratas rentang hasil seret
    s.at(at + 0.32 + d + 0.02);
    s.ev('sheet.select', {app, a: from, b: to});
    s.ev('sheet.select', {app, a: from});
    return at + 0.32 + d;
  };
  /** buka menu lalu klik item (atau submenu). Kembali: waktu klik item. */
  const pickMenu = (app: string, at: number, name: string, item: string, sub?: string) => {
    const target = sub ? `${app}:menu:${name}+${app}:sub:${name}:${item}:${sub}` : `${app}:menu:${name}+${app}:item:${name}:${item}`;
    cam(at, target, 0.45, 'bawah', {zmaxL: 1.9, free: false});
    s.at(at + 0.5).cur(`${app}:menu:${name}`, 0.35).click(0.0);
    s.ev('sheet.menu', {app, ...(sub ? {name, item, sub, hoverAt: sec(0.35), subAt: sec(0.55), subHoverAt: sec(0.7)} : {name, item, hoverAt: sec(0.35)})}, sub ? 1.05 : 0.9);
    s.cur(`${app}:item:${name}:${item}`, sub ? 0.25 : 0.4);
    if (sub) s.cur(`${app}:sub:${name}:${item}:${sub}`, 0.3);
    s.click(0.0);
    return s.t;
  };
  /** panel Data validation di kanan; kursor klik Done (kepala panel) di akhir */
  const panel = (app: string, from: number, to: number, rows: [string, string][]) => {
    cam(from, `${app}:panelhead`, 0.45, 'bawah', {zmaxL: 1.9, free: false});
    s.at(from);
    s.ev('sheet.panel', {app, title: 'Data validation rules', rows}, to - from);
    s.at(to - 0.55).cur(`${app}:panelhead`, 0.35).click(0.05);
  };
  /** pilih isi dropdown sel: klik sel, popup, klik pilihan (±1 dtk) */
  const pick = (app: string, at: number, ref: string, to: string, options: string[]) => {
    s.at(at).cur(`${app}:${ref}@r`, 0.3).click(0.04);
    s.ev('sheet.select', {app, a: ref});
    s.ev('sheet.dropdown', {app, ref, to, options, hoverAt: 14}, 0.75);
    s.at(at + 0.42).cur(`${app}:ddopt:${ref}:${to}`, 0.28).click(0.04);
    return at + 1.0;
  };
  /** isian ditolak: dialog muncul, OK diklik, isi lama kembali */
  const reject = (app: string, at: number, ref: string, back: string, msg: string, d: number) => {
    s.at(at + 0.04);
    s.ev('sheet.set', {app, ref, text: back});
    s.at(at);
    s.ev('sheet.dialog', {app, title: 'There was a problem', text: msg}, d);
    s.at(at + d - 0.65).cur(`${app}:dialog`, 0.4).click(0.05);
  };
  const setMany = (app: string, at: number, cells: Record<string, string>, extra: Record<string, any> = {}) => {
    s.at(at);
    for (const [ref, text] of Object.entries(cells)) s.ev('sheet.set', {app, ref, text, ...extra});
  };
  const fmt = (app: string, at: number, range: string, style: CellStyle, tab?: string) => {
    s.at(at);
    s.ev('sheet.format', {app, range, style, ...(tab ? {tab} : {})});
  };
  const select = (app: string, at: number, a: string, b?: string) => {
    s.at(at);
    s.ev('sheet.select', {app, a, ...(b ? {b} : {})});
  };
  const chapter = (at: number, title: string, sub: string, icon: string, color: string, iconColor?: string) => {
    s.at(at).ev('chapter', {title, sub, icon, color, iconColor}, CH);
    s.sfx('whoosh', 0.45);
    s.at(at + 0.55).sfx('pop', 0.35);
  };
  /** adegan ilustrasi (cerita / pemisalan yang tidak menjalankan spreadsheet): menutup layar sementara */
  const illus = (from: number, to: number, name: string, p: {bubble?: string; who?: string; caption?: string; tint?: string}) => {
    s.at(from).ev('illus', {name, ...p}, to - from);
    s.sfx('swipe', 0.3);
  };
  /** badge sesi kiri atas */
  const badge = (from: number, to: number, title: string, icon: string, tint: string, accent: string) => s.at(from).ev('badge', {title, icon, tint, accent}, to - from);
  const RES = (app: string) => `${app}:formulatext+${app}:${ANS_LABEL}:${ANS}`;

  // =============== HOOK: kilas maju, file minggu ini yang berantakan ===============
  s.at(0).open('chromeH', 0.01);
  s.at(0).curSet('rect:1700,900,1,1');
  const jktRow = BAD_CABANG.find((x) => x.r.ketik === 'jkt')!.row;
  const cupRow = BAD_JUMLAH[0].row;
  cam(0, `${HK}:A1:E12`, 0.01, 'atas', {zmaxL: 1.7});
  illus(0, t('hook', 'yang', 0, -0.25), 'ilus-tim', {caption: '3 admin · 1 file', tint: 'lavender'});
  s.at(0);
  hk('sheet.table', {range: TABLE_INI, name: 'Penjualan'});
  hk('sheet.select', {a: `B${jktRow}`});
  s.at(t('hook', 'jkt', 0, -0.4)).cur(`${HK}:B${jktRow}`, 0.35);
  lottie(t('hook', 'jkt', 0, -0.1), t('hook', 'yang', 1, -0.1), 'lingkar', {target: `${HK}:B${jktRow}`, side: 'tengah', w: 230, h: 70, color: '#e0475b'});
  cam(t('hook', 'yang', 1, -0.4), `${HK}:A${cupRow - 6}:E${cupRow + 2}`, 0.5, 'atas', {zmaxL: 1.7});
  s.at(t('hook', 'empat', 0, -0.2)).cur(`${HK}:D${cupRow}`, 0.35);
  hk('sheet.select', {a: `D${cupRow}`});
  lottie(t('hook', 'empat', 0, 0), t('hook', 'latte', 0, -0.1), 'lingkar', {target: `${HK}:D${cupRow}`, side: 'tengah', w: 230, h: 70, color: '#e0475b'});
  cam(t('hook', 'latte', 0, -0.3), RES(HK), 0.6, 'bawah', {zmaxL: 1.8});
  s.at(t('hook', 'latte', 0, -0.1)).cur(`${HK}:${ANS}`, 0.4);
  hk('sheet.select', {a: ANS});
  fmt(HK, t('hook', 'sembilan', 0, -0.1), ANS, {bg: PINK});
  card(t('hook', 'sembilan', 0, -0.1), endOf('hook') + 0.2, 'Harusnya 300', '#ffd9c7', 'bawah');

  // hook2: file jadi (kilas maju): tabel lengkap, isian dikunci, nama & harga terisi sendiri
  const h2 = S.hook2 - 0.2;
  s.at(h2).sfx('whoosh', 0.4);
  s.at(h2);
  hk('sheet.clear', {range: 'A1:J40'});
  const fin = kodeCells({harga: 'bawaan', nama: 'bawaan', cb: true});
  for (const [ref, text] of Object.entries({...fin, [ANS_LABEL]: 'Omzet minggu ini', [ANS]: TOTAL_F})) hk('sheet.set', {ref, text});
  hk('sheet.table', {range: `A1:H${NEW_ROW}`, name: 'Penjualan'});
  hk('sheet.table', {tab: MENU, range: MENU_RANGE.hpp, name: 'Menu'});
  hk('sheet.validate', {range: col('B'), kind: 'list', options: CABANG, colors: CHIP, instant: true});
  hk('sheet.validate', {range: col('C'), kind: 'list', options: CODES, instant: true});
  hk('sheet.validate', {range: col('F'), kind: 'number', min: 0, instant: true});
  hk('sheet.validate', {range: col('G'), kind: 'checkbox', instant: true});
  hk('sheet.format', {range: ANS, style: {bg: BUTTER}});
  hk('sheet.scroll', {top: 150, from: 150}, 0.01);
  hk('sheet.set', {ref: `A${NEW_ROW}`, text: NEW.tanggal});
  hk('sheet.set', {ref: `B${NEW_ROW}`, text: 'Jakarta'});
  hk('sheet.set', {ref: `G${NEW_ROW}`, text: 'FALSE'});
  hk('sheet.select', {a: `F${NEW_ROW}`});
  cam(h2, `${HK}:A${NEW_ROW - 7}:H${NEW_ROW}`, 0.01, 'atas', {zmaxL: 1.6});
  card(S.hook2 + 0.2, endOf('hook2') + 0.3, 'Anti-salah', '#fff3c4', 'atas');
  // "Jumlah wajib jadi angka": 40 cup ditolak
  const hJ = t('hook2', 'jumlah', 0, -0.3);
  const hRej = t('hook2', 'angka', 0, 0.1);
  typeCell(HK, hJ, `F${NEW_ROW}`, '40 cup', hRej - (hJ + 0.3), {typeD: 0.7});
  reject(HK, hRej, `F${NEW_ROW}`, '', 'Isi angka aja, tanpa satuan.', t('hook2', 'ketik', 0, -0.15) - hRej);
  // "Ketik kode, nama sama harganya otomatis keisi sendiri"
  const hK = t('hook2', 'ketik', 0, -0.1);
  const hKEnd = typeCell(HK, hK, `C${NEW_ROW}`, 'LT01', 0.6);
  s.at(hKEnd + 0.05);
  hk('sheet.set', {ref: `D${NEW_ROW}`, text: namaF(NEW_ROW, true), flash: true});
  hk('sheet.set', {ref: `E${NEW_ROW}`, text: hargaF(NEW_ROW, 'bawaan'), flash: true});
  hk('sheet.set', {ref: `H${NEW_ROW}`, text: omzetF(NEW_ROW), flash: true});
  hk('sheet.select', {a: `D${NEW_ROW}`, b: `E${NEW_ROW}`});
  s.at(hKEnd + 0.1).cur(`${HK}:E${NEW_ROW}`, 0.4);

  // =============== PETA: file berantakan -> tiga langkah ===============
  s.at(S.peta - 0.15).close('chromeH', 0.01);
  s.at(S.peta - 0.15).open('chrome', 0.01);
  s.sfx('whoosh', 0.35);
  cam(S.peta - 0.15, `${SH}:A1:H9`, 0.01, 'atas', {zmaxL: 1.7, whoosh: false});
  s.at(S.peta - 0.15).curSet('rect:1500,1060,1,1');
  cam(S.peta + 0.6, `${SH}:A1:J25`, 3.0, 'atas', {zmaxL: 1.4, whoosh: false});
  const pBg = t('peta', 'pertama', 0, -0.35);
  s.at(pBg).ev('kinbg', {}, endOf('peta') + 0.35 - pBg);
  const tints = ['#e7e0fb', '#d6f2e6', '#ffe3d4'];
  const ROAD = {top: 330, cardW: 400, labelSize: 44};
  s.at(pBg + 0.1).ev(
    'roadmap',
    {
      ...ROAD,
      items: [
        {label: 'Data Formatting', icon: 'table', at: sec(t('peta', 'formatting', 0, -0.25)), tint: tints[0]},
        {label: 'Data Validation', icon: 'shield', at: sec(t('peta', 'validation', 0, -0.25)), tint: tints[1]},
        {label: 'XLOOKUP', icon: 'search', at: sec(t('peta', 'xlookup', 0, -0.2)), tint: tints[2]},
      ],
    },
    endOf('peta') + 0.2 - pBg - 0.1,
  );
  s.at(t('peta', 'yuk', 0, 0.1)).sfx('chime', 0.4);

  // =============== BAB 1: DATA FORMATTING ===============
  chapter(chapterStart('b1a'), 'Data Formatting', 'rapikan bentuk tabel', 'ikon-tabel', '#c8efdc', '#7a5fd3');
  cam(S.b1a - 1.0, `${SH}:A1:H9`, 0.01, 'atas', {zmaxL: 1.8, whoosh: false});
  // b1a: menyapu file cantik
  cam(t('b1a', 'judul', 0, -0.2), `${SH}:A1:H3`, 0.6, 'atas', {zmaxL: 2.0});
  cam(t('b1a', 'kotaknya', 0, -0.3), `${SH}:A1:H25`, 0.8, 'atas', {zmaxL: 1.4});
  s.at(t('b1a', 'total', 0, -0.2)).cur(`${SH}:A${boxTotal(0)}`, 0.4);
  select(SH, t('b1a', 'total', 0, -0.2), `A${boxTotal(0)}`, `H${boxTotal(0)}`);
  s.at(t('b1a', 'kuning', 0, -0.2)).cur(`${SH}:G${boxProd(0, 0)}`, 0.4);
  select(SH, t('b1a', 'kuning', 0, -0.1), `G${boxProd(0, 0)}`, `H${boxProd(0, 0)}`);

  // b1b: bos nanya latte Jakarta minggu lalu
  const jb = 1;
  cam(S.b1b, `${SH}:A${BOX_ROW(jb)}:J${boxTotal(jb)}`, 0.6, 'atas', {zmaxL: 1.7});
  illus(S.b1b - 0.1, t('b1b', 'datanya', 0, -0.15), 'ilus-bos', {who: 'Bos', bubble: 'Minggu lalu, Jakarta jual berapa latte?', tint: 'lavender'});
  s.at(t('b1b', 'datanya', 0, -0.1)).cur(`${SH}:B${boxProd(jb, 0)}`, 0.35);
  select(SH, t('b1b', 'datanya', 0, 0), `B${boxProd(jb, 0)}`, `H${boxProd(jb, 0)}`);
  s.at(t('b1b', 'datanya', 0, 0.4)).cur(`${SH}:H${boxProd(jb, 0)}`, 0.6);
  const sumAt = t('b1b', 'rumus', 0, -0.1);
  const sumEnd = S.b1c + 0.3;
  typeCell(SH, sumAt, `J${boxProd(jb, 0)}`, '=SUMIFS(', sumEnd - (sumAt + 0.3), {typeD: 0.8});
  s.at(sumEnd + 0.02);
  sh('sheet.set', {ref: `J${boxProd(jb, 0)}`, text: ''});

  // b1c: mulai bingung (ilustrasi), lalu tiga masalah
  illus(S.b1c - 0.1, t('b1c', 'angkanya', 0, -0.2), 'ilus-bingung', {bubble: 'Hmm… angkanya kepisah-pisah?', tint: 'peach'});
  cam(S.b1c + 0.4, `${SH}:A1:H25`, 0.01, 'atas', {zmaxL: 1.4, whoosh: false});
  select(SH, t('b1c', 'kotak', 0, -0.2), `A${BOX_ROW(0)}`, `H${boxTotal(0)}`);
  select(SH, t('b1c', 'kotak', 0, 0.25), `A${BOX_ROW(1)}`, `H${boxTotal(1)}`);
  select(SH, t('b1c', 'kotak', 0, 0.7), `A${BOX_ROW(2)}`, `H${boxTotal(2)}`);
  s.at(t('b1c', 'total', 0, -0.15));
  for (let ci = 0; ci < 3; ci++) sh('sheet.format', {range: `A${boxTotal(ci)}:H${boxTotal(ci)}`, style: {bg: PINK}});
  select(SH, t('b1c', 'total', 0, -0.1), `A${boxTotal(1)}`, `H${boxTotal(1)}`);
  s.at(t('b1c', 'kuningnya', 0, -0.3)).cur(`${SH}:H${boxProd(0, 0)}`, 0.4);
  select(SH, t('b1c', 'kuningnya', 0, -0.1), `G${boxProd(0, 0)}`);
  card(t('b1c', 'file', 0, -0.1), endOf('b1c') + 0.2, 'Enak dilihat\nsusah dihitung', '#ffe3d4', 'atas');

  // b1d: tab baru Penjualan, satu baris = satu penjualan
  const pjAt = addTab(SH, S.b1d - 0.1, PJ);
  for (let ci = 0; ci < 3; ci++) fmt(SH, pjAt, `A${boxTotal(ci)}:H${boxTotal(ci)}`, {bg: '#fafafa'}, LAPORAN);
  cam(pjAt + 0.45, `${SH}:A1:F6`, 0.6, 'bawah', {zmaxL: 2.0});
  card(t('b1d', 'rapikan', 0, -0.15), t('b1d', 'satu', 0, -0.1), 'Rapikan data!', '#fff3c4', 'bawah');
  card(t('b1d', 'satu', 0, -0.05), endOf('b1d') + 0.1, '1 baris = 1 penjualan', MINT, 'bawah');
  typeCell(SH, t('b1d', 'tanggal', 0, -0.35), 'A1', 'Tanggal', 0.5);
  typeCell(SH, t('b1d', 'cabang', 0, -0.35), 'B1', 'Cabang', 0.45);
  typeCell(SH, t('b1d', 'produk', 0, -0.35), 'C1', 'Produk', 0.45);
  typeCell(SH, t('b1d', 'laku', 0, -0.35), 'D1', 'Jumlah', 0.45);
  const ex = laluPaste();
  let ea = t('b1d', 'laku', 0, 0.6);
  for (const c of ['A', 'B', 'C', 'D']) ea = typeCell(SH, ea, `${c}2`, ex[`${c}2`], 0.32, {move: 0.18}) + 0.03;

  // b1e: kotak-kotak ditumpuk ke bawah
  // sasaran rect tetap (tidak ikut bergeser saat tabel digulir selama tumpukan berjalan): A1:F25 pada gulir 0
  cam(S.b1e, 'rect:106,316,572,625', 0.6, 'atas', {zmaxL: 1.5});
  const stackAt = t('b1e', 'tumpuk', 0, -0.1);
  const stackD = Math.max(2.6, t('b1e', 'nama', 0, -0.2) - stackAt);
  s.at(stackAt).sfx('swipe', 0.45);
  sh('sheet.paste', {set: 'lalu'}, stackD);
  s.at(stackAt + 0.6);
  sh('sheet.scroll', {top: (LALU_LAST - 22) * 25}, stackD - 0.6);
  s.at(stackAt + stackD).sfx('pop', 0.4);
  s.at(t('b1e', 'nama', 0, -0.1));
  sh('sheet.scroll', {top: 0}, 0.7);
  select(SH, t('b1e', 'cabang', 1, -0.15), 'B2', 'B25');
  select(SH, t('b1e', 'tanggal', 0, -0.15), 'A2', 'A25');

  // b1f: baris total ikut terjumlah (dobel)
  const lapAt = goTab(SH, S.b1f - 0.1, LAPORAN);
  cam(lapAt + 0.45, `${SH}:A${BOX_ROW(0)}:J${boxTotal(0)}`, 0.5, 'atas', {zmaxL: 1.9});
  setMany(SH, lapAt + 0.4, {J5: 'SUM 9 Nov + TOTAL'});
  fmt(SH, lapAt + 0.4, 'J5', {italic: true, color: '#6b5fb5'});
  fmt(SH, t('b1f', 'dibuang', 0, -0.1), `A${boxTotal(0)}:H${boxTotal(0)}`, {bg: PINK});
  const dobelAt = t('b1f', 'dijumlah', 0, -0.4);
  typeCell(SH, dobelAt, 'J6', `=SUM(B${boxProd(0, 0)}:B${boxTotal(0)})`, 1.0, {typeD: 0.8});
  fmt(SH, dobelAt + 1.4, 'J6', {bold: true, bg: PINK});
  lottie(t('b1f', 'total', 0, -0.2), endOf('b1f') + 0.2, 'panah-lengkung', {target: `${SH}:I${boxTotal(0)}`, side: 'atas', w: 70, h: 150, gap: -6});

  // b1g: kuning = promo -> kolom Promo
  cam(S.b1g, `${SH}:A${BOX_ROW(0)}:H${boxTotal(0)}`, 0.5, 'atas', {zmaxL: 1.9});
  s.at(S.b1g + 0.1).cur(`${SH}:G${boxProd(0, 0)}`, 0.4);
  select(SH, S.b1g + 0.2, `G${boxProd(0, 0)}`, `H${boxProd(0, 0)}`);
  const pj2 = goTab(SH, t('b1g', 'jadi', 0, -0.5), PJ);
  setMany(SH, pj2 - 0.2, {J5: '', J6: ''}, {tab: LAPORAN});
  fmt(SH, pj2 - 0.2, 'J6', {bg: ''}, LAPORAN);
  fmt(SH, pj2 - 0.2, `A${boxTotal(0)}:H${boxTotal(0)}`, {bg: '#fafafa'}, LAPORAN);
  cam(pj2 + 0.45, `${SH}:A1:F14`, 0.5, 'atas', {zmaxL: 1.8});
  typeCell(SH, pj2 + 0.5, 'E1', 'Promo', 0.4);
  lottie(t('b1g', 'promo', 1, -0.1), t('b1g', 'sekarang', 0, 0.3), 'panah-loop', {target: `${SH}:E1`, side: 'kanan', w: 210, h: 118, flip: true, gap: 4, dy: 30});
  const promoAt = t('b1g', 'isinya', 0, -0.1);
  const promo = laluPromo();
  setMany(SH, promoAt, Object.fromEntries(Object.entries(promo).filter(([k]) => Number(k.slice(1)) <= 12)), {flash: true});
  setMany(SH, promoAt, Object.fromEntries(Object.entries(promo).filter(([k]) => Number(k.slice(1)) > 12)));
  select(SH, promoAt, 'E2', `E${LALU_LAST}`);

  // b1h: sel gabung dilepas
  const lap2 = goTab(SH, S.b1h - 0.1, LAPORAN);
  cam(lap2 + 0.45, `${SH}:A1:H4`, 0.5, 'atas', {zmaxL: 2.0});
  s.at(lap2 + 0.5).cur(`${SH}:A1`, 0.35).click(0.04);
  select(SH, lap2 + 0.6, 'A1', 'H1');
  const unAt = pickMenu(SH, t('b1h', 'dilepas', 0, -0.9), 'Format', 'Merge cells', 'Unmerge');
  fmt(SH, unAt + 0.05, 'A1', {merge: 1, align: 'left'});
  fmt(SH, unAt + 0.05, 'B1:H1', {bg: ''});
  s.at(unAt + 0.05).sfx('pop', 0.35);
  cam(unAt + 0.1, `${SH}:A1:H4`, 0.5, 'atas', {zmaxL: 2.0});

  // b1i: Convert to table, nama Penjualan
  const pj3 = goTab(SH, S.b1i - 0.1, PJ);
  cam(pj3 + 0.45, `${SH}:A1:F12`, 0.5, 'atas', {zmaxL: 1.8});
  select(SH, pj3 + 0.5, 'A1');
  const tblAt = pickMenu(SH, t('b1i', 'format', 0, -0.5), 'Format', 'Convert to table');
  s.at(tblAt + 0.1);
  sh('sheet.table', {range: TABLE_LALU, name: 'Table1'});
  s.sfx('pop', 0.45);
  cam(tblAt + 0.2, `${SH}:A1:F12`, 0.5, 'atas', {zmaxL: 1.8});
  s.at(t('b1i', 'nama', 0, -0.1));
  sh('sheet.tablename', {name: 'Penjualan'}, 0.9);
  s.at(t('b1i', 'filter', 0, -0.2)).cur(`${SH}:B1`, 0.4);

  // b1j: satu rumus SUMIFS
  cam(S.b1j, RES(SH), 0.5, 'atas', {zmaxL: 1.8});
  setMany(SH, S.b1j + 0.1, {[ANS_LABEL]: 'Latte · Jakarta · minggu lalu'});
  for (const a of ansStyles) fmt(SH, S.b1j + 0.1, a.range, a.style);
  const fxAt = t('b1j', 'satu', 0, -0.2);
  const fxEnd = t('b1j', 'enter', 0, 0.1);
  typeCell(SH, fxAt, ANS, ANSWER_F, fxEnd - (fxAt + 0.3), {typeD: Math.max(1.5, t('b1j', 'produknya', 0, 0.6) - fxAt - 0.3)});
  const marks = [
    {s: 'Penjualan[Jumlah]', bg: LAV, w: 'jumlah'},
    {s: 'Penjualan[Cabang];"Jakarta"', bg: MINT, w: 'cabangnya'},
    {s: 'Penjualan[Produk];"Latte"', bg: PEACH, w: 'produknya'},
  ];
  marks.forEach((m, i) => {
    const from = t('b1j', m.w, 0, -0.1);
    s.at(from);
    sh('sheet.fxmark', {marks: marks.slice(0, i + 1).map(({s: x, bg}) => ({s: x, bg}))}, (i < 2 ? t('b1j', marks[i + 1].w, 0, -0.1) : endOf('b1j') + 0.2) - from);
  });
  select(SH, fxEnd + 0.05, ANS);
  s.at(fxEnd + 0.1).sfx('ding', 0.4);
  lottie(t('b1j', 'ketemu', 0, -0.1), endOf('b1j') + 0.3, 'berhasil', {target: `${SH}:${ANS}`, side: 'kanan', size: 110, gap: 4});

  // b1k: laporan cantik di tab lain, isinya rumus
  const lap3 = goTab(SH, S.b1k - 0.1, LAPORAN);
  setMany(SH, lap3, laporanCells('rumus'));
  setMany(SH, lap3, {A1: 'PENJUALAN MINGGUAN · KOPI SENJA'});
  cam(lap3 + 0.45, `${SH}:formulatext+${SH}:A${BOX_ROW(1)}:H${boxTotal(1)}`, 0.6, 'atas', {zmaxL: 1.6});
  s.at(t('b1k', 'ngambil', 0, -0.3)).cur(`${SH}:C${boxProd(1, 0)}`, 0.35).click(0.04);
  select(SH, t('b1k', 'ngambil', 0, -0.25), `C${boxProd(1, 0)}`);
  card(t('b1k', 'data', 0, -0.1), endOf('b1k') + 0.2, 'Data ≠ laporan', MINT, 'atas');

  // =============== BAB 2: DATA VALIDATION ===============
  const c2 = chapterStart('b2a');
  chapter(c2, 'Data Validation', 'kunci isian', 'ikon-perisai', '#d9d2fa');
  s.at(c2 + 0.5);
  sh('sheet.tab', {name: PJ});
  sh('sheet.addtab', {name: DAFTAR});
  sh('sheet.clear', {range: `A2:E${LALU_LAST}`});
  sh('sheet.table', {range: TABLE_INI, name: 'Penjualan', silent: true});
  sh('sheet.set', {ref: ANS_LABEL, text: 'Latte · Jakarta · minggu ini'});
  sh('sheet.select', {a: 'A2'});
  s.at(c2 + 0.5).curSet(`${SH}:H14`);
  cam(c2 + 0.5, `${SH}:A1:J25`, 0.01, 'atas', {zmaxL: 1.4, whoosh: false});

  // b2a: admin mengisi minggu ini; SUMIFS 97
  illus(S.b2a - 0.1, t('b2a', 'hari', 1, -0.25), 'ilus-tim', {who: 'Minggu ini', bubble: 'Tiga admin isi langsung tiap hari', tint: 'mint'});
  const fillAt = t('b2a', 'hari', 1, -0.2);
  sh('sheet.paste', {set: 'ini'}, 0);
  s.at(fillAt);
  sh('sheet.paste', {set: 'ini'}, Math.max(0.8, Math.min(1.6, t('b2a', 'kok', 0, -0.5) - fillAt)));
  cam(t('b2a', 'kok', 0, -0.4), RES(SH), 0.6, 'bawah', {zmaxL: 1.8});
  s.at(t('b2a', 'kok', 0, -0.2)).cur(`${SH}:${ANS}`, 0.35);
  select(SH, t('b2a', 'kok', 0, -0.1), ANS);
  fmt(SH, t('b2a', 'sembilan', 0, -0.1), ANS, {bg: PINK});
  card(t('b2a', 'kasirnya', 0, -0.1), endOf('b2a') + 0.2, 'Rumus: 97\nKasir: ±300', '#ffd9c7', 'bawah');

  // b2b: satu kota, empat tulisan
  cam(S.b2b, `${SH}:A1:C20`, 0.6, 'atas', {zmaxL: 1.6});
  s.at(S.b2b + 0.2).cur(`${SH}:B1`, 0.4).click(0.05);
  select(SH, S.b2b + 0.3, 'B2', `B${INI_LAST}`);
  const markRows = (at: number, rows: number[], bg: string) => {
    s.at(at);
    for (const r of rows.filter((x) => x <= 20)) sh('sheet.format', {range: `B${r}`, style: {bg}});
    sh('sheet.select', {a: `B${rows[0]}`});
  };
  const rowsBy = (pred: (k: string) => boolean) => BAD_CABANG.filter((x) => pred(x.r.ketik)).map((x) => x.row);
  markRows(t('b2b', 'jakarta', 0, -0.1), JKT_LATTE.filter((x) => x.r.ketik === 'Jakarta').map((x) => x.row), BUTTER);
  markRows(t('b2b', 'jkt', 0, -0.1), rowsBy((k) => /^jkt$/i.test(k)), PEACH);
  lottie(t('b2b', 'jkt', 0, 0), t('b2b', 'dki', 0, 0.2), 'lingkar', {target: `${SH}:B${jktRow}`, side: 'tengah', w: 200, h: 62, color: '#e0475b'});
  markRows(t('b2b', 'dki', 0, -0.1), rowsBy((k) => k.startsWith('DKI')), MINT);
  const spRow = rowsBy((k) => k.endsWith(' '))[0];
  markRows(t('b2b', 'jakarta', 2, -0.1), [spRow], SKY);
  s.at(t('b2b', 'spasi', 0, -0.2));
  sh('sheet.type', {ref: `B${spRow}`, text: 'Jakarta ', enter: false, typeD: 2}, t('b2b', 'buat', 0, -0.2) - t('b2b', 'spasi', 0, -0.2));
  card(t('b2b', 'itu', 0, -0.1), endOf('b2b') + 0.2, 'Satu kota\nempat tulisan', PEACH, 'atas');

  // b2c: cegah, bukan bersihin
  illus(S.b2c - 0.1, t('b2c', 'mending', 0, -0.2), 'ilus-bersih', {caption: 'Bersihin belakangan = capek', tint: 'butter'});
  cam(S.b2c, `${SH}:A1:J25`, 0.01, 'atas', {zmaxL: 1.4, whoosh: false});
  card(t('b2c', 'mending', 0, -0.1), endOf('b2c') + 0.2, 'Cegah,\nbukan bersihin', MINT, 'atas');

  // b2d: dropdown cabang
  s.at(S.b2d);
  for (const b of BAD_CABANG) sh('sheet.format', {range: `B${b.row}`, style: {bg: ''}});
  for (const x of JKT_LATTE) sh('sheet.format', {range: `B${x.row}`, style: {bg: ''}});
  cam(S.b2d, `${SH}:A1:C14`, 0.5, 'atas', {zmaxL: 1.8});
  s.at(t('b2d', 'pilih', 0, -0.3)).cur(`${SH}:B1`, 0.35).click(0.05);
  select(SH, t('b2d', 'pilih', 0, -0.2), 'B2', `B${INI_LAST}`);
  const dvAt = pickMenu(SH, t('b2d', 'menu', 0, -0.6), 'Data', 'Data validation');
  lottie(t('b2d', 'menu', 0, -0.5), dvAt + 0.4, 'panah', {target: `${SH}:menu:Data`, side: 'atas', size: 80, gap: -12, loop: true});
  const dvEnd = endOf('b2d');
  panel(SH, dvAt + 0.05, dvEnd, [['Apply to range', `Penjualan!B2:B${INI_LAST}`], ['Criteria', 'Dropdown (from a range)\nDaftar!A2:A4'], ['Chip colors', CABANG.join('   ·   ')], ['If the data is invalid', 'Show a warning']]);

  // b2e: chip + segitiga merah, dibetulkan lewat dropdown -> 260
  cam(dvEnd, `${SH}:A1:C25`, 0.5, 'atas', {zmaxL: 1.6});
  s.at(dvEnd);
  sh('sheet.validate', {range: col('B'), kind: 'list', options: CABANG, colors: CHIP});
  s.sfx('pop', 0.4);
  const fixAt = t('b2e', 'dibenerin', 0, -0.4);
  BAD_CABANG.forEach((b, i) => {
    if (b.row > 24 && i > 0 && BAD_CABANG[i - 1].row <= 24) {
      s.at(fixAt + i * 1.05 - 0.45);
      sh('sheet.scroll', {top: 100}, 0.4);
    }
    pick(SH, fixAt + i * 1.05, `B${b.row}`, b.r.cabang, CABANG);
  });
  const fixEnd = fixAt + BAD_CABANG.length * 1.05;
  s.at(fixEnd);
  sh('sheet.scroll', {top: 0}, 0.4);
  sh('sheet.select', {a: 'B2'});
  const e260 = Math.max(fixEnd + 0.2, t('b2e', 'angkanya', 0, -0.3));
  cam(e260, RES(SH), 0.5, 'bawah', {zmaxL: 1.8});
  s.at(e260 + 0.1).cur(`${SH}:${ANS}`, 0.35);
  select(SH, e260 + 0.2, ANS);
  fmt(SH, e260 + 0.3, ANS, {bg: BUTTER});
  setMany(SH, e260 + 0.3, {[ANS]: ANSWER_F}, {flash: true});

  // b2f: "40 cup" kelihatan angka, padahal teks
  const cupCam = `${SH}:C${cupRow - 5}:E${cupRow + 2}`;
  cam(S.b2f + 0.2, cupCam, 0.6, 'atas', {zmaxL: 1.9});
  s.at(t('b2f', 'nah', 0, -0.1)).cur(`${SH}:D${cupRow}`, 0.4).click(0.04);
  select(SH, t('b2f', 'nah', 0, 0.3), `D${cupRow}`);
  lottie(t('b2f', 'cup', 0, -0.3), endOf('b2f') + 0.2, 'lingkar', {target: `${SH}:D${cupRow}`, side: 'tengah', w: 220, h: 66, color: '#e0475b'});
  card(t('b2f', 'padahal', 0, -0.1), endOf('b2f') + 0.2, '"40 cup" = teks', '#ffd9c7', 'atas');

  // b2g: aturan angka >= 0, tolak isian -> 300
  cam(S.b2g - 0.2, `${SH}:A1:E12`, 0.45, 'atas', {zmaxL: 1.7});
  s.at(S.b2g + 0.3).cur(`${SH}:D1`, 0.35).click(0.05);
  select(SH, S.b2g + 0.7, 'D2', `D${INI_LAST}`);
  const nvAt = pickMenu(SH, S.b2g + 0.9, 'Data', 'Data validation');
  const nvEnd = t('b2g', 'satuan', 0, 0.4);
  panel(SH, nvAt + 0.05, nvEnd, [['Apply to range', `Penjualan!D2:D${INI_LAST}`], ['Criteria', 'Greater than or equal to\n0'], ['If the data is invalid', 'Reject the input'], ['Help text', 'Isi angka aja, tanpa satuan.']]);
  cam(nvEnd, cupCam, 0.5, 'atas', {zmaxL: 1.9});
  s.at(nvEnd);
  sh('sheet.validate', {range: col('D'), kind: 'number', min: 0});
  typeCell(SH, nvEnd + 0.4, `D${cupRow}`, String(BAD_JUMLAH[0].r.jumlah), 0.35);
  setMany(SH, nvEnd + 1.15, {[`D${cupRow}`]: String(BAD_JUMLAH[0].r.jumlah)}, {flash: true});
  cam(nvEnd + 1.2, RES(SH), 0.5, 'bawah', {zmaxL: 1.8});
  select(SH, nvEnd + 1.3, ANS);
  setMany(SH, nvEnd + 1.4, {[ANS]: ANSWER_F}, {flash: true});

  // b2h: 35 cup ditolak
  const tryRow = JKT_LATTE[2].row;
  const tryVal = String(INI_ROWS[tryRow - 2].jumlah);
  cam(S.b2h, `${SH}:C${tryRow - 4}:E${tryRow + 4}`, 0.5, 'atas', {zmaxL: 1.9});
  const tyAt = t('b2h', 'ketik', 0, -0.2);
  const rjAt = t('b2h', 'ditolak', 0, -0.25);
  typeCell(SH, tyAt, `D${tryRow}`, '35 cup', rjAt - (tyAt + 0.3), {typeD: 0.8});
  cam(rjAt - 0.05, `${SH}:dialogbox`, 0.4, 'atas', {zmaxL: 1.8});
  reject(SH, rjAt, `D${tryRow}`, tryVal, 'Isi angka aja, tanpa satuan.', endOf('b2h') - rjAt);
  card(t('b2h', 'admin', 0, -0.1), endOf('b2h') + 0.2, 'Ditolak\nsebelum masuk', '#e4ddfb', 'atas');

  // b2i: iya / y / YA -> checkbox
  cam(S.b2i, `${SH}:C1:F25`, 0.6, 'atas', {zmaxL: 1.6});
  s.at(S.b2i + 0.2).cur(`${SH}:E1`, 0.35).click(0.05);
  select(SH, S.b2i + 0.3, 'E2', `E${INI_LAST}`);
  for (const [w, re] of [['iya', /^(iya|tdk)$/], ['y', /^y$/], ['ya', /^YA$/]] as [string, RegExp][]) {
    s.at(t('b2i', w, 0, -0.1));
    for (const x of BAD_PROMO.filter((p) => re.test(p.r.promoKetik))) sh('sheet.format', {range: `E${x.row}`, style: {bg: PEACH}});
  }
  const cbAt = pickMenu(SH, Math.max(t('b2i', 'checkbox', 0, 0), t('b2i', 'ya', 0, 1.6)), 'Insert', 'Checkbox');
  cam(cbAt, `${SH}:C1:F25`, 0.5, 'atas', {zmaxL: 1.6});
  const tickRow = BAD_PROMO.find((x) => x.r.promo)!.row;
  s.at(cbAt + 0.05);
  INI_ROWS.forEach((r, i) => {
    const row = iniRow(i);
    sh('sheet.format', {range: `E${row}`, style: {bg: ''}});
    sh('sheet.set', {ref: `E${row}`, text: r.promo && row !== tickRow ? 'TRUE' : 'FALSE'});
  });
  sh('sheet.validate', {range: col('E'), kind: 'checkbox'});
  const tickAt = t('b2i', 'centang', 0, -0.3);
  s.at(tickAt).cur(`${SH}:E${tickRow}`, 0.3).click(0.05);
  select(SH, tickAt + 0.3, `E${tickRow}`);
  setMany(SH, tickAt + 0.3, {[`E${tickRow}`]: 'TRUE'}, {flash: true});

  // b2j: bonus, tanggal dikunci
  s.at(S.b2j).cur(`${SH}:A1`, 0.35).click(0.05);
  select(SH, S.b2j + 0.1, 'A2', `A${INI_LAST}`);
  const tvAt = pickMenu(SH, S.b2j + 0.4, 'Data', 'Data validation');
  const tvEnd = t('b2j', 'jadi', 0, -0.1);
  panel(SH, tvAt + 0.05, tvEnd, [['Apply to range', `Penjualan!A2:A${INI_LAST}`], ['Criteria', 'Is valid date'], ['If the data is invalid', 'Reject the input']]);
  s.at(tvEnd);
  sh('sheet.validate', {range: col('A'), kind: 'date'});
  const dRow = 13;
  cam(tvEnd, `${SH}:A${dRow - 4}:C${dRow + 4}`, 0.5, 'atas', {zmaxL: 1.9});
  const kmAt = t('b2j', 'kemarin', 0, -0.4);
  const kmRej = Math.max(kmAt + 1.0, t('b2j', 'senin', 0, -0.1));
  typeCell(SH, kmAt, `A${dRow}`, 'kemarin', kmRej - (kmAt + 0.3), {typeD: 0.6});
  cam(kmRej - 0.05, `${SH}:dialogbox`, 0.4, 'atas', {zmaxL: 1.8});
  reject(SH, kmRej, `A${dRow}`, INI_ROWS[dRow - 2].tanggal, 'Isi tanggal yang valid.', endOf('b2j') - kmRej);

  // b2k: rumus sama, 300
  cam(S.b2k, RES(SH), 0.6, 'bawah', {zmaxL: 1.8});
  s.at(S.b2k + 0.2).cur(`${SH}:${ANS}`, 0.4).click(0.05);
  select(SH, S.b2k + 0.3, ANS);
  fmt(SH, t('b2k', 'tiga', 0, -0.1), ANS, {bg: MINT});
  setMany(SH, t('b2k', 'tiga', 0, -0.1), {[ANS]: ANSWER_F}, {flash: true});
  card(t('b2k', 'rumusnya', 0, -0.1), t('b2k', 'rumus', 0, -0.3), 'Rumus sama\n97 → 300', MINT, 'bawah');
  cam(t('b2k', 'rumus', 0, -0.3), `${SH}:A1:J25`, 0.8, 'atas', {zmaxL: 1.4});
  card(t('b2k', 'rumus', 0, -0.1), endOf('b2k') + 0.2, 'Isian seragam', '#e4ddfb', 'atas');

  // =============== BAB 3: XLOOKUP ===============
  const c3 = chapterStart('b3a');
  chapter(c3, 'XLOOKUP', 'nama & harga terisi sendiri', 'ikon-cari', '#ffd3bf');
  s.at(c3 + 0.5);
  sh('sheet.clear', {range: `A1:H${ROWS_MAX}`});
  sh('sheet.clearrules', {});
  {
    const m = manualCells();
    for (const [ref, text] of Object.entries(m)) if (!(/^D\d+$/.test(ref) && ref !== 'D1')) sh('sheet.set', {ref, text});
  }
  sh('sheet.table', {range: `A1:G${INI_LAST}`, name: 'Penjualan', silent: true});
  sh('sheet.validate', {range: col('A'), kind: 'date', instant: true});
  sh('sheet.validate', {range: col('B'), kind: 'list', options: CABANG, colors: CHIP, instant: true});
  sh('sheet.validate', {range: col('E'), kind: 'number', min: 0, instant: true});
  sh('sheet.validate', {range: col('F'), kind: 'checkbox', instant: true});
  sh('sheet.format', {range: 'D2:H40', style: INT});
  sh('sheet.set', {ref: ANS_LABEL, text: 'Omzet minggu ini'});
  sh('sheet.set', {ref: ANS, text: TOTAL_F});
  sh('sheet.format', {range: ANS, style: {bg: BUTTER}});
  sh('sheet.select', {a: 'D2'});
  cam(c3 + 0.5, `${SH}:A1:H14`, 0.01, 'atas', {zmaxL: 1.7, whoosh: false});

  // b3a: harga diketik manual, latte 28.000 vs 27.000
  illus(t('b3a', 'selama', 0, -0.2), t('b3a', 'harga', 1, -0.25), 'ilus-ketik', {who: 'Admin', bubble: 'Ketik harga sendiri… capek & rawan', tint: 'peach'});
  const hpAt = t('b3a', 'harga', 1, -0.2);
  s.at(hpAt);
  sh('sheet.paste', {set: 'harga'}, 0.7);
  const latteRow = iniRow(0);
  s.at(t('b3a', 'delapan', 0, -0.4)).cur(`${SH}:D${latteRow}`, 0.35);
  fmt(SH, t('b3a', 'delapan', 0, -0.2), `D${latteRow}`, {bg: MINT});
  select(SH, t('b3a', 'delapan', 0, -0.2), `D${latteRow}`);
  s.at(t('b3a', 'tujuh', 0, -0.5)).cur(`${SH}:D${TYPO_ROW}`, 0.35);
  fmt(SH, t('b3a', 'tujuh', 0, -0.2), `D${TYPO_ROW}`, {bg: PINK});
  select(SH, t('b3a', 'tujuh', 0, -0.2), `D${TYPO_ROW}`);

  // b3b: tab Menu, harga cuma di satu tempat
  const mnAt = addTab(SH, S.b3b - 0.1, MENU);
  cam(mnAt + 0.4, `${SH}:A1:D8`, 0.5, 'atas', {zmaxL: 2.0});
  s.at(mnAt + 0.5);
  sh('sheet.paste', {set: 'menu'}, 2.0);
  s.at(t('b3b', 'cuma', 0, -0.4));
  sh('sheet.table', {range: MENU_RANGE.awal, name: 'Menu'});
  s.sfx('pop', 0.4);
  select(SH, t('b3b', 'cuma', 0, -0.2), 'C3', 'C7');
  card(t('b3b', 'cuma', 0, -0.1), endOf('b3b') + 0.2, 'Harga cuma\ndi satu tempat', '#fff3c4', 'atas');

  // b3c: sisipkan kolom Kode; Nama & Harga dikosongkan untuk rumus
  const pj4 = goTab(SH, S.b3c - 0.1, PJ);
  cam(pj4 + 0.45, `${SH}:A1:H12`, 0.5, 'atas', {zmaxL: 1.7});
  s.at(pj4 + 0.5).cur(`${SH}:C1`, 0.3).click(0.04);
  select(SH, pj4 + 0.6, 'C1', `C${INI_LAST}`);
  const insAt = pickMenu(SH, pj4 + 0.8, 'Insert', 'Columns', 'Insert 1 column left');
  s.at(insAt + 0.05);
  sh('sheet.clear', {range: `A1:H${ROWS_MAX}`});
  sh('sheet.clearrules', {});
  for (const [ref, text] of Object.entries(kodeCells({harga: 'kosong', nama: 'kosong'}))) sh('sheet.set', {ref, text, ...(/^C\d+$/.test(ref) && Number(ref.slice(1)) <= 9 ? {flash: true} : {})});
  for (const [ref, text] of Object.entries({[ANS]: TOTAL_F})) sh('sheet.set', {ref, text});
  sh('sheet.table', {range: `A1:H${INI_LAST}`, name: 'Penjualan', silent: true});
  sh('sheet.validate', {range: col('A'), kind: 'date', instant: true});
  sh('sheet.validate', {range: col('B'), kind: 'list', options: CABANG, colors: CHIP, instant: true});
  sh('sheet.validate', {range: col('F'), kind: 'number', min: 0, instant: true});
  sh('sheet.validate', {range: col('G'), kind: 'checkbox', instant: true});
  sh('sheet.format', {range: `D${latteRow}`, style: {bg: ''}});
  sh('sheet.format', {range: `D${TYPO_ROW}`, style: {bg: ''}});
  sh('sheet.format', {range: `D2:E${INI_LAST}`, style: {bg: BUTTER}});
  sh('sheet.select', {a: 'C1', b: `C${INI_LAST}`});
  s.sfx('pop', 0.35);
  cam(insAt + 0.1, `${SH}:A1:H12`, 0.5, 'atas', {zmaxL: 1.7});
  lottie(t('b3c', 'kodenya', 0, -0.2), endOf('b3c') + 0.2, 'panah-loop', {target: `${SH}:C1`, side: 'atas', w: 190, h: 107, gap: -18, dx: -70, rot: 30});
  s.at(t('b3c', 'nama', 0, -0.1)).cur(`${SH}:D3`, 0.4);
  select(SH, t('b3c', 'nama', 0, 0), 'D2', `E${INI_LAST}`);

  // b3d: VLOOKUP, ambil kolom nomor 2
  cam(S.b3d, `${SH}:formulatext+${SH}:A1:E6`, 0.5, 'atas', {zmaxL: 1.8});
  const vAt = t('b3d', 'vlookup', 0, -0.2);
  const vEnd = typeCell(SH, vAt, `E${latteRow}`, hargaF(latteRow, 'vlookup'), Math.max(1.6, t('b3d', 'kanannya', 0, -0.4) - (vAt + 0.3)), {typeD: 1.5});
  s.at(t('b3d', 'nomor', 0, -0.1));
  sh('sheet.fxmark', {marks: [{s: ';2;', bg: PEACH}]}, endOf('b3d') - t('b3d', 'nomor', 0, -0.1));
  s.at(vEnd + 0.02);
  sh('sheet.format', {range: `E2:E${INI_LAST}`, style: {bg: ''}});
  cam(vEnd, `${SH}:A1:J14`, 0.5, 'atas', {zmaxL: 1.6});
  const vFill = fill(SH, vEnd + 0.1, `E${latteRow}`, INI_LAST);
  setMany(SH, vFill + 0.05, {[ANS]: TOTAL_F}, {flash: true});
  s.at(vFill + 0.2).cur(`${SH}:${ANS}`, 0.4);

  // b3e: kolom HPP disisipkan di Menu -> omzet anjlok
  const ilEnd = t('b3e', 'ngga', 0, -0.35);
  illus(S.b3e - 0.1, ilEnd, 'ilus-gudang', {who: 'Admin gudang', bubble: 'Sisipin kolom HPP di Menu, ah', tint: 'butter'});
  s.at(S.b3e + 0.4);
  sh('sheet.tab', {name: MENU});
  sh('sheet.select', {a: 'A1'});
  s.at(S.b3e + 0.4).curSet(`${SH}:H6`);
  cam(S.b3e + 0.4, `${SH}:A1:D8`, 0.01, 'atas', {zmaxL: 2.0, whoosh: false});
  s.at(ilEnd - 0.05);
  for (const [ref, text] of Object.entries(menuCells(true))) sh('sheet.set', {tab: MENU, ref, text, ...(/^C\d$/.test(ref) ? {flash: true} : {})});
  sh('sheet.table', {tab: MENU, range: MENU_RANGE.hpp, name: 'Menu', silent: true});
  INI_ROWS.forEach((_r, i) => sh('sheet.set', {tab: PJ, ref: `E${iniRow(i)}`, text: hargaF(iniRow(i), 'vlookupHpp')}));
  select(SH, ilEnd, 'C2', 'C7');
  const pj5 = goTab(SH, t('b3e', 'tapi', 0, -0.5), PJ);
  cam(pj5 + 0.45, `${SH}:formulatext+${SH}:A1:J6`, 0.5, 'atas', {zmaxL: 1.7});
  setMany(SH, pj5 + 0.4, {[ANS]: TOTAL_F}, {flash: true});
  fmt(SH, pj5 + 0.4, ANS, {bg: PINK});
  s.at(t('b3e', 'anjlok', 0, -0.2)).cur(`${SH}:E${latteRow}`, 0.35);
  select(SH, t('b3e', 'anjlok', 0, -0.1), `E${latteRow}`);
  lottie(t('b3e', 'anjlok', 0, -0.1), endOf('b3e') + 0.3, 'panah-lengkung', {target: `${SH}:E${latteRow}`, side: 'kanan', w: 64, h: 140, gap: 2, dy: -50, rot: 30});

  // b3f: kolom nomor dua sekarang HPP
  const mn3 = goTab(SH, S.b3f - 0.1, MENU);
  cam(mn3 + 0.45, `${SH}:A1:D8`, 0.5, 'atas', {zmaxL: 2.0});
  setMany(SH, mn3 + 0.5, {B1: 'ke-1', C1: 'ke-2'});
  fmt(SH, mn3 + 0.5, 'B1:C1', {italic: true, color: '#7a5fd3', align: 'center', bold: true});
  fmt(SH, t('b3f', 'hpp', 0, -0.2), `C2:C${MENU_CB_ROW - 1}`, {bg: PEACH});
  lottie(t('b3f', 'dua', 1, -0.2), endOf('b3f') + 0.2, 'panah', {target: `${SH}:C1`, side: 'atas', size: 78, gap: -14, loop: true});
  s.at(t('b3f', 'hpp', 0, -0.1)).cur(`${SH}:C2`, 0.35);
  card(t('b3f', 'rumusnya', 0, -0.1), endOf('b3f') + 0.2, 'Dia cuma nurut nomor', LAV, 'atas', 46);

  // b3g: XLOOKUP = tiga pertanyaan
  const pj6 = goTab(SH, S.b3g - 0.1, PJ);
  cam(pj6 + 0.45, 'wide', 0.4, 'atas', {whoosh: false});
  s.at(pj6 + 0.5).cur('rect:300,210,1,1', 0.4);
  const qs: [string, string, string, number][] = [
    ['apa', 'Cari apa?', LAV, 250],
    ['mana', 'Cari di mana?', MINT, 420],
    ['ambil', 'Ambil dari mana?', PEACH, 590],
  ];
  for (const [w, txt, tint, top] of qs) s.at(t('b3g', w, 0, -0.15)).cap(txt, endOf('b3g') + 0.3 - t('b3g', w, 0, -0.15), {style: 'card', tint, top, size: 64});
  s.at(t('b3g', 'xlookup', 0, -0.1)).sfx('pop', 0.35);

  // b3h: XLOOKUP diketik, tiap bagian disorot
  cam(S.b3h, `${SH}:formulatext+${SH}:A1:E6`, 0.5, 'atas', {zmaxL: 1.8});
  const xAt = S.b3h + 0.2;
  const xEnd = t('b3h', 'udah', 0, -0.1);
  typeCell(SH, xAt, `E${latteRow}`, hargaF(latteRow, 'xlookup'), xEnd - (xAt + 0.3), {typeD: Math.max(2.5, t('b3h', 'harga', 0, 0.3) - (xAt + 0.3))});
  const xm = [
    {s: `C${latteRow}`, bg: LAV, w: 'apa', n: 0},
    {s: 'Menu[Kode]', bg: MINT, w: 'mana', n: 0},
    {s: 'Menu[Harga]', bg: PEACH, w: 'ambil', n: 0},
  ];
  xm.forEach((m, i) => {
    const from = t('b3h', m.w, m.n, -0.1);
    const to = i < 2 ? t('b3h', xm[i + 1].w, 0, -0.1) : endOf('b3h') + 0.2;
    s.at(from);
    sh('sheet.fxmark', {marks: xm.slice(0, i + 1).map(({s: x, bg}) => ({s: x, bg}))}, to - from);
  });
  fmt(SH, t('b3h', 'kode', 0, -0.1), `C${latteRow}`, {bg: LAV});
  lottie(t('b3h', 'kode', 0, -0.1), t('b3h', 'mana', 0, -0.1), 'panah-loop', {target: `${SH}:C${latteRow}`, side: 'kiri', w: 170, h: 96, gap: -4, dy: 26});
  card(t('b3h', 'udah', 0, -0.05), endOf('b3h') + 0.2, 'Tanpa nomor kolom', '#fff3c4', 'atas');
  fmt(SH, endOf('b3h'), `C${latteRow}`, {bg: ''});

  // b3i: isi ke bawah, harga balik benar
  cam(S.b3i, `${SH}:A1:J14`, 0.5, 'atas', {zmaxL: 1.6});
  const xFill = fill(SH, t('b3i', 'tarik', 0, -0.2), `E${latteRow}`, INI_LAST);
  setMany(SH, xFill + 0.05, {[ANS]: TOTAL_F}, {flash: true});
  fmt(SH, xFill + 0.05, ANS, {bg: MINT});
  s.at(xFill + 0.2).cur(`${SH}:${ANS}`, 0.4);
  card(t('b3i', 'karena', 0, -0.1), endOf('b3i') + 0.2, 'Tunjuk kolomnya,\nbukan nomornya', MINT, 'atas');

  // b3j: nama produk, ambil ke kiri
  cam(S.b3j, `${SH}:formulatext+${SH}:A1:E6`, 0.5, 'atas', {zmaxL: 1.8});
  const nAt = S.b3j + 0.3;
  const nEnd = typeCell(SH, nAt, `D${latteRow}`, namaF(latteRow, false), Math.max(1.6, t('b3j', 'nama', 0, -0.1) - (nAt + 0.3)), {typeD: 1.5});
  s.at(nEnd + 0.02);
  sh('sheet.format', {range: `D2:D${INI_LAST}`, style: {bg: ''}});
  cam(nEnd, `${SH}:A1:H14`, 0.5, 'atas', {zmaxL: 1.6});
  const nFill = fill(SH, nEnd + 0.1, `D${latteRow}`, INI_LAST);
  const mn4 = goTab(SH, Math.max(nFill + 0.1, t('b3j', 'walaupun', 0, -0.5)), MENU);
  cam(mn4 + 0.45, `${SH}:A1:D8`, 0.5, 'atas', {zmaxL: 2.0});
  select(SH, t('b3j', 'kiri', 0, -0.2), 'A3', 'A7');
  s.at(t('b3j', 'kiri', 0, -0.3)).cur(`${SH}:A3`, 0.35);
  card(t('b3j', 'vlookup', 0, -0.1), endOf('b3j') + 0.2, 'VLOOKUP? Ngga bisa', PEACH, 'atas', 46);

  // b3k: kode baru CB01 -> #N/A, total ikut rusak
  const pj7 = goTab(SH, S.b3k - 0.1, PJ);
  s.at(pj7);
  sh('sheet.scroll', {top: 125}, 0.01);
  cam(pj7 + 0.45, `${SH}:A${CB_ROW - 8}:H${CB_ROW}`, 0.5, 'atas', {zmaxL: 1.7});
  s.at(t('b3k', 'bandung', 0, -0.2));
  sh('sheet.set', {ref: `A${CB_ROW}`, text: '22 Nov'});
  sh('sheet.set', {ref: `B${CB_ROW}`, text: 'Bandung'});
  sh('sheet.set', {ref: `G${CB_ROW}`, text: 'FALSE'});
  let kb = typeCell(SH, t('b3k', 'bandung', 0, 0), `C${CB_ROW}`, COLD_BREW.kode, 0.5);
  kb = typeCell(SH, kb + 0.05, `F${CB_ROW}`, String(CB_JUMLAH), 0.25);
  s.at(kb + 0.05);
  sh('sheet.table', {range: `A1:H${CB_ROW}`, name: 'Penjualan', silent: true});
  sh('sheet.set', {ref: `D${CB_ROW}`, text: namaF(CB_ROW, false), flash: true});
  sh('sheet.set', {ref: `E${CB_ROW}`, text: hargaF(CB_ROW, 'xlookup'), flash: true});
  sh('sheet.set', {ref: `H${CB_ROW}`, text: omzetF(CB_ROW), flash: true});
  const naAt = Math.max(kb + 0.4, t('b3k', 'hasilnya', 0, -0.2));
  s.at(naAt).cur(`${SH}:D${CB_ROW}`, 0.35);
  select(SH, naAt + 0.1, `D${CB_ROW}`);
  s.at(naAt + 0.4);
  const errAt = Math.max(t('b3k', 'dan', 0, -0.1), naAt + 2.0);
  sh('sheet.tip', {ref: `D${CB_ROW}`, title: 'Error', text: `Did not find value '${COLD_BREW.kode}' in XLOOKUP evaluation.`}, errAt - 0.1 - (naAt + 0.4));
  s.at(errAt);
  sh('sheet.select', {a: ANS});
  sh('sheet.scroll', {top: 0}, 0.4);
  cam(errAt, RES(SH), 0.5, 'bawah', {zmaxL: 1.8});
  setMany(SH, errAt + 0.3, {[ANS]: TOTAL_F}, {flash: true});
  fmt(SH, errAt + 0.3, ANS, {bg: PINK});
  s.at(errAt + 0.3).cur(`${SH}:${ANS}`, 0.4);
  select(SH, errAt + 0.4, ANS);
  lottie(errAt + 0.4, endOf('b3k') + 0.3, 'peringatan', {target: `${SH}:${ANS}`, side: 'kanan', size: 110, gap: -6});

  // b3l: isian keempat (kalau ngga ketemu)
  cam(S.b3l, `${SH}:formulatext+${SH}:A1:E6`, 0.5, 'atas', {zmaxL: 1.8});
  const bAt = t('b3l', 'tambahin', 0, -0.1);
  const bNama = typeCell(SH, bAt, `D${latteRow}`, namaF(latteRow, true), 1.6, {typeD: 1.4});
  const bNamaF = fill(SH, bNama + 0.05, `D${latteRow}`, CB_ROW, 0.45);
  const bHarga = typeCell(SH, bNamaF + 0.05, `E${latteRow}`, hargaF(latteRow, 'bawaan'), 1.2, {typeD: 1.0});
  const bHargaF = fill(SH, bHarga + 0.05, `E${latteRow}`, CB_ROW, 0.45);
  const okAt = Math.max(bHargaF + 0.1, t('b3l', 'total', 0, -0.3));
  cam(okAt, RES(SH), 0.5, 'bawah', {zmaxL: 1.8});
  setMany(SH, okAt + 0.2, {[ANS]: TOTAL_F}, {flash: true});
  fmt(SH, okAt + 0.2, ANS, {bg: MINT});
  s.at(okAt + 0.2).cur(`${SH}:${ANS}`, 0.35);
  const showAt = Math.max(okAt + 1.0, t('b3l', 'kode', 0, -0.3));
  s.at(showAt);
  sh('sheet.scroll', {top: 125}, 0.4);
  cam(showAt, `${SH}:A${CB_ROW - 8}:H${CB_ROW}`, 0.5, 'atas', {zmaxL: 1.7});
  s.at(showAt + 0.5).cur(`${SH}:D${CB_ROW}`, 0.35);
  select(SH, showAt + 0.6, `D${CB_ROW}`);

  // b3m: cold brew masuk Menu, baris terisi sendiri
  const mn5 = goTab(SH, S.b3m - 0.1, MENU);
  setMany(SH, mn5, {B1: '', C1: ''});
  fmt(SH, mn5, `C2:C${MENU_CB_ROW - 1}`, {bg: ''});
  cam(mn5 + 0.45, `${SH}:A1:D8`, 0.5, 'atas', {zmaxL: 2.0});
  const cbTyped = typeCell(SH, mn5 + 0.5, `A${MENU_CB_ROW}`, COLD_BREW.nama, 0.45);
  const menuCB = menuCells(true, true);
  setMany(SH, cbTyped + 0.05, {[`B${MENU_CB_ROW}`]: menuCB[`B${MENU_CB_ROW}`], [`C${MENU_CB_ROW}`]: menuCB[`C${MENU_CB_ROW}`], [`D${MENU_CB_ROW}`]: menuCB[`D${MENU_CB_ROW}`]}, {flash: true});
  select(SH, cbTyped + 0.05, `A${MENU_CB_ROW}`, `D${MENU_CB_ROW}`);
  const pj8 = goTab(SH, cbTyped + 0.5, PJ);
  cam(pj8 + 0.45, `${SH}:A${CB_ROW - 8}:H${CB_ROW}`, 0.5, 'atas', {zmaxL: 1.7});
  setMany(SH, pj8 + 0.5, {[`D${CB_ROW}`]: namaF(CB_ROW, true), [`E${CB_ROW}`]: hargaF(CB_ROW, 'bawaan'), [`H${CB_ROW}`]: omzetF(CB_ROW)}, {flash: true});
  select(SH, pj8 + 0.5, `D${CB_ROW}`, `E${CB_ROW}`);
  lottie(pj8 + 0.6, endOf('b3m') + 0.2, 'berhasil', {target: `${SH}:H${CB_ROW}`, side: 'kanan', size: 100, gap: 4});

  // b3n: kolom kode pakai dropdown dari Menu
  s.at(S.b3n + 0.1).cur(`${SH}:C${CB_ROW - 8}`, 0.35).click(0.04);
  select(SH, S.b3n + 0.2, 'C2', `C${CB_ROW}`);
  const kvAt = pickMenu(SH, S.b3n + 0.5, 'Data', 'Data validation');
  const kvEnd = t('b3n', 'jadi', 0, -0.2);
  panel(SH, kvAt + 0.05, kvEnd, [['Apply to range', `Penjualan!C2:C${CB_ROW}`], ['Criteria', 'Dropdown (from a range)\nMenu!B3:B8'], ['If the data is invalid', 'Show a warning']]);
  s.at(kvEnd);
  sh('sheet.validate', {range: col('C'), kind: 'list', options: CODES});
  cam(kvEnd, `${SH}:A${CB_ROW - 7}:H${NEW_ROW}`, 0.5, 'atas', {zmaxL: 1.7});
  s.at(kvEnd);
  sh('sheet.scroll', {top: 150}, 0.4);
  const xxEnd = typeCell(SH, kvEnd + 0.5, `C${NEW_ROW}`, 'XX99', 0.4);
  select(SH, xxEnd + 0.05, `C${NEW_ROW}`);
  lottie(t('b3n', 'ada', 0, -0.6), endOf('b3n') + 0.2, 'panah', {target: `${SH}:C${CB_ROW}`, side: 'atas', size: 70, gap: -16, dx: 34, loop: true});

  // =============== BAB 4: UJI COBA ===============
  const c4 = chapterStart('b4a');
  chapter(c4, 'Uji coba', 'isi satu baris dari nol', 'berhasil', '#ffe9a8');
  s.at(c4 + 0.5);
  sh('sheet.set', {ref: `C${NEW_ROW}`, text: ''});
  sh('sheet.scroll', {top: 450, from: 450}, 0.01);
  sh('sheet.select', {a: `A${NEW_ROW}`});
  s.at(c4 + 0.5).curSet(`${SH}:H${NEW_ROW + 3}`);
  cam(c4 + 0.5, `${SH}:A${NEW_ROW - 9}:H${NEW_ROW + 1}`, 0.01, 'atas', {zmaxL: 1.6, whoosh: false});

  // b4a–b4b: tanggal dari kalender, cabang & kode dari dropdown
  illus(S.b4a - 0.1, t('b4a', 'isi', 0, -0.2), 'ilus-ketik', {who: 'Admin Yogyakarta', bubble: 'Hari pertama kerja!', tint: 'butter'});
  s.at(t('b4a', 'isi', 0, -0.1)).cur(`${SH}:A${NEW_ROW}`, 0.4);
  const dpAt = t('b4b', 'tanggal', 0, -0.3);
  // kalender dan popup dropdown terbuka di bawah baris baru: kamera ikut memperlihatkan area di bawahnya
  cam(dpAt - 0.3, `${SH}:A${NEW_ROW - 3}:H${NEW_ROW + 11}`, 0.5, 'atas', {zmaxL: 1.6});
  s.at(dpAt).cur(`${SH}:A${NEW_ROW}`, 0.2).click(0.08).click(0.04);
  select(SH, dpAt + 0.3, `A${NEW_ROW}`);
  const dpD = Math.max(1.4, t('b4b', 'cabang', 0, -0.4) - (dpAt + 0.3));
  s.at(dpAt + 0.3);
  sh('sheet.datepick', {ref: `A${NEW_ROW}`, month: 'November 2026', first: 0, days: 30, pick: 22, on: 22, to: NEW.tanggal, hoverAt: sec(dpD - 0.5)}, dpD);
  s.at(dpAt + 0.3 + dpD - 0.75).cur(`${SH}:dp:A${NEW_ROW}:22`, 0.4).click(0.04);
  pick(SH, t('b4b', 'cabang', 0, -0.2), `B${NEW_ROW}`, NEW.cabang, CABANG);
  pick(SH, t('b4b', 'kode', 0, -0.2), `C${NEW_ROW}`, NEW.kode, CODES);
  const autoAt = t('b4b', 'kode', 0, 1.05);
  cam(autoAt, `${SH}:A${NEW_ROW - 9}:H${NEW_ROW + 1}`, 0.5, 'atas', {zmaxL: 1.6});
  s.at(autoAt);
  sh('sheet.table', {range: `A1:H${NEW_ROW}`, name: 'Penjualan', silent: true});
  for (const [ref, text] of [[`D${NEW_ROW}`, namaF(NEW_ROW, true)], [`E${NEW_ROW}`, hargaF(NEW_ROW, 'bawaan')], [`H${NEW_ROW}`, omzetF(NEW_ROW)], [`G${NEW_ROW}`, 'FALSE']]) sh('sheet.set', {ref, text, flash: true});
  select(SH, autoAt, `D${NEW_ROW}`, `E${NEW_ROW}`);
  lottie(t('b4b', 'muncul', 0, -0.3), endOf('b4b') + 0.2, 'panah-lengkung', {target: `${SH}:E${NEW_ROW}`, side: 'atas', w: 64, h: 140, gap: -4, dx: -30});

  // b4c: 12 gelas ditolak, 12 masuk, total naik 360.000
  const gAt = t('b4c', 'iseng', 0, -0.2);
  const gRej = t('b4c', 'ditolak', 0, -0.25);
  typeCell(SH, gAt, `F${NEW_ROW}`, '12 gelas', gRej - (gAt + 0.3), {typeD: 0.8});
  cam(gRej - 0.05, `${SH}:dialogbox`, 0.4, 'atas', {zmaxL: 1.8});
  reject(SH, gRej, `F${NEW_ROW}`, '', 'Isi angka aja, tanpa satuan.', t('b4c', 'oke', 0, 0) - gRej);
  cam(t('b4c', 'oke', 0, 0.1), `${SH}:A${NEW_ROW - 9}:H${NEW_ROW + 1}`, 0.4, 'atas', {zmaxL: 1.6});
  const okEnd = typeCell(SH, t('b4c', 'dua', 1, -0.2), `F${NEW_ROW}`, String(NEW.jumlah), 0.3);
  setMany(SH, okEnd + 0.05, {[`F${NEW_ROW}`]: String(NEW.jumlah)}, {flash: true});
  s.at(t('b4c', 'promo', 0, -0.2)).cur(`${SH}:G${NEW_ROW}`, 0.35);
  s.at(t('b4c', 'omzetnya', 0, -0.2)).cur(`${SH}:H${NEW_ROW}`, 0.35);
  select(SH, t('b4c', 'omzetnya', 0, -0.1), `H${NEW_ROW}`);
  const upAt = t('b4c', 'totalnya', 0, -0.4);
  s.at(upAt);
  sh('sheet.scroll', {top: 0}, 0.4);
  cam(upAt, RES(SH), 0.5, 'bawah', {zmaxL: 1.8});
  setMany(SH, upAt + 0.4, {[ANS]: TOTAL_F}, {flash: true});
  s.at(upAt + 0.3).cur(`${SH}:${ANS}`, 0.4);
  select(SH, upAt + 0.5, ANS);
  card(upAt + 0.5, endOf('b4c') + 0.2, '+360.000', MINT, 'bawah');

  // b4d: tanpa satu rumus pun disentuh
  cam(S.b4d, `${SH}:A1:J25`, 0.8, 'atas', {zmaxL: 1.4});
  s.at(S.b4d + 0.2).cur('rect:1700,930,1,1', 0.5);
  setMany(SH, t('b4d', 'itu', 0, -0.1), {[ANS]: TOTAL_F}, {flash: true});
  lottie(t('b4d', 'itu', 0, -0.1), endOf('b4d') + 0.3, 'berhasil', {target: `${SH}:${ANS}`, side: 'bawah', size: 120, gap: 6});
  card(t('b4d', 'itu', 0, -0.1), endOf('b4d') + 0.3, 'Anti-salah', '#fff3c4', 'atas');

  // =============== BADGE SESI (kiri atas) ===============
  const sesi: [Key, Key | null, string, string, string, string][] = [
    ['b1a', 'b2a', 'Data Formatting', 'table', '#e7e0fb', '#7a5fd3'],
    ['b2a', 'b3a', 'Data Validation', 'shield', '#d6f2e6', '#2f9a6e'],
    ['b3a', 'b4a', 'XLOOKUP', 'search', '#ffe3d4', '#d9693e'],
    ['b4a', 'r1', 'Uji coba', 'check', '#fff3c4', '#b08800'],
    ['r1', null, 'Rangkuman', 'list', '#e7e0fb', '#7a5fd3'],
  ];
  for (const [a, b, title, icon, tint, accent] of sesi) {
    const from = a === 'r1' ? S.r1 - 0.2 : chapterStart(a) + CH - 0.35;
    const to = b ? (b === 'r1' ? S.r1 - 0.3 : chapterStart(b) + 0.4) : S.cta - 0.1;
    badge(from, to, title, icon, tint, accent);
  }

  // =============== RANGKUMAN & CTA ===============
  const rBg = S.r1 - 0.3;
  const rEnd = endOf('r3') + 0.3;
  s.at(rBg).ev('kinbg', {}, endOf('cta') + 1.3 - rBg);
  s.sfx('whoosh', 0.4);
  s.at(S.r1).ev(
    'roadmap',
    {
      ...ROAD,
      items: [
        {label: 'Data Formatting', icon: 'table', at: sec(t('r1', 'formatting', 0, -0.25)), tint: tints[0]},
        {label: 'Data Validation', icon: 'shield', at: sec(t('r2', 'validation', 0, -0.25)), tint: tints[1]},
        {label: 'XLOOKUP', icon: 'search', at: sec(t('r2', 'xlookup', 0, -0.2)), tint: tints[2]},
      ],
    },
    endOf('r2') + 0.3 - S.r1,
  );
  card(t('r1', 'satu', 1, -0.1), endOf('r1') + 0.1, '1 baris = 1 penjualan', '#fff3c4', 'bawah', 46);
  card(t('r2', 'dropdown', 0, -0.1), t('r2', 'tiga', 0, -0.2), 'Dropdown · angka · checkbox', '#fff3c4', 'bawah', 46);
  card(t('r2', 'satu', 0, -0.1), endOf('r2') + 0.1, 'Tunjuk kolomnya langsung', '#fff3c4', 'bawah', 46);
  s.at(S.r3 + 0.1).cap('=XLOOKUP(C2;Menu[Kode];Menu[Harga])', rEnd - S.r3 - 0.1, {style: 'code', label: 'Sheets & Excel 365', tint: MINT, top: 260, size: 46});
  s.at(t('r3', 'index', 0, -0.2)).cap('=INDEX(Menu[Harga];MATCH(C2;Menu[Kode];0))', rEnd - t('r3', 'index', 0, -0.2), {style: 'code', label: 'Excel lama', tint: PEACH, top: 500, size: 46});
  card(t('r3', 'idenya', 0, -0.1), rEnd, 'Idenya sama', LAV, 'bawah', 46);
  s.at(S.cta + 0.1).cap('Subscribe', endOf('cta') + 1.2 - S.cta, {style: 'hero', tone: 'light', sub: 'Next: dari data ke laporan', size: 130, top: 330});
  s.at(t('cta', 'subscribe', 0, 0)).sfx('chime', 0.4);

  // subtitle per kata (≤ 6 kata per baris, gaya YouTube)
  for (const k of KEYS) {
    for (const c of chunkWords(words(k), 6)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'antisalah',
    name: 'Bikin Sheet Input Penjualan yang Anti-Salah',
    clock: 'Min 18.05',
    locale: 'id',
    apps,
    windows,
    tail: 1.4,
    hideDock: true,
    formats: ['16x9'],
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/antisalah/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const antisalah = buildAntisalah();
