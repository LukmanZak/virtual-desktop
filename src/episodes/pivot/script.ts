// Episode L1-4 "Ringkas 5.000 baris" (naskah/l1-4-pivot.md). Seri Fondasi Kerja, portrait saja.
// SUARA DAN WAJAH = REKAMAN USER (naskah/klip/video-l1-4.mp4), bukan TTS:
//   scripts/rekaman.mjs rapikan -> transcribe.mjs -> cuts.mjs -> rekaman.mjs potong -> vo/<adegan>.wav + vo.json + words.json
//   scripts/face-track.py -> public/video/pivot/face-<adegan>.mp4 (potongan sama dengan audionya, jadi bibir sinkron)
// Waktu adegan dari vo.json; kejadian visual disinkronkan ke kata NYATA (words.json, cap waktu kata Gemini Transcribe).
// Wajah lingkaran: hook + tanya (besar, bawah), rehook (kecil, sebentar), CTA (besar, di latar krem). Di tengah: spreadsheet penuh.
// Benang merah: 5.025 baris -> pivot per hari (335 baris) -> per bulan (11 baris) -> Jakarta · Feb paling sepi.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {FACE_P, TITLE_TOP, ZONE_FACE, ZONE_P, type TitlePos} from '../../core/layout';
import {chunkWords, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import {cellRectL, tabCfg, type SheetCfg, type SheetTab} from '../../apps/sheets/layout';
import {CHROME_H} from '../../apps/chrome/layout';
import vo from './vo.json';
import wordsJson from './words.json';
import {DATA, HEAD, LAST_ROW, PIVOT, REKAP, SUMIFS_DRAFT, TABLE, TABLE_RANGE, answerRef, dataCells, pivotCells, pivotGrandRow, rekapCells, type PvStage} from './data';

const A = 'sheets';
const LAVENDER = '#e4ddfb';
const BUTTER = '#fff4c2';
const PEACH = '#ffe3d4';
const PV_HEAD = '#ece7fd';

// ---------- Google Sheets ----------
const dataTab: SheetTab = {
  name: DATA,
  base: dataCells(),
  styles: [
    {range: `E2:E${LAST_ROW}`, style: {fmt: 'int'}},
    {range: `H2:H${LAST_ROW}`, style: {fmt: 'int'}},
  ],
  cols: [92, 96, 60, 106, 70, 64, 60, 96],
  defColW: 80,
};
const rekapTab: SheetTab = {
  name: REKAP,
  base: rekapCells(),
  styles: [
    {range: 'A1:D1', style: {bold: true, bg: LAVENDER}},
    {range: 'A2:A12', style: {bold: true}},
  ],
  cols: [100, 100, 100, 110],
  defColW: 80,
};
const STAGES: PvStage[] = ['baris', 'kolom', 'nilai', 'bulan', 'filter'];
const pivotTab: SheetTab = {
  name: PIVOT,
  late: true,
  base: {},
  pastes: Object.fromEntries(STAGES.map((s) => [s, pivotCells(s)])),
  styles: [{range: 'B3:E400', style: {fmt: 'jt1'}}],
  cols: [140, 90, 90, 98, 98],
  defColW: 80,
};

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Penjualan Kopi Senja 2026',
  tabs: [DATA, REKAP, PIVOT],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [dataTab, rekapTab, pivotTab],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  menuItems: {
    Insert: ['Cells', 'Rows', 'Columns', 'Sheet', 'Table', 'Chart', 'Pivot table', 'Image', 'Drawing', 'Function', 'Link', 'Checkbox', 'Dropdown'].map((label) => ({label, sub: ['Cells', 'Rows', 'Columns', 'Image', 'Function'].includes(label)})),
  },
  extItems: [],
};

