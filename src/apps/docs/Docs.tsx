import {staticFile} from 'remotion';
import {F, useRt} from '../../core/context';
import type {AppDef, Ev} from '../../core/types';
import {LaporanPage} from './LaporanPage';
import {ReportCard} from './ReportCard';
import {pageRect, type DocsCfg} from './layout';
import {LAP, isLaporanCfg, laporanState, type LaporanDocsCfg} from './laporan';

export const docsMarks = (evs: Ev[], appId: string, f: number): string[] => {
  const out: string[] = [];
  for (const e of evs) if (e.app === appId && e.k === 'docs.mark' && f >= e.t && f < e.t + e.d) out.push(...e.keys);
  return out;
};

export const DocsApp = ({app, w, h}: {app: AppDef; w: number; h: number}) => {
  const {rt, f} = useRt();
  const cfg = app.cfg as DocsCfg | LaporanDocsCfg;
  const lap = isLaporanCfg(cfg) ? cfg : null;
  const marks = docsMarks(rt.evs, app.id, f);
  const lapView = laporanState(rt.evs, app.id, f);
  const pr = pageRect(w, lap ? LAP.h : undefined);
  const menu = cfg.menus;
  return (
    <div style={{position: 'relative', width: w, height: h, background: '#f9fbfd', overflow: 'hidden'}}>
      <img src={staticFile('logos/docs.svg')} style={{position: 'absolute', left: 18, top: 13, width: 25, height: 34}} />
      <div style={{position: 'absolute', left: 58, top: 10, fontFamily: F.roboto, fontSize: 18, color: '#1f1f1f', lineHeight: '26px'}}>{cfg.title}</div>
      <div style={{position: 'absolute', left: 58, top: 36, fontFamily: F.roboto, fontSize: 12, color: '#5f6368', display: 'flex', gap: 14}}>
        <span>★</span>
        <span>Saved to Drive</span>
      </div>
      <div style={{position: 'absolute', left: w - 214, top: 12, width: 112, height: 36, borderRadius: 18, background: '#c2e7ff', color: '#001d35', fontFamily: F.roboto, fontWeight: 500, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Share</div>
      <div style={{position: 'absolute', left: w - 84, top: 12, width: 36, height: 36, borderRadius: 18, background: '#7e57c2', color: '#fff', fontFamily: F.roboto, fontWeight: 500, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>G</div>
      {menu.reduce<{x: number; node: JSX.Element[]}>(
        (acc, m) => {
          const mw = Math.round(m.length * 7.6 + 26);
          acc.node.push(
            <div key={m} style={{position: 'absolute', left: acc.x, top: 62, width: mw, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.roboto, fontSize: 13.5, color: '#1f1f1f'}}>
              {m}
            </div>,
          );
          acc.x += mw;
          return acc;
        },
        {x: 10, node: []},
      ).node}
      <div style={{position: 'absolute', left: 12, top: 94, width: w - 24, height: 40, borderRadius: 20, background: '#edf2fa', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 22, fontFamily: F.roboto, fontSize: 13, color: '#444746'}}>
        <span>100% ▾</span>
        <span>Normal text ▾</span>
        <span>Arial ▾</span>
        <span>11</span>
        <b>B</b>
        <i>I</i>
        <u>U</u>
        <span style={{borderBottom: '3px solid #1a73e8'}}>A</span>
      </div>
      {/* kanvas halaman (laporan: bisa digulir ke atas di bawah bilah alat) */}
      {lap ? (
        <div style={{position: 'absolute', left: 0, top: 134, width: w, height: h - 134, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: pr.x, top: pr.y - 134 - lapView.scroll, width: pr.w, height: pr.h, boxShadow: '0 0 0 1px #dadce0, 0 2px 10px rgba(0,0,0,0.12)'}}>
            <LaporanPage data={lap.data} view={{...lapView, marks}} />
          </div>
        </div>
      ) : (
        <div style={{position: 'absolute', left: pr.x, top: pr.y, width: pr.w, height: pr.h, boxShadow: '0 0 0 1px #dadce0, 0 2px 10px rgba(0,0,0,0.12)'}}>
          <ReportCard cfg={cfg as DocsCfg} values={null} mark={marks} />
        </div>
      )}
    </div>
  );
};
