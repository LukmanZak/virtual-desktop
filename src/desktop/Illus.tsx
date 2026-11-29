// Tiga lapisan layar untuk video panjang landscape (mulai episode Antisalah):
//  - Illus: adegan ilustrasi singkat untuk bagian cerita/pemisalan yang tidak menjalankan spreadsheet
//    (bos bertanya, admin mengetik, admin gudang ...). Kejadian: s.ev('illus', {name, bubble?, who?, caption?, tint?}, d)
//  - SessionBadge: badge sesi di kiri atas (nama bagian yang sedang dibahas). Kejadian: s.ev('badge', {title, icon, tint, accent}, d)
//  - CodeCard: kartu rumus (huruf monospace, pewarnaan sederhana) yang lebarnya mengikuti rumus. cap style 'code'.
// Semua animasi fungsi dari nomor frame.
import type {ReactNode} from 'react';
import {F} from '../core/context';
import {backOut, clamp, inOut, out, prog} from '../core/ease';
import type {Ev} from '../core/types';
import {LottieAt} from './Lotties';

const INK = '#2f2a45';

// ---------------------------------------------------------------- ilustrasi
const BLOBS: Record<string, string[]> = {
  lavender: ['#d9d2fa', '#ffd3bf', '#c8efdc', '#ffe9a8'],
  mint: ['#c8efdc', '#d9d2fa', '#ffe9a8', '#ffd3bf'],
  peach: ['#ffd3bf', '#ffe9a8', '#d9d2fa', '#c8efdc'],
  butter: ['#ffe9a8', '#c8efdc', '#ffd3bf', '#d9d2fa'],
};

export const Illus = ({e, f, P = false}: {e: Ev; f: number; P?: boolean}) => {
  const inP = out(prog(f, e.t, 14));
  const outP = prog(f, e.t + e.d - 10, 10);
  const a = 1 - outP;
  const blobs = BLOBS[e.tint ?? 'lavender'] ?? BLOBS.lavender;
  // tirai lingkaran terbuka dari tengah ilustrasi
  const r = inP * 150;
  const bob = Math.sin((f - e.t) / 14) * 8;
  const bp = backOut(clamp(prog(f, e.t + 8, 16)));
  const cp = out(prog(f, e.t + 14, 14));
  if (P) return <IllusP e={e} f={f} a={a} r={r} bob={bob} bp={bp} cp={cp} blobs={blobs} />;
  const hasText = !!(e.bubble || e.caption);
  const lx = hasText ? 600 : 960;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: a, clipPath: `circle(${r}% at ${(lx / 1920) * 100}% 55%)`, background: '#fff8ef', overflow: 'hidden'}}>
      {blobs.map((c, i) => {
        const pos = [
          [12, 16, 560],
          [86, 20, 480],
          [20, 88, 520],
          [84, 86, 460],
        ][i];
        return <div key={i} style={{position: 'absolute', left: `${pos[0]}%`, top: `${pos[1]}%`, width: pos[2], height: pos[2], marginLeft: -pos[2] / 2 + Math.sin((f + i * 40) * 0.02) * 30, marginTop: -pos[2] / 2 + Math.cos((f + i * 70) * 0.017) * 30, borderRadius: '50%', background: c, filter: 'blur(80px)', opacity: 0.75}} />;
      })}
      {/* panggung lembut di bawah karakter */}
      <div style={{position: 'absolute', left: lx - 330, top: 800, width: 660, height: 70, borderRadius: '50%', background: 'rgba(47,42,69,0.10)', filter: 'blur(6px)'}} />
      <div style={{position: 'absolute', left: lx - 340, top: 200 + bob, width: 680, height: 620}}>
        <LottieAt name={e.name} from={e.t} dur={e.d} w={680} h={620} loop />
      </div>
      {e.bubble && (
        <div style={{position: 'absolute', left: 1040, top: 250, width: 760, opacity: clamp(bp * 3), transform: `translateY(${(1 - clamp(bp)) * 40}px) scale(${0.85 + 0.15 * bp})`, transformOrigin: '0% 60%'}}>
          {e.who && <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 30, letterSpacing: 1.5, textTransform: 'uppercase', color: '#7a5fd3', marginBottom: 14, marginLeft: 8}}>{e.who}</div>}
          <div style={{position: 'relative', background: '#fff', borderRadius: 44, padding: '38px 48px', boxShadow: '0 24px 60px rgba(47,42,69,0.20)', fontFamily: F.ui, fontWeight: 850, fontSize: 60, lineHeight: 1.12, letterSpacing: -1.5, color: INK}}>
            {/* ekor balon ke arah karakter */}
            <div style={{position: 'absolute', left: -26, top: 70, width: 0, height: 0, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', borderRight: '30px solid #fff'}} />
            {e.bubble}
          </div>
        </div>
      )}
      {e.caption && e.bubble && (
        <div style={{position: 'absolute', left: 1048, top: 640, opacity: cp, transform: `translateY(${(1 - cp) * 20}px)`}}>
          <div style={{background: blobs[0], borderRadius: 999, padding: '16px 36px', fontFamily: F.ui, fontWeight: 850, fontSize: 46, letterSpacing: -1, color: INK, boxShadow: '0 14px 34px rgba(47,42,69,0.18)'}}>{e.caption}</div>
        </div>
      )}
      {/* keterangan tanpa balon: kartu pastel besar di sisi kanan, sejajar karakter */}
      {e.caption && !e.bubble && (
        <div style={{position: 'absolute', left: 1040, top: 400, width: 760, opacity: clamp(bp * 3), transform: `translateY(${(1 - clamp(bp)) * 40}px) scale(${0.85 + 0.15 * bp})`, transformOrigin: '0% 50%'}}>
          <div style={{display: 'inline-block', background: blobs[0], borderRadius: 40, padding: '30px 44px', fontFamily: F.ui, fontWeight: 900, fontSize: 64, lineHeight: 1.1, letterSpacing: -1.8, color: INK, boxShadow: '0 22px 50px rgba(47,42,69,0.20)'}}>{e.caption}</div>
        </div>
      )}
    </div>
  );
};

