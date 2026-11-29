// Episode L1-7 "Hitung hari kerja tanpa kalender" (naskah/l1-7-hari-kerja.md). Seri Fondasi Kerja, portrait saja.
// Suara Achird per adegan (voice.json -> public/audio/harikerja/vo + vo.json); empat sisipan meme (public/video/meme,
// dibuat scripts/meme.mjs) memotong narasi di jeda kalimat: selama meme narasi diam dan suara klip yang terdengar.
// Benang merah tanggal kirim Kafe Teras: 24 Des (hitung jari, cuti bersama) -> 28 Des (WORKDAY + tab Libur) ->
// 23 Des (kalau masuk Sabtu, WORKDAY.INTL) -> sisa 6 hari kerja (NETWORKDAYS). Semua tanggal dihitung mesin rumus
// (src/engine/formula.ts, tanggal = angka seri, TODAY() dibekukan 17/12/2026), bukan diketik hasilnya.
// Tata letak: tabel penuh -> judul ATAS; bilah rumus -> judul BAWAH; latar krem / kartu besar -> tulisan di atas.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, ZONE_P, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import {fmtDmy, isErr, parseDmy} from '../../engine/formula';
import vo from './vo.json';
import voice from './voice.json';
import {BONUS, F_INTL, F_KIRIM, F_SISA, INTL_REF, KAFE, LAST, LIBUR, LIBUR_2026, LIBUR_LAST, PESANAN, ROWS, RULE_MEPET, RUMAH, TODAY, WARUNG, calcWith, liburPaste, pesananCells} from './data';

const A = 'sheets';
const LAVENDER = '#e4ddfb';
const LAV_LINE = '#7a5fd3';
const CORAL = '#ffc2b3';
const CORAL_LINE = '#f29b7b';
const BUTTER = '#ffe08a';
const MINT = '#d6f2e6';

// ---------- Google Sheets ----------
const pesananTab: SheetTab = {
  name: PESANAN,
  base: pesananCells(),
  styles: [
    {range: 'A1:E1', style: {bold: true}},
    {range: `B2:B${LAST}`, style: {fmt: 'date'}},
    {range: `D2:D${LAST}`, style: {fmt: 'date'}},
    {range: `C2:C${LAST}`, style: {align: 'center'}},
    {range: `E2:E${LAST}`, style: {align: 'center'}},
    {range: INTL_REF, style: {fmt: 'date'}},
  ],
  // F = kolom sempit pemisah; G = sel contoh WORKDAY.INTL di luar tabel
  cols: [112, 98, 74, 98, 56, 20, 96],
  defColW: 80,
};
const liburTab: SheetTab = {
  name: LIBUR,
  base: {A1: 'Tanggal', B1: 'Keterangan'},
  pastes: {skb: liburPaste()},
  styles: [
    {range: 'A1:B1', style: {bold: true}},
    {range: `A2:A${LIBUR_LAST}`, style: {fmt: 'date'}},
  ],
  cols: [98, 186],
  defColW: 80,
  late: true,
};

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Pesanan Kopi Senja Desember',
  tabs: [PESANAN, LIBUR],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [pesananTab, liburTab],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  extItems: [],
  dates: {today: TODAY},
};

const apps: AppDef[] = [{id: A, type: 'sheets', cfg: sheetCfg}];
const windows: WindowDef[] = [
  {
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: {x: 460, y: 44, w: 1000, h: 1024},
    tabs: [{app: A, title: 'Pesanan Kopi Senja Desember - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KoPiSeNjA…/edit', icon: 'sheets.svg'}],
  },
];

// ---------- nilai yang tampil di kartu: dihitung mesin rumus ----------
const finalCells = (() => {
  const c = pesananCells();
  for (const r of ROWS) {
    c[`D${r.row}`] = F_KIRIM(r.row);
    c[`E${r.row}`] = F_SISA(r.row);
  }
  c[INTL_REF] = F_INTL;
  BONUS.forEach((b, i) => (c[`J${i + 1}`] = b.f));
  return c;
})();
const CALC = calcWith(finalCells);
const dateOf = (ref: string) => {
  const v = CALC.value(ref);
  if (typeof v !== 'number') throw new Error(`${ref} bukan tanggal: ${JSON.stringify(v)}`);
  return v;
};
export const KIRIM: Record<number, number> = Object.fromEntries(ROWS.map((r) => [r.row, dateOf(`D${r.row}`)]));
export const SISA: Record<number, number> = Object.fromEntries(ROWS.map((r) => [r.row, CALC.value(`E${r.row}`) as number]));
export const INTL = dateOf(INTL_REF);
export const BONUS_VAL = BONUS.map((b, i) => {
  const v = CALC.value(`J${i + 1}`);
  if (typeof v !== 'number' || isErr(v)) throw new Error(`bonus ${b.f}: ${JSON.stringify(v)}`);
  return i < 2 ? fmtDmy(v) : String(v);
});
const dayOf = (s: string) => Number(s.slice(0, 2));

