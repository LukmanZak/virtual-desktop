import type {AppDef, Ev, Rect} from '../../core/types';
import {parseRange} from '../../engine/a1';
import {
  cellPopupItemRect,
  cellRectL,
  commentRect,
  datePickDayRect,
  dialogOkRect,
  dialogRect,
  dropdownItemRect,
  formulaInputRect,
  linkPopRect,
  linkPopUrlRect,
  layoutFor,
  menuItems,
  nameBoxRect,
  objectRectL,
  panelRect,
  subItemRect,
  tabCfg,
  sumBarRect,
  tabRect,
  type SheetCfg,
} from './layout';
import {cfDropItemRect, cfLayout, cfPanelRect, cfSwatchRect, cfTabRect} from './cf';
import {sheetState} from './state';
import {SHARE_GENERAL, SHARE_ROLES, editHistRect, menuItemRect, permParts, protParts, shareParts, verParts} from './team';
import {FP, colFilterAnchor, condFieldRect, condFilterRect, condInputRect, condOkRect, condOptRect, ctxItemRect, ctxItemsOf, ctxSubItemRect, pvDialogCreateRect, pvDialogRect, pvFilterItemRect, pvFilterOkRect, pvFilterRect, pvLayout, pvPanelRect, pvPickItemRect, type PvSec} from './pivot';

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
    case 'sumbar':
      return sumBarRect(cfg, ctx.w, ctx.h);
    case 'comment': {
      // kartu komentar yang sedang tampil di sel `a` (sheets:comment:C1501)
      const cm = st.comments.find((x) => x.ref === a);
      const side = cm?.side ?? 'right';
      return commentRect(up(cellRectL(tc, a), st.scroll), side, Math.max(1, cm?.msgs.length ?? 1));
    }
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
    case 'linkpop':
      // linkpop:<ref> = kotak pratinjau tautan; linkurl:<ref> = baris URL di dalamnya (episode Teks)
      return up(linkPopRect(tc, a), st.scroll);
    case 'linkurl':
      return up(linkPopUrlRect(tc, a), st.scroll);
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
    // ---- pivot table (episode Pivot) ----
    case 'pvpanel':
      return pvPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH);
    case 'pvhead': {
      // bagian atas panel (judul, Range, Rows, Columns): teks terbaca saat kamera dekat
      const r = pvPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH);
      return {...r, h: Number(a) || 420};
    }
    case 'pvsec': {
      // pvsec:<Rows|Columns|Values|Filters> = judul bagian + kartunya
      const s = pvLayout(pvPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH), st.pvFields).secs.find((x) => x.sec === a);
      if (!s) return null;
      const last = s.cards[s.cards.length - 1];
      return {...s.head, h: (last ? last.y + last.h : s.head.y + s.head.h) - s.head.y};
    }
    case 'pvadd':
      return pvLayout(pvPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH), st.pvFields).secs.find((x) => x.sec === a)?.add ?? null;
    case 'pvopt': {
      // pvopt:<sec>:<field> = pilihan di popup Add (daftar dari kejadian sheet.pvadd terdekat)
      const ev = ctx.evs.filter((e) => e.k === 'sheet.pvadd' && e.app === app.id && e.sec === a && e.t <= ctx.f + 30).pop();
      const panel = pvPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH);
      const add = pvLayout(panel, st.pvFields).secs.find((x) => x.sec === a)?.add;
      return add && ev ? pvPickItemRect(add, ev.options ?? [], b, panel.y + panel.h) : null;
    }
    case 'pvcopt': {
      // pvcopt:<sec>:<field>:<pilihan> = pilihan di popup kartu field (kejadian sheet.pvcard terdekat)
      const ev = ctx.evs.filter((e) => e.k === 'sheet.pvcard' && e.app === app.id && e.sec === a && e.field === b && e.t <= ctx.f + 30).pop();
      const panel = pvPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH);
      const L = pvLayout(panel, st.pvFields);
      const s = L.secs.find((x) => x.sec === a);
      const i = st.pvFields[a as PvSec]?.findIndex((x) => x.field === b) ?? -1;
      return s && i >= 0 && ev ? pvPickItemRect(s.cards[i], ev.options ?? [], c, panel.y + panel.h) : null;
    }
    case 'pvcardsub': {
      // baris kecil kartu (tempat klik membuka popup kartu)
      const L = pvLayout(pvPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH), st.pvFields);
      const s = L.secs.find((x) => x.sec === a);
      const i = st.pvFields[a as PvSec]?.findIndex((x) => x.field === b) ?? -1;
      if (!s || i < 0) return null;
      const r = s.cards[i];
      return {x: r.x + 14, y: r.y + 28, w: r.w - 28, h: 20};
    }
    case 'pvcard': {
      const L = pvLayout(pvPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH), st.pvFields);
      const s = L.secs.find((x) => x.sec === a);
      const i = st.pvFields[a as PvSec]?.findIndex((c) => c.field === b) ?? -1;
      return s && i >= 0 ? s.cards[i] : null;
    }
    case 'pvfopt':
    case 'pvfok': {
      // pvfopt:<sec>:<field>:<nilai> / pvfok:<sec>:<field> = popover Filter by values di bawah kartu filter
      const ev = ctx.evs.filter((e) => e.k === 'sheet.pvfilter' && e.app === app.id && e.field === b && e.t <= ctx.f + 30).pop();
      const panel = pvPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH);
      const L = pvLayout(panel, st.pvFields);
      const s = L.secs.find((x) => x.sec === a);
      const i = st.pvFields[a as PvSec]?.findIndex((x) => x.field === b) ?? -1;
      if (!s || i < 0 || !ev) return null;
      const values: string[] = ev.values ?? [];
      const bottom = panel.y + panel.h;
      return what === 'pvfok' ? pvFilterOkRect(s.cards[i], values.length, bottom) : pvFilterItemRect(s.cards[i], values, c, bottom);
    }
    case 'cfopt':
    case 'cfclear':
    case 'cfok': {
      // cfopt:<sel kepala>:<nilai> / cfclear:<sel kepala> / cfok:<sel kepala> = popover filter kolom (episode Query)
      const ev = ctx.evs.filter((e) => e.k === 'sheet.colfilter' && e.app === app.id && e.ref === a && e.t <= ctx.f + 30).pop();
      if (!ev) return null;
      const values: string[] = ev.values ?? [];
      const card = colFilterAnchor(tc, a, st.scroll);
      if (what === 'cfok') return pvFilterOkRect(card, values.length);
      if (what === 'cfopt') return pvFilterItemRect(card, values, b);
      const p = pvFilterRect(card, values.length);
      return {x: p.x + 104, y: p.y + FP.head - 4, w: 44, h: 26};
    }
    case 'fcpop':
    case 'fcdrop':
    case 'fcopt':
    case 'fctext':
    case 'fcok': {
      // fcpop|fcdrop|fcopt:<sel>:<kondisi>|fctext|fcok:<sel> = menu Filter by condition (episode StokP2)
      const ev = ctx.evs.filter((e) => e.k === 'sheet.condfilter' && e.app === app.id && e.ref === a && e.t <= ctx.f + 30).pop();
      if (!ev) return null;
      const p = condFilterRect(tc, a, st.scroll);
      if (what === 'fcpop') return p;
      if (what === 'fcdrop') return condFieldRect(p);
      if (what === 'fcopt') return condOptRect(p, b ?? ev.cond ?? 'Text contains');
      if (what === 'fctext') return condInputRect(p);
      return condOkRect(p);
    }
    // ---- conditional formatting (episode Warna) ----
    case 'cfpanel':
      return cfPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH);
    case 'cfhead': {
      // bagian panel (cfhead:<tinggi>[:<geser y>]): teks terbaca saat kamera dekat; bawaan dari judul sampai Done
      const r = cfPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH);
      return {...r, y: r.y + (Number(b) || 0), h: Number(a) || 520};
    }
    case 'cfrange':
    case 'cfcond':
    case 'cfvalue':
    case 'cffill':
    case 'cfdone':
    case 'cfadd': {
      const L = cfLayout(cfPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH));
      const key = ({cfrange: 'range', cfcond: 'cond', cfvalue: 'value', cffill: 'fill', cfdone: 'done', cfadd: 'add'} as const)[what];
      return L[key];
    }
    case 'cftab':
      // cftab:<Single color|Color scale>
      return cfTabRect(cfLayout(cfPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH)), a);
    case 'cfitem':
      // cfitem:<kondisi> = pilihan di popup Format cells if…
      return cfDropItemRect(cfLayout(cfPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH)), a);
    case 'cfsw':
      // cfsw:<#warna> = kotak warna di palet Fill color
      return cfSwatchRect(cfLayout(cfPanelRect(ctx.w, ctx.h, lay.formulaY, lay.tabsH)), a);
    case 'pvdialog':
      return pvDialogRect(ctx.w, ctx.h);
    case 'pvcreate':
      return pvDialogCreateRect(ctx.w, ctx.h);
    case 'ctx':
      // ctx:<sel>:<item> = item menu klik kanan di sel itu
      return ctxItemRect(up(cellRectL(tc, a), st.scroll), b, ctxItemsOf(st.ctx?.items));
    // ---- kerja tim (episode ManualVsRumus) ----
    case 'sharebtn':
      // tombol Share di kanan atas Sheets
      return {x: ctx.w - 214, y: 12, w: 112, h: 36};
    case 'share': {
      // share:box|input|general|role|copy|done, share:roleopt:<peran>, share:genopt:<pilihan>
      const S = shareParts(ctx.w, ctx.h);
      if (a === 'roleopt') return menuItemRect(S.role, SHARE_ROLES.length, SHARE_ROLES.indexOf(b), 170);
      if (a === 'genopt') return menuItemRect(S.general, SHARE_GENERAL.length, SHARE_GENERAL.indexOf(b));
      if (a === 'person') return S.person(Number(b));
      const r = (S as unknown as Record<string, Rect>)[a];
      return r ?? null;
    }
    case 'ver': {
      // ver:panel|head|restore, ver:item:<i>
      const V = verParts(cfg, ctx.w, ctx.h);
      if (a === 'item') return V.item(Number(b));
      return (V as unknown as Record<string, Rect>)[a] ?? null;
    }
    case 'prot': {
      // prot:panel|head|desc|range|setperm, prot:perm:box|warn|restrict|who|done
      if (a === 'perm') return (permParts(ctx.w, ctx.h) as unknown as Record<string, Rect>)[b] ?? null;
      return (protParts(cfg, ctx.w, ctx.h) as unknown as Record<string, Rect>)[a] ?? null;
    }
    case 'edithist':
      return editHistRect(tc, a, st.scroll);
    case 'ctxsub':
      // ctxsub:<sel>:<item induk>:<anak>
      return ctxSubItemRect(up(cellRectL(tc, a), st.scroll), b, c);
  }
  return null;
};
