// Tata letak murni untuk tiruan chat Gemini beberapa giliran (ChatThread.tsx, episode AI0-1 dan seterusnya).
// Markdown keluaran asli run (naskah/ai-run/<episode>/) diurai di sini dan dipatahkan per baris SENDIRI memakai lebar
// huruf Inter dari src/core/inter-widths.json (diambil dari public/fonts/inter-var.woff2 dengan fontTools), supaya
// komponen, penyelesai target kamera, dan tes memakai geometri yang sama persis. Komponen merender tiap baris
// `white-space: pre` dengan `font-kerning: none`, jadi lebar di layar = lebar hitungan.
// Didukung (sesuai isi run): heading #..####, butir */-/1. bertingkat, kutipan >, garis ---, tabel | dengan <br>,
// **tebal**, *miring*, `kode`, $rumus$ dan $$rumus$$ (\frac \text \mathbf \cdot \times \rightarrow \alpha ^ _ {,}), emoji.
import WIDTHS from '../../core/inter-widths.json';

export type Run = {
  t: string;
  b?: boolean;
  i?: boolean;
  code?: boolean;
  /** huruf variabel rumus (miring) */
  mi?: boolean;
  sup?: boolean;
  sub?: boolean;
  frac?: {num: Run[]; den: Run[]};
  /** spasi tipis di kiri/kanan operator rumus (px pada ukuran huruf baris) */
  padL?: number;
  padR?: number;
};

export interface LLine {
  x: number;
  y: number;
  h: number;
  fs: number;
  runs: Run[];
  color?: string;
  /** utas, giliran, bagian ('u' = pesan pengguna, 'm' = jawaban) */
  th: number;
  turn: number;
  part: 'u' | 'm';
  /** awal baris di teks cari bagian ini */
  at: number;
  text: string;
  /** sel tabel [baris, kolom] bila baris ini ada di sel */
  cell?: [number, number];
  /** huruf tebal karena sel kepala tabel / heading */
  mono?: boolean;
}
export interface Deco {
  kind: 'hr' | 'bar' | 'cell' | 'bubble' | 'icon' | 'bullet';
  x: number;
  y: number;
  w: number;
  h: number;
  th: number;
  turn: number;
  part: 'u' | 'm';
  head?: boolean;
  /** sel tabel [baris, kolom] */
  cell?: [number, number];
  /** teks penanda butir ('•', '◦', '1.') */
  mark?: string;
}
export interface TurnBox {
  u: {x: number; y: number; w: number; h: number};
  m: {x: number; y: number; w: number; h: number};
}
export interface ThreadLayout {
  lines: LLine[];
  decos: Deco[];
  turns: TurnBox[];
  height: number;
  /** teks cari per bagian, kunci `${turn}:${part}` */
  text: Record<string, string>;
}
export interface Turn {
  user: string;
  model: string;
}

// ---------- ukuran ----------
export const FS = 19;
export const LH = 30;
const P_GAP = 10;
const BUBBLE_MAX = 440;
const BUBBLE_PAD_X = 20;
const BUBBLE_PAD_Y = 14;
const ICON = 30;
const GAP_UM = 26;
const GAP_TURN = 44;
const PAD_TOP = 20;
const T_FS = 14.5;
const T_LH = 21;
const T_PAD_X = 8;
const T_PAD_Y = 7;
const HEAD: Record<number, {fs: number; lh: number; gap: number}> = {
  1: {fs: 25, lh: 36, gap: 14},
  2: {fs: 23, lh: 33, gap: 12},
  3: {fs: 21, lh: 31, gap: 10},
  4: {fs: 19.5, lh: 30, gap: 8},
};

