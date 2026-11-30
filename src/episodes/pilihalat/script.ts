// Episode AI0-0 "Alat AI mana yang cocok buat kerjaanmu?" (naskah/ai0-0-pilih-alat.md). Seri Dasar Kerja dengan AI, portrait saja.
// Bagan penjelasan, bukan hasil run AI. Suara Rasalgethi per adegan (voice.json -> public/audio/pilihalat/vo + vo.json).
// Semua adegan di desktop macOS: jendela Finder "Aplikasi AI" (enam ikon resmi dalam tiga kelompok, `aifinder`) dan
// ikon berkas di desktop (`desk`). Kamera zoom ke ikon/berkas yang disebut, kursor mengklik; momen teks = layar diredupkan
// (judul sinematik ttl variant 4, atau `aidim` + kartu pastel). VO tanpa nama produk; produk hanya terlihat lewat ikon.
// Adegan "kerjaanmu apa?" mempraktikkan alatnya: jendela chat Gemini (jawaban dari run sungguhan), terminal agen kode
// (kode dari run sungguhan, naskah/ai-run/ai0-0/), dan Chrome dengan tooltip ikon AI + tab situs toko fiktif.
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, ZONE_P, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {AppDef, Episode, WindowDef} from '../../core/types';
import {AI_GROUPS, BROWSER_AI, finderIcon, finderRect, finderRow, finderTip, rectStr} from '../../desktop/pilihalat-layout';
import {CHAT_LINES, CHAT_PROMPT, CODE_FILE, CODE_LINES, CODE_PROMPT, CODE_TOTAL, SITES} from './data';
import vo from './vo.json';
import voice from './voice.json';

