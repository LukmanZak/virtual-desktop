// Episode D2P1 "Stok sekarang berapa?" (Part 1) (naskah/d2p1-stok-sekarang.md). Jalur D Gudang, portrait saja, maks 1:30.
// Dibuka LANGSUNG di tab Transaksi (1.500 baris). Cabang Bandung minta 20 pak gelas cup -> cara lama (saring + jumlah) ->
// meme The Office -> intro seri Part 1 -> satu tabel transaksi (Jenis dropdown, opname) -> Nama dari XLOOKUP -> tab Stok:
// SUMIFS masuk/keluar, stok = masuk - keluar -> gelas cup 182 -> catat 20 keluar -> 162 -> cliffhanger tutup cup -64.
// Aturan bingkai (keputusan user 1 Des 2026): yang ditunjuk/disebut harus utuh di layar; kamera selalu membidik rentang
// kolom yang muat di irisan portrait (bukan tabel penuh). Semua angka dihitung mesin rumus (data di ../stok/data.ts).
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, ZONE_P, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import vo from './vo.json';
import voice from './voice.json';
import {
  ANGKA,
  BANDUNG,
  F_CARI_NAMA,
  F_CARI_STOK,
  F_KELUAR,
  F_MASUK,
  F_NAMA,
  F_STOK,
  GELAS,
  LAST_B,
  LAST_T,
  MASTER,
  ROW_BANDUNG,
  STOK,
  TRANS,
  TRANSAKSI,
  TUTUP,
  masterCells,
  stokCells,
  stokRow,
  tgl,
  transCells,
} from '../stok/data';

const A = 'sheets';
const LAVENDER = '#e4ddfb';
const LAV_LINE = '#7a5fd3';
const CORAL_LINE = '#f29b7b';
const BUTTER = '#ffe08a';
const MINT = '#d6f2e6';
const MINT_LINE = '#3fb47c';
const PEACH = '#ffd9c7';
const PEACH_LINE = '#e98a5f';
const SKY = '#d4ecfb';
const SERI_MODUL = ['Data Master', 'Stok masuk & keluar', 'Kartu stok', 'Titik pesan ulang', 'Purchase order'];

// ---------- angka yang tampil: dihitung mesin rumus ----------
if (ANGKA.gelas !== 182 || ANGKA.gelasBandung !== 162 || ANGKA.tutup !== -64) throw new Error(`angka stok tidak sesuai naskah: ${JSON.stringify(ANGKA)}`);
/** baris sheet transaksi gelas cup (hasil saringan Kode = PK-001) */
const GELAS_ROWS = TRANSAKSI.map((x, i) => (x.kode === GELAS.kode ? i + 2 : 0)).filter(Boolean);
const ROW_GELAS_STOK = stokRow(GELAS.kode);
const ROW_TUTUP_STOK = stokRow(TUTUP.kode);

