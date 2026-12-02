// Evaluator rumus spreadsheet kecil untuk demo konten.
// Fungsi: SUM, AVERAGE, COUNT, MAX, MIN, ROUND, ROUNDUP, ABS, RANK, IF, IFS, IFERROR, SUMIF(S), COUNTIF(S), AVERAGEIFS,
// FILTER, SORT, SORTN, VLOOKUP (persis), XLOOKUP (persis, missing_value), QUERY (bagian kecil, lihat query.ts).
// Fungsi lain menghasilkan #NAME? seperti Sheets.
// Referensi lintas sheet (Data!A1, 'Data Konten'!B2:B9), rentang kolom penuh/terbuka (F:F, F2:F), operasi array
// dengan broadcast, dan "spill" (hasil array mengalir ke sel-sel di bawah/kanan jangkar).
// Pemisah argumen ';' dan ',' keduanya diterima; pada locale id koma di antara angka dibaca sebagai desimal
// (1,5 = 1.5), sama seperti Sheets berlocale Indonesia.
import {colToIdx, idxToCol, parseRef, refStr} from './a1';
import {runQuery} from './query';

export interface ErrV {
  err: string;
  /** pesan galat lengkap (tooltip Sheets), mis. galat parse QUERY */
  msg?: string;
}
export type V = number | string | boolean | ErrV | undefined;
export type Mat = V[][];
type Val = V | Mat;
export interface Opts {
  decimalComma: boolean;
  /** nama sheet tempat rumus ini berada (untuk menyelesaikan referensi lintas sheet) */
  sheet?: string;
  /** tabel bernama (Format → Convert to table): nama -> sheet dan rentang termasuk baris kepala. `Nama[Kolom]` = isi kolom itu tanpa kepala. */
  tables?: Record<string, {sheet: string; range: string}>;
  /** teks `dd/mm/yyyy` di sel dibaca sebagai tanggal (angka seri seperti Sheets: 1 = 31/12/1899). Bawaan: mati. */
  dates?: boolean;
  /** nilai TODAY() (angka seri), dibekukan per episode supaya animasi tetap fungsi dari frame */
  today?: number;
}

// ---- tanggal sebagai angka seri (0 = 30/12/1899, seperti Sheets); aritmetika murni, tanpa objek Date
const civil = (y: number, m: number, d: number): number => {
  // jumlah hari sejak 1970-01-01 (algoritma days_from_civil, kalender Gregorian proleptik)
  const yy = m <= 2 ? y - 1 : y;
  const era = Math.floor(yy / 400);
  const yoe = yy - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
};
const EPOCH = civil(1899, 12, 30);
/** angka seri tanggal; bulan/hari di luar rentang digulirkan seperti DATE() Sheets (bulan 13 = Januari tahun depan) */
export const dateSerial = (y: number, m: number, d: number): number => {
  const mm = m - 1;
  const y2 = y + Math.floor(mm / 12);
  const m2 = (((mm % 12) + 12) % 12) + 1;
  return civil(y2, m2, 1) - EPOCH + d - 1;
};
/** tahun, bulan (1-12), tanggal dari angka seri */
export const serialYmd = (n: number): {y: number; m: number; d: number} => {
  const z = Math.floor(n) + EPOCH + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp + (mp < 10 ? 3 : -9);
  return {y: era * 400 + yoe + (m <= 2 ? 1 : 0), m, d};
};
/** hari dalam minggu: 0 = Minggu ... 6 = Sabtu */
export const weekday = (n: number): number => (((Math.floor(n) + 6) % 7) + 7) % 7;
const daysIn = (y: number, m: number) => dateSerial(y, m + 1, 1) - dateSerial(y, m, 1);
/** `dd/mm/yyyy` -> angka seri; null bila bukan tanggal yang sah */
export const parseDmy = (s: string): number | null => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  if (!m) return null;
  const d = +m[1];
  const mo = +m[2];
  const y = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > daysIn(y, mo)) return null;
  return dateSerial(y, mo, d);
};
export const fmtDmy = (n: number): string => {
  const {y, m, d} = serialYmd(n);
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
};
/** kode akhir pekan WORKDAY.INTL / NETWORKDAYS.INTL -> libur per hari (indeks 0 = Minggu); null bila tidak sah */
const weekendMask = (w: V): boolean[] | null => {
  const mask = [false, false, false, false, false, false, false];
  if (w === undefined) w = 1;
  if (typeof w === 'string') {
    if (!/^[01]{7}$/.test(w) || w === '1111111') return null;
    // urutan teks: Senin .. Minggu
    for (let i = 0; i < 7; i++) if (w[i] === '1') mask[(i + 1) % 7] = true;
    return mask;
  }
  if (typeof w !== 'number') return null;
  if (w >= 1 && w <= 7) {
    // 1 = Sabtu+Minggu, 2 = Minggu+Senin, ..., 7 = Jumat+Sabtu
    const a = (w + 5) % 7;
    mask[a] = true;
    mask[(a + 1) % 7] = true;
    return mask;
  }
  if (w >= 11 && w <= 17) {
    // 11 = Minggu saja, 12 = Senin saja, ..., 17 = Sabtu saja
    mask[(w - 11) % 7] = true;
    return mask;
  }
  return null;
};

const TABLE_REF_RE = /([A-Za-z_][A-Za-z0-9_]*)\[([^\]]+)\]/g;

/** Ganti rujukan tabel `Penjualan[Jumlah]` dengan rentang biasa `'Data'!D3:D29` (kolom dicari dari teks kepala tabel). */
export const expandTableRefs = (raw: string, tables: Opts['tables'], sheets: Record<string, Cells>): string => {
  if (!tables || !raw.includes('[')) return raw;
  return raw.replace(TABLE_REF_RE, (m, name: string, col: string) => {
    const tb = Object.entries(tables).find(([n]) => n.toLowerCase() === name.toLowerCase())?.[1];
    if (!tb) return m;
    const cells = Object.entries(sheets).find(([n]) => n.toLowerCase() === tb.sheet.toLowerCase())?.[1] ?? {};
    const [a, b] = tb.range.split(':');
    const pa = parseRef(a)!;
    const pb = parseRef(b)!;
    for (let c = pa.c; c <= pb.c; c++) {
      if ((cells[refStr(c, pa.r)] ?? '').trim().toLowerCase() === col.trim().toLowerCase()) {
        return `'${tb.sheet.replace(/'/g, "''")}'!${refStr(c, pa.r + 1)}:${refStr(c, pb.r)}`;
      }
    }
    return '#REF!';
  });
};
export type Cells = Record<string, string>;

const E = (err: string): ErrV => ({err});
export const isErr = (v: unknown): v is ErrV => typeof v === 'object' && v !== null && !Array.isArray(v) && 'err' in v;
const isMat = (x: Val): x is Mat => Array.isArray(x);

type Node =
  | {t: 'num'; v: number}
  | {t: 'str'; v: string}
  | {t: 'bool'; v: boolean}
  | {t: 'ref'; sheet?: string; ref: string}
  | {t: 'range'; sheet?: string; a: string; b: string}
  | {t: 'un'; op: string; x: Node}
  | {t: 'bin'; op: string; l: Node; r: Node}
  | {t: 'fn'; name: string; args: Node[]}
  | {t: 'err'; err: string};
type RangeNode = Extract<Node, {t: 'range'}>;

interface Tok {
  k: 'num' | 'str' | 'id' | 'ref' | 'op' | 'sep' | 'lp' | 'rp' | 'end';
  s: string;
}

