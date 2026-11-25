// Pembantu notasi A1 (kolom huruf, baris angka). Indeks kolom/baris di sini berbasis nol.

export const colToIdx = (col: string): number => {
  let n = 0;
  for (const ch of col.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
};

export const idxToCol = (idx: number): string => {
  let s = '';
  let i = idx + 1;
  while (i > 0) {
    const m = (i - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    i = Math.floor((i - 1) / 26);
  }
  return s;
};

export interface Ref {
  c: number;
  r: number;
  absC: boolean;
  absR: boolean;
}

export const parseRef = (s: string): Ref | null => {
  const m = /^(\$?)([A-Za-z]{1,3})(\$?)(\d{1,5})$/.exec(s.trim());
  if (!m) return null;
  return {c: colToIdx(m[2]), r: parseInt(m[4], 10) - 1, absC: m[1] === '$', absR: m[3] === '$'};
};

export const refStr = (c: number, r: number): string => `${idxToCol(c)}${r + 1}`;

export interface Range {
  c0: number;
  r0: number;
  c1: number;
  r1: number;
}

/** 'H2' atau 'H2:J11' (urutan bebas) -> kotak sel. */
export const parseRange = (s: string): Range | null => {
  const parts = s.split(':');
  const a = parseRef(parts[0]);
  const b = parseRef(parts[1] ?? parts[0]);
  if (!a || !b) return null;
  return {c0: Math.min(a.c, b.c), r0: Math.min(a.r, b.r), c1: Math.max(a.c, b.c), r1: Math.max(a.r, b.r)};
};

export const rangeCells = (rg: Range): string[] => {
  const out: string[] = [];
  for (let r = rg.r0; r <= rg.r1; r++) for (let c = rg.c0; c <= rg.c1; c++) out.push(refStr(c, r));
  return out;
};
