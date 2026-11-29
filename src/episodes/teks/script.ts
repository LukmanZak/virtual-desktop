// Episode L1-8 "Rapiin teks hasil copy-paste" (naskah/l1-8-teks-berantakan.md). Seri Fondasi Kerja, portrait saja.
// Dibuka di desktop macOS: notifikasi chat Pak Bos masuk, diklik, Chrome terbuka di tab Member (data hasil copy-paste
// dari grup WA). Suara Achird per adegan (voice.json -> public/audio/teks/vo + vo.json); tiga sisipan meme
// (public/video/meme, dibuat scripts/meme.mjs) memotong narasi di jeda kalimat.
// Benang merah nomor HP Budi: "0812-0000 1001" dan 81200001001 (dua tulisan, satu orang) -> 6281200001001 -> link Chat
// -> UNIQUE: 8 member ternyata 7. Semua nilai di layar dihitung mesin rumus (src/engine/formula.ts).
// Tata letak: tabel penuh -> judul ATAS; mengetik di sel -> judul BAWAH (kartu rumus di antara tabel dan judul).
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, ZONE_P, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import type {SheetCfg, SheetTab} from '../../apps/sheets/layout';
import type {WaCfg} from '../../apps/web/WaWeb';
import {isErr} from '../../engine/formula';
import vo from './vo.json';
import voice from './voice.json';
import {
  BUDI,
  F_CHAT,
  F_NAMA,
  F_UNIK_MENTAH,
  F_UNIK_RAPI,
  F_WA1,
  F_WA2,
  F_WA3,
  F_WA_MID,
  LAST,
  MEMBER,
  NUM_ROWS,
  ROWS,
  VALUE_MSG,
  calcOf,
  filledCells,
  memberCells,
} from './data';

const A = 'sheets';
const W = 'wa';
const LAVENDER = '#e4ddfb';
const LAV_LINE = '#7a5fd3';
const CORAL_LINE = '#f29b7b';
const BUTTER = '#ffe08a';
const MINT = '#d6f2e6';
const PEACH = '#ffd9c7';

// ---------- nilai yang tampil: dihitung mesin rumus ----------
const FINAL = calcOf(filledCells(3, {chat: true, bonus: true}));
const STEP1 = calcOf(filledCells(1));
export const WA_BUDI = String(FINAL.value('D2'));
export const UNIK = {mentah: FINAL.value('G2') as number, rapi: FINAL.value('G3') as number};
/** baris yang #VALUE! setelah langkah REGEXREPLACE pertama (harus = NUM_ROWS) */
export const ERR_ROWS = ROWS.filter((r) => isErr(STEP1.value(`D${r.row}`))).map((r) => r.row);
if (WA_BUDI !== String(FINAL.value('D7'))) throw new Error('nomor Budi tidak sama setelah dirapikan');

// ---------- Google Sheets + halaman wa.me ----------
const memberTab: SheetTab = {
  name: MEMBER,
  base: memberCells(),
  styles: [
    {range: 'A1:G1', style: {bold: true}},
    {range: 'F2:F3', style: {color: '#5f6368', italic: true}},
    {range: 'G2:G3', style: {bold: true, align: 'center'}},
  ],
  // F = label bonus, G = angka bonus, H = ruang kosong (kotak ketik rumus G melebar ke kanan)
  cols: [138, 140, 120, 124, 60, 92, 46, 90],
  defColW: 80,
};
export const sheetCfg: SheetCfg = {
  skin: 'google',
  title: 'Member Kopi Senja',
  tabs: [MEMBER],
  cols: [],
  defColW: 80,
  base: {},
  styles: [],
  sheets: [memberTab],
  menus: ['File', 'Edit', 'View', 'Insert', 'Format', 'Data', 'Tools', 'Extensions', 'Help'],
  extItems: [],
};
// tiruan WhatsApp Web: chat dengan nomor dari link wa.me terbuka (nomor belum disimpan -> judul = nomornya)
const waCfg: WaCfg = {
  kind: 'whatsapp',
  phone: WA_BUDI,
  chats: [
    {name: 'Pak Bos', msg: 'Kirim promo ke semua member WA ya', time: '10.04'},
    {name: 'Grup Member Kopi Senja', msg: 'Rina: Promo minggu ini apa kak?', time: '09.58', unread: 3},
    {name: 'Dapur Kopi Senja', msg: 'Stok susu tinggal 2 karton', time: '09.30'},
    {name: 'Supplier Biji Kopi', msg: 'Pesanan Senin dikirim pagi ya', time: 'Kemarin'},
    {name: 'Ibu', msg: 'Jangan lupa makan siang', time: 'Kemarin'},
  ],
};
const apps: AppDef[] = [
  {id: A, type: 'sheets', cfg: sheetCfg},
  {id: W, type: 'web', cfg: waCfg},
];
const windows: WindowDef[] = [
  {
    id: 'chrome',
    kind: 'chrome',
    title: 'Chrome',
    dock: 'chrome',
    rect: {x: 460, y: 44, w: 1000, h: 1024},
    tabs: [
      {app: A, title: 'Member Kopi Senja - Google Sheets', url: 'docs.google.com/spreadsheets/d/1MeMbErKoPi…/edit', icon: 'sheets.svg'},
      {app: W, title: 'WhatsApp', url: `web.whatsapp.com/send?phone=${WA_BUDI}`, icon: 'wa-web.svg'},
    ],
  },
];

