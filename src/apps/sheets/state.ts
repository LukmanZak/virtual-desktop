import {inOut, prog, typedCount} from '../../core/ease';
import type {Ev} from '../../core/types';
import {parseRange, parseRef, refStr} from '../../engine/a1';
import {shiftFormula} from '../../engine/fill';
import {tabCfg, tabNames, type CellStyle, type SheetCfg, type SheetObj} from './layout';
import {CF_DEFAULT_BG, type CfDraft} from './cf';
import {emptyFields, type PvFields, type PvSec} from './pivot';
import {stepsAt} from './team';

export interface TabState {
  cells: Record<string, string>;
  styles: {range: string; style: CellStyle}[];
  sel: {a: string; b: string};
  scroll: number;
  gridlines: boolean;
  table: null | {range: string; t: number; /** nama tabel (label di atas kepala tabel; dipakai rumus Nama[Kolom]) */ name?: string; nameAt?: number};
  /** kejadian tampil/sembunyi objek: id -> {on, t, d} */
  objs: Record<string, {on: boolean; t: number; d: number}>;
  declutter: null | {t: number; d: number};
  /** denyut sorotan objek: id -> frame terakhir */
  pulses: Record<string, number>;
  /** frame saat sel rumus terakhir diisi (untuk animasi spill) */
  commitAt: Record<string, number>;
  /** aturan validasi data (sheet.validate), urutan pemasangan */
  rules: ValidationRule[];
  /** sel yang baru berubah nilainya: ref -> frame (untuk kilatan) */
  changedAt: Record<string, number>;
  /** angka bergulir (sheet.roll): selama [t, t+d] sel `from` tampil bergerak dari nilai lama ke nilai sekarang */
  rolls: {t: number; d: number; from: Record<string, number>}[];
  /** baris bertukar tempat (sheet.rowswap): baris ke-i rentang datang dari baris perm[i] (relatif awal rentang) */
  swaps: {t: number; d: number; range: string; perm: number[]}[];
  /** sorotan SVG di atas rentang sel (sheet.mark); `from` = rentang asal bila sorotan ikut baris yang bergeser */
  marks: MarkRec[];
  /** aturan conditional formatting (urutan panel) */
  cf: Record<string, CfDraft>;
  cfOrder: string[];
  /** riwayat aturan yang berlaku: tiap perubahan aturan = cuplikan baru (untuk peralihan warna sel) */
  cfHist: {t: number; rules: CfDraft[]}[];
  /** warna sel ditahan (nilai sudah berubah di balik layar) sampai `until`, lalu beralih ke warna aturan selama d */
  cfHolds: {t: number; range: string; color: string; until: number; d: number}[];
  /** saringan baris (sheet.filterview, episode StokP1): ikon saringan di kepala `range`; `rows` = nomor baris sheet (1-based)
   *  yang tampil di bawah kepala, berurutan (null = semua baris tampil); `col` = kolom yang sedang disaring */
  filter: null | {range: string; col: string | null; rows: number[] | null; t: number};
}

export interface MarkRec {
  t: number;
  d: number;
  range: string;
  color: string;
  fill?: string;
  /** teks pil kecil di kanan rentang, muncul pada frame chipAt (absolut) */
  chip?: string;
  chipAt?: number;
  from?: string;
  /** lama gerak dari `from` ke `range` (frame) */
  move?: number;
  /** tebal garis */
  w?: number;
}

/** Aturan validasi data: dropdown (chip berwarna), angka minimal, atau checkbox. */
export interface ValidationRule {
  range: string;
  kind: 'list' | 'number' | 'checkbox' | 'date' | 'custom';
  /** rumus aturan (custom): ditulis untuk sel kiri atas rentang, digeser relatif ke tiap sel; sah bila hasilnya TRUE */
  formula?: string;
  options?: string[];
  /** warna chip per pilihan (list) */
  colors?: Record<string, string>;
  /** batas bawah (number) */
  min?: number;
  /** frame pemasangan (animasi chip/segitiga muncul bergiliran per baris) */
  t: number;
}

/** Apakah nilai sel melanggar aturan (nilai mentah sel; kosong selalu sah). */
export const invalidFor = (rule: ValidationRule, raw: string | undefined): boolean => {
  if (raw === undefined || raw === '') return false;
  // aturan rumus butuh isi sheet: dinilai pemanggil (Sheets.tsx) lewat mesin rumus
  if (rule.kind === 'custom') return false;
  if (rule.kind === 'list') return !(rule.options ?? []).includes(raw);
  if (rule.kind === 'number') {
    const t = raw.trim();
    if (!/^-?\d+(?:[.,]\d+)?$/.test(t)) return true;
    return parseFloat(t.replace(',', '.')) < (rule.min ?? -Infinity);
  }
  if (rule.kind === 'date') return !DATE_RE.test(raw.trim());
  return !/^(TRUE|FALSE)$/i.test(raw.trim());
};

/** tanggal sah untuk aturan 'date': "16 Nov", "16 Nov 2026", atau 16/11/2026 */
export const DATE_RE = /^(?:\d{1,2} (?:Jan|Feb|Mar|Apr|Mei|May|Jun|Jul|Agu|Aug|Sep|Okt|Oct|Nov|Des|Dec)(?: \d{4})?|\d{1,2}\/\d{1,2}\/\d{2,4})$/;

