// Halaman web di tab Chrome (episode Teks, L1-8). Bawaan: halaman putih polos dengan teks kecil dan putaran muat.
// Dengan cfg.kind = 'whatsapp': tiruan WhatsApp Web (WaWeb.tsx), tanpa logo resmi.
// cfg: {text: string, sub?: string}, atau {kind: 'whatsapp', ...} = tiruan WhatsApp Web (WaWeb.tsx). Target: web:page (seluruh halaman), web:text (baris teks).
// Episode AI0-0: {kind: 'chatai'} = tiruan chat Gemini (ChatAi.tsx), {kind: 'site', ...} = situs toko fiktif (Site.tsx).
// Episode AI0-1: {kind: 'chatthread', ...} = chat Gemini beberapa giliran/utas dengan gulir dan sorotan (ChatThread.tsx).
import {F, useRt} from '../../core/context';
import type {AppDef, Ev, Rect} from '../../core/types';
import {WaWebApp, waResolve, type WaCfg} from './WaWeb';
import {ChatAiApp, chatResolve} from './ChatAi';
import {SiteApp, siteResolve} from './Site';
import {ChatThreadApp, threadResolve} from './ChatThread';

export interface WebCfg {
  kind?: 'plain';
  text: string;
  sub?: string;
}

export const webTextRect = (w: number, h: number): Rect => ({x: w / 2 - 190, y: h * 0.36 - 30, w: 380, h: 130});

export const WebApp = ({app, w, h}: {app: AppDef; w: number; h: number}) => {
  const {f} = useRt();
  if ((app.cfg as WaCfg).kind === 'whatsapp') return <WaWebApp app={app} w={w} h={h} />;
  if ((app.cfg as {kind?: string}).kind === 'chatai') return <ChatAiApp app={app} w={w} h={h} />;
  if ((app.cfg as {kind?: string}).kind === 'site') return <SiteApp app={app} w={w} h={h} />;
  if ((app.cfg as {kind?: string}).kind === 'chatthread') return <ChatThreadApp app={app} w={w} h={h} />;
  const cfg = app.cfg as WebCfg;
  const r = webTextRect(w, h);
  const rot = (f * 12) % 360;
  return (
    <div style={{position: 'relative', width: w, height: h, background: '#fff', fontFamily: F.roboto}}>
      <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
        <svg width={40} height={40} viewBox="0 0 40 40" style={{transform: `rotate(${rot}deg)`}}>
          <circle cx={20} cy={20} r={16} fill="none" stroke="#e3e6ea" strokeWidth={4} />
          <path d="M20 4 A16 16 0 0 1 36 20" fill="none" stroke="#5f6368" strokeWidth={4} strokeLinecap="round" />
        </svg>
        <div style={{fontSize: 22, color: '#3c4043', fontWeight: 500}}>{cfg.text}</div>
        {cfg.sub && <div style={{fontSize: 15, color: '#5f6368'}}>{cfg.sub}</div>}
      </div>
    </div>
  );
};

export const webResolve = (ref: string, app: AppDef, ctx: {w: number; h: number; evs: Ev[]; f: number}): Rect | null => {
  if ((app.cfg as WaCfg).kind === 'whatsapp') return waResolve(ref, ctx);
  if ((app.cfg as {kind?: string}).kind === 'chatai') return chatResolve(ref, app, ctx);
  if ((app.cfg as {kind?: string}).kind === 'site') return siteResolve(ref, app, ctx);
  if ((app.cfg as {kind?: string}).kind === 'chatthread') return threadResolve(ref, app, ctx);
  if (ref === 'page') return {x: 0, y: 0, w: ctx.w, h: ctx.h};
  if (ref === 'text') return webTextRect(ctx.w, ctx.h);
  return null;
};
