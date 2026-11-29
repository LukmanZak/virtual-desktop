// Gambar panel "Conditional format rules" Google Sheets (episode Warna, L1-6), popup daftar kondisi, dan palet warna
// isi. Geometri dari ./cf.ts (sama dengan resolve.ts). Contoh tampilan: naskah/tampilan_spreadsheet/conditional_formatting.png.
import type {CSSProperties, ReactNode} from 'react';
import {F} from '../../core/context';
import {out} from '../../core/ease';
import type {Rect} from '../../core/types';
import {CF_CONDS, CF_ITEM, CF_SWATCHES, SW, cfDropRect, cfLayout, cfPaletteRect, cfPanelRect} from './cf';
import {layoutFor, type SheetCfg} from './layout';
import type {SheetState} from './state';

const abs = (r: Rect, extra: CSSProperties = {}): CSSProperties => ({position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: 'border-box', ...extra});
const TXT = '#1f1f1f';
const SUB = '#444746';
const GREEN = '#146c2e';
const BLUE = '#0b57d0';
const POP: CSSProperties = {background: '#fff', borderRadius: 8, boxShadow: '0 4px 18px rgba(0,0,0,0.22)', fontFamily: F.roboto};

const GridIcon = () => (
  <svg width={18} height={18} viewBox="0 0 16 16">
    <rect x="1.5" y="1.5" width="13" height="13" rx="2" fill="none" stroke={SUB} strokeWidth="1.5" />
    <path d="M1.5 8 H14.5 M8 1.5 V14.5" stroke={SUB} strokeWidth="1.4" />
  </svg>
);
const Bucket = ({color}: {color: string}) => (
  <svg width={22} height={24} viewBox="0 0 22 24">
    <path d="M4 9 L10 3 L17 10 L11 16 Z" fill="none" stroke={SUB} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M17 10 C19 13 19.5 14.5 18.5 15.5 C17.5 16.5 16 15.5 16.3 13.8" fill={SUB} />
    <rect x="2" y="19" width="18" height="4" rx="1" fill={color} stroke={color === '#ffffff' ? '#c4c7c5' : 'none'} />
  </svg>
);

/** teks kotak isian dengan kursor teks (bila sedang diketik) */
const Field = ({text, caretAt, caret}: {text: string; caretAt?: number; caret?: boolean}): ReactNode =>
  caretAt === undefined ? (
    text
  ) : (
    <>
      {text.slice(0, caretAt)}
      <span style={{display: 'inline-block', width: 1.5, height: 18, background: caret ? '#000' : 'transparent', verticalAlign: 'middle', margin: '0 0.5px'}} />
      {text.slice(caretAt)}
    </>
  );

