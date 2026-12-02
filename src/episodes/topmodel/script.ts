// Episode "Top 10 model AI saat ini" (naskah/top-10-model-ai.md, Desember 2026). Reels mandiri, portrait saja.
// Urutan dan skor = papan peringkat BenchLM (benchlm.ai/best/overall, 27 Nov 2026), BUKAN uji sendiri; narasi menyebut sumbernya.
// Suara Rasalgethi per adegan (voice.json -> public/audio/topmodel/vo + vo.json). Desktop macOS diredupkan (`aidim`),
// papan benchlm.ai tiruan di atasnya (`tmboard`, TopModel.tsx): saat model disebut, ikon + nama muncul BESAR di tengah,
// lalu kartunya bergerak mulus ke barisnya. Dua meme (Kazoo setelah nomor 8, Azonto setelah nomor 1).
import {Scene} from '../../core/builder';
import {sec} from '../../core/format';
import {TITLE_TOP, type TitlePos} from '../../core/layout';
import {chunkWords, mergeWords, wordTimes, type SubWord} from '../../core/subtitles';
import type {Episode} from '../../core/types';
import {MODELS} from '../../desktop/topmodel-layout';
import vo from './vo.json';
import voice from './voice.json';

// ---------- waktu adegan dari suara + meme ----------
export const KEYS = ['hook', 'r10', 'r7', 'r5', 'r3', 'r2', 'r1', 'jujur', 'cta'] as const;
type Key = (typeof KEYS)[number];
const info = (k: Key) => (vo as unknown as Record<string, {dur: number; seg: [number, number][]}>)[k];
const dur = (k: Key) => info(k).dur;
const narr = (k: Key) => voice.scenes.find((x) => x.key === k)!.narration;

/** meme setelah adegan suara: berkas (public/), durasi (= potongan scripts/meme.mjs) */
export const MEMES: Partial<Record<Key, {name: string; src: string; d: number}>> = {
  r10: {name: 'M1', src: 'video/meme/whoru.mp4', d: 3.9},
  r1: {name: 'M2', src: 'video/meme/wow.mp4', d: 3.55},
};
/** detik tambahan setelah suara */
const PAD: Partial<Record<Key, number>> = {hook: 0.3, r10: 1.0, r7: 0.3, r5: 0.3, r3: 0.2, r2: 0.4, r1: 0.9, jujur: 0.6};
const GAP = 0.25;
const MEME_IN = 0.12;
const MEME_OUT = 0.12;
const LEAD = 0.4;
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
const hitOf = (k: Key, kata: string, nth: number) => {
  const hit = words(k).filter((w) => clean(w.w) === clean(kata))[nth];
  if (!hit) throw new Error(`kata "${kata}" (ke-${nth}) tidak ada di adegan ${k}`);
  return hit;
};
/** detik absolut saat kata ke-`nth` mulai diucapkan (±0,5 dtk) */
const t = (k: Key, kata: string, nth = 0, plus = 0): number => S[k] + hitOf(k, kata, nth).t0 + plus;
/** detik absolut saat kata ke-`nth` selesai diucapkan */
const tEnd = (k: Key, kata: string, nth = 0, plus = 0): number => S[k] + hitOf(k, kata, nth).t1 + plus;

/** angka di narasi ditulis sebagai kata (TTS); subtitle menggabungkannya lagi jadi digit */
const NUM: [string[], string][] = [
  [['dua', 'ribu', 'dua', 'puluh', 'enam'], '2026'],
  [['sembilan', 'puluh', 'tiga', 'koma', 'dua'], '93,2'],
  [['enam', 'titik', 'satu'], '6.1'],
  [['enam', 'titik', 'dua'], '6.2'],
  [['lima', 'titik', 'lima'], '5.5'],
  [['lima', 'titik', 'dua'], '5.2'],
  [['sepuluh'], '10'],
  [['sembilan'], '9'],
  [['delapan'], '8'],
  [['tujuh'], '7'],
  [['enam'], '6'],
  [['lima'], '5'],
  [['empat'], '4'],
  [['tiga'], '3'],
  [['dua'], '2'],
];

/** tiap model: adegan, kata nomor (kartu besar muncul), kata terakhir nama (kartu mulai bergerak) */
const PLAN: {rank: number; k: Key; num: [string, number]; last: [string, number]}[] = [
  {rank: 10, k: 'r10', num: ['sepuluh', 0], last: ['argon', 0]},
  {rank: 9, k: 'r10', num: ['sembilan', 0], last: ['terra', 0]},
  {rank: 8, k: 'r10', num: ['delapan', 0], last: ['sol', 0]},
  {rank: 7, k: 'r7', num: ['tujuh', 0], last: ['lima', 1]},
  {rank: 6, k: 'r7', num: ['enam', 0], last: ['sol', 0]},
  {rank: 5, k: 'r5', num: ['lima', 0], last: ['astra', 0]},
  {rank: 4, k: 'r5', num: ['empat', 0], last: ['carbon', 0]},
  {rank: 3, k: 'r3', num: ['tiga', 0], last: ['neon', 0]},
  {rank: 2, k: 'r2', num: ['dua', 0], last: ['astra', 0]},
];

