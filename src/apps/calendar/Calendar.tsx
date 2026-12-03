import type {CSSProperties} from 'react';
import {F, useRt} from '../../core/context';
import {backOut, clamp, prog} from '../../core/ease';
import type {AppDef} from '../../core/types';
import {CHIP_H, TOP_H, WEEKDAY_H, calState, cellOf, chipRect, grid, popRect, type CalCfg} from './state';

const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({position: 'absolute', left: x, top: y, width: w, height: h, ...extra});

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const BLUE = '#3367d6';
const jam = (s: string) => s.replace(':', '.');

/** Google Calendar tampilan bulan (tiruan): bilah atas, kepala hari, grid, chip agenda, kartu detail agenda. */
export const CalendarApp = ({app, w, h}: {app: AppDef; w: number; h: number}) => {
  const {rt, f} = useRt();
  const cfg = app.cfg as CalCfg;
  const st = calState(cfg, rt.evs, app.id, f);
  const g = grid(cfg, w, h);
  const first = new Date(Date.UTC(cfg.year, cfg.month, 1)).getUTCDay();
  const days = new Date(Date.UTC(cfg.year, cfg.month + 1, 0)).getUTCDate();
  const prevDays = new Date(Date.UTC(cfg.year, cfg.month, 0)).getUTCDate();
  const cells = Array.from({length: g.rows * 7}, (_, i) => {
    const d = i - first + 1;
    return d < 1 ? {d: prevDays + d, out: true} : d > days ? {d: d - days, out: true} : {d, out: false};
  });
  const open = st.open;
  const openEv = open ? st.events.find((e) => e.n === open.n) : undefined;
  const pr = open ? popRect(cfg, st, open.n, w, h) : null;
  const popP = open ? backOut(clamp(open.p)) : 0;

  return (
    <div style={{position: 'relative', width: w, height: h, background: '#fff', overflow: 'hidden', fontFamily: F.roboto}}>
      {/* bilah atas */}
      <div style={abs(0, 0, w, TOP_H, {borderBottom: '1px solid #dadce0', background: '#fff'})}>
        <div style={abs(16, 18, 36, 40, {color: '#5f6368', fontSize: 26, lineHeight: '40px'})}>≡</div>
        <div style={abs(62, 14, 120, 48, {display: 'flex', alignItems: 'center', gap: 8, fontSize: 22, color: '#5f6368'})}>
          <div style={{width: 30, height: 30, borderRadius: 6, background: BLUE, color: '#fff', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>31</div>
          Calendar
        </div>
        <div style={abs(212, 18, 88, 40, {border: '1px solid #dadce0', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, color: '#3c4043', fontWeight: 500})}>Today</div>
        <div style={abs(314, 18, 40, 40, {color: '#5f6368', fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'})}>‹</div>
        <div style={abs(350, 18, 40, 40, {color: '#5f6368', fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'})}>›</div>
        <div style={abs(396, 16, 240, 44, {display: 'flex', alignItems: 'center', fontSize: 24, color: '#3c4043'})}>{MONTHS[cfg.month]} {cfg.year}</div>
        {/* chip kalender + jumlah agenda */}
        <div style={abs(w - 330, 16, 310, 44, {border: '1px solid #dadce0', borderRadius: 22, background: '#f8f9fa', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', boxSizing: 'border-box', fontSize: 16, color: '#3c4043'})}>
          <div style={{width: 14, height: 14, borderRadius: 3, background: BLUE}} />
          <span style={{fontWeight: 500}}>{cfg.name}</span>
          <span style={{color: '#5f6368'}}>· {st.events.length} agenda</span>
        </div>
      </div>
      {/* kepala hari */}
      {DAYS.map((d, i) => (
        <div key={d} style={abs(i * g.cw, TOP_H, g.cw, WEEKDAY_H, {display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 500, letterSpacing: 0.8, color: '#70757a', borderLeft: i ? '1px solid #dadce0' : 'none', boxSizing: 'border-box'})}>{d}</div>
      ))}
      {/* sel hari */}
      {cells.map((c, i) => (
        <div key={i} style={abs((i % 7) * g.cw, g.y + Math.floor(i / 7) * g.ch, g.cw, g.ch, {borderTop: '1px solid #dadce0', borderLeft: i % 7 ? '1px solid #dadce0' : 'none', boxSizing: 'border-box'})}>
          <div style={abs(0, 6, g.cw, 24, {display: 'flex', justifyContent: 'center', fontSize: 13, color: c.out ? '#9aa0a6' : '#3c4043'})}>{c.d}</div>
        </div>
      ))}
      {/* chip agenda */}
      {st.events.map((e) => {
        const cr = chipRect(cfg, st, e.n, w, h);
        if (!cr || !cellOf(cfg, e.date)) return null;
        const fl = 1 - prog(f, e.movedAt, 50);
        const moved = e.movedAt > -9000 && fl > 0;
        return (
          <div
            key={e.n}
            style={{
              ...abs(cr.x, cr.y, cr.w, CHIP_H, {borderRadius: 5, background: BLUE, color: '#fff', fontSize: 11.5, display: 'flex', alignItems: 'center', gap: 4, padding: '0 6px', boxSizing: 'border-box', whiteSpace: 'nowrap', overflow: 'hidden'}),
              boxShadow: moved ? `0 0 0 ${2 + 3 * fl}px rgba(255,214,102,${0.95 * fl})` : 'none',
              zIndex: moved ? 3 : 1,
            }}
          >
            <span style={{fontWeight: 700}}>{jam(e.start)}</span>
            <span style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>{e.title.replace(/^Kelas /, '').replace(/ \(Batch \d+\)$/, '')}</span>
          </div>
        );
      })}
      {/* kartu detail agenda */}
      {open && openEv && pr && (
        <div style={{...abs(pr.x, pr.y, pr.w, pr.h, {background: '#fff', borderRadius: 14, boxShadow: '0 12px 36px rgba(60,64,67,0.35), 0 0 0 1px rgba(60,64,67,0.08)', zIndex: 8, boxSizing: 'border-box', padding: '22px 26px'}), opacity: clamp(open.p), transform: `translateY(${(1 - clamp(popP, 0, 1)) * 14}px)`}}>
          <div style={{display: 'flex', gap: 14, alignItems: 'flex-start'}}>
            <div style={{width: 16, height: 16, borderRadius: 4, background: BLUE, marginTop: 8, flex: 'none'}} />
            <div>
              <div style={{fontSize: 24, lineHeight: '30px', color: '#202124'}}>{openEv.title}</div>
              <div style={{fontSize: 15, color: '#3c4043', marginTop: 8}}>{DAYS_LONG[new Date(openEv.date + 'T00:00:00Z').getUTCDay()]}, {+openEv.date.slice(8)} {MONTHS[+openEv.date.slice(5, 7) - 1]}</div>
              <div style={{fontSize: 22, color: '#202124', fontWeight: 500, marginTop: 6}}>{jam(openEv.start)} – {jam(openEv.end)}</div>
            </div>
          </div>
          <div style={{display: 'flex', gap: 14, alignItems: 'center', marginTop: 18, fontSize: 15, color: '#3c4043'}}>
            <span style={{width: 16, textAlign: 'center', color: '#5f6368'}}>⌖</span>
            {openEv.loc}
          </div>
          <div style={{display: 'flex', gap: 14, alignItems: 'center', marginTop: 12, fontSize: 15, color: '#3c4043'}}>
            <span style={{width: 16, textAlign: 'center', color: '#5f6368'}}>▣</span>
            {cfg.name}
          </div>
        </div>
      )}
    </div>
  );
};