// ---- token referensi: [Sheet!]A1 | [Sheet!]A1:B2 | [Sheet!]A2:B | [Sheet!]F:F
const SHEET = String.raw`(?:'(?:[^']|'')+'|[A-Za-z_][A-Za-z0-9_.]*)!`;
const CELL = String.raw`\$?[A-Za-z]{1,3}\$?\d{1,5}`;
const COL = String.raw`\$?[A-Za-z]{1,3}`;
const REF_RE = new RegExp(`^(?:${SHEET})?(?:${CELL}(?::${COL}(?:\\$?\\d{1,5})?)?|${COL}:${COL})(?![A-Za-z0-9_(])`);
const SPLIT_RE = /^('(?:[^']|'')+'|[A-Za-z_][A-Za-z0-9_.]*)!(.+)$/;
const ENDPOINT_RE = /^\$?([A-Za-z]{1,3})(?:\$?(\d{1,5}))?$/;
const KEY_RE = /^([A-Z]+)(\d+)$/;

const tokenize = (src: string, opts: Opts): Tok[] => {
  const out: Tok[] = [];
  let i = 0;
  const numRe = opts.decimalComma ? /^\d+(?:[.,]\d+)?|^[.,]\d+/ : /^\d+(?:\.\d+)?|^\.\d+/;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '"') {
      let j = i + 1;
      let s = '';
      while (j < src.length) {
        if (src[j] === '"') {
          if (src[j + 1] === '"') {
            s += '"';
            j += 2;
            continue;
          }
          break;
        }
        s += src[j++];
      }
      out.push({k: 'str', s});
      i = j + 1;
      continue;
    }
    const rest = src.slice(i);
    const nm = numRe.exec(rest);
    if (nm && /[0-9.,]/.test(ch)) {
      out.push({k: 'num', s: nm[0]});
      i += nm[0].length;
      continue;
    }
    const rm = REF_RE.exec(rest);
    if (rm) {
      out.push({k: 'ref', s: rm[0]});
      i += rm[0].length;
      continue;
    }
    const im = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(rest);
    if (im) {
      out.push({k: 'id', s: im[0]});
      i += im[0].length;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (two === '<>' || two === '<=' || two === '>=') {
      out.push({k: 'op', s: two});
      i += 2;
      continue;
    }
    if ('+-*/^&=<>%'.includes(ch)) {
      out.push({k: 'op', s: ch});
      i++;
      continue;
    }
    if (ch === '(') out.push({k: 'lp', s: ch});
    else if (ch === ')') out.push({k: 'rp', s: ch});
    else if (ch === ';' || ch === ',') out.push({k: 'sep', s: ch});
    else throw new Error('char?');
    i++;
  }
  out.push({k: 'end', s: ''});
  return out;
};

const parse = (src: string, opts: Opts): Node => {
  let toks: Tok[];
  try {
    toks = tokenize(src, opts);
  } catch {
    return {t: 'err', err: '#ERROR!'};
  }
  let p = 0;
  const peek = () => toks[p];
  const eat = () => toks[p++];
  const bad = (): Node => ({t: 'err', err: '#ERROR!'});

  const primary = (): Node => {
    const tk = eat();
    if (tk.k === 'num') return {t: 'num', v: parseFloat(tk.s.replace(',', '.'))};
    if (tk.k === 'str') return {t: 'str', v: tk.s};
    if (tk.k === 'ref') {
      const m = SPLIT_RE.exec(tk.s);
      const sheet = m ? m[1] : undefined;
      const body = m ? m[2] : tk.s;
      if (body.includes(':')) {
        const [a, b] = body.split(':');
        return {t: 'range', sheet, a, b};
      }
      return {t: 'ref', sheet, ref: body};
    }
    if (tk.k === 'lp') {
      const x = cmp();
      if (peek().k === 'rp') eat();
      return x;
    }
    if (tk.k === 'id') {
      const up = tk.s.toUpperCase();
      if (peek().k === 'lp') {
        eat();
        const args: Node[] = [];
        if (peek().k !== 'rp') {
          for (;;) {
            args.push(cmp());
            if (peek().k === 'sep') {
              eat();
              continue;
            }
            break;
          }
        }
        if (peek().k === 'rp') eat();
        return {t: 'fn', name: up, args};
      }
      if (up === 'TRUE') return {t: 'bool', v: true};
      if (up === 'FALSE') return {t: 'bool', v: false};
      return {t: 'err', err: '#NAME?'};
    }
    return bad();
  };
  /** persen pascafiks: 100% = 1 (seperti Sheets) */
  const postfix = (): Node => {
    let x = primary();
    while (peek().k === 'op' && peek().s === '%') {
      eat();
      x = {t: 'bin', op: '/', l: x, r: {t: 'num', v: 100}};
    }
    return x;
  };
  const unary = (): Node => {
    if (peek().k === 'op' && (peek().s === '-' || peek().s === '+')) {
      const op = eat().s;
      return {t: 'un', op, x: unary()};
    }
    return postfix();
  };
  const pow = (): Node => {
    let l = unary();
    while (peek().k === 'op' && peek().s === '^') {
      eat();
      l = {t: 'bin', op: '^', l, r: unary()};
    }
    return l;
  };
  const mul = (): Node => {
    let l = pow();
    while (peek().k === 'op' && (peek().s === '*' || peek().s === '/')) {
      const op = eat().s;
      l = {t: 'bin', op, l, r: pow()};
    }
    return l;
  };
  const add = (): Node => {
    let l = mul();
    while (peek().k === 'op' && (peek().s === '+' || peek().s === '-')) {
      const op = eat().s;
      l = {t: 'bin', op, l, r: mul()};
    }
    return l;
  };
  const cat = (): Node => {
    let l = add();
    while (peek().k === 'op' && peek().s === '&') {
      eat();
      l = {t: 'bin', op: '&', l, r: add()};
    }
    return l;
  };
  const cmp = (): Node => {
    let l = cat();
    while (peek().k === 'op' && ['=', '<>', '<', '>', '<=', '>='].includes(peek().s)) {
      const op = eat().s;
      l = {t: 'bin', op, l, r: cat()};
    }
    return l;
  };
  const root = cmp();
  return peek().k === 'end' ? root : bad();
};

// Hasil parse tidak bergantung pada sheet: cache bersama antar-instance Calc (UI membuat Calc baru tiap frame).
const AST_CACHE = new Map<string, Node>();
const astOf = (raw: string, opts: Opts): Node => {
  const key = (opts.decimalComma ? 'c|' : 'p|') + raw;
  let n = AST_CACHE.get(key);
  if (!n) {
    n = parse(raw.slice(1), opts);
    if (AST_CACHE.size > 5000) AST_CACHE.clear();
    AST_CACHE.set(key, n);
  }
  return n;
};

const ARRAY_FNS = new Set(['FILTER', 'SORT', 'SORTN', 'QUERY', 'UNIQUE']);
/** Rumus yang mungkin menghasilkan array (calon jangkar spill). */
const mayArray = (n: Node, inFn = false): boolean => {
  switch (n.t) {
    case 'range':
      return !inFn;
    case 'fn':
      return ARRAY_FNS.has(n.name) || n.args.some((a) => mayArray(a, true));
    case 'un':
      return mayArray(n.x, false);
    case 'bin':
      return mayArray(n.l, false) || mayArray(n.r, false);
    default:
      return false;
  }
};

/** Kesamaan untuk VLOOKUP/XLOOKUP: teks tanpa membedakan huruf besar-kecil (tanpa memangkas spasi), angka persis. */
const lookEq = (v: V, key: V): boolean => {
  if (v === undefined || v === '') return false;
  if (typeof v === 'string' && typeof key === 'string') return v.toLowerCase() === key.toLowerCase();
  return v === key;
};