export interface SheetState {
  /** tab aktif */
  tab: string;
  tabs: Record<string, TabState>;
  /** isi semua tab (untuk rumus lintas sheet) */
  sheets: Record<string, Record<string, string>>;
  /** tampilan tab aktif (pintasan ke tabs[tab]) */
  ts: TabState;
  cells: Record<string, string>;
  styles: {range: string; style: CellStyle}[];
  /** a = jangkar, b = ujung aktif */
  sel: {a: string; b: string};
  scroll: number;
  /** caretAt = posisi kursor teks (bawaan: akhir teks) */
  editing: null | {ref: string; text: string; caret: boolean; caretAt?: number};
  menu: null | {name: string; hover: string | null; sub: string | null; subHover: string | null};
  customMenu: boolean;
  dialog: null | {title: string; text: string; p: number};
  /** true selama seret-isi berlangsung (menampilkan gagang & kotak putus-putus) */
  filling: boolean;
  /** popup dropdown sel yang sedang terbuka */
  dropdown: null | {ref: string; options: string[]; hover: string | null; p: number};
  /** frame ketika nilai dropdown terakhir berubah (untuk kilatan kartu) */
  flashAt: number;
  /** tab yang tampil di bilah tab (tab `late` baru muncul setelah sheet.addtab) dan frame kemunculannya */
  visibleTabs: string[];
  tabAddAt: Record<string, number>;
  /** panel samping kanan (Chart editor, Data validation rules) */
  panel: null | {title: string; tabs: string[]; active: number; rows: [string, string][]; p: number; rp: number; out: number};
  /** keterangan sel (sheet.tip) */
  tip: null | {ref: string; title: string; text: string; p: number};
  /** pemilih tanggal kecil di bawah sel (sheet.datepick) */
  datepick: null | {ref: string; month: string; first: number; days: number; hover: number | null; on: number | null; p: number};
  /** sorotan bagian teks di bilah rumus (sheet.fxmark) */
  fxmarks: {s: string; bg: string}[];
  /** spasi di sel-sel ini ditandai titik koral (sheet.spaces, episode Teks): ref -> frame mulai tampil */
  spaces: Record<string, number>;
  /** kotak pratinjau tautan di bawah sel HYPERLINK (sheet.linkpop, episode Teks) */
  linkpop: null | {ref: string; url: string; p: number; hover: boolean};
  /** panel Pivot table editor (sheet.pvpanel) */
  pv: null | {p: number; range: string};
  /** kartu field pivot yang sudah ditambahkan (sheet.pvadd), tetap ada walau panel ditutup */
  pvFields: PvFields;
  /** popup pemilih field di bawah tombol Add */
  pvPick: null | {sec: PvSec; options: string[]; hover: string | null; p: number; /** popup dibuka dari kartu field ini (sheet.pvcard), bukan dari tombol Add */ card?: string};
  /** popover Filter by values */
  pvFilter: null | {sec: PvSec; field: string; values: string[]; off: string[]; hover: string | null; ok: boolean; p: number};
  /** dialog Create pivot table */
  pvDialog: null | {range: string; p: number; hover: boolean};
  /** menu klik kanan sel (sheet.ctx) */
  ctx: null | {ref: string; hover: string | null; sub: string | null; subHover: string | null; p: number; /** label item pengganti (bawaan CTX_ITEMS) */ items?: string[]};
  /** popover filter kolom di bawah sel kepala (sheet.colfilter, episode Query) */
  colFilter: null | {ref: string; values: string[]; on: string[]; hover: string | null; ok: boolean; p: number};
  /** menu "Filter by condition" di bawah sel kepala (sheet.condfilter, episode StokP2) */
  condFilter: null | {ref: string; drop: boolean; hover: string | null; cond: string; text: string; ok: boolean; p: number};
  /** panel Conditional format rules (sheet.cfpanel): aturan yang disunting + kotak yang sedang diketik */
  /** dialog Share (sheet.share, episode ManualVsRumus) */
  share: null | {p: number; general: string; role: string; people: {name: string; email: string; role: string}[]; menu: null | 'role' | 'general'; hover: string | null; press: string | null; copied: boolean};
  /** panel Version history (sheet.versions): versi terpilih + sel yang diubah tiap editor (warna editor) */
  versions: null | {p: number; items: {when: string; who: string; color: string}[]; pick: number; hover: string | null; hl: {ref: string; color: string}[]};
  /** panel Protected sheets & ranges + dialog izin (sheet.protect) */
  protect: null | {p: number; range: string; desc: string; hover: string | null; perm: null | {p: number; pick: 'warn' | 'restrict' | null; hover: string | null}};
  /** kotak Show edit history di samping sel (sheet.edithist) */
  edithist: null | {ref: string; who: string; when: string; prev: string; now: string; color: string; p: number};
  /** utas komentar di sel (sheet.comment): pesan muncul bergiliran, bisa di-Resolve */
  comments: {ref: string; who: string; msgs: string[]; side: 'right' | 'below'; p: number; resolved: number; color: string}[];
  /** kursor kolaborator: bingkai sel berwarna + label nama (sheet.collab) */
  collabs: {ref: string; name: string; color: string; p: number}[];
  cfp: null | {id: string; p: number; typing: null | {field: 'range' | 'value'; text: string; caretAt: number; caret: boolean}; drop: null | {hover: string | null; p: number}; palette: null | {hover: string | null; p: number}; press: string | null; /** tab Color scale sedang diklik (sheet.cfscale) */ scaleTab?: boolean};
}

