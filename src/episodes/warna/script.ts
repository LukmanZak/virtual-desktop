// Episode L1-6 "Biar yang penting kelihatan duluan" (naskah/l1-6-format-bersyarat.md). Seri Fondasi Kerja, portrait saja.
// Suara Achird per adegan (voice.json -> public/audio/warna/vo + vo.json); tiga sisipan meme (public/video/meme, dibuat
// scripts/meme.mjs) memotong narasi di jeda kalimat: selama meme narasi diam dan suara klip yang terdengar.
// Benang merah warna tab Target: hitam semua -> 8 sel Capaian koral -> seluruh tabel koral (lupa $) -> 8 baris koral,
// 7 mint -> data 31 Okt masuk -> Matcha Latte Jakarta jadi mint. Warna dihitung aturan conditional formatting
// (src/apps/sheets/cf.ts) dari nilai yang dihitung mesin rumus, bukan diwarnai manual.
// Tata letak: tabel penuh -> judul ATAS (satu baris); panel/menu -> judul BAWAH; adegan tanpa sheet (latar krem,
// ilustrasi) -> tulisan di tengah.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, ZONE_P, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import {formula, LAPORAN} from '../query/data';
import vo from './vo.json';
import voice from './voice.json';
import {BERGANTI, CORAL, DATA, LAST, LAST_PAGI, LAST_SORE, MINT, ROWS, RULE_HIJAU, RULE_LUPA, RULE_MERAH, TARGET, belum, capaian, dataCells, omzet, soreCells, targetCells} from './data';

const A = 'sheets';
const LAVENDER = '#e4ddfb';
const CORAL_LINE = '#f29b7b';

// ---------- Google Sheets ----------
const dataTab: SheetTab = {
  name: DATA,
  base: dataCells(),
  pastes: {sore: soreCells()},
  styles: [
    {range: 'A1:H1', style: {bold: true}},
    {range: `E2:E${LAST_SORE}`, style: {fmt: 'int'}},
    {range: `H2:H${LAST_SORE}`, style: {fmt: 'int'}},
  ],
  cols: [92, 96, 60, 106, 70, 64, 60, 96],
  defColW: 80,
};
const lapTab: SheetTab = {name: LAPORAN, base: {A1: formula('label')}, cols: [150, 140], defColW: 80};
const targetTab: SheetTab = {
  name: TARGET,
  base: targetCells(),
  styles: [
    {range: 'A1:E1', style: {bold: true}},
    {range: `C2:D${LAST}`, style: {fmt: 'int'}},
    {range: `E2:E${LAST}`, style: {fmt: 'pct1'}},
  ],
  cols: [100, 104, 96, 96, 80],
  defColW: 80,
};

export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Penjualan Kopi Senja 2026',
  tabs: [DATA, LAPORAN, TARGET],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [dataTab, lapTab, targetTab],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  menuItems: {
    Format: [{label: 'Theme'}, {label: 'Number'}, {label: 'Text'}, {label: 'Alignment'}, {label: 'Wrapping'}, {label: 'Merge cells'}, {label: 'Convert to table'}, {label: 'Conditional formatting'}, {label: 'Alternating colors'}, {label: 'Clear formatting'}],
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
    // jendela sempit: panel Conditional format rules menempel di samping tabel, jadi kolom Capaian tetap terlihat
    // berubah warna saat aturan disunting
    rect: {x: 460, y: 44, w: 1000, h: 1024},
    tabs: [{app: A, title: 'Penjualan Kopi Senja 2026 - Google Sheets', url: 'docs.google.com/spreadsheets/d/1KoPiSeNjA…/edit', icon: 'sheets.svg'}],
  },
];