// ---------- waktu adegan dari suara ----------
export const KEYS = ['hook', 'tunda', 'kerja', 'ulang', 'sensitif', 'akses', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** detik tambahan setelah suara (visual lebih panjang dari narasi) */
const PAD: Partial<Record<Key, number>> = {hook: 0.3, tunda: 0.4, kerja: 1.4, ulang: 0.6, sensitif: 0.5, akses: 0.8};
const GAP = 0.25;
const LEAD = 0.6;
export const S = {} as Record<Key, number>;
{
  let cursor = LEAD;
  for (const k of KEYS) {
    S[k] = cursor;
    cursor += dur(k) + (PAD[k] ?? 0) + GAP;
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

// ---------- sasaran dunia ----------
const WIN = rectStr(finderRect());
const ROW = [0, 1, 2].map((g) => rectStr(finderRow(g)));
const ICON = (g: number, i = 0) => rectStr(finderIcon(g, i));
// ---------- jendela alat (semua di atas Finder, muat irisan portrait 607 px) ----------
// chat dinaikkan (kolom ketik di atas pita subtitle), terminal diturunkan (prompt di bawah judul atas)
const WIN_RECT = {x: 660, y: 90, w: 600, h: 880};
const CHAT_RECT = {x: 660, y: 40, w: 600, h: 820};
const TERM_RECT = {x: 660, y: 140, w: 600, h: 820};
const CHAT = 'gemini';
const TERM = 'term';
const apps: AppDef[] = [
  {id: CHAT, type: 'web', cfg: {kind: 'chatai'}},
  {id: TERM, type: 'terminal', cfg: {cwd: '~/menu-kopi'}},
  ...SITES.map((x) => ({id: x.id, type: 'web' as const, cfg: {kind: 'site', name: x.name, tint: x.tint, accent: x.accent, items: x.items}})),
];
const windows: WindowDef[] = [
  {id: 'chat', kind: 'chrome', title: 'Chrome', rect: CHAT_RECT, tabs: [{app: CHAT, title: 'Gemini', url: 'gemini.google.com/app', icon: 'ai/gemini.png'}]},
  {id: 'term', kind: 'native', title: 'menu-kopi — claude', app: TERM, rect: TERM_RECT},
  {id: 'browser', kind: 'chrome', title: 'Chrome', rect: WIN_RECT, tabs: SITES.map((x) => ({app: x.id, title: x.name, url: x.url, icon: 'web.svg'}))},
];

/** ikon berkas di desktop (kolom kanan, src/desktop/layout.ts deskIconRect) */
const DESK = [
  {name: 'Laporan mingguan', kind: 'sheets'},
  {name: 'Data pelanggan', kind: 'sheets'},
  {name: 'Kontrak klien.pdf', kind: 'pdf'},
];

export const buildPilihAlat = (): Episode => {
  const s = new Scene();
  const F = (x: number) => sec(x);
  const TOTAL = END + HOLD;
  const hot: {group: number; at: number}[] = [];
  const sel: {icon: string; at: number}[] = [];
  let tip: {at: number; to: number; icons: string[]} | undefined;

  /** judul Label pastel di atas desktop */
  const label = (from: number, to: number, lines: string[], hi: string[], tint: number, pos: TitlePos = 'atas', size = 84) =>
    s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: TITLE_TOP[pos], pos, size}, to - from);
  /** judul sinematik: layar diredupkan, huruf putih besar, kata kunci kuning */
  const cinema = (from: number, to: number, lines: string[], hi: string[], size = 100) => {
    s.at(from).ev('aidim', {a: 0.15, blur: 6}, to - from);
    s.at(from).ev('ttl', {variant: 4, lines, hi, top: TITLE_TOP.atas, pos: 'atas', size}, to - from);
  };
  /** kamera ke sasaran dunia; data dipusatkan di zona di bawah judul atas */
  // kamera selalu `free`: Finder dan ikon desktop bukan jendela aplikasi, jadi pandangan tidak dikunci ke batas jendela
  // (tetap di dalam desktop 1920×1080)
  const cam = (at: number, target: string, d = 0.55, zmaxP = 2.8, zone: TitlePos = 'atas') =>
    s.at(at).cam(target, d, {zmaxP, zminP: 1.78, safeP: ZONE_P[zone], free: true});
  const dim = (from: number, to: number) => {
    s.at(from).ev('aidim', {}, to - from);
    s.at(from).cam(WIN, 0.6, {zmaxP: 1.78, zminP: 1.78, whoosh: false, free: true});
  };
  /** kursor ke ikon lalu klik tepat di `at`; ikon terpilih + kelompoknya melompat */
  const clickIcon = (at: number, g: number, i = 0, move = 0.4) => {
    s.at(at - move).cur(ICON(g, i), move).click(0);
    hot.push({group: g, at: F(at)});
    sel.push({icon: AI_GROUPS[g].icons[i], at: F(at)});
  };
  // ikon berkas desktop: satu kejadian `desk` per pilihan (yang terakhir aktif yang tampil)
  const deskSel: {i: number; at: number}[] = [];
  const clickDesk = (at: number, i: number, move = 0.4) => {
    s.at(at - move).cur(`desk:${i}`, move).click(0);
    deskSel.push({i, at});
  };

  // ===================================================================== 1 HOOK: Finder "Aplikasi AI"
  {
    s.at(0).curSet('rect:1170,820,1,1');
    s.at(0).cam(WIN, 0.01, {zmaxP: 1.78, zminP: 1.78, free: true});
    const chatAt = t('hook', 'chat', 0, -0.1);
    const kodeAt = t('hook', 'agen', 0, -0.1);
    const browserAt = t('hook', 'browser', 0, -0.1);
    const bingungAt = t('hook', 'bingung', 0, -0.15);
    const salahAt = t('hook', 'salah', 0, -0.1);
    // hook belum ada judul: sasaran dipusatkan di zona aman Reels (y 300-1400)
    const HOOK_ZONE = {y: 300, h: 1100};
    for (const [r, at] of [[ROW[0], chatAt], [ROW[1], kodeAt], [ROW[2], browserAt]] as const) s.at(at - 0.15).cam(r, 0.45, {zmaxP: 2.6, zminP: 1.78, safeP: HOOK_ZONE, free: true});
    for (const [g, at] of [[0, chatAt], [1, kodeAt], [2, browserAt]] as const) {
      hot.push({group: g, at: F(at)});
      s.at(at - 0.3).cur(ICON(g, g === 0 ? 1 : 0), 0.3);
      s.at(at).sfx('pop', 0.3);
    }
    // mundur ke seluruh jendela, layar meredup, pertanyaannya muncul
    cam(bingungAt - 0.1, WIN, 0.5, 1.9);
    cinema(bingungAt, salahAt, ['Bingung', 'pakai yang mana?'], ['mana?']);
    cinema(salahAt, S.tunda + 0.05, ['Salah pilih,', 'malah ribet'], ['ribet']);
  }

  // ===================================================================== 2 TUNDA: empat kotak di atas layar redup
  {
    const to = S.kerja + 0.15;
    const a0 = t('tunda', 'empat', 0, -0.05);
    dim(S.tunda - 0.05, to);
    s.at(S.tunda).ev('aigrid', {top: 620, at: [0, 1, 2, 3].map((i) => F(a0 + i * 0.18))}, to - S.tunda);
    label(S.tunda + 0.05, to, ['Empat pertanyaan'], ['empat'], 0, 'atas', 96);
  }

  // ===================================================================== 3 Pertanyaan 1: kerjaanmu apa? (alat dipraktikkan)
  {
    const kalauAt = t('kerja', 'kalau', 0, -0.1);
    const bikinAt = t('kerja', 'bikin', 0, -0.1);
    const kumpulAt = t('kerja', 'ngumpulin', 0, -0.1);
    cinema(S.kerja, kalauAt, ['Satu:', 'kerjaanmu apa?'], ['apa?']);

    // --- chat AI: klik Gemini -> jendela chat, prompt diketik, jawaban (run sungguhan) mengalir
    cam(kalauAt - 0.2, ROW[0], 0.5);
    label(kalauAt, bikinAt, ['Nulis → Chat AI'], ['ai'], 0, 'atas', 80);
    const c1 = t('kerja', 'nulis', 0, 0.1);
    clickIcon(c1, 0, 2);
    s.at(c1 + 0.1).open('chat', 0.4);
    cam(c1 + 0.3, `${CHAT}:input`, 0.45, 2.4);
    const askEnd = c1 + 0.45 + 1.3;
    s.at(c1 + 0.45).ev('chat.ask', {app: CHAT, text: CHAT_PROMPT}, askEnd - (c1 + 0.45));
    const replyAt = askEnd + 0.2;
    cam(askEnd - 0.05, `${CHAT}:reply`, 0.45, 2.2);
    s.at(replyAt).ev('chat.reply', {app: CHAT, lines: CHAT_LINES}, Math.max(1.2, bikinAt - 0.45 - replyAt));
    s.at(bikinAt - 0.15).close('chat', 0.25);

    // --- agen kode: klik Claude Code -> terminal, prompt diketik, kode (run sungguhan) muncul
    cam(bikinAt - 0.15, ROW[1], 0.4);
    label(bikinAt, kumpulAt, ['Web → Agen kode'], ['kode'], 3, 'atas', 80);
    const c2 = bikinAt + 0.45;
    clickIcon(c2, 1, 0, 0.35);
    s.at(c2 + 0.1).open('term', 0.4);
    cam(c2 + 0.3, `${TERM}:prompt`, 0.45, 2.4);
    const prEnd = c2 + 0.45 + 1.1;
    s.at(c2 + 0.45).ev('term.prompt', {app: TERM, text: CODE_PROMPT}, prEnd - (c2 + 0.45));
    const wrAt = prEnd + 0.2;
    cam(wrAt - 0.1, `${TERM}:code`, 0.45, 2.2);
    s.at(wrAt).ev('term.write', {app: TERM, file: CODE_FILE, lines: CODE_LINES, total: CODE_TOTAL}, Math.max(1.2, kumpulAt - 0.5 - wrAt));
    s.at(kumpulAt - 0.15).close('term', 0.25);

    // --- browser AI: klik Chrome -> tooltip ikon AI -> Chrome dengan tab situs-situs
    const tipR = finderTip();
    const row2 = finderRow(2);
    const rowTip = rectStr({x: row2.x, y: row2.y, w: tipR.x + tipR.w - row2.x, h: row2.h});
    cam(kumpulAt - 0.15, rowTip, 0.45, 2.4);
    label(kumpulAt, S.ulang + 0.1, ['Riset → Browser AI'], ['ai'], 2, 'atas', 80);
    const c3 = kumpulAt + 0.35;
    clickIcon(c3, 2, 0, 0.35);
    const tipTo = c3 + 1.5;
    tip = {at: F(c3 + 0.05), to: F(tipTo), icons: BROWSER_AI};
    s.at(tipTo - 0.1).open('browser', 0.4);
    cam(tipTo, `${SITES[0].id}:page`, 0.45, 1.9);
    SITES.slice(1).forEach((x, i) => s.at(tipTo + 0.7 * (i + 1)).tab('browser', x.id));
  }

  // ===================================================================== 4 Pertanyaan 2: bakal diulang?
  {
    const misalAt = t('ulang', 'misalnya', 0, -0.1);
    const ituAt = t('ulang', 'itu', 0, -0.1);
    const hasilAt = t('ulang', 'hasilnya', 0, -0.1);
    const to = S.sensitif + 0.15;
    cinema(S.ulang, misalAt, ['Dua:', 'bakal diulang?'], ['diulang?']);
    s.at(S.ulang + 0.2).close('browser', 0.3);
    // kamera menyeberang ke ikon berkas di desktop (di luar batas jendela -> free)
    cam(S.ulang + 0.4, 'desk:0', 0.8, 2.6);
    label(misalAt, ituAt, ['Laporan tiap minggu'], ['minggu'], 1, 'atas', 80);
    clickDesk(t('ulang', 'laporan', 0, 0), 0, 0.45);
    cam(ituAt - 0.2, ROW[1], 0.6);
    label(ituAt, hasilAt, ['Lebih enak:', 'agen kode'], ['kode'], 3);
    // terminal yang sama dibuka lagi: kodenya sudah ada, tinggal dijalankan lagi
    const agenAt = t('ulang', 'agen', 0, -0.05);
    clickIcon(agenAt, 1, 0);
    s.at(agenAt + 0.1).open('term', 0.4);
    cam(agenAt + 0.25, `${TERM}:code`, 0.45, 2.2);
    dim(hasilAt - 0.05, to);
    s.at(to - 0.3).close('term', 0.25);
    s.at(hasilAt).ev('aiulang', {top: 590, calAt: F(hasilAt + 0.1), toolAt: F(hasilAt + 0.5), fileAt: F(t('ulang', 'tinggal', 0, -0.2))}, to - hasilAt);
    label(hasilAt, to, ['Tinggal jalanin lagi'], ['lagi'], 2, 'atas', 80);
  }

  // ===================================================================== 5 Pertanyaan 3: datanya sensitif?
  {
    const nomorAt = t('sensitif', 'nomor', 0, -0.1);
    const samarAt = t('sensitif', 'samarkan', 0, -0.1);
    const to = S.akses + 0.15;
    cinema(S.sensitif, nomorAt, ['Tiga:', 'datanya sensitif?'], ['sensitif?'], 96);
    cam(S.sensitif + 0.4, 'desk:1+desk:2', 0.8, 2.4);
    label(nomorAt, samarAt, ['Data pelanggan,', 'isi kontrak'], ['pelanggan,', 'kontrak'], 2);
    clickDesk(t('sensitif', 'pelanggan', 0, 0), 1, 0.4);
    clickDesk(t('sensitif', 'kontrak', 0, 0), 2, 0.35);
    s.at(t('sensitif', 'kontrak', 0, 0.2)).ev('lottie', {name: 'peringatan', target: 'desk:2', side: 'kiri', size: 120, gap: 20}, samarAt - t('sensitif', 'kontrak', 0, 0.2));
    dim(samarAt - 0.05, to);
    s.at(samarAt).ev('aisens', {
      top: 590,
      maskAt: F(samarAt + 0.3),
      chips: [
        {t: 'samarkan dulu', at: F(samarAt + 0.1)},
        {t: 'tanya aturan kantor', at: F(t('sensitif', 'tanya', 0, -0.1))},
      ],
      epAt: F(t('sensitif', 'episodenya', 0, -0.2)),
    }, to - samarAt);
    label(samarAt, to, ['Samarkan dulu'], ['samarkan'], 1, 'atas', 88);
  }

  // ===================================================================== 6 Pertanyaan 4: udah punya akses yang mana?
  {
    const pakaiAt = t('akses', 'pakai', 0, -0.1);
    const tohAt = t('akses', 'toh', 0, -0.1);
    const to = S.cta + 0.15;
    cinema(S.akses, pakaiAt, ['Empat:', 'punya yang mana?'], ['mana?']);
    cam(S.akses + 0.4, WIN, 0.7, 1.9);
    clickIcon(pakaiAt + 0.1, 1, 0, 0.5);
    s.at(pakaiAt + 0.2).ev('lottie', {name: 'berhasil', target: ICON(1, 0), side: 'atas', size: 130, gap: -10}, Math.min(2.2, tohAt - pakaiAt - 0.25));
    s.at(pakaiAt + 0.25).sfx('ding', 0.35);
    label(pakaiAt, tohAt, ['Pakai itu aja'], ['aja'], 4, 'atas', 96);
    dim(tohAt - 0.05, to);
    s.at(tohAt).ev('aisteps', {
      top: 640,
      steps: [
        {w: 'Brief', at: F(t('akses', 'brief', 0, -0.05))},
        {w: 'Rencana', at: F(t('akses', 'rencana', 0, -0.05))},
        {w: 'Kerjakan', at: F(t('akses', 'kerjakan', 0, -0.05))},
        {w: 'Periksa', at: F(t('akses', 'periksa', 0, -0.05))},
        {w: 'Pakai', at: F(t('akses', 'pakai', 1, -0.05))},
      ],
    }, to - tohAt);
    label(tohAt, to, ['Langkahnya sama'], ['sama'], 0, 'atas', 88);
  }

  // ===================================================================== 7 CTA: bagan lengkap + Next
  {
    const nextAt = t('cta', 'next', 0, -0.1);
    const followAt = t('cta', 'follow', 0, -0.1);
    dim(S.cta - 0.05, TOTAL);
    s.at(S.cta).ev('aisum', {top: 590, nextAt: F(nextAt)}, TOTAL - S.cta);
    label(S.cta + 0.05, followAt, ['Kirim ke temenmu'], ['temenmu'], 1, 'atas', 88);
    label(followAt, TOTAL, ['Follow, ya!'], ['follow,'], 3, 'atas', 96);
  }

  // ===================================================================== dunia: Finder + ikon berkas
  s.at(0).ev('aifinder', {at: F(0.15), hot, sel, tip}, TOTAL);
  {
    const marks = [{i: -1, at: 0}, ...deskSel];
    marks.forEach((m, j) => {
      const until = marks[j + 1]?.at ?? TOTAL;
      s.at(m.at).ev('desk', {icons: DESK, ...(m.i >= 0 ? {sel: m.i, selAt: F(m.at)} : {})}, until - m.at);
    });
  }

  // ===================================================================== subtitle per kata
  for (const k of KEYS) {
    for (const c of chunkWords(mergeWords(words(k), []), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'pilihalat',
    name: 'AI0-0 Alat AI mana yang cocok buat kerjaanmu?',
    clock: 'Sen 09.12',
    locale: 'id',
    apps,
    windows,
    tail: HOLD - 0.2,
    formats: ['9x16'],
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/pilihalat/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const pilihAlat = buildPilihAlat();