const apps: AppDef[] = [{id: A, type: 'sheets', cfg: sheetCfg}];
const windows: WindowDef[] = [
  {
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: {x: 60, y: 44, w: 1800, h: 1024},
    tabs: [{app: A, title: 'Penjualan Kopi Senja 2026 - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KoPiSeNjA…/edit', icon: 'sheets.svg'}],
  },
];

// ---------- waktu adegan dari rekaman ----------
const KEYS = ['hook', 'tanya', 'buat', 'susun', 'rehook', 'kelompok', 'filter', 'jawaban', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const WORDS = wordsJson as unknown as Record<Key, SubWord[]>;
/** detik tambahan setelah suara (visual lebih panjang dari ucapan); adegan berwajah tanpa PAD supaya wajah tidak membeku */
const PAD: Partial<Record<Key, number>> = {buat: 0.8, susun: 0.6, kelompok: 0.6, filter: 0.6, jawaban: 0.8};
/** jeda setelah adegan; hook -> tanya bersambung (ucapan aslinya juga bersambung, wajah tidak terputus) */
const GAP: Partial<Record<Key, number>> = {hook: 0};
const LEAD = 0.4;
export const S = {} as Record<Key, number>;
let cursor = LEAD;
for (const k of KEYS) {
  S[k] = cursor;
  cursor += dur(k) + (PAD[k] ?? 0) + (GAP[k] ?? 0.35);
}
const endOf = (k: Key) => S[k] + dur(k) + (PAD[k] ?? 0);
const END = endOf('cta');
/** CTA (latar krem, wajah, judul) bertahan melewati frame terakhir: animasi keluarnya tidak pernah tampil */
const HOLD = 1.5;

const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/** Detik absolut saat kata ke-`nth` diucapkan (cap waktu kata nyata); melempar galat bila kata tidak ada. */
const t = (k: Key, kata: string, nth = 0, plus = 0): number => {
  const hit = WORDS[k].filter((w) => clean(w.w) === clean(kata))[nth];
  if (!hit) throw new Error(`kata "${kata}" (ke-${nth}) tidak ada di adegan ${k}`);
  return S[k] + hit.t0 + plus;
};

type Zone = {y: number; h: number};
/** rect dunia (tanpa gulir) rentang sel di jendela Chrome episode ini; dipakai untuk kamera diam selama gulir */
const rt0Rect = (target: string) => {
  const ref = target.split(':').slice(1).join(':');
  const r = cellRectL(tabCfg(sheetCfg, PIVOT), ref);
  const win = windows[0].rect;
  return {x: win.x + r.x, y: win.y + CHROME_H + r.y, w: r.w, h: r.h};
};
// Batas kamera portrait: zoom >= 1,9 dan pandangan dijepit di dalam jendela (bilah menu macOS tidak terlihat), jadi baris 1
// sheet paling tinggi berada di y ≈ 276 × zoom layar (525 pada zoom 1,9). Akibatnya:
//  - wajah besar (data 390..830): maksimal ±6 baris dari baris 1;
//  - zona bawah (120..1130): maksimal 12 baris dari baris 1, zoom tepat 1,9 (TOP_B);
//  - zona atas (560..1460): baris 1 baru turun di bawah judul bila zoom >= 2,05 (TOP_A).
const TOP_B = {zmaxP: 1.9};
const TOP_A = {zminP: 2.05, zmaxP: 2.1};
const Z: Record<TitlePos | 'wajah' | 'wajahKecil', Zone> = {...ZONE_P, wajah: ZONE_FACE.besar, wajahKecil: ZONE_FACE.kecil};

export const buildPivot = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);
  /** Judul Label pastel (satu baris saat wajah besar tampil, supaya data tetap punya ruang). */
  const title = (from: number, to: number, lines: string[], hi: string[], tint: number, pos: TitlePos, size?: number) =>
    s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: TITLE_TOP[pos], pos, ...(size ? {size} : {})}, to - from);
  const cam = (at: number, target: string, d: number, zone: keyof typeof Z, opts: Record<string, any> = {}) => s.at(at).cam(target, d, {zmaxP: 2.4, zminP: 1.9, ...opts, safeP: Z[zone]});
  const lottie = (from: number, to: number, name: string, p: Record<string, any>) => s.at(from).ev('lottie', {name, ...p}, to - from);
  const face = (from: number, to: number, keys: Key[], pos: {x: number; y: number; size: number}, tint = 'lavender') =>
    s.at(from).ev('face', {clips: keys.map((k) => ({src: `video/pivot/face-${k}.mp4`, at: sec(S[k]), d: sec(dur(k))})), ...pos, tint}, to - from);
  /** tahap tabel pivot: hapus isi lama, tempel isi baru baris demi baris, gaya kepala dan Grand Total */
  let gtPrev = 0;
  const stage = (at: number, st: PvStage, d = 0.45) => {
    s.at(at);
    ev('sheet.clear', {tab: PIVOT, range: 'A1:E400'});
    ev('sheet.paste', {tab: PIVOT, set: st}, d);
    const gt = pivotGrandRow(st);
    if (gtPrev && gtPrev !== gt) ev('sheet.format', {tab: PIVOT, range: `A${gtPrev}:E${gtPrev}`, style: {bold: false, bg: ''}});
    ev('sheet.format', {tab: PIVOT, range: st === 'baris' ? 'A2:E2' : 'A1:E2', style: st === 'baris' ? {bold: false, bg: ''} : {bold: true, bg: PV_HEAD}});
    ev('sheet.format', {tab: PIVOT, range: 'A1:E1', style: {bold: true, bg: PV_HEAD}});
    ev('sheet.format', {tab: PIVOT, range: `A${gt}:E${gt}`, style: {bold: true, bg: BUTTER}});
    gtPrev = gt;
    return at + d;
  };
  /** tombol Add di panel pivot: pilih field, kartu muncul (≈1,05 dtk) */
  const pvAdd = (at: number, sect: string, field: string, sub: string) => {
    // kamera: tombol Add + seluruh popup (pilihan pertama dan terakhir; popup di separuh bawah panel terbuka ke atas).
    // Zoom 2,3 (bukan 1,9) supaya kamera bisa bergeser vertikal di panel setinggi jendela; judul selalu di atas.
    cam(at - 0.3, `${A}:pvadd:${sect}+${A}:pvopt:${sect}:${HEAD[0]}+${A}:pvopt:${sect}:${HEAD[HEAD.length - 1]}`, 0.35, 'atas', {zminP: 2.3, zmaxP: 2.3});
    s.at(at).cur(`${A}:pvadd:${sect}`, 0.32).click(0.04);
    s.at(at + 0.38);
    ev('sheet.pvadd', {sec: sect, field, sub, options: HEAD, hoverAt: sec(0.5)}, 0.7);
    s.at(at + 0.42).cur(`${A}:pvopt:${sect}:${field}`, 0.42);
    s.at(at + 1.04).click(0.04);
    return at + 1.08;
  };

  // ===== HOOK: 5.025 baris, rapat 10 menit lagi =====
  s.at(0).open('chrome', 0.01);
  s.at(0).curSet('rect:1500,980,1,1');
  ev('sheet.table', {range: TABLE_RANGE, name: TABLE});
  ev('sheet.validate', {range: `G2:G${LAST_ROW}`, kind: 'checkbox', instant: true});
  cam(0, `${A}:A1:D6`, 0.01, 'wajah');
  face(S.hook, S.buat + 0.3, ['hook', 'tanya'], FACE_P.besar);
  title(S.hook + 0.1, t('hook', 'tapi', 0, -0.1), ['5.025 baris'], ['baris'], 0, 'atas');
  // Ctrl+↓: lompat ke baris terakhir, nomor baris 5.026 ikut tersorot
  const jumpAt = t('hook', '5.000', 0, -0.1);
  s.at(jumpAt);
  ev('sheet.scroll', {top: (LAST_ROW - 6) * 25}, 0.8);
  cam(jumpAt, `${A}:A${LAST_ROW - 5}:D${LAST_ROW}`, 0.8, 'wajah');
  s.at(jumpAt + 0.85);
  ev('sheet.select', {a: `A${LAST_ROW}`, b: `H${LAST_ROW}`});
  lottie(t('hook', 'baris', 0, 0.1), t('hook', 'per', 1), 'panah-lengkung', {target: `${A}:A${LAST_ROW}`, side: 'atas', size: 150, dx: -40, gap: -6});
  title(t('hook', 'direkapin', 0, -0.1), t('hook', 'padahal', 0, -0.1), ['Per bulan · cabang'], ['bulan', 'cabang'], 2, 'atas', 84);
  title(t('hook', 'rapatnya', 0, -0.1), S.tanya + 0.2, ['10 menit lagi!'], ['menit'], 4, 'atas');
  lottie(t('hook', '10', 0, -0.25), t('tanya', 'cuma'), 'jam', {x: 880, y: 960, size: 230});

  // ===== TANYA: bulan apa, cabang mana? biasanya 33 rumus SUMIFS =====
  cam(S.tanya + 0.1, `${A}:A1:D6`, 0.5, 'wajah');
  s.at(S.tanya + 0.3);
  ev('sheet.tab', {name: REKAP});
  title(S.tanya + 0.25, t('tanya', 'nah', 0, -0.1), ['Paling sepi?'], ['sepi'], 1, 'atas');
  // mulai menulis SUMIFS ... lalu ditinggal (Esc): rumus tidak pernah dimasukkan, jadi tidak ada hasil yang dievaluasi
  const typeAt = t('tanya', 'pakai', 0, -0.35);
  s.at(typeAt).cur(`${A}:B2`, 0.3).click(0.04);
  ev('sheet.select', {a: 'B2'});
  const typeEnd = t('tanya', '33', 0, -0.35);
  s.at(typeAt + 0.35);
  ev('sheet.type', {ref: 'B2', text: SUMIFS_DRAFT, enter: false, cancel: true, typeD: sec(typeEnd - typeAt - 0.4)}, typeEnd - typeAt - 0.35);
  title(t('tanya', 'nah', 0), t('tanya', '11', 0, -0.1), ['Pakai SUMIFS?'], ['sumifs'], 3, 'atas');
  // 33 sel = 11 bulan × 3 cabang, menyala baris demi baris
  const lightAt = t('tanya', '33', 0, -0.25);
  for (let r = 2; r <= 12; r++) {
    s.at(lightAt + (r - 2) * 0.09);
    ev('sheet.format', {range: `B${r}:D${r}`, style: {bg: PEACH}});
  }
  title(t('tanya', '11', 0), t('tanya', 'keburu', 0, -0.1), ['33 rumus?!'], ['rumus'], 0, 'atas');
  title(t('tanya', 'keburu', 0), S.buat + 0.15, ['Keburu bubar'], ['bubar'], 2, 'atas');

  // ===== BUAT: Insert > Pivot table, tab baru + panel =====
  s.at(S.buat);
  ev('sheet.tab', {name: DATA});
  ev('sheet.scroll', {top: 0}, 1);
  ev('sheet.select', {a: 'A1'});
  cam(S.buat, `${A}:A1:D12`, 0.5, 'bawah', TOP_B);
  title(S.buat + 0.1, t('buat', 'kalian', 0, -0.1), ['Ngga pake', 'rumus'], ['rumus'], 1, 'bawah');
  s.at(t('buat', 'klik', 0, -0.35)).cur(`${A}:B3`, 0.32).click(0.04);
  ev('sheet.select', {a: 'B3'});
  const menuAt = t('buat', 'insert', 0, -0.35);
  cam(menuAt - 0.25, `${A}:menu:Insert+${A}:item:Insert:Pivot table`, 0.45, 'bawah');
  s.at(menuAt).cur(`${A}:menu:Insert`, 0.3).click(0.04);
  const itemAt = t('buat', 'pivot', 0, -0.3);
  const menuEnd = t('buat', 'table', 0, 0.2);
  s.at(menuAt + 0.34);
  ev('sheet.menu', {name: 'Insert', item: 'Pivot table', hoverAt: sec(itemAt + 0.3 - (menuAt + 0.34))}, menuEnd - (menuAt + 0.34));
  s.at(itemAt).cur(`${A}:item:Insert:Pivot table`, 0.3);
  s.at(menuEnd - 0.05).click(0.04);
  title(t('buat', 'kalian'), t('buat', 'tab', 0, -0.1), ['Insert', '› Pivot table'], ['pivot'], 3, 'bawah');
  // dialog Create pivot table
  const dlgAt = menuEnd + 0.02;
  const dlgEnd = t('buat', 'tab', 0, 0.05);
  cam(dlgAt, `${A}:pvdialog`, 0.4, 'bawah');
  s.at(dlgAt);
  ev('sheet.pvdialog', {range: TABLE, hoverAt: sec(dlgEnd - dlgAt - 0.3)}, dlgEnd - dlgAt);
  s.at(dlgAt + 0.35).cur(`${A}:pvcreate`, 0.4);
  s.at(dlgEnd - 0.08).click(0.04);
  // tab baru + panel editor
  s.at(dlgEnd);
  ev('sheet.addtab', {name: PIVOT});
  ev('sheet.tab', {name: PIVOT});
  ev('sheet.select', {a: 'A1'});
  ev('sheet.pvpanel', {range: TABLE}, S.jawaban + 0.25 - dlgEnd);
  cam(dlgEnd + 0.05, `${A}:pvhead:370`, 0.55, 'bawah');
  title(t('buat', 'tab'), t('susun', 'taruh', 0, -0.95), ['Tab baru', '+ panel'], ['panel'], 0, 'bawah');

  // ===== SUSUN: Tanggal ke Rows, Cabang ke Columns, Omzet ke Values =====
  // judul atas baru muncul setelah kamera pindah dari kepala panel (zona bawah) ke tombol Add pertama
  title(t('susun', 'taruh', 0, -0.85), t('susun', 'dijumlahin', 0, -0.1), ['Baris · kolom', '· nilai'], ['nilai'], 2, 'atas');
  const r1 = pvAdd(t('susun', 'taruh', 0, -0.6), 'Rows', 'Tanggal', 'Order: Ascending · Sort by: Tanggal');
  stage(r1, 'baris');
  const c1 = pvAdd(t('susun', 'cabang', 0, -0.5), 'Columns', 'Cabang', 'Order: Ascending · Sort by: Cabang');
  stage(c1, 'kolom');
  const v1 = pvAdd(t('susun', 'omzet', 0, -0.5), 'Values', 'Omzet', 'Summarise by: SUM');
  stage(v1, 'nilai', 0.6);
  cam(t('susun', 'dijumlahin', 0, -0.2), `${A}:A1:E12`, 0.6, 'atas', TOP_A);
  title(t('susun', 'dijumlahin'), endOf('susun') + 0.2, ['Tanpa', 'satu rumus pun'], ['rumus'], 4, 'atas');

  // ===== REHOOK: kok 335 baris? (wajah kecil sebentar) =====
  face(S.rehook, t('rehook', 'nah', 0, 0.3), ['rehook'], FACE_P.kecil, 'peach');
  cam(S.rehook, `${A}:A1:E12`, 0.5, 'wajahKecil', TOP_B);
  title(S.rehook + 0.15, t('rehook', 'nah', 0, 0.1), ['335 baris?!'], ['baris'], 1, 'atas');
  const scrollAt = t('rehook', 'panjang', 0, -0.2);
  // selama tabel digulir, kamera diam pada kotak jendela yang sama (sasaran sel ikut bergulir, jadi tidak dipakai)
  const view = rt0Rect(`${A}:A1:E12`);
  cam(scrollAt - 0.05, `rect:${view.x},${view.y},${view.w},${view.h}`, 0.05, 'wajahKecil', TOP_B);
  s.at(scrollAt);
  ev('sheet.scroll', {top: (pivotGrandRow('nilai') - 22) * 25}, 1.7);
  s.at(t('rehook', 'nah', 0, 0.2));
  ev('sheet.scroll', {top: 0}, 0.7);
  title(t('rehook', 'nah', 0, 0.4), endOf('rehook') + 0.2, ['Lho, per hari?'], ['hari'], 3, 'atas');

  // ===== KELOMPOK: klik kanan > Create pivot date group > Year-Month =====
  const ctxItem = 'Create pivot date group';
  cam(S.kelompok, `${A}:A3:E3+${A}:ctxsub:A3:${ctxItem}:Year-Month`, 0.5, 'atas');
  title(S.kelompok + 0.1, t('kelompok', 'nah', 0, -0.15), ['Kelompokin', 'per bulan'], ['bulan'], 0, 'atas');
  s.at(S.kelompok + 0.2).cur(`${A}:A3`, 0.4);
  const ctxAt = t('kelompok', 'kanan', 0, -0.05);
  s.at(ctxAt).click(0.04);
  ev('sheet.select', {a: 'A3'});
  const subPick = t('kelompok', 'kelompokin', 0, 0.1);
  const ctxEnd = t('kelompok', 'bulan', 0, 0.3);
  s.at(ctxAt + 0.05);
  ev('sheet.ctx', {ref: 'A3', item: ctxItem, sub: 'Year-Month', hoverAt: sec(0.55), subAt: sec(0.75), subHoverAt: sec(subPick + 0.45 - (ctxAt + 0.05))}, ctxEnd - (ctxAt + 0.05));
  s.at(ctxAt + 0.15).cur(`${A}:ctx:A3:${ctxItem}`, 0.4);
  s.at(subPick).cur(`${A}:ctxsub:A3:${ctxItem}:Year-Month`, 0.45);
  s.at(ctxEnd - 0.08).click(0.04);
  stage(ctxEnd, 'bulan', 0.35);
  cam(ctxEnd + 0.1, `${A}:A1:E14`, 0.5, 'atas', TOP_A);
  title(t('kelompok', 'nah'), endOf('kelompok') + 0.2, ['335 → 11 baris'], ['11'], 2, 'atas');

  // ===== FILTER: bos nambah, yang ngga promo aja =====
  cam(S.filter, `${A}:pvsec:Values+${A}:pvsec:Filters`, 0.5, 'atas', {zmaxP: 2.2});
  title(S.filter + 0.1, t('filter', 'kalian', 0, -0.1), ['Yang ngga', 'promo aja'], ['promo'], 4, 'atas');
  const f1 = pvAdd(t('filter', 'promo', 0, -0.35), 'Filters', 'Promo', 'Status: Showing all items');
  // popover Filter by values: lepas centang TRUE (promo), sisakan FALSE
  const fpAt = Math.max(f1 + 0.15, t('filter', 'filter', 0, -0.3));
  s.at(fpAt - 0.4).cur(`${A}:pvcard:Filters:Promo`, 0.35).click(0.04);
  const unAt = t('filter', 'centang', 0, 0);
  const okAt = t('filter', 'kemudian', 0, 0.1);
  s.at(fpAt);
  ev('sheet.pvfilter', {sec: 'Filters', field: 'Promo', values: ['FALSE', 'TRUE'], off: ['TRUE'], uncheckAt: sec(unAt - fpAt), okAt: sec(okAt - fpAt)}, okAt + 0.15 - fpAt);
  cam(fpAt, `${A}:pvcard:Filters:Promo+${A}:pvfok:Filters:Promo`, 0.45, 'atas', {zminP: 2.2, zmaxP: 2.2});
  s.at(unAt - 0.4).cur(`${A}:pvfopt:Filters:Promo:TRUE`, 0.35);
  s.at(unAt).click(0.04);
  s.at(okAt - 0.4).cur(`${A}:pvfok:Filters:Promo`, 0.35);
  s.at(okAt).click(0.04);
  s.at(okAt + 0.15);
  ev('sheet.pvsub', {sec: 'Filters', field: 'Promo', sub: 'Status: Showing 1 item'});
  stage(okAt + 0.15, 'filter', 0.35);
  cam(t('filter', 'angkanya', 0, -0.2), `${A}:A1:E14`, 0.55, 'atas', TOP_A);
  title(t('filter', 'kalian'), t('filter', 'angkanya', 0, -0.25), ['Lepas', 'centang TRUE'], ['true'], 1, 'atas');
  title(t('filter', 'angkanya'), endOf('filter') + 0.2, ['Promo', 'disaring'], ['disaring'], 3, 'atas');

  // ===== JAWABAN: Jakarta · Feb paling sepi =====
  const ans = answerRef();
  cam(S.jawaban, `${A}:A1:E14`, 0.5, 'atas', TOP_A);
  s.at(t('jawaban', 'jakarta', 0, -0.4)).cur(`${A}:${ans}`, 0.35).click(0.04);
  ev('sheet.select', {a: ans});
  lottie(t('jawaban', 'jakarta', 0, -0.05), t('jawaban', 'jadi', 0, -0.1), 'lingkar', {target: `${A}:${ans}`, side: 'tengah', w: 190, h: 100, color: '#e8618c'});
  title(t('jawaban', 'jakarta'), t('jawaban', 'jadi', 0, -0.1), ['Jakarta · Feb', 'paling sepi'], ['sepi'], 4, 'atas');
  title(t('jawaban', 'jadi'), endOf('jawaban') + 0.2, ['Susun aja', 'ngga usah rumus'], ['susun'], 0, 'atas');
  lottie(t('jawaban', 'pivotnya', 0, -0.1), endOf('jawaban') + 0.2, 'berhasil', {target: `${A}:E14`, side: 'bawah', size: 120, gap: -4});

  // ===== CTA: wajah + next QUERY + follow =====
  s.at(S.cta - 0.1).ev('kinbg', {}, END + HOLD - (S.cta - 0.1));
  face(S.cta, END + HOLD, ['cta'], {x: 540, y: 890, size: 560}, 'mint');
  title(S.cta + 0.1, t('cta', 'follow', 0, -0.1), ['Next:', 'satu rumus'], ['rumus'], 2, 'atas');
  s.at(t('cta', 'nextnya', 0, -0.1)).ev('cap', {style: 'code', text: '=QUERY(', label: 'next episode', top: 1236, size: 58, tint: '#d6f2e6'}, END + HOLD - t('cta', 'nextnya', 0, -0.1));
  title(t('cta', 'follow'), END + HOLD, ['Follow', 'seri Fondasi Sheets'], ['follow'], 1, 'atas', 84);
  lottie(t('cta', 'follow', 0, -0.25), END + HOLD, 'lonceng', {x: 850, y: 660, size: 210, loop: true});

  // ===== subtitle per kata (cap waktu kata nyata dari transkrip) =====
  for (const k of KEYS) {
    for (const c of chunkWords(WORDS[k], 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'pivot',
    name: 'L1-4 Ringkas 5.000 baris (pivot table)',
    clock: 'Kam 09.50',
    locale: 'id',
    apps,
    windows,
    // tail negatif: video berakhir 0,4 dtk sebelum kejadian CTA selesai, jadi animasi keluar (latar, wajah, judul) terpotong
    tail: -0.4,
    hideDock: true,
    formats: ['9x16'],
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/pivot/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const pivot = buildPivot();
