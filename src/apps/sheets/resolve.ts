import type {AppDef, Ev, Rect} from '../../core/types';
import {parseRange} from '../../engine/a1';
import {
  cellPopupItemRect,
  cellRectL,
  datePickDayRect,
  dialogOkRect,
  dialogRect,
  dropdownItemRect,
  formulaInputRect,
  layoutFor,
  menuItems,
  nameBoxRect,
  objectRectL,
  panelRect,
  subItemRect,
  tabCfg,
  tabRect,
  type SheetCfg,
} from './layout';
import {sheetState} from './state';

export interface ResolveCtx {
  evs: Ev[];
  f: number;
  locale: 'id' | 'en';
  w: number;
  h: number;
}

const up = (r: Rect, dy: number): Rect => ({...r, y: r.y - dy});

/**
 * Rect (koordinat lokal konten aplikasi) untuk target 'sheets:<ref>'. Sel, objek, dan popup mengikuti
 * tab aktif dan posisi gulir pada frame ctx.f.
 */
export const sheetsResolve = (ref: string, app: AppDef, ctx: ResolveCtx): Rect | null => {
  const cfg = app.cfg as SheetCfg;
  const lay = layoutFor(cfg.skin);
  const st = sheetState(cfg, ctx.evs, app.id, ctx.f);
  const tc = tabCfg(cfg, st.tab);
  if (/^\$?[A-Za-z]{1,3}\d+(:[A-Za-z]{1,3}\d+)?$/.test(ref) && parseRange(ref)) return up(cellRectL(tc, ref), st.scroll);
  const [what, a, b, c] = ref.split(':');
  const custom = st.customMenu;
  switch (what) {
    case 'formula':
      return formulaInputRect(cfg, ctx.w);
    case 'formulatext': {
      const r = formulaInputRect(cfg, ctx.w);
      return {...r, w: 520};
    }
    case 'dialogbox':
      return dialogRect(ctx.w, ctx.h);
    case 'panel':
      return panelRect(cfg, ctx.w, ctx.h);
    case 'panelhead': {
      const r = panelRect(cfg, ctx.w, ctx.h);
      return {...r, h: 380};
    }
    case 'title':
      return {x: 0, y: 0, w: 700, h: lay.menuY};
    case 'newtab':
      return {x: 12, y: ctx.h - lay.tabsH, w: 40, h: lay.tabsH};
    case 'namebox':
      return nameBoxRect(cfg);
    case 'grid':
      return {x: lay.rowHdrW, y: lay.bodyY, w: ctx.w - lay.rowHdrW, h: ctx.h - lay.bodyY - lay.tabsH};
    case 'menubar':
      return {x: 0, y: lay.menuY, w: ctx.w, h: lay.menuH};
    case 'menu': {
      const m = menuItems(cfg, custom).find((x) => x.label === a);
      return m ? {x: m.x, y: lay.menuY, w: m.w, h: lay.menuH} : null;
    }
    case 'item':
      return dropdownItemRect(cfg, a, b, custom);
    case 'sub':
      return subItemRect(cfg, a, b, c, custom);
    case 'tab':
      return tabRect(cfg, ctx.h, a);
    case 'dialog':
      return dialogOkRect(ctx.w, ctx.h);
    case 'tabbar':
      return {x: 0, y: ctx.h - lay.tabsH, w: 780, h: lay.tabsH};
    case 'handle': {
      const r = up(cellRectL(tc, a), st.scroll);
      return {x: r.x + r.w - 6, y: r.y + r.h - 6, w: 10, h: 10};
    }
    case 'obj': {
      const o = tc.tab?.objects?.find((x) => x.id === a);
      return o ? up(objectRectL(tc, o), st.scroll) : null;
    }
    case 'dp': {
      // dp:<ref>:<tanggal> = kotak tanggal di kalender kecil (hari pertama: kejadian sheet.datepick terakhir)
      const ev = ctx.evs.filter((e) => e.k === 'sheet.datepick' && e.app === app.id && e.ref === a && e.t <= ctx.f + 30).pop();
      return up(datePickDayRect(tc, a, ev?.first ?? 0, Number(b)), st.scroll);
    }
    case 'ddopt': {
      // pilihan popup dropdown sel dengan daftar dari kejadian (bukan dari konfigurasi tab)
      const ev = ctx.evs.filter((e) => e.k === 'sheet.dropdown' && e.app === app.id && e.ref === a && e.t <= ctx.f + 30).pop();
      const options: string[] = tc.tab?.dropdowns?.[a] ?? ev?.options ?? [];
      return options.includes(b) ? up(cellPopupItemRect(tc, a, options, b), st.scroll) : null;
    }
    case 'ddi': {
      const options = tc.tab?.dropdowns?.[a];
      return options ? up(cellPopupItemRect(tc, a, options, b), st.scroll) : null;
    }
  }
  return null;
};
