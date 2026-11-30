// Episode D1 "Satu kode, satu barang" (naskah/d1-master-barang.md). Jalur D Gudang & Operasional, portrait saja.
// Dibuka LANGSUNG di Google Sheets (tanpa desktop). Master barang 1.000 baris dengan 30 baris duplikat yang benar-benar
// ada; satu meme (Minion bengong) setelah adegan tanya. Benang merah kode PK-001 (Gelas Cup di baris 7, Tutup Cup di
// baris 641): cek COUNTIF -> format bersyarat -> perbaiki lewat rumus (Ke-, Kode baru, tempel nilai) -> validasi rumus.
// Semua angka/nilai di layar dihitung mesin rumus (src/engine/formula.ts); data dibangkitkan di data.ts.
// Tata letak: tabel penuh -> judul ATAS; mengetik di sel/menu/panel -> judul BAWAH (kartu rumus di antara).
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, ZONE_P, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import vo from './vo.json';
import voice from './voice.json';
import {
  ADMIN,
  COBA,
  DUP,
  F_BARU,
  F_CARI,
  F_CEK,
  F_DUP,
  F_KE,
  KAT,
  KATEGORI,
  KODE_ADMIN_BETUL,
  KODE_KEMBAR,
  KODE_TUTUP_BARU,
  LAST,
  MASTER,
  ROW_ADMIN,
  ROW_COBA,
  ROW_GELAS,
  ROW_TUTUP,
  RULE_CF,
  RULE_DV,
  TABLE_NAME,
  BARANG,
  calcOf,
  kategoriCells,
  masterCells,
  pasteValues,
  rowOf,
  stageCells,
} from './data';

const A = 'sheets';
const LAVENDER = '#e4ddfb';
const LAV_LINE = '#7a5fd3';
const CORAL_LINE = '#f29b7b';
const BUTTER = '#ffe08a';
const MINT = '#d6f2e6';
const PEACH = '#ffd9c7';
const SKY = '#d4ecfb';
/** modul jalur D (nama dari path belajar), tanpa nomor */
const SERI_MODUL = ['Data Master', 'Stok masuk & keluar', 'Kartu stok', 'Titik pesan ulang', 'Purchase order'];
const GREEN_LINE = '#3fb47c';
const CORAL_FILL = '#ffd6cc';

// ---------- nilai yang tampil: dihitung mesin rumus ----------
export const GELAS = String(calcOf(stageCells()).value('B7'));
const CARI_SEBELUM = String(calcOf({...stageCells(), I2: KODE_KEMBAR}).value('I3'));
const CARI_SESUDAH = String(calcOf({...stageCells({tempel: true}), I2: KODE_TUTUP_BARU}).value('I3'));
if (CARI_SEBELUM !== GELAS || CARI_SESUDAH !== 'Tutup Cup 12 oz') throw new Error('pencarian kode tidak sesuai naskah');
if (DUP.sebelum !== 30 || DUP.sesudah !== 0) throw new Error(`duplikat ${DUP.sebelum} -> ${DUP.sesudah}, naskah: 30 -> 0`);
const PASTE = pasteValues();
if (PASTE[`A${ROW_TUTUP}`] !== KODE_TUTUP_BARU) throw new Error('kode baru tutup cup bukan PK-181');

// ---------- Google Sheets ----------
const NOMOR_STYLE = {align: 'center'} as const;
const masterTab: SheetTab = {
  name: MASTER,
  base: masterCells(),
  styles: [
    {range: 'A1:G1', style: {bold: true}},
    {range: 'E2:F2000', style: NOMOR_STYLE},
    {range: 'I1', style: {bold: true, bg: LAVENDER}},
    {range: 'I2', style: {bg: '#fff4c2'}},
    {range: 'I3', style: {bold: true}},
    {range: 'I5', style: {bold: true, bg: LAVENDER}},
    {range: 'I6', style: {bold: true, size: 15, align: 'center'}},
  ],
  cols: [84, 232, 132, 66, 62, 54, 92, 26, 176],
  defColW: 80,
};
const katTab: SheetTab = {name: KAT, base: kategoriCells(), styles: [{range: 'A1:C1', style: {bold: true}}], cols: [90, 150, 130], defColW: 80};

const KAT_CHIP: Record<string, string> = {'Biji Kopi': '#ffd9c7', 'Susu & Krimer': '#d4ecfb', 'Sirup & Saus': '#f8d7ea', Pemanis: '#fff0b3', 'Bubuk & Topping': '#e4ddfb', Kemasan: '#cdeedd', Alat: '#eef1f4', Kebersihan: '#ffe3c2'};
const SATUAN_CHIP: Record<string, string> = {Kg: '#ffd9c7', Liter: '#d4ecfb', Pak: '#cdeedd', Karton: '#ffe3c2', Botol: '#f8d7ea', Pcs: '#eef1f4'};

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Data Master Barang - Gudang Kopi Senja',
  tabs: [MASTER, KAT],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [masterTab, katTab],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  extItems: [],
  menuItems: {
    Edit: [{label: 'Undo'}, {label: 'Redo'}, {label: 'Cut'}, {label: 'Copy'}, {label: 'Paste'}, {label: 'Paste special', sub: true, children: ['Values only', 'Formulas only', 'Formatting only']}],
    Format: [{label: 'Theme'}, {label: 'Number'}, {label: 'Text'}, {label: 'Alignment'}, {label: 'Merge cells'}, {label: 'Convert to table'}, {label: 'Conditional formatting'}, {label: 'Alternating colors'}],
    Data: [{label: 'Sort sheet'}, {label: 'Sort range'}, {label: 'Create a filter'}, {label: 'Data validation'}, {label: 'Data cleanup'}, {label: 'Split text to columns'}],
  },
};

