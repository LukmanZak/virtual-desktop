// Overlay episode ManualVsRumus (Long 3), landscape:
//  - VsTag (kejadian `vstag {side, from, to, runAt?, stopAt?}`): pil kanan atas "MANUAL" (peach) / "RUMUS" (mint) dengan
//    jam henti waktu cerita: angka bergerak dari `from` ke `to` detik antara frame runAt..stopAt (absolut).
//  - VsBoard (kejadian `vsboard {...}`, dipasang di atas kinbg): dua kartu Manual | Rumus berdampingan dengan jam henti
//    besar, catatan kesalahan di bawah kartu kiri, dan skor di tengah. Waktu = ilustrasi (label kecil di bawah).
//    Props: sides: [{label, tint, accent, from, to, note?, noteAt?}] ×2, runAt, stopAt (frame absolut),
//    score?: [a, b], prev?: [a, b], scoreAt? (frame absolut), q? (skor sementara: abu-abu + "?"), title?
import {F} from '../core/context';
import {backOut, clamp, inOut, out, prog} from '../core/ease';
import type {Ev} from '../core/types';

const INK = '#2f2a45';

/** detik cerita -> "hh:mm:ss" */
export const clockText = (s: number) => {
  const t = Math.max(0, Math.round(s));
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(t / 3600))}:${p(Math.floor((t % 3600) / 60))}:${p(t % 60)}`;
};
const runAt = (f: number, e: {from: number; to: number}, a: number | undefined, b: number | undefined) => {
  if (a === undefined || b === undefined) return e.to;
  return e.from + (e.to - e.from) * inOut(clamp((f - a) / Math.max(1, b - a)));
};

export const SIDE = {
  manual: {label: 'Manual', tint: '#ffe3d4', accent: '#d9693e'},
  rumus: {label: 'Rumus', tint: '#d6f2e6', accent: '#2f9a6e'},
};

const Clock = ({size, color}: {size: number; color: string}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{flexShrink: 0}}>
    <circle cx="12" cy="13" r="8.5" fill="none" stroke={color} strokeWidth="2.2" />
    <path d="M12 8.5 V13 L15 15 M9.5 2.8 H14.5" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const VsTag = ({e, f}: {e: Ev; f: number}) => {
  const s = SIDE[(e.side as 'manual' | 'rumus') ?? 'manual'];
  const inP = out(prog(f, e.t, 12));
  const outP = inOut(prog(f, e.t + e.d - 8, 8));
  const a = inP * (1 - outP);
  const v = runAt(f, {from: e.from ?? 0, to: e.to ?? e.from ?? 0}, e.runAt, e.stopAt);
  return (
    <div style={{position: 'absolute', right: 30, top: 24, opacity: a, transform: `translateX(${(1 - inP) * 36}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '9px 20px 9px 9px', borderRadius: 22, background: 'rgba(255,255,255,0.95)', boxShadow: '0 12px 30px rgba(47,42,69,0.22)', border: '1px solid rgba(47,42,69,0.07)'}}>
        <div style={{height: 48, padding: '0 16px', borderRadius: 15, background: s.tint, display: 'flex', alignItems: 'center', fontFamily: F.ui, fontWeight: 850, fontSize: 21, letterSpacing: 1.6, color: s.accent, textTransform: 'uppercase'}}>{s.label}</div>
        <Clock size={28} color={s.accent} />
        <div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 28, color: INK, letterSpacing: 0.5}}>{clockText(v)}</div>
      </div>
    </div>
  );
};

export const VsBoard = ({e, f}: {e: Ev; f: number}) => {
  const inP = out(prog(f, e.t, 14));
  const outP = inOut(prog(f, e.t + e.d - 8, 8));
  const a = inP * (1 - outP);
  const sides = (e.sides ?? [
    {...SIDE.manual, from: 0, to: 0},
    {...SIDE.rumus, from: 0, to: 0},
  ]) as {label: string; tint: string; accent: string; from: number; to: number; note?: string; noteAt?: number}[];
  const score = e.score as [number, number] | undefined;
  const prev = (e.prev ?? score) as [number, number] | undefined;
  const sp = e.scoreAt !== undefined ? backOut(clamp(prog(f, e.scoreAt, 14))) : score ? 1 : 0;
  const shown = score && prev ? (f >= (e.scoreAt ?? 0) ? score : prev) : null;
  const top = e.top ?? 250;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: a}}>
      {e.title && <div style={{position: 'absolute', left: 0, right: 0, top: top - 120, textAlign: 'center', fontFamily: F.ui, fontWeight: 850, fontSize: 64, letterSpacing: -1.5, color: INK}}>{e.title}</div>}
      {sides.map((s, i) => {
        const pop = backOut(clamp(prog(f, e.t + 4 + i * 6, 16)));
        const v = runAt(f, s, e.runAt, e.stopAt);
        const np = s.note && s.noteAt !== undefined ? backOut(clamp(prog(f, s.noteAt, 12))) : 0;
        const x = i === 0 ? 270 : 1110;
        return (
          <div key={i} style={{position: 'absolute', left: x, top, width: 540, opacity: clamp(pop * 2), transform: `translateY(${(1 - clamp(pop, 0, 1)) * 40}px) scale(${0.9 + 0.1 * clamp(pop, 0, 1.06)})`}}>
            <div style={{background: s.tint, borderRadius: 40, padding: '34px 30px 38px', boxShadow: '0 18px 44px rgba(70,50,130,0.22)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
              <div style={{fontFamily: F.ui, fontWeight: 850, fontSize: 30, letterSpacing: 4, color: s.accent, textTransform: 'uppercase'}}>{s.label}</div>
              <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
                <Clock size={52} color={s.accent} />
                <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 76, color: INK, letterSpacing: 1}}>{clockText(v)}</div>
              </div>
            </div>
            {s.note && np > 0 && (
              <div style={{display: 'flex', justifyContent: 'center', marginTop: 22}}>
                <div style={{background: '#fff', border: `3px solid ${s.accent}`, color: INK, borderRadius: 24, padding: '10px 24px', fontFamily: F.ui, fontWeight: 800, fontSize: 30, transform: `scale(${clamp(np, 0, 1.08)})`, boxShadow: '0 10px 24px rgba(70,50,130,0.18)'}}>{s.note}</div>
              </div>
            )}
          </div>
        );
      })}
      {/* skor di tengah */}
      <div style={{position: 'absolute', left: 860, top: top + 70, width: 200, display: 'flex', justifyContent: 'center'}}>
        {shown ? (
          <div style={{background: e.q ? '#eceaf2' : '#fff', borderRadius: 30, padding: '14px 26px', boxShadow: '0 14px 34px rgba(70,50,130,0.25)', fontFamily: F.ui, fontWeight: 900, fontSize: 62, color: e.q ? '#8d88a3' : INK, whiteSpace: 'nowrap', transform: `scale(${0.8 + 0.2 * clamp(sp, 0, 1.1)})`}}>
            {shown[0]} – {shown[1]}
            {e.q ? '?' : ''}
          </div>
        ) : (
          <div style={{fontFamily: F.ui, fontWeight: 900, fontSize: 70, color: '#b9b2d6'}}>vs</div>
        )}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: top + 400, textAlign: 'center', fontFamily: F.ui, fontWeight: 650, fontSize: 22, color: '#8d88a3', letterSpacing: 1}}>waktu = ilustrasi</div>
    </div>
  );
};
