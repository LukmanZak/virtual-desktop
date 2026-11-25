import type {CSSProperties} from 'react';
import {F} from '../../core/context';
import {backOut, clamp, out, prog} from '../../core/ease';
import {RAIL_W, TRIG, authButton, authRect, type AuthStep, type ScriptCfg, type ScriptState} from './state';

const abs = (x: number, y: number, w: number, h: number, extra: CSSProperties = {}): CSSProperties => ({position: 'absolute', left: x, top: y, width: w, height: h, ...extra});

const HEAD = ['Event', 'Function', 'Deployment', 'Last run', 'Error rate'];

/** Halaman Triggers: tabel pemicu (muncul satu baris setelah pasangJadwal dijalankan) dan tombol Add Trigger. */
export const TriggersPage = ({st, w, h, f}: {st: ScriptState; w: number; h: number; f: number}) => {
  const colX = TRIG.cols.reduce<number[]>((a, c, i) => [...a, i === 0 ? TRIG.x : a[i - 1] + TRIG.cols[i - 1]], []);
  const tableW = TRIG.cols.reduce((a, c) => a + c, 0);
  return (
    <div style={abs(RAIL_W, 0, w - RAIL_W, h, {background: '#fff', zIndex: 5, fontFamily: F.roboto})}>
      <div style={abs(32, 34, 400, 40, {fontSize: 26, color: '#202124', lineHeight: '40px'})}>Triggers</div>
      <div style={abs(32, 78, 560, 24, {fontSize: 14, color: '#5f6368'})}>My triggers</div>
      <div style={abs(TRIG.x - RAIL_W, TRIG.headY, tableW, 44, {borderBottom: '1px solid #dadce0', background: '#f8f9fa'})} />
      {HEAD.map((t, i) => (
        <div key={t} style={abs(colX[i] - RAIL_W + 16, TRIG.headY, TRIG.cols[i], 44, {display: 'flex', alignItems: 'center', fontSize: 13, fontWeight: 500, color: '#5f6368'})}>{t}</div>
      ))}
      {st.triggers.length === 0 && <div style={abs(TRIG.x - RAIL_W + 16, TRIG.rowY + 18, 520, 30, {fontSize: 15, color: '#80868b'})}>No triggers set up yet.</div>}
      {st.triggers.map((tr, i) => {
        const p = out(prog(f, tr.at, 14));
        const y = TRIG.rowY + i * TRIG.rowH;
        const cells = [tr.desc, tr.fn, 'Head', 'Never', '-'];
        return (
          <div key={i} style={abs(TRIG.x - RAIL_W, y, tableW, TRIG.rowH, {borderBottom: '1px solid #eceff1', background: `rgba(194,231,255,${0.55 * (1 - prog(f, tr.at + 10, 40))})`, opacity: p, transform: `translateY(${(1 - p) * 12}px)`})}>
            {cells.map((c, ci) => (
              <div key={ci} style={abs(colX[ci] - TRIG.x + 16, 0, TRIG.cols[ci] - 20, TRIG.rowH, {display: 'flex', alignItems: 'center', fontSize: 14, color: '#202124', fontFamily: ci === 1 ? F.mono : F.roboto, whiteSpace: 'nowrap', overflow: 'hidden'})}>{c}</div>
            ))}
          </div>
        );
      })}
      <div style={abs(w - 250 - RAIL_W, h - 110, 200, 58, {borderRadius: 16, background: '#0b57d0', color: '#fff', fontSize: 16, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0 4px 12px rgba(11,87,208,0.35)'})}>
        <span style={{fontSize: 22}}>+</span> Add Trigger
      </div>
    </div>
  );
};

const PERMS = ['See, edit, create, and delete all your Google Sheets spreadsheets', 'See, edit, create, and delete all of your Google Drive files', 'See, edit, create, and delete all your Google Docs documents', 'Send email as you'];

/** Dialog izin akses dua langkah: "Authorization required" lalu daftar izin dengan tombol Allow. */
export const AuthDialog = ({cfg, step, p, w, h}: {cfg: ScriptCfg; step: AuthStep; p: number; w: number; h: number}) => {
  const r = authRect(w, step);
  const b = authButton(w, step);
  const pop = backOut(clamp(p));
  return (
    <div style={abs(0, 0, w, h, {background: `rgba(32,33,36,${0.5 * p})`, zIndex: 30, fontFamily: F.roboto})}>
      <div style={{...abs(r.x, r.y, r.w, r.h), background: '#fff', borderRadius: 28, boxShadow: '0 18px 60px rgba(0,0,0,0.4)', opacity: p, transform: `translateY(${(1 - clamp(pop, 0, 1)) * 26}px) scale(${0.95 + 0.05 * clamp(pop, 0, 1.05)})`}}>
        {step === 'review' ? (
          <>
            <div style={abs(32, 32, r.w - 64, 36, {fontSize: 26, color: '#1f1f1f'})}>Authorization required</div>
            <div style={abs(32, 96, r.w - 64, 80, {fontSize: 16, lineHeight: '26px', color: '#444746'})}>This app needs authorization to run. You will review what it can access before it can start.</div>
            <div style={abs(r.w - 28 - 200 - 110 - 8, r.h - 28 - 46, 110, 46, {display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 500, color: '#0b57d0'})}>Cancel</div>
          </>
        ) : (
          <>
            <div style={abs(32, 28, r.w - 64, 64, {fontSize: 22, lineHeight: '30px', color: '#1f1f1f'})}>{cfg.project} wants to access your Google Account</div>
            <div style={abs(32, 100, 320, 32, {borderRadius: 16, border: '1px solid #dadce0', display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 13, color: '#444746', boxSizing: 'border-box'})}>{cfg.account ?? 'akun@kopisenja.example'}</div>
            <div style={abs(32, 148, r.w - 64, 24, {fontSize: 15, color: '#444746'})}>This will allow {cfg.project} to:</div>
            {PERMS.map((t, i) => (
              <div key={t} style={abs(32, 184 + i * 52, r.w - 64, 52, {display: 'flex', alignItems: 'center', gap: 14, fontSize: 14, lineHeight: '19px', color: '#1f1f1f', borderTop: '1px solid #eceff1'})}>
                <div style={{width: 20, height: 20, flex: 'none', borderRadius: 10, background: '#e8f0fe', color: '#0b57d0', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
                {t}
              </div>
            ))}
            <div style={abs(r.w - 28 - 110 - 100 - 8, r.h - 28 - 46, 100, 46, {display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 500, color: '#0b57d0'})}>Cancel</div>
          </>
        )}
        <div style={abs(b.x - r.x, b.y - r.y, b.w, b.h, {borderRadius: 23, background: '#0b57d0', color: '#fff', fontSize: 15, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center'})}>{step === 'review' ? 'Review permissions' : 'Allow'}</div>
      </div>
    </div>
  );
};
