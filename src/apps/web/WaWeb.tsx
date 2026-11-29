// Tiruan WhatsApp Web (tema terang) untuk episode Teks (L1-8): tautan wa.me diklik -> chat dengan nomor itu terbuka.
// Gambar kode, BUKAN tangkapan layar: rail ikon kiri, daftar chat, panel chat (wallpaper krem bermotif, pemberitahuan
// enkripsi, kolom ketik). Logo resmi WhatsApp tidak dipakai (merek dagang); nomor dan kontak fiktif.
// cfg: {kind: 'whatsapp', phone: '6281200001001', chats: [{name, msg, time, unread?}]}
// Target: web:chat (panel chat), web:chathead (kepala chat), web:composer (kolom ketik), web:page.
import {F, useRt} from '../../core/context';
import {clamp, out, prog} from '../../core/ease';
import type {AppDef, Rect} from '../../core/types';

export interface WaCfg {
  kind: 'whatsapp';
  phone: string;
  chats: {name: string; msg: string; time: string; unread?: number}[];
  /** frame absolut saat chat terbuka (panel chat muncul) */
  openAt?: number;
}

const RAIL = 64;
const LIST = 360;
export const WA_GEOM = {
  rail: RAIL,
  list: LIST,
  chat: (w: number, h: number): Rect => ({x: RAIL + LIST, y: 0, w: w - RAIL - LIST, h}),
  head: (w: number): Rect => ({x: RAIL + LIST, y: 0, w: w - RAIL - LIST, h: 60}),
  composer: (w: number, h: number): Rect => ({x: RAIL + LIST, y: h - 62, w: w - RAIL - LIST, h: 62}),
};

/** "6281200001001" -> "+62 812-0000-1001" */
export const fmtPhone = (p: string) => {
  const m = /^62(\d{3})(\d{4})(\d+)$/.exec(p);
  return m ? `+62 ${m[1]}-${m[2]}-${m[3]}` : `+${p}`;
};

const INK = '#111b21';
const SUB = '#667781';
const ICON = '#54656f';
const GREEN = '#00a884';
const LINE = '#e9edef';

const Avatar = ({size, tint = '#dfe5e7'}: {size: number; tint?: string}) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{flexShrink: 0}}>
    <circle cx={20} cy={20} r={20} fill={tint} />
    <circle cx={20} cy={15.5} r={7} fill="#fff" />
    <path d="M6.5 33.5 C9 26 14 23.5 20 23.5 C26 23.5 31 26 33.5 33.5 A20 20 0 0 1 6.5 33.5 Z" fill="#fff" />
  </svg>
);