/**
 * Tata letak portrait 1080×1920 (mulai episode Pivot): karakter di tengah atas, label `who` + balon ucapan di bawahnya
 * (ekor balon menunjuk ke atas), keterangan di bawah balon. Semua teks selesai di atas pita subtitle (y 1480).
 */
const IllusP = ({e, f, a, r, bob, bp, cp, blobs}: {e: Ev; f: number; a: number; r: number; bob: number; bp: number; cp: number; blobs: string[]}) => {
  const hasText = !!(e.bubble || e.caption);
  const cy = hasText ? 620 : 860;
  // kotak Lottie 920×850: gambar karakter ilus-* mengisi ±9%..94% tinggi kotak, jadi kaki karakter berakhir di ±y 1000
  const W = 920;
  const H = 850;
  const top = cy - 440;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: a, clipPath: `circle(${r}% at 50% ${(cy / 1920) * 100}%)`, background: '#fff8ef', overflow: 'hidden'}}>
      {blobs.map((c, i) => {
        const pos = [
          [10, 14, 620],
          [92, 30, 560],
          [14, 78, 600],
          [90, 90, 540],
        ][i];
        return <div key={i} style={{position: 'absolute', left: `${pos[0]}%`, top: `${pos[1]}%`, width: pos[2], height: pos[2], marginLeft: -pos[2] / 2 + Math.sin((f + i * 40) * 0.02) * 30, marginTop: -pos[2] / 2 + Math.cos((f + i * 70) * 0.017) * 30, borderRadius: '50%', background: c, filter: 'blur(80px)', opacity: 0.75}} />;
      })}
      <div style={{position: 'absolute', left: 540 - 330, top: top + H * 0.92, width: 660, height: 70, borderRadius: '50%', background: 'rgba(47,42,69,0.10)', filter: 'blur(6px)'}} />
      <div style={{position: 'absolute', left: 540 - W / 2, top: top + bob, width: W, height: H}}>
        <LottieAt name={e.name} from={e.t} dur={e.d} w={W} h={H} loop />
      </div>
      {(e.bubble || e.caption) && (
        <div style={{position: 'absolute', left: 70, right: 70, top: 1060, whiteSpace: 'pre-line', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: clamp(bp * 3), transform: `translateY(${(1 - clamp(bp)) * 40}px) scale(${0.85 + 0.15 * bp})`, transformOrigin: '50% 0%'}}>
          {e.who && <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 36, letterSpacing: 2, textTransform: 'uppercase', color: '#7a5fd3', marginBottom: 16}}>{e.who}</div>}
          {e.bubble ? (
            <div style={{position: 'relative', background: '#fff', borderRadius: 48, padding: '40px 52px', boxShadow: '0 24px 60px rgba(47,42,69,0.20)', fontFamily: F.ui, fontWeight: 850, fontSize: 70, lineHeight: 1.1, letterSpacing: -1.8, color: INK, textAlign: 'center'}}>
              {/* ekor balon ke arah karakter (atas) */}
              <div style={{position: 'absolute', left: '50%', top: -30, marginLeft: -24, width: 0, height: 0, borderLeft: '24px solid transparent', borderRight: '24px solid transparent', borderBottom: '32px solid #fff'}} />
              {e.bubble}
            </div>
          ) : (
            <div style={{background: blobs[0], borderRadius: 44, padding: '34px 48px', fontFamily: F.ui, fontWeight: 900, fontSize: 70, lineHeight: 1.1, letterSpacing: -1.8, color: INK, textAlign: 'center', boxShadow: '0 22px 50px rgba(47,42,69,0.20)'}}>{e.caption}</div>
          )}
          {e.caption && e.bubble && (
            <div style={{marginTop: 28, opacity: cp, transform: `translateY(${(1 - cp) * 20}px)`, background: blobs[0], borderRadius: 999, padding: '16px 38px', fontFamily: F.ui, fontWeight: 850, fontSize: 48, letterSpacing: -1, color: INK, boxShadow: '0 14px 34px rgba(47,42,69,0.18)'}}>{e.caption}</div>
          )}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- badge sesi
