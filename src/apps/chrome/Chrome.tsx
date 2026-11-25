import {staticFile} from 'remotion';
import {F, useRt} from '../../core/context';
import {prog} from '../../core/ease';
import type {Ev, WindowDef} from '../../core/types';
import {appModules} from '../registry';
import {CHROME_H, TAB_STEP, TAB_W, TAB_X0} from './layout';

export interface ChromeState {
  visible: string[]; // id app pada tab yang sudah terbuka (urut definisi)
  active: string;
  switchedAt: number;
}

export const chromeState = (win: WindowDef, evs: Ev[], f: number): ChromeState => {
  const tabs = win.tabs ?? [];
  const first = tabs[0]?.app ?? '';
  const seen = new Set<string>([first]);
  let active = first;
  let switchedAt = -999;
  for (const e of evs) {
    if (e.k === 'tab' && e.win === win.id && e.t <= f) {
      seen.add(e.app as string);
      active = e.app as string;
      switchedAt = e.t;
    }
  }
  return {visible: tabs.filter((t) => seen.has(t.app)).map((t) => t.app), active, switchedAt};
};

export const ChromeBar = ({win}: {win: WindowDef}) => {
  const {rt, f} = useRt();
  const st = chromeState(win, rt.evs, f);
  const tabs = win.tabs ?? [];
  const activeTab = tabs.find((t) => t.app === st.active)!;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: win.rect.w, height: CHROME_H, background: '#dee1e6', fontFamily: F.roboto}}>
      {tabs.map((t, i) => {
        if (!st.visible.includes(t.app)) return null;
        const isActive = t.app === st.active;
        const born = prog(f, rt.evs.find((e) => e.k === 'tab' && e.win === win.id && e.app === t.app)?.t ?? 0, 8);
        return (
          <div
            key={t.app}
            style={{
              position: 'absolute',
              left: TAB_X0 + i * TAB_STEP,
              top: 6,
              width: TAB_W,
              height: 34,
              borderRadius: '10px 10px 0 0',
              background: isActive ? '#fff' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '0 14px',
              fontSize: 13,
              color: isActive ? '#202124' : '#5f6368',
              opacity: i === 0 ? 1 : born,
              boxSizing: 'border-box',
            }}
          >
            <img src={staticFile(`logos/${t.icon}`)} style={{width: 16, height: 16, objectFit: 'contain'}} />
            <span style={{flex: 1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis'}}>{t.title}</span>
            <span style={{color: '#5f6368', fontSize: 15}}>×</span>
          </div>
        );
      })}
      {/* toolbar */}
      <div style={{position: 'absolute', left: 0, top: 40, width: win.rect.w, height: 44, background: '#fff', borderBottom: '1px solid #dadce0'}} />
      <div style={{position: 'absolute', left: 16, top: 46, display: 'flex', gap: 20, fontSize: 18, color: '#5f6368', lineHeight: '32px'}}>
        <span>←</span>
        <span>→</span>
        <span>⟳</span>
      </div>
      <div style={{position: 'absolute', left: 150, top: 46, width: win.rect.w - 150 - 120, height: 32, borderRadius: 16, background: '#f1f3f4', display: 'flex', alignItems: 'center', padding: '0 16px', gap: 10, fontSize: 14, color: '#202124'}}>
        <span style={{fontSize: 12, color: '#5f6368'}}>🔒</span>
        <span>{activeTab.url}</span>
      </div>
      <div style={{position: 'absolute', right: 20, top: 48, width: 28, height: 28, borderRadius: 14, background: '#7e57c2', color: '#fff', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>G</div>
      <div style={{position: 'absolute', right: 60, top: 46, fontSize: 18, color: '#5f6368', lineHeight: '32px'}}>⋮</div>
    </div>
  );
};

export const ChromeContent = ({win}: {win: WindowDef}) => {
  const {rt, f} = useRt();
  const st = chromeState(win, rt.evs, f);
  const app = rt.ep.apps.find((a) => a.id === st.active)!;
  const mod = appModules[app.type];
  const ar = rt.appRect(app.id);
  const fade = 0.25 + 0.75 * prog(f, st.switchedAt, 6);
  return (
    <div style={{position: 'absolute', left: 0, top: CHROME_H, width: ar.w, height: ar.h, opacity: st.switchedAt < 0 ? 1 : fade}}>
      <mod.Component app={app} w={ar.w} h={ar.h} />
    </div>
  );
};
