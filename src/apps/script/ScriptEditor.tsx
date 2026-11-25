import type {CSSProperties} from 'react';
import {staticFile} from 'remotion';
import {F, useRt} from '../../core/context';
import type {AppDef} from '../../core/types';
import {highlight} from './highlight';
import {CH, CODE_X, FILES_W, FONT, GUTTER_W, LH, LOG_H, MAIN_X, RAIL_W, TOOLBAR_H, scriptState, type ScriptCfg} from './state';
import {AuthDialog, TriggersPage} from './Triggers';

const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({position: 'absolute', left: x, top: y, width: w, height: h, ...extra});

const RAIL = ['⌂', '</>', '⏱', '≣', '⚙'];

export const ScriptApp = ({app, w, h}: {app: AppDef; w: number; h: number}) => {
  const {rt, f} = useRt();
  const cfg = app.cfg as ScriptCfg;
  const st = scriptState(cfg, rt.evs, app.id, f);
  const lines = cfg.code.split('\n');
  const edTop = TOOLBAR_H;
  const edH = h - TOOLBAR_H - LOG_H;
  const first = Math.max(0, Math.floor(st.scroll) - 1);
  const last = Math.min(lines.length - 1, Math.ceil(st.scroll + edH / LH) + 1);
  const anyMark = st.marks.length > 0;
  const inMark = (n: number) => st.marks.some((m) => n >= m.from && n <= m.to);

  return (
    <div style={{position: 'relative', width: w, height: h, background: '#fff', overflow: 'hidden', fontFamily: F.roboto}}>
      {/* rel ikon kiri */}
      <div style={abs(0, 0, RAIL_W, h, {background: '#f8f9fa', borderRight: '1px solid #dadce0'})} />
      <img src={staticFile('logos/apps-script.svg')} style={abs(11, 12, 34, 34)} />
      {RAIL.map((g, i) => {
        const on = i === (st.view === 'triggers' ? 2 : 1);
        return (
          <div key={i} style={{...abs(8, 70 + i * 52, 40, 40), borderRadius: 20, background: on ? '#d3e3fd' : 'transparent', color: on ? '#0b57d0' : '#5f6368', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18}}>
            {g}
          </div>
        );
      })}
      {/* panel berkas */}
      <div style={abs(RAIL_W, 0, FILES_W, h, {background: '#fff', borderRight: '1px solid #dadce0'})}>
        <div style={{padding: '14px 16px 6px', fontSize: 15, fontWeight: 500, color: '#202124'}}>{cfg.project}</div>
        <div style={{padding: '8px 16px 4px', fontSize: 12, color: '#5f6368', letterSpacing: 0.4}}>Files</div>
        <div style={{margin: '0 8px', padding: '8px 12px', borderRadius: 8, background: '#e8f0fe', color: '#0b57d0', fontSize: 14, fontWeight: 500}}>{cfg.file}</div>
        <div style={{padding: '14px 16px 4px', fontSize: 12, color: '#5f6368', letterSpacing: 0.4}}>Libraries</div>
        <div style={{padding: '4px 16px 4px', fontSize: 12, color: '#5f6368', letterSpacing: 0.4}}>Services</div>
      </div>

      {/* toolbar */}
      <div style={abs(MAIN_X, 0, w - MAIN_X, TOOLBAR_H, {background: '#f8f9fa', borderBottom: '1px solid #dadce0'})} />
      <div style={abs(MAIN_X + 16, 12, 84, 32, {border: '1px solid #dadce0', borderRadius: 16, background: '#fff', fontSize: 14, color: '#1f1f1f', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6})}>
        <span style={{fontSize: 15}}>▣</span> Save
      </div>
      <div style={abs(MAIN_X + 112, 12, 96, 32, {background: st.running ? '#a8c7fa' : '#0b57d0', color: st.running ? '#04285f' : '#fff', borderRadius: 16, fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6})}>
        <span>▶</span> {st.running ? 'Running' : 'Run'}
      </div>
      <div style={abs(MAIN_X + 220, 12, 84, 32, {border: '1px solid #dadce0', borderRadius: 16, background: '#fff', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1f1f1f'})}>Debug</div>
      <div style={abs(MAIN_X + 316, 12, 250, 32, {border: '1px solid #dadce0', borderRadius: 6, background: '#fff', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', color: '#1f1f1f', fontFamily: F.mono})}>
        <span>{st.fn}</span>
        <span style={{color: '#5f6368'}}>▾</span>
      </div>
      <div style={abs(w - 150, 12, 132, 32, {background: '#0b57d0', color: '#fff', borderRadius: 16, fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center'})}>Deploy ▾</div>

      {/* editor */}
      <div style={abs(MAIN_X, edTop, w - MAIN_X, edH, {overflow: 'hidden', background: '#fff'})}>
        <div style={abs(0, 0, GUTTER_W, edH, {background: '#f8f9fa', borderRight: '1px solid #e8eaed'})} />
        {/* sorotan blok */}
        {st.marks.map((m, i) => (
          <div key={`m${i}`} style={abs(0, (m.from - 1 - st.scroll) * LH, w - MAIN_X, (m.to - m.from + 1) * LH, {background: 'rgba(26,115,232,0.10)', borderLeft: '5px solid #1a73e8', opacity: m.p, boxSizing: 'border-box'})} />
        ))}
        {Array.from({length: last - first + 1}, (_, k) => {
          const i = first + k;
          if (i + 1 > st.visible + 0.001) return null;
          const frac = Math.min(1, st.visible - i);
          const y = (i - st.scroll) * LH;
          const dim = anyMark && !inMark(i + 1);
          const badge = st.marks.find((m) => m.n && m.from === i + 1);
          return (
            <div key={i} style={{...abs(0, y, w - MAIN_X, LH), opacity: (dim ? 0.38 : 1) * Math.min(1, frac * 1.6), transform: `translateX(${(1 - Math.min(1, frac * 1.6)) * -14}px)`}}>
              <div style={{...abs(0, 0, GUTTER_W - 12, LH), textAlign: 'right', fontFamily: F.mono, fontSize: 14, color: '#9aa0a6', lineHeight: `${LH}px`}}>{i + 1}</div>
              {badge && (
                <div style={{...abs(8, 3, 22, 22), borderRadius: 11, background: '#1a73e8', color: '#fff', fontFamily: F.ui, fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3}}>{badge.n}</div>
              )}
              <div style={{...abs(GUTTER_W + 14, 0, 900, LH), fontFamily: F.mono, fontSize: FONT, lineHeight: `${LH}px`, whiteSpace: 'pre'}}>
                {highlight(lines[i]).map((t, j) => (
                  <span key={j} style={{color: t.color, fontStyle: t.italic ? 'italic' : 'normal'}}>
                    {t.text}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
        {/* label blok sebagai pita di tepi kanan */}
        {st.marks
          .filter((m) => m.label)
          .map((m, i) => (
            <div key={`l${i}`} style={{...abs(GUTTER_W + 14 + CH * 47, (m.from - 1 - st.scroll) * LH + 2, 190, 24), borderRadius: 12, background: '#1a73e8', color: '#fff', fontFamily: F.ui, fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: m.p}}>
              {m.label}
            </div>
          ))}
      </div>
      {/* toast */}
      {st.toast && (
        <div style={{...abs(MAIN_X + GUTTER_W + 40, TOOLBAR_H + 14 - (1 - st.toast.p) * 10, 260, 40), background: '#323232', color: '#fff', borderRadius: 6, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: st.toast.p, zIndex: 10}}>{st.toast.text}</div>
      )}

      {/* log eksekusi */}
      <div style={abs(MAIN_X, h - LOG_H, w - MAIN_X, LOG_H, {background: '#fff', borderTop: '1px solid #dadce0'})}>
        <div style={{height: 38, background: '#f8f9fa', borderBottom: '1px solid #e8eaed', display: 'flex', alignItems: 'center', padding: '0 16px', fontSize: 14, color: '#202124', fontWeight: 500}}>Execution log</div>
        <div style={{padding: '10px 16px', fontFamily: F.mono, fontSize: 14, lineHeight: '26px', color: '#202124'}}>
          {st.logs.length === 0 && <div style={{color: '#9aa0a6'}}>Run a function to see its log here.</div>}
          {st.logs.slice(-5).map((l, i) => (
            <div key={i} style={{display: 'flex', gap: 14, opacity: Math.min(1, (f - l.at + 1) / 6)}}>
              <span style={{color: '#5f6368'}}>{clockOf(l.at, cfg.clock)}</span>
              <span style={{color: l.level === 'Error' ? '#d93025' : '#1a73e8', width: 56}}>{l.level}</span>
              <span>{l.text}</span>
            </div>
          ))}
        </div>
      </div>
      {st.view === 'triggers' && <TriggersPage st={st} w={w} h={h} f={f} />}
      {st.auth && <AuthDialog cfg={cfg} step={st.auth.step} p={st.auth.p} w={w} h={h} />}
    </div>
  );
};

/** Jam palsu yang bertambah mengikuti frame (deterministik): HH:MM:xx (HH:MM dari cfg.clock, default 09:41). */
const clockOf = (at: number, base = '09:41') => {
  const [hh, mm] = base.split(':').map(Number);
  const total = 12 + Math.floor(at / 30);
  const minutes = hh * 60 + mm + Math.floor(total / 60);
  return `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};
