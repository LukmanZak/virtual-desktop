// Episode L1-5 "Satu rumus pengganti filter, sort, dan rekap" (naskah/l1-5-query.md). Seri Fondasi Kerja, portrait saja.
// Suara Achird per adegan (voice.json -> public/audio/query/vo + vo.json); empat sisipan meme (public/video/meme, dibuat
// scripts/meme.mjs) memotong narasi di jeda kalimat: selama meme narasi diam dan suara klip yang terdengar. Layar meme
// polos (latar hitam, tanpa tulisan, tanpa transisi/SFX). Data yang ditunjuk narasi diberi sorotan SVG (sheet.mark).
// Benang merah: sel A1 tab Laporan = error -> 5 menu semua cabang -> Jakarta Oktober -> urut terbesar -> data 31 Okt
// ditempel -> Matcha Latte menyalip Americano. Semua angka dihitung mesin rumus (QUERY, src/engine/query.ts).
// Tata letak saat rumus dibangun (adegan select..urut): judul satu baris di ATAS, sel laporan di tengah (BUILD), kartu
// rumus multi-baris (qcard) di bawah, subtitle paling bawah; test/layout.test.ts memeriksa ketiganya tidak bertumpuk.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, ZONE_P, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import vo from './vo.json';
import voice from './voice.json';
import {CARD_LINES, DATA, LAPORAN, LAST_PAGI, LAST_SORE, OPEN, clausesAt, dataCells, expected, formula, soreCells, type QStage} from './data';

const A = 'sheets';
const LAVENDER = '#e4ddfb';
const MINT = '#d6f2e6';

// ---------- Google Sheets ----------
const dataTab: SheetTab = {
  name: DATA,
  base: dataCells(),
  pastes: {sore: soreCells()},
  styles: [
    {range: `E2:E${LAST_SORE}`, style: {fmt: 'int'}},
    {range: `H2:H${LAST_SORE}`, style: {fmt: 'int'}},
  ],
  cols: [92, 96, 60, 106, 70, 64, 60, 96],
  defColW: 80,
};
const lapTab: SheetTab = {
  name: LAPORAN,
  late: true,
  base: {},
  styles: [
    {range: 'A1:B1', style: {bold: true}},
    {range: 'B2:B20', style: {fmt: 'int'}},
  ],
  cols: [150, 140],
  defColW: 80,
};

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Penjualan Kopi Senja 2026',
  tabs: [DATA, LAPORAN],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [dataTab, lapTab],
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
    tabs: [{app: A, title: 'Penjualan Kopi Senja 2026 - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KoPiSeNjA…/edit', icon: 'sheets.svg'}],
  },
];