/** ikon garis sederhana (bukan aset resmi) */
const Ic = ({d, size = 24, c = ICON, fill}: {d: string; size?: number; c?: string; fill?: boolean}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{flexShrink: 0}}>
    <path d={d} fill={fill ? c : 'none'} stroke={fill ? 'none' : c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const P = {
  chats: 'M4 5 H20 A1 1 0 0 1 21 6 V16 A1 1 0 0 1 20 17 H9 L5 20 V17 H4 A1 1 0 0 1 3 16 V6 A1 1 0 0 1 4 5 Z',
  status: 'M12 3 A9 9 0 1 1 3 12 M12 7 A5 5 0 1 1 7 12',
  channels: 'M4 10 L16 5 V19 L4 14 Z M16 9 H20 M16 15 H20',
  comm: 'M8 11 A3 3 0 1 0 8 5 A3 3 0 1 0 8 11 M16 11 A3 3 0 1 0 16 5 M2 19 C2 15 5 13 8 13 C11 13 14 15 14 19 M15 13 C18 13 22 14 22 19',
  gear: 'M12 9 A3 3 0 1 0 12 15 A3 3 0 1 0 12 9 M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M4.9 4.9 L7 7 M17 17 L19.1 19.1 M4.9 19.1 L7 17 M17 7 L19.1 4.9',
  newchat: 'M4 20 L5 15 L15 5 L19 9 L9 19 Z M13 7 L17 11',
  dots: 'M12 5 h.01 M12 12 h.01 M12 19 h.01',
  search: 'M10.5 4 A6.5 6.5 0 1 1 10.5 17 A6.5 6.5 0 1 1 10.5 4 M15.5 15.5 L20 20',
  video: 'M3 7 H15 V17 H3 Z M15 10.5 L21 7 V17 L15 13.5',
  plus: 'M12 5 V19 M5 12 H19',
  smile: 'M12 3 A9 9 0 1 1 12 21 A9 9 0 1 1 12 3 M8.5 14 C10 16 14 16 15.5 14 M9 9.5 h.01 M15 9.5 h.01',
  mic: 'M12 3 A3 3 0 0 1 15 6 V12 A3 3 0 0 1 9 12 V6 A3 3 0 0 1 12 3 M5.5 11 A6.5 6.5 0 0 0 18.5 11 M12 17.5 V21',
  lock: 'M7 11 V8 A5 5 0 0 1 17 8 V11 M5 11 H19 V20 H5 Z',
};

/** motif wallpaper chat: garis tipis acak-tetap di atas krem (tiruan kesan, bukan pola asli) */
const Doodles = ({w, h}: {w: number; h: number}) => {
  const items: string[] = [];
  const shapes = [
    'M0 6 A6 6 0 1 0 12 6 A6 6 0 1 0 0 6',
    'M0 10 L6 0 L12 10 Z',
    'M0 4 C4 -2 8 10 12 4',
    'M0 0 H10 V10 H0 Z',
    'M6 0 V12 M0 6 H12',
    'M0 8 L4 4 L8 8 L12 4',
  ];
  let k = 0;
  for (let y = 18; y < h; y += 46)
    for (let x = 14 + ((y / 46) % 2) * 22; x < w; x += 52) {
      items.push(`<path transform="translate(${x} ${y}) rotate(${(k * 37) % 90} 6 6)" d="${shapes[k % shapes.length]}"/>`);
      k++;
    }
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
      <g fill="none" stroke="#d5cdbf" strokeWidth={1.4} strokeLinecap="round" opacity={0.55} dangerouslySetInnerHTML={{__html: items.join('')}} />
    </svg>
  );
};