// ---------- Google Sheets ----------
const transTab: SheetTab = {
  name: TRANS,
  base: transCells(),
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
  base: stokCells(false),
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

// ---------- waktu adegan dari suara + meme ----------
export const KEYS = ['hook', 'tanya', 'satu', 'nama', 'sumifs', 'jawab', 'bukti', 'pelajaran', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** satu-satunya meme: setelah adegan tanya (pilihan user: The Office "No, God, please no") */
export const MEMES: Partial<Record<Key, {name: string; src: string; d: number}>> = {
  tanya: {name: 'M1', src: 'video/meme/office.mp4', d: 2.65},
};
/** detik tambahan setelah suara (visual lebih panjang dari narasi); total dijaga supaya video <= 90 dtk */
const PAD: Partial<Record<Key, number>> = {hook: 0.2, tanya: 0.2, satu: 0.2, nama: 0.5, sumifs: 0.7, jawab: 0.7, bukti: 0.6, pelajaran: 0.2};
const GAP = 0.2;
const MEME_IN = 0.1;
const MEME_OUT = 0.1;
const INTRO_D = 3.0;
const LEAD = 0.25;
export const S = {} as Record<Key, number>;
export const M = {} as Record<string, {t: number; d: number}>;
export const INTRO = {t: 0, d: INTRO_D};
{
  let cursor = LEAD;
  for (const k of KEYS) {
    S[k] = cursor;
    cursor += dur(k) + (PAD[k] ?? 0);
    const m = MEMES[k];
    if (m) {
      M[m.name] = {t: cursor + MEME_IN, d: m.d};
      cursor += MEME_IN + m.d + MEME_OUT;
      INTRO.t = cursor;
      cursor += INTRO_D;
    } else cursor += GAP;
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

export const buildStokP1 = (): Episode => {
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

  // ===================================================================== HOOK: cabang minta, 1.500 baris
  const lastView = scrollTo(LAST_T, 10);
  {
    s.at(0).open('chrome', 0.01);
    s.at(0).curSet('rect:1300,700,1,1');
    select(0, IDLE);
    scroll(0, lastView, 0.01);
    s.at(0).ev('sheet.validate', {app: A, range: 'D2:D2000', kind: 'list', options: ['Masuk', 'Keluar'], colors: {Masuk: MINT, Keluar: PEACH}, instant: true});
    cam(0, `${A}:A${LAST_T - 9}:E${LAST_T}+${A}:comment:B${LAST_T}`, 0.01, 'atas', {zmaxP: 2.1});
    const cabAt = t('hook', 'cabang', 0, -0.2);
    const sisaAt = t('hook', 'stoknya', 0, -0.15);
    const seribuAt = t('hook', 'seribu', 0, -0.25);
    title(S.hook, cabAt, ['15 Desember 2026'], ['2026'], 3, 'atas', 82);
    s.at(cabAt);
    ev('sheet.comment', {ref: `B${LAST_T}`, who: 'Cabang Bandung', side: 'below', msgs: [{text: 'Minta 20 pak gelas cup 12 oz ya', at: 0}]}, seribuAt - cabAt - 0.1);
    title(cabAt, sisaAt, ['Cabang minta 20'], ['20'], 1, 'atas', 82);
    title(sisaAt, seribuAt, ['Sisa berapa?'], ['berapa'], 2, 'atas', 86);
    // 1.500 baris: angka kepala baris berlari dari 1501 ke 1
    cam(seribuAt - 0.05, TOP_AE, 0.6, 'atas', {zmaxP: 2.1});
    scroll(seribuAt, 0, endOf('hook') - seribuAt - 0.1);
    title(seribuAt, endOf('hook') + 0.15, ['1.500 baris'], ['1.500'], 4, 'atas', 90);
  }

  // ===================================================================== TANYA: cara lama (saring + jumlah), cabang nelpon
  const nGelas = GELAS_ROWS.length;
  {
    const saringAt = t('tanya', 'disaring', 0, -0.2);
    const kalkAt = t('tanya', 'kalkulator', 0, -0.25);
    const masukAt = t('tanya', 'masuk', 0, -0.1);
    const keluarAt = t('tanya', 'keluar', 0, -0.1);
    const kelarAt = t('tanya', 'kelarkelar', 0, -0.1);
    const tigaAt = t('tanya', 'tiga', 0, -0.1);
    title(S.tanya, kalkAt, ['Cara lama'], ['lama'], 0, 'atas', 86);
    // saringan: ikon di kepala tabel, popover kolom Kode, pilih PK-001
    cam(S.tanya - 0.1, `${A}:A1:E10`, 0.4, 'atas', {zmaxP: 2.1});
    s.at(S.tanya);
    ev('sheet.filterview', {range: 'A1:F1501', rows: null});
    const fd = Math.max(1.4, kalkAt - saringAt - 0.15);
    s.at(saringAt - 0.35).cur(`${A}:B1@r`, 0.3).click(0.03);
    s.at(saringAt);
    const values = ['BJ-001', 'GL-001', 'KB-001', 'PK-001', 'PK-002', 'SR-001'];
    ev('sheet.colfilter', {ref: 'B1', values, pick: GELAS.kode, clearAt: F(fd * 0.3), pickAt: F(fd * 0.58), okAt: F(fd * 0.86)}, fd);
    s.at(saringAt + fd * 0.3 - 0.22).cur(`${A}:cfclear:B1`, 0.2).click(0.03);
    s.at(saringAt + fd * 0.58 - 0.22).cur(`${A}:cfopt:B1:${GELAS.kode}`, 0.2).click(0.03);
    s.at(saringAt + fd * 0.86 - 0.22).cur(`${A}:cfok:B1`, 0.2).click(0.03);
    const okAt = saringAt + fd;
    s.at(okAt);
    ev('sheet.filterview', {range: 'A1:F1501', col: 'B', rows: GELAS_ROWS});
    s.at(okAt + 0.05).cur('rect:1300,800,1,1', 0.3);
    // dijumlah manual: blok Qty membesar, angka Sum di pojok kanan bawah berubah-ubah
    cam(okAt, `${A}:B1:E${nGelas + 1}`, 0.4, 'atas', {zmaxP: 2.1});
    const selStart = Math.max(okAt + 0.2, kalkAt);
    const steps = 6;
    for (let i = 0; i < steps; i++) select(selStart + i * 0.22, 'E2', `E${2 + Math.round(((i + 1) / steps) * (nGelas - 1))}`);
    title(kalkAt, masukAt, ['Dijumlah manual'], ['manual'], 1, 'atas', 82);
    // masuk dan keluar ditandai satu per satu
    // kotak dunia tetap (bukan sel) karena hasil saringan nanti digulir
    cam(masukAt - 0.1, `rect:594,320,368,${(nGelas + 1) * 25}`, 0.35, 'atas', {zmaxP: 2.1});
    select(masukAt - 0.1, IDLE);
    const viewRow = (sheetRow: number) => GELAS_ROWS.indexOf(sheetRow) + 2;
    const masukRows = GELAS_ROWS.filter((r) => TRANSAKSI[r - 2].jenis === 'Masuk');
    const keluarRows = GELAS_ROWS.filter((r) => TRANSAKSI[r - 2].jenis === 'Keluar');
    masukRows.forEach((r, i) => mark(masukAt + i * 0.15, kelarAt, `D${viewRow(r)}:E${viewRow(r)}`, {color: MINT_LINE, fill: 'rgba(160,225,195,0.3)', w: 2.5}));
    keluarRows.slice(0, 8).forEach((r, i) => mark(keluarAt + i * 0.1, kelarAt, `D${viewRow(r)}:E${viewRow(r)}`, {color: PEACH_LINE, fill: 'rgba(255,200,175,0.28)', w: 2.5}));
    title(masukAt, kelarAt, ['Masuk berapa?', 'Keluar berapa?'], ['masuk', 'keluar'], 4, 'atas', 74);
    // cabang menelpon tiga kali: utas komentar bertambah
    const cmAt = kelarAt;
    const cmEnd = endOf('tanya') + 0.1;
    s.at(cmAt);
    ev('sheet.comment', {ref: `B${nGelas + 1}`, who: 'Cabang Bandung', side: 'below', msgs: [{text: 'Minta 20 pak gelas cup 12 oz ya', at: 0}, {text: 'Halo?', at: Math.round((tigaAt - cmAt) * 30)}, {text: 'Jadi ada ngga?', at: Math.round((tigaAt - cmAt + 0.5) * 30)}]}, cmEnd - cmAt);
    // hasil saringan digulir 10 baris supaya utas komentar di bawahnya tidak mepet tepi bawah jendela
    scroll(kelarAt - 0.15, 250, 0.35);
    cam(kelarAt + 0.25, `${A}:B${nGelas - 6}:E${nGelas + 1}+${A}:comment:B${nGelas + 1}`, 0.4, 'atas', {zmaxP: 2.1});
    title(kelarAt, cmEnd, ['Ditelpon 3 kali'], ['3'], 2, 'atas', 82);
  }

  // ===== M1: The Office =====
  {
    const m = MEMES.tanya!;
    s.at(M[m.name].t).ev('meme', {src: m.src}, M[m.name].d);
    // layar meme menutupi pergantian: saringan dilepas, gulir ke atas
    s.at(M.M1.t + 0.2);
    ev('sheet.filterview', {off: true});
    ev('sheet.scroll', {top: 0}, 0.01);
    ev('sheet.select', {a: IDLE, b: IDLE});
  }

  // ===================================================================== INTRO seri (tanpa narasi)
  {
    s.at(INTRO.t).ev('kinbg', {}, INTRO.d + 0.1);
    s.at(INTRO.t).sfx('whoosh', 0.5);
    s.at(INTRO.t).ev('seri', {title: ['Gudang &', 'Operasional'], episode: 'Stok masuk & keluar · Part 1', modules: SERI_MODUL, lit: 1, tint: '#fff1b8'}, INTRO.d);
    s.at(INTRO.t + 1.4).sfx('pop', 0.4);
  }

  // ===================================================================== SATU: satu tabel, Jenis dropdown, opname
  {
    const tabelAt = t('satu', 'tabel', 0, -0.2);
    const jenisAt = t('satu', 'jenisnya', 0, -0.15);
    const opnameAt = t('satu', 'opname', 0, -0.15);
    cam(S.satu - 0.15, `${A}:A1:E12`, 0.01, 'atas', {zmaxP: 2.1});
    title(S.satu, jenisAt, ['Satu tabel saja'], ['satu'], 1, 'atas', 82);
    mark(tabelAt, jenisAt - 0.1, 'A1:E1', {color: LAV_LINE, fill: 'rgba(196,182,245,0.3)', w: 3, chip: 'semua di sini', chipAt: tabelAt + 0.25});
    // dropdown Jenis: bingkai C:F supaya daftar pilihan utuh
    cam(jenisAt - 0.1, `${A}:C1:F9`, 0.4, 'bawah', {zmaxP: 2.1});
    title(jenisAt, opnameAt, ['Masuk / Keluar'], ['masuk', 'keluar'], 4, 'bawah', 82);
    clickCell(jenisAt + 0.05, 'D3', 0.3);
    s.at(jenisAt + 0.45);
    ev('sheet.dropdown', {ref: 'D3', to: 'Masuk', options: ['Masuk', 'Keluar'], hoverAt: 30}, Math.max(1.2, opnameAt - jenisAt - 0.7));
    // opname 1 Des = baris Masuk pertama
    cam(opnameAt - 0.1, `${A}:C1:F12`, 0.4, 'atas', {zmaxP: 2.1});
    select(opnameAt - 0.1, IDLE);
    title(opnameAt, endOf('satu') + 0.1, ['Opname = masuk pertama'], ['opname'], 3, 'atas', 72);
    mark(opnameAt + 0.1, endOf('satu') + 0.2, 'D2:F12', {color: LAV_LINE, fill: 'rgba(196,182,245,0.25)', w: 3});
  }

  // ===================================================================== NAMA: XLOOKUP dari master
  {
    const xAt = t('nama', 'xlookup', 0, -0.15);
    cam(S.nama - 0.15, `${A}:B1:C4+${A}:formulatext`, 0.4, 'bawah', {zmaxP: 2.3});
    clickCell(S.nama - 0.05, 'C2', 0.3);
    title(S.nama, endOf('nama') + 0.1, ['Nama otomatis'], ['otomatis'], 2, 'bawah', 82);
    s.at(xAt);
    ev('sheet.fxmark', {marks: [{s: 'XLOOKUP', bg: LAVENDER}, {s: 'B2', bg: MINT}, {s: 'Master!B:B', bg: BUTTER}]}, endOf('nama') + 0.1 - xAt);
    void F_NAMA;
  }

  // ===================================================================== SUMIFS: tab Stok, masuk / keluar / stok
  const FX_TOP = 880;
  {
    const masukAt = t('sumifs', 'masuk', 0, -0.2);
    const sumAt = t('sumifs', 'sumifs', 0, -0.2);
    const jumlahAt = t('sumifs', 'jumlahkan', 0, -0.1);
    const kodeAt = t('sumifs', 'kodenya', 0, -0.1);
    const jenisAt = t('sumifs', 'jenisnya', 0, -0.1);
    const keluarAt = t('sumifs', 'keluar', 0, -0.2);
    const gantiAt = t('sumifs', 'ganti', 0, -0.1);
    const stokAt = t('sumifs', 'stok', 1, -0.2);
    select(S.sumifs - 0.2, IDLE);
    const inTab = goTab(S.sumifs, STOK);
    select(inTab + 0.01, IDLE);
    const zoneB = {y: 150, h: 620};
    cam(inTab + 0.05, `${A}:A1:E6`, 0.4, zoneB, {zmaxP: 2.1});
    title(S.sumifs, masukAt, ['Tab Stok'], ['stok'], 0, 'bawah', 82);
    // C2: SUMIFS masuk
    clickCell(masukAt - 0.1, 'C2', 0.25);
    const typeEnd = keluarAt - 0.25;
    s.at(sumAt);
    ev('sheet.type', {ref: 'C2', text: F_MASUK(2), typeD: F(Math.max(1.5, typeEnd - sumAt - 0.4))}, typeEnd - sumAt);
    title(masukAt, keluarAt - 0.05, ['SUMIFS dua syarat'], ['dua'], 1, 'bawah', 80);
    // kotak ketik C2 melebar ke kanan: bingkai ikut kotak ketik supaya rumus tidak terpotong
    cam(sumAt - 0.1, 'rect:735,300,515,190', 0.4, zoneB, {zmaxP: 2.0});
    s.at(sumAt).ev('qcard', {
      top: FX_TOP,
      size: 32,
      keep: true,
      show: ['select', 'where', 'group'],
      lines: [
        {text: '=SUMIFS(', clause: 'open'},
        {text: '  Transaksi!E:E;', clause: 'select', tag: 'jumlahkan Qty'},
        {text: '  Transaksi!B:B; A2;', clause: 'where', tag: 'kodenya ini'},
        {text: '  Transaksi!D:D; "Masuk"', clause: 'group', tag: 'jenisnya Masuk'},
        {text: ')', clause: 'close'},
      ],
      seq: [
        {clause: 'select', at: F(jumlahAt)},
        {clause: 'where', at: F(kodeAt)},
        {clause: 'group', at: F(jenisAt)},
      ],
    }, keluarAt - sumAt);
    // D2: rumus sama, hanya "Keluar" yang diketik
    clickCell(keluarAt - 0.05, 'D2', 0.25);
    s.at(gantiAt);
    ev('sheet.set', {ref: 'D2', text: F_MASUK(2)});
    s.at(gantiAt + 0.05);
    ev('sheet.type', {ref: 'D2', from: F_MASUK(2), text: F_KELUAR(2), typeD: F(0.6)}, Math.max(0.8, stokAt - gantiAt - 0.2));
    cam(keluarAt - 0.1, 'rect:800,300,515,190', 0.35, zoneB, {zmaxP: 2.0});
    s.at(gantiAt).ev('qcard', {
      top: FX_TOP,
      size: 32,
      show: ['select', 'where', 'order'],
      hi: 'order',
      lines: [
        {text: '=SUMIFS(', clause: 'open'},
        {text: '  Transaksi!E:E;', clause: 'select'},
        {text: '  Transaksi!B:B; A2;', clause: 'where'},
        {text: '  Transaksi!D:D; "Keluar"', clause: 'order', tag: 'ganti Keluar'},
        {text: ')', clause: 'close'},
      ],
    }, stokAt - gantiAt);
    title(keluarAt - 0.05, stokAt, ['Ganti: Keluar'], ['keluar'], 4, 'bawah', 82);
    // E2: masuk - keluar
    cam(stokAt - 0.1, `${A}:A1:E6`, 0.35, zoneB, {zmaxP: 2.1});
    clickCell(stokAt - 0.05, 'E2', 0.25);
    s.at(stokAt + 0.3);
    ev('sheet.type', {ref: 'E2', text: F_STOK(2), typeD: F(0.6)}, 0.9);
    title(stokAt, endOf('sumifs') + 0.1, ['Masuk − Keluar'], ['keluar'], 3, 'bawah', 82);
    mark(stokAt + 1.25, endOf('sumifs') + 0.2, 'C2:E2', {color: LAV_LINE, fill: 'rgba(196,182,245,0.25)', w: 3});
  }

  // ===================================================================== JAWAB: tarik ke bawah, cari gelas cup -> 182
  {
    const tarikAt = t('jawab', 'tarik', 0, -0.05);
    const seribuAt = t('jawab', 'seribu', 0, -0.15);
    const ketikAt = t('jawab', 'ketik', 0, -0.15);
    const angkaAt = t('jawab', 'seratus', 0, -0.2);
    cam(S.jawab - 0.1, TOP_AE, 0.4, 'atas', {zmaxP: 2.1});
    select(S.jawab - 0.05, 'C2', 'E2');
    s.at(tarikAt - 0.3).cur(`${A}:handle:E2`, 0.25);
    s.at(tarikAt - 0.02).click(0);
    s.at(tarikAt + 0.1).click(0);
    s.at(tarikAt + 0.12);
    for (const col of ['C', 'D', 'E']) ev('sheet.fill', {from: `${col}2`, to: `${col}${LAST_B}`}, 0.5);
    s.at(tarikAt + 0.7);
    ev('sheet.select', {a: 'C2', b: `E${LAST_B}`});
    title(tarikAt, ketikAt, ['Sekali tarik'], ['tarik'], 1, 'atas', 86);
    // seribu barang: gulir cepat lalu kembali
    scroll(seribuAt, scrollTo(600, 6), 0.7);
    scroll(seribuAt + 0.8, 0, 0.5);
    select(ketikAt - 0.3, IDLE);
    // kotak cari: bingkai E:G (Stok + kotak cari)
    cam(ketikAt - 0.2, `${A}:B1:G${ROW_GELAS_STOK + 1}`, 0.45, 'atas', {zmaxP: 2.0});
    clickCell(ketikAt + 0.05, 'G2', 0.25);
    const typeEnd = angkaAt - 0.05;
    s.at(ketikAt + 0.35);
    ev('sheet.type', {ref: 'G2', text: GELAS.kode, typeD: F(0.6)}, typeEnd - ketikAt - 0.35);
    s.at(typeEnd);
    ev('sheet.set', {ref: 'G3', text: F_CARI_NAMA});
    ev('sheet.set', {ref: 'G4', text: F_CARI_STOK, flash: true});
    s.at(typeEnd + 0.05).cur('rect:1300,900,1,1', 0.3);
    title(angkaAt, endOf('jawab') + 0.1, [`Gelas cup: ${ANGKA.gelas}`], [String(ANGKA.gelas)], 3, 'atas', 82);
    mark(angkaAt + 0.1, endOf('jawab') + 0.2, 'G4', {color: MINT_LINE, fill: 'rgba(160,225,195,0.3)', w: 3});
    mark(angkaAt + 0.3, endOf('jawab') + 0.2, `B${ROW_GELAS_STOK}:E${ROW_GELAS_STOK}`, {color: LAV_LINE, fill: 'rgba(196,182,245,0.25)', w: 3});
  }

  // ===================================================================== BUKTI: catat 20 keluar, stok langsung 162
  {
    const catatAt = t('bukti', 'catat', 0, -0.15);
    const stokAt = t('bukti', 'stoknya', 0, -0.2);
    const angkaAt = t('bukti', 'seratus', 0, -0.2);
    const inTab = goTab(S.bukti - 0.35, TRANS);
    scroll(inTab + 0.01, scrollTo(ROW_BANDUNG, 18), 0.01);
    cam(inTab + 0.05, `${A}:A${ROW_BANDUNG - 7}:E${ROW_BANDUNG}`, 0.35, 'atas', {zmaxP: 2.1});
    title(S.bukti, catatAt, ['Bandung ambil 20'], ['20'], 2, 'atas', 82);
    const R = ROW_BANDUNG;
    clickCell(catatAt - 0.3, `A${R}`, 0.2);
    s.at(catatAt - 0.05);
    ev('sheet.set', {ref: `A${R}`, text: tgl(BANDUNG.day), flash: true});
    s.at(catatAt + 0.15);
    ev('sheet.type', {ref: `B${R}`, text: BANDUNG.kode, typeD: F(0.4)}, 0.5);
    s.at(catatAt + 0.65);
    ev('sheet.set', {ref: `C${R}`, text: F_NAMA(R), flash: true});
    ev('sheet.set', {ref: `D${R}`, text: BANDUNG.jenis, flash: true});
    s.at(catatAt + 0.85);
    ev('sheet.type', {ref: `E${R}`, text: String(BANDUNG.qty), typeD: F(0.2)}, 0.3);
    s.at(catatAt + 1.2);
    ev('sheet.set', {ref: `F${R}`, text: BANDUNG.ket});
    mark(catatAt + 1.2, stokAt - 0.5, `A${R}:E${R}`, {color: PEACH_LINE, fill: 'rgba(255,200,175,0.25)', w: 3, chip: 'keluar 20', chipAt: catatAt + 1.3});
    title(catatAt, stokAt, ['Catat 1 baris'], ['1'], 4, 'atas', 86);
    const inStok = goTab(stokAt - 0.5, STOK);
    cam(inStok + 0.05, `${A}:B1:G${ROW_GELAS_STOK + 1}`, 0.35, 'atas', {zmaxP: 2.0});
    s.at(Math.max(inStok + 0.2, angkaAt - 0.3));
    ev('sheet.roll', {from: {G4: ANGKA.gelas}}, 0.8);
    title(stokAt, endOf('bukti') + 0.1, [`${ANGKA.gelas} → ${ANGKA.gelasBandung}`], [String(ANGKA.gelasBandung)], 3, 'atas', 86);
    mark(angkaAt + 0.4, endOf('bukti') + 0.2, 'G4', {color: MINT_LINE, fill: 'rgba(160,225,195,0.3)', w: 3});
  }

  // ===================================================================== PELAJARAN: layar diredupkan + dua kartu
  {
    const satuAt = t('pelajaran', 'satu', 0, -0.1);
    const sumAt = t('pelajaran', 'sumifs', 0, -0.25);
    const end = endOf('pelajaran') + 0.15;
    s.at(S.pelajaran - 0.1).ev('dim', {}, end - (S.pelajaran - 0.1));
    title(S.pelajaran, end, ['Stok ngga diketik'], ['diketik'], 1, 'atas', 82);
    s.at(satuAt).ev('lcard', {title: 'Satu tabel', icon: 'table', tint: [LAVENDER, SKY], top: 720}, end - satuAt);
    s.at(sumAt).ev('lcard', {title: 'Satu SUMIFS', icon: 'sigma', tint: [MINT, '#fff0b3'], top: 950}, end - sumAt);
  }

  // ===================================================================== CTA: cliffhanger tutup cup -64, Part 2, follow
  {
    const tutupAt = t('cta', 'tutup', 0, -0.2);
    const barangAt = t('cta', 'barang', 0, -0.1);
    const kenapaAt = t('cta', 'kenapa', 0, -0.15);
    const followAt = t('cta', 'follow', 0, -0.15);
    scroll(S.cta - 0.1, scrollTo(ROW_TUTUP_STOK, 8), 0.01);
    select(S.cta - 0.1, IDLE);
    cam(S.cta - 0.05, `${A}:A${ROW_TUTUP_STOK - 3}:E${ROW_TUTUP_STOK + 3}`, 0.5, 'atas', {zmaxP: 2.1});
    title(S.cta, barangAt, ['Tutup cup?'], ['tutup'], 2, 'atas', 86);
    mark(tutupAt, kenapaAt, `A${ROW_TUTUP_STOK}:E${ROW_TUTUP_STOK}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.32)', w: 3});
    mark(tutupAt + 0.3, kenapaAt, `E${ROW_TUTUP_STOK}`, {color: '#d93025', fill: 'rgba(217,48,37,0.12)', w: 3});
    title(barangAt, kenapaAt, ['Kok minus?'], ['minus'], 2, 'atas', 90);
    const end = END + HOLD;
    s.at(kenapaAt - 0.1).ev('dim', {}, end - (kenapaAt - 0.1));
    s.at(kenapaAt).ev('lcard', {title: 'Part 2', icon: 'next', tint: [PEACH, BUTTER], top: 760, w: 600, size: 96}, end - kenapaAt);
    title(kenapaAt, followAt, ['Jawabannya di'], ['jawabannya'], 3, 'atas', 82);
    title(followAt, end, ['Follow'], ['follow'], 1, 'atas', 96);
    s.at(followAt + 0.1).ev('lottie', {name: 'lonceng', x: 540, y: 1180, size: 220, loop: true}, end - (followAt + 0.1));
  }

  // ===================================================================== subtitle per kata
  const NUM: [string[], string][] = [
    [['dua', 'ribu', 'dua', 'puluh', 'enam'], '2026'],
    [['seribu', 'lima', 'ratus'], '1.500'],
    [['seratus', 'delapan', 'puluh', 'dua'], '182'],
    [['seratus', 'enam', 'puluh', 'dua'], '162'],
    [['enam', 'puluh', 'empat'], '64'],
    [['lima', 'belas'], '15'],
    [['dua', 'puluh'], '20'],
    [['xlookup'], 'XLOOKUP'],
  ];
  for (const k of KEYS) {
    for (const c of chunkWords(mergeWords(words(k), NUM), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'stokp1',
    name: 'D2P1 Stok sekarang berapa? Part 1 (satu tabel transaksi, SUMIFS masuk/keluar)',
    clock: 'Sel 16.40',
    locale: 'id',
    apps,
    windows,
    tail: -0.4,
    hideDock: true,
    formats: ['9x16'],
    layoutCheck: true,
    frameCheck: true,
    voice: KEYS.map((k) => ({file: `audio/stokp1/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const stokP1 = buildStokP1();