// ---------- waktu adegan dari suara + meme ----------
export const KEYS = ['hook', 'hook2', 'tanya', 'tanya2', 'nama', 'nomor', 'rehook', 'nol', 'awalan', 'jawab', 'bonus', 'pelajaran', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** meme setelah adegan suara: berkas (public/), durasi (detik, = panjang potongan scripts/meme.mjs) */
export const MEMES: Partial<Record<Key, {name: string; src: string; d: number}>> = {
  hook2: {name: 'M1', src: 'video/meme/ron.mp4', d: 3.0},
  rehook: {name: 'M2', src: 'video/meme/whoru.mp4', d: 3.9},
  jawab: {name: 'M3', src: 'video/meme/panda.mp4', d: 4.12},
};
/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {hook: 0.7, hook2: 0.3, tanya: 0.5, tanya2: 0.3, nama: 0.9, nomor: 1.0, rehook: 0.7, nol: 0.9, awalan: 1.0, jawab: 0.9, bonus: 0.9, pelajaran: 0.5};
const GAP = 0.3;
const MEME_IN = 0.12;
const MEME_OUT = 0.12;
/** notifikasi masuk dulu (bunyi ding), baru narasi mulai */
const LEAD = 1.0;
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
const HOLD = 1.6;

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

/** posisi atas kartu rumus besar (di bawah tabel, di atas judul bawah 1150) */
const FX_TOP = 905;
/** sel terpilih saat tidak ada yang dikerjakan (di luar pandangan) */
const IDLE = 'J20';

export const buildTeks = (): Episode => {
  const s = new Scene();
  const ev = (k: string, p: Record<string, any> = {}, d = 0) => s.ev(k, {app: A, ...p}, d);
  const title = (from: number, to: number, lines: string[], hi: string[], tint: number, pos: TitlePos | number, size?: number) =>
    s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: typeof pos === 'number' ? pos : TITLE_TOP[pos], pos: typeof pos === 'number' ? 'tengah' : pos, ...(size ? {size} : {})}, to - from);
  const cam = (at: number, target: string, d: number, zone: {y: number; h: number}, opts: Record<string, any> = {}) => s.at(at).cam(target, d, {zmaxP: 2.4, zminP: 1.9, ...opts, safeP: zone});
  /** tabel di zona tengah (judul atas) */
  const camTable = (at: number, target: string, d = 0.45) => cam(at, `${A}:${target}`, d, ZONE_P.atas, {zminP: 1.9, zmaxP: 2.2});
  /** tabel di zona atas layar (judul bawah), kartu rumus besar di antara tabel dan judul */
  const camTableB = (at: number, target: string, d = 0.4) => cam(at, `${A}:${target}`, d, {y: 160, h: 600}, {zminP: 1.9, zmaxP: 2.0});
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
  /** klik sel lalu pilih */
  const clickCell = (at: number, ref: string, move = 0.3) => {
    s.at(at).cur(`${A}:${ref}`, move).click(0);
    select(at + move, ref);
  };
  /** seret-isi ref -> baris terakhir */
  const fillDown = (at: number, col: string, d = 0.6) => {
    select(at - 0.25, `${col}2`);
    s.at(at - 0.22).cur(`${A}:handle:${col}2`, 0.2);
    s.at(at);
    ev('sheet.fill', {from: `${col}2`, to: `${col}${LAST}`}, d);
    s.at(at).cur(`${A}:handle:${col}${LAST}`, d);
    return at + d;
  };
  const F = (x: number) => sec(x);

  // ===================================================================== HOOK 1a: desktop, chat bos masuk, diklik
  const notifAt = 0.35;
  const clickAt = t('hook', 'dibuka', 0, -0.05);
  const openAt = clickAt + 0.12;
  s.at(0).curSet('rect:1560,420,1,1');
  s.at(0);
  ev('sheet.select', {a: IDLE});
  s.at(0).ev('desk', {icons: [{name: 'Menu baru.pdf', kind: 'pdf'}, {name: 'Foto promo.png', kind: 'image'}]}, openAt + 0.5);
  // kamera desktop: pojok kanan atas (notifikasi + ikon), di luar batas jendela Chrome -> free
  // kotak dari tepi atas dunia: bilah menu macOS ikut terlihat, notifikasi tidak terpotong
  s.at(0).cam('rect:1440,0,470,760', 0.01, {free: true, zminP: 1.9, zmaxP: 2.0, safeP: ZONE_P.bawah});
  s.at(notifAt).ev('notif', {title: 'Pak Bos', when: 'sekarang', line1: 'Kirim promo ke semua member WA ya', line2: 'Datanya di sheet Member', icon: 'chat.svg', pressAt: F(clickAt)}, clickAt + 0.3 - notifAt);
  s.sfx('ding', 0.45);
  title(S.hook, openAt + 0.1, ['Pesan dari bos'], ['bos'], 3, 'bawah');
  s.at(clickAt - 0.55).cur('notif:0', 0.5);
  s.at(clickAt).click(0);
  s.at(openAt).open('chrome', 0.45);
  camTable(openAt, 'A1:B10', 0.5);
  rest(openAt + 0.5, `${A}:D11`, 0.4);
  title(openAt + 0.35, S.hook2, ['Daftar member'], ['member'], 1, 'atas');

  // ===================================================================== HOOK 1b: masalah hasil copy-paste
  {
    const spasiAt = t('hook2', 'spasinya', 0, -0.05);
    const hurufAt = t('hook2', 'hurufnya', 0, -0.05);
    const stripAt = t('hook2', 'strip', 0, -0.05);
    const titikAt = t('hook2', 'titik', 0, -0.05);
    const kurungAt = t('hook2', 'kurung', 0, -0.05);
    const nolAt = t('hook2', 'nol', 0, -0.1);
    const to = M.M1.t;
    title(S.hook2, to, ['Hasil copy-paste'], ['copy-paste'], 2, 'atas');
    // titik koral di spasi berlebih (A2, A4, A8) sampai nama dirapikan
    s.at(spasiAt);
    ev('sheet.spaces', {refs: ['A2', 'A4', 'A8']}, endOf('nama') + 0.2 - spasiAt);
    const coral = {color: CORAL_LINE, fill: 'rgba(255,194,179,0.22)', w: 3};
    for (const r of ['A2', 'A4', 'A8']) mark(spasiAt, to, r, coral);
    for (const r of ['A3', 'A9']) mark(hurufAt, to, r, coral);
    mark(stripAt, to, 'B2', coral);
    mark(titikAt, to, 'B5', coral);
    mark(kurungAt, to, 'B6', coral);
    for (const r of NUM_ROWS) mark(nolAt, to, `B${r}`, {...coral, chip: 'nol hilang', chipAt: nolAt + 0.15});
  }

  // ===== M1: Ron buang komputer =====
  meme('hook2');

  // ===================================================================== TANYA 2a: ketik ulang satu-satu? 300 baris?
  {
    const kaloAt = t('tanya', 'kalo', 0, -0.1);
    title(S.tanya, endOf('tanya') + 0.1, ['Satu-satu?'], ['satu-satu'], 4, 'atas');
    camTable(S.tanya - 0.05, 'A1:C10', 0.01);
    rest(S.tanya - 0.05, `${A}:D11`, 0.01);
    clickCell(S.tanya + 0.1, 'C2', 0.35);
    // mengetik ulang nama, pelan, lalu dibatalkan (tidak tersimpan)
    s.at(S.tanya + 0.5);
    ev('sheet.type', {ref: 'C2', text: 'Budi Santoso', cancel: true}, kaloAt - 0.1 - (S.tanya + 0.5));
    rest(kaloAt - 0.1, `${A}:D11`, 0.3);
    select(kaloAt - 0.05, IDLE);
    // baris bertambah cepat: gulir sampai baris 300. Kamera dikunci ke kotak dunia (sasaran sel ikut bergulir)
    s.at(kaloAt - 0.02).cam('rect:506,320,398,250', 0.01, {zmaxP: 2.2, zminP: 1.9, safeP: ZONE_P.atas, whoosh: false});
    s.at(kaloAt);
    ev('sheet.scroll', {top: (300 - 30) * 25}, endOf('tanya') - 0.15 - kaloAt);
  }

  // ===================================================================== TANYA 2b: gimana kalo rumus yang ngerapiin?
  {
    s.at(S.tanya2 - 0.25);
    ev('sheet.scroll', {top: 0}, 0.01);
    camTable(S.tanya2 - 0.25, 'B1:E10', 0.01);
    rest(S.tanya2 - 0.25, `${A}:F11`, 0.01);
    title(S.tanya2, endOf('tanya2') + 0.15, ['Pakai rumus?'], ['rumus'], 1, 'atas');
    mark(t('tanya2', 'rumus', 0, -0.1), endOf('tanya2') + 0.2, 'C1:E1', {color: LAV_LINE, fill: 'rgba(196,182,245,0.40)', w: 3});
  }

  // ===================================================================== NAMA 3: TRIM + PROPER
  {
    const trimAt = t('nama', 'trim', 0, -0.25);
    const properAt = t('nama', 'proper', 0, -0.05);
    const tarikAt = t('nama', 'tarik', 0, -0.1);
    camTableB(S.nama - 0.1, 'A1:C10');
    clickCell(S.nama + 0.15, 'C2', 0.35);
    s.at(trimAt);
    ev('sheet.type', {ref: 'C2', text: F_NAMA(2), typeD: F(tEnd('nama', 'besarkecilnya', 0, -0.2) - trimAt)}, tarikAt - 0.35 - trimAt);
    title(S.nama, tarikAt - 0.1, ['TRIM + PROPER'], ['trim', 'proper'], 0, 'bawah');
    s.at(trimAt).ev('fxparts', {
      top: FX_TOP,
      size: 44,
      label: 'rumus di C2',
      parts: [
        {s: '='},
        {s: 'PROPER(', at: F(properAt), bg: MINT, tag: 'Aa'},
        {s: 'TRIM(', at: F(trimAt + 0.25), bg: LAVENDER, tag: 'spasi'},
        {s: 'A2'},
        {s: '))'},
      ],
    }, tarikAt - 0.3 - trimAt);
    camTable(tarikAt - 0.3, 'A1:C10', 0.4);
    const done = fillDown(tarikAt + 0.1, 'C', 0.7);
    rest(done + 0.1, `${A}:D11`);
    select(done + 0.15, IDLE);
    title(tarikAt, endOf('nama') + 0.1, ['Nama beres'], ['beres'], 3, 'atas');
  }

  // ===================================================================== NOMOR 4: REGEXREPLACE buang bukan angka
  {
    const rxAt = t('nomor', 'regexreplace', 0, -0.2);
    const tarikAt = t('nomor', 'tarik', 0, -0.1);
    camTableB(S.nomor - 0.1, 'B1:D10');
    clickCell(S.nomor + 0.15, 'D2', 0.35);
    s.at(rxAt);
    ev('sheet.type', {ref: 'D2', text: F_WA1(2), typeD: F(tEnd('nomor', 'angka', 0, -0.1) - rxAt)}, tarikAt - 0.35 - rxAt);
    title(S.nomor, tarikAt - 0.1, ['REGEXREPLACE'], ['regexreplace'], 2, 'bawah', 84);
    s.at(rxAt).ev('fxparts', {
      top: FX_TOP,
      size: 40,
      label: 'rumus di D2',
      parts: [
        {s: '=REGEXREPLACE(', at: F(rxAt + 0.1), bg: LAVENDER},
        {s: 'B2'},
        {s: '; '},
        {s: String.raw`"\D"`, at: F(t('nomor', 'bukan', 0, -0.05)), bg: BUTTER, tag: 'bukan angka'},
        {s: '; '},
        {s: '""', at: F(t('nomor', 'buang', 0, -0.05)), bg: PEACH, tag: 'dibuang'},
        {s: ')'},
      ],
    }, tarikAt - 0.3 - rxAt);
    camTable(tarikAt - 0.3, 'B1:D10', 0.4);
    const done = fillDown(tarikAt + 0.1, 'D', 0.7);
    rest(done + 0.1, `${A}:E11`);
    select(done + 0.15, IDLE);
  }

  // ===================================================================== REHOOK 5a: dua baris #VALUE!
  {
    const to = M.M2.t;
    title(S.rehook, to, ['#VALUE!'], ['#value!'], 2, 'atas');
    for (const r of ERR_ROWS) mark(S.rehook, to, `D${r}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.25)', w: 3});
    // keterangan galat di bawah baris error kedua (dua tanda tetap terlihat); kamera melebar ke kanan supaya kotaknya utuh
    const tipRow = ERR_ROWS[ERR_ROWS.length - 1];
    camTable(S.rehook - 0.1, 'D1:H12', 0.35);
    s.at(S.rehook).cur(`${A}:D${tipRow}`, 0.35);
    s.at(S.rehook + 0.4);
    ev('sheet.tip', {ref: `D${tipRow}`, title: 'Error', text: VALUE_MSG(String(STEP1.value(`B${tipRow}`)))}, to - (S.rehook + 0.4));
  }

  // ===== M2: Kazoo Kid "Wait a minute... who are you?" =====
  meme('rehook');

  // ===================================================================== NOL 5b: angka -> &"" jadi teks
  {
    const angkaAt = t('nol', 'angka', 0, -0.1);
    const tambahAt = t('nol', 'tambahin', 0, -0.15);
    const kutipAt = t('nol', 'kutip', 0, -0.1);
    const typeEnd = tEnd('nol', 'kutip', 1, 0.05);
    const enterAt = Math.max(typeEnd + 0.15, t('nol', 'belakangnya', 0, 0.1));
    camTable(S.nol - 0.1, 'B1:D10', 0.01);
    rest(S.nol - 0.1, `${A}:E11`, 0.01);
    title(S.nol, tambahAt - 0.1, ['Nol hilang = angka'], ['angka'], 4, 'atas', 84);
    for (const r of NUM_ROWS) mark(S.nol + 0.2, tambahAt - 0.1, `B${r}`, {color: CORAL_LINE, fill: 'rgba(255,194,179,0.22)', w: 3, chip: 'angka', chipAt: angkaAt});
    // sunting D2: sisipkan &"" di belakang B2
    camTableB(tambahAt - 0.2, 'B1:D10');
    clickCell(tambahAt - 0.1, 'D2', 0.3);
    s.at(kutipAt);
    ev('sheet.type', {ref: 'D2', from: F_WA1(2), text: F_WA2(2), typeD: F(typeEnd - kutipAt)}, enterAt - kutipAt);
    title(tambahAt, enterAt + 0.1, ['&"" = jadi teks'], ['teks'], 0, 'bawah', 84);
    s.at(tambahAt).ev('fxparts', {
      top: FX_TOP,
      size: 40,
      label: 'rumus di D2',
      parts: [{s: '=REGEXREPLACE('}, {s: 'B2'}, {s: '&""', at: F(kutipAt), bg: BUTTER, tag: 'jadi teks'}, {s: String.raw`; "\D"; "")`}],
    }, enterAt - tambahAt);
    camTable(enterAt - 0.05, 'B1:D10', 0.4);
    const done = fillDown(enterAt + 0.3, 'D', 0.6);
    rest(done + 0.1, `${A}:E11`);
    select(done + 0.15, IDLE);
    title(enterAt + 0.15, endOf('nol') + 0.1, ['Error hilang'], ['hilang'], 3, 'atas');
    for (const r of NUM_ROWS) mark(done + 0.05, endOf('nol') + 0.2, `D${r}`, {color: '#3fb47c', fill: 'rgba(160,225,195,0.25)', w: 3});
  }

  // ===================================================================== AWALAN 6: 0 / 62 / kosong -> 62
  {
    const startType = S.awalan + 0.45;
    const midEnd = startType + 0.75;
    const nolAt = t('awalan', 'nol', 0, -0.1);
    const typeEnd = tEnd('awalan', 'dua', 1, 0.05);
    const enterAt = Math.max(typeEnd + 0.2, t('awalan', 'sekarang', 0, -0.35));
    camTableB(S.awalan - 0.1, 'B1:D10');
    clickCell(S.awalan + 0.05, 'D2', 0.3);
    // pembungkus luar diketik dulu (tidak disimpan), lalu argumen awalannya
    s.at(startType);
    ev('sheet.type', {ref: 'D2', from: F_WA2(2), text: F_WA_MID(2), cancel: true}, midEnd - startType);
    s.at(midEnd);
    ev('sheet.type', {ref: 'D2', from: F_WA_MID(2), text: F_WA3(2), typeD: F(Math.max(0.5, typeEnd - midEnd))}, enterAt - midEnd);
    title(S.awalan, enterAt, ['Awalan 62'], ['62'], 1, 'bawah');
    s.at(startType).ev('fxparts', {
      top: FX_TOP - 15,
      size: 31,
      label: 'rumus di D2',
      parts: [
        {s: '=REGEXREPLACE(', at: F(startType + 0.1), bg: LAVENDER},
        {s: String.raw`REGEXREPLACE(B2&""; "\D"; "");`},
        {s: '\n'},
        {s: '              '},
        {s: '"^(62|0)?"', at: F(nolAt), bg: BUTTER, tag: '0 · 62 · kosong'},
        {s: '; '},
        {s: '"62"', at: F(t('awalan', 'dua', 1, -0.15)), bg: MINT, tag: 'jadi 62'},
        {s: ')'},
      ],
    }, enterAt - startType);
    camTable(enterAt - 0.05, 'B1:D10', 0.4);
    const done = fillDown(enterAt + 0.3, 'D', 0.6);
    rest(done + 0.1, `${A}:E11`);
    select(done + 0.15, IDLE);
    title(enterAt + 0.1, endOf('awalan') + 0.1, ['Semua 628…'], ['628…'], 3, 'atas');
    mark(done + 0.05, endOf('awalan') + 0.2, `D2:D${LAST}`, {color: '#3fb47c', fill: 'rgba(160,225,195,0.22)', w: 3});
  }

  // ===================================================================== JAWAB 7: HYPERLINK -> klik -> chat kebuka
  {
    const hlAt = t('jawab', 'hyperlink', 0, -0.2);
    const typeEnd = tEnd('jawab', 'nomornya', 0, -0.05);
    const klikAt = t('jawab', 'klik', 0, -0.05);
    const enterAt = Math.min(typeEnd + 0.15, klikAt - 1.2);
    camTableB(S.jawab - 0.1, 'D1:H10');
    clickCell(S.jawab + 0.05, 'E2', 0.3);
    s.at(hlAt);
    ev('sheet.type', {ref: 'E2', text: F_CHAT(2), typeD: F(Math.max(0.6, enterAt - 0.15 - hlAt))}, enterAt - hlAt);
    title(S.jawab, enterAt, ['HYPERLINK'], ['hyperlink'], 0, 'bawah');
    s.at(hlAt).ev('fxparts', {
      top: FX_TOP,
      size: 36,
      label: 'rumus di E2',
      parts: [
        {s: '=HYPERLINK(', at: F(hlAt + 0.1), bg: LAVENDER},
        {s: '"https://wa.me/"', at: F(t('jawab', 'wa', 0, -0.05)), bg: BUTTER},
        {s: '&'},
        {s: 'D2', at: F(t('jawab', 'nomornya', 0, -0.05)), bg: MINT},
        {s: '; "Chat")'},
      ],
    }, enterAt - hlAt);
    // D..H: kolom Chat dan kotak pratinjau tautan (300 px ke kanan) utuh
    camTable(enterAt, 'D1:H10', 0.4);
    const done = fillDown(enterAt + 0.3, 'E', 0.45);
    rest(done + 0.05, `${A}:F11`, 0.25);
    // klik sel tautan -> pratinjau -> klik URL -> tab baru wa.me
    const c1 = Math.max(done + 0.35, klikAt);
    title(enterAt + 0.1, c1 + 0.75, ['Klik = chat'], ['chat'], 1, 'atas');
    s.at(c1 - 0.3).cur(`${A}:E2`, 0.28).click(0);
    select(c1, 'E2');
    const c2 = c1 + 0.75;
    s.at(c1 + 0.08);
    ev('sheet.linkpop', {ref: 'E2', url: `https://wa.me/${WA_BUDI}`, hoverAt: F(0.45)}, c2 + 0.05 - (c1 + 0.08));
    s.at(c1 + 0.3).cur(`${A}:linkurl:E2`, 0.35);
    s.at(c2).click(0);
    s.at(c2 + 0.1).tab('chrome', W);
    // WhatsApp Web: kamera ke panel chat (kepala chat + pemberitahuan enkripsi di atas, kolom ketik di bawah)
    waCfg.openAt = F(c2 + 0.15);
    s.at(c2 + 0.1).cam(`${W}:chathead`, 0.4, {zminP: 1.9, zmaxP: 1.9, safeP: ZONE_P.bawah});
    title(c2 + 0.3, M.M3.t, ['Satu klik'], ['klik'], 3, 'bawah');
    rest(c2 + 0.45, `${W}:composer`, 0.4);
  }

  // ===== M3: Kung Fu Panda =====
  meme('jawab');

  // ===================================================================== BONUS 8: UNIQUE 8 -> 7
  {
    const sebelumAt = t('bonus', 'sebelum', 0, -0.1);
    const sesudahAt = t('bonus', 'sesudah', 0, -0.1);
    const g2End = Math.min(sesudahAt - 0.35, t('bonus', 'dua', 0, 0.1));
    const g3End = Math.min(t('bonus', 'delapan', 0, -0.2), t('bonus', 'dobel', 0, 0.2));
    s.at(S.bonus - 0.12).tab('chrome', A);
    camTableB(S.bonus - 0.12, 'D1:H10', 0.01);
    s.at(S.bonus - 0.12);
    ev('sheet.set', {ref: 'F2', text: 'HP mentah'});
    ev('sheet.set', {ref: 'F3', text: 'WA rapi'});
    rest(S.bonus - 0.12, `${A}:G6`, 0.01);
    clickCell(S.bonus + 0.05, 'G2', 0.3);
    s.at(sebelumAt);
    ev('sheet.type', {ref: 'G2', text: F_UNIK_MENTAH, typeD: F(Math.max(0.6, g2End - 0.2 - sebelumAt))}, g2End - sebelumAt);
    s.at(sesudahAt);
    ev('sheet.type', {ref: 'G3', text: F_UNIK_RAPI, typeD: F(Math.max(0.6, g3End - 0.2 - sesudahAt))}, g3End - sesudahAt);
    title(S.bonus, g3End, ['UNIQUE'], ['unique'], 2, 'bawah');
    mark(g2End, endOf('bonus') + 0.2, 'G2', {color: LAV_LINE, fill: 'rgba(196,182,245,0.3)', w: 3});
    mark(g3End, endOf('bonus') + 0.2, 'G3', {color: '#3fb47c', fill: 'rgba(160,225,195,0.3)', w: 3});
    const dobelAt = t('bonus', 'dobel', 0, -0.2);
    for (const r of BUDI) mark(dobelAt, endOf('bonus') + 0.2, `D${r}`, {color: '#e0a800', fill: 'rgba(255,224,138,0.55)', w: 3, ...(r === BUDI[1] ? {chip: 'Budi', chipAt: dobelAt + 0.2} : {})});
    camTable(g3End + 0.05, 'D1:H10', 0.4);
    rest(g3End + 0.1, `${A}:H11`, 0.3);
    select(g3End + 0.15, IDLE);
    title(g3End + 0.1, endOf('bonus') + 0.15, [`${UNIK.mentah} → ${UNIK.rapi} member`], ['→'], 1, 'atas', 84);
  }

  // ===================================================================== PELAJARAN 9: sebelum -> sesudah (latar krem)
  {
    const bg = S.pelajaran - 0.15;
    s.at(bg).ev('kinbg', {}, endOf('pelajaran') + 0.3 - bg);
    title(S.pelajaran, endOf('pelajaran') + 0.3, ['Satu kolom, satu rumus'], ['rumus'], 1, 'atas', 76);
    s.at(S.pelajaran + 0.05).ev('teksba', {top: 560, before: [ROWS[0].nama, ROWS[0].hp], after: [String(FINAL.value('C2')), WA_BUDI], afterAt: F(t('pelajaran', 'biar', 0, -0.2))}, endOf('pelajaran') + 0.25 - (S.pelajaran + 0.05));
  }

  // ===================================================================== CTA 10: Level 1 tamat, pilih jalur
  {
    const bg = S.cta - 0.1;
    const tamatEnd = tEnd('cta', 'tamat', 0, 0.05);
    const nextAt = t('cta', 'next', 0, -0.1);
    const komenAt = t('cta', 'komen', 0, -0.1);
    s.at(bg).ev('kinbg', {}, END + HOLD - bg);
    title(S.cta, nextAt, ['Level 1 tamat'], ['tamat'], 3, 'atas');
    title(nextAt, komenAt, ['Pilih jalurmu'], ['jalurmu'], 1, 'atas');
    title(komenAt, END + HOLD, ['Komen di bawah'], ['komen'], 2, 'atas');
    s.at(S.cta + 0.05).ev('jalur', {
      top: 400,
      modules: ['Data rapi', 'Validasi', 'XLOOKUP', 'Pivot', 'QUERY', 'Format warna', 'Hari kerja', 'Teks rapi'],
      litFrom: F(S.cta + 0.25),
      litTo: F(tamatEnd - 0.45),
      mergeAt: F(tamatEnd - 0.15),
      done: 'Fondasi Kerja',
      paths: [
        {name: 'HR & Admin', ex: 'slip gaji otomatis', icon: 'hr', at: F(t('cta', 'hr', 0, -0.1)), tint: LAVENDER},
        {name: 'Accounting & Finance', ex: 'laporan laba rugi', icon: 'fin', at: F(t('cta', 'keuangan', 0, -0.1)), tint: MINT},
        {name: 'Sales & Marketing', ex: 'komisi bertingkat', icon: 'sales', at: F(t('cta', 'sales', 0, -0.1)), tint: PEACH},
        {name: 'Gudang & Operasional', ex: 'titik pesan ulang', icon: 'gudang', at: F(t('cta', 'gudang', 0, -0.1)), tint: '#fff1b8'},
        {name: 'Guru', ex: 'rapor & remedial', icon: 'guru', at: F(t('cta', 'guru', 0, -0.1)), tint: '#d6ecfb'},
        {name: 'Data Analyst', ex: 'data mentah → siap analisis', icon: 'data', at: F(t('cta', 'data', 0, -0.1)), tint: '#f6dcef'},
      ],
      bubbleAt: F(komenAt + 0.1),
    }, END + HOLD - (S.cta + 0.05));
    s.at(komenAt + 0.2).ev('lottie', {name: 'lonceng', x: 960, y: 1430, size: 150, loop: true}, END + HOLD - (komenAt + 0.2));
  }

  // ===================================================================== subtitle per kata
  const NUM: [string[], string][] = [
    [['tiga', 'ratus'], '300'],
    [['enam', 'dua'], '62'],
    [['wa', 'titik', 'me'], 'wa.me'],
    [['level', 'satu'], 'Level 1'],
  ];
  for (const k of KEYS) {
    for (const c of chunkWords(mergeWords(words(k), NUM), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'teks',
    name: 'L1-8 Rapiin teks hasil copy-paste (TRIM, PROPER, REGEXREPLACE, HYPERLINK, UNIQUE)',
    clock: 'Jum 10.05',
    locale: 'id',
    apps,
    windows,
    tail: -0.4,
    hideDock: true,
    formats: ['9x16'],
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/teks/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const teks = buildTeks();