// ---------- lebar huruf ----------
type WT = Record<string, Record<string, number>>;
const WT_ = WIDTHS as unknown as WT;
const EMOJI = /\p{Extended_Pictographic}/u;
/** lebar satu karakter dalam em */
export const charEm = (c: string, bold = false, code = false) => {
  if (code) return 0.6;
  if (EMOJI.test(c)) return 1.3;
  const tbl = WT_[bold ? '700' : '400'];
  return tbl[c] ?? (c.charCodeAt(0) > 0xff ? 0.9 : 0.6);
};
const runFs = (r: Run, fs: number) => (r.sup || r.sub ? fs * 0.7 : r.code ? fs * 0.88 : fs);
/** lebar satu run (px) */
export const runW = (r: Run, fs: number): number => {
  if (r.frac) {
    const f2 = fs * 0.82;
    return Math.max(runsW(r.frac.num, f2), runsW(r.frac.den, f2)) + 8 + (r.padL ?? 0) + (r.padR ?? 0);
  }
  const f = runFs(r, fs);
  let w = 0;
  for (const c of Array.from(r.t)) w += charEm(c, !!r.b, !!r.code) * f;
  return w + (r.code ? 10 : 0) + (r.padL ?? 0) + (r.padR ?? 0);
};
export const runsW = (rs: Run[], fs: number) => rs.reduce((a, r) => a + runW(r, fs), 0);
/** teks polos run (untuk cari) */
export const runText = (r: Run): string => (r.frac ? `${r.frac.num.map(runText).join('')}/${r.frac.den.map(runText).join('')}` : r.t);

// ---------- rumus (bagian kecil TeX, sesuai isi run) ----------
const SYM: Record<string, string> = {cdot: '·', times: '×', rightarrow: '→', alpha: 'α'};
const OPS = new Set(['=', '>', '<', '+', '−', '×', '·', '→']);
/** "{...}" mulai di s[i] -> [isi, indeks setelah "}"] */
const group = (s: string, i: number): [string, number] => {
  if (s[i] !== '{') return [s[i] ?? '', i + 1];
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === '{') depth++;
    else if (s[j] === '}' && --depth === 0) return [s.slice(i + 1, j), j + 1];
  }
  return [s.slice(i + 1), s.length];
};
export const parseTex = (s: string, base: Partial<Run> = {}): Run[] => {
  const out: Run[] = [];
  const push = (r: Run) => {
    const prev = out[out.length - 1];
    const same = (a: Run, b: Run) => !a.frac && !b.frac && !!a.b === !!b.b && !!a.mi === !!b.mi && !!a.sup === !!b.sup && !!a.sub === !!b.sub && !a.padL && !a.padR && !b.padL && !b.padR;
    if (prev && same(prev, r)) prev.t += r.t;
    else out.push(r);
  };
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '\\') {
      const m = /^\\([a-zA-Z]+)/.exec(s.slice(i));
      if (!m) {
        i += 2;
        continue;
      }
      const name = m[1];
      i += m[0].length;
      if (name === 'frac') {
        const [a, j] = group(s, i);
        const [b, k] = group(s, j);
        i = k;
        out.push({t: '', frac: {num: parseTex(a, base), den: parseTex(b, base)}, padL: 2, padR: 2});
      } else if (name === 'text' || name === 'mathbf') {
        const [a, j] = group(s, i);
        i = j;
        if (name === 'text') push({t: a, ...base});
        else for (const r of parseTex(a, {...base, b: true})) out.push(r.mi ? {...r, mi: false} : r);
      } else if (SYM[name]) {
        const sym = SYM[name];
        if (OPS.has(sym)) out.push({t: sym, ...base, padL: 4, padR: 4});
        else push({t: sym, ...base, mi: true});
      }
      continue;
    }
    if (c === '{') {
      const [a, j] = group(s, i);
      i = j;
      // {,} = koma desimal tanpa spasi
      for (const r of parseTex(a, base)) out.push(r);
      continue;
    }
    if (c === '^' || c === '_') {
      const [a, j] = group(s, i + 1);
      i = j;
      for (const r of parseTex(a, {...base, [c === '^' ? 'sup' : 'sub']: true})) out.push(r);
      continue;
    }
    if (c === ' ') {
      i++;
      continue;
    }
    const sym = c === '-' ? '−' : c;
    if (OPS.has(sym)) out.push({t: sym, ...base, padL: 4, padR: 4});
    else push({t: sym, ...base, mi: /[A-Za-z]/.test(c) && !base.b});
    i++;
  }
  return out;
};