// ---------- waktu adegan dari suara + meme ----------
export const KEYS = ['hook', 'hook2', 'tanya', 'cf', 'baris', 'rehook', 'kunci', 'hijau', 'sore', 'bos', 'pelajaran', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** meme setelah adegan suara: berkas (public/), durasi (detik, = panjang potongan scripts/meme.mjs) */
export const MEMES: Partial<Record<Key, {name: string; src: string; d: number}>> = {
  hook: {name: 'M1', src: 'video/meme/explosion.mp4', d: 1.64},
  rehook: {name: 'M2', src: 'video/meme/damage.mp4', d: 3.27},
  sore: {name: 'M3', src: 'video/meme/wow.mp4', d: 3.55},
};
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {hook2: 0.2, tanya: 0.2, cf: 1.3, baris: 0.3, rehook: 0.5, kunci: 1.3, hijau: 1.5, sore: 0.6, bos: 0.5, pelajaran: 0.4};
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

/** baris Target yang belum tembus pagi hari (koral) */
export const BELUM_PAGI = belum().map((r) => r.row);
/** baris yang berganti warna sore hari (Matcha Latte Jakarta) */
export const GANTI = BERGANTI[0];

/** kamera seluruh tabel Target (judul atas satu baris) */
const TABLE = `${A}:A1:E${LAST}`;
/** kamera panel Conditional format rules sampai Add another rule (judul atas: panel mulai ±y 400 di layar) */
const PANEL = `${A}:cfhead:556`;

export const buildWarna = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);
  const title = (from: number, to: number, lines: string[], hi: string[], tint: number, pos: TitlePos | number, size?: number) =>
    s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: typeof pos === 'number' ? pos : TITLE_TOP[pos], pos: typeof pos === 'number' ? 'tengah' : pos, ...(size ? {size} : {})}, to - from);
  const cam = (at: number, target: string, d: number, zone: {y: number; h: number}, opts: Record<string, any> = {}) => s.at(at).cam(target, d, {zmaxP: 2.4, zminP: 1.9, ...opts, safeP: zone});
  const camTable = (at: number, d = 0.45) => cam(at, TABLE, d, ZONE_P.atas, {zminP: 1.95, zmaxP: 2.05});
  const camPanel = (at: number, d = 0.45, target = PANEL) => cam(at, target, d, ZONE_P.atas, {zmaxP: 1.9});
  const illus = (from: number, to: number, name: string, p: {bubble?: string; who?: string; tint?: string}) => s.at(from).ev('illus', {name, ...p}, to - from);
  const meme = (k: Key) => {
    const m = MEMES[k]!;
    s.at(M[m.name].t).ev('meme', {src: m.src}, M[m.name].d);
  };
  const mark = (from: number, to: number, range: string, p: {color: string; fill?: string; chip?: string; chipAt?: number; from?: string; move?: number; w?: number}) => {
    s.at(from);
    ev('sheet.mark', {range, ...p, chipAt: p.chipAt !== undefined ? sec(p.chipAt) : undefined, move: p.move !== undefined ? sec(p.move) : undefined}, to - from);
  };
  /** seret dari sel `a` ke sel `b` (kolom sama atau beda): kursor ikut, seleksi melebar per baris */
  const drag = (at: number, a: string, b: string, d: number) => {
    s.at(at - 0.3).cur(`${A}:${a}`, 0.28);
    s.at(at).ev('click');
    ev('sheet.select', {a});
    s.at(at + 0.05).cur(`${A}:${b}`, d - 0.05);
    const ra = Number(a.slice(1));
    const rb = Number(b.slice(1));
    const n = rb - ra;
    for (let i = 1; i <= n; i++) {
      s.at(at + (d * i) / n);
      ev('sheet.select', {a, b: `${b[0]}${ra + i}`});
    }
  };
  /** klik tab sheet di bawah: kamera mundur dulu supaya bilah tab terlihat */
  const goTab = (at: number, name: string, _row: number) => {
    s.at(at).cam(`${A}:tab:${name}`, 0.35, {zminP: 1.9, safeP: ZONE_P.bawah});
    s.at(at + 0.05).cur(`${A}:tab:${name}`, 0.35).click(0.04);
    s.at(at + 0.45);
    ev('sheet.tab', {name});
    return at + 0.45;
  };
  /** kursor istirahat di luar tabel/panel */
  const rest = (at: number, target = 'rect:960,1250,1,1', d = 0.35) => s.at(at).cur(target, d);

  // ===== HOOK 1a: bos bertanya (ilustrasi), tab Target hitam putih di belakang =====
  s.at(0).open('chrome', 0.01);
  s.at(0.01).ev('clock', {text: 'Sab 08.10'});
  ev('sheet.tab', {name: TARGET});
  ev('sheet.select', {a: 'G2'});
  camTable(0, 0.01);
  s.at(0).curSet('rect:980,1300,1,1');
  illus(0, endOf('hook') + 0.1, 'ilus-bos', {who: 'Bos', bubble: 'Yang belum tembus\ntarget mana?', tint: 'peach'});

  // ===== M1: Explosion =====
  meme('hook');

  // ===== HOOK 1b: 15 baris hitam, dicek satu-satu pakai jari =====
  title(S.hook2 - 0.05, t('hook2', 'kamu', 0, -0.1), ['15 baris, hitam semua'], ['hitam'], 0, 'atas', 84);
  title(t('hook2', 'kamu'), endOf('hook2') + 0.1, ['Dicek satu-satu'], ['satu-satu'], 3, 'atas', 88);
  {
    const from = t('hook2', 'kamu', 0, 0.1);
    const to = endOf('hook2') - 0.1;
    const each = (to - from) / ROWS.length;
    s.at(from - 0.35).cur(`${A}:E2`, 0.3);
    ROWS.forEach((r, i) => {
      const at = from + i * each;
      mark(at, at + each + 0.12, `A${r.row}:E${r.row}`, {color: '#7a5fd3', fill: 'rgba(122,95,211,0.10)', w: 2});
      s.at(at).cur(`${A}:E${r.row}`, each * 0.8);
    });
    rest(to + 0.05);
  }

  // ===== TANYA: merah sendiri, hijau sendiri? =====
  title(S.tanya, endOf('tanya') + 0.1, ['Nyala sendiri?'], ['sendiri'], 2, 'atas');
  {
    const jakKopi = ROWS.find((r) => r.cabang === 'Jakarta' && r.menu === 'Kopi Susu')!.row;
    const jakLatte = ROWS.find((r) => r.cabang === 'Jakarta' && r.menu === 'Latte')!.row;
    const mAt = t('tanya', 'merah', 0, -0.05);
    const hAt = t('tanya', 'hijau', 0, -0.05);
    mark(mAt, mAt + 0.9, `A${jakKopi}:E${jakKopi}`, {color: CORAL_LINE, fill: 'rgba(255,170,150,0.6)', w: 2.5});
    mark(hAt, hAt + 0.9, `A${jakLatte}:E${jakLatte}`, {color: '#3fb47c', fill: 'rgba(140,220,180,0.6)', w: 2.5});
  }

  // ===== CF: Conditional formatting, aturan nilai di kolom Capaian =====
  const klikAt = t('cf', 'klik', 0, -0.1);
  title(S.cf, klikAt, ['Conditional formatting'], ['conditional'], 1, 'atas', 74);
  drag(t('cf', 'blok', 0, 0.05), 'E2', `E${LAST}`, Math.min(0.9, klikAt - t('cf', 'blok') - 0.2));
  // menu Format -> Conditional formatting (kamera ke bilah menu, judul bawah)
  const menuEnd = tEnd('cf', 'formatting', 1, 0.05);
  cam(klikAt, `${A}:menu:Format+${A}:item:Format:Conditional formatting`, 0.4, ZONE_P.bawah, {zmaxP: 2.0});
  title(klikAt + 0.05, t('cf', 'pilih', 0, -0.1), ['Format →', 'Conditional formatting'], ['conditional'], 4, 'bawah', 70);
  s.at(klikAt + 0.1).cur(`${A}:menu:Format`, 0.3).click(0);
  s.at(klikAt + 0.42);
  ev('sheet.menu', {name: 'Format', item: 'Conditional formatting', hoverAt: sec(menuEnd - klikAt - 0.42 - 0.35)}, menuEnd - klikAt - 0.42);
  s.at(menuEnd - 0.4).cur(`${A}:item:Format:Conditional formatting`, 0.3).click(0);
  // panel aturan r1 terbuka sampai Add another rule (adegan hijau)
  const addAt = t('hijau', 'tambah', 0, 0.05);
  s.at(menuEnd);
  ev('sheet.cfpanel', {id: 'r1', noOut: true}, addAt - menuEnd);
  camPanel(menuEnd, 0.45);
  // Format cells if… -> Less than
  const pilihAt = t('cf', 'pilih', 0, -0.15);
  const dropEnd = tEnd('cf', 'than', 0, 0.05);
  s.at(pilihAt - 0.3).cur(`${A}:cfcond`, 0.28).click(0);
  s.at(pilihAt);
  ev('sheet.cfdrop', {id: 'r1', pick: 'Less than', hoverAt: sec(dropEnd - pilihAt - 0.3)}, dropEnd - pilihAt);
  s.at(dropEnd - 0.32).cur(`${A}:cfitem:Less than`, 0.25).click(0);
  title(t('cf', 'pilih'), endOf('cf') - 1.0, ['less than 100%'], ['100%'], 2, 'atas', 88);
  // nilai 100%
  const valAt = t('cf', 'seratus', 0, -0.1);
  s.at(valAt - 0.3).cur(`${A}:cfvalue`, 0.25).click(0);
  s.at(valAt);
  ev('sheet.cf', {id: 'r1', field: 'value', text: '100%', typeD: sec(tEnd('cf', 'persen') - valAt - 0.05)}, tEnd('cf', 'persen', 0, 0.05) - valAt);
  // warna isi koral
  const warnaAt = t('cf', 'warna', 0, -0.15);
  const merahEnd = tEnd('cf', 'merah', 0, 0.1);
  s.at(warnaAt - 0.3).cur(`${A}:cffill`, 0.28).click(0);
  s.at(warnaAt);
  ev('sheet.cfpalette', {id: 'r1', pick: CORAL, hoverAt: sec(merahEnd - warnaAt - 0.3)}, merahEnd - warnaAt);
  s.at(merahEnd - 0.34).cur(`${A}:cfsw:${CORAL}`, 0.26).click(0);
  camPanel(warnaAt - 0.05, 0.3, PANEL);
  // kamera ke tabel: 8 sel Capaian koral
  const revealAt = merahEnd + 0.1;
  camTable(revealAt);
  s.at(revealAt);
  ev('sheet.select', {a: 'G2'});
  rest(revealAt + 0.05);
  title(endOf('cf') - 1.0, endOf('cf') + 0.15, [`${BELUM_PAGI.length} belum tembus`], ['belum'], 3, 'atas');

  // ===== BARIS: bos maunya satu baris penuh =====
  title(S.baris, endOf('baris') + 0.15, ['Satu baris penuh'], ['baris'], 0, 'atas');
  {
    const at = t('baris', 'satu', 0, -0.2);
    for (const r of BELUM_PAGI) mark(at, endOf('baris') + 0.1, `A${r}:E${r}`, {from: `E${r}`, move: 0.7, color: CORAL_LINE, w: 2.5});
  }

  // ===== REHOOK: custom formula tanpa $ -> merah semua =====
  const blokAt = S.rehook + 0.1;
  const gantiAt = t('rehook', 'ganti', 0, -0.1);
  drag(blokAt, 'A2', `E${LAST}`, Math.min(0.9, gantiAt - blokAt - 0.15));
  title(S.rehook, gantiAt, ['Seluruh tabel'], ['tabel'], 4, 'atas');
  // rentang aturan mengikuti blok (di panel, di luar layar)
  s.at(gantiAt - 0.1);
  ev('sheet.cf', {id: 'r1', field: 'range', text: `A2:E${LAST}`}, 0.05);
  camPanel(gantiAt, 0.4);
  const customAt = t('rehook', 'custom', 0, -0.2);
  const customEnd = tEnd('rehook', 'formula', 0, 0.05);
  s.at(customAt - 0.3).cur(`${A}:cfcond`, 0.28).click(0);
  s.at(customAt);
  ev('sheet.cfdrop', {id: 'r1', pick: 'Custom formula is', value: '', hoverAt: sec(customEnd - customAt - 0.3)}, customEnd - customAt);
  s.at(customEnd - 0.32).cur(`${A}:cfitem:Custom formula is`, 0.25).click(0);
  title(gantiAt + 0.05, tEnd('rehook', 'persen', 0, 0.1), ['Custom formula'], ['custom'], 1, 'atas');
  const sdAt = t('rehook', 'sama', 0, -0.1);
  const lhoAt = t('rehook', 'lho', 0, -0.05);
  s.at(sdAt - 0.3).cur(`${A}:cfvalue`, 0.25).click(0);
  s.at(sdAt);
  ev('sheet.cf', {id: 'r1', field: 'value', from: '', text: RULE_LUPA, typeD: sec(tEnd('rehook', 'persen') - sdAt)}, lhoAt - sdAt);
  camTable(tEnd('rehook', 'persen', 0, 0.05));
  s.at(tEnd('rehook', 'persen', 0, 0.05));
  ev('sheet.select', {a: 'G2'});
  rest(tEnd('rehook', 'persen', 0, 0.1));
  title(tEnd('rehook', 'persen', 0, 0.15), M.M2.t, ['Lho?'], ['lho'], 3, 'atas');

  // ===== M2: Emotional damage =====
  meme('rehook');

  // ===== KUNCI: rumus ikut geser -> kunci kolom pakai $ =====
  const kunciAt = t('kunci', 'kunci', 0, -0.1);
  title(S.kunci - 0.05, kunciAt, ['Rumus ikut geser'], ['geser'], 2, 'atas');
  cam(S.kunci - 0.1, `${A}:B1:F${LAST}`, 0.01, ZONE_P.atas, {zminP: 1.95, zmaxP: 2.05});
  s.at(S.kunci - 0.05).ev('cap', {style: 'code', text: RULE_LUPA, label: 'sel A2 ngecek', top: 410, size: 58, tint: LAVENDER}, t('kunci', 'kolom', 0, -0.1) - (S.kunci - 0.05));
  s.at(t('kunci', 'kolom', 0, -0.05)).ev('cap', {style: 'code', text: '=F2<100%', label: 'sel B2 ngecek', top: 410, size: 58, tint: LAVENDER}, kunciAt - t('kunci', 'kolom', 0, -0.05));
  mark(t('kunci', 'b', 0, -0.1), kunciAt, 'B2', {color: '#7a5fd3', fill: 'rgba(122,95,211,0.12)', w: 3});
  mark(t('kunci', 'f', 0, -0.1), kunciAt, `F2:F${LAST}`, {color: '#7a5fd3', fill: 'rgba(228,221,251,0.85)', w: 2.5});
  // sisipkan $ di kotak rumus panel
  camPanel(kunciAt, 0.4, PANEL);
  title(kunciAt + 0.05, endOf('kunci') - 1.1, ['$ = kunci kolom'], ['kunci'], 1, 'atas');
  const dolarAt = t('kunci', 'dolar', 1, -0.05);
  const dolarEnd = tEnd('kunci', 'dua', 0, 0.1);
  s.at(dolarAt - 0.35).cur(`${A}:cfvalue`, 0.3).click(0);
  s.at(dolarAt);
  ev('sheet.cf', {id: 'r1', field: 'value', text: RULE_MERAH, typeD: sec(0.25)}, dolarEnd - dolarAt);
  camTable(endOf('kunci') - 1.1);
  rest(endOf('kunci') - 1.05);
  title(endOf('kunci') - 1.05, endOf('kunci') + 0.15, [`${BELUM_PAGI.length} baris merah`], ['merah'], 3, 'atas');

  // ===== HIJAU: aturan kedua =====
  camPanel(S.hijau - 0.1, 0.35);
  s.at(S.hijau - 0.15).cur(`${A}:cfadd`, 0.25).click(0);
  s.at(addAt - 0.05);
  ev('sheet.cfpress', {btn: 'add'}, 0.25);
  const doneAt = tEnd('hijau', 'hijau', 0, 0.25);
  s.at(addAt);
  ev('sheet.cfpanel', {id: 'r2', noIn: true}, doneAt + 0.3 - addAt);
  const c2At = addAt + 0.3;
  const c2End = t('hijau', 'lebih', 0, -0.1);
  s.at(c2At - 0.25).cur(`${A}:cfcond`, 0.22).click(0);
  s.at(c2At);
  ev('sheet.cfdrop', {id: 'r2', pick: 'Custom formula is', value: '', hoverAt: sec(c2End - c2At - 0.25)}, c2End - c2At);
  s.at(c2End - 0.27).cur(`${A}:cfitem:Custom formula is`, 0.22).click(0);
  title(S.hijau, endOf('hijau') - 1.4, ['+ aturan hijau'], ['hijau'], 2, 'atas');
  const v2At = t('hijau', 'lebih', 0, -0.05);
  s.at(v2At - 0.05).cur(`${A}:cfvalue`, 0.04).click(0);
  s.at(v2At);
  ev('sheet.cf', {id: 'r2', field: 'value', from: '', text: RULE_HIJAU, typeD: sec(tEnd('hijau', 'persen') - v2At)}, tEnd('hijau', 'persen', 0, 0.05) - v2At);
  const w2At = t('hijau', 'warna', 0, -0.15);
  const w2End = tEnd('hijau', 'hijau', 0, 0.02);
  s.at(w2At - 0.25).cur(`${A}:cffill`, 0.22).click(0);
  s.at(w2At);
  ev('sheet.cfpalette', {id: 'r2', pick: MINT, hoverAt: sec(w2End - w2At - 0.28)}, w2End - w2At);
  s.at(w2End - 0.3).cur(`${A}:cfsw:${MINT}`, 0.24).click(0);
  camPanel(w2At - 0.05, 0.3, PANEL);
  s.at(doneAt - 0.25).cur(`${A}:cfdone`, 0.2).click(0);
  s.at(doneAt);
  ev('sheet.cfpress', {btn: 'done'}, 0.2);
  camTable(doneAt + 0.2);
  rest(doneAt + 0.25);
  title(endOf('hijau') - 1.3, endOf('hijau') + 0.15, [`${ROWS.length - BELUM_PAGI.length} hijau · ${BELUM_PAGI.length} merah`], ['hijau'], 0, 'atas', 84);

  // ===== SORE: data 31 Okt ditempel -> Matcha Latte Jakarta hijau sendiri =====
  s.at(S.sore - 0.2).ev('clock', {text: 'Sab 17.30'});
  title(S.sore - 0.05, t('sore', 'barisnya', 0, -0.1), ['Sabtu sore', '+15 baris'], ['baris'], 2, 'atas', 84);
  const toData = goTab(S.sore - 0.05, DATA, LAST);
  s.at(toData);
  ev('sheet.scroll', {top: (LAST_PAGI - 12) * 25}, 0.01);
  ev('sheet.select', {a: `A${LAST_PAGI + 1}`});
  cam(toData + 0.02, `${A}:A${LAST_PAGI - 9}:D${LAST_PAGI}`, 0.35, ZONE_P.atas, {zminP: 2.05, zmaxP: 2.1});
  rest(toData + 0.05, 'rect:700,420,1,1');
  const pasteAt = t('sore', 'masuk', 0, -0.35);
  s.at(pasteAt);
  ev('sheet.paste', {tab: DATA, set: 'sore'}, 0.8);
  ev('sheet.scroll', {top: (LAST_SORE - 16) * 25}, 0.8);
  cam(pasteAt, `${A}:A${LAST_SORE - 11}:D${LAST_SORE}`, 0.8, ZONE_P.atas, {zminP: 2.05, zmaxP: 2.1});
  // kembali ke Target: omzet dan capaian bergulir dari nilai pagi; baris Matcha Latte Jakarta ditahan koral
  const backAt = t('sore', 'matcha', 0, -0.55);
  const tgtAt = goTab(backAt, TARGET, LAST_SORE);
  s.at(tgtAt);
  ev('sheet.select', {a: 'G2'});
  camTable(tgtAt, 0.4);
  rest(tgtAt + 0.1);
  const rollAt = tgtAt + 0.35;
  const rollD = t('sore', 'barisnya', 0, -0.25) - rollAt;
  const from: Record<string, number> = {};
  for (const r of ROWS) {
    from[`D${r.row}`] = omzet(r);
    from[`E${r.row}`] = capaian(r);
  }
  s.at(rollAt);
  ev('sheet.roll', {tab: TARGET, from}, rollD);
  const gr = GANTI.row;
  s.at(pasteAt);
  ev('sheet.cfhold', {tab: TARGET, range: `A${gr}:E${gr}`, color: CORAL, until: sec(rollAt + rollD), fade: sec(0.4)});
  const hijauAt = t('sore', 'barisnya', 0, -0.1);
  title(hijauAt, M.M3.t, ['Hijau sendiri!'], ['hijau'], 1, 'atas');
  mark(rollAt, M.M3.t, `A${gr}:E${gr}`, {color: '#1e9e6a', w: 3});

  // ===== M3: Oh my God, wow =====
  meme('sore');

  // ===== BOS: tinggal lihat warnanya =====
  const satuAt = t('bos', 'satu', 0, -0.1);
  illus(S.bos - 0.1, satuAt, 'ilus-bos', {who: 'Bos', bubble: 'Oke, yang merah\ndikejar.', tint: 'mint'});
  title(satuAt, endOf('bos') + 0.15, ['Satu detik'], ['detik'], 4, 'atas');

  // ===== PELAJARAN: satu sel vs satu baris (latar krem, tengah) =====
  const pBg = S.pelajaran - 0.15;
  s.at(pBg).ev('kinbg', {}, endOf('pelajaran') + 0.2 - pBg);
  title(S.pelajaran, endOf('pelajaran') + 0.2, ['Satu sel vs satu baris'], ['baris'], 0, 'atas', 72);
  s.at(S.pelajaran + 0.05).ev('cflesson', {top: 430, at2: sec(t('pelajaran', 'mau', 0, -0.1)), hiAt: sec(t('pelajaran', 'dolar', 0, -0.1))}, endOf('pelajaran') + 0.15 - (S.pelajaran + 0.05));

  // ===== CTA: hari kerja (pengantar L1-7) + follow =====
  title(S.cta, t('cta', 'follow', 0, -0.1), ['Next: hari kerja'], ['kerja'], 2, 'atas');
  s.at(t('cta', 'ngitung', 0, -0.1)).ev('minical', {top: 600, month: 'Desember 2026', first: 2, days: 31, marks: [24, 25]}, t('cta', 'follow', 0, -0.1) - t('cta', 'ngitung', 0, -0.1));
  const fAt = t('cta', 'follow', 0, -0.15);
  s.at(fAt).ev('kinbg', {}, END + HOLD - fAt);
  title(t('cta', 'follow'), END + HOLD, ['Follow', 'seri Fondasi Sheets'], ['follow'], 1, 560, 84);
  s.at(t('cta', 'follow', 0, -0.1)).ev('lottie', {name: 'lonceng', x: 540, y: 1100, size: 300, loop: true}, END + HOLD - t('cta', 'follow', 0, -0.1));

  // ===== subtitle per kata =====
  const NUM: [string[], string][] = [
    [['dolar', 'e', 'dua'], '$E2'],
    [['e', 'dua'], 'E2'],
    [['seratus', 'persen'], '100%'],
    [['lima', 'belas'], '15'],
  ];
  for (const k of KEYS) {
    for (const c of chunkWords(mergeWords(words(k), NUM), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'warna',
    name: 'L1-6 Biar yang penting kelihatan duluan (conditional formatting)',
    clock: 'Sab 08.10',
    locale: 'id',
    apps,
    windows,
    tail: -0.4,
    hideDock: true,
    formats: ['9x16'],
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/warna/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const warna = buildWarna();