const roundTo = (x: number, n: number): number => {
  const sign = x < 0 ? -1 : 1;
  const a = Math.abs(x);
  if (String(a).includes('e')) return (sign * Math.round(a * 10 ** n)) / 10 ** n;
  const shifted = Math.round(Number(`${a}e${n}`));
  return sign * Number(`${shifted}e${-n}`);
};

// ---- urutan (SORT/SORTN): angka < teks < boolean; sel kosong selalu di akhir; teks tak peka huruf besar
const rankOf = (v: V): number => (v === undefined || v === '' ? 4 : isErr(v) ? 3 : typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2);
const cmpAsc = (a: V, b: V): number => {
  const ra = rankOf(a);
  const rb = rankOf(b);
  if (ra !== rb) return ra - rb;
  if (ra === 0) return (a as number) - (b as number);
  if (ra === 1) {
    const x = (a as string).toLowerCase();
    const y = (b as string).toLowerCase();
    return x < y ? -1 : x > y ? 1 : 0;
  }
  if (ra === 2) return (a ? 1 : 0) - (b ? 1 : 0);
  return 0;
};
const cmpKey = (a: V, b: V, asc: boolean): number => {
  const ba = rankOf(a) === 4;
  const bb = rankOf(b) === 4;
  if (ba || bb) return ba === bb ? 0 : ba ? 1 : -1;
  const c = cmpAsc(a, b);
  return asc ? c : -c;
};
interface SortKey {
  col: number;
  asc: boolean;
}
const sortRows = (mat: Mat, keys: SortKey[]): Mat => {
  const idx = mat.map((_r, i) => i);
  idx.sort((i, j) => {
    for (const k of keys) {
      const c = cmpKey(mat[i][k.col], mat[j][k.col], k.asc);
      if (c !== 0) return c;
    }
    return i - j; // stabil
  });
  return idx.map((i) => mat[i]);
};
const sameKeys = (a: V[], b: V[], keys: SortKey[]): boolean => keys.every((k) => rankOf(a[k.col]) === rankOf(b[k.col]) && cmpAsc(a[k.col], b[k.col]) === 0);
const sameRow = (a: V[], b: V[]): boolean => a.length === b.length && a.every((x, i) => rankOf(x) === rankOf(b[i]) && cmpAsc(x, b[i]) === 0);