// ---------- markdown sebaris ----------
export const parseInline = (s: string, st: {b?: boolean; i?: boolean} = {}): Run[] => {
  const out: Run[] = [];
  let buf = '';
  const flush = () => {
    if (buf) out.push({t: buf, ...(st.b ? {b: true} : {}), ...(st.i ? {i: true} : {})});
    buf = '';
  };
  let i = 0;
  while (i < s.length) {
    if (s[i] === '`') {
      const j = s.indexOf('`', i + 1);
      if (j > i) {
        flush();
        out.push({t: s.slice(i + 1, j), code: true});
        i = j + 1;
        continue;
      }
    }
    if (s[i] === '$') {
      const j = s.indexOf('$', i + 1);
      if (j > i) {
        flush();
        for (const r of parseTex(s.slice(i + 1, j), st.b ? {b: true} : {})) out.push(r);
        i = j + 1;
        continue;
      }
    }
    if (s.startsWith('**', i)) {
      const j = s.indexOf('**', i + 2);
      if (j > i) {
        flush();
        out.push(...parseInline(s.slice(i + 2, j), {...st, b: true}));
        i = j + 2;
        continue;
      }
    }
    if (s[i] === '*' && s[i + 1] !== ' ') {
      const j = s.indexOf('*', i + 1);
      if (j > i + 1 && s[j - 1] !== ' ') {
        flush();
        out.push(...parseInline(s.slice(i + 1, j), {...st, i: true}));
        i = j + 1;
        continue;
      }
    }
    buf += s[i];
    i++;
  }
  flush();
  return out;
};

// ---------- pematah baris ----------
/** potong run menjadi kata (spasi menempel di akhir kata); run rumus/pecahan/kode tetap utuh */
const tokens = (rs: Run[]): Run[][] => {
  const words: Run[][] = [];
  let cur: Run[] = [];
  for (const r of rs) {
    if (r.frac || r.code || r.mi !== undefined || r.sup || r.sub || r.padL) {
      cur.push(r);
      continue;
    }
    const parts = r.t.split(/(?<= )/);
    parts.forEach((p, k) => {
      cur.push({...r, t: p});
      if (p.endsWith(' ') && (k < parts.length - 1 || true)) {
        words.push(cur);
        cur = [];
      }
    });
  }
  if (cur.length) words.push(cur);
  return words;
};
const merge = (rs: Run[]): Run[] => {
  const out: Run[] = [];
  for (const r of rs) {
    const p = out[out.length - 1];
    if (p && !p.frac && !r.frac && !p.code && !r.code && !p.padL && !p.padR && !r.padL && !r.padR && !!p.b === !!r.b && !!p.i === !!r.i && !!p.mi === !!r.mi && !!p.sup === !!r.sup && !!p.sub === !!r.sub) p.t += r.t;
    else out.push({...r});
  }
  return out;
};
/** patahkan run ke baris selebar w px; spasi di ujung baris dibuang */
export const wrap = (rs: Run[], w: number, fs: number): Run[][] => {
  const lines: Run[][] = [];
  let cur: Run[] = [];
  let cw = 0;
  for (const word of tokens(rs)) {
    const ww = runsW(word, fs);
    const trail = word[word.length - 1]?.t.endsWith(' ') ? charEm(' ') * fs : 0;
    if (cur.length && cw + ww - trail > w) {
      lines.push(cur);
      cur = [];
      cw = 0;
    }
    cur.push(...word);
    cw += ww;
  }
  if (cur.length) lines.push(cur);
  return lines.map((l) => {
    const m = merge(l);
    const last = m[m.length - 1];
    if (last && !last.frac) last.t = last.t.replace(/ +$/, '');
    return m.filter((r) => r.frac || r.t.length);
  });
};

// ---------- tata letak utas ----------
type Block =
  | {k: 'p'; runs: Run[]; quote?: boolean}
  | {k: 'h'; level: number; runs: Run[]}
  | {k: 'li'; level: number; mark: string; runs: Run[]; quote?: boolean}
  | {k: 'math'; runs: Run[]}
  | {k: 'hr'}
  | {k: 'gap'}
  | {k: 'table'; rows: string[][]};

