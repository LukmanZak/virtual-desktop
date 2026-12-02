// Episode D2P2 "Stok kok minus?" (Part 2) (naskah/d2p2-stok-minus.md). Jalur D Gudang, portrait saja, maks 1:30, tanpa meme.
// Lanjutan Part 1 (keadaan awal = akhir Part 1: baris Bandung sudah tercatat, PK-001 = 162, PK-181 = -64).
// Dibuka di tab Stok baris PK-181 (-64, rumus benar) -> 1.500 baris -> intro seri (satu chip) -> alarm format bersyarat
// (=$E2<0) -> baca baris minus -> saring "tutup" (Filter by condition) -> surat jalan tutup cup tercatat PK-001 (kode lama)
// -> master -> ganti PK-181 (tutup 36, gelas 62) -> lirik kolom Nama -> CTA follow.
// Aturan bingkai sama dengan Part 1 (yang ditunjuk harus utuh). Semua angka dihitung mesin rumus (data di ../stok/data.ts).
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, ZONE_P, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import vo from './vo.json';
import voice from './voice.json';
import {
  F_CARI_NAMA,
  F_CARI_STOK,
  F_NAMA,
  GELAS,
  LAST_T,
  MASTER,
  ROW_BANDUNG,
  ROW_SALAH,
  RULE_MINUS,
  STOK,
  TRANS,
  TRANSAKSI,
  TUTUP,
  calcStok,
  masterCells,
  stokCells,
  stokRow,
  transCells,
} from '../stok/data';

const A = 'sheets';
const LAVENDER = '#e4ddfb';
const LAV_LINE = '#7a5fd3';
const CORAL_LINE = '#f29b7b';
const CORAL = '#ffd6cc';
const BUTTER = '#ffe08a';
const MINT = '#d6f2e6';
const MINT_LINE = '#3fb47c';
const PEACH = '#ffd9c7';
const PEACH_LINE = '#e98a5f';
const SKY = '#d4ecfb';
/** keputusan user: chip intro hanya satu ("Stok masuk & keluar"), tanpa chip jalur lain */
const SERI_MODUL = ['Stok masuk & keluar'];

// ---------- angka yang tampil: dihitung mesin rumus ----------
const ROW_GELAS_STOK = stokRow(GELAS.kode);
const ROW_TUTUP_STOK = stokRow(TUTUP.kode);
const sebelum = calcStok({bandung: true});
const sesudah = calcStok({bandung: true, betul: true});
const ANGKA2 = {
  tutupSebelum: sebelum.value(`E${ROW_TUTUP_STOK}`) as number,
  gelasSebelum: sebelum.value(`E${ROW_GELAS_STOK}`) as number,
  tutupMasuk: sebelum.value(`C${ROW_TUTUP_STOK}`) as number,
  tutupKeluar: sebelum.value(`D${ROW_TUTUP_STOK}`) as number,
  tutupSesudah: sesudah.value(`E${ROW_TUTUP_STOK}`) as number,
  gelasSesudah: sesudah.value(`E${ROW_GELAS_STOK}`) as number,
  tutupMasukSesudah: sesudah.value(`C${ROW_TUTUP_STOK}`) as number,
  gelasMasukSesudah: sesudah.value(`C${ROW_GELAS_STOK}`) as number,
};
if (ANGKA2.tutupSebelum !== -64 || ANGKA2.gelasSebelum !== 162 || ANGKA2.tutupSesudah !== 36 || ANGKA2.gelasSesudah !== 62 || ANGKA2.tutupMasuk !== 60 || ANGKA2.tutupKeluar !== 124)
  throw new Error(`angka stok tidak sesuai naskah: ${JSON.stringify(ANGKA2)}`);
export {ANGKA2};
/** baris sheet transaksi yang keterangannya memuat "tutup" (hasil saringan Text contains) */
export const TUTUP_ROWS = TRANSAKSI.map((x, i) => (/tutup/i.test(x.ket) ? i + 2 : 0)).filter(Boolean);
if (TUTUP_ROWS.length !== 3 || TUTUP_ROWS[0] !== ROW_SALAH) throw new Error(`saringan "tutup" harus 3 baris dengan baris salah di atas: ${TUTUP_ROWS}`);