const wildcardRe = (pat: string): RegExp => {
  let re = '';
  for (let i = 0; i < pat.length; i++) {
    const ch = pat[i];
    if (ch === '~' && (pat[i + 1] === '*' || pat[i + 1] === '?' || pat[i + 1] === '~')) {
      re += pat[i + 1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      i++;
    } else if (ch === '*') re += '[\\s\\S]*';
    else if (ch === '?') re += '[\\s\\S]';
    else re += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(`^${re}$`, 'i');
};

interface Sheet {
  name: string;
  cells: Cells;
}
interface Meta {
  maxRow: number; // indeks baris (basis nol) terbesar yang berisi
  hasFormulas: boolean;
  anchors: {key: string; c: number; r: number}[];
}
interface FRes {
  scalar: V;
  mat?: Mat;
  c: number;
  r: number;
}
const BUSY = Symbol('busy');

export class Calc {
  private memo = new Map<string, V>();
  private busy = new Set<string>();
  private fcache = new Map<string, FRes>();
  private sheets = new Map<string, Sheet>();
  private metas = new Map<string, Meta>();
  private rcache = new Map<string, Mat>();
  private curKey: string;

  constructor(public cells: Cells, public opts: Opts, sheets?: Record<string, Cells>) {
    this.curKey = (opts.sheet ?? '').toLowerCase();
    this.sheets.set(this.curKey, {name: opts.sheet ?? '', cells});
    for (const [name, c] of Object.entries(sheets ?? {})) {
      const k = name.toLowerCase();
      if (!this.sheets.has(k)) this.sheets.set(k, {name, cells: c});
    }
  }

  /** Nilai sel (sheet saat ini) setelah rumus dihitung; undefined = kosong. Sel bagian spill mengembalikan elemennya. */
  value(ref: string): V {
    return this.valueAt(this.curKey, ref);
  }

  /** Nilai rumus lepas yang tidak disimpan di sel (mis. aturan conditional formatting yang sudah digeser ke sel tujuan). */
  evalLoose(raw: string): V {
    try {
      return this.ev(this.ast(raw), this.curKey);
    } catch {
      return E('#ERROR!');
    }
  }

  /** Informasi blok spill yang mencakup ref (atau yang berjangkar di ref); null bila tidak ada. */
  spillAt(ref: string): {anchor: string; rows: number; cols: number} | null {
    const key = this.norm(ref);
    const sh = this.sheets.get(this.curKey)!;
    const raw = sh.cells[key];
    if (raw !== undefined && raw !== '') {
      if (!raw.startsWith('=')) return null;
      // rumus skalar (COUNTIF, XLOOKUP, ...) tidak pernah menumpahkan hasil: lewati, hemat hitung di tabel 1.000 baris
      if (!mayArray(this.ast(raw))) return null;
      const res = this.formulaCell(this.curKey, key);
      if (res === BUSY || !res.mat) return null;
      return {anchor: key, rows: res.mat.length, cols: res.mat[0].length};
    }
    const p = parseRef(key);
    if (!p) return null;
    const hit = this.spillCover(this.curKey, p.c, p.r);
    return hit ? {anchor: hit.key, rows: hit.mat.length, cols: hit.mat[0].length} : null;
  }

  private norm(ref: string): string {
    return ref.replace(/\$/g, '').toUpperCase();
  }

  private ast(raw: string): Node {
    if (this.opts.tables && raw.includes('[')) {
      const all: Record<string, Cells> = {};
      for (const sh of this.sheets.values()) all[sh.name] = sh.cells;
      return astOf(expandTableRefs(raw, this.opts.tables, all), this.opts);
    }
    return astOf(raw, this.opts);
  }

  private meta(sk: string): Meta {
    let m = this.metas.get(sk);
    if (m) return m;
    const sh = this.sheets.get(sk)!;
    m = {maxRow: -1, hasFormulas: false, anchors: []};
    for (const key of Object.keys(sh.cells)) {
      const raw = sh.cells[key];
      if (raw === undefined || raw === '') continue;
      const km = KEY_RE.exec(key);
      if (!km) continue;
      const r = parseInt(km[2], 10) - 1;
      if (r > m.maxRow) m.maxRow = r;
      if (raw.startsWith('=')) {
        m.hasFormulas = true;
        if (mayArray(this.ast(raw))) m.anchors.push({key, c: colToIdx(km[1]), r});
      }
    }
    this.metas.set(sk, m);
    return m;
  }

  private skOf(sheet: string | undefined, ctx: string): string | undefined {
    if (!sheet) return ctx;
    const name = sheet.startsWith("'") ? sheet.slice(1, -1).replace(/''/g, "'") : sheet;
    const k = name.toLowerCase();
    return this.sheets.has(k) ? k : undefined;
  }

  private valueAt(sk: string, ref: string): V {
    const key = this.norm(ref);
    const mk = `${sk}|${key}`;
    if (this.memo.has(mk)) return this.memo.get(mk);
    const sh = this.sheets.get(sk);
    if (!sh) return E('#REF!');
    const raw = sh.cells[key];
    let out: V;
    if (raw === undefined || raw === '') {
      const p = this.meta(sk).anchors.length ? parseRef(key) : null;
      const hit = p ? this.spillCover(sk, p.c, p.r) : null;
      out = hit ? hit.mat[p!.r - hit.r][p!.c - hit.c] : undefined;
    } else if (raw.startsWith('=')) {
      const res = this.formulaCell(sk, key);
      if (res === BUSY) return E('#REF!');
      out = res.scalar;
    } else out = this.constant(raw);
    this.memo.set(mk, out);
    return out;
  }

  /** Mencari jangkar spill (di sheet sk) yang blok hasilnya mencakup sel (c, r) berbasis nol. */
  private spillCover(sk: string, c: number, r: number): {key: string; c: number; r: number; mat: Mat} | null {
    for (const a of this.meta(sk).anchors) {
      if (a.c > c || a.r > r) continue;
      if (a.c === c && a.r === r) continue;
      if (this.busy.has(`${sk}|${a.key}`)) continue;
      const res = this.formulaCell(sk, a.key);
      if (res === BUSY || !res.mat) continue;
      if (r - a.r < res.mat.length && c - a.c < res.mat[0].length) return {key: a.key, c: a.c, r: a.r, mat: res.mat};
    }
    return null;
  }

  private formulaCell(sk: string, key: string): FRes | typeof BUSY {
    const fk = `${sk}|${key}`;
    const hit = this.fcache.get(fk);
    if (hit) return hit;
    if (this.busy.has(fk)) return BUSY;
    const sh = this.sheets.get(sk)!;
    const raw = sh.cells[key];
    const km = KEY_RE.exec(key)!;
    const c = colToIdx(km[1]);
    const r = parseInt(km[2], 10) - 1;
    this.busy.add(fk);
    let x: Val;
    try {
      // rumus tidak lengkap (mis. "=SUMIFS(" yang baru setengah diketik) -> galat, bukan crash render
      try {
        x = this.evx(this.ast(raw), sk);
      } catch {
        x = E('#ERROR!');
      }
    } finally {
      this.busy.delete(fk);
    }
    let res: FRes;
    if (isMat(x)) {
      const rows = x.length;
      const cols = rows ? x[0].length : 0;
      if (rows === 0 || cols === 0) res = {scalar: E('#N/A'), c, r};
      else if (rows * cols === 1) res = {scalar: x[0][0], c, r};
      else {
        let blocked = false;
        for (let dr = 0; dr < rows && !blocked; dr++)
          for (let dc = 0; dc < cols; dc++) {
            if (dr === 0 && dc === 0) continue;
            const other = sh.cells[refStr(c + dc, r + dr)];
            if (other !== undefined && other !== '') {
              blocked = true;
              break;
            }
          }
        res = blocked ? {scalar: E('#REF!'), c, r} : {scalar: x[0][0], mat: x, c, r};
      }
    } else res = {scalar: x, c, r};
    this.fcache.set(fk, res);
    return res;
  }

  private constant(raw: string): V {
    const t = raw.trim();
    if (this.opts.dates) {
      const dt = parseDmy(t);
      if (dt !== null) return dt;
    }
    const re = this.opts.decimalComma ? /^-?\d+(?:[.,]\d+)?$/ : /^-?\d+(?:\.\d+)?$/;
    if (re.test(t)) return parseFloat(t.replace(',', '.'));
    if (t.toUpperCase() === 'TRUE') return true;
    if (t.toUpperCase() === 'FALSE') return false;
    return raw;
  }

  private parseNumber(s: string): number | null {
    const re = this.opts.decimalComma ? /^-?\d+(?:[.,]\d+)?$/ : /^-?\d+(?:\.\d+)?$/;
    return re.test(s) ? parseFloat(s.replace(',', '.')) : null;
  }

  // ---- rentang
  private resolveRange(n: RangeNode, ctx: string): {sk: string; c0: number; r0: number; c1: number; r1: number} | ErrV {
    const sk = this.skOf(n.sheet, ctx);
    if (sk === undefined) return E('#REF!');
    const ea = ENDPOINT_RE.exec(n.a);
    const eb = ENDPOINT_RE.exec(n.b);
    if (!ea || !eb) return E('#REF!');
    const maxRow = Math.max(0, this.meta(sk).maxRow);
    const ra = ea[2] ? parseInt(ea[2], 10) - 1 : undefined;
    const rb = eb[2] ? parseInt(eb[2], 10) - 1 : undefined;
    const ca = colToIdx(ea[1]);
    const cb = colToIdx(eb[1]);
    let r0: number;
    let r1: number;
    if (ra !== undefined && rb !== undefined) {
      r0 = Math.min(ra, rb);
      r1 = Math.max(ra, rb);
    } else if (ra !== undefined) {
      r0 = ra;
      r1 = Math.max(maxRow, ra);
    } else if (rb !== undefined) {
      r0 = 0;
      r1 = rb;
    } else {
      r0 = 0;
      r1 = maxRow;
    }
    return {sk, c0: Math.min(ca, cb), r0, c1: Math.max(ca, cb), r1};
  }

  private rangeMat(n: RangeNode, ctx: string): Mat | ErrV {
    const rr = this.resolveRange(n, ctx);
    if (isErr(rr)) return rr;
    const meta = this.meta(rr.sk);
    const ck = `${rr.sk}|${rr.c0},${rr.r0},${rr.c1},${rr.r1}`;
    // isi sel tidak berubah selama satu Calc hidup; rentang dari sheet berumus ikut di-cache bila tanpa galat
    // (galat bisa berasal dari rujukan melingkar yang sedang dihitung)
    const h = this.rcache.get(ck);
    if (h) return h;
    const cacheable = true;
    const cells = this.sheets.get(rr.sk)!.cells;
    const out: Mat = [];
    for (let r = rr.r0; r <= rr.r1; r++) {
      const row: V[] = [];
      for (let c = rr.c0; c <= rr.c1; c++) {
        const key = refStr(c, r);
        row.push(cells[key] === undefined && meta.anchors.length === 0 ? undefined : this.valueAt(rr.sk, key));
      }
      out.push(row);
    }
    if (cacheable && !out.some((row) => row.some((v) => isErr(v)))) this.rcache.set(ck, out);
    return out;
  }

  private num(v: V): number | ErrV {
    if (isErr(v)) return v;
    if (v === undefined || v === '') return 0;
    if (typeof v === 'number') return v;
    if (typeof v === 'boolean') return v ? 1 : 0;
    const t = v.trim();
    if (/^-?\d+(?:[.,]\d+)?$/.test(t)) return parseFloat(t.replace(',', '.'));
    return E('#VALUE!');
  }

  private truthy(v: V): boolean | ErrV {
    if (isErr(v)) return v;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v !== 0;
    if (v === undefined || v === '') return false;
    if (v.toUpperCase() === 'TRUE') return true;
    if (v.toUpperCase() === 'FALSE') return false;
    return E('#VALUE!');
  }

  private compare(op: string, l: V, r: V): V {
    if (isErr(l)) return l;
    if (isErr(r)) return r;
    const rank = (v: V) => (typeof v === 'number' || v === undefined ? 0 : typeof v === 'string' ? 1 : 2);
    let a: number | string | boolean = l === undefined ? (typeof r === 'string' ? '' : 0) : l;
    let b: number | string | boolean = r === undefined ? (typeof l === 'string' ? '' : 0) : r;
    let c: number;
    if (rank(a) !== rank(b)) c = rank(a) - rank(b);
    else {
      if (typeof a === 'string') {
        a = a.toLowerCase();
        b = String(b).toLowerCase();
      }
      c = a < b ? -1 : a > b ? 1 : 0;
    }
    switch (op) {
      case '=': return c === 0;
      case '<>': return c !== 0;
      case '<': return c < 0;
      case '>': return c > 0;
      case '<=': return c <= 0;
      default: return c >= 0;
    }
  }

  private binScalar(op: string, l: V, r: V): V {
    if (['=', '<>', '<', '>', '<=', '>='].includes(op)) return this.compare(op, l, r);
    if (op === '&') {
      if (isErr(l)) return l;
      if (isErr(r)) return r;
      return `${l ?? ''}${r ?? ''}`;
    }
    const a = this.num(l);
    const b = this.num(r);
    if (isErr(a)) return a;
    if (isErr(b)) return b;
    if (op === '+') return a + b;
    if (op === '-') return a - b;
    if (op === '*') return a * b;
    if (op === '/') return b === 0 ? E('#DIV/0!') : a / b;
    return Math.pow(a, b);
  }

  /** Operasi elemen demi elemen dengan broadcast (skalar, atau dimensi sama / bernilai 1). */
  private broadcast(l: Val, r: Val, f: (a: V, b: V) => V): Val {
    if (!isMat(l) && !isMat(r)) return f(l, r);
    const L: Mat = isMat(l) ? l : [[l]];
    const R: Mat = isMat(r) ? r : [[r]];
    if (!L.length || !R.length) return E('#VALUE!');
    const dim = (a: number, b: number) => (a === b ? a : a === 1 ? b : b === 1 ? a : -1);
    const rows = dim(L.length, R.length);
    const cols = dim(L[0].length, R[0].length);
    if (rows < 0 || cols < 0) return E('#VALUE!');
    const out: Mat = [];
    for (let i = 0; i < rows; i++) {
      const row: V[] = [];
      for (let j = 0; j < cols; j++) {
        row.push(f(L[L.length === 1 ? 0 : i][L[0].length === 1 ? 0 : j], R[R.length === 1 ? 0 : i][R[0].length === 1 ? 0 : j]));
      }
      out.push(row);
    }
    return out;
  }

  /** Evaluasi dalam konteks skalar: hasil array diambil elemen kiri-atasnya. */
  private ev(n: Node, ctx: string): V {
    const x = this.evx(n, ctx);
    return isMat(x) ? x[0]?.[0] : x;
  }

  private evx(n: Node, ctx: string): Val {
    switch (n.t) {
      case 'num': return n.v;
      case 'str': return n.v;
      case 'bool': return n.v;
      case 'err': return E(n.err);
      case 'ref': {
        const sk = this.skOf(n.sheet, ctx);
        return sk === undefined ? E('#REF!') : this.valueAt(sk, n.ref);
      }
      case 'range': return this.rangeMat(n, ctx);
      case 'un': {
        const x = this.evx(n.x, ctx);
        return this.broadcast(x, 0, (a) => {
          const v = this.num(a);
          if (isErr(v)) return v;
          return n.op === '-' ? -v : v;
        });
      }
      case 'bin': {
        const l = this.evx(n.l, ctx);
        const r = this.evx(n.r, ctx);
        if (isErr(l)) return l;
        if (isErr(r)) return r;
        return this.broadcast(l, r, (a, b) => this.binScalar(n.op, a, b));
      }
      case 'fn': return this.fn(n.name, n.args, ctx);
    }
  }

  private argMat(n: Node, ctx: string): Mat | ErrV {
    const x = this.evx(n, ctx);
    if (isMat(x)) return x;
    if (isErr(x)) return x;
    return [[x]];
  }

  private flat(args: Node[], ctx: string): V[] {
    const out: V[] = [];
    for (const a of args) {
      const x = this.evx(a, ctx);
      if (isMat(x)) for (const row of x) out.push(...row);
      else out.push(x);
    }
    return out;
  }

  private nums(args: Node[], ctx: string): number[] | ErrV {
    const out: number[] = [];
    for (const a of args) {
      const x = this.evx(a, ctx);
      if (isMat(x)) {
        for (const row of x)
          for (const v of row) {
            if (isErr(v)) return v;
            if (typeof v === 'number') out.push(v);
          }
      } else {
        if (isErr(x)) return x;
        const n = this.num(x);
        if (isErr(n)) return n;
        if (x !== undefined) out.push(n);
      }
    }
    return out;
  }

  // ---- kriteria *IF(S)
  private matcher(crit: V): ((v: V) => boolean) | ErrV {
    if (isErr(crit)) return crit;
    if (typeof crit === 'number') return (v) => typeof v === 'number' && v === crit;
    if (typeof crit === 'boolean') return (v) => v === crit;
    // sel kriteria kosong dibaca 0 (seperti Sheets): COUNTIF(rentang; sel_kosong) tidak menghitung sel kosong
    if (crit === undefined) return (v) => typeof v === 'number' && v === 0;
    const s = crit;
    const m = /^(<=|>=|<>|=|<|>)?([\s\S]*)$/.exec(s)!;
    const op = m[1] ?? '=';
    const operand = m[2];
    const isEmpty = (v: V) => v === undefined || v === '';
    if (operand === '') {
      if (op === '=') return isEmpty;
      if (op === '<>') return (v) => !isEmpty(v);
      return () => false;
    }
    const nOperand = this.parseNumber(operand.trim());
    if (nOperand !== null) {
      return (v) => {
        if (typeof v !== 'number') return op === '<>';
        switch (op) {
          case '=': return v === nOperand;
          case '<>': return v !== nOperand;
          case '<': return v < nOperand;
          case '>': return v > nOperand;
          case '<=': return v <= nOperand;
          default: return v >= nOperand;
        }
      };
    }
    if (op === '=' || op === '<>') {
      const anyText = operand === '*';
      if (!/[*?~]/.test(operand)) {
        // tanpa wildcard: cocokkan teks utuh tanpa membedakan huruf besar-kecil (jalur cepat, tabel 1.000 baris)
        const low = operand.toLowerCase();
        return (v) => {
          const hit = typeof v === 'string' && v.toLowerCase() === low;
          return op === '=' ? hit : !hit;
        };
      }
      const re = wildcardRe(operand);
      return (v) => {
        const hit = typeof v === 'string' && (anyText ? v !== '' : re.test(v));
        return op === '=' ? hit : !hit;
      };
    }
    const low = operand.toLowerCase();
    return (v) => {
      if (typeof v !== 'string') return false;
      const a = v.toLowerCase();
      switch (op) {
        case '<': return a < low;
        case '>': return a > low;
        case '<=': return a <= low;
        default: return a >= low;
      }
    };
  }

  /** Inti SUMIFS/COUNTIFS/AVERAGEIFS/SUMIF/COUNTIF. valueNode = rentang yang dijumlahkan (null untuk COUNT*). */
  private ifs(kind: 'sum' | 'count' | 'avg', valueNode: Node | null, pairs: [Node, Node][], ctx: string, lenient = false): V {
    let valM: Mat | null = null;
    if (valueNode) {
      const m = this.argMat(valueNode, ctx);
      if (isErr(m)) return m;
      valM = m;
    }
    const crits: {m: Mat; match: (v: V) => boolean}[] = [];
    for (const [rn, cn] of pairs) {
      const m = this.argMat(rn, ctx);
      if (isErr(m)) return m;
      const match = this.matcher(this.ev(cn, ctx));
      if (isErr(match)) return match;
      crits.push({m, match});
    }
    if (!crits.length) return E('#N/A');
    const rows = crits[0].m.length;
    const cols = rows ? crits[0].m[0].length : 0;
    for (const c of crits) if (c.m.length !== rows || (c.m[0]?.length ?? 0) !== cols) return E('#VALUE!');
    if (valM && !lenient && (valM.length !== rows || (valM[0]?.length ?? 0) !== cols)) return E('#VALUE!');
    let sum = 0;
    let count = 0;
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        let ok = true;
        for (const c of crits) {
          if (!c.match(c.m[i][j])) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;
        if (!valM) {
          count++;
          continue;
        }
        const v = valM[i]?.[j];
        if (isErr(v)) return v;
        if (typeof v === 'number') {
          sum += v;
          count++;
        }
      }
    if (kind === 'count') return count;
    if (kind === 'sum') return sum;
    return count ? sum / count : E('#DIV/0!');
  }

  private sortKeys(args: Node[], start: number, width: number, ctx: string, required: boolean): SortKey[] | ErrV {
    const keys: SortKey[] = [];
    for (let i = start; i < args.length; i += 2) {
      const col = this.num(this.ev(args[i], ctx));
      if (isErr(col)) return col;
      if (!Number.isInteger(col) || col < 1 || col > width) return E('#VALUE!');
      const asc = args[i + 1] ? this.truthy(this.ev(args[i + 1], ctx)) : true;
      if (isErr(asc)) return asc;
      keys.push({col: col - 1, asc});
    }
    if (!keys.length) {
      if (required) return E('#N/A');
      keys.push({col: 0, asc: true});
    }
    return keys;
  }

  private fn(name: string, args: Node[], ctx: string): Val {
    switch (name) {
      case 'SUM': {
        const xs = this.nums(args, ctx);
        return isErr(xs) ? xs : xs.reduce((s, x) => s + x, 0);
      }
      case 'AVERAGE': {
        const xs = this.nums(args, ctx);
        if (isErr(xs)) return xs;
        return xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : E('#DIV/0!');
      }
      case 'COUNT': {
        const xs = this.flat(args, ctx).filter((v) => typeof v === 'number');
        return xs.length;
      }
      case 'MAX':
      case 'MIN': {
        const xs = this.nums(args, ctx);
        if (isErr(xs)) return xs;
        if (!xs.length) return 0;
        return name === 'MAX' ? Math.max(...xs) : Math.min(...xs);
      }
      case 'ABS': {
        const x = this.num(this.ev(args[0], ctx));
        return isErr(x) ? x : Math.abs(x);
      }
      case 'ROUND': {
        const x = this.num(this.ev(args[0], ctx));
        const d = args[1] ? this.num(this.ev(args[1], ctx)) : 0;
        if (isErr(x)) return x;
        if (isErr(d)) return d;
        return roundTo(x, Math.trunc(d));
      }
      case 'ROUNDUP': {
        // dibulatkan menjauhi nol ke `d` desimal (Sheets: ROUNDUP)
        const x = this.num(this.ev(args[0], ctx));
        const d = args[1] ? this.num(this.ev(args[1], ctx)) : 0;
        if (isErr(x)) return x;
        if (isErr(d)) return d;
        const m = 10 ** Math.trunc(d);
        const y = Math.abs(x) * m;
        const up = Math.ceil(y - 1e-9) / m;
        return x < 0 ? -up : up;
      }
      case 'RANK': {
        const v = this.num(this.ev(args[0], ctx));
        if (isErr(v)) return v;
        const rg = args[1] ? this.evx(args[1], ctx) : undefined;
        if (!rg || !isMat(rg)) return E('#N/A');
        const asc = args[2] ? this.truthy(this.ev(args[2], ctx)) : false;
        if (isErr(asc)) return asc;
        const vals = rg.flat().filter((x): x is number => typeof x === 'number');
        if (!vals.includes(v)) return E('#N/A');
        return 1 + vals.filter((x) => (asc ? x < v : x > v)).length;
      }
      case 'IF': {
        if (args.length < 2) return E('#N/A');
        const c = this.truthy(this.ev(args[0], ctx));
        if (isErr(c)) return c;
        if (c) return this.evx(args[1], ctx);
        return args[2] ? this.evx(args[2], ctx) : false;
      }
      case 'IFS': {
        if (args.length < 2 || args.length % 2) return E('#N/A');
        for (let i = 0; i < args.length; i += 2) {
          const c = this.truthy(this.ev(args[i], ctx));
          if (isErr(c)) return c;
          if (c) return this.evx(args[i + 1], ctx);
        }
        return E('#N/A');
      }
      case 'IFERROR': {
        if (!args.length) return E('#N/A');
        const x = this.evx(args[0], ctx);
        const alt = (): V => (args[1] ? this.ev(args[1], ctx) : '');
        if (isMat(x)) return x.map((row) => row.map((v) => (isErr(v) ? alt() : v)));
        return isErr(x) ? alt() : x;
      }
      case 'VLOOKUP': {
        // Hanya pencocokan persis (is_sorted FALSE/0). Indeks menunjuk kolom ke-n DARI KIRI rentang:
        // rentang melebar (kolom disisipkan) -> indeks yang sama menunjuk kolom lain.
        if (args.length < 3) return E('#N/A');
        const key = this.ev(args[0], ctx);
        if (isErr(key)) return key;
        const m = this.argMat(args[1], ctx);
        if (isErr(m)) return m;
        const idx = this.num(this.ev(args[2], ctx));
        if (isErr(idx)) return idx;
        const sorted = args[3] ? this.truthy(this.ev(args[3], ctx)) : true;
        if (isErr(sorted)) return sorted;
        if (sorted) return E('#N/A'); // pencarian perkiraan (terurut) tidak didukung mesin ini
        const width = m[0]?.length ?? 0;
        if (!Number.isInteger(idx) || idx < 1) return E('#VALUE!');
        if (idx > width) return E('#REF!');
        const row = m.find((r) => lookEq(r[0], key));
        return row ? row[idx - 1] : E('#N/A');
      }
      case 'XLOOKUP': {
        // search_key; lookup_range (satu kolom/baris); result_range; [missing_value]. Pencocokan persis saja (match_mode 0).
        if (args.length < 3) return E('#N/A');
        const key = this.ev(args[0], ctx);
        if (isErr(key)) return key;
        const look = this.argMat(args[1], ctx);
        if (isErr(look)) return look;
        const res = this.argMat(args[2], ctx);
        if (isErr(res)) return res;
        const vertical = (look[0]?.length ?? 0) === 1;
        const keys = vertical ? look.map((r) => r[0]) : look[0] ?? [];
        const n = vertical ? res.length : res[0]?.length ?? 0;
        if (n !== keys.length) return E('#VALUE!');
        const i = keys.findIndex((v) => lookEq(v, key));
        if (i < 0) return args[3] ? this.evx(args[3], ctx) : E('#N/A');
        if (vertical) return res[i].length === 1 ? res[i][0] : [res[i]];
        return res.length === 1 ? res[0][i] : res.map((r) => [r[i]]);
      }
      case 'SUMIFS':
      case 'AVERAGEIFS': {
        if (args.length < 3 || args.length % 2 === 0) return E('#N/A');
        const pairs: [Node, Node][] = [];
        for (let i = 1; i < args.length; i += 2) pairs.push([args[i], args[i + 1]]);
        return this.ifs(name === 'SUMIFS' ? 'sum' : 'avg', args[0], pairs, ctx);
      }
      case 'COUNTIFS': {
        if (args.length < 2 || args.length % 2) return E('#N/A');
        const pairs: [Node, Node][] = [];
        for (let i = 0; i < args.length; i += 2) pairs.push([args[i], args[i + 1]]);
        return this.ifs('count', null, pairs, ctx);
      }
      case 'SUMIF':
        if (args.length < 2) return E('#N/A');
        return this.ifs('sum', args[2] ?? args[0], [[args[0], args[1]]], ctx, true);
      case 'COUNTIF':
        if (args.length !== 2) return E('#N/A');
        return this.ifs('count', null, [[args[0], args[1]]], ctx);
      case 'QUERY': {
        // QUERY(data; "query"; [headers]): kolom dirujuk dengan huruf kolom sheet bila data berupa rentang
        if (args.length < 2) return E('#N/A');
        const m = this.argMat(args[0], ctx);
        if (isErr(m)) return m;
        const width = m[0]?.length ?? 0;
        let ids: string[] = Array.from({length: width}, (_, i) => `Col${i + 1}`);
        if (args[0].t === 'range') {
          const rr = this.resolveRange(args[0], ctx);
          if (!isErr(rr)) ids = Array.from({length: width}, (_, i) => idxToCol(rr.c0 + i));
        }
        const qv = this.ev(args[1], ctx);
        if (isErr(qv)) return qv;
        let headers = 1;
        if (args[2]) {
          const h = this.num(this.ev(args[2], ctx));
          if (isErr(h)) return h;
          headers = Math.max(0, Math.floor(h));
        } else headers = m.length > 1 && m[0].every((v) => typeof v === 'string') && m[1].some((v) => typeof v === 'number') ? 1 : 0;
        return runQuery(m, String(qv ?? ''), ids, headers);
      }
      case 'FILTER': {
        if (args.length < 2) return E('#N/A');
        const m = this.argMat(args[0], ctx);
        if (isErr(m)) return m;
        const keep: boolean[] = m.map(() => true);
        for (let i = 1; i < args.length; i++) {
          const cond = this.argMat(args[i], ctx);
          if (isErr(cond)) return cond;
          if (cond.length !== m.length || (cond[0]?.length ?? 0) !== 1) return E('#VALUE!');
          for (let r = 0; r < cond.length; r++) {
            const t = this.truthy(cond[r][0]);
            if (isErr(t)) return t;
            if (!t) keep[r] = false;
          }
        }
        const out = m.filter((_row, r) => keep[r]);
        return out.length ? out : E('#N/A');
      }
      case 'SORT': {
        if (args.length < 2) return E('#N/A');
        const m = this.argMat(args[0], ctx);
        if (isErr(m)) return m;
        if (!m.length) return E('#N/A');
        const keys = this.sortKeys(args, 1, m[0].length, ctx, true);
        if (isErr(keys)) return keys;
        return sortRows(m, keys);
      }
      case 'SORTN': {
        if (!args.length) return E('#N/A');
        const m = this.argMat(args[0], ctx);
        if (isErr(m)) return m;
        if (!m.length) return E('#N/A');
        const n = args[1] ? this.num(this.ev(args[1], ctx)) : 1;
        if (isErr(n)) return n;
        if (!(n >= 1)) return E('#NUM!');
        const mode = args[2] ? this.num(this.ev(args[2], ctx)) : 0;
        if (isErr(mode)) return mode;
        const keys = this.sortKeys(args, 3, m[0].length, ctx, false);
        if (isErr(keys)) return keys;
        let rows = sortRows(m, keys);
        const take = Math.floor(n);
        if (mode === 2 || mode === 3) {
          const seen: V[][] = [];
          rows = rows.filter((row) => {
            if (seen.some((s) => (mode === 2 ? sameRow(s, row) : sameKeys(s, row, keys)))) return false;
            seen.push(row);
            return true;
          });
        }
        let out = rows.slice(0, take);
        if (mode === 1 && rows.length > take) {
          const nth = rows[take - 1];
          for (let i = take; i < rows.length && sameKeys(rows[i], nth, keys); i++) out = [...out, rows[i]];
        }
        return out;
      }
      // ---- tanggal (episode Hari Kerja) ----
      case 'DATE': {
        const ys = [0, 1, 2].map((i) => (args[i] ? this.num(this.ev(args[i], ctx)) : E('#N/A')));
        for (const x of ys) if (isErr(x)) return x;
        const [y, m, d] = ys as number[];
        return dateSerial(Math.trunc(y), Math.trunc(m), Math.trunc(d));
      }
      case 'TODAY':
        return this.opts.today ?? E('#N/A');
      case 'EOMONTH':
      case 'EDATE': {
        const st = this.dateArg(args[0], ctx);
        const mo = args[1] ? this.num(this.ev(args[1], ctx)) : E('#N/A');
        if (isErr(st)) return st;
        if (isErr(mo)) return mo;
        const {y, m, d} = serialYmd(st);
        const tm = m + Math.trunc(mo);
        if (name === 'EOMONTH') return dateSerial(y, tm + 1, 1) - 1;
        const ty = y + Math.floor((tm - 1) / 12);
        const tmm = ((((tm - 1) % 12) + 12) % 12) + 1;
        return dateSerial(ty, tmm, Math.min(d, daysIn(ty, tmm)));
      }
      case 'WORKDAY':
      case 'WORKDAY.INTL': {
        const intl = name === 'WORKDAY.INTL';
        const st = this.dateArg(args[0], ctx);
        const n = args[1] ? this.num(this.ev(args[1], ctx)) : E('#N/A');
        if (isErr(st)) return st;
        if (isErr(n)) return n;
        const mask = weekendMask(intl && args[2] ? this.ev(args[2], ctx) : 1);
        if (!mask) return E('#NUM!');
        const hol = this.holidays(intl ? args[3] : args[2], ctx);
        if (isErr(hol)) return hol;
        const step = n < 0 ? -1 : 1;
        let left = Math.abs(Math.trunc(n));
        let day = st;
        while (left > 0) {
          day += step;
          if (!mask[weekday(day)] && !hol.has(day)) left--;
        }
        return day;
      }
      case 'NETWORKDAYS':
      case 'NETWORKDAYS.INTL': {
        const intl = name === 'NETWORKDAYS.INTL';
        const a = this.dateArg(args[0], ctx);
        const b = this.dateArg(args[1], ctx);
        if (isErr(a)) return a;
        if (isErr(b)) return b;
        const mask = weekendMask(intl && args[2] ? this.ev(args[2], ctx) : 1);
        if (!mask) return E('#NUM!');
        const hol = this.holidays(intl ? args[3] : args[2], ctx);
        if (isErr(hol)) return hol;
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        let cnt = 0;
        for (let d = lo; d <= hi; d++) if (!mask[weekday(d)] && !hol.has(d)) cnt++;
        return a <= b ? cnt : -cnt;
      }
      case 'DATEDIF': {
        const a = this.dateArg(args[0], ctx);
        const b = this.dateArg(args[1], ctx);
        const u = args[2] ? this.ev(args[2], ctx) : undefined;
        if (isErr(a)) return a;
        if (isErr(b)) return b;
        if (isErr(u)) return u;
        if (a > b) return E('#NUM!');
        const unit = String(u ?? '').toUpperCase();
        const A = serialYmd(a);
        const B = serialYmd(b);
        let months = (B.y - A.y) * 12 + (B.m - A.m);
        if (B.d < A.d) months--;
        switch (unit) {
          case 'D': return b - a;
          case 'M': return months;
          case 'Y': return Math.floor(months / 12);
          case 'YM': return months % 12;
          case 'MD': {
            if (B.d >= A.d) return B.d - A.d;
            const pm = B.m === 1 ? 12 : B.m - 1;
            const py = B.m === 1 ? B.y - 1 : B.y;
            return daysIn(py, pm) - A.d + B.d;
          }
          default: return E('#NUM!');
        }
      }
      // ---- teks (episode Teks, L1-8) ----
      case 'TRIM': {
        // seperti Sheets: buang spasi di ujung dan spasi berulang (hanya spasi biasa, bukan CHAR(160))
        const v = args[0] ? this.ev(args[0], ctx) : E('#N/A');
        if (isErr(v)) return v;
        return this.text(v).replace(/ {2,}/g, ' ').replace(/^ +| +$/g, '');
      }
      case 'LEFT': {
        // LEFT(teks; [n]) : n karakter pertama (bawaan 1); angka dibaca sebagai teks
        const v = args[0] ? this.ev(args[0], ctx) : E('#N/A');
        const n = args[1] ? this.num(this.ev(args[1], ctx)) : 1;
        if (isErr(v)) return v;
        if (isErr(n)) return n;
        if (n < 0) return E('#VALUE!');
        return this.text(v).slice(0, Math.trunc(n));
      }
      case 'TEXT': {
        // TEXT(angka; "000") : hanya format nol-pengisi ("0", "00", "000", ...), cukup untuk kode barang
        const v = args[0] ? this.num(this.ev(args[0], ctx)) : E('#N/A');
        const f = args[1] ? this.ev(args[1], ctx) : E('#N/A');
        if (isErr(v)) return v;
        if (isErr(f)) return f;
        if (typeof f !== 'string' || !/^0+$/.test(f)) return E('#VALUE!');
        return String(Math.round(v)).padStart(f.length, '0');
      }
      case 'AND': {
        const xs = this.flat(args, ctx);
        for (const x of xs) {
          const t = this.truthy(x);
          if (isErr(t)) return t;
          if (!t) return false;
        }
        return xs.length > 0;
      }
      case 'PROPER': {
        const v = args[0] ? this.ev(args[0], ctx) : E('#N/A');
        if (isErr(v)) return v;
        return this.text(v).toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu, (_m, a: string, b: string) => a + b.toUpperCase());
      }
      case 'REGEXREPLACE': {
        if (args.length < 3) return E('#N/A');
        const v = this.ev(args[0], ctx);
        const pat = this.ev(args[1], ctx);
        const rep = this.ev(args[2], ctx);
        for (const x of [v, pat, rep]) if (isErr(x)) return x;
        // Sheets: parameter 1 harus teks; angka (mis. nomor HP yang nol depannya hilang) -> #VALUE!
        if (typeof v !== 'string' || typeof pat !== 'string') return E('#VALUE!');
        let re: RegExp;
        try {
          re = new RegExp(pat, 'g');
        } catch {
          return E('#REF!');
        }
        // RE2 memakai $1 untuk grup, sama dengan JS
        return v.replace(re, this.text(rep));
      }
      case 'HYPERLINK': {
        // nilai sel = label (atau URL bila tanpa label); tautan digambar UI
        const url = args[0] ? this.ev(args[0], ctx) : E('#N/A');
        if (isErr(url)) return url;
        if (!args[1]) return this.text(url);
        const label = this.ev(args[1], ctx);
        return isErr(label) ? label : label === undefined ? '' : (label as V);
      }
      case 'UNIQUE': {
        // baris unik, urutan kemunculan pertama; peka huruf besar-kecil dan jenis isi (angka ≠ teks), seperti Sheets
        const m = args[0] ? this.argMat(args[0], ctx) : E('#N/A');
        if (isErr(m)) return m;
        const key = (row: V[]) => row.map((v) => (v === undefined ? 'e:' : isErr(v) ? `x:${v.err}` : `${typeof v}:${String(v)}`)).join('\u0001');
        const seen = new Set<string>();
        const out: Mat = [];
        for (const row of m) {
          const k = key(row);
          if (seen.has(k)) continue;
          seen.add(k);
          out.push(row);
        }
        return out.length ? out : E('#N/A');
      }
      case 'COUNTA':
        return this.flat(args, ctx).filter((v) => v !== undefined).length;
      default:
        return E('#NAME?');
    }
  }

  /** nilai sebagai teks (TRIM/PROPER menerima angka juga) */
  private text(v: V): string {
    if (v === undefined) return '';
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    return String(v);
  }

  /** argumen tanggal: angka seri (dibulatkan ke bawah) atau teks dd/mm/yyyy */
  private dateArg(n: Node | undefined, ctx: string): number | ErrV {
    if (!n) return E('#N/A');
    const v = this.ev(n, ctx);
    if (typeof v === 'string') {
      const dt = parseDmy(v);
      return dt === null ? E('#VALUE!') : dt;
    }
    const x = this.num(v);
    return isErr(x) ? x : Math.floor(x);
  }

  /** daftar libur (rentang/angka): himpunan angka seri; sel kosong dan teks diabaikan */
  private holidays(n: Node | undefined, ctx: string): Set<number> | ErrV {
    const out = new Set<number>();
    if (!n) return out;
    for (const v of this.flat([n], ctx)) {
      if (isErr(v)) return v;
      if (typeof v === 'number') out.add(Math.floor(v));
    }
    return out;
  }
}

/** Teks yang tampil di sel. */
export const display = (v: V, opts: Opts): string => {
  if (v === undefined) return '';
  if (isErr(v)) return v.err;
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') {
    const s = Number.isInteger(v) ? String(v) : String(parseFloat(v.toPrecision(7))); // tampilan otomatis: ±7 angka berarti
    return opts.decimalComma ? s.replace('.', ',') : s;
  }
  return v;
};

