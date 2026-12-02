// Gambar UI pivot table (episode Pivot, L1-4): panel Pivot table editor, popup pemilih field, popover Filter by values,
// dialog Create pivot table, dan menu klik kanan sel. Geometri dari ./pivot.ts (sama dengan resolve.ts).
import type {CSSProperties} from 'react';
import {F} from '../../core/context';
import {backOut, clamp, out, prog} from '../../core/ease';
import type {Rect} from '../../core/types';
import {cellRectL, layoutFor, type SheetCfg} from './layout';
import {
  CTX_ITEM,
  CTX_SUB,
  FC,
  FC_CONDS,
  FP,
  PICK_ITEM,
  PV,
  PV_SECS,
  ctxItemsOf,
  ctxRect,
  colFilterAnchor,
  condFieldRect,
  condFilterRect,
  condInputRect,
  condListRect,
  condOkRect,
  ctxSubRect,
  pvDialogCreateRect,
  pvDialogRangeRect,
  pvDialogRect,
  pvFilterOkRect,
  pvFilterRect,
  pvLayout,
  pvPanelRect,
  pvPickerRect,
} from './pivot';
import type {SheetState} from './state';

const abs = (r: Rect, extra: CSSProperties = {}): CSSProperties => ({position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: 'border-box', ...extra});
const TXT = '#202124';
const SUB = '#5f6368';
const BLUE = '#0b57d0';
const POP: CSSProperties = {background: '#fff', borderRadius: 10, boxShadow: '0 6px 24px rgba(0,0,0,0.22)', fontFamily: F.roboto};

const GridIcon = ({size = 16}: {size?: number}) => (
  <svg width={size} height={size} viewBox="0 0 16 16">
    <rect x="1.5" y="1.5" width="13" height="13" rx="2" fill="none" stroke={SUB} strokeWidth="1.6" />
    <path d="M1.5 6 H14.5 M1.5 10.5 H14.5 M6 1.5 V14.5" stroke={SUB} strokeWidth="1.4" />
  </svg>
);

const Check = ({on}: {on: boolean}) => (
  <div style={{width: 18, height: 18, borderRadius: 3, boxSizing: 'border-box', border: on ? 'none' : `2px solid ${SUB}`, background: on ? '#1a73e8' : '#fff', color: '#fff', fontSize: 14, fontWeight: 900, lineHeight: '18px', textAlign: 'center', flexShrink: 0}}>{on ? '✓' : ''}</div>
);

/** popover "Filter by values" (dipakai panel pivot dan filter kolom) */
const FilterPop = ({r, ok, values, on, hover, pressed, p}: {r: Rect; ok: Rect; values: string[]; on: string[]; hover: string | null; pressed: boolean; p: number}) => (
  <div style={{position: 'absolute', inset: 0, zIndex: 28, pointerEvents: 'none', opacity: p}}>
    <div style={abs(r, {...POP, transform: `translateY(${(1 - out(p)) * -6}px)`})}>
      <div style={{padding: '12px 14px 0', fontSize: 14.5, fontWeight: 500, color: TXT}}>Filter by values</div>
      <div style={{position: 'absolute', top: FP.head, left: 14, fontSize: 13, color: BLUE, display: 'flex', gap: 14}}>
        <span>Select all {values.length}</span>
        <span>Clear</span>
      </div>
      <div style={{position: 'absolute', top: FP.head + FP.links, left: 10, right: 10, height: FP.search - 10, border: '1px solid #dadce0', borderRadius: 6, fontSize: 13, color: '#9aa0a6', display: 'flex', alignItems: 'center', padding: '0 10px'}}>Search</div>
      {values.map((v, k) => (
        <div key={v} style={{position: 'absolute', left: 10, right: 10, top: FP.head + FP.links + FP.search + k * FP.item, height: FP.item, display: 'flex', alignItems: 'center', gap: 12, padding: '0 6px', borderRadius: 6, background: hover === v ? '#e8eaed' : 'transparent', fontSize: 14, color: TXT}}>
          <Check on={on.includes(v)} />
          <span>{v}</span>
        </div>
      ))}
    </div>
    <div style={abs({x: ok.x - 92, y: ok.y, w: 80, h: ok.h}, {display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.roboto, fontSize: 14, fontWeight: 500, color: BLUE})}>Cancel</div>
    <div style={abs(ok, {borderRadius: 17, background: pressed ? '#0842a0' : '#1a73e8', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.roboto, fontSize: 14, fontWeight: 500})}>OK</div>
  </div>
);

