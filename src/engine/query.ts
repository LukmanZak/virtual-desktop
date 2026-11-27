// QUERY (Google Visualization API Query Language) bagian kecil untuk episode L1-5 (naskah/l1-5-query.md):
//   select (kolom, *, sum/count/avg/min/max), where (= != <> < > <= >=, and, or, not, kurung, literal 'teks',
//   angka, true/false, date 'yyyy-mm-dd', is null / is not null), group by, order by (asc/desc), limit, label.
// Bukan seluruh bahasa query: klausa lain (pivot, format, options, offset) dan fungsi skalar menghasilkan galat parse
// yang jujur (#VALUE! dengan pesan), bukan hasil karangan.
// Perilaku yang ditiru dari Sheets:
//  - kolom dirujuk dengan huruf kolom sheet bila data berupa rentang (Data!A:H -> A..H), selain itu Col1, Col2, ...;
//  - urutan klausa wajib select -> where -> group by -> order by -> limit -> label;
//  - agregat bercampur kolom biasa tanpa group by -> ADD_COL_TO_GROUP_BY_OR_AGG: <kolom>;
//  - group by mengurutkan kelompok naik bila tidak ada order by;
//  - perbandingan teks peka huruf besar-kecil;
//  - kepala kolom agregat bawaan "sum Omzet" (nama fungsi + kepala kolom sumber), diganti lewat label.
// Tanggal di mesin rumus ini berupa teks "dd/mm/yyyy" (lihat episodes/pivot/data.ts); QUERY membandingkannya
// sebagai tanggal (yyyymmdd) dengan literal date. Hasil tetap teks tanggal aslinya.
import type {ErrV, Mat, V} from './formula';

const PREFIX = 'Unable to parse query string for Function QUERY parameter 2: ';
const errV = (msg: string): ErrV => ({err: '#VALUE!', msg: PREFIX + msg});

type Tk = {k: 'id' | 'str' | 'num' | 'op' | 'lp' | 'rp' | 'comma' | 'star' | 'end'; s: string};

const tokenize = (q: string): Tk[] | ErrV => {
  const out: Tk[] = [];
  let i = 0;
  while (i < q.length) {
    const ch = q[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === "'" || ch === '"') {
      const j = q.indexOf(ch, i + 1);
      if (j < 0) return errV(`PARSE_ERROR: Encountered "${ch}" at line 1, column ${i + 1}.`);
      out.push({k: 'str', s: q.slice(i + 1, j)});
      i = j + 1;
      continue;
    }
    const num = /^\d+(?:\.\d+)?/.exec(q.slice(i));
    if (num) {
      out.push({k: 'num', s: num[0]});
      i += num[0].length;
      continue;
    }
    const id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(q.slice(i));
    if (id) {
      out.push({k: 'id', s: id[0]});
      i += id[0].length;
      continue;
    }
    const two = q.slice(i, i + 2);
    if (two === '<=' || two === '>=' || two === '!=' || two === '<>') {
      out.push({k: 'op', s: two});
      i += 2;
      continue;
    }
    if (ch === '=' || ch === '<' || ch === '>') out.push({k: 'op', s: ch});
    else if (ch === '(') out.push({k: 'lp', s: ch});
    else if (ch === ')') out.push({k: 'rp', s: ch});
    else if (ch === ',') out.push({k: 'comma', s: ch});
    else if (ch === '*') out.push({k: 'star', s: ch});
    else return errV(`PARSE_ERROR: Encountered "${ch}" at line 1, column ${i + 1}.`);
    i++;
  }
  out.push({k: 'end', s: ''});
  return out;
};

const AGGS = new Set(['sum', 'count', 'avg', 'min', 'max']);
const CLAUSES = ['select', 'where', 'group', 'pivot', 'order', 'limit', 'offset', 'label', 'format', 'options'];
const SUPPORTED = new Set(['select', 'where', 'group', 'order', 'limit', 'label']);

/** kolom (indeks 0..) atau agregat atas kolom */
interface Item {
  col: number;
  agg?: string;
  /** teks asli (untuk pesan galat dan pencocokan label/order by) */
  src: string;
}
type Cond =
  | {t: 'cmp'; op: string; l: Operand; r: Operand}
  | {t: 'null'; col: number; not: boolean}
  | {t: 'and' | 'or'; a: Cond; b: Cond}
  | {t: 'not'; a: Cond};
