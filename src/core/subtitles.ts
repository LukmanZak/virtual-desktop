// Subtitle per kata dari naskah + segmen ucapan nyata (vo.json). Gemini TTS tidak memberi cap waktu kata, jadi waktu kata
// diperkirakan: kata disebar sebanding panjang hurufnya HANYA di dalam waktu bersuara (hening antar-frasa dilewati).
export interface SubWord {
  w: string;
  t0: number; // detik (relatif awal klip suara)
  t1: number;
}

const PHRASE_END = /[.,:;?!]$/;

export const wordTimes = (text: string, segs: [number, number][], dur: number): SubWord[] => {
  const words = text.trim().split(/\s+/);
  const weight = words.map((w) => w.replace(/[^\p{L}\p{N}]/gu, '').length + 1.5);
  // Bila jumlah frasa bertanda baca sama dengan jumlah segmen ucapan, tiap frasa menempati segmennya sendiri
  // (kata disebar sebanding panjang huruf di dalam segmen itu), jadi subtitle tidak mendahului suara di jeda antar-frasa.
  const groups: number[][] = [];
  let g: number[] = [];
  words.forEach((w, i) => {
    g.push(i);
    if (PHRASE_END.test(w)) {
      groups.push(g);
      g = [];
    }
  });
  if (g.length) groups.push(g);
  if (segs.length > 1 && groups.length === segs.length) {
    const out: SubWord[] = new Array(words.length);
    groups.forEach((idx, gi) => {
      const [a, b] = segs[gi];
      const tw = idx.reduce((s, i) => s + weight[i], 0);
      let acc = 0;
      for (const i of idx) {
        const t0 = a + (acc / tw) * (b - a);
        acc += weight[i];
        out[i] = {w: words[i], t0, t1: a + (acc / tw) * (b - a)};
      }
    });
    return out;
  }
  const total = weight.reduce((a, b) => a + b, 0);
  const voiced: [number, number][] = segs.length ? segs : [[0, dur]];
  const V = voiced.reduce((a, [s, e]) => a + (e - s), 0);
  const at = (u: number, side: 'start' | 'end'): number => {
    let rem = u;
    for (const [a, b] of voiced) {
      const len = b - a;
      if (side === 'start' ? rem < len : rem <= len) return a + rem;
      rem -= len;
    }
    return voiced[voiced.length - 1][1];
  };
  let acc = 0;
  return words.map((w, i) => {
    const u0 = (acc / total) * V;
    acc += weight[i];
    const u1 = (acc / total) * V;
    return {w, t0: at(u0, 'start'), t1: at(u1, 'end')};
  });
};

export interface SubChunk {
  /** detik, relatif awal klip */
  t: number;
  d: number;
  words: SubWord[];
}

const HARD = /[.?!]$/;
const SOFT = /[,:;]$/;

/**
 * Memecah kata menjadi baris subtitle: maks `maxWords` kata (4 bila satu kata terakhir kalimat akan menggantung sendirian),
 * putus setelah akhir kalimat, dan setelah koma/titik dua hanya bila baris sudah berisi >= 2 kata (tidak ada baris 1 kata yang berkedip).
 */
export const chunkWords = (words: SubWord[], maxWords = 3): SubChunk[] => {
  const out: SubChunk[] = [];
  let cur: SubWord[] = [];
  const flush = () => {
    if (!cur.length) return;
    out.push({t: Math.max(0, cur[0].t0 - 0.06), d: 0, words: cur});
    cur = [];
  };
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const orphan = next && HARD.test(next.w) && !HARD.test(w.w) && !SOFT.test(w.w) && cur.length === maxWords;
    if (HARD.test(w.w) || (SOFT.test(w.w) && cur.length >= 2) || (cur.length >= maxWords && !orphan) || cur.length > maxWords) flush();
  });
  flush();
  out.forEach((c, i) => {
    const end = c.words[c.words.length - 1].t1 + 0.2;
    const next = out[i + 1]?.t;
    c.d = Math.max(0.12, (next !== undefined ? Math.min(end, next - 0.02) : end) - c.t);
  });
  return out;
};
