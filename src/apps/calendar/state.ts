import {prog} from '../../core/ease';
import type {AppDef, Ev, Rect} from '../../core/types';
import type {ResolveCtx} from '../sheets/resolve';

/** Satu agenda di kalender: `n` = nomor (dipakai target `calendar:event:<n>`, di episode G5/G6 = baris sheet). */
export interface CalEvent {
  n: number;
  date: string; // yyyy-mm-dd
  start: string; // HH:MM
  end: string;
  title: string;
  loc: string;
}
export interface CalCfg {
  name: string; // nama kalender, mis. "Kelas Sheets"
  year: number;
  month: number; // 0-11
  events: CalEvent[];
}

export const TOP_H = 76;
export const WEEKDAY_H = 34;
export const CHIP_H = 26;
export const POP = {w: 420, h: 250};

/** pecahan `YYYY-MM-DD` -> {y,m,d} */
const parse = (iso: string) => ({y: +iso.slice(0, 4), m: +iso.slice(5, 7) - 1, d: +iso.slice(8, 10)});
/** kolom (0 = Minggu) dan baris dari tanggal di bulan tampilan; null bila di luar bulan */
export const cellOf = (cfg: CalCfg, iso: string): {col: number; row: number; day: number} | null => {
  const p = parse(iso);
  if (p.y !== cfg.year || p.m !== cfg.month) return null;
  const first = new Date(Date.UTC(cfg.year, cfg.month, 1)).getUTCDay();
  const idx = first + p.d - 1;
  return {col: idx % 7, row: Math.floor(idx / 7), day: p.d};
};
export const weeksOf = (cfg: CalCfg) => {
  const first = new Date(Date.UTC(cfg.year, cfg.month, 1)).getUTCDay();
  const days = new Date(Date.UTC(cfg.year, cfg.month + 1, 0)).getUTCDate();
  return Math.ceil((first + days) / 7);
};
export const grid = (cfg: CalCfg, w: number, h: number) => {
  const rows = weeksOf(cfg);
  return {x: 0, y: TOP_H + WEEKDAY_H, cw: w / 7, ch: (h - TOP_H - WEEKDAY_H) / rows, rows};
};
/** rect lokal sel hari */
export const dayRect = (cfg: CalCfg, iso: string, w: number, h: number): Rect | null => {
  const c = cellOf(cfg, iso);
  if (!c) return null;
  const g = grid(cfg, w, h);
  return {x: c.col * g.cw, y: g.y + c.row * g.ch, w: g.cw, h: g.ch};
};

export interface CalEventState extends CalEvent {
  /** kilatan setelah jam berubah (frame perubahan terakhir) */
  movedAt: number;
}
export interface CalState {
  events: CalEventState[];
  open: null | {n: number; p: number};
}

/** Kejadian: calendar.reset, calendar.move {n, start, end, loc?} (jam agenda berubah, bukan agenda baru), calendar.open {n} / calendar.close. */
export const calState = (cfg: CalCfg, evs: Ev[], appId: string, f: number): CalState => {
  const events = cfg.events.map((e) => ({...e, movedAt: -9999}));
  const st: CalState = {events, open: null};
  for (const e of evs) {
    if (e.app !== appId || e.t > f) continue;
    switch (e.k) {
      case 'calendar.move': {
        const ev = events.find((x) => x.n === e.n);
        if (ev) {
          ev.start = e.start;
          ev.end = e.end;
          if (e.loc) ev.loc = e.loc;
          ev.movedAt = e.t;
        }
        break;
      }
      case 'calendar.reset':
        // kembali ke agenda awal (mis. setelah cuplikan hook sebelum kejadian sebenarnya)
        cfg.events.forEach((b, i) => Object.assign(events[i], {start: b.start, end: b.end, loc: b.loc, movedAt: -9999}));
        break;
      case 'calendar.open':
        st.open = {n: e.n, p: prog(f, e.t, 8)};
        break;
      case 'calendar.close':
        st.open = null;
        break;
    }
  }
  return st;
};

/** rect lokal chip agenda `n` (satu agenda per hari di episode ini) */
export const chipRect = (cfg: CalCfg, st: CalState, n: number, w: number, h: number): Rect | null => {
  const ev = st.events.find((e) => e.n === n);
  if (!ev) return null;
  const d = dayRect(cfg, ev.date, w, h);
  if (!d) return null;
  return {x: d.x + 5, y: d.y + 34, w: d.w - 10, h: CHIP_H};
};
/** rect kartu detail agenda: di bawah chip, digeser supaya tetap di dalam aplikasi */
export const popRect = (cfg: CalCfg, st: CalState, n: number, w: number, h: number): Rect | null => {
  const c = chipRect(cfg, st, n, w, h);
  if (!c) return null;
  const x = Math.min(Math.max(8, c.x + c.w / 2 - POP.w / 2), w - POP.w - 8);
  const below = c.y + c.h + 10;
  const y = below + POP.h + 8 > h ? c.y - POP.h - 10 : below;
  return {x, y, w: POP.w, h: POP.h};
};

/**
 * Target 'calendar:<ref>': 'event:N' (chip agenda), 'pop' (kartu detail yang terbuka), 'week:N' (baris pekan, N = 0..),
 * 'count' (chip jumlah agenda di bilah atas), 'head' (bilah atas), 'grid'. Koordinat lokal.
 */
export const calResolve = (ref: string, app: AppDef, ctx: ResolveCtx): Rect | null => {
  const cfg = app.cfg as CalCfg;
  const st = calState(cfg, ctx.evs, app.id, ctx.f);
  const [what, a] = ref.split(':');
  const g = grid(cfg, ctx.w, ctx.h);
  switch (what) {
    case 'event':
      return chipRect(cfg, st, +a, ctx.w, ctx.h);
    case 'pop':
      return st.open ? popRect(cfg, st, st.open.n, ctx.w, ctx.h) : null;
    case 'week':
      return {x: 0, y: g.y + +a * g.ch, w: ctx.w, h: g.ch};
    case 'count':
      return {x: ctx.w - 330, y: 16, w: 310, h: 44};
    case 'head':
      return {x: 0, y: 0, w: ctx.w, h: TOP_H};
    case 'grid':
      return {x: 0, y: g.y, w: ctx.w, h: ctx.h - g.y};
  }
  return null;
};