export const FLY_D = 26; // frame (±0,87 dtk)

export const buildTopModel = (): Episode => {
  const s = new Scene();
  const TOTAL = END + HOLD;

  const label = (from: number, to: number, lines: string[], hi: string[], tint: number, pos: TitlePos = 'atas', size = 96) =>
    s.at(from).ev('ttl', {variant: 1, lines, hi, tint, top: TITLE_TOP[pos], pos, size}, to - from);

  // ---------- jadwal kartu: muncul besar saat disebut, bergerak ke baris setelah namanya selesai ----------
  const items: {rank: number; name: string; v: string; score: number; appear: number; fly: number; flyD: number}[] = [];
  let prevFly = 0;
  for (const p of PLAN) {
    const m = MODELS.find((x) => x.rank === p.rank)!;
    const appear = Math.max(t(p.k, p.num[0], p.num[1], -0.12), S[p.k], prevFly + 0.3);
    const fly = Math.max(tEnd(p.k, p.last[0], p.last[1], 0.1), appear + 0.95);
    items.push({rank: m.rank, name: m.name, v: m.v, score: m.score, appear: sec(appear), fly: sec(fly), flyD: FLY_D});
    prevFly = fly;
  }
  {
    // juara: nama dibawakan besar, kartu baru bergerak saat skor akan disebut
    const m = MODELS.find((x) => x.rank === 1)!;
    const appear = Math.max(t('r1', 'claude', 0, -0.08), S.r1, prevFly + 0.3);
    const fly = Math.max(t('r1', 'skornya', 0, -0.25), appear + 1.5);
    items.push({rank: 1, name: m.name, v: m.v, score: m.score, appear: sec(appear), fly: sec(fly), flyD: 32});
  }
  const rank2 = items.find((i) => i.rank === 2)!;

  // ===================================================================== latar: desktop diredupkan
  s.at(0).curSet('rect:1170,820,1,1');
  s.at(0).cam('rect:660,200,600,600', 0.01, {zmaxP: 1.78, zminP: 1.78, whoosh: false, free: true});
  s.at(0).ev('aidim', {a: 1, blur: 10}, TOTAL);

  // ===================================================================== papan
  s.at(0).ev(
    'tmboard',
    {
      items,
      wait1At: rank2.fly + rank2.flyD,
      shrinkAt: sec(S.jujur + 0.1),
      hideAt: sec(S.cta - 0.05),
    },
    S.cta + 0.2,
  );

  // ===================================================================== judul per adegan
  label(S.hook + 0.05, endOf('hook') + 0.2, ['Top 10 model AI'], ['top'], 0, 'atas', 104);
  label(S.r10, endOf('r10'), ['10 → 8'], ['10'], 4, 'atas', 120);
  label(S.r7 - 0.05, S.r5 - 0.05, ['7 dan 6'], ['7'], 3, 'atas', 120);
  label(S.r5 - 0.05, S.r3 - 0.05, ['5 dan 4'], ['5'], 1, 'atas', 120);
  label(S.r3 - 0.05, S.r2 - 0.05, ['Nomor 3'], ['3'], 4, 'atas', 130);
  label(S.r2 - 0.05, S.r1 - 0.05, ['Nomor 2'], ['2'], 1, 'atas', 130);
  label(S.r1 - 0.05, endOf('r1'), ['Nomor 1'], ['1'], 0, 'atas', 150);
  label(S.jujur, endOf('jujur') + GAP, ['Satu papan,', 'bukan hukum'], ['hukum'], 2, 'bawah', 76);
  label(t('cta', 'follow', 0, -0.1), TOTAL, ['Follow, ya!'], ['follow,'], 0, 'atas', 104);

  // ===================================================================== meme + CTA
  for (const k of KEYS) {
    const m = MEMES[k];
    if (m) s.at(M[m.name].t).ev('meme', {src: m.src}, M[m.name].d);
  }
  s.at(S.cta).ev('tmcta', {card2At: sec(t('cta', 'next', 0, -0.1))}, TOTAL - S.cta);

  // ===================================================================== subtitle per kata
  for (const k of KEYS) {
    for (const c of chunkWords(mergeWords(words(k), NUM), 3)) {
      s.at(S[k] + c.t).ev('sub', {words: c.words.map((w) => ({w: w.w, t0: sec(S[k] + w.t0), t1: sec(S[k] + w.t1)}))}, c.d);
    }
  }

  s.at(END);
  return s.build({
    id: 'topmodel',
    name: 'Top 10 model AI saat ini (Desember 2026)',
    clock: 'Rab 09.41',
    locale: 'id',
    apps: [],
    windows: [],
    tail: HOLD - 0.2,
    formats: ['9x16'],
    hideDock: true,
    layoutCheck: true,
    voice: KEYS.map((k) => ({file: `audio/topmodel/vo/${k}.wav`, t: sec(S[k]), d: sec(dur(k))})),
  });
};

export const topModel = buildTopModel();