type Operand = {t: 'col'; col: number} | {t: 'lit'; v: string | number | boolean; date?: boolean};

interface Parsed {
  select: Item[] | '*';
  where?: Cond;
  group?: number[];
  order?: {item: Item; desc: boolean}[];
  limit?: number;
  label: {item: Item; text: string}[];
}

const sameItem = (a: Item, b: Item) => a.col === b.col && (a.agg ?? '') === (b.agg ?? '');

const parse = (q: string, colOf: (id: string) => number): Parsed | ErrV => {
  const toks = tokenize(q);
  if (!Array.isArray(toks)) return toks;
  let p = 0;
  const peek = () => toks[p];
  const kw = (w: string) => peek().k === 'id' && peek().s.toLowerCase() === w;
  const fail = (): ErrV => {
    const tk = peek();
    return errV(`PARSE_ERROR: Encountered "${tk.s || '<EOF>'}" at line 1.`);
  };
  const column = (): number | ErrV => {
    const tk = peek();
    if (tk.k !== 'id') return fail();
    const c = colOf(tk.s);
    if (c < 0) return errV(`NO_COLUMN: ${tk.s}`);
    p++;
    return c;
  };
  const item = (): Item | ErrV => {
    const tk = peek();
    if (tk.k === 'id' && AGGS.has(tk.s.toLowerCase()) && toks[p + 1].k === 'lp') {
      p += 2;
      const start = peek().s;
      const c = column();
      if (typeof c !== 'number') return c;
      if (peek().k !== 'rp') return fail();
      p++;
      return {col: c, agg: tk.s.toLowerCase(), src: `${tk.s.toLowerCase()}(${start})`};
    }
    const c = column();
    if (typeof c !== 'number') return c;
    return {col: c, src: tk.s};
  };
  const operand = (): Operand | ErrV => {
    const tk = peek();
    if (tk.k === 'str') {
      p++;
      return {t: 'lit', v: tk.s};
    }
    if (tk.k === 'num') {
      p++;
      return {t: 'lit', v: parseFloat(tk.s)};
    }
    if (tk.k === 'id' && (tk.s.toLowerCase() === 'true' || tk.s.toLowerCase() === 'false')) {
      p++;
      return {t: 'lit', v: tk.s.toLowerCase() === 'true'};
    }
    if (tk.k === 'id' && tk.s.toLowerCase() === 'date' && toks[p + 1].k === 'str') {
      const s = toks[p + 1].s;
      const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
      if (!m) return errV(`PARSE_ERROR: Invalid date literal [${s}].`);
      p += 2;
      return {t: 'lit', v: +m[1] * 10000 + +m[2] * 100 + +m[3], date: true};
    }
    const c = column();
    if (typeof c !== 'number') return c;
    return {t: 'col', col: c};
  };
  const atom = (): Cond | ErrV => {
    if (kw('not')) {
      p++;
      const a = atom();
      return 'err' in a ? a : {t: 'not', a};
    }
    if (peek().k === 'lp') {
      p++;
      const a = orExpr();
      if ('err' in a) return a;
      if (peek().k !== 'rp') return fail();
      p++;
      return a;
    }
    const l = operand();
    if ('err' in l) return l;
    if (kw('is')) {
      p++;
      const not = kw('not');
      if (not) p++;
      if (!kw('null') || l.t !== 'col') return fail();
      p++;
      return {t: 'null', col: l.col, not};
    }
    if (peek().k !== 'op') return fail();
    const op = peek().s;
    p++;
    const r = operand();
    if ('err' in r) return r;
    return {t: 'cmp', op, l, r};
  };
  const andExpr = (): Cond | ErrV => {
    let a = atom();
    while (!('err' in a) && kw('and')) {
      p++;
      const b = atom();
      if ('err' in b) return b;
      a = {t: 'and', a, b};
    }
    return a;
  };
  const orExpr = (): Cond | ErrV => {
    let a = andExpr();
    while (!('err' in a) && kw('or')) {
      p++;
      const b = andExpr();
      if ('err' in b) return b;
      a = {t: 'or', a, b};
    }
    return a;
  };

  const out: Parsed = {select: '*', label: []};
  let lastClause = -1;
  while (peek().k !== 'end') {
    if (peek().k !== 'id') return fail();
    const w = peek().s.toLowerCase();
    const ci = CLAUSES.indexOf(w);
    if (ci < 0 || ci <= lastClause) return fail();
    if (!SUPPORTED.has(w)) return errV(`PARSE_ERROR: clause "${w}" is not supported in this demo engine.`);
    lastClause = ci;
    p++;
    if (w === 'group' || w === 'order') {
      if (!kw('by')) return fail();
      p++;
    }
    if (w === 'select') {
      if (peek().k === 'star') {
        p++;
        out.select = '*';
      } else {
        const items: Item[] = [];
        for (;;) {
          const it = item();
          if ('err' in it) return it;
          items.push(it);
          if (peek().k !== 'comma') break;
          p++;
        }
        out.select = items;
      }
    } else if (w === 'where') {
      const c = orExpr();
      if ('err' in c) return c;
      out.where = c;
    } else if (w === 'group') {
      const cols: number[] = [];
      for (;;) {
        const c = column();
        if (typeof c !== 'number') return c;
        cols.push(c);
        if (peek().k !== 'comma') break;
        p++;
      }
      out.group = cols;
    } else if (w === 'order') {
      const list: {item: Item; desc: boolean}[] = [];
      for (;;) {
        const it = item();
        if ('err' in it) return it;
        let desc = false;
        if (kw('desc')) {
          desc = true;
          p++;
        } else if (kw('asc')) p++;
        list.push({item: it, desc});
        if (peek().k !== 'comma') break;
        p++;
      }
      out.order = list;
    } else if (w === 'limit') {
      if (peek().k !== 'num') return fail();
      out.limit = parseInt(peek().s, 10);
      p++;
    } else if (w === 'label') {
      for (;;) {
        const it = item();
        if ('err' in it) return it;
        if (peek().k !== 'str') return fail();
        out.label.push({item: it, text: peek().s});
        p++;
        if (peek().k !== 'comma') break;
        p++;
      }
    }
  }
  return out;
};

