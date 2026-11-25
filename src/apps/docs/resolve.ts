import type {AppDef, Rect} from '../../core/types';
import type {ResolveCtx} from '../sheets/resolve';
import {FIELDS, pageRect} from './layout';
import {LAP, isLaporanCfg, lapChartRect, lapField, laporanState, lapRowsRect, lapTableRect} from './laporan';

/**
 * Target 'docs:<ref>'. Rapor: 'p:<Kunci>' (kolom isian), 'page', 'fields'.
 * Laporan: 'p:<Kunci>' (Minggu, Jangkauan, Interaksi, Tingkat), 'page', 'rows' (tiga kartu angka), 'chart', 'table'.
 * Koordinat lokal konten aplikasi.
 */
export const docsResolve = (ref: string, app: AppDef, ctx: ResolveCtx): Rect | null => {
  const [what, arg] = ref.split(':');
  if (isLaporanCfg(app.cfg)) {
    const scroll = laporanState(ctx.evs, app.id, ctx.f).scroll;
    const pr = pageRect(ctx.w, LAP.h);
    const at = (r: Rect | null): Rect | null => (r ? {x: pr.x + r.x, y: pr.y + r.y - scroll, w: r.w, h: r.h} : null);
    if (what === 'page') return {...pr, y: pr.y - scroll};
    if (what === 'p') return at(lapField(arg));
    if (what === 'rows') return at(lapRowsRect());
    if (what === 'chart') return at(lapChartRect());
    if (what === 'table') return at(lapTableRect());
    return null;
  }
  const pr = pageRect(ctx.w);
  if (what === 'page') return pr;
  if (what === 'p') {
    const r = FIELDS[arg];
    return r ? {x: pr.x + r.x, y: pr.y + r.y, w: r.w, h: r.h} : null;
  }
  if (what === 'fields') {
    const rs = Object.values(FIELDS);
    const x0 = Math.min(...rs.map((r) => r.x));
    const y0 = Math.min(...rs.map((r) => r.y));
    const x1 = Math.max(...rs.map((r) => r.x + r.w));
    const y1 = Math.max(...rs.map((r) => r.y + r.h));
    return {x: pr.x + x0, y: pr.y + y0, w: x1 - x0, h: y1 - y0};
  }
  return null;
};
