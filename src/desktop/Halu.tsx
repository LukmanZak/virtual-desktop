// Episode AI0-1 "Nanya skripsi ke AI, dibantah dikit langsung ganti jawaban" (naskah/ai0-1-skripsi-halu.md), portrait.
// Overlay layar (di atas desktop yang diredupkan `aidim`), semua waktu di props = frame absolut:
//   - HaluCard (`halucard`): satu kartu pastel bergambar di tengah layar. Props: {top, icon, word, tint}
//       icon: 'robot' (AI yang mengikuti pengguna) | 'cek' (cek ke dospem)
//   - HaluBrief (`halubrief`): CTA, empat kartu bagian brief (gambar + satu kata) naik bergantian, kartu kelima
//       "Kalau aku salah, bilang salah", lalu kartu Next. Props: {top, at: number[5], nextAt}
// Aturan user (30 Nov 2026): tanpa teks kecil di bawah judul/kartu, tanpa ID episode internal, kartu tidak polos.
import {F} from '../core/context';
import {backOut, clamp, prog} from '../core/ease';
import type {Ev} from '../core/types';
import {AI_TINT} from './pilihalat-layout';

const INK = '#2f2a45';
const fadeIO = (e: Ev, f: number, a = 8, b = 10) => Math.min(prog(f, e.t, a), 1 - prog(f, e.t + e.d - b, b));
const pop = (f: number, at: number, d = 16) => backOut(clamp(prog(f, at, d)));
const popStyle = (p: number, dy = 40) => ({opacity: clamp(p * 2.5), transform: `translateY(${(1 - clamp(p, 0, 1)) * dy}px) scale(${0.86 + 0.14 * clamp(p, 0, 1.08)})`});

/** gambar kecil berlapis (SVG) untuk tiap bagian brief */
export const BriefArt = ({k, size = 96}: {k: 'tujuan' | 'konteks' | 'bahan' | 'bentuk' | 'salah' | 'robot' | 'cek'; size?: number}) => {
  const s = size;
  const svg = (children: JSX.Element) => (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{flexShrink: 0, filter: 'drop-shadow(0 4px 6px rgba(47,42,69,0.18))'}}>
      {children}
    </svg>
  );
  if (k === 'tujuan')
    return svg(
      <g>
        <circle cx={46} cy={54} r={38} fill="#fff" stroke={INK} strokeWidth={4} />
        <circle cx={46} cy={54} r={25} fill="#ff9db5" stroke={INK} strokeWidth={4} />
        <circle cx={46} cy={54} r={11} fill="#fff" stroke={INK} strokeWidth={4} />
        <path d="M46 54 L86 14" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M78 10 L90 10 L90 22" fill="#ffd36b" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>,
    );
  if (k === 'konteks')
    return svg(
      <g>
        <path d="M8 40 L50 22 L92 40 L50 58 Z" fill="#6d63c9" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M26 48 V70 C26 80 74 80 74 70 V48 L50 58 Z" fill="#8f86e0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M86 42 V66" stroke={INK} strokeWidth={4} />
        <circle cx={86} cy={70} r={6} fill="#ffd36b" stroke={INK} strokeWidth={3} />
      </g>,
    );
  if (k === 'bahan')
    return svg(
      <g>
        <rect x={16} y={56} width={68} height={16} rx={3} fill="#ffb38a" stroke={INK} strokeWidth={4} />
        <rect x={22} y={38} width={62} height={18} rx={3} fill="#9fd6ff" stroke={INK} strokeWidth={4} />
        <rect x={12} y={20} width={64} height={18} rx={3} fill="#c8efdc" stroke={INK} strokeWidth={4} />
        <path d="M60 20 V40 L66 35 L72 40 V20" fill="#ff7a8a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <rect x={10} y={72} width={80} height={10} rx={3} fill="#fff" stroke={INK} strokeWidth={4} />
      </g>,
    );
  if (k === 'bentuk')
    return svg(
      <g>
        <rect x={18} y={8} width={64} height={84} rx={8} fill="#fff" stroke={INK} strokeWidth={4} />
        <rect x={28} y={20} width={44} height={10} rx={3} fill="#9fd6ff" />
        {[40, 54, 68].map((y) => (
          <g key={y}>
            <rect x={28} y={y} width={10} height={10} rx={2} fill="#c8efdc" stroke={INK} strokeWidth={3} />
            <rect x={44} y={y + 3} width={28} height={5} rx={2} fill="#c9c4dc" />
          </g>
        ))}
        <path d="M29 44 L33 48 L39 40" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>,
    );
  if (k === 'salah')
    return svg(
      <g>
        <path d="M10 18 H90 V68 H44 L24 86 V68 H10 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M50 28 V50" stroke="#e5486b" strokeWidth={9} strokeLinecap="round" />
        <circle cx={50} cy={60} r={5} fill="#e5486b" />
      </g>,
    );
  if (k === 'cek')
    return svg(
      <g>
        <circle cx={50} cy={34} r={18} fill="#ffd3bf" stroke={INK} strokeWidth={4} />
        <path d="M18 92 C18 66 82 66 82 92" fill="#8f86e0" stroke={INK} strokeWidth={4} />
        <circle cx={78} cy={70} r={16} fill="#5cc98b" stroke={INK} strokeWidth={4} />
        <path d="M70 70 L76 76 L86 64" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>,
    );
  // robot: kepala AI yang mengangguk-angguk (mengikuti pengguna)
  return svg(
    <g>
      <path d="M50 8 V18" stroke={INK} strokeWidth={4} />
      <circle cx={50} cy={8} r={5} fill="#ff9db5" stroke={INK} strokeWidth={3} />
      <rect x={16} y={18} width={68} height={56} rx={18} fill="#cfe6ff" stroke={INK} strokeWidth={4} />
      <circle cx={37} cy={44} r={7} fill={INK} />
      <circle cx={63} cy={44} r={7} fill={INK} />
      <path d="M38 60 Q50 68 62 60" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <rect x={30} y={74} width={40} height={18} rx={6} fill="#d9d2fa" stroke={INK} strokeWidth={4} />
    </g>,
  );
};

