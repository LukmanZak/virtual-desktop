import type {ReactNode} from 'react';
import {ChromeBar, ChromeContent} from '../apps/chrome/Chrome';
import {NATIVE_TITLE_H} from '../apps/chrome/layout';
import {appModules} from '../apps/registry';
import {F, useRt} from '../core/context';
import {backOut, prog} from '../core/ease';
import type {Ev, WindowDef} from '../core/types';

export interface WinState {
  visible: boolean;
  p: number; // 0..1 progres buka (atau tutup)
  closing: boolean;
  z: number;
  focused: boolean;
  openedAt: number;
}

/** Keadaan jendela dari kejadian open/close/focus. */
export const winState = (win: WindowDef, evs: Ev[], f: number, all: WindowDef[]): WinState => {
  let visible = false;
  let p = 0;
  let closing = false;
  let openedAt = -999;
  const lastTouch = new Map<string, number>();
  for (const e of evs) {
    if (e.t > f) break;
    if (e.k === 'open' || e.k === 'focus') lastTouch.set(e.win, e.t);
    if (e.win !== win.id) continue;
    if (e.k === 'open') {
      visible = true;
      closing = false;
      p = prog(f, e.t, e.d);
      openedAt = e.t;
    } else if (e.k === 'close') {
      closing = true;
      p = 1 - prog(f, e.t, e.d);
      if (f >= e.t + e.d) visible = false;
    }
  }
  const order = all.filter((w) => lastTouch.has(w.id)).sort((a, b) => lastTouch.get(a.id)! - lastTouch.get(b.id)!);
  const idx = order.findIndex((w) => w.id === win.id);
  const focused = idx === order.length - 1;
  return {visible, p, closing, z: 10 + (idx < 0 ? 0 : idx), focused, openedAt};
};

const Lights = ({on}: {on: boolean}) => (
  <div style={{position: 'absolute', left: 16, top: 14, display: 'flex', gap: 8}}>
    {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
      <div key={c} style={{width: 12, height: 12, borderRadius: 6, background: on ? c : '#c9c9cc', boxShadow: on ? 'inset 0 0 0 0.5px rgba(0,0,0,0.2)' : 'none'}} />
    ))}
  </div>
);

export const Win = ({win}: {win: WindowDef}) => {
  const {rt, f} = useRt();
  const s = winState(win, rt.evs, f, rt.ep.windows);
  if (!s.visible) return null;
  const e = s.closing ? s.p : backOut(Math.min(1, s.p));
  const scale = 0.9 + 0.1 * Math.min(1, e);
  const opacity = Math.min(1, s.p * 1.6);
  let body: ReactNode;
  if (win.kind === 'chrome') {
    body = (
      <>
        <ChromeBar win={win} />
        <Lights on={s.focused} />
        <ChromeContent win={win} />
      </>
    );
  } else {
    const app = rt.ep.apps.find((a) => a.id === win.app)!;
    const mod = appModules[app.type];
    const ar = rt.appRect(app.id);
    body = (
      <>
        <div style={{position: 'absolute', left: 0, top: 0, width: win.rect.w, height: NATIVE_TITLE_H, background: 'linear-gradient(#f4f4f4,#e6e6e8)', borderBottom: '1px solid #cfcfd2', fontFamily: F.ui, fontSize: 13.5, fontWeight: 600, color: s.focused ? '#333' : '#999', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{win.title}</div>
        <Lights on={s.focused} />
        <div style={{position: 'absolute', left: 0, top: NATIVE_TITLE_H, width: ar.w, height: ar.h}}>
          <mod.Component app={app} w={ar.w} h={ar.h} />
        </div>
      </>
    );
  }
  return (
    <div
      style={{
        position: 'absolute',
        left: win.rect.x,
        top: win.rect.y,
        width: win.rect.w,
        height: win.rect.h,
        zIndex: s.z,
        borderRadius: 12,
        overflow: 'hidden',
        background: '#fff',
        boxShadow: s.focused ? '0 22px 60px rgba(0,0,0,0.45), 0 0 0 1px rgba(0,0,0,0.28)' : '0 10px 30px rgba(0,0,0,0.3), 0 0 0 1px rgba(0,0,0,0.2)',
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: '50% 100%',
      }}
    >
      {body}
    </div>
  );
};
