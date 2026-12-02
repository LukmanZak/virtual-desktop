import type {CSSProperties, ReactNode} from 'react';
import {staticFile} from 'remotion';
import {F, useRt} from '../../core/context';
import {backOut, clamp, inOut, prog} from '../../core/ease';
import type {AppDef} from '../../core/types';
import {idxToCol, parseRange, parseRef, refStr} from '../../engine/a1';
import {Calc, display, formatNumber, isErr, parseDmy} from '../../engine/formula';
import {shiftFormula} from '../../engine/fill';
import {
  DD_ITEM_H,
  colW,
  colX,
  cellPopupRect,
  cellRectL,
  commentRect,
  datePickDayRect,
  datePickRect,
  DP,
  dialogOkRect,
  dialogRect,
  dropdownItems,
  dropdownRect,
  layoutFor,
  linkPopRect,
  menuItems,
  objectRectL,
  panelRect,
  subPanelRect,
  sumBarRect,
  tabNames,
  tabCfg,
  tabRect,
  type CellStyle,
  type SheetCfg,
} from './layout';
import {ColumnChart, Clutter, INK, LineChart, Scorecard} from './Objects';
import {cfColor, mixHex} from './cf';
import {TeamLayer} from './TeamUI';
import {CfLayer} from './CfUI';
import {PivotLayer} from './PivotUI';
import {declutterProgress, invalidFor, objProgress, sheetState, styleFor, type SheetState, type ValidationRule} from './state';

/** Aturan validasi terakhir yang mencakup sel (c, r). */
const ruleFor = (rules: ValidationRule[], c: number, r: number): ValidationRule | undefined => {
  let out: ValidationRule | undefined;
  for (const x of rules) {
    const rg = parseRange(x.range);
    if (rg && c >= rg.c0 && c <= rg.c1 && r >= rg.r0 && r <= rg.r1) out = x;
  }
  return out;
};

const THEME = {
  google: {accent: '#1a73e8', selFill: 'rgba(26,115,232,0.13)', hdrBg: '#f8f9fa', hdrSel: '#d3e3fd', hdrTxt: '#5f6368', hdrSelTxt: '#0b57d0', grid: '#e2e3e3', font: F.roboto, txt: '#202124'},
  excel: {accent: '#107c41', selFill: 'rgba(16,124,65,0.12)', hdrBg: '#f3f3f3', hdrSel: '#cfe5d8', hdrTxt: '#505050', hdrSelTxt: '#0b5a2e', grid: '#d4d4d4', font: F.ui, txt: '#1f1f1f'},
} as const;

const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({position: 'absolute', left: x, top: y, width: w, height: h, ...extra});

const Glyph = ({children, w = 30, bold, style}: {children: ReactNode; w?: number; bold?: boolean; style?: CSSProperties}) => (
  <div style={{width: w, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: bold ? 700 : 400, color: '#444746', ...style}}>{children}</div>
);

/** Teks bilah rumus dengan sorotan pastel pada bagian-bagian tertentu (sheet.fxmark). */
const markText = (text: string, marks: {s: string; bg: string}[]): ReactNode => {
  if (!marks.length) return text;
  const spans: {a: number; b: number; bg: string}[] = [];
  let from = 0;
  for (const m of marks) {
    const i = text.indexOf(m.s, from);
    if (i < 0) continue;
    spans.push({a: i, b: i + m.s.length, bg: m.bg});
    from = i + m.s.length;
  }
  const out: ReactNode[] = [];
  let pos = 0;
  spans.forEach((sp, k) => {
    if (sp.a > pos) out.push(text.slice(pos, sp.a));
    out.push(<span key={k} style={{background: sp.bg, borderRadius: 4, padding: '2px 1px'}}>{text.slice(sp.a, sp.b)}</span>);
    pos = sp.b;
  });
  if (pos < text.length) out.push(text.slice(pos));
  return out;
};

