// Episode L1-3 "Berhenti pakai VLOOKUP" (naskah/l1-3-xlookup.md). Seri Fondasi Kerja, portrait saja.
// Suara Achird per adegan (public/audio/xlookup/vo, durasi dan segmen di vo.json) menentukan waktu adegan.
// Benang merah: sel Omzet hari ini (F1) = X -> HPP -> X -> #N/A -> X -> X + cold brew (dihitung mesin rumus).
// Tata letak (core/layout.ts): judul Label pastel di ATAS atau di BAWAH mengikuti aksi, kamera memusatkan data yang
// ditunjuk di area kosong di antaranya; test/layout.test.ts memastikan kursor dan data tidak tertutup judul/subtitle.
// Lottie (LottieFiles) hanya di empat momen: cari, panah ke kolom ke-2, peringatan #N/A, berhasil.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, ZONE_P, type TitlePos} from '../../core/layout';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import {chunkWords, wordTimes} from '../../core/subtitles';
import vo from './vo.json';
import voice from './voice.json';
import {CB_JUMLAH, CB_ROW, COLD_BREW, HARIAN_RANGE, IN, LATTE_ROW, MENU, MENU_CB_ROW, MENU_RANGE, ROWS, STEPS, TOTAL, TOTAL_FORMULA, hargaF, inputCells, menuCells, namaF, omzetF, rowOf} from './data';

const A = 'sheets';
const FIRST = rowOf(0); // 3
const LAST_DATA = rowOf(ROWS.length - 1); // 17
const PINK = '#ffd3df';
const BUTTER = '#fff4c2';
const MINT = '#d6f2e6';
const PEACH = '#ffe3d4';
export {STEPS};

// ---------- Google Sheets ----------
const INT = {fmt: 'int' as const};
const inputTab: SheetTab = {
  name: IN,
  base: inputCells(),
  styles: [
    {range: 'C1:E1', style: {bg: BUTTER}},
    {range: 'D1', style: {bold: true, bg: BUTTER}},
    {range: TOTAL, style: {bold: true, size: 15, bg: BUTTER, align: 'right', fmt: 'int'}},
    {range: `D3:D${CB_ROW}`, style: INT},
    {range: `F3:F${CB_ROW}`, style: INT},
  ],
  cols: [90, 60, 116, 80, 60, 104, 40, 80],
  defColW: 80,
};
const menuTab: SheetTab = {
  name: MENU,
  base: menuCells(false),
  styles: [{range: `C3:D${MENU_CB_ROW}`, style: INT}],
  cols: [128, 70, 88, 88],
  defColW: 80,
};

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Penjualan Harian - Kopi Senja',
  tabs: [IN, MENU],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [inputTab, menuTab],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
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
    tabs: [{app: A, title: 'Penjualan Harian - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KoPiSeNjA…/edit', icon: 'sheets.svg'}],
  },
];