const shiftRef = (ref: string, dRow: number, dCol = 0) => {
  const p = parseRef(ref)!;
  return refStr(p.c + dCol, p.r + dRow);
};

const newTab = (cfg: SheetCfg, name?: string): TabState => {
  const tc = tabCfg(cfg, name);
  return {
    cells: {...tc.base},
    styles: [...(tc.styles ?? [])],
    sel: {a: 'A1', b: 'A1'},
    scroll: 0,
    gridlines: true,
    table: null,
    objs: {},
    declutter: null,
    pulses: {},
    commitAt: {},
    rules: [],
    changedAt: {},
    rolls: [],
    swaps: [],
    marks: [],
    cf: {},
    cfOrder: [],
    cfHist: [],
    cfHolds: [],
    filter: null,
  };
};

/** Menurunkan keadaan sheet dari kumpulan kejadian pada frame f (murni). */
export const sheetState = (cfg: SheetCfg, evs: Ev[], appId: string, f: number): SheetState => {
  const names = tabNames(cfg);
  const tabs: Record<string, TabState> = {};
  for (const n of names) tabs[n] = newTab(cfg, n);
  let tab = names[0];
  const st: SheetState = {
    tab,
    tabs,
    sheets: {},
    ts: tabs[tab],
    cells: tabs[tab].cells,
    styles: tabs[tab].styles,
    sel: tabs[tab].sel,
    scroll: 0,
    editing: null,
    menu: null,
    customMenu: false,
    dialog: null,
    filling: false,
    dropdown: null,
    flashAt: -999,
    visibleTabs: names.filter((n) => !tabCfg(cfg, n).tab?.late),
    tabAddAt: {},
    panel: null,
    tip: null,
    datepick: null,
    fxmarks: [],
    spaces: {},
    linkpop: null,
    pv: null,
    pvFields: emptyFields(),
    pvPick: null,
    pvFilter: null,
    pvDialog: null,
    ctx: null,
    colFilter: null,
    condFilter: null,
    share: null,
    versions: null,
    protect: null,
    edithist: null,
    collabs: [],
    comments: [],
    cfp: null,
  };
  const cur = () => tabs[tab];
  /** simpan perubahan aturan conditional formatting sebagai cuplikan baru pada frame `at` */
  const cfCommit = (ts: TabState, at: number) => ts.cfHist.push({t: at, rules: ts.cfOrder.map((id) => ({...ts.cf[id]})).filter((d) => d.bg !== CF_DEFAULT_BG)});
  const cfDraft = (ts: TabState, id: string): CfDraft => {
    if (!ts.cf[id]) {
      // aturan pertama = seleksi; "Add another rule" memakai rentang aturan sebelumnya (seperti Sheets)
      const prev = ts.cfOrder.length ? ts.cf[ts.cfOrder[ts.cfOrder.length - 1]].range : null;
      const range = prev ?? (ts.sel.a === ts.sel.b ? ts.sel.a : `${ts.sel.a}:${ts.sel.b}`);
      ts.cf[id] = {id, range, cond: 'Is not empty', value: '', bg: CF_DEFAULT_BG};
      ts.cfOrder.push(id);
    }
    return ts.cf[id];
  };
  for (const e of evs) {
    if (e.app !== appId || e.t > f) continue;
    const ts = cur();
    switch (e.k) {
      case 'sheet.tab':
        if (tabs[e.name]) tab = e.name;
        break;
      case 'sheet.select':
        ts.sel = {a: e.a, b: e.b ?? e.a};
        break;
      case 'sheet.set': {
        const tt = e.tab && tabs[e.tab] ? tabs[e.tab] : ts;
        tt.cells[e.ref] = e.text;
        if (e.flash) tt.changedAt[e.ref] = e.t;
        break;
      }
      case 'sheet.validate':
        // pasang aturan validasi data pada rentang (menggantikan aturan lama dengan rentang sama)
        ts.rules = ts.rules.filter((r) => r.range !== e.range);
        // instant: aturan dipasang ulang tanpa animasi (mis. kolom bergeser setelah kolom baru disisipkan)
        ts.rules.push({range: e.range, kind: e.kind, formula: e.formula, options: e.options, colors: e.colors, min: e.min, t: e.instant ? e.t - 10000 : e.t});
        break;
      case 'sheet.pastevalues': {
        // Edit -> Paste special -> Values only: `values` (ref -> nilai, dihitung mesin rumus di naskah) menimpa sel sebagai
        // konstanta; sel yang baru berubah ditandai kilatan hanya bila `flash` (1.000 sel = tanpa kilatan)
        const tt = e.tab && tabs[e.tab] ? tabs[e.tab] : ts;
        for (const [ref, v] of Object.entries(e.values as Record<string, string>)) tt.cells[ref] = v;
        break;
      }
      case 'sheet.clearrules': {
        const tt = e.tab && tabs[e.tab] ? tabs[e.tab] : ts;
        tt.rules = [];
        break;
      }
      case 'sheet.clear': {
        // hapus isi sel dalam rentang (mis. tabel diisi ulang)
        const tt = e.tab && tabs[e.tab] ? tabs[e.tab] : ts;
        const rg = parseRange(e.range);
        if (rg) for (const k of Object.keys(tt.cells)) {
          const p = parseRef(k);
          if (p && p.c >= rg.c0 && p.c <= rg.c1 && p.r >= rg.r0 && p.r <= rg.r1) delete tt.cells[k];
        }
        break;
      }
      case 'sheet.pulse':
        ts.pulses[e.id] = e.t;
        break;
      case 'sheet.type': {
        const end = e.t + e.d;
        if (f >= end && e.cancel) {
          // diketik lalu dibatalkan (Esc): sel tidak berubah, rumus tidak pernah dimasukkan
          st.editing = null;
        } else if (f >= end) {
          ts.cells[e.ref] = e.text;
          // quiet: suntingan rumus yang hasilnya sudah tampil (angka bergulir/bertukar ditangani kejadian lain)
          if (!e.quiet || ts.commitAt[e.ref] === undefined) ts.commitAt[e.ref] = end;
          const next = e.enter === false ? e.ref : shiftRef(e.ref, 1);
          ts.sel = {a: next, b: next};
          st.editing = null;
        } else if (e.from !== undefined) {
          // menyunting rumus yang sudah ada: hanya bagian yang berbeda (sisipan) yang diketik, di posisi kursor teks
          const old: string = e.from;
          const text: string = e.text;
          let a = 0;
          while (a < old.length && a < text.length && old[a] === text[a]) a++;
          let b = 0;
          while (b < old.length - a && b < text.length - a && old[old.length - 1 - b] === text[text.length - 1 - b]) b++;
          const ins = text.slice(a, text.length - b);
          const n = typedCount(ins.length, prog(f, e.t, e.typeD ?? e.d));
          st.editing = {ref: e.ref, text: text.slice(0, a) + ins.slice(0, n) + text.slice(text.length - b), caret: Math.floor(f / 15) % 2 === 0 || n < ins.length, caretAt: a + n};
          ts.sel = {a: e.ref, b: e.ref};
        } else {
          // typeD: lama mengetik (bawaan = seluruh durasi); sisa durasi = kursor teks berkedip sebelum Enter
          const n = typedCount(e.text.length, prog(f, e.t, e.typeD ?? e.d));
          st.editing = {ref: e.ref, text: e.text.slice(0, n), caret: Math.floor(f / 15) % 2 === 0 || n < e.text.length};
          ts.sel = {a: e.ref, b: e.ref};
        }
        break;
      }
      case 'sheet.fill': {
        const from = parseRef(e.from)!;
        const to = parseRef(e.to)!;
        const end = e.t + e.d;
        if (f >= end) {
          for (let r = from.r + 1; r <= to.r; r++) ts.cells[refStr(from.c, r)] = shiftFormula(ts.cells[e.from] ?? '', r - from.r, 0);
          ts.sel = {a: e.from, b: e.to};
          st.filling = false;
        } else {
          const p = inOut(prog(f, e.t, e.d));
          const r = Math.round(from.r + (to.r - from.r) * p);
          ts.sel = {a: e.from, b: refStr(from.c, r)};
          st.filling = true;
        }
        break;
      }
      case 'sheet.format': {
        // `tab` opsional: format sel di tab lain (mis. merapikan warna tab yang sedang tidak tampil)
        const tt = e.tab && tabs[e.tab] ? tabs[e.tab] : ts;
        tt.styles.push({range: e.range, style: e.style});
        break;
      }
      case 'sheet.scroll': {
        const from = e.from ?? ts.scroll;
        ts.scroll = from + (e.top - from) * inOut(prog(f, e.t, e.d));
        break;
      }
      case 'sheet.gridlines':
        ts.gridlines = !!e.show;
        break;
      case 'sheet.table': {
        // `tab` opsional: pasang/ubah tabel di tab lain (mis. tabel Menu bertambah kolom/baris tanpa pindah tab)
        const tt = e.tab && tabs[e.tab] ? tabs[e.tab] : ts;
        tt.table = {range: e.range, t: e.silent && tt.table ? tt.table.t : e.t, name: e.name ?? 'Table1', nameAt: e.silent && tt.table ? tt.table.nameAt : e.t};
        break;
      }
      case 'sheet.tablename':
        // ganti nama tabel: teks diketik selama e.d frame
        if (ts.table) {
          const n = f >= e.t + e.d ? e.name.length : typedCount(e.name.length, prog(f, e.t, e.d));
          ts.table = {...ts.table, name: e.name.slice(0, Math.max(1, n)), nameAt: e.t};
        }
        break;
      case 'sheet.obj':
        ts.objs[e.id] = {on: !!e.show, t: e.t, d: e.d};
        break;
      case 'sheet.declutter':
        ts.declutter = {t: e.t, d: e.d};
        break;
      case 'sheet.menu':
        if (f < e.t + e.d) {
          const hoverAt = e.hoverAt ?? Math.round(e.d * 0.35);
          const subAt = e.subAt ?? hoverAt + 8;
          const subHoverAt = e.subHoverAt ?? subAt + 8;
          st.menu = {
            name: e.name,
            hover: e.item && f >= e.t + hoverAt ? e.item : null,
            sub: e.sub && f >= e.t + subAt ? e.item : null,
            subHover: e.sub && f >= e.t + subHoverAt ? e.sub : null,
          };
        }
        break;
      case 'sheet.dropdown': {
        const tc = tabCfg(cfg, tab).tab;
        const options = tc?.dropdowns?.[e.ref] ?? e.options ?? [];
        if (f >= e.t + e.d) {
          ts.cells[e.ref] = e.to;
          ts.changedAt[e.ref] = e.t + e.d;
          st.flashAt = Math.max(st.flashAt, e.t + e.d);
        } else {
          st.dropdown = {ref: e.ref, options, hover: f >= e.t + (e.hoverAt ?? Math.round(e.d * 0.5)) ? e.to : null, p: prog(f, e.t, 6)};
        }
        break;
      }
      case 'sheet.addtab':
        if (!st.visibleTabs.includes(e.name)) st.visibleTabs.push(e.name);
        st.tabAddAt[e.name] = e.t;
        break;
      case 'sheet.paste': {
        // tempel data per baris: baris atas dulu, seluruh blok terseleksi selama proses
        const name = e.tab && tabs[e.tab] ? e.tab : tab;
        const tcfg = tabCfg(cfg, name).tab;
        const src = (e.set ? tcfg?.pastes?.[e.set] : tcfg?.paste) ?? {};
        const refs = Object.keys(src).map((k) => ({k, p: parseRef(k)!}));
        const rowsAll = [...new Set(refs.map((x) => x.p.r))].sort((a, b) => a - b);
        const n = f >= e.t + e.d ? rowsAll.length : Math.ceil(inOut(prog(f, e.t, e.d)) * rowsAll.length);
        const shown = new Set(rowsAll.slice(0, n));
        for (const x of refs) if (shown.has(x.p.r)) tabs[name].cells[x.k] = src[x.k];
        if (n > 0) {
          const maxC = Math.max(...refs.map((x) => x.p.c));
          tabs[name].sel = {a: refStr(0, rowsAll[0]), b: refStr(maxC, rowsAll[n - 1])};
        }
        break;
      }
      case 'sheet.panel':
        if (f < e.t + e.d) {
          const inP = prog(f, e.t, 10);
          const outP = prog(f, e.t + e.d - 8, 8);
          st.panel = {title: e.title, tabs: e.tabs ?? [], active: e.active ?? 0, rows: e.rows ?? [], p: inP * (1 - outP), rp: Math.max(0, f - e.t - 8), out: outP};
        }
        break;
      case 'sheet.reload':
        st.customMenu = true;
        break;
      case 'sheet.dialog':
        if (f < e.t + e.d) st.dialog = {title: e.title, text: e.text, p: prog(f, e.t, 8)};
        break;
      case 'sheet.datepick':
        // kalender kecil: terbuka, kursor menyorot tanggal `pick`, lalu sel terisi `to` di akhir kejadian
        if (f >= e.t + e.d) {
          ts.cells[e.ref] = e.to;
          ts.changedAt[e.ref] = e.t + e.d;
        } else {
          st.datepick = {ref: e.ref, month: e.month, first: e.first ?? 0, days: e.days ?? 30, hover: f >= e.t + (e.hoverAt ?? Math.round(e.d * 0.5)) ? e.pick : null, on: e.on ?? null, p: prog(f, e.t, 6)};
        }
        break;
      case 'sheet.fxmark':
        if (f < e.t + e.d) st.fxmarks = e.marks ?? [];
        break;
      case 'sheet.tip':
        // keterangan saat kursor di atas sel (mis. pesan error #N/A)
        if (f < e.t + e.d) st.tip = {ref: e.ref, title: e.title ?? 'Error', text: e.text, p: prog(f, e.t, 6) * (1 - prog(f, e.t + e.d - 6, 6))};
        break;
      // ---- episode Teks (L1-8) ----
      case 'sheet.spaces':
        // titik koral di posisi spasi sel `refs` (muncul bergiliran: atAt[ref] = frame absolut, bawaan e.t)
        if (f < e.t + e.d) for (const r of e.refs as string[]) st.spaces[r] = e.at?.[r] ?? e.t;
        break;
      case 'sheet.linkpop':
        // pratinjau tautan Sheets di bawah sel: muncul, URL disorot kursor (hoverAt), hilang di akhir kejadian
        if (f < e.t + e.d) st.linkpop = {ref: e.ref, url: e.url, p: prog(f, e.t, 6) * (1 - prog(f, e.t + e.d - 4, 4)), hover: f >= e.t + (e.hoverAt ?? Math.round(e.d * 0.6))};
        break;
      // ---- episode Query ----
      case 'sheet.roll': {
        // angka di sel `from` bergulir dari nilai lama ke nilai sekarang selama e.d
        const tt = e.tab && tabs[e.tab] ? tabs[e.tab] : ts;
        tt.rolls.push({t: e.t, d: e.d, from: e.from ?? {}});
        break;
      }
      case 'sheet.rowswap': {
        const tt = e.tab && tabs[e.tab] ? tabs[e.tab] : ts;
        tt.swaps.push({t: e.t, d: e.d, range: e.range, perm: e.perm ?? []});
        break;
      }
      case 'sheet.mark': {
        // sorotan kotak SVG di atas rentang sel selama e.d (lihat Sheets.tsx MarkLayer)
        const tt = e.tab && tabs[e.tab] ? tabs[e.tab] : ts;
        tt.marks.push({t: e.t, d: e.d, range: e.range, color: e.color ?? '#1e9e6a', fill: e.fill, chip: e.chip, chipAt: e.chipAt, from: e.from, move: e.move, w: e.w});
        break;
      }
      case 'sheet.colfilter':
        // popover filter kolom di bawah sel kepala `ref`: semua tercentang -> Clear (clearAt) -> centang `pick` (pickAt) -> OK (okAt)
        if (f < e.t + e.d) {
          const values: string[] = e.values ?? [];
          const clearAt = e.clearAt ?? Math.round(e.d * 0.3);
          const pickAt = e.pickAt ?? Math.round(e.d * 0.6);
          const okAt = e.okAt ?? Math.round(e.d * 0.85);
          const on = f >= e.t + pickAt ? [e.pick] : f >= e.t + clearAt ? [] : values;
          st.colFilter = {ref: e.ref, values, on, hover: f >= e.t + clearAt && f < e.t + okAt ? e.pick : null, ok: f >= e.t + okAt, p: prog(f, e.t, 5)};
        }
        break;
      case 'sheet.condfilter':
        // menu Filter by condition di bawah sel kepala `ref`: daftar kondisi terbuka (dropAt) -> pilih `cond` (pickAt) -> ketik `text` (typeAt, typeD) -> OK (okAt)
        if (f < e.t + e.d) {
          const dropAt = e.dropAt ?? Math.round(e.d * 0.15);
          const pickAt = e.pickAt ?? Math.round(e.d * 0.35);
          const typeAt = e.typeAt ?? Math.round(e.d * 0.45);
          const typeD = e.typeD ?? Math.round(e.d * 0.25);
          const okAt = e.okAt ?? Math.round(e.d * 0.85);
          const text: string = e.text ?? '';
          const n = f < e.t + typeAt ? 0 : Math.min(text.length, Math.ceil(((f - e.t - typeAt) / Math.max(1, typeD)) * text.length));
          const drop = f >= e.t + dropAt && f < e.t + pickAt;
          st.condFilter = {
            ref: e.ref,
            drop,
            hover: drop && f >= e.t + dropAt + 6 ? (e.cond ?? 'Text contains') : null,
            cond: f >= e.t + pickAt ? (e.cond ?? 'Text contains') : 'None',
            text: text.slice(0, n),
            ok: f >= e.t + okAt,
            p: prog(f, e.t, 5),
          };
        }
        break;
      // ---- conditional formatting (episode Warna) ----
      case 'sheet.cfpanel':
        // panel Conditional format rules terbuka selama e.d, menyunting aturan `id` (dibuat bila belum ada)
        cfDraft(ts, e.id);
        // noIn/noOut: panel tetap terbuka saat berganti aturan (Add another rule), tanpa animasi masuk/keluar
        if (f < e.t + e.d) st.cfp = {id: e.id, p: (e.noIn ? 1 : prog(f, e.t, 10)) * (e.noOut ? 1 : 1 - prog(f, e.t + e.d - 8, 8)), typing: null, drop: null, palette: null, press: null};
        break;
      case 'sheet.cf': {
        // ketik isi kotak `field` (range | value) aturan `id`: dari `from` (bawaan: isi lama) ke `text`; berlaku di akhir
        const d = cfDraft(ts, e.id);
        const field: 'range' | 'value' = e.field;
        const end = e.t + e.d;
        if (f >= end) {
          d[field] = e.text;
          cfCommit(ts, end);
        } else if (st.cfp && st.cfp.id === e.id) {
          const old: string = e.from ?? d[field];
          const text: string = e.text;
          let a = 0;
          while (a < old.length && a < text.length && old[a] === text[a]) a++;
          let b = 0;
          while (b < old.length - a && b < text.length - a && old[old.length - 1 - b] === text[text.length - 1 - b]) b++;
          // bagian lama yang diganti langsung terhapus (blok + ketik), sisipan diketik huruf demi huruf
          const ins = text.slice(a, text.length - b);
          const n = typedCount(ins.length, prog(f, e.t, e.typeD ?? e.d));
          st.cfp.typing = {field, text: text.slice(0, a) + ins.slice(0, n) + text.slice(text.length - b), caretAt: a + n, caret: Math.floor(f / 15) % 2 === 0 || n < ins.length};
        }
        break;
      }
      case 'sheet.cfdrop': {
        // daftar kondisi terbuka di bawah dropdown, kursor menyorot `pick`, terpilih di akhir kejadian
        const d = cfDraft(ts, e.id);
        if (f >= e.t + e.d) {
          d.cond = e.pick;
          if (e.value !== undefined) d.value = e.value;
          cfCommit(ts, e.t + e.d);
        } else if (st.cfp) st.cfp.drop = {hover: f >= e.t + (e.hoverAt ?? Math.round(e.d * 0.55)) ? e.pick : null, p: prog(f, e.t, 6)};
        break;
      }
      case 'sheet.cfpalette': {
        // palet warna isi di bawah ember, kursor menyorot `pick`, terpilih di akhir kejadian
        const d = cfDraft(ts, e.id);
        if (f >= e.t + e.d) {
          d.bg = e.pick;
          cfCommit(ts, e.t + e.d);
        } else if (st.cfp) st.cfp.palette = {hover: f >= e.t + (e.hoverAt ?? Math.round(e.d * 0.55)) ? e.pick : null, p: prog(f, e.t, 6)};
        break;
      }
      case 'sheet.cfscale': {
        // klik tab Color scale: aturan `id` jadi gradasi putih -> `bg` (min -> maks) di akhir kejadian (episode Laporan)
        const d = cfDraft(ts, e.id);
        if (f >= e.t + e.d) {
          d.cond = 'Color scale';
          d.value = '';
          d.bg = e.bg;
          cfCommit(ts, e.t + e.d);
        } else if (st.cfp) st.cfp.scaleTab = true;
        break;
      }
      case 'sheet.cfpress':
        // tombol panel ditekan (done | add | cancel): sorot sebentar
        if (st.cfp && f < e.t + e.d) st.cfp.press = e.btn;
        break;
      case 'sheet.cfhold': {
        const tt = e.tab && tabs[e.tab] ? tabs[e.tab] : ts;
        tt.cfHolds.push({t: e.t, range: e.range, color: e.color, until: e.until, d: e.fade ?? 12});
        break;
      }
      // ---- pivot table (episode Pivot) ----
      case 'sheet.pvpanel':
        // panel Pivot table editor terbuka selama e.d
        if (f < e.t + e.d) st.pv = {p: prog(f, e.t, 10) * (1 - prog(f, e.t + e.d - 8, 8)), range: e.range ?? ''};
        break;
      case 'sheet.pvadd': {
        // tombol Add di bagian `sec`: popup daftar field, kursor menyorot `field`, kartu muncul di akhir kejadian
        if (f >= e.t + e.d) st.pvFields[e.sec as PvSec].push({field: e.field, sub: e.sub ?? '', t: e.t + e.d});
        else st.pvPick = {sec: e.sec, options: e.options ?? [], hover: f >= e.t + (e.hoverAt ?? Math.round(e.d * 0.5)) ? e.field : null, p: prog(f, e.t, 6)};
        break;
      }
      case 'sheet.pvcard': {
        // popup pilihan di bawah kartu field (mis. Summarize by: SUM -> COUNTA, Show as -> % of row total): kursor menyorot
        // `pick`, lalu teks kecil kartu berganti `sub` di akhir kejadian (episode Laporan)
        const list = st.pvFields[e.sec as PvSec];
        const i = list.findIndex((c) => c.field === e.field);
        if (f >= e.t + e.d) {
          if (i >= 0) list[i] = {...list[i], sub: e.sub};
        } else st.pvPick = {sec: e.sec, options: e.options ?? [], hover: f >= e.t + (e.hoverAt ?? Math.round(e.d * 0.5)) ? e.pick : null, p: prog(f, e.t, 6), card: e.field};
        break;
      }
      case 'sheet.pvswap': {
        // tukar isi dua bagian (Rows <-> Columns) di akhir kejadian; kartu muncul ulang di tempat barunya
        const end = e.t + e.d;
        if (f >= end) {
          const a = e.a as PvSec;
          const b = e.b as PvSec;
          const A = st.pvFields[a].map((c) => ({...c, t: end}));
          st.pvFields[a] = st.pvFields[b].map((c) => ({...c, t: end}));
          st.pvFields[b] = A;
        }
        break;
      }
      case 'sheet.pvsub': {
        // ganti teks kecil kartu field (mis. filter: "Showing 1 item")
        const list = st.pvFields[e.sec as PvSec];
        const i = list.findIndex((c) => c.field === e.field);
        if (i >= 0) list[i] = {...list[i], sub: e.sub};
        break;
      }
      case 'sheet.pvfilter':
        // popover Filter by values: nilai `off` dilepas centangnya pada uncheckAt, lalu OK
        if (f < e.t + e.d) {
          const unAt = e.uncheckAt ?? Math.round(e.d * 0.45);
          const okAt = e.okAt ?? Math.round(e.d * 0.8);
          st.pvFilter = {
            sec: e.sec ?? 'Filters',
            field: e.field,
            values: e.values ?? [],
            off: f >= e.t + unAt ? e.off ?? [] : [],
            hover: f >= e.t + unAt - 8 && f < e.t + okAt ? e.off?.[0] ?? null : null,
            ok: f >= e.t + okAt,
            p: prog(f, e.t, 6),
          };
        }
        break;
      // ---- episode ManualVsRumus (Long 3): kerja tim ----
      case 'sheet.share':
        if (f < e.t + e.d) {
          const s = stepsAt<{general: string; role: string; people: {name: string; email: string; role: string}[]; menu: 'role' | 'general' | null; hover: string | null; press: string | null; copied: boolean}>(e.steps, f - e.t);
          st.share = {p: prog(f, e.t, 8) * (1 - prog(f, e.t + e.d - 6, 6)), general: s.general ?? e.general ?? 'Restricted', role: s.role ?? e.role ?? 'Viewer', people: s.people ?? e.people ?? [], menu: s.menu ?? null, hover: s.hover ?? null, press: s.press ?? null, copied: s.copied ?? false};
        }
        break;
      case 'sheet.versions':
        if (f < e.t + e.d) {
          const s = stepsAt<{pick: number; hover: string | null; hl: {ref: string; color: string}[]}>(e.steps, f - e.t);
          st.versions = {p: prog(f, e.t, 10) * (1 - prog(f, e.t + e.d - 8, 8)), items: e.items ?? [], pick: s.pick ?? 0, hover: s.hover ?? null, hl: s.hl ?? e.hl ?? []};
        }
        break;
      case 'sheet.protect':
        if (f < e.t + e.d) {
          const s = stepsAt<{permAt: number; pick: 'warn' | 'restrict' | null; hover: string | null; permOut: number}>(e.steps, f - e.t);
          const permP = s.permAt !== undefined ? prog(f, e.t + s.permAt, 8) * (s.permOut !== undefined ? 1 - prog(f, e.t + s.permOut, 6) : 1) : 0;
          st.protect = {
            p: prog(f, e.t, 10) * (1 - prog(f, e.t + e.d - 8, 8)),
            range: e.range ?? '',
            desc: e.desc ?? '',
            hover: permP > 0 ? null : s.hover ?? null,
            perm: permP > 0 ? {p: permP, pick: s.pick ?? null, hover: s.hover ?? null} : null,
          };
        }
        break;
      case 'sheet.edithist':
        if (f < e.t + e.d) st.edithist = {ref: e.ref, who: e.who, when: e.when, prev: e.prev, now: e.now, color: e.color ?? '#e37400', p: prog(f, e.t, 7) * (1 - prog(f, e.t + e.d - 5, 5))};
        break;
      case 'sheet.filterview': {
        // saringan baris: ikon saringan muncul di kepala `range`; rows = baris yang tetap tampil (null = lepas saringan)
        const tt = e.tab && tabs[e.tab] ? tabs[e.tab] : ts;
        tt.filter = e.off ? null : {range: e.range, col: e.rows ? e.col ?? null : null, rows: e.rows ?? null, t: e.t};
        break;
      }
      case 'sheet.comment':
        // utas komentar: msgs = [{text, at}] (at = frame relatif awal kejadian); resolveAt = frame relatif saat Resolve
        if (f < e.t + e.d) {
          const msgs = (e.msgs as {text: string; at?: number}[]).filter((m) => f >= e.t + (m.at ?? 0)).map((m) => m.text);
          const resolved = e.resolveAt !== undefined ? prog(f, e.t + e.resolveAt, 8) : 0;
          st.comments.push({ref: e.ref, who: e.who ?? 'Komentar', msgs, side: e.side ?? 'right', p: prog(f, e.t, 7) * (1 - prog(f, e.t + e.d - 7, 7)), resolved, color: e.color ?? '#f9ab00'});
        }
        break;
      case 'sheet.collab':
        if (f < e.t + e.d) st.collabs.push({ref: e.ref, name: e.name, color: e.color ?? '#e37400', p: prog(f, e.t, 6) * (1 - prog(f, e.t + e.d - 6, 6))});
        break;
      case 'sheet.pvdialog':
        if (f < e.t + e.d) st.pvDialog = {range: e.range ?? '', p: prog(f, e.t, 8), hover: f >= e.t + (e.hoverAt ?? Math.round(e.d * 0.7))};
        break;
      case 'sheet.ctx':
        // menu klik kanan di sel `ref`: sorot `item`, buka submenu, sorot `sub`
        if (f < e.t + e.d) {
          const hoverAt = e.hoverAt ?? Math.round(e.d * 0.3);
          const subAt = e.subAt ?? hoverAt + 8;
          const subHoverAt = e.subHoverAt ?? subAt + 10;
          st.ctx = {
            ref: e.ref,
            hover: e.item && f >= e.t + hoverAt ? e.item : null,
            sub: e.sub && f >= e.t + subAt ? e.item : null,
            subHover: e.sub && f >= e.t + subHoverAt ? e.sub : null,
            p: prog(f, e.t, 5),
            items: e.items,
          };
        }
        break;
    }
  }
  st.tab = tab;
  st.ts = tabs[tab];
  st.cells = st.ts.cells;
  st.styles = st.ts.styles;
  st.sel = st.ts.sel;
  st.scroll = st.ts.scroll;
  for (const n of names) st.sheets[n] = tabs[n].cells;
  return st;
};

/** Gaya efektif sebuah sel (gabungan semua aturan yang mencakupnya, yang terakhir menang). */
export const styleFor = (st: {styles: {range: string; style: CellStyle}[]}, ref: string): CellStyle => {
  const p = parseRef(ref);
  if (!p) return {};
  let out: CellStyle = {};
  for (const s of st.styles) {
    const rg = parseRange(s.range);
    if (rg && p.c >= rg.c0 && p.c <= rg.c1 && p.r >= rg.r0 && p.r <= rg.r1) out = {...out, ...s.style};
  }
  return out;
};

/** Progres tampil (0..1) sebuah objek mengambang pada frame f. */
export const objProgress = (ts: TabState, o: SheetObj, f: number): number => {
  const rec = ts.objs[o.id];
  if (!rec) return o.hidden ? 0 : 1;
  const p = prog(f, rec.t, Math.max(1, rec.d));
  return rec.on ? p : 1 - p;
};

export const declutterProgress = (ts: TabState, f: number): number => (ts.declutter ? prog(f, ts.declutter.t, Math.max(1, ts.declutter.d)) : 0);
