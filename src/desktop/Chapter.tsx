// Kartu bab bertransisi (episode YouTube landscape, mulai Antisalah): terasa seperti pergantian bagian.
// Kejadian: s.ev('chapter', {title, sub, icon, iconColor?, color}, d)  (d ±2,5 dtk)
//   0–12 f   kartu krem menyapu masuk dari kanan (menutup layar lama)
//   9–32 f   sapuan kuas pastel `color` melukis dari kiri ke kanan di belakang judul
//   15–30 f  judul memantul masuk, keterangan kecil menyusul
//   18 f..   ikon Lottie `icon` diputar sekali di atas judul
//   akhir 15 f kartu menyapu keluar ke kiri; layar di baliknya sudah berganti.
// Tanpa nomor bab (aturan proyek: tanpa lencana bernomor).
import {F} from '../core/context';
import {backOut, clamp, inOut, out, prog} from '../core/ease';
import type {Ev} from '../core/types';
import {LottieAt} from './Lotties';

const INK = '#2f2a45';

/** sapuan kuas: pita tebal bertepi kasar (beberapa goresan tipis di tepi) yang terungkap dari kiri */
const Brush = ({color, p, w, h}: {color: string; p: number; w: number; h: number}) => {
  const id = `clip-${color.replace('#', '')}`;
  const y = h / 2;
  const main = `M 30 ${y + 8} C ${w * 0.25} ${y - 22}, ${w * 0.55} ${y + 18}, ${w - 30} ${y - 10}`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        <clipPath id={id}>
          <rect x={0} y={-40} width={w * p} height={h + 80} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <path d={main} stroke={color} strokeWidth={h * 0.7} strokeLinecap="round" fill="none" />
        <path d={`M 60 ${y - h * 0.33} C ${w * 0.3} ${y - h * 0.45}, ${w * 0.6} ${y - h * 0.28}, ${w - 80} ${y - h * 0.38}`} stroke={color} strokeWidth={h * 0.08} strokeLinecap="round" fill="none" opacity={0.75} />
        <path d={`M 90 ${y + h * 0.36} C ${w * 0.35} ${y + h * 0.3}, ${w * 0.62} ${y + h * 0.42}, ${w - 120} ${y + h * 0.3}`} stroke={color} strokeWidth={h * 0.06} strokeLinecap="round" fill="none" opacity={0.7} />
        <path d={`M ${w - 70} ${y - h * 0.15} l 46 -6`} stroke={color} strokeWidth={h * 0.05} strokeLinecap="round" opacity={0.6} />
      </g>
    </svg>
  );
};

export const ChapterCard = ({e, f}: {e: Ev; f: number}) => {
  const W = 1920;
  const inP = out(prog(f, e.t, 12));
  const outP = inOut(prog(f, e.t + e.d - 15, 15));
  // sapuan masuk dari kanan, keluar ke kiri
  const x = (1 - inP) * W - outP * W;
  const brushP = out(prog(f, e.t + 9, 23));
  const tp = backOut(clamp(prog(f, e.t + 15, 15)));
  const sp = out(prog(f, e.t + 22, 12));
  const bw = Math.min(1500, Math.max(760, String(e.title).length * 78 + 260));
  const bh = 190;
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${x}px)`, background: '#fff8ef', overflow: 'hidden', boxShadow: '0 0 60px rgba(47,42,69,0.25)'}}>
      {/* gumpalan pastel lembut */}
      {[
        {c: '#d9d2fa', l: 8, t: 12, r: 520},
        {c: '#ffd3bf', l: 82, t: 18, r: 460},
        {c: '#c8efdc', l: 18, t: 86, r: 480},
        {c: '#ffe9a8', l: 88, t: 84, r: 420},
      ].map((b, i) => (
        <div key={i} style={{position: 'absolute', left: `${b.l}%`, top: `${b.t}%`, width: b.r, height: b.r, marginLeft: -b.r / 2, marginTop: -b.r / 2, borderRadius: '50%', background: b.c, filter: 'blur(80px)', opacity: 0.7}} />
      ))}
      {/* ikon Lottie */}
      {e.icon && (
        <div style={{position: 'absolute', left: W / 2 - 95, top: 215, width: 190, height: 190, opacity: clamp(prog(f, e.t + 16, 6))}}>
          <LottieAt name={e.icon} from={e.t + 16} dur={e.d - 16} w={190} h={190} color={e.iconColor} />
        </div>
      )}
      {/* sapuan kuas + judul */}
      <div style={{position: 'absolute', left: (W - bw) / 2, top: 440, width: bw, height: bh}}>
        <Brush color={e.color ?? '#c8efdc'} p={brushP} w={bw} h={bh} />
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: e.size ?? 124, letterSpacing: -3.5, color: INK, opacity: clamp(tp * 3), transform: `translateY(${(1 - clamp(tp)) * 40}px) scale(${0.9 + 0.1 * tp})`, whiteSpace: 'nowrap'}}>
          {e.title}
        </div>
      </div>
      {e.sub && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 664, textAlign: 'center', fontFamily: F.ui, fontWeight: 700, fontSize: 44, letterSpacing: -0.5, color: '#6b5fb5', opacity: sp, transform: `translateY(${(1 - sp) * 16}px)`}}>
          {e.sub}
        </div>
      )}
    </div>
  );
};