// ---------- waktu adegan dari suara ----------
const KEYS = ['hook', 'tanya', 'bongkar', 'xlookup', 'kiri', 'rehook', 'bawaan', 'jawaban', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {xlookup: 0.8, kiri: 0.6, rehook: 0.4, bawaan: 1.0, jawaban: 1.0};
const LEAD = 0.4;
const GAP = 0.35;
export const S = {} as Record<Key, number>;
let cursor = LEAD;
for (const k of KEYS) {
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

/** bilah rumus + sel total (rumus dan angkanya terbaca bersamaan) */
const RESULT = `${A}:formulatext+${A}:${TOTAL}`;
const TABLE = `${A}:A1:F${CB_ROW}`;

export const buildXlookup = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);
  /** Judul Label pastel di atas atau di bawah (lihat core/layout.ts). */
  const title = (from: number, to: number, lines: string[], hi: string[], tint: number, pos: TitlePos) =>
    s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: TITLE_TOP[pos], pos}, to - from);
  /** Kamera dengan zona data sesuai posisi judul (data di area kosong, bukan di bawah judul/subtitle). */
  const cam = (at: number, target: string, d: number, pos: TitlePos, opts: Record<string, any> = {}) => s.at(at).cam(target, d, {zmaxP: 2.4, zminP: 1.9, ...opts, safeP: ZONE_P[pos]});
  const lottie = (from: number, to: number, name: string, p: Record<string, any>) => s.at(from).ev('lottie', {name, ...p}, to - from);
  /** pindah tab lewat bilah tab bawah */
  // bilah tab ada di bawah jendela: kamera mundur ke tampilan penuh dulu supaya tab terlihat saat diklik.
  // Mengembalikan waktu klik; kamera berikutnya baru boleh mulai >= klik + 0,45 dtk.
  const goTab = (at: number, name: string) => {
    s.at(at).cam(`${A}:tab:${name}+${A}:A1`, 0.4, {zminP: 1.9, safeP: ZONE_P.bawah});
    s.at(at + 0.05).cur(`${A}:tab:${name}`, 0.42).click(0.05);
    ev('sheet.tab', {name});
    return at + 0.47;
  };
  /** ketik isi sel (klik dulu) */
  const typeCell = (at: number, ref: string, text: string, d: number, typeD?: number) => {
    s.at(at).cur(`${A}:${ref}`, 0.25).click(0.04);
    ev('sheet.select', {a: ref});
    s.at(at + 0.3);
    ev('sheet.type', {ref, text, enter: false, ...(typeD ? {typeD: sec(typeD)} : {})}, d);
    return at + 0.3 + d;
  };
  /** seret gagang isi dari `from` ke bawah sampai baris `toRow` */
  const fill = (at: number, from: string, toRow: number, d = 0.55) => {
    const col = from.replace(/\d+/g, '');
    const to = `${col}${toRow}`;
    s.at(at).cur(`${A}:handle:${from}`, 0.28).click(0.04);
    s.par(
      (b) => b.cur(`${A}:handle:${to}`, d),
      (b) => b.ev('sheet.fill', {app: A, from, to}, d),
    );
    return at + 0.32 + d;
  };

  // ===== HOOK: tanpa error, tapi omzet anjlok =====
  s.at(0).open('chrome', 0.01);
  s.at(0).curSet('rect:1500,960,1,1');
  cam(0, RESULT, 0.01, 'bawah');
  ev('sheet.table', {range: HARIAN_RANGE, name: 'Harian'});
  ev('sheet.table', {tab: MENU, range: MENU_RANGE.awal, name: 'Menu'});
  ev('sheet.select', {a: TOTAL});
  title(S.hook + 0.15, endOf('hook') + 0.15, ['Ngga ada error', 'tapi salah'], ['salah'], 0, 'bawah');
  // "tadi pagi" kolom HPP disisipkan di Menu (di luar layar): rentang VLOOKUP melebar B:C -> B:D, indeks tetap 2
  const dropAt = t('hook', 'anjlok', 0, -0.1);
  s.at(dropAt);
  const menuHpp = menuCells(true);
  for (const [ref, text] of Object.entries(menuHpp)) ev('sheet.set', {tab: MENU, ref, text});
  ev('sheet.table', {tab: MENU, range: MENU_RANGE.hpp, name: 'Menu', silent: true});
  ROWS.forEach((_r, i) => ev('sheet.set', {ref: `D${rowOf(i)}`, text: hargaF(rowOf(i), 'vlookupHpp')}));
  ev('sheet.set', {ref: TOTAL, text: TOTAL_FORMULA, flash: true});
  ev('sheet.format', {range: TOTAL, style: {bg: PINK}});

  // ===== TANYA: penjualan normal, omzet anjlok =====
  cam(S.tanya + 0.1, `${A}:E${FIRST}:E${LAST_DATA}`, 0.8, 'atas', {zmaxP: 2.3});
  title(S.tanya + 0.3, t('tanya', 'duitnya', 0, -0.15), ['Penjualan normal', 'omzet anjlok'], ['anjlok'], 1, 'atas');
  const walkAt = S.tanya + 0.9;
  const walkEnd = t('tanya', 'hari', 0, 0);
  const walkRows = [FIRST, FIRST + 3, FIRST + 6, FIRST + 9, FIRST + 12, LAST_DATA];
  walkRows.forEach((row, i) => {
    const at = walkAt + (i * (walkEnd - walkAt)) / walkRows.length;
    s.at(at).cur(`${A}:E${row}`, 0.3);
    ev('sheet.select', {a: `E${row}`});
  });
  cam(t('tanya', 'duitnya', 0, -0.2), RESULT, 0.6, 'bawah');
  s.at(t('tanya', 'duitnya', 0, -0.1)).cur(`${A}:${TOTAL}`, 0.4);
  ev('sheet.select', {a: TOTAL});
  title(t('tanya', 'duitnya'), endOf('tanya') + 0.2, ['Duitnya', 'ke mana?'], ['mana'], 3, 'bawah');

  // ===== BONGKAR: VLOOKUP ambil kolom nomor 2, yang sekarang HPP =====
  cam(S.bongkar, `${A}:A2:F8`, 0.6, 'bawah', {zmaxP: 2.6});
  s.at(S.bongkar + 0.25).cur(`${A}:D2`, 0.4).click(0.05);
  ev('sheet.select', {a: 'D2', b: `D${LAST_DATA}`});
  lottie(S.bongkar + 0.3, t('bongkar', 'latte', 0, 0.2), 'cari', {target: `${A}:D2`, side: 'atas', size: 230, gap: -50});
  s.at(t('bongkar', 'latte', 0, -0.2)).cur(`${A}:D${LATTE_ROW}`, 0.3).click(0.05);
  ev('sheet.select', {a: `D${LATTE_ROW}`});
  ev('sheet.format', {range: `D${LATTE_ROW}`, style: {bg: PINK}});
  title(t('bongkar', 'latte', 0, 0.05), t('bongkar', 'masalahnya', 0, -0.1), ['Latte', 'Rp11.000?'], ['rp11000'], 2, 'bawah');
  // rumusnya: bilah rumus + sel harga
  cam(t('bongkar', 'rumusnya', 0, -0.1), `${A}:formulatext+${A}:D${LATTE_ROW}`, 0.5, 'bawah', {zmaxP: 2.6});
  // tab Menu: kolom HPP baru, "ke-2" di atas kolom yang sekarang ditunjuk
  const menuAt = goTab(t('bongkar', 'masalahnya', 0, -0.45), MENU);
  cam(menuAt + 0.45, `${A}:A1:D${MENU_CB_ROW}`, 0.6, 'bawah', {zmaxP: 2.8});
  s.at(menuAt + 0.1);
  ev('sheet.set', {tab: MENU, ref: 'B1', text: 'ke-1'});
  ev('sheet.set', {tab: MENU, ref: 'C1', text: 'ke-2'});
  ev('sheet.format', {range: 'B1:C1', style: {italic: true, color: '#7a5fd3', align: 'center', bold: true}});
  s.at(t('bongkar', 'hpp', 0, -0.15));
  ev('sheet.format', {range: `C2:C${MENU_CB_ROW - 1}`, style: {bg: PEACH}});
  s.at(t('bongkar', 'hpp', 0, -0.1)).cur(`${A}:C2`, 0.35);
  title(t('bongkar', 'masalahnya'), endOf('bongkar') + 0.2, ['Kolom ke-2', 'sekarang HPP'], ['hpp'], 4, 'bawah');
  lottie(t('bongkar', 'kolom', 2, -0.1), endOf('bongkar') + 0.2, 'panah', {target: `${A}:C1`, side: 'atas', size: 120, loop: true, gap: -4});

  // ===== XLOOKUP: tunjuk kolomnya langsung =====
  const inAt = goTab(S.xlookup - 0.3, IN);
  cam(inAt + 0.45, `${A}:formulatext+${A}:D${LATTE_ROW}`, 0.5, 'bawah', {zmaxP: 2.6});
  s.at(S.xlookup + 0.35);
  ev('sheet.format', {range: `D${LATTE_ROW}`, style: {bg: ''}});
  const xTypeAt = t('xlookup', 'pakai', 0, -0.35);
  const xDone = typeCell(xTypeAt, `D${LATTE_ROW}`, hargaF(LATTE_ROW, 'xlookup'), t('xlookup', 'mau', 0, -0.3) - (xTypeAt + 0.3), 2.6);
  title(S.xlookup + 0.2, xDone + 0.1, ['Bukan nomor', 'tapi nama kolom'], ['nama'], 1, 'bawah');
  title(xDone + 0.2, endOf('xlookup') + 0.2, ['Tetap harga'], ['harga'], 3, 'atas');
  cam(xDone, TABLE, 0.6, 'atas');
  const xFillEnd = fill(xDone + 0.2, `D${LATTE_ROW}`, LAST_DATA, 0.7);
  s.at(xFillEnd + 0.05);
  ev('sheet.set', {ref: TOTAL, text: TOTAL_FORMULA, flash: true});
  ev('sheet.format', {range: TOTAL, style: {bg: MINT}});
  s.at(xFillEnd + 0.3).cur(`${A}:${TOTAL}`, 0.4);
  ev('sheet.select', {a: TOTAL});

  // ===== KIRI: nama di kiri kode, XLOOKUP tetap ketemu =====
  cam(S.kiri, `${A}:formulatext+${A}:C${LATTE_ROW}`, 0.5, 'bawah', {zmaxP: 2.6});
  const kTypeAt = S.kiri + 0.4;
  const kDone = typeCell(kTypeAt, `C${LATTE_ROW}`, namaF(LATTE_ROW, false), t('kiri', 'xlookup', 0, -0.2) - (kTypeAt + 0.3), 1.7);
  title(S.kiri + 0.2, t('kiri', 'xlookup', 0, -0.1), ['Nama di kiri?'], ['kiri'], 2, 'bawah');
  cam(kDone, `${A}:A${FIRST}:D${LAST_DATA}`, 0.6, 'atas', {zmaxP: 2.4});
  const kFillEnd = fill(kDone + 0.15, `C${LATTE_ROW}`, LAST_DATA, 0.6);
  title(t('kiri', 'xlookup'), endOf('kiri') + 0.2, ['Tetap', 'ketemu'], ['ketemu'], 3, 'atas');
  s.at(kFillEnd + 0.1).cur(`${A}:C${FIRST + 4}`, 0.4);

  // ===== REHOOK: kode baru, total error =====
  cam(S.rehook, `${A}:A${CB_ROW - 6}:F${CB_ROW}`, 0.6, 'atas', {zmaxP: 2.4});

  const rTypeAt = t('rehook', 'bandung', 0, -0.2);
  let at = typeCell(rTypeAt, `A${CB_ROW}`, 'Bandung', 0.5);
  at = typeCell(at + 0.05, `B${CB_ROW}`, COLD_BREW.kode, 0.45);
  at = typeCell(at + 0.05, `E${CB_ROW}`, String(CB_JUMLAH), 0.25);
  // tabel mengisi rumus kolom ke baris baru (rumus XLOOKUP tanpa nilai bawaan -> #N/A)
  s.at(at + 0.05);
  ev('sheet.set', {ref: `C${CB_ROW}`, text: namaF(CB_ROW, false), flash: true});
  ev('sheet.set', {ref: `D${CB_ROW}`, text: hargaF(CB_ROW, 'xlookup'), flash: true});
  ev('sheet.set', {ref: `F${CB_ROW}`, text: omzetF(CB_ROW), flash: true});
  const errAt = Math.max(at + 0.4, t('rehook', 'error', 0, -0.35));
  cam(errAt, RESULT, 0.5, 'bawah');
  s.at(errAt + 0.05).cur(`${A}:${TOTAL}`, 0.4);
  s.at(errAt + 0.1);
  ev('sheet.set', {ref: TOTAL, text: TOTAL_FORMULA, flash: true});
  ev('sheet.format', {range: TOTAL, style: {bg: PINK}});
  ev('sheet.select', {a: TOTAL});
  title(S.rehook + 0.2, errAt + 0.1, ['Satu kode baru'], ['baru'], 0, 'atas');
  title(errAt + 0.55, endOf('rehook') + 0.2, ['Total ikut', 'rusak'], ['rusak'], 4, 'bawah');
  lottie(errAt + 0.35, endOf('rehook') + 0.3, 'peringatan', {target: `${A}:${TOTAL}`, side: 'kanan', size: 130, gap: -18});

  // ===== BAWAAN: kalau ngga ketemu, kasih jawaban =====
  cam(S.bawaan, `${A}:A${CB_ROW - 6}:F${CB_ROW}`, 0.6, 'atas', {zmaxP: 2.4});
  s.at(S.bawaan + 0.3).cur(`${A}:C${CB_ROW}`, 0.4);
  ev('sheet.select', {a: `C${CB_ROW}`});
  ev('sheet.tip', {ref: `C${CB_ROW}`, title: 'Error', text: `Did not find value '${COLD_BREW.kode}' in XLOOKUP evaluation.`}, t('bawaan', 'tambahin', 0, -0.4) - (S.bawaan + 0.7));
  title(S.bawaan + 0.2, t('bawaan', 'tambahin', 0, -0.15), ['Satu #N/A', 'semua ikut error'], ['error'], 1, 'atas');
  // isian ke-4: nilai bila tidak ketemu (Nama, lalu Harga)
  cam(t('bawaan', 'tambahin', 0, -0.2), `${A}:formulatext+${A}:C${LATTE_ROW}:D${LATTE_ROW}`, 0.5, 'bawah', {zmaxP: 2.6});
  const bTypeAt = t('bawaan', 'tambahin', 0, 0.1);
  const bEndNama = typeCell(bTypeAt, `C${LATTE_ROW}`, namaF(LATTE_ROW, true), 2.0, 1.7);
  const bFillNama = fill(bEndNama + 0.05, `C${LATTE_ROW}`, CB_ROW, 0.45);
  cam(bFillNama, `${A}:formulatext+${A}:C${LATTE_ROW}:D${LATTE_ROW}`, 0.4, 'bawah', {zmaxP: 2.6});
  const bEndHarga = typeCell(bFillNama + 0.1, `D${LATTE_ROW}`, hargaF(LATTE_ROW, 'bawaan'), 1.5, 1.2);
  const bFillHarga = fill(bEndHarga + 0.05, `D${LATTE_ROW}`, CB_ROW, 0.45);
  title(t('bawaan', 'tambahin'), bFillHarga + 0.1, ['Kalau ngga ketemu', 'kasih jawaban'], ['jawaban'], 3, 'bawah');
  s.at(bFillHarga + 0.05);
  ev('sheet.set', {ref: TOTAL, text: TOTAL_FORMULA, flash: true});
  ev('sheet.format', {range: TOTAL, style: {bg: MINT}});
  cam(bFillHarga + 0.1, TABLE, 0.6, 'atas');

  // ===== JAWABAN: tambah menu, baris terisi sendiri =====
  title(S.jawaban + 0.15, t('jawaban', 'tambahin', 0, -0.15), ['Total balik!'], ['balik'], 2, 'atas');
  s.at(S.jawaban + 0.2).cur(`${A}:C${CB_ROW}`, 0.4);
  ev('sheet.select', {a: `C${CB_ROW}`});
  const menu2At = goTab(t('jawaban', 'tambahin', 0, -0.75), MENU);
  s.at(menu2At + 0.05);
  ev('sheet.set', {tab: MENU, ref: 'B1', text: ''});
  ev('sheet.set', {tab: MENU, ref: 'C1', text: ''});
  ev('sheet.format', {range: `C2:C${MENU_CB_ROW - 1}`, style: {bg: ''}});
  cam(menu2At + 0.45, `${A}:A1:D${MENU_CB_ROW}`, 0.5, 'bawah', {zmaxP: 2.8});
  const mAt = menu2At + 0.55;
  const menuCB = menuCells(true, true);
  let m = typeCell(mAt, `A${MENU_CB_ROW}`, COLD_BREW.nama, 0.4);
  s.at(m + 0.03);
  for (const c of ['B', 'C', 'D']) ev('sheet.set', {tab: MENU, ref: `${c}${MENU_CB_ROW}`, text: menuCB[`${c}${MENU_CB_ROW}`], flash: true});
  ev('sheet.select', {a: `A${MENU_CB_ROW}`, b: `D${MENU_CB_ROW}`});
  m += 0.3;
  const in2At = goTab(m + 0.1, IN);
  cam(in2At + 0.45, `${A}:A${CB_ROW - 6}:F${CB_ROW}`, 0.5, 'atas', {zmaxP: 2.4});
  s.at(in2At + 0.5);
  for (const c of ['C', 'D', 'F']) ev('sheet.set', {ref: `${c}${CB_ROW}`, text: c === 'C' ? namaF(CB_ROW, true) : c === 'D' ? hargaF(CB_ROW, 'bawaan') : omzetF(CB_ROW), flash: true});
  ev('sheet.select', {a: `C${CB_ROW}`, b: `D${CB_ROW}`});
  const lessonAt = Math.max(t('jawaban', 'jadi', 0, -0.1), in2At + 2.1);
  title(menu2At + 0.5, in2At - 0.3, ['Menu bertambah'], ['bertambah'], 4, 'bawah');
  title(in2At + 0.5, lessonAt, ['Baris ikut', 'terisi sendiri'], ['sendiri'], 1, 'atas');
  lottie(in2At + 0.55, lessonAt + 0.2, 'berhasil', {target: `${A}:D${CB_ROW}`, side: 'bawah', size: 150, gap: -6});
  // pelajaran: rumus XLOOKUP di bilah rumus (menunjuk Menu[Harga], bukan nomor kolom) + omzet akhir
  cam(lessonAt, `${A}:formulatext+${A}:A1:F8`, 0.7, 'bawah', {zmaxP: 2.4});
  s.at(lessonAt + 0.1).cur(`${A}:D${LATTE_ROW}`, 0.4);
  ev('sheet.select', {a: `D${LATTE_ROW}`});
  title(lessonAt + 0.1, endOf('jawaban') + 0.2, ['Tunjuk kolomnya', 'bukan nomornya'], ['kolomnya'], 0, 'bawah');

  // ===== CTA: next rekap kilat (L1-4 Pivot) =====
  cam(S.cta, `${A}:A${FIRST}:F${CB_ROW}`, 0.6, 'atas', {zmaxP: 2.2});
  s.at(S.cta + 0.2).cur(`${A}:A2`, 0.35).click(0.05);
  ev('sheet.select', {a: 'A2'});
  s.cur(`${A}:F${CB_ROW}@br`, 0.6);
  ev('sheet.select', {a: 'A2', b: `F${CB_ROW}`});
  title(S.cta + 0.2, t('cta', 'follow', 0, -0.1), ['Ribuan baris', '10 detik?'], ['detik'], 2, 'atas');
  title(t('cta', 'follow', 0, -0.05), END + 1.0, ['Follow', 'next: rekap kilat'], ['follow'], 1, 'atas');

  // ===== subtitle per kata dari naskah + segmen ucapan nyata =====
  for (const k of KEYS) {
    for (const c of chunkWords(words(k), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'xlookup',
    name: 'L1-3 Berhenti pakai VLOOKUP',
    clock: 'Sen 09.12',
    locale: 'id',
    apps,
    windows,
    tail: 1.0,
    hideDock: true,
    formats: ['9x16'],
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/xlookup/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const xlookup = buildXlookup();
