import {staticFile} from 'remotion';
import {F, useRt} from '../../core/context';
import {backOut, prog} from '../../core/ease';
import type {AppDef, Ev, Rect} from '../../core/types';
import type {DocsCfg} from '../docs/layout';
import {PAGE} from '../docs/layout';
import {ReportCard} from '../docs/ReportCard';
import type {ResolveCtx} from '../sheets/resolve';

export interface DriveCfg {
  folder: string;
  parent: string;
  files: {name: string; values: Record<string, string>}[];
  report: DocsCfg;
  owner: string;
}

const NAV_W = 250;
const ROW_H = 44;
const LIST_Y = 176;

export interface DriveState {
  count: number;
  lastAdd: number; // frame ketika berkas terakhir muncul (untuk kilatan)
  preview: null | {idx: number; p: number};
}

export const driveState = (cfg: DriveCfg, evs: Ev[], appId: string, f: number): DriveState => {
  const st: DriveState = {count: 0, lastAdd: -999, preview: null};
  for (const e of evs) {
    if (e.app !== appId || e.t > f) continue;
    if (e.k === 'drive.add') {
      const p = prog(f, e.t, e.d);
      const c = Math.floor(e.from + (e.to - e.from) * p + (p >= 1 ? 1e-6 : 0));
      if (c > st.count) st.lastAdd = Math.max(st.lastAdd, e.t + Math.round(e.d * ((c - e.from) / Math.max(1, e.to - e.from))));
      st.count = Math.max(st.count, c);
    } else if (e.k === 'drive.open') st.preview = {idx: e.idx, p: prog(f, e.t, 8)};
    else if (e.k === 'drive.close') st.preview = null;
  }
  return st;
};

export const driveResolve = (ref: string, _app: AppDef, ctx: ResolveCtx): Rect | null => {
  const [what, a] = ref.split(':');
  if (what === 'file') return {x: NAV_W, y: LIST_Y + +a * ROW_H, w: ctx.w - NAV_W, h: ROW_H};
  if (what === 'namecol') return {x: NAV_W, y: LIST_Y - 40, w: 500, h: 40 + 10 * ROW_H};
  if (what === 'list') return {x: NAV_W, y: LIST_Y - 40, w: ctx.w - NAV_W, h: 40 + 10 * ROW_H};
  if (what === 'page') {
    const sc = (ctx.h - 96) / PAGE.h;
    return {x: (ctx.w - PAGE.w * sc) / 2, y: 64, w: PAGE.w * sc, h: PAGE.h * sc};
  }
  if (what === 'close') return {x: 14, y: 8, w: 40, h: 40};
  return null;
};

const PdfIcon = ({s = 22}: {s?: number}) => (
  <div style={{width: s, height: s * 1.15, borderRadius: 4, background: '#d93025', color: '#fff', fontFamily: F.ui, fontWeight: 800, fontSize: s * 0.32, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>PDF</div>
);

export const DriveApp = ({app, w, h}: {app: AppDef; w: number; h: number}) => {
  const {rt, f} = useRt();
  const cfg = app.cfg as DriveCfg;
  const st = driveState(cfg, rt.evs, app.id, f);
  const flash = prog(f, st.lastAdd, 14);
  const scale = (h - 96) / PAGE.h;
  return (
    <div style={{position: 'relative', width: w, height: h, background: '#f8fafd', overflow: 'hidden', fontFamily: F.roboto}}>
      <img src={staticFile('logos/drive.svg')} style={{position: 'absolute', left: 18, top: 12, width: 38, height: 34}} />
      <div style={{position: 'absolute', left: 68, top: 12, fontSize: 22, color: '#444746', lineHeight: '34px'}}>Drive</div>
      <div style={{position: 'absolute', left: 250, top: 8, width: Math.min(720, w - 560), height: 46, borderRadius: 23, background: '#e9eef6', color: '#5f6368', fontSize: 15, display: 'flex', alignItems: 'center', padding: '0 20px'}}>Search in Drive</div>
      <div style={{position: 'absolute', left: 18, top: 78, width: 120, height: 52, borderRadius: 16, background: '#c2e7ff', color: '#001d35', fontSize: 15, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>+ New</div>
      {['Home', 'My Drive', 'Computers', 'Shared with me'].map((t, i) => (
        <div key={t} style={{position: 'absolute', left: 12, top: 150 + i * 40, width: NAV_W - 36, height: 36, borderRadius: 18, background: i === 1 ? '#d3e3fd' : 'transparent', color: i === 1 ? '#001d35' : '#444746', fontSize: 14, fontWeight: i === 1 ? 500 : 400, display: 'flex', alignItems: 'center', padding: '0 16px'}}>{t}</div>
      ))}
      <div style={{position: 'absolute', left: NAV_W, top: 70, right: 16, bottom: 0, background: '#fff', borderRadius: '16px 16px 0 0'}}>
        <div style={{padding: '18px 24px', fontSize: 20, color: '#1f1f1f'}}>
          <span style={{color: '#5f6368'}}>{cfg.parent} </span>
          <span style={{color: '#5f6368'}}>›</span> {cfg.folder}
        </div>
        <div style={{position: 'absolute', left: 0, top: 70, right: 0, height: 40, borderBottom: '1px solid #e0e0e0', display: 'flex', alignItems: 'center', padding: '0 24px', fontSize: 14, color: '#444746', fontWeight: 500}}>
          <div style={{flex: 1}}>Name</div>
          <div style={{width: 160}}>Owner</div>
          <div style={{width: 200}}>Last modified</div>
          <div style={{width: 100}}>File size</div>
        </div>
      </div>
      {cfg.files.slice(0, st.count).map((fl, i) => {
        const isLast = i === st.count - 1;
        return (
          <div key={fl.name} style={{position: 'absolute', left: NAV_W, top: LIST_Y + i * ROW_H, width: w - NAV_W - 16, height: ROW_H, borderBottom: '1px solid #eceff1', display: 'flex', alignItems: 'center', padding: '0 24px', fontSize: 14, color: '#1f1f1f', background: isLast ? `rgba(194,231,255,${0.65 * (1 - flash)})` : 'transparent', boxSizing: 'border-box'}}>
            <div style={{flex: 1, display: 'flex', alignItems: 'center', gap: 14}}>
              <PdfIcon />
              {fl.name}.pdf
            </div>
            <div style={{width: 160, color: '#444746'}}>{cfg.owner}</div>
            <div style={{width: 200, color: '#444746'}}>9:41 AM</div>
            <div style={{width: 100, color: '#444746'}}>{38 + ((i * 7) % 11)} KB</div>
          </div>
        );
      })}

      {st.preview && (
        <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, background: `rgba(32,33,36,${0.93 * st.preview.p})`, zIndex: 20}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: w, height: 56, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', color: '#fff', fontSize: 16, opacity: st.preview.p}}>
            <span style={{fontSize: 20}}>←</span>
            <PdfIcon s={20} />
            <span>{cfg.files[st.preview.idx].name}.pdf</span>
          </div>
          <div
            style={{
              position: 'absolute',
              left: (w - PAGE.w * scale) / 2,
              top: 64,
              width: PAGE.w,
              height: PAGE.h,
              transform: `scale(${scale * (0.94 + 0.06 * backOut(st.preview.p))})`,
              transformOrigin: '0 0',
              opacity: st.preview.p,
              boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
            }}
          >
            <ReportCard cfg={cfg.report} values={cfg.files[st.preview.idx].values} />
          </div>
        </div>
      )}
    </div>
  );
};