// ---------- Google Sheets ----------
const transTab: SheetTab = {
  name: TRANS,
  base: transCells({bandung: true}),
  styles: [
    {range: 'A1:F1', style: {bold: true}},
    {range: 'A2:A2000', style: {color: '#5f6368'}},
    {range: 'E2:E2000', style: {align: 'right'}},
  ],
  cols: [88, 72, 170, 74, 52, 230],
  defColW: 80,
};
const stokTab: SheetTab = {
  name: STOK,
  // keadaan akhir Part 1: kotak cari berisi PK-001 (gelas cup)
  base: {...stokCells(true), G2: GELAS.kode, G3: F_CARI_NAMA, G4: F_CARI_STOK},
  styles: [
    {range: 'A1:E1', style: {bold: true, bg: LAVENDER}},
    {range: 'E2:E2000', style: {bold: true}},
    {range: 'G1', style: {bold: true, bg: LAVENDER}},
    {range: 'G2', style: {bg: '#fff4c2'}},
    {range: 'G3', style: {bold: true}},
    {range: 'G4', style: {bold: true, size: 17, align: 'center'}},
  ],
  cols: [72, 170, 64, 64, 60, 20, 160],
  defColW: 80,
};
const masterTab: SheetTab = {name: MASTER, base: masterCells(), styles: [{range: 'A1:D1', style: {bold: true}}], cols: [72, 170, 130, 70], defColW: 80};

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Stok Gudang - Kopi Senja',
  tabs: [TRANS, STOK, MASTER],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [transTab, stokTab, masterTab],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  menuItems: {
    Format: [{label: 'Theme'}, {label: 'Number'}, {label: 'Text'}, {label: 'Alignment'}, {label: 'Wrapping'}, {label: 'Merge cells'}, {label: 'Convert to table'}, {label: 'Conditional formatting'}, {label: 'Alternating colors'}, {label: 'Clear formatting'}],
  },
  extItems: [],
  sumBar: true,
};

const apps: AppDef[] = [{id: A, type: 'sheets', cfg: sheetCfg}];
const windows: WindowDef[] = [
  {
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: {x: 460, y: 44, w: 1000, h: 1024},
    tabs: [{app: A, title: 'Stok Gudang - Google Sheets', url: 'docs.google.com/spreadsheets/d/1StOkGdG…/edit', icon: 'sheets.svg'}],
  },
];

