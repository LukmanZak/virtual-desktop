// Halaman situs toko fiktif sederhana (episode AI0-0, "ngumpulin bahan dari banyak situs"). Gambar kode, data fiktif;
// tidak ada teks hasil AI di sini. cfg: {kind: 'site', name, tint, accent, items: [{n, p}]}. Target: web:page, web:list.
import {F} from '../../core/context';
import type {AppDef, Rect} from '../../core/types';

export interface SiteCfg {
  kind: 'site';
  name: string;
  tint: string;
  accent: string;
  items: {n: string; p: string}[];
}

export const siteList = (w: number): Rect => ({x: 28, y: 300, w: w - 56, h: 330});

export const SiteApp = ({app, w, h}: {app: AppDef; w: number; h: number}) => {
  const c = app.cfg as SiteCfg;
  const list = siteList(w);
  return (
    <div style={{position: 'relative', width: w, height: h, background: '#fff', fontFamily: F.ui, color: '#222', overflow: 'hidden'}}>
      <div style={{height: 64, display: 'flex', alignItems: 'center', padding: '0 28px', gap: 12, borderBottom: '1px solid #eee'}}>
        <div style={{width: 30, height: 30, borderRadius: 8, background: c.accent}} />
        <b style={{fontSize: 22}}>{c.name}</b>
        <span style={{flex: 1}} />
        {['Menu', 'Promo', 'Lokasi'].map((m) => (
          <span key={m} style={{fontSize: 16, color: '#666'}}>{m}</span>
        ))}
      </div>
      <div style={{margin: '24px 28px 0', height: 190, borderRadius: 20, background: c.tint, position: 'relative', overflow: 'hidden'}}>
        <div style={{position: 'absolute', right: 40, top: 30, width: 110, height: 140, borderRadius: '14px 14px 30px 30px', background: c.accent, opacity: 0.85}} />
        <div style={{position: 'absolute', right: 30, top: 20, width: 130, height: 22, borderRadius: 8, background: c.accent}} />
        <div style={{position: 'absolute', left: 30, top: 44, fontSize: 34, fontWeight: 850, color: '#2b2b2b', lineHeight: 1.1}}>Menu<br />minggu ini</div>
      </div>
      <div style={{position: 'absolute', left: list.x, top: list.y, width: list.w}}>
        {c.items.map((it) => (
          <div key={it.n} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '16px 4px', borderBottom: '1px solid #eee', fontSize: 20}}>
            <div style={{width: 46, height: 46, borderRadius: 12, background: c.tint}} />
            <span style={{flex: 1, fontWeight: 600}}>{it.n}</span>
            <b style={{color: c.accent}}>{it.p}</b>
          </div>
        ))}
      </div>
    </div>
  );
};

export const siteResolve = (ref: string, _app: AppDef, ctx: {w: number; h: number}): Rect | null => {
  if (ref === 'page') return {x: 0, y: 0, w: ctx.w, h: ctx.h};
  if (ref === 'list') return siteList(ctx.w);
  return null;
};