export type NumFmt = 'int' | 'dec1' | 'pct0' | 'pct1' | 'k1' | 'jt1' | 'delta0' | 'date' | 'month' | 'idr';
const MONTH_NAMES = {
  id: 'Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' '),
  en: 'January February March April May June July August September October November December'.split(' '),
};

/**
 * Format angka untuk dashboard (murni, tergantung locale):
 * int = ribuan 1.240 | dec1 = satu desimal | pct0/pct1 = persen dari pecahan | k1 = 48,2 rb (en: 48.2 K) |
 * delta0 = "▲ 12%" / "▼ 5%" / "0%" dari pecahan.
 */
export const formatNumber = (v: number, fmt: NumFmt, o: {decimalComma: boolean}): string => {
  const dec = o.decimalComma ? ',' : '.';
  const thou = o.decimalComma ? '.' : ',';
  const fixed = (x: number, d: number, thousands = false) => {
    const r = roundTo(x, d);
    const [ip, fp] = Math.abs(r).toFixed(d).split('.');
    const int = thousands ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, thou) : ip;
    return `${r < 0 ? '-' : ''}${int}${fp ? dec + fp : ''}`;
  };
  switch (fmt) {
    case 'int':
      return fixed(v, 0, true);
    case 'dec1':
      return fixed(v, 1);
    case 'pct0':
      return `${fixed(v * 100, 0)}%`;
    case 'pct1':
      return `${fixed(v * 100, 1)}%`;
    case 'k1':
      if (Math.abs(v) < 1000) return display(v, {decimalComma: o.decimalComma});
      return `${fixed(v / 1000, 1)}${o.decimalComma ? ' rb' : ' K'}`;
    case 'jt1':
      // juta, satu desimal (format angka kustom tampilan; nilai sel tetap angka penuh)
      if (Math.abs(v) < 1e5) return fixed(v, 0, true);
      return `${fixed(v / 1e6, 1)}${o.decimalComma ? ' jt' : ' M'}`;
    case 'date':
      return fmtDmy(v);
    case 'month': {
      const {y, m} = serialYmd(v);
      const month = MONTH_NAMES[o.decimalComma ? 'id' : 'en'][m - 1];
      return `${month} ${y}`;
    }
    case 'idr':
      return `${v < 0 ? '-' : ''}Rp${fixed(Math.abs(v), 0, true)}`;
    case 'delta0': {
      const p = roundTo(v * 100, 0);
      if (p > 0) return `▲ ${p}%`;
      if (p < 0) return `▼ ${Math.abs(p)}%`;
      return '0%';
    }
  }
};

export {parseRef};
