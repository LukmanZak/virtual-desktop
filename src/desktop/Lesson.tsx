// Momen teks sinematik di atas desktop (episode StokP1): layar diredupkan + blur tipis (`dim`), lalu kartu pastel bergradasi
// berikon (`lcard`) muncul di atasnya. Koordinat layar portrait 1080×1920. Semua waktu fungsi dari frame.
//   s.ev('dim', {}, d)
//   s.ev('lcard', {title, icon: 'table'|'sigma'|'search'|'next', tint: [warna1, warna2], x?, top, w?, size?}, d)
import {F} from '../core/context';
import {backOut, clamp, prog} from '../core/ease';
import type {Ev} from '../core/types';

const INK = '#2f2a45';

export const DimLayer = ({e, f}: {e: Ev; f: number}) => {
  const a = Math.min(prog(f, e.t, 8), 1 - prog(f, e.t + e.d - 8, 8));
  return <div style={{position: 'absolute', inset: 0, background: `rgba(28,22,48,${(0.5 * a).toFixed(3)})`, backdropFilter: `blur(${(5 * a).toFixed(2)}px)`, pointerEvents: 'none'}} />;
};

const IconSvg = ({name, c}: {name: string; c: string}) => {
  const s = {fill: 'none', stroke: c, strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (name) {
    case 'table':
      return (
        <svg width={64} height={64} viewBox="0 0 48 48">
          <rect x={6} y={8} width={36} height={32} rx={5} {...s} />
          <path d="M6 18h36M6 29h36M19 18v22M31 18v22" {...s} />
        </svg>
      );
    case 'sigma':
      return (
        <svg width={64} height={64} viewBox="0 0 48 48">
          <path d="M36 9H12l13 15-13 15h24" {...s} />
        </svg>
      );
    case 'search':
      return (
        <svg width={64} height={64} viewBox="0 0 48 48">
          <circle cx={21} cy={21} r={11} {...s} />
          <path d="M29 29l10 10" {...s} />
        </svg>
      );
    default:
      return (
        <svg width={64} height={64} viewBox="0 0 48 48">
          <path d="M10 24h26M26 13l11 11-11 11" {...s} />
        </svg>
      );
  }
};

export const LessonCard = ({e, f}: {e: Ev; f: number}) => {
  const inP = backOut(clamp(prog(f, e.t, 12)));
  const outA = 1 - prog(f, e.t + e.d - 7, 7);
  const w: number = e.w ?? 760;
  const x: number = e.x ?? (1080 - w) / 2;
  const tint: [string, string] = e.tint ?? ['#e4ddfb', '#d4ecfb'];
  const size: number = e.size ?? 78;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: e.top ?? 700,
        width: w,
        height: 190,
        borderRadius: 44,
        background: `linear-gradient(135deg, ${tint[0]}, ${tint[1]})`,
        boxShadow: '0 22px 54px rgba(20,10,60,0.35), inset 0 2px 0 rgba(255,255,255,0.7)',
        display: 'flex',
        alignItems: 'center',
        gap: 30,
        padding: '0 44px',
        boxSizing: 'border-box',
        opacity: clamp(inP * 2) * outA,
        transform: `translateY(${(1 - clamp(inP, 0, 1)) * 40}px) scale(${0.88 + 0.12 * clamp(inP, 0, 1.05)})`,
        fontFamily: F.ui,
      }}
    >
      <div style={{width: 112, height: 112, borderRadius: 32, background: 'rgba(255,255,255,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 8px 20px rgba(60,40,120,0.15)'}}>
        <IconSvg name={e.icon ?? 'next'} c={INK} />
      </div>
      <div style={{fontWeight: 900, fontSize: size, color: INK, letterSpacing: -2, lineHeight: 1.02}}>{e.title}</div>
    </div>
  );
};