// ---------- waktu adegan dari suara + meme ----------
export const KEYS = ['hook', 'hook2', 'tanya', 'select', 'rehook', 'rehook2', 'where', 'urut', 'berubah', 'berubah2', 'pelajaran', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** meme setelah adegan suara: berkas (public/), durasi (detik, = panjang potongan scripts/meme.mjs) */
export const MEMES: Partial<Record<Key, {name: string; src: string; d: number}>> = {
  hook: {name: 'M1', src: 'video/meme/office.mp4', d: 2.65},
  rehook: {name: 'M2', src: 'video/meme/facepalm.mp4', d: 2.0},
  urut: {name: 'M3', src: 'video/meme/moments.mp4', d: 1.86},
  berubah: {name: 'M4', src: 'video/meme/wow.mp4', d: 3.55},
};
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {hook2: 0.3, select: 0.2, rehook2: 0.5, where: 0.6, urut: 0.7, berubah: 0.3, berubah2: 0.5, pelajaran: 0.4};
const GAP = 0.3;
/** jeda di sekitar meme: potongan cepat setelah kalimat terakhir, lalu narasi langsung lanjut */
const MEME_IN = 0.12;
const MEME_OUT = 0.12;
const LEAD = 0.3;
export const S = {} as Record<Key, number>;
export const M = {} as Record<string, {t: number; d: number}>;
{
  let cursor = LEAD;
  for (const k of KEYS) {
    S[k] = cursor;
    cursor += dur(k) + (PAD[k] ?? 0);
    const m = MEMES[k];
    if (m) {
      M[m.name] = {t: cursor + MEME_IN, d: m.d};
      cursor += MEME_IN + m.d + MEME_OUT;
    } else cursor += GAP;
  }
}
const endOf = (k: Key) => S[k] + dur(k) + (PAD[k] ?? 0);
const END = endOf('cta');
/** CTA (latar krem, judul) bertahan melewati frame terakhir: animasi keluarnya tidak pernah tampil */
const HOLD = 1.5;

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
/** akhir kata ke-`nth` */
const tEnd = (k: Key, kata: string, nth = 0, plus = 0): number => {
  const hit = words(k).filter((w) => clean(w.w) === clean(kata))[nth];
  if (!hit) throw new Error(`kata "${kata}" (ke-${nth}) tidak ada di adegan ${k}`);
  return S[k] + hit.t1 + plus;
};

// ---------- tata letak saat rumus dibangun ----------
/** kartu rumus QUERY di bawah; `top` tetap supaya kartu tumbuh ke bawah saat klausa bertambah */
const QC_TOP = 1036;
const QC_SIZE = 32;
/** zona sel laporan: di bawah judul satu baris (236..±388), di atas kartu rumus */
const BUILD = {y: 410, h: QC_TOP - 410 - 26};
/** bagian atas zona BUILD (sebelum hasil tumpah): kartu kolom D/H di y 800 tidak menutupi A1 */
const BUILD_TOP = {y: 410, h: 370};
/** kamera laporan: A1 + hasil 6 baris; zoom >= 2,05 supaya baris 1 turun di bawah judul */
const LAP_VIEW = `${A}:A1:B7`;
const LAP_Z = {zminP: 2.1, zmaxP: 2.3};

export const buildQuery = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);
  /** Judul Label pastel di atas atau di bawah (lihat core/layout.ts). */
  const title = (from: number, to: number, lines: string[], hi: string[], tint: number, pos: TitlePos, size?: number) =>
    s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: TITLE_TOP[pos], pos, ...(size ? {size} : {})}, to - from);
  const cam = (at: number, target: string, d: number, zone: {y: number; h: number}, opts: Record<string, any> = {}) => s.at(at).cam(target, d, {zmaxP: 2.4, zminP: 1.9, ...opts, safeP: zone});
  const lottie = (from: number, to: number, name: string, p: Record<string, any>) => s.at(from).ev('lottie', {name, ...p}, to - from);
  const illus = (from: number, to: number, name: string, p: {bubble?: string; who?: string; caption?: string; tint?: string}) => s.at(from).ev('illus', {name, ...p}, to - from);
  /** kartu rumus pada tahap `st` (fresh = klausa yang baru muncul, hi = klausa yang menyala) */
  const qcard = (from: number, to: number, show: QStage[], p: Record<string, any> = {}) => s.at(from).ev('qcard', {lines: CARD_LINES, show, top: QC_TOP, size: QC_SIZE, ...p}, to - from);
  /** sisipan meme: layar polos hitam + klip, tanpa tulisan dan tanpa transisi/SFX (potongan langsung) */
  const meme = (k: Key) => {
    const m = MEMES[k]!;
    const at = M[m.name];
    s.at(at.t).ev('meme', {src: m.src}, at.d);
  };
  /** sorotan SVG di rentang sel tab aktif (ikut gulir/kamera); `from` = baris asal bila ikut baris yang bergeser */
  const mark = (from: number, to: number, range: string, p: {color: string; fill?: string; chip?: string; chipAt?: number; from?: string; move?: number; w?: number}) => {
    s.at(from);
    ev('sheet.mark', {range, ...p, chipAt: p.chipAt !== undefined ? sec(p.chipAt) : undefined, move: p.move !== undefined ? sec(p.move) : undefined}, to - from);
  };
  /** ketik perubahan rumus A1 (hanya bagian yang disisipkan), Enter di akhir kejadian */
  // draft: ketikan antara (rumus belum lengkap) tidak disimpan ke sel; ketikan berikutnya menyambung tanpa jeda
  const edit = (at: number, from: string, to: string, typeD: number, end: number, quiet = true, draft = false) => {
    s.at(at);
    ev('sheet.type', {ref: 'A1', from, text: to, enter: false, typeD: sec(typeD), quiet, cancel: draft}, end - at);
    return end;
  };
  /** angka hasil bergulir dari nilai tahap lama (per nama menu) ke nilai sekarang */
  const roll = (at: number, d: number, before: [string, number][], after: [string, number][]) => {
    const old = new Map(before);
    const from: Record<string, number> = {};
    after.forEach(([nama], i) => {
      if (old.has(nama)) from[`B${i + 2}`] = old.get(nama)!;
    });
    s.at(at);
    ev('sheet.roll', {tab: LAPORAN, from}, d);
  };
  /** baris hasil bertukar tempat: baris ke-i sekarang datang dari posisi lamanya */
  const swap = (at: number, d: number, before: [string, number][], after: [string, number][]) => {
    const perm = after.map(([nama]) => before.findIndex(([n]) => n === nama));
    s.at(at);
    ev('sheet.rowswap', {tab: LAPORAN, range: `A2:B${after.length + 1}`, perm}, d);
  };

  // ===== HOOK 1a: tiap pagi, filter Cabang = Jakarta (sudah bergerak sejak detik 0) =====
  s.at(0).open('chrome', 0.01);
  s.at(0.01).ev('clock', {text: 'Sab 08.10'});
  ev('sheet.table', {range: `A1:H${LAST_PAGI}`, name: 'Penjualan'});
  ev('sheet.validate', {range: `G2:G${LAST_SORE}`, kind: 'checkbox', instant: true});
  cam(0, `${A}:A1:E14`, 0.01, ZONE_P.atas, {zminP: 2.05, zmaxP: 2.1});
  s.at(0).curSet('rect:420,300,1,1');
  title(0.05, S.hook + dur('hook') + 0.1, ['Tiap. Pagi.'], ['pagi'], 0, 'atas');
  const CF = ['Bandung', 'Jakarta', 'Yogyakarta'];
  /** popover filter kolom Cabang: Clear -> centang Jakarta -> OK (cursor mengikuti) */
  const colFilter = (at: number, d: number) => {
    const clearAt = 0.3 * d;
    const pickAt = 0.6 * d;
    const okAt = 0.86 * d;
    s.at(at);
    ev('sheet.colfilter', {ref: 'B1', values: CF, pick: 'Jakarta', clearAt: sec(clearAt), pickAt: sec(pickAt), okAt: sec(okAt)}, d);
    s.at(at + clearAt - 0.22).cur(`${A}:cfclear:B1`, 0.2).click(0.03);
    s.at(at + pickAt - 0.22).cur(`${A}:cfopt:B1:Jakarta`, 0.2).click(0.03);
    s.at(at + okAt - 0.22).cur(`${A}:cfok:B1`, 0.2).click(0.03);
  };
  colFilter(0.1, S.hook + dur('hook') - 0.1);

  // ===== M1: The Office =====
  meme('hook');

  // ===== HOOK 1b: bos bertanya, lalu filter-sort-rekap diulang tiap hari =====
  const bosEnd = t('hook2', 'terus', 0, -0.08);
  illus(S.hook2 - 0.08, bosEnd, 'ilus-bos', {who: 'Bos', bubble: 'Menu paling laku\ndi Jakarta bulan ini?', tint: 'lavender'});
  {
    const from = bosEnd;
    const to = endOf('hook2');
    const days = ['Kamis', 'Jumat', 'Sabtu'];
    const each = (to - from) / days.length;
    days.forEach((day, i) => {
      const at = from + i * each;
      title(at, at + each + (i === days.length - 1 ? 0.15 : 0), ['Filter · sort · rekap', day], ['rekap'], [1, 3, 4][i], 'atas', 84);
      colFilter(at + 0.05, each - 0.12);
    });
  }

  // ===== TANYA: tiga langkah tiap hari -> satu rumus? =====
  const kinEnd = t('tanya', 'gimana', 0, -0.1);
  s.at(S.tanya - 0.1).ev('kinbg', {}, kinEnd - (S.tanya - 0.1));
  s.at(S.tanya + 0.05).ev('kin', {lines: ['Filter', 'Sort', 'Rekap'], hi: {filter: '#c8efdc', sort: '#ffe9a8', rekap: '#ffd3bf'}, size: 150, top: 560}, t('tanya', 'padahal', 0, -0.1) - (S.tanya + 0.05));
  s.at(t('tanya', 'padahal')).ev('kin', {lines: ['tiap hari,', {t: 'datanya nambah terus', s: 96}], hi: {nambah: '#d9d2fa'}, size: 120, top: 620}, kinEnd - t('tanya', 'padahal'));
  // tab Laporan baru (di balik latar krem), sel A1 siap diketik
  s.at(kinEnd - 0.4);
  ev('sheet.addtab', {name: LAPORAN});
  ev('sheet.tab', {name: LAPORAN});
  ev('sheet.select', {a: 'A1'});
  cam(kinEnd - 0.4, LAP_VIEW, 0.01, BUILD, LAP_Z);
  s.at(kinEnd - 0.3).curSet('rect:520,330,1,1');
  title(kinEnd, endOf('tanya') + 0.1, ['Satu rumus?'], ['rumus'], 2, 'atas');
  // =QUERY( diketik pada "satu rumus", lalu kursor teks berkedip sampai adegan select menyambung
  const openAt = t('tanya', 'satu', 0, -0.2);
  s.at(openAt - 0.35).cur(`${A}:A1`, 0.3).click(0.03);
  const selStart = t('select', 'ambil', 0, -0.1);
  s.at(openAt);
  ev('sheet.type', {ref: 'A1', text: OPEN, enter: false, cancel: true, typeD: sec(0.55)}, selStart - openAt);

  // ===== SELECT: ambil dari tab Data, pilih kolom D dan jumlah kolom H =====
  title(S.select, t('select', 'terus', 0, -0.1), ['Kayak nyuruh orang'], ['nyuruh'], 0, 'atas', 84);
  const s1 = '=QUERY(Data!A:H; "';
  const s2 = formula('select');
  // Data!A:H; " diketik pada "Ambil dari tab Data, kolom A sampai H"
  edit(selStart, OPEN, s1, tEnd('select', 'h') - selStart - 0.1, t('select', 'select', 0, -0.1), false, true);
  qcard(t('select', 'ambil'), t('select', 'select', 0, -0.05), [], {});
  // select D, sum(H) diketik pada "select: kolom D ... kolom H", Enter pada "Enter." (adegan rehook)
  const enterAt = tEnd('rehook', 'enter', 0, -0.05);
  edit(t('select', 'select', 0, -0.1), s1, s2, tEnd('select', 'omzetnya') - t('select', 'select', 0, -0.1) - 0.2, enterAt, false);
  qcard(t('select', 'select', 0, -0.05), M.M2.t, ['select'], {fresh: ['select'], hi: 'select', noIn: true});
  title(t('select', 'terus'), endOf('select') + 0.15, ['select = pilih'], ['pilih'], 1, 'atas', 88);
  // kolom D dan H: kartu kecil di tengah zona (data di tab lain, jadi ditunjukkan sebagai kartu)
  const dAt = t('select', 'd', 0, -0.1);
  const hAt = t('select', 'h', 1, -0.1);
  s.at(dAt).ev('cap', {style: 'code', text: 'D = Nama', label: 'kolom', top: 800, size: 46, tint: LAVENDER}, hAt - dAt);
  s.at(hAt).ev('cap', {style: 'code', text: 'D = Nama   H = Omzet', label: 'kolom', top: 800, size: 46, tint: LAVENDER}, endOf('select') - hAt);
  // sebelum ada hasil: kamera cukup pada A1 (bagian atas zona), kartu kolom D/H di bawahnya
  cam(S.select, `${A}:A1:B2`, 0.4, BUILD_TOP, LAP_Z);

  // ===== REHOOK: Enter -> error =====
  s.at(enterAt);
  ev('sheet.select', {a: 'A1'});
  title(S.rehook, M.M2.t, ['Lho, error?'], ['error'], 3, 'atas');
  mark(enterAt + 0.05, t('rehook2', 'tambahin', 0, -0.1), 'A1', {color: '#d93025', fill: 'rgba(217,48,37,0.08)', w: 3});
  meme('rehook');

  // ===== REHOOK 2: kenapa error -> group by D =====
  const tipEnd = t('rehook2', 'tambahin', 0, -0.1);
  s.at(S.rehook2 - 0.1).cur(`${A}:A1@r`, 0.3);
  s.at(S.rehook2 + 0.15);
  ev('sheet.tip', {ref: 'A1', title: 'Error', text: 'Unable to parse query string for Function QUERY parameter 2: ADD_COL_TO_GROUP_BY_OR_AGG: D'}, tipEnd - (S.rehook2 + 0.15));
  qcard(S.rehook2 - 0.1, t('rehook2', 'tambahin', 0, -0.05), ['select'], {hi: 'select', noOut: true});
  const s3 = formula('group');
  const groupAt = t('rehook2', 'tambahin');
  const groupEnd = endOf('rehook2') - 0.15;
  s.at(groupAt - 0.3).cur(`${A}:A1`, 0.25).click(0.03);
  edit(groupAt, s2, s3, tEnd('rehook2', 'd') - groupAt, groupEnd, false);
  qcard(t('rehook2', 'tambahin', 0, -0.05), t('where', 'where', 0, -0.1), ['select', 'group'], {fresh: ['group'], hi: 'group', noIn: true});
  title(S.rehook2, t('rehook2', 'tambahin', 0, -0.1), ['Jumlahnya per apa?'], ['apa'], 4, 'atas', 84);
  title(t('rehook2', 'tambahin'), endOf('rehook2') + 0.15, ['group by = kelompokin'], ['kelompokin'], 2, 'atas', 74);
  s.at(groupEnd + 0.1).cur('rect:900,560,1,1', 0.4);
  cam(groupEnd - 0.1, LAP_VIEW, 0.45, BUILD, LAP_Z);

  // ===== WHERE: masih semua cabang -> Jakarta, mulai 1 Okt =====
  title(S.where, t('where', 'saring', 0, -0.1), ['Semua cabang?'], ['cabang'], 3, 'atas');
  const s4 = formula('where');
  const whereAt = t('where', 'where', 0, -0.05);
  const whereEnd = tEnd('where', 'oktober', 0, 0.15);
  s.at(whereAt - 0.35).cur(`${A}:A1`, 0.25).click(0.03);
  edit(whereAt, s3, s4, whereEnd - whereAt - 0.15, whereEnd);
  qcard(t('where', 'where', 0, -0.1), t('urut', 'order', 0, -0.1), ['select', 'where', 'group'], {fresh: ['where'], hi: 'where', noIn: true});
  roll(whereEnd, 0.8, expected('group'), expected('where'));
  title(t('where', 'saring'), whereEnd, ['where = saring'], ['saring'], 1, 'atas', 88);
  title(whereEnd, endOf('where') + 0.15, ['Jakarta · Oktober'], ['jakarta'], 0, 'atas', 88);
  s.at(whereEnd + 0.1).cur('rect:900,560,1,1', 0.4);

  // ===== URUT: order by terbesar, label judul =====
  const s5 = formula('order');
  const s6 = formula('label');
  const orderAt = t('urut', 'order', 0, -0.05);
  const orderEnd = t('urut', 'terakhir', 0, -0.1);
  s.at(orderAt - 0.35).cur(`${A}:A1`, 0.25).click(0.03);
  edit(orderAt, s4, s5, orderEnd - orderAt - 0.2, orderEnd);
  swap(orderEnd, 0.7, expected('where'), expected('order'));
  qcard(t('urut', 'order', 0, -0.1), t('urut', 'label', 0, -0.1), ['select', 'where', 'group', 'order'], {fresh: ['order'], hi: 'order', noIn: true});
  title(S.urut, t('urut', 'terakhir', 0, -0.1), ['order by = urutin'], ['urutin'], 4, 'atas', 84);
  const labelAt = t('urut', 'label', 0, -0.05);
  const labelEnd = endOf('urut') - 0.25;
  s.at(labelAt - 0.35).cur(`${A}:A1`, 0.25).click(0.03);
  edit(labelAt, s5, s6, labelEnd - labelAt - 0.15, labelEnd);
  qcard(t('urut', 'label', 0, -0.1), M.M3.t, ['select', 'where', 'group', 'order', 'label'], {fresh: ['label'], hi: 'label', noIn: true});
  title(t('urut', 'terakhir'), M.M3.t, ['label = judul'], ['judul'], 2, 'atas', 88);
  s.at(labelEnd + 0.05).cur('rect:900,560,1,1', 0.35);
  // judul kolom disorot sejak "judul kolomnya" diucapkan; teksnya berganti di dalam sorotan saat label masuk
  mark(t('urut', 'judul', 0, -0.1), M.M3.t, 'B1', {color: '#7a5fd3', fill: 'rgba(122,95,211,0.10)', w: 3});
  meme('urut');

  // ===== BERUBAH: sore, data 31 Okt ditempel -> laporan berubah sendiri =====
  // selama meme M3 (layar tertutup): pindah ke tab Data, gulir ke baris terakhir
  s.at(M.M3.t + 0.3).ev('clock', {text: 'Sab 17.30'});
  s.at(M.M3.t + 0.3);
  ev('sheet.tab', {name: DATA});
  ev('sheet.scroll', {top: (LAST_PAGI - 12) * 25}, 0.01);
  ev('sheet.select', {a: `A${LAST_PAGI + 1}`});
  cam(M.M3.t + 0.35, `${A}:A${LAST_PAGI - 9}:D${LAST_PAGI}`, 0.01, ZONE_P.atas, {zminP: 2.05, zmaxP: 2.1});
  s.at(M.M3.t + 0.4).curSet('rect:700,420,1,1');
  title(S.berubah, t('berubah', 'laporannya', 0, -0.1), ['Sabtu sore', '+15 baris'], ['baris'], 2, 'atas', 84);
  const pasteAt = t('berubah', 'admin', 0, -0.05);
  s.at(pasteAt);
  ev('sheet.paste', {tab: DATA, set: 'sore'}, 0.8);
  ev('sheet.scroll', {top: (LAST_SORE - 16) * 25}, 0.8);
  s.at(pasteAt + 0.82);
  ev('sheet.table', {range: `A1:H${LAST_SORE}`, name: 'Penjualan', silent: true});
  cam(pasteAt, `${A}:A${LAST_SORE - 11}:D${LAST_SORE}`, 0.8, ZONE_P.atas, {zminP: 2.05, zmaxP: 2.1});
  // kembali ke Laporan lewat bilah tab bawah (kamera mundur dulu supaya tab terlihat)
  const tabAt = t('berubah', 'laporannya', 0, -0.5);
  s.at(tabAt).cam(`${A}:tab:${LAPORAN}+${A}:A${LAST_SORE}`, 0.35, {zminP: 1.9, safeP: ZONE_P.bawah});
  s.at(tabAt + 0.05).cur(`${A}:tab:${LAPORAN}`, 0.35).click(0.04);
  const tabClick = tabAt + 0.45;
  s.at(tabClick);
  ev('sheet.tab', {name: LAPORAN});
  ev('sheet.select', {a: 'D1'});
  cam(tabClick, LAP_VIEW, 0.45, ZONE_P.atas, LAP_Z);
  s.at(tabClick + 0.1).cur('rect:950,560,1,1', 0.4);
  const changeAt = tabClick + 0.5;
  roll(changeAt, 1.1, expected('label'), expected('label', true));
  swap(changeAt + 0.2, 0.9, expected('label'), expected('label', true)); // = swapAt, gerak 0,9 dtk (sama dengan sorotan)
  const nyalipAt = t('berubah', 'matcha', 0, -0.1);
  title(t('berubah', 'laporannya'), nyalipAt, ['Laporannya?'], ['laporannya'], 3, 'atas');
  title(nyalipAt, M.M4.t, ['Nyalip!'], ['nyalip'], 4, 'atas');
  // sorotan ikut baris yang bertukar: Matcha Latte naik (hijau), Americano turun (koral)
  const swapAt = changeAt + 0.2;
  const markEnd = endOf('berubah2') + 0.1;
  mark(swapAt, markEnd, 'A4:B4', {from: 'A5:B5', move: 0.9, color: '#1e9e6a', fill: 'rgba(120,215,170,0.22)', w: 3, chip: '▲ nyalip', chipAt: nyalipAt});
  mark(swapAt, markEnd, 'A5:B5', {from: 'A4:B4', move: 0.9, color: '#e8618c', w: 2, chip: '▼', chipAt: nyalipAt + 0.15});
  meme('berubah');

  // ===== BERUBAH 2: tanpa klik ulang =====
  title(S.berubah2 - 0.05, endOf('berubah2') + 0.15, ['Tanpa klik ulang'], ['klik'], 1, 'atas');

  // ===== PELAJARAN: QUERY = satu kalimat =====
  const pBg = S.pelajaran - 0.15;
  s.at(pBg).ev('kinbg', {}, endOf('pelajaran') + 0.2 - pBg);
  title(S.pelajaran, endOf('pelajaran') + 0.2, ['Satu kalimat'], ['kalimat'], 0, 'atas');
  const verbs: [string, QStage][] = [['pilih', 'select'], ['saring', 'where'], ['kelompokin', 'group'], ['urutin', 'order'], ['judul', 'label']];
  const dateAt = t('pelajaran', 'tanggalnya', 0, -0.2);
  const all = clausesAt('label');
  const pTop = 700;
  qcard(S.pelajaran + 0.05, dateAt, all, {top: pTop, size: 34, seq: verbs.map(([w, c]) => ({clause: c, at: sec(t('pelajaran', w, 0, -0.05))})), keep: true});
  qcard(dateAt, endOf('pelajaran') + 0.12, all, {top: pTop, size: 34, hi: 'where', tags: true, noIn: true});

  // ===== CTA: angka penting nyala sendiri (pengantar L1-6) + follow =====
  s.at(S.cta - 0.05);
  ev('sheet.select', {a: 'D1'});
  cam(S.cta - 0.05, LAP_VIEW, 0.01, ZONE_P.atas, LAP_Z);
  title(S.cta, t('cta', 'follow', 0, -0.1), ['Next: yang penting', 'nyala sendiri'], ['nyala'], 2, 'atas', 84);
  s.at(t('cta', 'nyala', 0, -0.1));
  ev('sheet.format', {range: 'A4:B4', style: {bg: MINT}});
  const fAt = t('cta', 'follow', 0, -0.15);
  s.at(fAt).ev('kinbg', {}, END + HOLD - fAt);
  title(t('cta', 'follow'), END + HOLD, ['Follow', 'seri Fondasi Sheets'], ['follow'], 1, 'atas', 84);
  lottie(t('cta', 'follow', 0, -0.1), END + HOLD, 'lonceng', {x: 540, y: 1000, size: 300, loop: true});

  // ===== subtitle per kata (waktu kata diperkirakan dari segmen ucapan) =====
  for (const k of KEYS) {
    for (const c of chunkWords(mergeWords(words(k), [[['satu', 'oktober'], '1 Oktober']]), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'query',
    name: 'L1-5 Satu rumus pengganti filter, sort, dan rekap (QUERY)',
    clock: 'Sab 08.10',
    locale: 'id',
    apps,
    windows,
    // tail negatif: video berakhir sebelum kejadian CTA selesai, jadi animasi keluar (latar, judul) terpotong
    tail: -0.4,
    hideDock: true,
    formats: ['9x16'],
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/query/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const query = buildQuery();