const DMY = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
/** nilai pembanding: teks tanggal dd/mm/yyyy -> yyyymmdd (bila dibandingkan dengan literal date) */
const cmpVal = (v: V, asDate: boolean): V => {
  if (asDate && typeof v === 'string') {
    const m = DMY.exec(v.trim());
    if (m) return +m[3] * 10000 + +m[2] * 100 + +m[1];
  }
  return v;
};
const isNull = (v: V) => v === undefined || v === '';
const cmp = (op: string, a: V, b: V): boolean => {
  if (isNull(a) || isNull(b)) return false;
  if (typeof a !== typeof b) return op === '!=' || op === '<>';
  const x = a as number | string | boolean;
  const y = b as number | string | boolean;
  switch (op) {
    case '=':
      return x === y;
    case '!=':
    case '<>':
      return x !== y;
    case '<':
      return x < y;
    case '>':
      return x > y;
    case '<=':
      return x <= y;
    default:
      return x >= y;
  }
};
const evalCond = (c: Cond, row: V[]): boolean => {
  switch (c.t) {
    case 'and':
      return evalCond(c.a, row) && evalCond(c.b, row);
    case 'or':
      return evalCond(c.a, row) || evalCond(c.b, row);
    case 'not':
      return !evalCond(c.a, row);
    case 'null':
      return isNull(row[c.col]) !== c.not;
    case 'cmp': {
      const asDate = (c.l.t === 'lit' && !!c.l.date) || (c.r.t === 'lit' && !!c.r.date);
      const val = (o: Operand): V => (o.t === 'col' ? cmpVal(row[o.col], asDate) : o.v);
      return cmp(c.op, val(c.l), val(c.r));
    }
  }
};

/** urutan naik ala QUERY: kosong dulu, lalu angka/teks/boolean menurut nilainya (teks peka huruf besar-kecil) */
const ascCmp = (a: V, b: V): number => {
  const ra = isNull(a) ? 0 : 1;
  const rb = isNull(b) ? 0 : 1;
  if (ra !== rb) return ra - rb;
  if (isNull(a)) return 0;
  const da = cmpVal(a, true);
  const db = cmpVal(b, true);
  if (typeof da === 'number' && typeof db === 'number') return da - db;
  const sa = String(da);
  const sb = String(db);
  return sa < sb ? -1 : sa > sb ? 1 : 0;
};