const BadgeIcon = ({name, color}: {name: string; color: string}) => {
  const p = {fill: 'none', stroke: color, strokeWidth: 2.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  if (name === 'table')
    return (
      <svg width="28" height="28" viewBox="0 0 28 28">
        <rect x="3" y="4" width="22" height="20" rx="4" {...p} />
        <path d="M3 10.5 H25 M3 17 H25 M11 4 V24" {...p} />
      </svg>
    );
  if (name === 'shield')
    return (
      <svg width="28" height="28" viewBox="0 0 28 28">
        <path d="M14 3 L23.5 7 V13.5 C23.5 19.5 19.5 23.2 14 25 C8.5 23.2 4.5 19.5 4.5 13.5 V7 Z" {...p} />
        <path d="M9.5 14 L12.8 17.2 L18.8 10.8" {...p} />
      </svg>
    );
  if (name === 'search')
    return (
      <svg width="28" height="28" viewBox="0 0 28 28">
        <circle cx="12" cy="12" r="7.5" {...p} />
        <path d="M17.6 17.6 L24 24" {...p} />
      </svg>
    );
  if (name === 'paint')
    // tetes cat (conditional formatting, episode Laporan)
    return (
      <svg width="28" height="28" viewBox="0 0 28 28">
        <path d="M14 3.5 C14 3.5 6.5 12 6.5 17 A7.5 7.5 0 0 0 21.5 17 C21.5 12 14 3.5 14 3.5 Z" {...p} />
        <path d="M10.5 17.5 A3.5 3.5 0 0 0 14 21" {...p} />
      </svg>
    );
  if (name === 'check')
    return (
      <svg width="28" height="28" viewBox="0 0 28 28">
        <circle cx="14" cy="14" r="10.5" {...p} />
        <path d="M9.2 14.3 L12.6 17.6 L19 10.8" {...p} />
      </svg>
    );
  return (
    <svg width="28" height="28" viewBox="0 0 28 28">
      <path d="M6 7 H22 M6 14 H22 M6 21 H16" {...p} />
    </svg>
  );
};

export const SessionBadge = ({e, f}: {e: Ev; f: number}) => {
  const inP = out(prog(f, e.t, 14));
  const outP = inOut(prog(f, e.t + e.d - 10, 10));
  const a = inP * (1 - outP);
  const accent: string = e.accent ?? '#7a5fd3';
  const prg = clamp((f - e.t) / Math.max(1, e.d));
  return (
    <div style={{position: 'absolute', left: 30, top: 24, opacity: a, transform: `translateX(${(1 - inP) * -36}px)`}}>
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 14, padding: '9px 22px 11px 9px', borderRadius: 22, background: 'rgba(255,255,255,0.95)', boxShadow: '0 12px 30px rgba(47,42,69,0.22)', border: '1px solid rgba(47,42,69,0.07)', overflow: 'hidden'}}>
        <div style={{width: 48, height: 48, borderRadius: 15, background: e.tint ?? '#e7e0fb', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <BadgeIcon name={e.icon ?? 'list'} color={accent} />
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 1}}>
          <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: 12.5, letterSpacing: 2.6, color: accent, textTransform: 'uppercase'}}>{e.label ?? 'Sesi'}</div>
          <div style={{fontFamily: F.ui, fontWeight: 850, fontSize: 25, letterSpacing: -0.6, color: INK, whiteSpace: 'nowrap'}}>{e.title}</div>
        </div>
        {/* garis kemajuan sesi */}
        <div style={{position: 'absolute', left: 0, bottom: 0, height: 3.5, width: `${prg * 100}%`, background: accent, opacity: 0.55}} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- kartu rumus