// ---------- waktu adegan dari suara ----------
export const KEYS = ['hook', 'tanya', 'alarm', 'baca', 'lacak', 'kenapa', 'jawab', 'pelajaran', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** detik tambahan setelah suara (visual lebih panjang dari narasi); total dijaga supaya video <= 90 dtk */
const PAD: Partial<Record<Key, number>> = {hook: 0.2, tanya: 0.2, alarm: 1.7, baca: 0.3, lacak: 0.6, kenapa: 0.3, jawab: 0.8, pelajaran: 0.3};
const GAP = 0.2;
const INTRO_D = 3.0;
const LEAD = 0.25;
export const S = {} as Record<Key, number>;
export const INTRO = {t: 0, d: INTRO_D};
{
  let cursor = LEAD;
  for (const k of KEYS) {
    S[k] = cursor;
    cursor += dur(k) + (PAD[k] ?? 0) + GAP;
    // intro seri (tanpa narasi) setelah adegan tanya
    if (k === 'tanya') {
      INTRO.t = cursor;
      cursor += INTRO_D;
    }
  }
}
const endOf = (k: Key) => S[k] + dur(k) + (PAD[k] ?? 0);
const END = endOf('cta');
const HOLD = 1.0;

const wcache = new Map<Key, SubWord[]>();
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

/** sel terpilih saat tidak ada yang dikerjakan (di luar pandangan) */
const IDLE = 'M40';
/** kotak dunia kolom A:E baris 1-12 tanpa gulir (sasaran kamera yang tidak ikut bergerak saat tabel digulir) */
const TOP_AE = 'rect:506,320,456,300';
/** gulir supaya baris `r` ada di baris ke-`n` dari atas */
const scrollTo = (r: number, n = 6) => Math.max(0, (r - 1 - n) * 25);
const PANEL = `${A}:cfhead:556`;

export const buildStokP2 = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);
  const title = (from: number, to: number, lines: string[], hi: string[], tint: number, pos: TitlePos, size?: number) =>
    s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: TITLE_TOP[pos], pos, ...(size ? {size} : {})}, to - from);
  /** kamera ke bingkai (rentang yang harus utuh di layar), zona mengikuti posisi judul */
  const cam = (at: number, target: string, d: number, pos: TitlePos | {y: number; h: number}, opts: Record<string, any> = {}) =>
    s.at(at).cam(target, d, {zmaxP: 2.3, zminP: 1.9, ...opts, safeP: typeof pos === 'string' ? ZONE_P[pos] : pos});
  const mark = (from: number, to: number, range: string, p: {color: string; fill?: string; chip?: string; chipAt?: number; w?: number; tab?: string}) => {
    s.at(from);
    ev('sheet.mark', {range, ...p, chipAt: p.chipAt !== undefined ? sec(p.chipAt) : undefined}, to - from);
  };
  const select = (at: number, a: string, b?: string) => {
    s.at(at);
    ev('sheet.select', {a, b: b ?? a});
  };
  const rest = (at: number, target: string, d = 0.35) => s.at(at).cur(target, d);
  const F = (x: number) => sec(x);
  const scroll = (at: number, top: number, d: number) => {
    s.at(at);
    ev('sheet.scroll', {top}, d);
  };
  const clickCell = (at: number, ref: string, move = 0.3) => {
    s.at(at).cur(`${A}:${ref}`, move).click(0);
    select(at + move, ref);
  };
  const goTab = (at: number, name: string) => {
    s.at(at).cam(`${A}:tab:${name}`, 0.35, {zminP: 1.9, safeP: ZONE_P.bawah});
    s.at(at + 0.05).cur(`${A}:tab:${name}`, 0.35).click(0.04);
    s.at(at + 0.45);
    ev('sheet.tab', {name});
    // kursor menyingkir dari bilah tab
    s.at(at + 0.5).cur('rect:1300,700,1,1', 0.3);
    return at + 0.45;
  };
  const E_TUTUP = ROW_TUTUP_STOK;

  // ===================================================================== HOOK: minus 64, rumusnya bener
  {
    const minusAt = t('hook', 'minus', 0, -0.1);
    const sumAt = t('hook', 'sumifsnya', 0, -0.1);
    const benerAt = t('hook', 'bener', 0, -0.2);
    const salahAt = t('hook', 'salah', 0, -0.1);
    s.at(0).open('chrome', 0.01);
    s.at(0).curSet('rect:1300,700,1,1');
    ev('sheet.tab', {name: STOK});
    select(0, IDLE);
    scroll(0, scrollTo(E_TUTUP, 6), 0.01);
    cam(0, `${A}:A${E_TUTUP - 2}:E${E_TUTUP + 2}`, 0.01, 'atas', {zmaxP: 2.1});
    title(S.hook, sumAt, ['Minus 64'], ['64'], 2, 'atas', 90);
    // sorotan baris berakhir sebelum kamera pindah ke bilah rumus (baris A:E tidak lagi utuh di bingkai itu)
    mark(S.hook + 0.15, sumAt - 0.3, `A${E_TUTUP}:E${E_TUTUP}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3});
    mark(S.hook + 0.4, sumAt - 0.3, `E${E_TUTUP}`, {color: '#d93025', fill: 'rgba(217,48,37,0.14)', w: 3});
    // rumus: klik C baris tutup cup, kamera ke bilah rumus
    cam(sumAt - 0.15, `${A}:C${E_TUTUP}+${A}:formulatext`, 0.4, 'bawah', {zmaxP: 2.3});
    clickCell(sumAt - 0.05, `C${E_TUTUP}`, 0.25);
    title(sumAt, salahAt, ['Rumusnya bener'], ['bener'], 4, 'bawah', 82);
    mark(benerAt, salahAt + 0.5, `C${E_TUTUP}`, {color: MINT_LINE, fill: 'rgba(160,225,195,0.3)', w: 3, chip: 'rumus bener ✓', chipAt: benerAt + 0.15});
    title(salahAt, endOf('hook') + 0.15, ['Yang salah: datanya'], ['datanya'], 1, 'bawah', 74);
  }

  // ===================================================================== TANYA: satu dari 1.500 baris
  const lastView = scrollTo(LAST_T + 1, 10);
  {
    const inTab = goTab(S.tanya, TRANS);
    select(inTab + 0.01, IDLE);
    scroll(inTab + 0.01, lastView, 0.01);
    ev('sheet.validate', {range: 'D2:D2000', kind: 'list', options: ['Masuk', 'Keluar'], colors: {Masuk: MINT, Keluar: PEACH}, instant: true});
    title(S.tanya, endOf('tanya') + 0.15, ['Satu dari 1.500'], ['1.500'], 3, 'atas', 86);
    cam(inTab + 0.05, TOP_AE, 0.4, 'atas', {zmaxP: 2.1});
    scroll(inTab + 0.35, 0, Math.max(1.2, endOf('tanya') - inTab - 0.5));
  }

  // ===================================================================== INTRO seri (tanpa narasi, satu chip)
  {
    s.at(INTRO.t).ev('kinbg', {}, INTRO.d + 0.1);
    s.at(INTRO.t).sfx('whoosh', 0.5);
    s.at(INTRO.t).ev('seri', {title: ['Gudang &', 'Operasional'], episode: 'Stok masuk & keluar · Part 2', modules: SERI_MODUL, lit: 0, tint: '#fff1b8'}, INTRO.d);
    s.at(INTRO.t + 1.4).sfx('pop', 0.4);
    // di balik layar krem: kembali ke tab Stok, gulir ke atas
    ev('sheet.scroll', {top: 0}, 0.01);
    s.at(INTRO.t + 0.4);
    ev('sheet.tab', {name: STOK});
    ev('sheet.scroll', {top: 0}, 0.01);
    select(INTRO.t + 0.45, IDLE);
  }

  // ===================================================================== ALARM: format bersyarat =$E2<0
  let alarmDone = 0;
  {
    const klikAt = S.alarm + 0.05;
    const menuEnd = Math.max(t('alarm', 'bersyarat', 0, 0.1), klikAt + 1.3);
    const pilihAt = t('alarm', 'rumus', 0, -0.15);
    const customEnd = Math.max(t('alarm', 'stok', 0, -0.3), pilihAt + 0.9);
    const valAt = customEnd + 0.1;
    const nolEnd = Math.max(t('alarm', 'nol', 0, 0.4), valAt + 1.0);
    const warnaAt = Math.max(t('alarm', 'merah', 0, -0.3), nolEnd + 0.1);
    const merahEnd = warnaAt + 1.0;
    const doneAt = merahEnd + 0.4;
    alarmDone = doneAt;
    if (doneAt + 0.9 > endOf('alarm') + 0.01) throw new Error(`adegan alarm terlalu pendek: butuh ${(doneAt + 0.9 - S.alarm).toFixed(2)} dtk, ada ${(endOf('alarm') - S.alarm).toFixed(2)}`);
    title(S.alarm, menuEnd, ['Pasang alarm'], ['alarm'], 4, 'bawah', 86);
    // blok A2:E2000 (rentang aturan)
    cam(S.alarm - 0.1, `${A}:A1:E8`, 0.01, 'atas', {zmaxP: 2.1});
    select(S.alarm - 0.05, 'A2', 'E2000');
    // menu Format -> Conditional formatting (bilah menu di bagian atas jendela)
    cam(klikAt, `${A}:menu:Format+${A}:item:Format:Conditional formatting`, 0.4, ZONE_P.bawah, {zmaxP: 2.0});
    s.at(klikAt + 0.1).cur(`${A}:menu:Format`, 0.3).click(0);
    s.at(klikAt + 0.42);
    ev('sheet.menu', {name: 'Format', item: 'Conditional formatting', hoverAt: sec(menuEnd - klikAt - 0.42 - 0.35)}, menuEnd - klikAt - 0.42);
    s.at(menuEnd - 0.4).cur(`${A}:item:Format:Conditional formatting`, 0.3).click(0);
    // panel aturan: Custom formula is -> =$E2<0 -> isi merah muda -> Done
    s.at(menuEnd);
    ev('sheet.cfpanel', {id: 'r1'}, doneAt + 0.35 - menuEnd);
    cam(menuEnd, PANEL, 0.45, 'atas', {zmaxP: 1.9});
    title(menuEnd + 0.05, doneAt, ['Format bersyarat', 'rumus kustom'], ['kustom'], 1, 'atas', 70);
    s.at(pilihAt - 0.3).cur(`${A}:cfcond`, 0.28).click(0);
    s.at(pilihAt);
    ev('sheet.cfdrop', {id: 'r1', pick: 'Custom formula is', value: '', hoverAt: sec(customEnd - pilihAt - 0.3)}, customEnd - pilihAt);
    s.at(customEnd - 0.32).cur(`${A}:cfitem:Custom formula is`, 0.25).click(0);
    s.at(valAt - 0.05).cur(`${A}:cfvalue`, 0.05).click(0);
    s.at(valAt);
    ev('sheet.cf', {id: 'r1', field: 'value', from: '', text: RULE_MINUS, typeD: sec(nolEnd - valAt - 0.1)}, nolEnd - valAt);
    s.at(warnaAt - 0.3).cur(`${A}:cffill`, 0.28).click(0);
    s.at(warnaAt);
    ev('sheet.cfpalette', {id: 'r1', pick: CORAL, hoverAt: sec(merahEnd - warnaAt - 0.3)}, merahEnd - warnaAt);
    s.at(merahEnd - 0.34).cur(`${A}:cfsw:${CORAL}`, 0.26).click(0);
    s.at(doneAt - 0.25).cur(`${A}:cfdone`, 0.2).click(0);
    s.at(doneAt);
    ev('sheet.cfpress', {btn: 'done'}, 0.25);
    // panel tertutup: gulir cepat kolom E sampai baris merah (satu-satunya) PK-181
    cam(doneAt + 0.3, TOP_AE, 0.35, 'atas', {zmaxP: 2.1});
    select(doneAt + 0.3, IDLE);
    scroll(doneAt + 0.4, scrollTo(E_TUTUP, 6), Math.max(0.6, endOf('alarm') - doneAt - 0.5));
    title(doneAt + 0.3, endOf('alarm') + 0.15, ['Satu baris merah'], ['merah'], 2, 'atas', 82);
    s.at(doneAt + 0.5).cur('rect:1300,900,1,1', 0.3);
  }

  // ===================================================================== BACA: masuknya cuma opname
  {
    const masukAt = t('baca', 'masuknya', 0, -0.1);
    const opnameAt = t('baca', 'opname', 0, -0.1);
    const keluarAt = t('baca', 'keluarnya', 0, -0.1);
    const nyasarAt = t('baca', 'nyasar', 0, -0.35);
    const end = endOf('baca') + 0.2;
    cam(S.baca - 0.15, `${A}:A${E_TUTUP - 2}:E${E_TUTUP + 2}`, 0.4, 'atas', {zmaxP: 2.1});
    title(S.baca, end, ['Masuk cuma opname'], ['opname'], 3, 'atas', 80);
    mark(masukAt, nyasarAt, `C${E_TUTUP}`, {color: LAV_LINE, fill: 'rgba(196,182,245,0.3)', w: 3, chip: 'opname', chipAt: opnameAt - 0.1});
    mark(keluarAt, end, `D${E_TUTUP}`, {color: PEACH_LINE, fill: 'rgba(255,200,175,0.28)', w: 3});
    mark(nyasarAt, end, `C${E_TUTUP}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3, chip: '?', chipAt: nyasarAt + 0.1});
  }

  // ===================================================================== LACAK: saring "tutup", surat jalan tutup cup bernama gelas cup
  {
    const tutupAt = t('lacak', 'tutup', 0, -0.3);
    const ketemuAt = t('lacak', 'ketemu', 0, -0.1);
    const namanyaAt = t('lacak', 'namanya', 0, -0.2);
    const kodenyaAt = t('lacak', 'kodenya', 0, -0.1);
    const end = endOf('lacak') + 0.2;
    const inTab = goTab(S.lacak, TRANS);
    select(inTab + 0.01, IDLE);
    scroll(inTab + 0.01, 0, 0.01);
    ev('sheet.filterview', {range: 'A1:F1501', rows: null});
    // menu saringan F utuh: ikon corong F1 -> Filter by condition -> Text contains -> tutup -> OK
    const cfAt = Math.max(inTab + 0.55, tutupAt - 1.15);
    const cfD = 2.35;
    cam(inTab + 0.05, `${A}:B1:F6`, 0.4, 'atas', {zmaxP: 2.1, zminP: 1.75});
    title(S.lacak, cfAt + cfD, ['Saring "tutup"'], ['tutup'], 1, 'bawah', 84);
    s.at(cfAt - 0.35).cur(`${A}:F1@r`, 0.3).click(0.03);
    cam(cfAt - 0.1, `${A}:fcpop:F1+${A}:F1`, 0.4, 'bawah', {zmaxP: 2.0, zminP: 1.75});
    s.at(cfAt);
    ev('sheet.condfilter', {ref: 'F1', cond: 'Text contains', text: 'tutup', dropAt: F(0.45), pickAt: F(0.95), typeAt: F(1.2), typeD: F(0.5), okAt: F(2.1)}, cfD);
    s.at(cfAt + 0.45 - 0.22).cur(`${A}:fcdrop:F1`, 0.2).click(0.03);
    s.at(cfAt + 0.95 - 0.22).cur(`${A}:fcopt:F1:Text contains`, 0.2).click(0.03);
    s.at(cfAt + 1.2 - 0.22).cur(`${A}:fctext:F1`, 0.2).click(0.03);
    s.at(cfAt + 2.1 - 0.22).cur(`${A}:fcok:F1`, 0.2).click(0.03);
    // hasil: 3 baris; bingkai B:F (tanpa kolom Tanggal)
    const okAt = cfAt + cfD;
    s.at(okAt);
    ev('sheet.filterview', {range: 'A1:F1501', col: 'F', rows: TUTUP_ROWS});
    s.at(okAt + 0.05).cur('rect:1300,800,1,1', 0.3);
    cam(okAt, `${A}:B1:F4`, 0.4, 'atas', {zmaxP: 2.1, zminP: 1.75});
    title(Math.max(okAt, ketemuAt), kodenyaAt, ['Nama ngga cocok'], ['ngga'], 2, 'atas', 80);
    mark(Math.max(okAt + 0.1, ketemuAt), end, 'F2', {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3, chip: 'tutup cup', chipAt: Math.max(okAt + 0.2, ketemuAt + 0.1)});
    mark(namanyaAt, end, 'C2', {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3, chip: 'gelas cup?', chipAt: namanyaAt + 0.15});
    title(kodenyaAt, end, ['Kode lama'], ['lama'], 3, 'atas', 86);
    mark(kodenyaAt, end, 'B2', {color: LAV_LINE, fill: 'rgba(196,182,245,0.3)', w: 3, chip: 'kode lama', chipAt: kodenyaAt + 0.2});
  }

  // ===================================================================== KENAPA: kode tutup cup sudah pindah di master
  {
    const pindahAt = t('kenapa', 'pindah', 0, -0.2);
    const hafalAt = t('kenapa', 'hafal', 0, -0.35);
    // sorotan selesai sebelum kamera pergi ke bilah tab (goTab adegan jawab)
    const end = S.jawab - 0.55;
    const inTab = goTab(S.kenapa - 0.2, MASTER);
    select(inTab + 0.01, IDLE);
    scroll(inTab + 0.01, scrollTo(E_TUTUP, 5), 0.01);
    cam(inTab + 0.05, `${A}:A${E_TUTUP - 2}:D${E_TUTUP + 2}`, 0.35, 'atas', {zmaxP: 2.1});
    title(S.kenapa, hafalAt, ['Kode tutup cup pindah'], ['pindah'], 1, 'atas', 76);
    mark(pindahAt, hafalAt, `A${E_TUTUP}:B${E_TUTUP}`, {color: MINT_LINE, fill: 'rgba(160,225,195,0.3)', w: 3, chip: 'kode baru', chipAt: pindahAt + 0.15});
    // pindah ke baris PK-001 (gelas cup): kamera pindah, bukan zoom out
    scroll(hafalAt - 0.1, scrollTo(ROW_GELAS_STOK, 5), 0.01);
    cam(hafalAt - 0.1, `${A}:A${Math.max(1, ROW_GELAS_STOK - 2)}:D${ROW_GELAS_STOK + 2}`, 0.01, 'atas', {zmaxP: 2.1});
    title(hafalAt, end, ['Kode lama nempel'], ['lama'], 3, 'atas', 80);
    mark(hafalAt, end, `A${ROW_GELAS_STOK}:B${ROW_GELAS_STOK}`, {color: LAV_LINE, fill: 'rgba(196,182,245,0.3)', w: 3, chip: 'milik gelas cup', chipAt: hafalAt + 0.2});
  }

  // ===================================================================== JAWAB: PK-181, tutup 36, gelas 62
  {
    const gantiAt = t('jawab', 'ganti', 0, -0.1);
    const hilangAt = t('jawab', 'merahnya', 0, -0.15);
    const tutupAt = t('jawab', 'tutup', 0, -0.15);
    const gelasAt = t('jawab', 'gelas', 0, -0.15);
    const aksiAt = t('jawab', 'permintaan', 0, -0.1);
    const end = endOf('jawab') + 0.2;
    // kembali ke Transaksi (saringan masih aktif): ganti kode di baris surat jalan 3 Des (baris tampilan 2)
    const inTab = goTab(S.jawab - 0.5, TRANS);
    select(inTab + 0.01, IDLE);
    cam(inTab + 0.05, `${A}:B1:C3`, 0.35, 'atas', {zmaxP: 2.1});
    title(S.jawab, hilangAt, ['Ganti: PK-181'], ['181'], 4, 'atas', 86);
    // klik sel baru setelah tab Transaksi tampil dan kamera selesai pindah
    const clickAt = inTab + 0.55;
    clickCell(clickAt, 'B2', 0.25);
    const typeStart = Math.max(gantiAt + 0.2, clickAt + 0.4);
    const typeD = Math.max(1.0, hilangAt - typeStart - 0.6);
    s.at(typeStart);
    // ketikan tampil di baris tampilan 2; nilai sebenarnya disimpan di baris sheet (ROW_SALAH) pada akhir ketikan
    ev('sheet.type', {ref: 'B2', from: TRANSAKSI[ROW_SALAH - 2].kode, text: TUTUP.kode, typeD: F(typeD), cancel: true, enter: false}, typeD + 0.25);
    s.at(typeStart + typeD + 0.25);
    ev('sheet.set', {ref: `B${ROW_SALAH}`, text: TUTUP.kode, flash: true});
    mark(typeStart + typeD + 0.3, hilangAt + 0.3, 'C2', {color: MINT_LINE, fill: 'rgba(160,225,195,0.3)', w: 3, chip: 'Tutup Cup', chipAt: typeStart + typeD + 0.4});
    // saringan dilepas, tab Stok: baris merah hilang, PK-181 = 36
    const flipAt = Math.max(hilangAt - 0.45, typeStart + typeD + 0.9);
    s.at(flipAt - 0.05);
    ev('sheet.filterview', {off: true});
    const inStok = goTab(flipAt, STOK);
    select(inStok + 0.01, IDLE);
    scroll(inStok + 0.01, scrollTo(E_TUTUP, 6), 0.01);
    cam(inStok + 0.05, `${A}:A${E_TUTUP - 2}:E${E_TUTUP + 2}`, 0.35, 'atas', {zmaxP: 2.1});
    s.at(inStok + 0.2);
    ev('sheet.roll', {from: {[`C${E_TUTUP}`]: ANGKA2.tutupMasuk, [`E${E_TUTUP}`]: ANGKA2.tutupSebelum}}, 0.8);
    title(hilangAt, gelasAt, [`Tutup cup: ${ANGKA2.tutupSesudah}`], [String(ANGKA2.tutupSesudah)], 3, 'atas', 86);
    mark(Math.max(tutupAt, inStok + 0.5), gelasAt, `E${E_TUTUP}`, {color: MINT_LINE, fill: 'rgba(160,225,195,0.3)', w: 3});
    // kotak cari: G4 162 -> 62
    scroll(gelasAt - 0.1, 0, 0.01);
    select(gelasAt - 0.05, IDLE);
    cam(gelasAt - 0.1, `${A}:B1:G${ROW_GELAS_STOK + 1}`, 0.4, 'atas', {zmaxP: 2.0});
    s.at(gelasAt + 0.2);
    ev('sheet.roll', {from: {G4: ANGKA2.gelasSebelum, [`C${ROW_GELAS_STOK}`]: ANGKA2.gelasMasukSesudah - 100, [`E${ROW_GELAS_STOK}`]: ANGKA2.gelasSebelum}}, 0.9);
    title(gelasAt, end, [`Gelas cup: ${ANGKA2.gelasSesudah}`], [String(ANGKA2.gelasSesudah)], 2, 'atas', 86);
    mark(gelasAt + 0.5, end, 'G4', {color: MINT_LINE, fill: 'rgba(160,225,195,0.3)', w: 3, chip: `bukan ${ANGKA2.gelasSebelum}`, chipAt: aksiAt - 0.3});
    mark(gelasAt + 0.6, end, `B${ROW_GELAS_STOK}:E${ROW_GELAS_STOK}`, {color: LAV_LINE, fill: 'rgba(196,182,245,0.25)', w: 3});
  }

  // ===================================================================== PELAJARAN: lirik kolom Nama
  {
    const liriknyaAt = t('pelajaran', 'lirik', 0, -0.15);
    const cocokAt = t('pelajaran', 'cocok', 0, -0.35);
    const end = endOf('pelajaran') + 0.2;
    const R = ROW_BANDUNG + 1;
    const inTab = goTab(S.pelajaran - 0.3, TRANS);
    select(inTab + 0.01, IDLE);
    scroll(inTab + 0.01, scrollTo(R, 12), 0.01);
    cam(inTab + 0.05, `${A}:B${R - 5}:C${R + 1}`, 0.35, 'atas', {zmaxP: 2.1});
    title(S.pelajaran, liriknyaAt, ['Kolom Nama', 'bukan hiasan'], ['hiasan'], 1, 'atas', 74);
    // satu baris input baru: kode diketik, Nama muncul, disorot
    clickCell(liriknyaAt - 0.35, `B${R}`, 0.25);
    s.at(liriknyaAt);
    ev('sheet.type', {ref: `B${R}`, text: TUTUP.kode, typeD: F(0.5)}, 0.7);
    s.at(liriknyaAt + 0.7);
    ev('sheet.set', {ref: `C${R}`, text: F_NAMA(R), flash: true});
    mark(liriknyaAt + 0.75, cocokAt, `C${R}`, {color: LAV_LINE, fill: 'rgba(196,182,245,0.3)', w: 3, chip: 'cek nama', chipAt: liriknyaAt + 0.85});
    title(liriknyaAt + 0.05, cocokAt, ['Lirik namanya'], ['lirik'], 4, 'atas', 84);
    s.at(liriknyaAt + 0.8).cur('rect:1300,900,1,1', 0.3);
    // layar diredupkan + kartu kaca pembesar
    s.at(cocokAt - 0.1).ev('dim', {}, end - (cocokAt - 0.1));
    title(cocokAt, end, ['Nama ngga cocok', '= kode salah'], ['salah'], 2, 'atas', 74);
    s.at(cocokAt + 0.1).ev('lcard', {title: 'Cek kolom Nama', icon: 'search', tint: [LAVENDER, SKY], top: 820}, end - (cocokAt + 0.1));
  }

  // ===================================================================== CTA: follow untuk tips lainnya
  {
    const teknologiAt = t('cta', 'teknologi', 0, -0.2);
    const followAt = t('cta', 'follow', 0, -0.15);
    const end = END + HOLD;
    s.at(S.cta - 0.1).ev('dim', {}, end - (S.cta - 0.1));
    title(S.cta, followAt, ['Tips lainnya'], ['lainnya'], 3, 'atas', 86);
    s.at(Math.max(S.cta, teknologiAt - 0.1)).ev('lcard', {title: 'Tips Sheets & teknologi', icon: 'next', tint: [PEACH, BUTTER], top: 780, w: 760}, end - Math.max(S.cta, teknologiAt - 0.1));
    title(followAt, end, ['Follow'], ['follow'], 1, 'atas', 96);
    s.at(followAt + 0.1).ev('lottie', {name: 'lonceng', x: 540, y: 1180, size: 220, loop: true}, end - (followAt + 0.1));
  }

  // ===================================================================== subtitle per kata
  const NUM: [string[], string][] = [
    [['seribu', 'lima', 'ratus'], '1.500'],
    [['seratus', 'dua', 'puluh', 'empat'], '124'],
    [['enam', 'puluh', 'empat'], '64'],
    [['enam', 'puluh', 'dua'], '62'],
    [['tiga', 'puluh', 'enam'], '36'],
    [['enam', 'puluh'], '60'],
    [['satu', 'delapan', 'satu'], '181'],
    [['nol', 'nol', 'satu'], '001'],
    [['sumifsnya'], 'SUMIFS-nya'],
  ];
  for (const k of KEYS) {
    for (const c of chunkWords(mergeWords(words(k), NUM), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }
  void alarmDone;
  void rest;
  void MINT;

  s.at(END);
  return s.build({
    id: 'stokp2',
    name: 'D2P2 Stok kok minus? Part 2 (format bersyarat, saringan teks, kode lama)',
    clock: 'Sel 16.45',
    locale: 'id',
    apps,
    windows,
    tail: -0.4,
    hideDock: true,
    formats: ['9x16'],
    layoutCheck: true,
    frameCheck: true,
    voice: KEYS.map((k) => ({file: `audio/stokp2/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const stokP2 = buildStokP2();