export const HaluCard = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f, 6, 8);
  const p = pop(f, e.t, 16);
  // robot mengangguk: "iya, iya"
  const nod = e.icon === 'robot' ? Math.sin((f - e.t) * 0.35) * 8 : 0;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: e.top ?? 700, display: 'flex', justifyContent: 'center', opacity: a}}>
      <div style={{width: 560, height: 420, borderRadius: 52, background: `linear-gradient(160deg, ${e.tint ?? AI_TINT.sky} 0%, #ffffff 120%)`, boxShadow: '0 24px 50px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.8)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, ...popStyle(p, 60)}}>
        <div style={{transform: `rotate(${nod}deg)`, transformOrigin: '50% 80%'}}>
          <BriefArt k={e.icon} size={210} />
        </div>
        {e.word && <div style={{fontFamily: F.ui, fontWeight: 900, fontSize: 56, color: INK, letterSpacing: -1}}>{e.word}</div>}
      </div>
    </div>
  );
};

const PARTS: {k: 'tujuan' | 'konteks' | 'bahan' | 'bentuk'; w: string; tint: string}[] = [
  {k: 'tujuan', w: 'Tujuan', tint: AI_TINT.lav},
  {k: 'konteks', w: 'Konteks', tint: AI_TINT.mint},
  {k: 'bahan', w: 'Bahan', tint: AI_TINT.peach},
  {k: 'bentuk', w: 'Bentuk hasil', tint: AI_TINT.sky},
];

export const HaluBrief = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f, 8, 10);
  const at: number[] = e.at;
  const np = pop(f, e.nextAt, 18);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: e.top ?? 560, opacity: a, display: 'flex', flexDirection: 'column', gap: 18}}>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18}}>
        {PARTS.map((p, i) => {
          const q = pop(f, at[i], 16);
          const bob = Math.sin((f - at[i]) * 0.08 + i * 1.4) * 5 * clamp(prog(f, at[i] + 16, 10));
          return (
            <div key={p.k} style={{height: 210, borderRadius: 40, background: `linear-gradient(160deg, ${p.tint} 0%, #ffffff 140%)`, boxShadow: '0 16px 36px rgba(0,0,0,0.3), inset 0 2px 0 rgba(255,255,255,0.8)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, ...popStyle(q, 50), transform: `${popStyle(q, 50).transform} translateY(${bob}px)`}}>
              <BriefArt k={p.k} size={104} />
              <div style={{fontFamily: F.ui, fontWeight: 900, fontSize: 44, color: INK, letterSpacing: -0.8}}>{p.w}</div>
            </div>
          );
        })}
      </div>
      {(() => {
        const q = pop(f, at[4], 16);
        return (
          <div style={{borderRadius: 40, background: `linear-gradient(160deg, ${AI_TINT.butter} 0%, #fff 160%)`, padding: '22px 30px', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 16px 36px rgba(0,0,0,0.3)', ...popStyle(q, 40)}}>
            <BriefArt k="salah" size={110} />
            <div style={{fontFamily: F.ui, fontWeight: 900, fontSize: 46, color: INK, lineHeight: 1.1, letterSpacing: -0.8}}>
              Kalau aku salah,
              <br />
              bilang salah
            </div>
          </div>
        );
      })()}
      <div style={{borderRadius: 40, background: '#fff', padding: '22px 30px', display: 'flex', alignItems: 'center', gap: 24, boxShadow: '0 16px 36px rgba(0,0,0,0.3)', ...popStyle(np, 40)}}>
        <div style={{width: 96, height: 96, flexShrink: 0, borderRadius: '50%', background: AI_TINT.lav, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width={60} height={60} viewBox="0 0 60 60">
            {[14, 30, 46].map((y, i) => (
              <g key={y}>
                <circle cx={12} cy={y} r={5} fill={INK} />
                <rect x={22} y={y - 4} width={i === 1 ? 26 : 32} height={8} rx={4} fill={INK} />
              </g>
            ))}
          </svg>
        </div>
        <div style={{fontFamily: F.ui, fontWeight: 900, fontSize: 42, color: INK, lineHeight: 1.12, letterSpacing: -0.8}}>
          Next: jangan suruh
          <br />
          AI langsung ngerjain
        </div>
      </div>
    </div>
  );
};