export const WaWebApp = ({app, w, h}: {app: AppDef; w: number; h: number}) => {
  const {f} = useRt();
  const cfg = app.cfg as WaCfg;
  const op = cfg.openAt !== undefined ? out(prog(f, cfg.openAt, 10)) : 1;
  const chat = WA_GEOM.chat(w, h);
  const caret = Math.floor(f / 15) % 2 === 0;
  return (
    <div style={{position: 'relative', width: w, height: h, background: '#fff', fontFamily: F.ui, overflow: 'hidden'}}>
      {/* rail ikon kiri */}
      <div style={{position: 'absolute', left: 0, top: 0, width: RAIL, height: h, background: '#f0f2f5', borderRight: `1px solid ${LINE}`, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 14, gap: 10, boxSizing: 'border-box'}}>
        <div style={{width: 40, height: 40, borderRadius: 20, background: '#d9dbdf', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Ic d={P.chats} c={INK} />
        </div>
        {[P.status, P.channels, P.comm].map((d, i) => (
          <div key={i} style={{width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Ic d={d} />
          </div>
        ))}
        <div style={{marginTop: 'auto', marginBottom: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <Ic d={P.gear} />
          <Avatar size={32} tint="#c7b8f0" />
        </div>
      </div>
      {/* daftar chat */}
      <div style={{position: 'absolute', left: RAIL, top: 0, width: LIST, height: h, borderRight: `1px solid ${LINE}`, background: '#fff'}}>
        <div style={{height: 64, display: 'flex', alignItems: 'center', padding: '0 18px', gap: 18}}>
          <div style={{flex: 1, fontSize: 22, fontWeight: 700, color: INK}}>Chats</div>
          <Ic d={P.newchat} />
          <Ic d={P.dots} />
        </div>
        <div style={{margin: '0 14px', height: 38, borderRadius: 19, background: '#f0f2f5', display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', fontSize: 14.5, color: SUB}}>
          <Ic d={P.search} size={18} />
          Search or start a new chat
        </div>
        <div style={{display: 'flex', gap: 8, padding: '12px 14px 6px'}}>
          {['All', 'Unread', 'Favourites', 'Groups'].map((c, i) => (
            <div key={c} style={{height: 30, borderRadius: 15, padding: '0 13px', display: 'flex', alignItems: 'center', fontSize: 13.5, fontWeight: 600, background: i === 0 ? '#d9fdd3' : '#f0f2f5', color: i === 0 ? '#008069' : SUB}}>{c}</div>
          ))}
        </div>
        {cfg.chats.map((c, i) => (
          <div key={i} style={{height: 72, display: 'flex', alignItems: 'center', gap: 13, padding: '0 14px'}}>
            <Avatar size={48} tint={['#ffd9c7', '#d6f2e6', '#e4ddfb', '#d6ecfb', '#fff1b8'][i % 5]} />
            <div style={{flex: 1, minWidth: 0, borderBottom: `1px solid ${LINE}`, height: 72, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <span style={{fontSize: 16, color: INK, fontWeight: 500}}>{c.name}</span>
                <span style={{fontSize: 12, color: c.unread ? GREEN : SUB}}>{c.time}</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 3}}>
                <span style={{fontSize: 14, color: SUB, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{c.msg}</span>
                {c.unread ? <span style={{minWidth: 20, height: 20, borderRadius: 10, background: '#25d366', color: '#fff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 8}}>{c.unread}</span> : null}
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* panel chat */}
      <div style={{position: 'absolute', left: chat.x, top: 0, width: chat.w, height: h, background: '#efeae2', overflow: 'hidden', opacity: clamp(0.35 + op), }}>
        <Doodles w={chat.w} h={h} />
        <div style={{position: 'absolute', left: 0, top: 0, width: chat.w, height: 60, background: '#f0f2f5', display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', boxSizing: 'border-box', borderLeft: `1px solid ${LINE}`}}>
          <Avatar size={40} />
          <div style={{flex: 1, minWidth: 0}}>
            <div style={{fontSize: 16.5, color: INK, fontWeight: 500}}>{fmtPhone(cfg.phone)}</div>
            <div style={{fontSize: 13, color: SUB}}>click here for contact info</div>
          </div>
          <Ic d={P.video} />
          <Ic d={P.search} />
          <Ic d={P.dots} />
        </div>
        {/* pemberitahuan enkripsi (chat baru) */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 96, display: 'flex', justifyContent: 'center', opacity: op, transform: `translateY(${(1 - op) * 10}px)`}}>
          <div style={{maxWidth: chat.w - 90, background: '#ffeecd', borderRadius: 8, padding: '7px 12px', fontSize: 12.5, lineHeight: 1.4, color: '#54656f', textAlign: 'center', boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)', display: 'flex', gap: 6, alignItems: 'flex-start'}}>
            <Ic d={P.lock} size={13} c="#54656f" />
            <span>Messages and calls are end-to-end encrypted. Only people in this chat can read, listen to, or share them.</span>
          </div>
        </div>
        {/* kolom ketik */}
        <div style={{position: 'absolute', left: 0, bottom: 0, width: chat.w, height: 62, background: '#f0f2f5', display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px', boxSizing: 'border-box'}}>
          <Ic d={P.plus} size={26} />
          <div style={{flex: 1, height: 42, borderRadius: 21, background: '#fff', display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', fontSize: 15, color: SUB}}>
            <Ic d={P.smile} />
            <span style={{display: 'inline-block', width: 1.5, height: 20, background: caret && op > 0.9 ? INK : 'transparent'}} />
            <span style={{marginLeft: -8}}>Type a message</span>
          </div>
          <Ic d={P.mic} size={24} />
        </div>
      </div>
    </div>
  );
};

export const waResolve = (ref: string, ctx: {w: number; h: number}): Rect | null => {
  if (ref === 'chat') return WA_GEOM.chat(ctx.w, ctx.h);
  if (ref === 'chathead') return WA_GEOM.head(ctx.w);
  if (ref === 'composer') return WA_GEOM.composer(ctx.w, ctx.h);
  if (ref === 'page') return {x: 0, y: 0, w: ctx.w, h: ctx.h};
  return null;
};