const apps: AppDef[] = [{id: A, type: 'sheets', cfg: sheetCfg}];
const windows: WindowDef[] = [
  {
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: {x: 460, y: 44, w: 1000, h: 1024},
    tabs: [{app: A, title: 'Data Master Barang - Google Sheets', url: 'docs.google.com/spreadsheets/d/1BaRaNg…/edit', icon: 'sheets.svg'}],
  },
];

// ---------- waktu adegan dari suara + meme ----------
export const KEYS = ['hook', 'tanya', 'cek', 'merah', 'ke', 'baru', 'tempel', 'rehook', 'aturan', 'tolak', 'dropdown', 'pelajaran', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** satu-satunya meme: setelah adegan tanya (berkas di public/, durasi = panjang potongan scripts/meme.mjs) */
export const MEMES: Partial<Record<Key, {name: string; src: string; d: number}>> = {
  tanya: {name: 'M1', src: 'video/meme/what.mp4', d: 1.02},
};
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {hook: 0.5, tanya: 0.4, cek: 0.9, merah: 2.0, ke: 1.8, baru: 6.2, tempel: 2.0, rehook: 0.8, aturan: 1.6, tolak: 1.4, dropdown: 0.8, pelajaran: 0.5};
const GAP = 0.3;
const MEME_IN = 0.12;
const MEME_OUT = 0.12;
/** intro seri sesudah meme (tanpa narasi) */
const INTRO_D = 3.4;
const LEAD = 0.3;
export const S = {} as Record<Key, number>;
export const M = {} as Record<string, {t: number; d: number}>;
/** intro seri Gudang & Operasional: mulai tepat sesudah layar meme */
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
const HOLD = 1.4;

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
const tEnd = (k: Key, kata: string, nth = 0, plus = 0): number => {
  const hit = words(k).filter((w) => clean(w.w) === clean(kata))[nth];
  if (!hit) throw new Error(`kata "${kata}" (ke-${nth}) tidak ada di adegan ${k}`);
  return S[k] + hit.t1 + plus;
};

// ---------- koordinat dunia area sel (jendela Chrome x 460, isi sheet mulai y 128; baris 25 px) ----------
const GX = 506;
const GY = 320;
/** posisi atas kartu rumus besar (di bawah tabel, di atas judul bawah 1150) */
const FX_TOP = 905;
/** sel terpilih saat tidak ada yang dikerjakan (di luar pandangan) */
const IDLE = 'L30';
/** jumlah baris yang tampil di jendela (gulir supaya baris `r` ada di baris ke-`n` dari atas) */
const scrollTo = (r: number, n = 6) => (r - 1 - n) * 25;
/** kotak dunia di sekitar baris yang digulir ke baris ke-n dari atas (kamera tidak terjepit tepi bawah jendela) */
const near = (n = 6) => `rect:506,${GY + 25 * (n - 3)},572,200`;

export const buildMaster = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);
  const title = (from: number, to: number, lines: string[], hi: string[], tint: number, pos: TitlePos | number, size?: number) =>
    s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: typeof pos === 'number' ? pos : TITLE_TOP[pos], pos: typeof pos === 'number' ? 'tengah' : pos, ...(size ? {size} : {})}, to - from);
  const cam = (at: number, target: string, d: number, zone: {y: number; h: number}, opts: Record<string, any> = {}) => s.at(at).cam(target, d, {zmaxP: 2.4, zminP: 1.9, ...opts, safeP: zone});
  /** tabel A:E di zona tengah (judul atas) */
  const camTable = (at: number, d = 0.45, target = `${A}:A1:E10`) => cam(at, target, d, ZONE_P.atas, {zminP: 1.9, zmaxP: 2.2});
  /** tabel di zona atas layar (judul bawah), kartu rumus besar di antara tabel dan judul */
  const camTableB = (at: number, target = `${A}:A1:E10`, d = 0.4) => cam(at, target, d, {y: 160, h: 600}, {zminP: 1.9, zmaxP: 2.0});
  const meme = (k: Key) => {
    const m = MEMES[k]!;
    s.at(M[m.name].t).ev('meme', {src: m.src}, M[m.name].d);
  };
  const mark = (from: number, to: number, range: string, p: {color: string; fill?: string; chip?: string; chipAt?: number; w?: number}) => {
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
  /** klik sel lalu pilih */
  const clickCell = (at: number, ref: string, move = 0.3) => {
    s.at(at).cur(`${A}:${ref}`, move).click(0);
    select(at + move, ref);
  };
  /** klik dua kali pegangan isi -> rumus terisi sampai baris terakhir */
  const dblFill = (at: number, col: string, d = 0.5) => {
    select(at - 0.35, `${col}2`);
    s.at(at - 0.32).cur(`${A}:handle:${col}2`, 0.25);
    s.at(at - 0.02).click(0.0);
    s.at(at + 0.1).click(0.0);
    s.at(at + 0.1);
    ev('sheet.fill', {from: `${col}2`, to: `${col}${LAST}`}, d);
    return at + 0.1 + d;
  };
  /** menu atas -> item (-> submenu); kembali ke waktu klik terakhir */
  const menuPick = (at: number, name: string, item: string, sub?: string) => {
    const tg = sub ? `${A}:menu:${name}+${A}:sub:${name}:${item}:${sub}` : `${A}:menu:${name}+${A}:item:${name}:${item}`;
    s.at(at).cam(tg, 0.4, {zminP: 1.9, zmaxP: 2.0, safeP: ZONE_P.bawah});
    s.at(at + 0.1).cur(`${A}:menu:${name}`, 0.3).click(0);
    s.at(at + 0.45);
    ev('sheet.menu', {name, item, sub, hoverAt: 14, subAt: 22, subHoverAt: 30}, sub ? 1.6 : 1.15);
    s.at(at + 0.85).cur(`${A}:item:${name}:${item}`, 0.3).click(sub ? 0 : 0);
    if (!sub) return at + 1.3;
    s.at(at + 1.3).cur(`${A}:sub:${name}:${item}:${sub}`, 0.28).click(0);
    return at + 1.7;
  };
  const goTab = (at: number, name: string) => {
    s.at(at).cam(`${A}:tab:${name}`, 0.35, {zminP: 1.9, safeP: ZONE_P.bawah});
    s.at(at + 0.05).cur(`${A}:tab:${name}`, 0.35).click(0.04);
    s.at(at + 0.45);
    ev('sheet.tab', {name});
    return at + 0.45;
  };

  // ===================================================================== HOOK: langsung di sheet, kode dicari, barang salah
  {
    s.at(0).open('chrome', 0.01);
    s.at(0).curSet('rect:1400,1000,1,1');
    ev('sheet.table', {range: `A1:E${LAST}`, name: TABLE_NAME});
    select(0, IDLE);
    camTable(0, 0.01);
    const bosAt = t('hook', 'bos', 0, -0.15);
    const typeAt = t('hook', 'ngetik', 0, 0.1);
    const gelasAt = t('hook', 'gelas', 0, -0.05);
    title(S.hook, bosAt, ['Opname Desember 2026'], ['2026'], 3, 'atas', 80);
    // kamera ke kotak cari di kanan; I2 diketik, I3 menjawab
    cam(bosAt, `${A}:I1:I6`, 0.5, ZONE_P.atas, {zminP: 1.9, zmaxP: 2.3});
    rest(bosAt + 0.25, `${A}:I2`, 0.35);
    s.at(typeAt - 0.1).click(0);
    select(typeAt - 0.05, 'I2');
    s.at(typeAt);
    ev('sheet.type', {ref: 'I2', text: KODE_KEMBAR, typeD: F(Math.max(0.5, gelasAt - typeAt - 0.45))}, gelasAt - typeAt);
    title(bosAt, gelasAt, ['Cari kodenya'], ['kodenya'], 1, 'bawah');
    title(gelasAt, endOf('hook') + 0.1, ['Kok gelas?'], ['gelas'], 2, 'bawah');
    mark(gelasAt + 0.1, endOf('hook') + 0.1, 'I3', {color: CORAL_LINE, fill: 'rgba(255,194,179,0.28)', w: 3, chip: 'tutup cup?', chipAt: gelasAt + 0.3});
  }

  // ===================================================================== TANYA: seribu baris, tiga puluh kembaran
  {
    const sw = (st: number) => st;
    const sibuAt = t('tanya', 'seribu', 0, -0.2);
    const tigaAt = t('tanya', 'tiga', 0, -0.1);
    const mauAt = t('tanya', 'mau', 0, -0.1);
    // data juga memuat I2/I3: ketikan sebelumnya sudah tersimpan
    title(S.tanya, mauAt, ['Kembar di seribu baris'], ['seribu'], 4, 'atas', 80);
    s.at(S.tanya - 0.1).cam('rect:506,320,572,300', 0.45, {zmaxP: 2.2, zminP: 1.9, safeP: ZONE_P.atas});
    s.at(S.tanya - 0.1).cur('rect:1000,760,1,1', 0.4);
    select(S.tanya - 0.05, IDLE);
    mark(t('tanya', 'dipakai', 0, -0.1), sibuAt + 0.8, `A${ROW_GELAS}`, {color: LAV_LINE, fill: 'rgba(196,182,245,0.35)', w: 3, chip: `${KODE_KEMBAR} Gelas`, chipAt: t('tanya', 'dipakai', 0, 0.1)});
    // gulir cepat sampai baris 641, lalu terus ke bawah (angka baris berlari)
    scroll(sibuAt, scrollTo(ROW_TUTUP, 5), tigaAt - sibuAt - 0.1);
    mark(tigaAt, endOf('tanya') + 0.2, `A${ROW_TUTUP}`, {color: LAV_LINE, fill: 'rgba(196,182,245,0.35)', w: 3, chip: `${KODE_KEMBAR} Tutup`, chipAt: tigaAt + 0.2});
    title(mauAt, endOf('tanya') + 0.04, ['Dicari satu-satu?'], ['satu-satu'], 2, 'atas', 80);
    scroll(mauAt, scrollTo(LAST, 8), endOf('tanya') - mauAt - 0.1);
    sw(0);
  }

  // ===== M1: Minion bengong =====
  meme('tanya');

  // ===================================================================== INTRO seri (sesudah meme, tanpa narasi)
  {
    s.at(INTRO.t).ev('kinbg', {}, INTRO.d + 0.1);
    s.at(INTRO.t).sfx('whoosh', 0.5);
    s.at(INTRO.t).ev('seri', {title: ['Gudang &', 'Operasional'], episode: 'Data Master untuk barang', modules: SERI_MODUL, lit: 0, tint: '#fff1b8'}, INTRO.d);
    s.at(INTRO.t + 1.55).sfx('pop', 0.4);
  }

  // ===================================================================== CEK: COUNTIF, seribu baris, hitung duplikat
  {
    const kolomAt = t('cek', 'kolom', 0, -0.2);
    const cekAt = t('cek', 'countif', 0, -0.25);
    const tarikAt = t('cek', 'tarik', 0, -0.1);
    const baris2At = t('cek', 'baris', 1, -0.1);
    const tigaAt = t('cek', 'tiga', 0, -0.05);
    // layar meme menutupi lompatan: gulir kembali ke atas
    s.at(M.M1.t + 0.2);
    ev('sheet.scroll', {top: 0}, 0.01);
    camTableB(S.cek - 0.1, `${A}:A1:E10`);
    clickCell(S.cek + 0.1, 'E2', 0.3);
    s.at(cekAt);
    ev('sheet.type', {ref: 'E2', text: F_CEK(2), typeD: F(Math.max(0.8, tarikAt - 0.5 - cekAt))}, tarikAt - 0.3 - cekAt);
    title(S.cek, tarikAt - 0.1, ['COUNTIF'], ['countif'], 0, 'bawah');
    s.at(cekAt).ev('fxparts', {
      top: FX_TOP,
      size: 40,
      label: 'rumus di E2',
      parts: [
        {s: '=COUNTIF(', at: F(cekAt + 0.1), bg: LAVENDER},
        {s: '$A$2:$A$2000', at: F(t('cek', 'hitung', 0, -0.05)), bg: BUTTER, tag: 'semua kode'},
        {s: '; '},
        {s: 'A2', at: F(t('cek', 'kode', 0, -0.05)), bg: MINT, tag: 'kode ini'},
        {s: ')'},
      ],
    }, tarikAt - 0.3 - cekAt);
    camTable(tarikAt - 0.3, 0.4, `${A}:C1:F10`);
    const done = dblFill(tarikAt, 'E', 0.5);
    title(tarikAt, baris2At - 0.1, ['Sekali klik', 'seribu baris'], ['seribu'], 1, 'atas', 76);
    rest(done + 0.1, `${A}:G11`, 0.3);
    select(done + 0.15, IDLE);
    // total baris duplikat di kanan
    const dupAt = t('cek', 'duplikat', 1, -0.15);
    cam(baris2At - 0.05, `${A}:I1:I6`, 0.5, ZONE_P.bawah, {zminP: 1.9, zmaxP: 2.3});
    s.at(dupAt - 0.05);
    ev('sheet.set', {ref: 'I5', text: 'Baris duplikat'});
    clickCell(dupAt + 0.1, 'I6', 0.3);
    s.at(dupAt + 0.35);
    ev('sheet.type', {ref: 'I6', text: F_DUP, typeD: F(Math.max(0.5, tigaAt - dupAt - 0.9))}, Math.max(0.7, tigaAt - dupAt - 0.5));
    title(baris2At, tEnd('cek', 'puluh', 0, 0.3), ['Baris duplikat'], ['duplikat'], 3, 'bawah');
    mark(tigaAt + 0.1, endOf('cek') + 0.2, 'I6', {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3, chip: `${DUP.sebelum} duplikat`, chipAt: tigaAt + 0.25});
    kolomAt;
  }

  // ===================================================================== MERAH: format bersyarat, rumus kustom
  {
    const formatAt = t('merah', 'format', 0, -0.2);
    const kustomAt = t('merah', 'kustom', 0, -0.2);
    const kaloAt = t('merah', 'kalo', 0, -0.2);
    const merahAt = t('merah', 'merah', 0, -0.1);
    camTable(S.merah - 0.05, 0.4);
    select(S.merah, 'A2', `E${LAST}`);
    title(S.merah, formatAt, ['Biar kelihatan'], ['kelihatan'], 2, 'atas', 80);
    const panelAt = menuPick(formatAt - 0.1, 'Format', 'Conditional formatting');
    ev('sheet.cfpanel', {id: 'r1', noOut: true}, endOf('merah') - 0.6 - panelAt);
    s.at(panelAt).cam(`${A}:cfhead:540`, 0.45, {zminP: 1.9, zmaxP: 2.1, safeP: ZONE_P.bawah});
    ev('sheet.cf', {id: 'r1', field: 'range', text: `A2:E2000`}, 0.05);
    title(panelAt, kaloAt, ['Custom formula'], ['custom'], 1, 'bawah', 80);
    s.at(kustomAt - 0.3).cur(`${A}:cfcond`, 0.25).click(0);
    s.at(kustomAt);
    ev('sheet.cfdrop', {id: 'r1', pick: 'Custom formula is', value: '', hoverAt: 14}, 0.75);
    s.at(kustomAt + 0.5).cur(`${A}:cfitem:Custom formula is`, 0.22).click(0);
    s.at(kaloAt - 0.4).cur(`${A}:cfvalue`, 0.25).click(0);
    s.at(kaloAt - 0.1);
    ev('sheet.cf', {id: 'r1', field: 'value', from: '', text: RULE_CF, typeD: F(Math.max(0.6, merahAt - kaloAt))}, merahAt + 0.2 - kaloAt + 0.1);
    s.at(kaloAt - 0.05).ev('fxparts', {
      top: 1010,
      size: 34,
      label: 'aturan kustom',
      parts: [
        {s: '=COUNTIF(', at: F(kaloAt + 0.05), bg: LAVENDER},
        {s: '$A$2:$A$2000', at: F(kaloAt + 0.35), bg: BUTTER, tag: 'semua kode'},
        {s: '; '},
        {s: '$A2', at: F(kaloAt + 0.7), bg: MINT, tag: 'kode baris ini'},
        {s: ')>1', at: F(merahAt - 0.3), bg: PEACH, tag: 'lebih dari satu'},
      ],
    }, merahAt + 0.5 - (kaloAt - 0.05));
    s.at(merahAt + 0.35).cur(`${A}:cfsw:${CORAL_FILL}`, 0.001);
    s.at(merahAt + 0.2).cur(`${A}:cffill`, 0.25).click(0);
    s.at(merahAt + 0.5);
    ev('sheet.cfpalette', {id: 'r1', pick: CORAL_FILL, hoverAt: 12}, 0.7);
    s.at(merahAt + 0.85).cur(`${A}:cfsw:${CORAL_FILL}`, 0.22).click(0);
    s.at(merahAt + 1.25).cur(`${A}:cfdone`, 0.25).click(0);
    s.at(merahAt + 1.35);
    ev('sheet.cfpress', {btn: 'done'}, 0.25);
    // tabel menjadi merah di baris-baris kembar; gulir sebentar ke baris 641
    const back = merahAt + 1.7;
    camTable(back, 0.4);
    select(back, IDLE);
    title(back + 0.5, endOf('merah') + 0.2, ['Kembar = merah'], ['merah'], 3, 'atas');
    scroll(back + 0.4, scrollTo(ROW_TUTUP, 5), 0.6);
  }

  // ===================================================================== KE: kolom "Ke-" (kemunculan ke berapa)
  {
    const keAt = t('ke', 'ke', 0, -0.05);
    const kaliAt = t('ke', 'keberapa', 0, -0.1);
    s.at(S.ke - 0.2);
    ev('sheet.scroll', {top: 0}, 0.3);
    camTableB(S.ke - 0.2, `${A}:D1:G10`);
    title(S.ke, keAt, ['Betulin pakai rumus'], ['rumus'], 4, 'bawah', 80);
    s.at(S.ke + 0.15);
    ev('sheet.set', {ref: 'F1', text: 'Ke-'});
    ev('sheet.format', {range: 'F1', style: {bold: true}});
    clickCell(S.ke + 0.2, 'F2', 0.3);
    s.at(keAt);
    ev('sheet.type', {ref: 'F2', text: F_KE(2), typeD: F(Math.max(0.6, kaliAt - keAt - 0.4))}, kaliAt - keAt + 0.1);
    title(keAt, endOf('ke') + 0.1, ['Muncul ke berapa?'], ['berapa'], 1, 'bawah', 76);
    s.at(keAt).ev('fxparts', {
      top: FX_TOP,
      size: 40,
      label: 'rumus di F2',
      parts: [
        {s: '=COUNTIF(', at: F(keAt + 0.05), bg: LAVENDER},
        {s: '$A$2:A2', at: F(t('ke', 'muncul', 0, -0.1)), bg: BUTTER, tag: 'dari atas sampai sini'},
        {s: '; '},
        {s: 'A2', at: F(t('ke', 'kode', 0, -0.1)), bg: MINT, tag: 'kode ini'},
        {s: ')'},
      ],
    }, kaliAt + 0.2 - keAt);
    const done = dblFill(kaliAt + 0.55, 'F', 0.45);
    select(done + 0.05, IDLE);
    camTable(done + 0.05, 0.4, `${A}:C1:G10`);
    title(done + 0.05, endOf('ke') + 0.2, ['15 kali muncul ke-2'], ['ke-2'], 3, 'atas', 74);
    // F di baris 641 bernilai 2 (jelas): gulir ke sana
    scroll(done + 0.2, scrollTo(ROW_TUTUP, 5), Math.max(0.5, endOf('ke') - done - 0.5));
    mark(done + 0.8, endOf('ke') + 0.2, `F${ROW_TUTUP}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3, chip: 'kedua', chipAt: done + 0.95});
  }

  // ===================================================================== BARU: kolom Kode baru (rumus nomor terakhir + urutan duplikat)
  {
    const terakhirAt = t('baru', 'terakhir', 0, -0.2);
    const tambahAt = t('baru', 'ditambah', 0, -0.1);
    // tab Kategori sekilas: nomor terakhir PK = 180
    s.at(S.baru - 0.1);
    ev('sheet.scroll', {top: 0}, 0.3);
    const tabIn = goTab(S.baru, KAT);
    cam(tabIn, `${A}:A1:C9`, 0.4, ZONE_P.atas, {zminP: 1.9, zmaxP: 2.2});
    title(S.baru + 0.3, terakhirAt + 0.9, ['Tab Kategori'], ['kategori'], 2, 'atas');
    mark(terakhirAt, terakhirAt + 1.8, 'C7', {color: LAV_LINE, fill: 'rgba(196,182,245,0.4)', w: 3, chip: 'PK 180', chipAt: terakhirAt + 0.15});
    const back = goTab(Math.max(tambahAt + 0.3, terakhirAt + 1.6), MASTER);
    // G2 diketik pelan, kartu rumus lima baris menyala bagian demi bagian
    camTableB(back, `${A}:D1:G10`);
    s.at(back + 0.05);
    ev('sheet.set', {ref: 'G1', text: 'Kode baru'});
    ev('sheet.format', {range: 'G1', style: {bold: true}});
    clickCell(back + 0.1, 'G2', 0.3);
    const gType = back + 0.55;
    const span = 3.0;
    const gEnd = gType + span;
    s.at(gType);
    ev('sheet.type', {ref: 'G2', text: F_BARU(2), typeD: F(span - 0.3)}, span);
    title(back + 0.1, gEnd + 0.1, ['Kode baru otomatis'], ['otomatis'], 1, 'bawah', 76);
    const q = (x: number) => F(gType + span * x);
    s.at(gType).ev('fxparts', {
      top: 770,
      size: 30,
      label: 'rumus di G2',
      parts: [
        {s: '=IF(F2=1; A2;', at: q(0.0), bg: LAVENDER, tag: 'yang pertama dibiarkan'},
        {s: '\n'},
        {s: '   LEFT(A2;3)', at: q(0.3), bg: BUTTER, tag: 'awalan PK-'},
        {s: '&TEXT('},
        {s: '\n'},
        {s: '   XLOOKUP(LEFT(A2;2); Kategori!A:A; Kategori!C:C)', at: q(0.5), bg: MINT, tag: 'nomor terakhir'},
        {s: '\n'},
        {s: '   +COUNTIFS($A$2:A2; LEFT(A2;2)&"*"; ...)', at: q(0.75), bg: PEACH, tag: 'urutan duplikat'},
        {s: '\n'},
        {s: '   ; "000"))', at: q(0.9), bg: SKY, tag: 'tiga digit'},
      ],
    }, gEnd + 0.2 - gType);
    const filled = dblFill(gEnd + 0.4, 'G', 0.45);
    select(filled + 0.05, IDLE);
    camTable(filled + 0.05, 0.4, `${A}:C1:G10`);
    title(filled + 0.05, endOf('baru') + 0.1, ['Duplikat dapat nomor baru'], ['baru'], 3, 'atas', 74);
    scroll(filled + 0.2, scrollTo(ROW_TUTUP, 5), 0.5);
    mark(filled + 0.8, endOf('baru') + 0.2, `G${ROW_TUTUP}`, {color: GREEN_LINE, fill: 'rgba(160,225,195,0.35)', w: 3, chip: KODE_TUTUP_BARU, chipAt: filled + 0.95});
  }

  // ===================================================================== TEMPEL: salin, tempel nilai, duplikat nol, bos nyari
  {
    const duplikatAt = t('tempel', 'duplikat', 0, -0.1);
    const nyariAt = t('tempel', 'nyari', 0, -0.15);
    s.at(S.tempel - 0.25);
    ev('sheet.scroll', {top: 0}, 0.25);
    select(S.tempel + 0.05, 'G2', `G${LAST}`);
    camTableB(S.tempel - 0.2, `${A}:D1:G10`);
    title(S.tempel, S.tempel + 2.0, ['Salin, tempel nilai'], ['nilai'], 0, 'bawah', 76);
    const pasted = menuPick(S.tempel + 0.3, 'Edit', 'Paste special', 'Values only');
    s.at(pasted - 0.05);
    ev('sheet.pastevalues', {values: PASTE});
    select(pasted, 'A2');
    // merah hilang, duplikat 30 -> 0
    const nolView = Math.max(duplikatAt - 0.1, pasted + 0.15);
    camTable(pasted + 0.1, 0.4, `${A}:A1:E10`);
    title(pasted + 0.1, nolView, ['Merahnya hilang'], ['hilang'], 3, 'atas', 80);
    cam(nolView, `${A}:I1:I6`, 0.45, ZONE_P.atas, {zminP: 1.9, zmaxP: 2.3});
    s.at(nolView);
    ev('sheet.roll', {from: {I6: DUP.sebelum}}, 0.7);
    title(nolView + 0.05, nyariAt - 0.15, ['Duplikat 0'], ['0'], 3, 'atas', 90);
    mark(nolView + 0.6, nyariAt, 'I6', {color: GREEN_LINE, fill: 'rgba(160,225,195,0.35)', w: 3, chip: 'nol', chipAt: nolView + 0.8});
    // bos nyari PK-181 -> Tutup Cup 12 oz
    s.at(nyariAt - 0.35).cur(`${A}:I2`, 0.3).click(0);
    select(nyariAt - 0.05, 'I2');
    s.at(nyariAt);
    ev('sheet.type', {ref: 'I2', from: KODE_KEMBAR, text: KODE_TUTUP_BARU, typeD: F(0.5)}, 0.8);
    title(nyariAt, endOf('tempel') + 0.2, [CARI_SESUDAH], ['tutup'], 2, 'atas', 76);
    mark(nyariAt + 0.85, endOf('tempel') + 0.3, 'I3', {color: GREEN_LINE, fill: 'rgba(160,225,195,0.35)', w: 3, chip: 'ketemu', chipAt: nyariAt + 1.0});
  }

  // ===================================================================== REHOOK: kode berspasi lolos
  {
    const spasiAt = t('rehook', 'spasi', 0, -0.1);
    const cekAt = t('rehook', 'cek', 0, -0.05);
    const padahalAt = t('rehook', 'padahal', 0, -0.1);
    s.at(S.rehook - 0.5);
    ev('sheet.scroll', {top: scrollTo(ROW_ADMIN, 6)}, 0.3);
    ev('sheet.select', {a: IDLE});
    cam(S.rehook - 0.15, near(), 0.5, ZONE_P.atas, {zmaxP: 2.4, zminP: 1.9});
    // baris baru di bawah tabel
    s.at(S.rehook + 0.1);
    ev('sheet.table', {range: `A1:E${ROW_ADMIN}`, name: TABLE_NAME, silent: true});
    ev('sheet.set', {ref: `B${ROW_ADMIN}`, text: ADMIN.nama});
    ev('sheet.set', {ref: `C${ROW_ADMIN}`, text: ADMIN.kategori});
    ev('sheet.set', {ref: `D${ROW_ADMIN}`, text: ADMIN.satuan});
    title(S.rehook, spasiAt, ['Besoknya'], ['besoknya'], 3, 'atas');
    clickCell(spasiAt - 0.1, `A${ROW_ADMIN}`, 0.3);
    s.at(spasiAt + 0.25);
    ev('sheet.type', {ref: `A${ROW_ADMIN}`, text: ADMIN.kode, typeD: F(0.6)}, 0.9);
    s.at(spasiAt + 1.2);
    ev('sheet.spaces', {refs: [`A${ROW_ADMIN}`]}, endOf('rehook') + 0.4 - (spasiAt + 1.2));
    ev('sheet.set', {ref: `E${ROW_ADMIN}`, text: F_CEK(ROW_ADMIN)});
    title(spasiAt + 0.3, cekAt, ['Spasi nyasar'], ['spasi'], 2, 'atas', 84);
    title(cekAt, padahalAt, ['Cek bilang 1'], ['1'], 3, 'atas', 84);
    mark(cekAt, padahalAt, `E${ROW_ADMIN}`, {color: GREEN_LINE, fill: 'rgba(160,225,195,0.35)', w: 3});
    title(padahalAt, endOf('rehook') + 0.2, ['Padahal kembar'], ['kembar'], 2, 'atas', 84);
    mark(padahalAt, endOf('rehook') + 0.3, `A${ROW_ADMIN}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.3)', w: 3, chip: `${KODE_TUTUP_BARU}␣`, chipAt: padahalAt + 0.2});
  }

  // ===================================================================== ATURAN: validasi rumus kustom + TRIM
  {
    const dataAt = t('aturan', 'data', 0, -0.2);
    const customAt = t('aturan', 'custom', 0, -0.1);
    const kodeAt = t('aturan', 'kode', 0, -0.1);
    const sekaliAt = t('aturan', 'sekali', 0, -0.05);
    const trimAt = t('aturan', 'trimnya', 0, -0.2);
    const pilihAt = t('aturan', 'pilih', 0, -0.1);
    s.at(S.aturan - 0.15);
    ev('sheet.scroll', {top: 0}, 0.3);
    camTable(S.aturan - 0.15, 0.4);
    select(S.aturan, 'A2', 'A2000');
    title(S.aturan, dataAt, ['Jaga dari awal'], ['awal'], 1, 'atas', 80);
    const menuEnd = menuPick(dataAt - 0.1, 'Data', 'Data validation');
    const rows: [string, string][] = [['Apply to range', `'${MASTER}'!A2:A2000`], ['Criteria', 'Custom formula is'], ['If the data is invalid', 'Reject the input']];
    s.at(menuEnd - 0.1).cam('rect:1120,262,340,260', 0.45, {zminP: 1.9, zmaxP: 2.1, safeP: ZONE_P.bawah});
    ev('sheet.panel', {title: 'Data validation rules', rows}, endOf('aturan') - 0.3 - (menuEnd - 0.1));
    title(menuEnd, kodeAt, ['Custom formula'], ['custom'], 4, 'bawah', 80);
    // kartu rumus per baris: label di kanan tiap baris (tidak saling menimpa), menyala saat kata terkait diucapkan
    s.at(kodeAt - 0.1).ev('qcard', {
      top: 975,
      size: 30,
      keep: true,
      show: ['where', 'group'],
      lines: [
        {text: '=AND(', clause: 'open'},
        {text: '  COUNTIF($A$2:$A$2000; A2)=1;', clause: 'where', tag: 'sekali saja'},
        {text: '  A2=TRIM(A2)', clause: 'group', tag: 'tanpa spasi'},
        {text: ')', clause: 'close'},
      ],
      seq: [
        {clause: 'where', at: F(sekaliAt)},
        {clause: 'group', at: F(trimAt)},
      ],
    }, pilihAt - 0.15 - (kodeAt - 0.1));
    s.at(pilihAt - 0.1).cur(`${A}:panelhead`, 0.3).click(0);
    title(pilihAt, endOf('aturan') + 0.2, ['Reject the input'], ['reject'], 2, 'bawah', 80);
    s.at(endOf('aturan') - 0.4);
    ev('sheet.validate', {range: 'A2:A2000', kind: 'custom', formula: RULE_DV});
  }

  // ===================================================================== TOLAK: ketik ulang, ditolak
  {
    const ketikAt = t('tolak', 'ketik', 0, 0.1);
    const tolak1 = t('tolak', 'ditolak', 0, -0.25);
    const spasiAt = t('tolak', 'spasi', 0, -0.1);
    const tolak2 = t('tolak', 'ditolak', 1, -0.25);
    const masukAt = t('tolak', 'dua', 0, -0.2);
    s.at(S.tolak - 0.5);
    ev('sheet.scroll', {top: scrollTo(ROW_COBA, 6)}, 0.3);
    cam(S.tolak - 0.15, near(), 0.45, ZONE_P.atas, {zmaxP: 2.4, zminP: 1.9});
    select(S.tolak - 0.1, IDLE);
    title(S.tolak, tolak1, ['Ketik ulang'], ['ketik'], 0, 'atas', 84);
    clickCell(ketikAt - 0.3, `A${ROW_COBA}`, 0.3);
    s.at(ketikAt);
    ev('sheet.type', {ref: `A${ROW_COBA}`, text: 'PK-181', cancel: true, typeD: F(0.5)}, tolak1 - ketikAt + 0.1);
    s.at(tolak1);
    ev('sheet.dialog', {title: 'There was a problem', text: 'Kode PK-181 sudah dipakai.'}, spasiAt - tolak1 - 0.05);
    s.at(tolak1 - 0.05).cam(`${A}:dialogbox`, 0.4, {zmaxP: 2.2, zminP: 1.9, safeP: ZONE_P.bawah});
    title(tolak1, spasiAt, ['Ditolak'], ['ditolak'], 3, 'bawah', 90);
    s.at(spasiAt - 0.5).cur(`${A}:dialog`, 0.3).click(0.04);
    // coba lagi dengan spasi
    s.at(spasiAt - 0.02).cam(near(), 0.3, {zmaxP: 2.4, zminP: 1.9, safeP: ZONE_P.atas});
    clickCell(spasiAt + 0.05, `A${ROW_COBA}`, 0.25);
    s.at(spasiAt + 0.2);
    ev('sheet.type', {ref: `A${ROW_COBA}`, text: `PK-181 `, cancel: true, typeD: F(0.4)}, tolak2 - spasiAt - 0.2 + 0.1);
    s.at(tolak2);
    ev('sheet.dialog', {title: 'There was a problem', text: 'Kode tidak boleh berspasi.'}, masukAt - tolak2 - 0.35);
    s.at(tolak2 - 0.05).cam(`${A}:dialogbox`, 0.4, {zmaxP: 2.2, zminP: 1.9, safeP: ZONE_P.bawah});
    title(tolak2, masukAt - 0.3, ['Ditolak juga'], ['juga'], 3, 'bawah', 90);
    s.at(masukAt - 0.8).cur(`${A}:dialog`, 0.3).click(0.04);
    // admin membetulkan A1002, A1003 diisi PK-182 (diterima)
    s.at(masukAt - 0.25);
    ev('sheet.set', {ref: `A${ROW_ADMIN}`, text: KODE_ADMIN_BETUL, flash: true});
    cam(masukAt - 0.25, near(), 0.35, ZONE_P.atas, {zmaxP: 2.4, zminP: 1.9});
    clickCell(masukAt - 0.15, `A${ROW_COBA}`, 0.25);
    s.at(masukAt + 0.15);
    ev('sheet.type', {ref: `A${ROW_COBA}`, text: COBA.kode, typeD: F(0.5)}, 0.8);
    s.at(masukAt + 1.0);
    ev('sheet.set', {ref: `B${ROW_COBA}`, text: COBA.nama});
    ev('sheet.set', {ref: `C${ROW_COBA}`, text: COBA.kategori});
    ev('sheet.set', {ref: `D${ROW_COBA}`, text: COBA.satuan});
    title(masukAt, endOf('tolak') + 0.2, ['PK-182 masuk'], ['masuk'], 1, 'atas', 84);
    mark(masukAt + 1.0, endOf('tolak') + 0.3, `A${ROW_COBA}`, {color: GREEN_LINE, fill: 'rgba(160,225,195,0.35)', w: 3});
  }

  // ===================================================================== DROPDOWN: kategori dan satuan
  {
    const kategoriAt = t('dropdown', 'kategori', 0, -0.1);
    s.at(S.dropdown - 0.15);
    ev('sheet.scroll', {top: 0}, 0.3);
    camTable(S.dropdown - 0.15, 0.4, `${A}:A1:E10`);
    select(S.dropdown, IDLE);
    title(S.dropdown, endOf('dropdown') + 0.2, ['Pilih, jangan ngetik'], ['pilih'], 4, 'atas', 80);
    s.at(kategoriAt);
    ev('sheet.validate', {range: 'C2:C2000', kind: 'list', options: KATEGORI.map((k) => k.nama), colors: KAT_CHIP});
    s.at(t('dropdown', 'satuan', 0, -0.1));
    ev('sheet.validate', {range: 'D2:D2000', kind: 'list', options: Object.keys(SATUAN_CHIP), colors: SATUAN_CHIP});
  }

  // ===================================================================== PELAJARAN: tiga lapis (latar krem)
  {
    const bg = S.pelajaran - 0.15;
    s.at(bg).ev('kinbg', {}, endOf('pelajaran') + 0.3 - bg);
    title(S.pelajaran, endOf('pelajaran') + 0.3, ['Satu kode, satu barang'], ['satu'], 1, 'atas', 76);
    const cekAt = t('pelajaran', 'cek', 0, -0.1);
    const tandaiAt = t('pelajaran', 'tandai', 0, -0.1);
    const tolakAt = t('pelajaran', 'tolak', 0, -0.1);
    const end = endOf('pelajaran') + 0.25;
    s.at(cekAt).ev('kin', {lines: ['Cek'], hi: {cek: '#c8efdc'}, size: 190, top: 560}, tandaiAt - cekAt);
    s.at(tandaiAt).ev('kin', {lines: ['Tandai'], hi: {tandai: '#ffd3bf'}, size: 190, top: 560}, tolakAt - tandaiAt);
    s.at(tolakAt).ev('kin', {lines: ['Tolak'], hi: {tolak: '#d9d2fa'}, size: 190, top: 560}, end - tolakAt);
    s.at(t('pelajaran', 'tempelan', 0, -0.1)).ev('kin', {lines: [{t: 'jaga warna merahnya', s: 76}], hi: {merahnya: '#ffe08a'}, top: 900}, end - t('pelajaran', 'tempelan', 0, -0.1));
  }

  // ===================================================================== CTA: next stok
  {
    const bg = S.cta - 0.1;
    const nextAt = t('cta', 'stok', 0, -0.1);
    const followAt = t('cta', 'follow', 0, -0.1);
    s.at(bg).ev('kinbg', {}, END + HOLD - bg);
    title(S.cta, followAt, ['Next: stok'], ['stok'], 3, 'atas');
    title(followAt, END + HOLD, ['Follow'], ['follow'], 2, 'atas');
    s.at(nextAt).ev('kin', {lines: ['Stok', 'sekarang', 'berapa?'], hi: {berapa: '#ffe08a'}, size: 150, top: 520}, followAt - nextAt);
    s.at(followAt + 0.1).ev('lottie', {name: 'lonceng', x: 540, y: 1000, size: 220, loop: true}, END + HOLD - (followAt + 0.1));
  }

  // ===================================================================== subtitle per kata
  const NUM: [string[], string][] = [
    [['dua', 'ribu', 'dua', 'puluh', 'enam'], '2026'],
    [['pk', 'nol', 'nol', 'satu'], 'PK-001'],
    [['pk', 'satu', 'delapan', 'satu'], 'PK-181'],
    [['pk', 'satu', 'delapan', 'dua'], 'PK-182'],
    [['tiga', 'puluh'], '30'],
  ];
  for (const k of KEYS) {
    for (const c of chunkWords(mergeWords(words(k), NUM), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'master',
    name: 'D1 Satu kode, satu barang (master barang: COUNTIF, format bersyarat, rumus perbaikan, validasi rumus kustom)',
    clock: 'Sel 08.30',
    locale: 'id',
    apps,
    windows,
    tail: -0.4,
    hideDock: true,
    formats: ['9x16'],
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/master/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const master = buildMaster();
// referensi agar impor tidak dianggap tak terpakai oleh uji tipe
void BARANG;
void rowOf;
void PEACH;
void TITLE_TOP;