const aggregate = (agg: string, vals: V[]): V => {
  const nums = vals.filter((v): v is number => typeof v === 'number');
  switch (agg) {
    case 'count':
      return vals.filter((v) => !isNull(v)).length;
    case 'sum':
      return nums.reduce((s, x) => s + x, 0);
    case 'avg':
      return nums.length ? nums.reduce((s, x) => s + x, 0) / nums.length : undefined;
    case 'min':
      return nums.length ? Math.min(...nums) : undefined;
    default:
      return nums.length ? Math.max(...nums) : undefined;
  }
};

/**
 * Jalankan query pada matriks data.
 * @param data   isi rentang (baris pertama = kepala bila headers >= 1)
 * @param ids    pengenal kolom (huruf kolom sheet A..H, atau Col1..ColN)
 * @param headers jumlah baris kepala (Sheets: argumen ke-3; bawaan ditebak)
 */
export const runQuery = (data: Mat, query: string, ids: string[], headers: number): Mat | ErrV => {
  const colOf = (id: string) => ids.indexOf(id);
  const q = parse(query, colOf);
  if ('err' in q) return q;
  const head = headers > 0 ? data.slice(0, headers).map((r) => r.map((v) => (isNull(v) ? '' : String(v)))) : [];
  const headText = (c: number) => head.map((r) => r[c]).filter(Boolean).join(' ');
  let rows = data.slice(Math.max(0, headers));
  if (q.where) rows = rows.filter((r) => evalCond(q.where!, r));

  const sel: Item[] = q.select === '*' ? ids.map((_, i) => ({col: i, src: ids[i]})) : q.select;
  const hasAgg = sel.some((s) => s.agg) || (q.order ?? []).some((o) => o.item.agg);
  const group = q.group ?? [];
  if (hasAgg || group.length) {
    // kolom biasa di select / order by wajib ada di group by
    for (const it of [...sel, ...(q.order ?? []).map((o) => o.item)])
      if (!it.agg && !group.includes(it.col)) return errV(`ADD_COL_TO_GROUP_BY_OR_AGG: ${ids[it.col]}`);
  }

  let out: V[][];
  let orderSrc: V[][]; // nilai untuk order by per baris hasil (kolom/agregat yang mungkin tidak dipilih)
  const orderItems = (q.order ?? []).map((o) => o.item);
  if (hasAgg || group.length) {
    const groups = new Map<string, V[][]>();
    const keys: V[][] = [];
    for (const r of rows) {
      const kv = group.map((c) => r[c]);
      const k = JSON.stringify(kv);
      if (!groups.has(k)) {
        groups.set(k, []);
        keys.push(kv);
      }
      groups.get(k)!.push(r);
    }
    // tanpa order by: kelompok terurut naik menurut kolom group by
    keys.sort((a, b) => {
      for (let i = 0; i < a.length; i++) {
        const c = ascCmp(a[i], b[i]);
        if (c) return c;
      }
      return 0;
    });
    const val = (it: Item, kv: V[], rs: V[][]): V => (it.agg ? aggregate(it.agg, rs.map((r) => r[it.col])) : kv[group.indexOf(it.col)]);
    out = keys.map((kv) => sel.map((it) => val(it, kv, groups.get(JSON.stringify(kv))!)));
    orderSrc = keys.map((kv) => orderItems.map((it) => val(it, kv, groups.get(JSON.stringify(kv))!)));
  } else {
    out = rows.map((r) => sel.map((it) => r[it.col]));
    orderSrc = rows.map((r) => orderItems.map((it) => r[it.col]));
  }

  if (q.order?.length) {
    const idx = out.map((_, i) => i);
    idx.sort((a, b) => {
      for (let i = 0; i < q.order!.length; i++) {
        const c = ascCmp(orderSrc[a][i], orderSrc[b][i]);
        if (c) return q.order![i].desc ? -c : c;
      }
      return a - b;
    });
    out = idx.map((i) => out[i]);
  }
  if (q.limit !== undefined) out = out.slice(0, q.limit);

  // kepala kolom hasil: label > (fungsi + kepala sumber) > kepala sumber
  const hasHead = head.length > 0 || hasAgg || q.label.length > 0;
  if (hasHead) {
    const hdr: V[] = sel.map((it) => {
      const lb = q.label.find((l) => sameItem(l.item, it));
      if (lb) return lb.text;
      const h = headText(it.col);
      return it.agg ? `${it.agg} ${h || ids[it.col]}`.trim() : h;
    });
    out = [hdr, ...out];
  }
  return out.length ? out : [[undefined]];
};
