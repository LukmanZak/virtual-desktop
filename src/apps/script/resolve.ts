import type {AppDef, Rect} from '../../core/types';
import type {ResolveCtx} from '../sheets/resolve';
import {LOG_H, MAIN_X, TOOLBAR_H, TRIG, authButton, authRect, linesRect, scriptState, type ScriptCfg} from './state';

/**
 * Target 'script:<ref>': 'line:N', 'lines:A:B', 'run', 'save', 'fn', 'log' (lebar penuh), 'logl' (irisan kiri), 'toolbar'; rel kiri 'rail:editor' / 'rail:triggers';
 * halaman Triggers 'trigtable', 'trigl' (irisan kiri, sempit), 'trigrow', 'trigadd'; dialog izin 'authbox', 'auth:ok' (tombol pada langkah aktif). Koordinat lokal.
 */
export const scriptResolve = (ref: string, app: AppDef, ctx: ResolveCtx): Rect | null => {
  const cfg = app.cfg as ScriptCfg;
  const [what, a, b] = ref.split(':');
  const st = scriptState(cfg, ctx.evs, app.id, ctx.f);
  const scroll = st.scroll;
  const trigW = TRIG.cols[0] + TRIG.cols[1];
  switch (what) {
    case 'line':
      return linesRect(+a, +a, scroll, ctx.w);
    case 'lines':
      return linesRect(+a, +b, scroll, ctx.w);
    case 'run':
      return {x: MAIN_X + 112, y: 12, w: 96, h: 32};
    case 'save':
      return {x: MAIN_X + 16, y: 12, w: 84, h: 32};
    case 'fn':
      return {x: MAIN_X + 316, y: 12, w: 250, h: 32};
    case 'toolbar':
      return {x: MAIN_X, y: 0, w: ctx.w - MAIN_X, h: TOOLBAR_H};
    case 'log':
      return {x: MAIN_X, y: ctx.h - LOG_H, w: ctx.w - MAIN_X, h: LOG_H};
    case 'logl':
      return {x: MAIN_X, y: ctx.h - LOG_H, w: 600, h: LOG_H};
    case 'rail':
      return {x: 8, y: 70 + (a === 'triggers' ? 2 : 1) * 52, w: 40, h: 40};
    case 'trigtable':
      return {x: TRIG.x - 40, y: 34, w: trigW + 40, h: TRIG.rowY + TRIG.rowH - 34};
    case 'trigl':
      // irisan kiri tabel Triggers (kolom Event + awal kolom Function), cukup sempit untuk portrait
      return {x: TRIG.x - 8, y: TRIG.headY - 10, w: 552, h: TRIG.rowY + TRIG.rowH - TRIG.headY + 10};
    case 'trigrow':
      return {x: TRIG.x, y: TRIG.rowY, w: trigW, h: TRIG.rowH};
    case 'trigadd':
      return {x: ctx.w - 250, y: ctx.h - 110, w: 200, h: 58};
    case 'authbox':
      return authRect(ctx.w, st.auth?.step ?? 'review');
    case 'auth':
      return authButton(ctx.w, st.auth?.step ?? 'review');
  }
  return null;
};