export const PivotLayer = ({cfg, st, tc, w, h, f}: {cfg: SheetCfg; st: SheetState; tc: SheetCfg; w: number; h: number; f: number}) => {
  const lay = layoutFor(cfg.skin);
  const panel = pvPanelRect(w, h, lay.formulaY, lay.tabsH);
  const L = pvLayout(panel, st.pvFields);
  const secOf = (s: string) => L.secs.find((x) => x.sec === s)!;
  return (
    <>
      {/* panel Pivot table editor */}
      {st.pv && (
        <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 25, opacity: st.pv.p, transform: `translateX(${(1 - st.pv.p) * 60}px)`}}>
          <div style={abs(panel, {background: '#fff', borderLeft: '1px solid #dadce0', boxShadow: '-8px 0 26px rgba(0,0,0,0.12)', fontFamily: F.roboto})}>
            <div style={{position: 'absolute', left: 18, right: 18, top: 18, display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 500, color: TXT}}>
              <span>Pivot table editor</span>
              <span style={{color: SUB}}>✕</span>
            </div>
          </div>
          <div style={{...abs({x: L.range.x, y: L.range.y - 22, w: 200, h: 20}), fontFamily: F.roboto, fontSize: 12.5, color: SUB}}>Range</div>
          <div style={abs(L.range, {border: '1px solid #dadce0', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', fontFamily: F.roboto, fontSize: 14.5, color: TXT, background: '#fff'})}>
            <span>{st.pv.range}</span>
            <GridIcon />
          </div>
          {L.secs.map((s) => (
            <div key={s.sec}>
              <div style={{...abs(s.head), display: 'flex', alignItems: 'center', fontFamily: F.roboto, fontSize: 14.5, fontWeight: 500, color: TXT, borderTop: '1px solid #e8eaed'}}>{s.sec}</div>
              <div style={abs(s.add, {border: '1px solid #c4c7c5', borderRadius: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.roboto, fontSize: 13.5, fontWeight: 500, color: BLUE, background: st.pvPick?.sec === s.sec && !st.pvPick.card ? '#e8f0fe' : '#fff'})}>Add</div>
              {st.pvFields[s.sec].map((c, i) => {
                const p = backOut(clamp(prog(f, c.t, 12)));
                const r = s.cards[i];
                return (
                  <div key={c.field} style={abs(r, {background: '#f1f3f4', borderRadius: 8, padding: '10px 14px', fontFamily: F.roboto, opacity: clamp(p * 2), transform: `scale(${0.9 + 0.1 * clamp(p, 0, 1.05)})`, transformOrigin: '50% 0%'})}>
                    <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 14.5, fontWeight: 600, color: TXT}}>
                      <span>{c.field}</span>
                      <span style={{color: SUB, fontWeight: 400}}>✕</span>
                    </div>
                    <div style={{marginTop: 6, fontSize: 12.5, color: SUB, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{c.sub}</div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* popup pemilih field */}
      {st.pvPick &&
        (() => {
          const P = st.pvPick;
          const sec = secOf(P.sec);
          // popup kartu (sheet.pvcard) menempel di kartu field; popup Add di bawah tombol Add
          const ci = P.card ? st.pvFields[P.sec].findIndex((c) => c.field === P.card) : -1;
          const add = ci >= 0 ? sec.cards[ci] : sec.add;
          const r = pvPickerRect(add, P.options.length, panel.y + panel.h);
          return (
            <div style={{...abs(r, {...POP, padding: 6, zIndex: 27}), opacity: P.p, transform: `translateY(${(1 - out(P.p)) * -6}px)`}}>
              {P.options.map((o) => (
                <div key={o} style={{height: PICK_ITEM, borderRadius: 6, display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 14, color: TXT, background: P.hover === o ? '#e8eaed' : 'transparent', fontWeight: P.hover === o ? 500 : 400}}>{o}</div>
              ))}
            </div>
          );
        })()}

      {/* popover Filter by values */}
      {st.pvFilter &&
        (() => {
          const P = st.pvFilter;
          const s = secOf(P.sec);
          const i = st.pvFields[P.sec].findIndex((c) => c.field === P.field);
          const card = s.cards[Math.max(0, i)] ?? {...s.add, y: s.head.y + PV.secH, h: PV.cardH};
          const r = pvFilterRect(card, P.values.length, panel.y + panel.h);
          const ok = pvFilterOkRect(card, P.values.length, panel.y + panel.h);
          return <FilterPop r={r} ok={ok} values={P.values} on={P.values.filter((v) => !P.off.includes(v))} hover={P.hover} pressed={P.ok} p={P.p} />;
        })()}

      {/* popover filter kolom di bawah sel kepala (episode Query) */}
      {st.colFilter &&
        (() => {
          const P = st.colFilter;
          const card = colFilterAnchor(tc, P.ref, st.scroll);
          return <FilterPop r={pvFilterRect(card, P.values.length)} ok={pvFilterOkRect(card, P.values.length)} values={P.values} on={P.on} hover={P.hover} pressed={P.ok} p={P.p} />;
        })()}

      {/* menu Filter by condition di bawah sel kepala (episode StokP2) */}
      {st.condFilter &&
        (() => {
          const P = st.condFilter;
          const r = condFilterRect(tc, P.ref, st.scroll);
          const fr = condFieldRect(r);
          const lr = condListRect(r);
          const ir = condInputRect(r);
          const ok = condOkRect(r);
          const none = P.cond === 'None';
          return (
            <div style={{position: 'absolute', inset: 0, zIndex: 28, pointerEvents: 'none', opacity: P.p}}>
              <div style={abs(r, {...POP, transform: `translateY(${(1 - out(P.p)) * -6}px)`})}>
                <div style={{position: 'absolute', left: 14, top: FC.title, fontSize: 14.5, fontWeight: 500, color: TXT}}>Filter by condition</div>
              </div>
              <div style={abs(fr, {border: `${P.drop ? 2 : 1}px solid ${P.drop ? '#1a73e8' : '#dadce0'}`, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', fontFamily: F.roboto, fontSize: 14, color: none ? SUB : TXT, background: '#fff'})}>
                <span>{P.cond}</span>
                <span style={{color: SUB, fontSize: 11}}>▼</span>
              </div>
              {!none && (
                <div style={abs(ir, {border: '2px solid #1a73e8', borderRadius: 6, display: 'flex', alignItems: 'center', padding: '0 12px', fontFamily: F.roboto, fontSize: 15, color: TXT, background: '#fff'})}>
                  {P.text || <span style={{color: '#9aa0a6'}}>Value or formula</span>}
                </div>
              )}
              {P.drop && (
                <div style={abs(lr, {...POP, padding: 6, zIndex: 29})}>
                  {FC_CONDS.map((c) => (
                    <div key={c} style={{height: FC.item, borderRadius: 6, display: 'flex', alignItems: 'center', padding: '0 12px', fontSize: 14, color: TXT, background: P.hover === c ? '#e8eaed' : 'transparent', fontWeight: P.hover === c ? 500 : 400}}>{c}</div>
                  ))}
                </div>
              )}
              <div style={abs({x: ok.x - 92, y: ok.y, w: 80, h: ok.h}, {display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.roboto, fontSize: 14, fontWeight: 500, color: BLUE})}>Cancel</div>
              <div style={abs(ok, {borderRadius: 17, background: P.ok ? '#0842a0' : '#1a73e8', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.roboto, fontSize: 14, fontWeight: 500})}>OK</div>
            </div>
          );
        })()}

      {/* dialog Create pivot table */}
      {st.pvDialog &&
        (() => {
          const P = st.pvDialog;
          const d = pvDialogRect(w, h);
          const rg = pvDialogRangeRect(w, h);
          const cr = pvDialogCreateRect(w, h);
          const s = 0.92 + 0.08 * backOut(clamp(P.p));
          return (
            <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.32 * P.p})`, zIndex: 30}}>
              <div style={{position: 'absolute', inset: 0, opacity: P.p, transform: `scale(${s})`, transformOrigin: `${d.x + d.w / 2}px ${d.y + d.h / 2}px`}}>
                <div style={abs(d, {background: '#fff', borderRadius: 12, boxShadow: '0 12px 40px rgba(0,0,0,0.35)'})} />
                <div style={{...abs({x: d.x + 26, y: d.y + 22, w: d.w - 52, h: 30}), fontFamily: F.roboto, fontSize: 20, color: TXT}}>Create pivot table</div>
                <div style={{...abs({x: rg.x, y: rg.y - 24, w: 200, h: 20}), fontFamily: F.roboto, fontSize: 13, fontWeight: 500, color: TXT}}>Data range</div>
                <div style={abs(rg, {border: '2px solid #1a73e8', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', fontFamily: F.roboto, fontSize: 15, color: TXT})}>
                  <span>{P.range}</span>
                  <GridIcon />
                </div>
                <div style={{...abs({x: rg.x, y: rg.y + 58, w: 200, h: 20}), fontFamily: F.roboto, fontSize: 13, fontWeight: 500, color: TXT}}>Insert to</div>
                {['New sheet', 'Existing sheet'].map((t, i) => (
                  <div key={t} style={{...abs({x: rg.x, y: rg.y + 86 + i * 34, w: 220, h: 28}), display: 'flex', alignItems: 'center', gap: 12, fontFamily: F.roboto, fontSize: 14.5, color: TXT}}>
                    <div style={{width: 18, height: 18, borderRadius: 9, boxSizing: 'border-box', border: `2px solid ${i === 0 ? '#1a73e8' : SUB}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i === 0 && <div style={{width: 9, height: 9, borderRadius: 5, background: '#1a73e8'}} />}</div>
                    {t}
                  </div>
                ))}
                <div style={abs({x: cr.x - 100, y: cr.y, w: 90, h: cr.h}, {display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.roboto, fontSize: 14.5, fontWeight: 500, color: BLUE})}>Cancel</div>
                <div style={abs(cr, {borderRadius: 20, background: P.hover ? '#0842a0' : '#1a73e8', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.roboto, fontSize: 14.5, fontWeight: 500})}>Create</div>
              </div>
            </div>
          );
        })()}

      {/* menu klik kanan + submenu */}
      {st.ctx &&
        (() => {
          const P = st.ctx;
          const c = cellRectL(tc, P.ref);
          const cell = {...c, y: c.y - st.scroll};
          const items = ctxItemsOf(P.items);
          const m = ctxRect(cell, items);
          const sub = P.sub ? ctxSubRect(cell, P.sub) : null;
          return (
            <div style={{position: 'absolute', inset: 0, zIndex: 26, pointerEvents: 'none', opacity: P.p}}>
              <div style={abs(m, {...POP, padding: '8px 6px'})}>
                {items.map((it) => (
                  <div key={it.label} style={{height: CTX_ITEM, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', fontSize: 14, color: TXT, background: P.hover === it.label || P.sub === it.label ? '#e8eaed' : 'transparent', fontWeight: P.sub === it.label ? 500 : 400, borderTop: it.sep ? '1px solid #e8eaed' : 'none', boxSizing: 'border-box'}}>
                    <span>{it.label}</span>
                    {it.sub && <span style={{color: SUB}}>▸</span>}
                  </div>
                ))}
              </div>
              {sub && (
                <div style={abs(sub, {...POP, padding: '8px 6px'})}>
                  {CTX_SUB.map((t) => (
                    <div key={t} style={{height: CTX_ITEM, borderRadius: 6, display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 14, color: TXT, background: P.subHover === t ? '#e8eaed' : 'transparent', fontWeight: P.subHover === t ? 500 : 400}}>{t}</div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
    </>
  );
};