// ---------- waktu adegan dari suara + meme ----------
export const KEYS = ['hook', 'hook2', 'tanya', 'tanya2', 'libur', 'workday', 'hasil', 'rehook', 'kode', 'sisa', 'bonus', 'pelajaran', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** meme setelah adegan suara: berkas (public/), durasi (detik, = panjang potongan scripts/meme.mjs) */
export const MEMES: Partial<Record<Key, {name: string; src: string; d: number}>> = {
  hook2: {name: 'M1', src: 'video/meme/facepalm.mp4', d: 2.0},
  tanya2: {name: 'M2', src: 'video/meme/hehe.mp4', d: 1.0},
  rehook: {name: 'M3', src: 'video/meme/moments.mp4', d: 1.86},
  pelajaran: {name: 'M4', src: 'video/meme/cheer.mp4', d: 2.5},
};
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {hook: 0.3, hook2: 0.3, tanya: 0.3, tanya2: 0.4, libur: 0.6, workday: 1.0, hasil: 0.8, rehook: 0.3, kode: 1.0, sisa: 0.8, bonus: 0.8, pelajaran: 0.4};
const GAP = 0.3;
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
const tEnd = (k: Key, kata: string, nth = 0, plus = 0): number => {
  const hit = words(k).filter((w) => clean(w.w) === clean(kata))[nth];
  if (!hit) throw new Error(`kata "${kata}" (ke-${nth}) tidak ada di adegan ${k}`);
  return S[k] + hit.t1 + plus;
};

/** kamera seluruh tabel Pesanan (judul atas) */
const TABLE = `${A}:A1:E${LAST + 1}`;
/** tabel Pesanan + sel contoh G2 */
const TABLE_G = `${A}:A1:G${LAST + 1}`;
/** posisi atas kartu rumus besar (di bawah tabel, di atas judul bawah 1150) */
const FX_TOP = 860;

export const buildHariKerja = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);
  const title = (from: number, to: number, lines: string[], hi: string[], tint: number, pos: TitlePos | number, size?: number) =>
    s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: typeof pos === 'number' ? pos : TITLE_TOP[pos], pos: typeof pos === 'number' ? 'tengah' : pos, ...(size ? {size} : {})}, to - from);
  const cam = (at: number, target: string, d: number, zone: {y: number; h: number}, opts: Record<string, any> = {}) => s.at(at).cam(target, d, {zmaxP: 2.4, zminP: 1.9, ...opts, safeP: zone});
  const camTable = (at: number, d = 0.45, target = TABLE) => cam(at, target, d, ZONE_P.atas, {zminP: 1.9, zmaxP: 2.1});
  /** tabel di zona atas layar (judul bawah), kartu rumus besar di antara tabel dan judul */
  const camTableB = (at: number, target = TABLE, d = 0.4) => cam(at, target, d, {y: 160, h: 620}, {zminP: 1.9, zmaxP: 2.1});
  const illus = (from: number, to: number, name: string, p: {bubble?: string; who?: string; tint?: string}) => s.at(from).ev('illus', {name, ...p}, to - from);
  const meme = (k: Key) => {
    const m = MEMES[k]!;
    s.at(M[m.name].t).ev('meme', {src: m.src}, M[m.name].d);
  };
  const mark = (from: number, to: number, range: string, p: {color: string; fill?: string; chip?: string; chipAt?: number; w?: number; tab?: string}) => {
    s.at(from);
    ev('sheet.mark', {range, ...p, chipAt: p.chipAt !== undefined ? sec(p.chipAt) : undefined}, to - from);
  };
  /** klik tab sheet di bawah: kamera mundur dulu supaya bilah tab terlihat */
  const goTab = (at: number, name: string) => {
    s.at(at).cam(`${A}:tab:${name}`, 0.35, {zminP: 1.9, safeP: ZONE_P.bawah});
    s.at(at + 0.05).cur(`${A}:tab:${name}`, 0.35).click(0.04);
    s.at(at + 0.45);
    ev('sheet.tab', {name});
    return at + 0.45;
  };
  const rest = (at: number, target = 'rect:960,1250,1,1', d = 0.35) => s.at(at).cur(target, d);
  const F = (x: number) => sec(x);

  // ===== awal: tab Pesanan, aturan format bersyarat "sisa 1 hari" sudah ada (pengingat L1-6, tanpa diucapkan) =====
  s.at(0).open('chrome', 0.01);
  s.at(0.01).ev('clock', {text: 'Kam 09.15'});
  ev('sheet.tab', {name: PESANAN});
  ev('sheet.select', {a: `A2`, b: `E${LAST}`});
  ev('sheet.cf', {id: 'mepet', field: 'range', text: `A2:E${LAST}`}, 0.01);
  ev('sheet.cfdrop', {id: 'mepet', pick: 'Custom formula is', value: RULE_MEPET}, 0.01);
  ev('sheet.cfpalette', {id: 'mepet', pick: CORAL}, 0.01);
  s.at(0.05);
  ev('sheet.select', {a: `D${KAFE.row}`});
  camTable(0, 0.01);
  s.at(0).curSet('rect:980,1300,1,1');

  // ===== HOOK 1a: janji 5 hari kerja, dihitung di kalender (tanpa tanggal merah) =====
  const calIn = S.hook + 0.15;
  const calOut = t('hook', 'tanggal', 0, -0.15);
  const countFrom = t('hook', 'lima', 0);
  const countTo = t('hook', 'sampai', 0, -0.05);
  const counted = [18, 21, 22, 23, 24];
  const dots = counted.map((d, i) => ({d, at: F(countFrom + ((countTo - countFrom) * i) / (counted.length - 1))}));
  title(S.hook, endOf('hook') + 0.1, ['5 hari kerja'], ['5'], 0, 'atas');
  s.at(calIn).ev('hkcal', {top: 470, month: 'Desember 2026', first: 2, days: 31, today: 17, dots, pick: {d: 24, at: F(countTo)}}, calOut - calIn);
  {
    const typeAt = calOut + 0.1;
    const typeEnd = endOf('hook') - 0.05;
    s.at(typeAt - 0.3).cur(`${A}:D${KAFE.row}`, 0.25);
    s.at(typeAt);
    ev('sheet.type', {ref: `D${KAFE.row}`, text: KAFE.admin, enter: false}, typeEnd - typeAt);
    mark(typeEnd, S.hook2 + 0.6, `D${KAFE.row}`, {color: LAV_LINE, fill: 'rgba(122,95,211,0.12)', w: 3});
    rest(typeEnd);
  }

  // ===== HOOK 1b: 24 cuti bersama, 25 Natal -> gudang tutup =====
  const gudangAt = t('hook2', 'gudang', 0, -0.1);
  const cutiAt = t('hook2', 'cuti', 0, -0.05);
  const natalAt = t('hook2', 'natal', 0, -0.05);
  const cal2In = S.hook2 + 0.05;
  title(S.hook2, gudangAt, ['Cuti bersama · Natal'], ['natal'], 3, 'atas', 80);
  s.at(cal2In).ev('hkcal', {
    top: 470, month: 'Desember 2026', first: 2, days: 31, today: 17,
    dots: counted.map((d) => ({d, at: 0})),
    pick: {d: 24, at: 0},
    reds: [{d: 24, at: F(cutiAt)}, {d: 25, at: F(natalAt)}],
    legend: [{text: '24 cuti bersama', at: F(cutiAt), tint: CORAL}, {text: '25 Natal', at: F(natalAt), tint: CORAL}],
  }, gudangAt - cal2In);
  illus(gudangAt, M.M1.t, 'ilus-gudang', {who: 'Gudang Kopi Senja', bubble: 'Tutup s/d\n27 Des', tint: 'peach'});

  // ===== M1: tepuk jidat =====
  meme('hook2');

  // ===== TANYA 2a: hitung satu-satu di kalender, makin lambat =====
  title(S.tanya, endOf('tanya') + 0.1, ['Satu-satu…'], ['satu-satu'], 2, 'atas');
  cam(S.tanya - 0.05, `${A}:A1:E14`, 0.01, ZONE_P.atas, {zminP: 1.9, zmaxP: 2.0});
  {
    // kalender kecil di beberapa baris; tiap baris makin lama (capek)
    const picks = ROWS.filter((r) => r !== KAFE).map((r) => ({ref: `D${r.row}`, day: dayOf(r.admin), to: r.admin}));
    const from = t('tanya', 'ngitung', 0, -0.1);
    const to = endOf('tanya') - 0.1;
    const w = [1, 1.3, 1.75];
    const tot = w.reduce((a, b) => a + b, 0);
    let at = from;
    picks.forEach((p, i) => {
      const d = ((to - from) * w[i]) / tot;
      s.at(at);
      ev('sheet.select', {a: p.ref});
      ev('sheet.datepick', {ref: p.ref, month: 'Desember 2026', first: 2, days: 31, pick: p.day, to: p.to, on: 17, hoverAt: F(d * 0.6)}, d - 0.08);
      s.at(at + 0.05).cur(`${A}:dp:${p.ref}:${Math.max(1, p.day - 4)}`, d * 0.35);
      s.at(at + d * 0.42).cur(`${A}:dp:${p.ref}:${p.day}`, d * 0.3);
      s.at(at + d - 0.2).click(0);
      at += d;
    });
    rest(to);
  }

  // ===== TANYA 2b: gimana kalau sheet yang ngitung? =====
  camTable(S.tanya2 - 0.1, 0.4);
  title(S.tanya2, M.M2.t, ['Sheet yang ngitung?'], ['sheet'], 1, 'atas', 84);
  s.at(S.tanya2);
  ev('sheet.select', {a: 'G9'});
  mark(t('tanya2', 'sheet', 0, -0.1), M.M2.t, `D2:D${LAST}`, {color: LAV_LINE, fill: 'rgba(196,182,245,0.30)', w: 3});

  // ===== M2: He-he boy =====
  meme('tanya2');

  // ===== LIBUR 3: tab Libur, 25 tanggal dari SKB =====
  title(S.libur, endOf('libur') + 0.15, ['Tab Libur · SKB 2026'], ['libur'], 4, 'atas', 80);
  {
    const addAt = t('libur', 'tab', 0, -0.2);
    s.at(S.libur).cam(`${A}:newtab+${A}:tab:${PESANAN}`, 0.35, {zminP: 1.9, safeP: ZONE_P.atas});
    s.at(addAt - 0.35).cur(`${A}:newtab`, 0.3).click(0.04);
    s.at(addAt);
    ev('sheet.addtab', {name: LIBUR});
    s.at(addAt + 0.25);
    ev('sheet.tab', {name: LIBUR});
    s.at(addAt + 0.75);
    ev('sheet.select', {a: 'A2'});
    cam(addAt + 0.3, `${A}:A1:B13`, 0.4, ZONE_P.atas, {zminP: 2.0, zmaxP: 2.2});
    rest(addAt + 0.35);
    const pasteAt = t('libur', 'isi', 0, -0.1);
    s.at(pasteAt);
    ev('sheet.paste', {tab: LIBUR, set: 'skb'}, 1.1);
    // "gulir" cepat ke dua baris terakhir: kamera menyusuri tabel ke bawah
    const downAt = t('libur', 'skb', 0, -0.6);
    // baris bawah tabel dekat tepi jendela: gulir area sel dulu supaya kamera bisa memusatkannya di atas subtitle
    s.at(downAt);
    ev('sheet.scroll', {top: 14 * 25}, 0.45);
    cam(downAt, `${A}:A${LIBUR_LAST - 11}:B${LIBUR_LAST}`, 0.45, ZONE_P.atas, {zminP: 1.9, zmaxP: 2.1});
    s.at(downAt + 0.55);
    ev('sheet.select', {a: 'D30'});
    mark(downAt + 0.55, endOf('libur') + 0.2, `A${LIBUR_LAST - 1}:B${LIBUR_LAST}`, {color: CORAL_LINE, fill: 'rgba(255,170,150,0.55)', w: 3, chip: 'setneg.go.id', chipAt: downAt + 0.9});
  }

  // ===== WORKDAY 4a: rumus di kolom Kirim, tarik ke bawah =====
  const toP = goTab(S.workday - 0.1, PESANAN);
  const tulisAt = t('workday', 'workday', 0, -0.2);
  const tarikAt = t('workday', 'tarik', 0, -0.1);
  const typeEnd = tEnd('workday', 'dolar', 0, 0.05);
  camTableB(toP + 0.05);
  s.at(toP + 0.1).cur(`${A}:D2`, 0.3).click(0);
  s.at(toP + 0.45);
  ev('sheet.select', {a: 'D2'});
  s.at(tulisAt);
  ev('sheet.type', {ref: 'D2', text: F_KIRIM(2), typeD: F(typeEnd - tulisAt)}, tarikAt - 0.35 - tulisAt);
  title(S.workday, t('workday', 'dikunci', 0, -0.1), ['WORKDAY'], ['workday'], 0, 'bawah');
  title(t('workday', 'dikunci', 0, -0.05), tarikAt - 0.1, ['$ = dikunci'], ['dikunci'], 4, 'bawah');
  s.at(t('workday', 'tanggal', 0, -0.1)).ev('fxparts', {
    top: FX_TOP,
    size: 38,
    label: 'rumus di D2',
    parts: [
      {s: '=WORKDAY('},
      {s: 'B2', at: F(t('workday', 'tanggal', 0, -0.05)), bg: LAVENDER},
      {s: '; '},
      {s: 'C2', at: F(t('workday', 'jumlah', 0, -0.05)), bg: MINT},
      {s: '; '},
      {s: 'Libur!', at: F(t('workday', 'daftar', 0, -0.05)), bg: '#ffd9c7'},
      {s: '$', at: F(t('workday', 'dolar', 0, -0.05)), bg: BUTTER},
      {s: 'A'},
      {s: '$', at: F(t('workday', 'dolar', 0, -0.05)), bg: BUTTER},
      {s: '2:'},
      {s: '$', at: F(t('workday', 'dolar', 0, -0.05)), bg: BUTTER},
      {s: 'A'},
      {s: '$', at: F(t('workday', 'dolar', 0, -0.05)), bg: BUTTER},
      {s: `${LIBUR_LAST})`},
    ],
  }, tarikAt - 0.3 - t('workday', 'tanggal', 0, -0.1));
  // isi-seret D2 -> D5
  const fillAt = tarikAt + 0.1;
  const fillD = 0.8;
  camTable(tarikAt - 0.3, 0.4, TABLE_G);
  s.at(tarikAt - 0.25);
  ev('sheet.select', {a: 'D2'});
  s.at(tarikAt - 0.2).cur(`${A}:handle:D2`, 0.28);
  s.at(fillAt);
  ev('sheet.fill', {from: 'D2', to: `D${LAST}`}, fillD);
  s.at(fillAt).cur(`${A}:handle:D${LAST}`, fillD);
  rest(fillAt + fillD + 0.1);

  // ===== HASIL 4b: 24 -> 28, 25 -> 29 =====
  const rollAt = fillAt + fillD;
  s.at(rollAt);
  ev('sheet.roll', {tab: PESANAN, from: {[`D${KAFE.row}`]: parseDmy(KAFE.admin)!, [`D${WARUNG.row}`]: parseDmy(WARUNG.admin)!}}, 0.9);
  s.at(S.hasil);
  ev('sheet.select', {a: 'G9'});
  title(S.hasil, endOf('hasil') + 0.15, [`24 → ${fmtDmy(KIRIM[KAFE.row]).slice(0, 2)} · 25 → ${fmtDmy(KIRIM[WARUNG.row]).slice(0, 2)}`], ['→'], 1, 'atas', 84);
  mark(t('hasil', 'kafe', 0, -0.1), endOf('hasil') + 0.2, `D${KAFE.row}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.25)', w: 3, chip: 'cuti bersama', chipAt: t('hasil', 'kafe', 0, 0.1)});
  mark(t('hasil', 'warung', 0, -0.1), endOf('hasil') + 0.2, `D${WARUNG.row}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.25)', w: 3, chip: 'Natal', chipAt: t('hasil', 'natal', 0, -0.2)});

  // ===== REHOOK 5a: kantor masuk Sabtu -> WORKDAY.INTL "0000001" =====
  const pakaiAt = t('rehook', 'pakai', 0, -0.2);
  const intlTypeEnd = tEnd('rehook', 'satu', 0, 0.2);
  title(S.rehook, endOf('rehook') + 0.1, ['Masuk Sabtu?'], ['sabtu'], 2, 'bawah');
  camTableB(S.rehook + 0.1, TABLE_G);
  s.at(S.rehook + 0.15).cur(`${A}:${INTL_REF}`, 0.3).click(0);
  s.at(S.rehook + 0.5);
  ev('sheet.select', {a: INTL_REF});
  // diketik sampai "satu", Enter baru ditekan setelah kodenya dijelaskan (adegan kode)
  const enterAt = t('kode', 'jadi', 0, -0.1);
  s.at(pakaiAt);
  ev('sheet.type', {ref: INTL_REF, text: F_INTL, typeD: F(intlTypeEnd - pakaiAt), enter: false}, enterAt - pakaiAt);
  rest(pakaiAt + 0.1, 'rect:1300,140,1,1');
  {
    const nolAt = F(t('rehook', 'nol', 0, -0.1));
    s.at(pakaiAt).ev('fxparts', {
      top: FX_TOP,
      size: 29,
      label: 'rumus di G2',
      parts: [{s: '=WORKDAY.INTL(B5; C5; '}, {s: '"0000001"', at: nolAt, bg: BUTTER}, {s: `; Libur!$A$2:$A$${LIBUR_LAST})`}],
    }, M.M3.t - pakaiAt);
  }

  // ===== M3: A Few Moments Later =====
  meme('rehook');

  // ===== KODE 5b: tujuh digit = Senin..Minggu, 1 = libur =====
  title(S.kode, enterAt, ['Sen → Min'], ['min'], 0, 'atas');
  s.at(S.kode).ev('wkcode', {top: 600, code: '0000001', hi: [6], hiAt: F(t('kode', 'satu', 0, -0.1))}, enterAt - S.kode);
  camTable(enterAt - 0.1, 0.45, TABLE_G);
  rest(enterAt);
  title(enterAt + 0.05, endOf('kode') + 0.15, [`Masuk Sabtu: ${fmtDmy(INTL).slice(0, 5)}`], ['sabtu'], 3, 'atas', 80);
  mark(enterAt + 0.1, endOf('kode') + 0.2, INTL_REF, {color: LAV_LINE, fill: 'rgba(196,182,245,0.30)', w: 3});

  // ===== SISA 6: NETWORKDAYS dari hari ini sampai tanggal kirim =====
  const nwAt = t('sisa', 'networkdays', 0, -0.2);
  const nwEnd = tEnd('sisa', 'kirim', 0, 0.05);
  title(S.sisa, t('sisa', 'rumah', 0, -0.15), ['Sisa hari kerja'], ['sisa'], 2, 'bawah');
  camTableB(S.sisa);
  s.at(S.sisa + 0.05).cur(`${A}:E2`, 0.3).click(0);
  s.at(S.sisa + 0.4);
  ev('sheet.select', {a: 'E2'});
  const eFillAt = t('sisa', 'rumah', 0, -0.6);
  s.at(nwAt);
  ev('sheet.type', {ref: 'E2', text: F_SISA(2), typeD: F(nwEnd - nwAt)}, eFillAt - 0.35 - nwAt);
  s.at(nwAt).ev('fxparts', {
    top: FX_TOP,
    size: 32,
    label: 'rumus di E2',
    parts: [
      {s: '=NETWORKDAYS('},
      {s: 'TODAY()', at: F(t('sisa', 'hari', 0, -0.05)), bg: LAVENDER},
      {s: '; '},
      {s: 'D2', at: F(t('sisa', 'kirim', 0, -0.05)), bg: MINT},
      {s: `; Libur!$A$2:$A$${LIBUR_LAST})`},
    ],
  }, eFillAt - 0.45 - nwAt);
  camTable(eFillAt - 0.45, 0.4, TABLE_G);
  s.at(eFillAt - 0.3);
  ev('sheet.select', {a: 'E2'});
  s.at(eFillAt - 0.28).cur(`${A}:handle:E2`, 0.25);
  s.at(eFillAt);
  ev('sheet.fill', {from: 'E2', to: `E${LAST}`}, 0.5);
  s.at(eFillAt).cur(`${A}:handle:E${LAST}`, 0.5);
  rest(eFillAt + 0.6);
  s.at(eFillAt + 0.55);
  ev('sheet.select', {a: 'G9'});
  title(t('sisa', 'rumah', 0, -0.1), endOf('sisa') + 0.15, [`Rumah Seduh: ${SISA[RUMAH.row]} hari`], ['seduh'], 3, 'atas', 80);
  mark(t('sisa', 'satu', 0, -0.1), endOf('sisa') + 0.2, `E${RUMAH.row}`, {color: CORAL_LINE, w: 3.5});

  // ===== BONUS 7: EOMONTH, EDATE, DATEDIF (latar krem) =====
  const bBg = S.bonus - 0.15;
  s.at(bBg).ev('kinbg', {}, endOf('bonus') + 0.2 - bBg);
  title(S.bonus, endOf('bonus') + 0.2, ['Bonus'], ['bonus'], 1, 'atas');
  s.at(S.bonus + 0.05).ev('bonus', {
    top: 470,
    items: [
      {f: BONUS[0].f, result: BONUS_VAL[0], label: BONUS[0].label, at: F(t('bonus', 'eomonth', 0, -0.2)), tint: LAVENDER},
      {f: BONUS[1].f, result: BONUS_VAL[1], label: BONUS[1].label, at: F(t('bonus', 'edate', 0, -0.2)), tint: MINT},
      {f: BONUS[2].f, result: BONUS_VAL[2], label: BONUS[2].label, at: F(t('bonus', 'datedif', 0, -0.2)), tint: '#ffd9c7'},
    ],
  }, endOf('bonus') + 0.15 - (S.bonus + 0.05));

  // ===== PELAJARAN 8: tanggal merah diketik sekali =====
  camTable(S.pelajaran - 0.2, 0.01, TABLE_G);
  title(S.pelajaran, M.M4.t, ['Ketik sekali'], ['sekali'], 0, 'atas');
  mark(S.pelajaran + 0.1, M.M4.t, `D2:E${LAST}`, {color: '#3fb47c', fill: 'rgba(160,225,195,0.25)', w: 3});

  // ===== M4: Minions cheer =====
  meme('pelajaran');

  // ===== CTA: teks berantakan (pengantar L1-8) + follow =====
  const cBg = S.cta - 0.1;
  const fAt = t('cta', 'follow', 0, -0.15);
  s.at(cBg).ev('kinbg', {}, END + HOLD - cBg);
  title(S.cta, fAt, ['Next: teks berantakan'], ['berantakan'], 2, 'atas', 80);
  s.at(S.cta + 0.1).ev('messy', {top: 640, items: ['  budi SANTOSO ', '0812-3456 7890']}, fAt - (S.cta + 0.1));
  title(t('cta', 'follow'), END + HOLD, ['Follow', 'seri Fondasi Sheets'], ['follow'], 1, 560, 84);
  s.at(t('cta', 'follow', 0, -0.1)).ev('lottie', {name: 'lonceng', x: 540, y: 1100, size: 300, loop: true}, END + HOLD - t('cta', 'follow', 0, -0.1));

  // ===== subtitle per kata =====
  const NUM: [string[], string][] = [
    [['nol', 'nol', 'nol', 'nol', 'nol', 'nol', 'satu'], '0000001'],
    [['dua', 'ribu', 'dua', 'puluh', 'enam'], '2026'],
    [['dua', 'puluh', 'delapan'], '28'],
    [['dua', 'puluh', 'empat'], '24'],
    [['dua', 'puluh', 'lima'], '25'],
    [['tiga', 'menteri'], '3 menteri'],
    [['lima', 'hari'], '5 hari'],
    [['tujuh', 'angka'], '7 angka'],
    [['angka', 'satu'], 'angka 1'],
    [['tinggal', 'satu'], 'tinggal 1'],
  ];
  for (const k of KEYS) {
    for (const c of chunkWords(mergeWords(words(k), NUM), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'harikerja',
    name: 'L1-7 Hitung hari kerja tanpa kalender (WORKDAY, NETWORKDAYS)',
    clock: 'Kam 09.15',
    locale: 'id',
    apps,
    windows,
    tail: -0.4,
    hideDock: true,
    formats: ['9x16'],
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/harikerja/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const hariKerja = buildHariKerja();
export {LIBUR_2026};