export const CfLayer = ({cfg, st, w, h}: {cfg: SheetCfg; st: SheetState; w: number; h: number}) => {
  const P = st.cfp!;
  const lay = layoutFor(cfg.skin);
  const panel = cfPanelRect(w, h, lay.formulaY, lay.tabsH);
  const L = cfLayout(panel);
  const d = st.ts.cf[P.id];
  if (!d) return null;
  const ty = P.typing;
  const rangeText = ty?.field === 'range' ? ty.text : d.range;
  const valueText = ty?.field === 'value' ? ty.text : d.value;
  const hasValue = d.cond !== 'Is not empty' && d.cond !== 'Is empty';
  const box = (r: Rect, focus: boolean): CSSProperties => abs(r, {border: focus ? `2px solid ${BLUE}` : '1px solid #747775', borderRadius: 4, display: 'flex', alignItems: 'center', padding: focus ? '0 11px' : '0 12px', fontFamily: F.roboto, fontSize: 15, color: TXT, background: '#fff', whiteSpace: 'pre'});
  const label = (r: Rect, t: string, extra: CSSProperties = {}) => <div style={abs(r, {fontFamily: F.roboto, fontSize: 13, color: SUB, display: 'flex', alignItems: 'center', ...extra})}>{t}</div>;
  const btnPress = (b: string) => P.press === b;
  // tab Color scale (episode Laporan): aturan gradasi, panel menampilkan pratinjau Min -> Max, bukan kondisi + gaya
  const scale = d.cond === 'Color scale' || !!P.scaleTab;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 25, opacity: P.p, transform: `translateX(${(1 - P.p) * 60}px)`}}>
      {/* kartu panel */}
      <div style={abs(panel, {background: '#fff', borderLeft: '1px solid #dadce0', boxShadow: '-8px 0 26px rgba(0,0,0,0.12)'})} />
      <div style={abs(L.title, {display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: F.roboto, fontSize: 18, color: TXT})}>
        <span>Conditional format rules</span>
        <span style={{color: SUB, fontSize: 18}}>✕</span>
      </div>
      {/* tab Single color / Color scale */}
      <div style={abs(L.tabs, {display: 'flex', fontFamily: F.roboto, fontSize: 14.5, fontWeight: 500})}>
        {['Single color', 'Color scale'].map((t, i) => (
          <div key={t} style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: i === (scale ? 1 : 0) ? GREEN : SUB, position: 'relative'}}>
            {t}
            {i === (scale ? 1 : 0) && <div style={{position: 'absolute', left: 18, right: 18, bottom: 0, height: 3, borderRadius: '3px 3px 0 0', background: GREEN}} />}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: panel.x + 20, width: panel.w - 40, top: L.tabs.y + L.tabs.h, height: 1, background: '#e1e3e1'}} />
      {label(L.rangeLabel, 'Apply to range', {fontSize: 14.5, fontWeight: 500, color: TXT})}
      <div style={{...box(L.range, ty?.field === 'range'), justifyContent: 'space-between'}}>
        <span>
          <Field text={rangeText} caretAt={ty?.field === 'range' ? ty.caretAt : undefined} caret={ty?.caret} />
        </span>
        <GridIcon />
      </div>
      {scale && d.cond === 'Color scale' ? (
        <>
          {label(L.rulesHead, 'Format rules', {fontSize: 14.5, fontWeight: 500, color: TXT})}
          {label(L.condLabel, 'Preview', {fontSize: 12.5})}
          <div style={abs(L.cond, {borderRadius: 4, border: '1px solid #dadce0', background: `linear-gradient(90deg, #ffffff, ${d.bg})`})} />
          {[
            ['Minpoint', 'Min value', '#ffffff'],
            ['Maxpoint', 'Max value', d.bg],
          ].map(([a, b, c], k) => (
            <div key={a} style={abs({x: L.value.x, y: L.value.y + k * 48, w: L.value.w, h: 40}, {display: 'flex', alignItems: 'center', gap: 12, fontFamily: F.roboto, fontSize: 14.5, color: TXT})}>
              <span style={{width: 74, color: SUB, fontSize: 13}}>{a}</span>
              <span style={{flex: 1, border: '1px solid #747775', borderRadius: 4, height: 36, display: 'flex', alignItems: 'center', padding: '0 12px'}}>{b}</span>
              <span style={{width: 26, height: 26, borderRadius: 13, background: c, border: '1px solid #c4c7c5'}} />
            </div>
          ))}
        </>
      ) : (
        <>
        {label(L.rulesHead, 'Format rules', {fontSize: 14.5, fontWeight: 500, color: TXT})}
        {label(L.condLabel, 'Format cells if…', {fontSize: 12.5})}
        <div style={{...box(L.cond, !!P.drop), justifyContent: 'space-between'}}>
          <span>{d.cond}</span>
          <span style={{fontSize: 11, color: SUB}}>▼</span>
        </div>
        {hasValue && (
          <div style={{...box(L.value, ty?.field === 'value'), color: valueText ? TXT : '#80868b'}}>
            {valueText || ty?.field === 'value' ? <Field text={valueText} caretAt={ty?.field === 'value' ? ty.caretAt : undefined} caret={ty?.caret} /> : 'Value or formula'}
          </div>
        )}
        {label(L.styleLabel, 'Formatting style', {fontSize: 12.5})}
        <div style={abs(L.style, {background: d.bg, borderRadius: '4px 4px 0 0', border: '1px solid #dadce0', borderBottom: 'none', display: 'flex', alignItems: 'center', padding: '0 10px', fontFamily: F.roboto, fontSize: 14.5, color: TXT})}>Default</div>
        <div style={abs(L.tools, {border: '1px solid #dadce0', borderRadius: '0 0 4px 4px', display: 'flex', alignItems: 'center', gap: 14, padding: '0 12px', fontFamily: F.roboto, fontSize: 15, color: SUB})}>
          <b>B</b>
          <i>I</i>
          <u>U</u>
          <s>S</s>
          <span>
            A<span style={{fontSize: 9}}>▾</span>
          </span>
        </div>
        <div style={abs(L.fill, {display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 4, background: P.palette ? '#e1e5ea' : 'transparent'})}>
          <Bucket color={d.bg} />
          <span style={{fontSize: 9, color: SUB}}>▾</span>
        </div>
        </>
      )}
      {/* Cancel / Done */}
      <div style={abs(L.cancel, {border: '1px solid #747775', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.roboto, fontSize: 14.5, fontWeight: 500, color: GREEN, background: btnPress('cancel') ? '#e6f4ea' : '#fff'})}>Cancel</div>
      <div style={abs(L.done, {borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.roboto, fontSize: 14.5, fontWeight: 500, color: '#fff', background: btnPress('done') ? '#0d5223' : GREEN})}>Done</div>
      <div style={{position: 'absolute', left: panel.x, width: panel.w, top: L.divider, height: 1, background: '#e1e3e1'}} />
      <div style={abs(L.add, {display: 'flex', alignItems: 'center', gap: 12, padding: '0 6px', borderRadius: 18, fontFamily: F.roboto, fontSize: 14.5, fontWeight: 500, color: GREEN, background: btnPress('add') ? '#e6f4ea' : 'transparent'})}>
        <span style={{fontSize: 20, fontWeight: 400}}>+</span>
        Add another rule
      </div>

      {/* popup daftar kondisi */}
      {P.drop &&
        (() => {
          const r = cfDropRect(L);
          return (
            <div style={{...abs(r, {...POP, padding: '6px 0'}), opacity: P.drop.p, transform: `translateY(${(1 - out(P.drop.p)) * -6}px)`}}>
              {CF_CONDS.map((c) => (
                <div key={c} style={{height: CF_ITEM, display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: 14.5, color: TXT, background: P.drop!.hover === c ? '#e8eaed' : c === d.cond ? '#f1f3f4' : 'transparent', fontWeight: P.drop!.hover === c ? 500 : 400}}>
                  {c}
                </div>
              ))}
            </div>
          );
        })()}

      {/* palet warna isi */}
      {P.palette &&
        (() => {
          const r = cfPaletteRect(L);
          return (
            <div style={{...abs(r, POP), opacity: P.palette.p, transform: `translateY(${(1 - out(P.palette.p)) * -6}px)`}}>
              <div style={{position: 'absolute', left: SW.pad, top: 9, fontSize: 13, fontWeight: 500, color: SUB}}>Fill color</div>
              {CF_SWATCHES.map((row, ri) =>
                row.map((c, ci) => {
                  const hov = P.palette!.hover === c;
                  return (
                    <div key={c} style={{position: 'absolute', left: SW.pad + ci * SW.cell + 3, top: SW.head + ri * SW.cell + 3, width: SW.cell - 6, height: SW.cell - 6, borderRadius: '50%', background: c, boxSizing: 'border-box', border: c === '#ffffff' ? '1px solid #c4c7c5' : 'none', boxShadow: hov ? `0 0 0 3px #fff, 0 0 0 5px ${BLUE}` : 'none', transform: hov ? 'scale(1.12)' : undefined}} />
                  );
                }),
              )}
            </div>
          );
        })()}
    </div>
  );
};