export const parseBlocks = (md: string): Block[] => {
  const src = md.replace(/\r\n/g, '\n').split('\n');
  const out: Block[] = [];
  for (let i = 0; i < src.length; i++) {
    let l = src[i];
    if (/^\s*\|/.test(l)) {
      const rows: string[][] = [];
      while (i < src.length && /^\s*\|/.test(src[i])) {
        const cells = src[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      i--;
      out.push({k: 'table', rows});
      continue;
    }
    const quote = /^\s*>/.test(l);
    if (quote) l = l.replace(/^\s*>\s?/, '');
    if (!l.trim()) {
      out.push({k: 'gap'});
      continue;
    }
    if (/^\s*---+\s*$/.test(l)) {
      out.push({k: 'hr'});
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(l);
    if (h) {
      out.push({k: 'h', level: h[1].length, runs: parseInline(h[2], {b: true})});
      continue;
    }
    const dm = /^\s*\$\$(.*)\$\$\s*$/.exec(l);
    if (dm) {
      out.push({k: 'math', runs: parseTex(dm[1])});
      continue;
    }
    const li = /^(\s*)([*-]|\d+\.)\s+(.*)$/.exec(l);
    if (li) {
      const level = li[1].length >= 2 ? 1 : 0;
      out.push({k: 'li', level, mark: /\d/.test(li[2]) ? li[2] : level ? '◦' : '•', runs: parseInline(li[3].replace(/ {2}$/, '')), quote});
      continue;
    }
    out.push({k: 'p', runs: parseInline(l.trim()), quote});
  }
  return out;
};

const lineH = (runs: Run[], fs: number, lh: number) => (runs.some((r) => r.frac) ? Math.round(fs * 2.7) : runs.some((r) => r.sup || r.sub) ? lh + 2 : lh);

/** tata letak satu utas percakapan (koordinat isi, y = 0 di atas isi gulir), lebar area isi w */
export const layoutThread = (turns: Turn[], w: number, th = 0): ThreadLayout => {
  const lines: LLine[] = [];
  const decos: Deco[] = [];
  const boxes: TurnBox[] = [];
  const text: Record<string, string> = {};
  let y = PAD_TOP;
  const add = (turn: number, part: 'u' | 'm', runs: Run[], x: number, ly: number, h: number, fs: number, extra: Partial<LLine> = {}) => {
    const key = `${turn}:${part}`;
    const t = runs.map(runText).join('');
    const prev = text[key] ?? '';
    const at = prev.length + (prev ? 1 : 0);
    text[key] = prev ? `${prev} ${t}` : t;
    lines.push({x, y: ly, h, fs, runs, th, turn, part, at, text: t, ...extra});
  };

  turns.forEach((tn, ti) => {
    // ---- pesan pengguna (gelembung kanan)
    const inner = BUBBLE_MAX - BUBBLE_PAD_X * 2;
    const paras = tn.user.split('\n');
    const wrapped = paras.map((p) => (p.trim() ? wrap([{t: p}], inner, FS) : [[]]));
    const widest = Math.max(...wrapped.flat().map((l) => runsW(l, FS)));
    const bw = Math.min(BUBBLE_MAX, Math.ceil(widest) + BUBBLE_PAD_X * 2 + 2);
    const bx = w - 24 - bw;
    const uy = y;
    let ly = y + BUBBLE_PAD_Y;
    wrapped.forEach((pl, pi) => {
      for (const l of pl) {
        add(ti, 'u', l, bx + BUBBLE_PAD_X, ly, LH, FS);
        ly += LH;
      }
      if (pi < wrapped.length - 1) ly += 6;
    });
    const bh = ly - uy + BUBBLE_PAD_Y;
    decos.push({kind: 'bubble', x: bx, y: uy, w: bw, h: bh, th, turn: ti, part: 'u'});
    y = uy + bh + GAP_UM;

    // ---- jawaban
    const x0 = 24 + ICON + 14;
    const cw = w - x0 - 24;
    const my = y;
    decos.push({kind: 'icon', x: 24, y: my, w: ICON, h: ICON, th, turn: ti, part: 'm'});
    let cy = my + 2;
    let prevGap = true;
    const blocks = parseBlocks(tn.model);
    for (const b of blocks) {
      if (b.k === 'gap') {
        if (!prevGap) cy += P_GAP;
        prevGap = true;
        continue;
      }
      prevGap = false;
      if (b.k === 'hr') {
        cy += 8;
        decos.push({kind: 'hr', x: x0, y: cy, w: cw, h: 1, th, turn: ti, part: 'm'});
        cy += 14;
        continue;
      }
      if (b.k === 'h') {
        const H = HEAD[b.level];
        cy += H.gap / 2;
        for (const l of wrap(b.runs, cw, H.fs)) {
          add(ti, 'm', l, x0, cy, H.lh, H.fs);
          cy += H.lh;
        }
        cy += H.gap / 2;
        continue;
      }
      if (b.k === 'math') {
        const h = lineH(b.runs, FS, LH) + 8;
        const ww = runsW(b.runs, FS);
        add(ti, 'm', b.runs, x0 + Math.max(0, (cw - ww) / 2), cy + 4, h - 8, FS);
        cy += h;
        continue;
      }
      if (b.k === 'table') {
        const ncol = Math.max(...b.rows.map((r) => r.length));
        const cells = b.rows.map((r, ri) => Array.from({length: ncol}, (_, ci) => (r[ci] ?? '').split(/<br\s*\/?>/i).map((s) => parseInline(s, ri === 0 ? {b: true} : {}))));
        // lebar kolom: minimal kata terpanjang, sisa dibagi menurut panjang isi
        const minW = Array.from({length: ncol}, (_, ci) => Math.max(...cells.map((r) => Math.max(...r[ci].flatMap((p) => tokens(p).map((wd) => runsW(wd, T_FS))), 30))));
        const len = Array.from({length: ncol}, (_, ci) => Math.max(...cells.map((r) => r[ci].reduce((a, p) => a + runsW(p, T_FS), 0))));
        const avail = cw - ncol * T_PAD_X * 2;
        const base = minW.map((m) => Math.min(m, avail / ncol));
        const rest = Math.max(0, avail - base.reduce((a, v) => a + v, 0));
        const extra = len.map((l, ci) => Math.max(0, l - base[ci]));
        const tot = extra.reduce((a, v) => a + v, 0) || 1;
        const colW = base.map((v, ci) => v + (rest * extra[ci]) / tot);
        cy += 4;
        cells.forEach((row, ri) => {
          const laid = row.map((parts, ci) => parts.flatMap((p) => (p.length ? wrap(p, colW[ci], T_FS) : [[]])));
          const rh = Math.max(...laid.map((ls) => ls.length)) * T_LH + T_PAD_Y * 2;
          let cx = x0;
          laid.forEach((ls, ci) => {
            const cwid = colW[ci] + T_PAD_X * 2;
            decos.push({kind: 'cell', x: cx, y: cy, w: cwid, h: rh, th, turn: ti, part: 'm', head: ri === 0, cell: [ri, ci]});
            ls.forEach((l, k) => add(ti, 'm', l, cx + T_PAD_X, cy + T_PAD_Y + k * T_LH, T_LH, T_FS, {cell: [ri, ci]}));
            cx += cwid;
          });
          cy += rh;
        });
        cy += 10;
        continue;
      }
      // paragraf, butir (boleh di dalam kutipan)
      const quote = (b as {quote?: boolean}).quote;
      const qx = quote ? 18 : 0;
      const indent = b.k === 'li' ? 26 + b.level * 26 : 0;
      const lx = x0 + qx + indent;
      const top = cy;
      const ls = wrap(b.runs, cw - qx - indent, FS);
      if (b.k === 'li') decos.push({kind: 'bullet', x: lx - 22, y: cy, w: 20, h: LH, th, turn: ti, part: 'm', mark: b.mark});
      for (const l of ls) {
        const h = lineH(l, FS, LH);
        add(ti, 'm', l, lx, cy, h, FS, quote ? {color: '#3c4043'} : {});
        cy += h;
      }
      if (quote) decos.push({kind: 'bar', x: x0 + 2, y: top, w: 3, h: cy - top, th, turn: ti, part: 'm'});
      cy += b.k === 'li' ? 4 : 6;
    }
    const mh = cy - my;
    boxes.push({u: {x: bx, y: uy, w: bw, h: bh}, m: {x: x0, y: my, w: cw, h: mh}});
    y = cy + GAP_TURN;
  });
  return {lines, decos, turns: boxes, height: y, text};
};

// ---------- cari teks -> kotak ----------
/** posisi x tiap karakter teks cari baris (panjang = text.length + 1) */
export const charXs = (l: LLine): number[] => {
  const xs: number[] = [0];
  let x = 0;
  for (const r of l.runs) {
    const t = runText(r);
    if (r.frac) {
      const w = runW(r, l.fs);
      for (let k = 1; k <= t.length; k++) xs.push(x + (w * k) / t.length);
      x += w;
      continue;
    }
    const f = runFs(r, l.fs);
    const chars = Array.from(r.t);
    chars.forEach((c, k) => {
      x += charEm(c, !!r.b, !!r.code) * f + (k === 0 ? (r.padL ?? 0) + (r.code ? 5 : 0) : 0) + (k === chars.length - 1 ? (r.padR ?? 0) + (r.code ? 5 : 0) : 0);
      // karakter di luar BMP (emoji) dihitung 2 unit string
      for (let u = 0; u < c.length; u++) xs.push(x);
    });
  }
  return xs;
};

export interface Anchor {
  /** utas (0 = percakapan pertama) */
  th?: number;
  turn: number;
  part: 'u' | 'm';
  /** potongan teks (tanpa tanda markdown); wajib kecuali `cell` */
  find?: string;
  nth?: number;
  /** akhir rentang: potongan teks setelah `find` (rentang dari awal find sampai akhir `to`) */
  to?: string;
  /** seluruh sel tabel [baris, kolom] di giliran ini */
  cell?: [number, number];
  /** lebarkan ke seluruh baris */
  full?: boolean;
}
export type Rect = {x: number; y: number; w: number; h: number};

/** kotak per baris (koordinat isi) untuk satu jangkar; melempar galat bila teks tidak ditemukan */
export const anchorRects = (L: ThreadLayout, a: Anchor): Rect[] => {
  if (a.cell) {
    const d = L.decos.find((x) => x.kind === 'cell' && x.turn === a.turn && x.cell![0] === a.cell![0] && x.cell![1] === a.cell![1]);
    if (!d) throw new Error(`sel ${a.cell} tidak ada di giliran ${a.turn}`);
    return [{x: d.x, y: d.y, w: d.w, h: d.h}];
  }
  const key = `${a.turn}:${a.part}`;
  const hay = L.text[key];
  if (hay === undefined) throw new Error(`bagian ${key} tidak ada`);
  if (!a.find) throw new Error(`jangkar tanpa find/cell di ${key}`);
  const needle = a.find;
  let from = -1;
  for (let n = 0, p = 0; n <= (a.nth ?? 0); n++) {
    from = hay.indexOf(needle, p);
    if (from < 0) throw new Error(`teks "${a.find}" (ke-${a.nth ?? 0}) tidak ada di ${key}`);
    p = from + 1;
  }
  let end = from + needle.length;
  if (a.to) {
    const k = hay.indexOf(a.to, from);
    if (k < 0) throw new Error(`teks akhir "${a.to}" tidak ada setelah "${a.find}" di ${key}`);
    end = k + a.to.length;
  }
  const out: Rect[] = [];
  for (const l of L.lines) {
    if (l.turn !== a.turn || l.part !== a.part) continue;
    const s = Math.max(from, l.at);
    const e = Math.min(end, l.at + l.text.length);
    if (s >= e) continue;
    const xs = charXs(l);
    const x0 = a.full ? 0 : xs[s - l.at];
    const x1 = a.full ? xs[xs.length - 1] : xs[e - l.at];
    out.push({x: l.x + x0 - 3, y: l.y + 1, w: x1 - x0 + 6, h: l.h - 2});
  }
  if (!out.length) throw new Error(`teks "${a.find}" tidak terpetakan ke baris di ${key}`);
  return out;
};
export const unionRects = (rs: Rect[]): Rect => {
  const x = Math.min(...rs.map((r) => r.x));
  const y = Math.min(...rs.map((r) => r.y));
  return {x, y, w: Math.max(...rs.map((r) => r.x + r.w)) - x, h: Math.max(...rs.map((r) => r.y + r.h)) - y};
};