const GoogleChrome = ({cfg, w, st, selText, formulaText}: {cfg: SheetCfg; w: number; st: SheetState; selText: string; formulaText: string}) => {
  const lay = layoutFor('google');
  const mi = menuItems(cfg, st.customMenu);
  return (
    <>
      {/* judul dokumen */}
      <img src={staticFile('logos/sheets.svg')} style={abs(18, 13, 25, 34)} />
      <div style={{...abs(58, 10, 520, 26), fontFamily: F.roboto, fontSize: 18, color: '#1f1f1f', lineHeight: '26px'}}>{cfg.title}</div>
      <div style={{...abs(58, 36, 400, 18), fontFamily: F.roboto, fontSize: 12, color: '#5f6368', display: 'flex', gap: 14}}>
        <span>★</span>
        <span>Saved to Drive</span>
      </div>
      <div style={{...abs(w - 214, 12, 112, 36), borderRadius: 18, background: '#c2e7ff', color: '#001d35', fontFamily: F.roboto, fontWeight: 500, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Share</div>
      <div style={{...abs(w - 84, 12, 36, 36), borderRadius: 18, background: '#7e57c2', color: '#fff', fontFamily: F.roboto, fontWeight: 500, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>G</div>
      {/* menu */}
      {mi.map((m) => {
        const open = st.menu?.name === m.label;
        const isCustom = cfg.customMenu?.label === m.label;
        return (
          <div
            key={m.label}
            style={{...abs(m.x, lay.menuY + 2, m.w, lay.menuH - 4), borderRadius: 6, background: open ? '#e1e5ea' : 'transparent', fontFamily: F.roboto, fontSize: 13.5, color: '#1f1f1f', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: isCustom ? 500 : 400}}
          >
            {m.label}
          </div>
        );
      })}
      {/* toolbar */}
      <div style={{...abs(12, lay.toolbarY + 4, w - 24, 36), borderRadius: 18, background: '#edf2fa', display: 'flex', alignItems: 'center', padding: '0 10px', gap: 2, overflow: 'hidden'}}>
        <Glyph>⌕</Glyph>
        <Glyph>↶</Glyph>
        <Glyph>↷</Glyph>
        <Glyph>⎙</Glyph>
        <div style={{width: 1, height: 20, background: '#c4c7c5', margin: '0 6px'}} />
        <Glyph w={52} style={{fontSize: 13, fontFamily: F.roboto}}>100%</Glyph>
        <div style={{width: 1, height: 20, background: '#c4c7c5', margin: '0 6px'}} />
        <Glyph>$</Glyph>
        <Glyph>%</Glyph>
        <Glyph w={34} style={{fontSize: 12}}>.0</Glyph>
        <Glyph w={38} style={{fontSize: 12}}>.00</Glyph>
        <Glyph w={40} style={{fontSize: 12}}>123</Glyph>
        <div style={{width: 1, height: 20, background: '#c4c7c5', margin: '0 6px'}} />
        <Glyph w={86} style={{fontSize: 13, fontFamily: F.roboto}}>Default ▾</Glyph>
        <Glyph w={44} style={{fontSize: 13, fontFamily: F.roboto}}>10 ▾</Glyph>
        <div style={{width: 1, height: 20, background: '#c4c7c5', margin: '0 6px'}} />
        <Glyph bold>B</Glyph>
        <Glyph style={{fontStyle: 'italic'}}>I</Glyph>
        <Glyph style={{textDecoration: 'line-through'}}>S</Glyph>
        <Glyph style={{borderBottom: '3px solid #1a73e8', height: 22}}>A</Glyph>
      </div>
      {/* bilah rumus */}
      <div style={{...abs(10, lay.formulaY + 4, 96, lay.formulaH - 8), border: '1px solid #dadce0', borderRadius: 4, background: '#fff', fontFamily: F.roboto, fontSize: 13.5, display: 'flex', alignItems: 'center', paddingLeft: 12, color: '#202124'}}>{selText}</div>
      <div style={{...abs(116, lay.formulaY + 4, 28, lay.formulaH - 8), fontFamily: F.roboto, fontStyle: 'italic', fontSize: 15, color: '#5f6368', display: 'flex', alignItems: 'center'}}>fx</div>
      <div style={{...abs(150, lay.formulaY + 4, w - 160, lay.formulaH - 8), border: '1px solid #dadce0', borderRadius: 4, background: '#fff', fontFamily: F.roboto, fontSize: 13.5, display: 'flex', alignItems: 'center', paddingLeft: 12, color: '#202124', whiteSpace: 'pre', overflow: 'hidden'}}>{markText(formulaText, st.fxmarks)}</div>
    </>
  );
};

const RIBBON_GROUPS = [
  {name: 'Clipboard', w: 112, icons: ['#2b7cd3', '#8a8a8a']},
  {name: 'Font', w: 232, icons: ['#444', '#444', '#444', '#f2c811', '#e81123']},
  {name: 'Alignment', w: 190, icons: ['#444', '#444', '#444', '#107c41']},
  {name: 'Number', w: 170, icons: ['#444', '#444', '#444']},
  {name: 'Styles', w: 150, icons: ['#107c41', '#2b7cd3']},
  {name: 'Cells', w: 120, icons: ['#444', '#444']},
  {name: 'Editing', w: 130, icons: ['#107c41', '#444']},
];

const ExcelChrome = ({cfg, w, selText, formulaText}: {cfg: SheetCfg; w: number; st: SheetState; selText: string; formulaText: string}) => {
  const lay = layoutFor('excel');
  const mi = menuItems(cfg, false);
  let gx = 14;
  return (
    <>
      <div style={abs(0, 0, w, lay.menuH, {background: '#f5f5f5', borderBottom: '1px solid #e1e1e1'})} />
      {mi.map((m, i) => (
        <div key={m.label} style={{...abs(m.x, 0, m.w, lay.menuH), fontFamily: F.ui, fontSize: 13.5, color: i === 0 ? '#107c41' : '#333', fontWeight: i === 0 ? 600 : 400, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: i === 0 ? '3px solid #107c41' : 'none'}}>
          {m.label}
        </div>
      ))}
      <div style={abs(0, lay.toolbarY, w, lay.toolbarH, {background: '#fafafa', borderBottom: '1px solid #d9d9d9'})} />
      {RIBBON_GROUPS.map((g) => {
        const x = gx;
        gx += g.w + 10;
        return (
          <div key={g.name} style={abs(x, lay.toolbarY + 8, g.w, lay.toolbarH - 14, {borderRight: '1px solid #e1e1e1'})}>
            <div style={{display: 'flex', gap: 10, padding: '6px 8px', flexWrap: 'wrap'}}>
              {g.icons.map((c, i) => (
                <div key={i} style={{width: 24, height: 24, borderRadius: 5, background: c, opacity: 0.85}} />
              ))}
            </div>
            <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, textAlign: 'center', fontFamily: F.ui, fontSize: 11, color: '#666'}}>{g.name}</div>
          </div>
        );
      })}
      <div style={abs(10, lay.formulaY + 4, 96, lay.formulaH - 8, {border: '1px solid #c8c8c8', background: '#fff', fontFamily: F.ui, fontSize: 13, display: 'flex', alignItems: 'center', paddingLeft: 10})}>{selText}</div>
      <div style={abs(116, lay.formulaY + 4, 28, lay.formulaH - 8, {fontFamily: F.ui, fontStyle: 'italic', fontSize: 15, color: '#666', display: 'flex', alignItems: 'center'})}>fx</div>
      <div style={abs(150, lay.formulaY + 4, w - 160, lay.formulaH - 8, {border: '1px solid #c8c8c8', background: '#fff', fontFamily: F.ui, fontSize: 13, display: 'flex', alignItems: 'center', paddingLeft: 10, whiteSpace: 'pre', overflow: 'hidden'})}>{formulaText}</div>
    </>
  );
};

const TABLE_HEAD = '#e4ddfb';
const TABLE_BAND = '#f6f3ff';

export const SheetsApp = ({app, w, h}: {app: AppDef; w: number; h: number}) => {
  const {rt, f} = useRt();
  const cfg = app.cfg as SheetCfg;
  const T = THEME[cfg.skin];
  const lay = layoutFor(cfg.skin);
  const opts = {decimalComma: rt.ep.locale === 'id', ...(cfg.dates ? {dates: true, today: parseDmy(cfg.dates.today) ?? undefined} : {})};
  const st = sheetState(cfg, rt.evs, app.id, f);
  const tc = tabCfg(cfg, st.tab);
  const tab = tc.tab;
  const ts = st.ts;
  const tables: Record<string, {sheet: string; range: string}> = {};
  for (const [n, t] of Object.entries(st.tabs)) if (t.table?.name) tables[t.table.name] = {sheet: n, range: t.table.range};
  const calc = new Calc(st.cells, {...opts, sheet: st.tab, tables}, st.sheets);

  const selRg = parseRange(`${st.sel.a}:${st.sel.b}`)!;
  const activeRef = st.editing ? st.editing.ref : st.sel.b;
  const selText = st.editing || (selRg.c0 === selRg.c1 && selRg.r0 === selRg.r1) ? activeRef : `${st.sel.a}:${st.sel.b}`;
  const caretAt = st.editing ? st.editing.caretAt ?? st.editing.text.length : 0;
  const formulaText = st.editing ? st.editing.text.slice(0, caretAt) + (st.editing.caret ? '|' : '') + st.editing.text.slice(caretAt) : st.cells[activeRef] ?? '';

  const bodyH = h - lay.tabsH - lay.bodyY;
  const visRows = Math.floor(bodyH / lay.rowH);
  const firstRow = Math.max(0, Math.floor(st.scroll / lay.rowH) - 1);
  const lastRow = visRows + Math.ceil(st.scroll / lay.rowH) + 2;
  const cols: number[] = [];
  for (let c = 0; colX(tc, c) < w; c++) cols.push(c);

  // saringan baris (sheet.filterview): baris sheet yang tetap tampil dipadatkan ke atas; baris lain disembunyikan
  const fl = ts.filter?.rows ? ts.filter : null;
  const vmap = fl ? new Map(fl.rows!.map((R, k) => [R - 1, k + 1])) : null;
  /** baris tampilan (indeks 0 = kepala) untuk baris sheet berindeks 0; -1 = tersembunyi */
  const vrow = (r: number) => (!vmap || r === 0 ? r : vmap.get(r) ?? -1);
  /** nomor baris sheet (label kepala baris) untuk baris tampilan r */
  const rowLabel = (r: number): string => (!fl || r === 0 ? String(r + 1) : r - 1 < fl.rows!.length ? String(fl.rows![r - 1]) : '');
  /** baris sheet berindeks 0 di balik baris tampilan r */
  const actualRow = (r: number) => (!fl || r === 0 ? r : r - 1 < fl.rows!.length ? fl.rows![r - 1] - 1 : -1);

  // sel yang dirender: isi sel + blok spill rumus array
  const refs: string[] = [];
  const spillRows = new Map<string, number>(); // ref spill -> indeks baris dalam blok
  const spillAnchor = new Map<string, string>();
  for (const ref of Object.keys(st.cells)) {
    refs.push(ref);
    if (st.cells[ref].startsWith('=')) {
      const sp = calc.spillAt(ref);
      if (sp && sp.anchor === ref) {
        const a = parseRef(ref)!;
        for (let r = 0; r < sp.rows; r++)
          for (let c = 0; c < sp.cols; c++) {
            if (r === 0 && c === 0) {
              spillRows.set(ref, 0);
              spillAnchor.set(ref, ref);
              continue;
            }
            const rr = refStr(a.c + c, a.r + r);
            refs.push(rr);
            spillRows.set(rr, r);
            spillAnchor.set(rr, ref);
          }
      }
    }
  }
  const tbl = ts.table ? parseRange(ts.table.range) : null;
  const tblP = ts.table ? prog(f, ts.table.t, 14) : 0;

  // conditional formatting: warna aturan terbaru; sesaat setelah aturan berubah warna sel beralih dari cuplikan
  // sebelumnya (bergiliran per baris); cfhold menahan warna lama sampai `until` (nilai berubah di tab lain)
  const evalAt = (raw: string) => calc.evalLoose(raw);
  const cfNow = ts.cfHist[ts.cfHist.length - 1];
  const cfPrev = ts.cfHist.length > 1 ? ts.cfHist[ts.cfHist.length - 2] : null;
  const cfBgAt = (c: number, r: number, v: unknown): string | undefined => {
    if (!cfNow) return undefined;
    const now = cfColor(cfNow.rules, c, r, v as never, evalAt);
    let col = now;
    const p = prog(f, cfNow.t + Math.min(Math.max(0, r - 1), 40) * 0.8, 8);
    if (p < 1) {
      const before = cfPrev ? cfColor(cfPrev.rules, c, r, v as never, evalAt) : undefined;
      if (before !== now) col = mixHex(before ?? '#ffffff', now ?? '#ffffff', p);
    }
    for (const hd of ts.cfHolds) {
      if (f < hd.t || f >= hd.until + hd.d) continue;
      const rg = parseRange(hd.range);
      if (!rg || c < rg.c0 || c > rg.c1 || r < rg.r0 || r > rg.r1) continue;
      col = f < hd.until ? hd.color : mixHex(hd.color, now ?? '#ffffff', prog(f, hd.until, hd.d));
    }
    return col;
  };

  const raw0 = (ref: string): string | undefined => st.cells[ref];
  /** spasi ditandai titik koral (lebar spasi tetap), p = 0..1 muncul */
  const spaceDots = (txt: string, p: number): ReactNode =>
    txt.split('').map((ch, i) =>
      ch === ' ' ? (
        <span key={i} style={{position: 'relative', whiteSpace: 'pre'}}>
          {' '}
          <span style={{position: 'absolute', left: '50%', top: '50%', width: 6, height: 6, marginLeft: -3, marginTop: -2, borderRadius: 3, background: '#f0785a', transform: `scale(${p})`}} />
        </span>
      ) : (
        ch
      ),
    );
  const cellNodes: ReactNode[] = [];
  const bgNodes: ReactNode[] = [];
  for (const ref of refs) {
    const p = parseRef(ref);
    if (!p) continue;
    const dr = vrow(p.r);
    if (dr < 0 || dr > lastRow || dr < firstRow || colX(tc, p.c) >= w) continue;
    const dy = (dr - p.r) * lay.rowH;
    if (st.editing && st.editing.ref === refStr(p.c, dr)) continue;
    const v = calc.value(ref);
    let sty = styleFor(st, ref);
    if (tbl && p.c >= tbl.c0 && p.c <= tbl.c1 && p.r >= tbl.r0 && p.r <= tbl.r1) {
      const base: CellStyle = p.r === tbl.r0 ? {bg: TABLE_HEAD, bold: true} : (p.r - tbl.r0) % 2 === 0 ? {bg: TABLE_BAND} : {};
      // kepala tabel selalu bergaya tabel; di baris isi, warna dari sheet.format menang atas pita tabel
      // (bg '' = hapus warna, kembali ke pita)
      sty = p.r === tbl.r0 ? {...sty, ...base} : {...base, ...sty, bg: sty.bg || base.bg};
    }
    // conditional formatting menang atas format biasa (seperti Sheets)
    const cfBg = cfBgAt(p.c, p.r, v);
    if (cfBg) sty = {...sty, bg: cfBg};
    // angka bergulir (sheet.roll): tampil bergerak dari nilai lama ke nilai sekarang
    let shown = v;
    if (typeof v === 'number')
      for (const rl of ts.rolls)
        if (rl.from[ref] !== undefined && f < rl.t + rl.d) {
          const x = f < rl.t ? rl.from[ref] : rl.from[ref] + (v - rl.from[ref]) * inOut(prog(f, rl.t, rl.d));
          // bilangan bulat tetap bulat saat bergulir; pecahan (persen) bergulir halus
          shown = Number.isInteger(v) && Number.isInteger(rl.from[ref]) ? Math.round(x) : x;
        }
    const txt = typeof shown === 'number' && sty.fmt ? formatNumber(shown, sty.fmt, opts) : display(shown, opts);
    // baris bertukar tempat (sheet.rowswap): sel bergeser dari baris asalnya
    let swapDy = 0;
    for (const sw of ts.swaps) {
      if (f >= sw.t + sw.d) continue;
      const rg = parseRange(sw.range);
      if (!rg || p.c < rg.c0 || p.c > rg.c1 || p.r < rg.r0 || p.r > rg.r1) continue;
      const i = p.r - rg.r0;
      const from = sw.perm[i] ?? i;
      swapDy = (from - i) * lay.rowH * (1 - inOut(prog(f, sw.t, sw.d)));
    }
    const isNum = typeof v === 'number';
    // sel HYPERLINK: teks biru bergaris bawah (episode Teks)
    const isLink = !!raw0(ref)?.toUpperCase().startsWith('=HYPERLINK(');
    if (isLink) sty = {...sty, color: '#1155cc'};
    const align = sty.align ?? (isNum ? 'right' : typeof v === 'boolean' ? 'center' : 'left');
    const anchor = spillAnchor.get(ref);
    const born = anchor && ts.commitAt[anchor] !== undefined ? prog(f, ts.commitAt[anchor] + (spillRows.get(ref) ?? 0) * 5, 10) : 1;
    // validasi data: aturan terakhir yang mencakup sel ini; muncul bergiliran per baris dari atas rentang
    const rule = ruleFor(ts.rules, p.c, p.r);
    const raw = st.cells[ref];
    const ruleP = rule ? prog(f, rule.t + Math.max(0, p.r - parseRange(rule.range)!.r0) * 0.9, 8) : 0;
    // aturan rumus (custom): sah bila rumus yang digeser ke sel ini bernilai TRUE; sel kosong selalu sah
    const bad =
      !!rule &&
      (rule.kind === 'custom'
        ? !!rule.formula && raw !== undefined && raw !== '' && calc.evalLoose(shiftFormula(rule.formula, p.r - parseRange(rule.range)!.r0, p.c - parseRange(rule.range)!.c0)) !== true
        : invalidFor(rule, raw));
    const listChip = rule?.kind === 'list' && !bad ? rule.colors?.[raw] ?? '#e8eaed' : undefined;
    const chipCol = sty.chip ?? (listChip && ruleP > 0 ? listChip : undefined);
    const flashP = ts.changedAt[ref] !== undefined && f >= ts.changedAt[ref] ? 1 - prog(f, ts.changedAt[ref], 22) : 0;
    if (rule?.kind === 'checkbox' && !bad && ruleP > 0) {
      const r0 = cellRectL(tc, ref);
      const r = {...r0, y: r0.y + dy};
      const on = v === true;
      const s = 0.6 + 0.4 * backOut(clamp(ruleP));
      cellNodes.push(
        <div key={ref} style={{...abs(r.x, r.y, r.w, r.h), background: sty.bg ?? 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 16, height: 16, borderRadius: 3, boxSizing: 'border-box', border: on ? 'none' : '2px solid #5f6368', background: on ? T.accent : '#fff', color: '#fff', fontSize: 13, fontWeight: 900, lineHeight: '16px', textAlign: 'center', opacity: ruleP, transform: `scale(${s})`}}>
            {on ? '✓' : ''}
          </div>
        </div>,
      );
      continue;
    }
    if (isErr(v) && raw?.startsWith('=')) {
      // seperti Sheets: sel rumus yang error diberi segitiga merah di pojok kanan atas
      const r0 = cellRectL(tc, ref);
      const r = {...r0, y: r0.y + dy};
      bgNodes.push(<div key={`err-${ref}`} style={{...abs(r.x + r.w - 10, r.y, 9, 9), borderTop: '9px solid #d93025', borderLeft: '9px solid transparent', boxSizing: 'border-box', zIndex: 3}} />);
    }
    if (bad && ruleP > 0) {
      const r0 = cellRectL(tc, ref);
      const r = {...r0, y: r0.y + dy};
      bgNodes.push(<div key={`inv-${ref}`} style={{...abs(r.x + r.w - 10, r.y, 9, 9), borderTop: '9px solid #d93025', borderLeft: '9px solid transparent', boxSizing: 'border-box', opacity: ruleP, zIndex: 3}} />);
    }
    const flashImg = flashP > 0 ? `linear-gradient(rgba(120,215,170,${(0.6 * flashP).toFixed(3)}), rgba(120,215,170,${(0.6 * flashP).toFixed(3)}))` : undefined;
    const chipP = listChip ? clamp(ruleP) : 1;
    // sel gabung: lebar = gabungan beberapa kolom
    const cellW = sty.merge && sty.merge > 1 ? colX(tc, p.c + sty.merge) - colX(tc, p.c) : colW(tc, p.c);
    cellNodes.push(
      <div
        key={ref}
        style={{
          ...abs(colX(tc, p.c), lay.bodyY + dr * lay.rowH, cellW, lay.rowH),
          backgroundColor: chipCol ? 'transparent' : sty.bg ?? 'transparent',
          backgroundImage: flashImg,
          color: sty.color ?? T.txt,
          fontWeight: sty.bold ? 700 : 400,
          fontStyle: sty.italic ? 'italic' : 'normal',
          textAlign: align,
          fontFamily: sty.size && sty.size > 14 ? F.ui : T.font,
          fontSize: sty.size ?? 13,
          lineHeight: `${lay.rowH}px`,
          padding: '0 6px',
          boxSizing: 'border-box',
          // seperti Sheets: teks hanya meluber ke sel kanan yang kosong; bila sel kanan terisi, teks dipotong
          overflow: typeof shown === 'string' && align === 'left' && (st.cells[refStr(p.c + 1, p.r)] ?? '') !== '' ? 'hidden' : 'visible',
          // teks berspasi ganda/di ujung (hasil copy-paste) tampil apa adanya
          whiteSpace: typeof shown === 'string' && /^ | $| {2}/.test(shown) ? 'pre' : 'nowrap',
          textDecoration: isLink ? 'underline' : undefined,
          opacity: born,
          transform: born < 1 || swapDy ? `translateY(${(1 - born) * 6 + swapDy}px)` : undefined,
          zIndex: swapDy ? 2 : undefined,
        }}
      >
        {chipCol ? (
          <>
            {chipP < 1 && <span style={{opacity: 1 - chipP}}>{txt}</span>}
            <div style={{...abs(2, 2, colW(tc, p.c) - 4, lay.rowH - 4), background: chipCol, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 10px', fontFamily: F.ui, fontSize: 13, fontWeight: 650, color: INK, opacity: chipP, transform: chipP < 1 ? `scale(${0.85 + 0.15 * chipP})` : undefined}}>
              <span>{txt}</span>
              <span style={{fontSize: 10, opacity: 0.7}}>▾</span>
            </div>
          </>
        ) : st.spaces[ref] !== undefined && typeof shown === 'string' && f >= st.spaces[ref] ? (
          spaceDots(txt, clamp(prog(f, st.spaces[ref], 8)))
        ) : (
          txt
        )}
      </div>,
    );
  }
  // sel kosong yang punya latar (mis. header). Warna = gaya efektif sel (gaya terakhir menang), jadi `bg: ''` yang
  // menyusul benar-benar menghapus latar lama (episode Laporan: Grand Total pivot berpindah baris)
  const bgDone = new Set<string>();
  for (const s of st.styles) {
    const rg = parseRange(s.range);
    if (!rg || !s.style.bg) continue;
    const cellsInRange = (rg.r1 - rg.r0 + 1) * (rg.c1 - rg.c0 + 1);
    if (cellsInRange > 400) continue;
    for (let r = rg.r0; r <= rg.r1; r++)
      for (let c = rg.c0; c <= rg.c1; c++) {
        const ref = refStr(c, r);
        if (bgDone.has(ref) || st.cells[ref] !== undefined || spillRows.has(ref) || r > lastRow || r < firstRow || colX(tc, c) >= w) continue;
        bgDone.add(ref);
        const bg = styleFor(st, ref).bg;
        if (bg) bgNodes.push(<div key={`bg-${ref}`} style={abs(colX(tc, c), lay.bodyY + r * lay.rowH, colW(tc, c), lay.rowH, {background: bg})} />);
      }
  }

  const selRect = cellRectL(tc, `${st.sel.a}:${st.sel.b}`);
  const activeRect = cellRectL(tc, st.sel.a);
  const single = selRg.c0 === selRg.c1 && selRg.r0 === selRg.r1;

  // sel yang sedang diedit melebar mengikuti teks
  let editNode: ReactNode = null;
  if (st.editing) {
    const r = cellRectL(tc, st.editing.ref);
    const width = Math.max(r.w, st.editing.text.length * 7.6 + 22);
    // sel di tepi kanan: kotak ketik melebar ke kiri supaya rumus panjang tetap terlihat penuh
    const left = Math.min(r.x, Math.max(lay.rowHdrW, w - 8 - width));
    editNode = (
      <div style={{...abs(left, r.y, width, r.h), background: '#fff', border: `2px solid ${T.accent}`, boxSizing: 'border-box', fontFamily: T.font, fontSize: 13, lineHeight: `${r.h - 4}px`, padding: '0 4px', whiteSpace: 'pre', color: T.txt, zIndex: 6, boxShadow: '0 2px 6px rgba(0,0,0,0.18)'}}>
        {st.editing.text.slice(0, caretAt)}
        <span style={{display: 'inline-block', width: 1.5, height: 15, background: st.editing.caret ? '#000' : 'transparent', verticalAlign: 'middle', marginLeft: 1}} />
        {st.editing.text.slice(caretAt)}
      </div>
    );
  }

  const dd = st.menu ? dropdownItems(cfg, st.menu.name) : [];
  const ddRect = st.menu ? dropdownRect(cfg, st.menu.name, st.customMenu) : null;
  const subItems = st.menu?.sub ? dropdownItems(cfg, st.menu.name).find((x) => x.label === st.menu?.sub)?.children ?? [] : [];
  const subRect = st.menu?.sub ? subPanelRect(cfg, st.menu.name, st.menu.sub, st.customMenu) : null;
  const flash = st.flashAt > -999 && f >= st.flashAt ? 1 - prog(f, st.flashAt, 14) : 0;
  const names = tabNames(cfg).filter((n) => st.visibleTabs.includes(n));
  const declutter = declutterProgress(ts, f);
  const extraTabs = declutter < 0.55 ? tab?.extraTabs ?? [] : [];
  const bodyW = w;

  return (
    <div style={{position: 'relative', width: w, height: h, background: '#fff', overflow: 'hidden', fontFamily: T.font}}>
      {cfg.skin === 'google' ? (
        <GoogleChrome cfg={cfg} w={w} st={st} selText={selText} formulaText={formulaText} />
      ) : (
        <ExcelChrome cfg={cfg} w={w} st={st} selText={selText} formulaText={formulaText} />
      )}

      {/* header kolom (tetap saat gulir) */}
      <div style={abs(0, lay.hdrY, w, lay.colHdrH, {background: T.hdrBg, borderTop: `1px solid ${T.grid}`, borderBottom: `1px solid ${T.grid}`, boxSizing: 'border-box', zIndex: 3})} />
      {cols.map((c) => {
        const inSel = c >= selRg.c0 && c <= selRg.c1;
        return (
          <div
            key={c}
            style={{...abs(colX(tc, c), lay.hdrY, colW(tc, c), lay.colHdrH), background: inSel ? T.hdrSel : 'transparent', color: inSel ? T.hdrSelTxt : T.hdrTxt, fontFamily: T.font, fontSize: 12, fontWeight: inSel ? 500 : 400, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: `1px solid ${T.grid}`, boxSizing: 'border-box', zIndex: 4}}
          >
            {idxToCol(c)}
          </div>
        );
      })}
      <div style={abs(0, lay.hdrY, lay.rowHdrW, lay.colHdrH, {background: T.hdrBg, zIndex: 4, borderRight: `1px solid ${T.grid}`, borderBottom: `1px solid ${T.grid}`, boxSizing: 'border-box'})} />

      {/* area sel: bergulir di dalam jendela terpotong */}
      <div style={abs(0, lay.bodyY, bodyW, bodyH, {overflow: 'hidden', background: tab?.bg ?? '#fff'})}>
        <div style={{position: 'absolute', left: 0, top: -lay.bodyY - st.scroll, width: bodyW, height: lay.bodyY + (lastRow + 2) * lay.rowH}}>
          {/* header baris (hanya baris terlihat: tab ribuan baris tidak membuat elemen setinggi ratusan ribu piksel) */}
          <div style={abs(0, lay.bodyY + firstRow * lay.rowH, lay.rowHdrW, (lastRow + 1 - firstRow) * lay.rowH, {background: T.hdrBg, borderRight: `1px solid ${T.grid}`, boxSizing: 'border-box'})} />
          {Array.from({length: lastRow + 1 - firstRow}, (_, k) => {
            const r = firstRow + k;
            const inSel = r >= selRg.r0 && r <= selRg.r1;
            return (
              <div
                key={r}
                style={{...abs(0, lay.bodyY + r * lay.rowH, lay.rowHdrW, lay.rowH), background: inSel ? T.hdrSel : 'transparent', color: inSel ? T.hdrSelTxt : T.hdrTxt, fontFamily: T.font, fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: `1px solid ${T.grid}`, boxSizing: 'border-box'}}
              >
                {rowLabel(r)}
              </div>
            );
          })}
          {/* garis kisi (bisa dimatikan per tab) */}
          {ts.gridlines && (
            <>
              <div style={abs(lay.rowHdrW, lay.bodyY + firstRow * lay.rowH, w - lay.rowHdrW, (lastRow + 1 - firstRow) * lay.rowH, {backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${lay.rowH - 1}px, ${T.grid} ${lay.rowH - 1}px, ${T.grid} ${lay.rowH}px)`})} />
              {cols.map((c) => (
                <div key={c} style={abs(colX(tc, c) + colW(tc, c) - 1, lay.bodyY + firstRow * lay.rowH, 1, (lastRow + 1 - firstRow) * lay.rowH, {background: T.grid})} />
              ))}
            </>
          )}
          {bgNodes}
          {cellNodes}
          {/* tombol saringan di kepala tabel (sheet.filterview); kolom yang disaring = ikon terisi hijau */}
          {ts.filter &&
            (() => {
              const rg = parseRange(ts.filter.range)!;
              const a = clamp(prog(f, ts.filter.t, 6));
              const out: ReactNode[] = [];
              for (let c = rg.c0; c <= rg.c1; c++) {
                const on = ts.filter.col !== null && idxToCol(c) === ts.filter.col;
                const x = colX(tc, c) + colW(tc, c) - 21;
                out.push(
                  <div key={`fi${c}`} style={{...abs(x, lay.bodyY + rg.r0 * lay.rowH + 4, 17, 17), borderRadius: 9, background: on ? '#188038' : 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: a, zIndex: 4}}>
                    <svg width={11} height={11} viewBox="0 0 12 12">
                      <path d="M1 2h10L7.2 6.6V10L4.8 11V6.6z" fill={on ? '#fff' : 'none'} stroke={on ? '#fff' : '#5f6368'} strokeWidth={1.3} strokeLinejoin="round" />
                    </svg>
                  </div>,
                );
              }
              return out;
            })()}

          {/* grafik mini berantakan (sebelum dirapikan) */}
          {tab?.clutter && declutter < 1 && (
            <div style={abs(lay.rowHdrW, lay.bodyY, 900, 480, {zIndex: 2})}>
              <Clutter n={tab.clutter} w={900} h={480} progress={declutter} />
            </div>
          )}

          {/* tabel terkonversi: garis tepi lembut */}
          {tbl && (
            <div style={{...abs(cellRectL(tc, ts.table!.range).x - 1, cellRectL(tc, ts.table!.range).y - 1, cellRectL(tc, ts.table!.range).w + 2, cellRectL(tc, ts.table!.range).h + 2), border: '2px solid #b9aef2', borderRadius: 8, opacity: tblP, pointerEvents: 'none', boxSizing: 'border-box'}} />
          )}
          {/* label nama tabel di atas kepala tabel */}
          {tbl && ts.table?.name && (() => {
            const r = cellRectL(tc, ts.table!.range);
            const renamed = ts.table!.nameAt !== ts.table!.t ? 1 - prog(f, ts.table!.nameAt! + 20, 16) : 0;
            return (
              <div style={{...abs(r.x, r.y - 24, Math.max(96, ts.table!.name!.length * 9 + 34), 22), background: renamed > 0 ? '#ffe08a' : '#e4ddfb', borderRadius: '7px 7px 0 0', fontFamily: F.roboto, fontSize: 13, fontWeight: 500, color: INK, display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px', boxSizing: 'border-box', opacity: tblP, zIndex: 5}}>
                <span style={{fontSize: 11, opacity: 0.7}}>▦</span>
                {ts.table!.name}
              </div>
            );
          })()}

          {/* objek mengambang: kartu skor dan grafik */}
          {tab?.objects?.map((o) => {
            const p = objProgress(ts, o, f);
            if (p <= 0.001) return null;
            const r = objectRectL(tc, o);
            const pulse = ts.pulses[o.id] !== undefined && f >= ts.pulses[o.id] ? 1 - prog(f, ts.pulses[o.id], 18) : 0;
            const common = {o, calc, opts, p, flash: Math.max(flash, pulse)};
            return (
              <div key={o.id} style={{...abs(r.x, r.y, o.w, o.h), zIndex: 5}}>
                {o.kind === 'scorecard' && <Scorecard {...common} />}
                {o.kind === 'line' && <LineChart {...common} />}
                {o.kind === 'column' && <ColumnChart {...common} />}
              </div>
            );
          })}

          {/* seleksi */}
          {!st.editing && (
            <>
              {!single && <div style={abs(selRect.x, selRect.y, selRect.w, selRect.h, {background: T.selFill, pointerEvents: 'none', zIndex: 6})} />}
              <div style={abs(selRect.x - 1, selRect.y - 1, selRect.w + 2, selRect.h + 2, {border: `2px solid ${T.accent}`, boxSizing: 'border-box', borderStyle: st.filling ? 'dashed' : 'solid', pointerEvents: 'none', zIndex: 7})} />
              <div style={abs(selRect.x + selRect.w - 5, selRect.y + selRect.h - 5, 9, 9, {background: T.accent, border: '1.5px solid #fff', boxSizing: 'border-box', zIndex: 7})} />
            </>
          )}
          {/* sorotan SVG (sheet.mark): kotak yang digambar masuk, ikut baris yang bergeser, pil kecil di kanan */}
          {ts.marks.map((m, i) => {
            if (f < m.t || f >= m.t + m.d) return null;
            const r0 = cellRectL(tc, m.range);
            let r = r0;
            if (m.from) {
              // sorotan bergerak/melebar dari rentang asal ke rentang tujuan
              const rf = cellRectL(tc, m.from);
              const q = inOut(prog(f, m.t, Math.max(1, m.move ?? 1)));
              r = {x: rf.x + (r0.x - rf.x) * q, y: rf.y + (r0.y - rf.y) * q, w: rf.w + (r0.w - rf.w) * q, h: rf.h + (r0.h - rf.h) * q};
            }
            const y = r.y;
            const pad = 3;
            const bw = r.w + pad * 2;
            const bh = r.h + pad * 2;
            const sw = m.w ?? 2.5;
            const per = 2 * (bw + bh);
            const draw = clamp(prog(f, m.t, 10));
            const a = 1 - prog(f, m.t + m.d - 6, 6);
            const chipP = m.chip && m.chipAt !== undefined ? backOut(clamp(prog(f, m.chipAt, 9))) : 0;
            return (
              <div key={`mk${i}`} style={{...abs(r.x - pad, y - pad, bw, bh), zIndex: 8, opacity: a, pointerEvents: 'none'}}>
                <svg width={bw} height={bh} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                  <rect x={sw / 2} y={sw / 2} width={bw - sw} height={bh - sw} rx={6} fill={m.fill ?? 'none'} fillOpacity={draw} stroke={m.color} strokeWidth={sw} strokeDasharray={per} strokeDashoffset={per * (1 - draw)} strokeLinecap="round" />
                </svg>
                {m.chip && chipP > 0 && (
                  <div style={{position: 'absolute', left: bw + 6, top: bh / 2 - 11, height: 22, padding: '0 9px', borderRadius: 11, background: m.color, color: '#fff', fontFamily: F.ui, fontWeight: 800, fontSize: 12.5, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', transform: `scale(${clamp(chipP, 0, 1.08)})`, transformOrigin: '0% 50%', opacity: clamp(chipP * 2), boxShadow: '0 3px 8px rgba(0,0,0,0.18)'}}>
                    {m.chip}
                  </div>
                )}
              </div>
            );
          })}
          {editNode}
        </div>
      </div>

      {/* tab sheet */}
      <div style={abs(0, h - lay.tabsH, w, lay.tabsH, {background: cfg.skin === 'google' ? '#f9fbfd' : '#f3f3f3', borderTop: `1px solid ${T.grid}`, zIndex: 8})} />
      <div style={{...abs(12, h - lay.tabsH, 40, lay.tabsH), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: '#5f6368', zIndex: 9}}>+</div>
      {names.map((name) => {
        const tr = tabRect(cfg, h, name);
        const active = name === st.tab;
        const born = st.tabAddAt[name] !== undefined ? backOut(clamp(prog(f, st.tabAddAt[name], 14))) : 1;
        return (
          <div key={name} style={{...abs(tr.x, tr.y, tr.w, tr.h), opacity: clamp(born * 3), transform: born < 1 ? `scale(${0.7 + 0.3 * born})` : undefined, background: active ? (cfg.skin === 'google' ? '#e1ebf7' : '#fff') : 'transparent', color: active ? (cfg.skin === 'google' ? '#0b57d0' : T.accent) : '#5f6368', fontFamily: T.font, fontSize: 13.5, fontWeight: active ? 500 : 400, display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: active && cfg.skin === 'excel' ? `3px solid ${T.accent}` : 'none', zIndex: 9}}>
            {name}
          </div>
        );
      })}
      {extraTabs.length > 0 &&
        (() => {
          const last = tabRect(cfg, h, names[names.length - 1]);
          let x = last.x + last.w + 4;
          return extraTabs.map((name) => {
            const tw = Math.round(name.length * 8 + 40);
            const node = (
              <div key={name} style={{...abs(x, h - lay.tabsH, tw, lay.tabsH), color: '#5f6368', fontFamily: T.font, fontSize: 13.5, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - declutter * 1.6, zIndex: 9}}>
                {name}
              </div>
            );
            x += tw + 4;
            return node;
          });
        })()}

      {/* jumlah sel terpilih di kanan bilah tab (seperti Sheets: "Sum: 340") */}
      {cfg.sumBar &&
        !single &&
        !st.editing &&
        (() => {
          let sum = 0;
          let n = 0;
          for (let r = selRg.r0; r <= selRg.r1; r++) {
            const ar = actualRow(r);
            if (ar < 0) continue;
            for (let c = selRg.c0; c <= selRg.c1; c++) {
              const v = calc.value(refStr(c, ar));
              if (typeof v === 'number') {
                sum += v;
                n++;
              }
            }
          }
          if (n < 2) return null;
          const sb = sumBarRect(cfg, w, h);
          return (
            <div style={{...abs(sb.x, sb.y, sb.w, sb.h), background: '#e1ebf7', borderRadius: 8, fontFamily: T.font, fontSize: 14, fontWeight: 500, color: '#0b57d0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, zIndex: 9}}>
              <span>Sum: {formatNumber(sum, 'int', opts)}</span>
              <span style={{fontSize: 10, opacity: 0.7}}>▾</span>
            </div>
          );
        })()}

      {/* popup dropdown sel */}
      {st.dropdown &&
        (() => {
          const pr = cellPopupRect(tc, st.dropdown.ref, st.dropdown.options.length);
          return (
            <div style={{...abs(pr.x, pr.y - st.scroll, pr.w, pr.h), background: '#fff', borderRadius: 12, boxShadow: '0 8px 28px rgba(60,40,120,0.28)', zIndex: 20, padding: 6, boxSizing: 'border-box', opacity: st.dropdown.p, transform: `translateY(${(1 - st.dropdown.p) * -6}px)`}}>
              {st.dropdown.options.map((o) => {
                const on = (st.cells[st.dropdown!.ref] ?? '') === o;
                return (
                  <div key={o} style={{height: 30, borderRadius: 8, background: st.dropdown!.hover === o ? '#ece7fd' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', fontFamily: F.ui, fontSize: 14, fontWeight: on ? 750 : 500, color: INK}}>
                    <span>{o}</span>
                    {on && <span style={{color: '#7a5fd3'}}>✓</span>}
                  </div>
                );
              })}
            </div>
          );
        })()}

      {/* kalender kecil (validasi tanggal) */}
      {st.datepick &&
        (() => {
          const D = st.datepick;
          const pr = datePickRect(tc, D.ref);
          const head = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
          return (
            <div style={{...abs(pr.x, pr.y - st.scroll, pr.w, pr.h), background: '#fff', borderRadius: 12, boxShadow: '0 8px 28px rgba(60,40,120,0.28)', zIndex: 20, boxSizing: 'border-box', fontFamily: F.roboto, opacity: D.p, transform: `translateY(${(1 - D.p) * -6}px)`}}>
              <div style={{position: 'absolute', left: 16, top: 12, fontSize: 14.5, fontWeight: 500, color: '#202124'}}>{D.month}</div>
              <div style={{position: 'absolute', right: 14, top: 10, fontSize: 15, color: '#5f6368', letterSpacing: 10}}>‹›</div>
              {head.map((h, i) => (
                <div key={i} style={{...abs(DP.pad + i * DP.cell, 40, DP.cell, 26), textAlign: 'center', fontSize: 12, color: '#5f6368', lineHeight: '26px'}}>{h}</div>
              ))}
              {Array.from({length: D.days}, (_, k) => {
                const day = k + 1;
                const r = datePickDayRect(tc, D.ref, D.first, day);
                const hov = D.hover === day;
                const on = D.on === day && !hov;
                return (
                  <div key={day} style={{...abs(r.x - pr.x + 3, r.y - pr.y + 3, DP.cell - 6, DP.cell - 6), borderRadius: 999, background: hov ? '#1a73e8' : on ? '#e8f0fe' : 'transparent', color: hov ? '#fff' : '#202124', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: hov ? 600 : 400}}>
                    {day}
                  </div>
                );
              })}
            </div>
          );
        })()}

      {/* dropdown menu */}
      {st.menu && ddRect && dd.length > 0 && (
        <div style={{...abs(ddRect.x, ddRect.y, ddRect.w, ddRect.h), background: '#fff', borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.25)', zIndex: 20, padding: '8px 6px', boxSizing: 'border-box'}}>
          {dd.map((it) => (
            <div key={it.label} style={{height: DD_ITEM_H, borderRadius: 6, background: st.menu?.hover === it.label ? '#e8eaed' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', fontFamily: F.roboto, fontSize: 14, color: '#1f1f1f'}}>
              <span>{it.label}</span>
              {it.sub && <span style={{color: '#5f6368'}}>▸</span>}
            </div>
          ))}
        </div>
      )}
      {st.menu && subRect && subItems.length > 0 && (
        <div style={{...abs(subRect.x, subRect.y, subRect.w, subRect.h), background: '#fff', borderRadius: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.25)', zIndex: 21, padding: '8px 6px', boxSizing: 'border-box'}}>
          {subItems.map((it) => {
            const checked = it === 'Gridlines' ? ts.gridlines : it === 'Formula bar';
            return (
              <div key={it} style={{height: DD_ITEM_H, borderRadius: 6, background: st.menu?.subHover === it ? '#e8eaed' : 'transparent', display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', fontFamily: F.roboto, fontSize: 14, color: '#1f1f1f'}}>
                <span style={{width: 16, color: '#1a73e8'}}>{['Gridlines', 'Formula bar'].includes(it) && checked ? '✓' : ''}</span>
                <span>{it}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* panel samping: Chart editor / Data validation rules */}
      {st.panel &&
        (() => {
          const pr = panelRect(cfg, w, h);
          const P = st.panel;
          return (
            <div style={{...abs(pr.x + (1 - P.p) * pr.w * 0.5, pr.y, pr.w, pr.h), opacity: P.p, background: '#fff', borderLeft: '1px solid #dadce0', boxShadow: '-8px 0 26px rgba(0,0,0,0.14)', zIndex: 25, fontFamily: F.roboto, boxSizing: 'border-box'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 20px 12px', fontSize: 18, fontWeight: 500, color: '#202124'}}>
                <span>{P.title}</span>
                <span style={{color: '#5f6368', fontSize: 18}}>✕</span>
              </div>
              {P.tabs.length > 0 && (
                <div style={{display: 'flex', borderBottom: '1px solid #dadce0'}}>
                  {P.tabs.map((t, i) => (
                    <div key={t} style={{flex: 1, textAlign: 'center', padding: '11px 0', fontSize: 14, fontWeight: 500, color: i === P.active ? '#0b57d0' : '#5f6368', borderBottom: i === P.active ? '3px solid #0b57d0' : '3px solid transparent'}}>
                      {t}
                    </div>
                  ))}
                </div>
              )}
              <div style={{padding: '20px 20px', display: 'flex', flexDirection: 'column', gap: 18}}>
                {P.rows.map(([label, value], i) => {
                  const rp = clamp((P.rp - i * 8) / 10);
                  return (
                    <div key={label} style={{opacity: rp, transform: `translateY(${(1 - rp) * 8}px)`}}>
                      <div style={{fontSize: 12.5, color: '#5f6368', marginBottom: 6}}>{label}</div>
                      <div style={{border: '1px solid #dadce0', borderRadius: 4, padding: '11px 12px', fontSize: 14.5, color: '#202124', background: '#fff', whiteSpace: 'pre-line', lineHeight: '20px'}}>{value}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

      {/* dialog Apps Script */}
      {st.tip &&
        (() => {
          const r = cellRectL(tc, st.tip.ref);
          return (
            <div style={{...abs(r.x + 8, r.y + r.h + 4 - st.scroll, st.tip.text.length > 60 ? 360 : 300, 0), height: undefined, minHeight: 64, background: '#fff', borderRadius: 8, borderLeft: '4px solid #d93025', boxShadow: '0 6px 22px rgba(0,0,0,0.25)', zIndex: 21, padding: '8px 12px', boxSizing: 'border-box', fontFamily: T.font, opacity: st.tip.p, transform: `translateY(${(1 - st.tip.p) * -4}px)`}}>
              <div style={{fontSize: 13, fontWeight: 700, color: '#d93025', marginBottom: 3}}>{st.tip.title}</div>
              <div style={{fontSize: 12.5, color: T.txt, lineHeight: 1.3}}>{st.tip.text}</div>
            </div>
          );
        })()}
      {/* utas komentar (sheet.comment): segitiga kuning di pojok sel + kartu pesan */}
      {st.comments.map((cm, i) => {
        const r0 = cellRectL(tc, cm.ref);
        const r = {...r0, y: r0.y - st.scroll};
        const box = commentRect(r, cm.side, Math.max(1, cm.msgs.length));
        const fade = 1 - 0.55 * cm.resolved;
        return (
          <div key={`cm${i}`}>
            <div style={{...abs(r.x + r.w - 9, r.y, 9, 9), borderTop: `9px solid ${cm.color}`, borderLeft: '9px solid transparent', boxSizing: 'border-box', zIndex: 21, opacity: cm.p}} />
            <div style={{...abs(box.x, box.y, box.w, box.h), background: '#fff', borderRadius: 10, boxShadow: '0 6px 22px rgba(0,0,0,0.22)', zIndex: 21, padding: '10px 12px', boxSizing: 'border-box', fontFamily: F.roboto, opacity: cm.p * fade, transform: `translateY(${(1 - cm.p) * -5}px)`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6}}>
                <div style={{width: 26, height: 26, borderRadius: 13, background: '#f4b400', color: '#fff', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{cm.who.replace(/^Cabang /, '').slice(0, 1)}</div>
                <div style={{fontSize: 13, fontWeight: 600, color: '#202124'}}>{cm.who}</div>
              </div>
              {cm.msgs.map((m, k) => (
                <div key={k} style={{fontSize: 13.5, color: '#202124', lineHeight: '24px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{m}</div>
              ))}
            </div>
            {cm.resolved > 0 && (
              <div style={{...abs(box.x + box.w - 104, box.y + 8, 94, 26), borderRadius: 13, background: '#188038', color: '#fff', fontFamily: F.roboto, fontWeight: 600, fontSize: 12.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, zIndex: 22, opacity: cm.p * clamp(cm.resolved * 2), transform: `scale(${0.8 + 0.2 * backOut(clamp(cm.resolved))})`}}>✓ Resolved</div>
            )}
          </div>
        );
      })}
      {/* pratinjau tautan (sheet.linkpop, episode Teks) */}
      {st.linkpop &&
        (() => {
          const L = st.linkpop;
          const r = linkPopRect(tc, L.ref);
          return (
            <div style={{...abs(r.x, r.y - st.scroll, r.w, r.h), background: '#fff', borderRadius: 10, boxShadow: '0 4px 18px rgba(0,0,0,0.26)', zIndex: 21, display: 'flex', alignItems: 'center', gap: 10, padding: '0 12px', boxSizing: 'border-box', fontFamily: F.roboto, opacity: L.p, transform: `translateY(${(1 - L.p) * -4}px)`}}>
              <div style={{width: 24, height: 24, borderRadius: 12, background: '#e8f0fe', color: '#1a73e8', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>⊕</div>
              <div style={{flex: 1, minWidth: 0}}>
                <div style={{fontSize: 13.5, color: '#1155cc', textDecoration: L.hover ? 'underline' : 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', background: L.hover ? '#e8f0fe' : 'transparent', borderRadius: 4, padding: '1px 3px'}}>{L.url.replace(/^https:\/\//, '')}</div>
                <div style={{fontSize: 11.5, color: '#5f6368', marginTop: 2, paddingLeft: 3}}>{L.url.split('/')[2]}</div>
              </div>
              <div style={{color: '#5f6368', fontSize: 14, letterSpacing: 8, flexShrink: 0}}>⧉✎</div>
            </div>
          );
        })()}
      {/* pivot table: panel editor, pemilih field, filter, dialog Create, menu klik kanan */}
      {(st.pv || st.pvPick || st.pvFilter || st.pvDialog || st.ctx || st.colFilter || st.condFilter) && <PivotLayer cfg={cfg} st={st} tc={tc} w={w} h={h} f={f} />}
      {/* kerja tim (episode ManualVsRumus): Share, Version history, proteksi, riwayat edit, kolaborator */}
      {(st.share || st.versions || st.protect || st.edithist || st.collabs.length > 0) && <TeamLayer cfg={cfg} st={st} tc={tc} w={w} h={h} />}
      {/* panel Conditional format rules (episode Warna) */}
      {st.cfp && <CfLayer cfg={cfg} st={st} w={w} h={h} />}
      {st.dialog && (
        <div style={{...abs(0, 0, w, h), background: `rgba(0,0,0,${0.32 * st.dialog.p})`, zIndex: 30}}>
          {(() => {
            const d = dialogRect(w, h);
            const ok = dialogOkRect(w, h);
            const s = 0.92 + 0.08 * backOut(clamp(st.dialog.p));
            return (
              <div style={{...abs(d.x, d.y, d.w, d.h), background: '#fff', borderRadius: 10, boxShadow: '0 12px 40px rgba(0,0,0,0.35)', opacity: st.dialog.p, transform: `scale(${s})`, transformOrigin: '50% 50%'}}>
                <div style={{padding: '22px 26px 0', fontFamily: F.roboto, fontSize: 15, fontWeight: 500, color: '#202124'}}>{st.dialog.title}</div>
                <div style={{padding: '14px 26px', fontFamily: F.roboto, fontSize: 15, color: '#3c4043', lineHeight: '22px'}}>{st.dialog.text}</div>
                <div style={{...abs(ok.x - d.x, ok.y - d.y, ok.w, ok.h), background: '#1a73e8', color: '#fff', borderRadius: 19, fontFamily: F.roboto, fontWeight: 500, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>OK</div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