const tokens = (code: string): ReactNode[] => {
  const out: ReactNode[] = [];
  const re = /([A-Z][A-Z0-9.]*)(?=\()|([A-Za-z]+\[[^\]]+\])|([();,])|("[^"]*")|([^A-Z();,"\[]+|.)/g;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(code))) {
    const [all, fn, tbl, punc, str] = m;
    const color = fn ? '#7a5fd3' : tbl ? '#1b8a6b' : punc ? '#9a94b0' : str ? '#c0603a' : INK;
    out.push(
      <span key={i++} style={{color, fontWeight: fn ? 700 : 600}}>
        {all}
      </span>,
    );
  }
  return out;
};

export const CodeCard = ({e, f}: {e: Ev; f: number}) => {
  const a = Math.min(prog(f, e.t, 8), 1 - prog(f, e.t + e.d - 10, 10));
  const pop = backOut(clamp(prog(f, e.t, 16)));
  const size: number = e.size ?? 40;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: e.top ?? 320, display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - clamp(pop)) * 36}px) scale(${0.9 + 0.1 * clamp(pop, 0, 1.06)})`}}>
      <div style={{position: 'relative', background: '#fff', borderRadius: 30, padding: `${size * 0.95}px ${size * 1.1}px ${size * 0.8}px`, boxShadow: '0 20px 50px rgba(70,50,130,0.22)', border: `3px solid ${e.tint ?? '#d6f2e6'}`}}>
        {e.label && <div style={{position: 'absolute', left: 30, top: -24, background: e.tint ?? '#d6f2e6', borderRadius: 999, padding: '9px 22px', fontFamily: F.ui, fontWeight: 850, fontSize: 24, letterSpacing: -0.2, color: INK, boxShadow: '0 8px 20px rgba(47,42,69,0.15)', whiteSpace: 'nowrap'}}>{e.label}</div>}
        <div style={{fontFamily: F.mono, fontSize: size, whiteSpace: 'nowrap', letterSpacing: -0.5}}>{tokens(String(e.text))}</div>
      </div>
    </div>
  );
};
