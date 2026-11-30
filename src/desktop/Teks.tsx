// Overlay episode Teks (L1-8), koordinat layar portrait 1080×1920. Semua waktu di props = frame absolut.
//  - TeksBA (kejadian `teksba`): dua kartu bertumpuk "sebelum -> sesudah". Spasi berlebih di kartu sebelum ditandai
//    titik koral. Props: {top, before: string[], after: string[], afterAt}
//  - Jalur (kejadian `jalur`): CTA Level 1 tamat. Delapan chip modul menyala bergiliran lalu menyatu jadi kartu
//    "Fondasi Kerja ✓" (mergeAt), lalu enam kartu jalur muncul sesuai kata VO; tiap kartu: ikon garis + nama + contoh
//    hasil. Tanpa nomor/lencana. Props: {top, modules: string[], litFrom, litTo, mergeAt, done, paths: [{name, ex, icon,
//    at, tint}], bubbleAt?}
import {F} from '../core/context';
import {backOut, clamp, inOut, out, prog} from '../core/ease';
import type {Ev} from '../core/types';

const INK = '#2f2a45';
const LAVENDER = '#e4ddfb';
const CORAL_DOT = '#f0785a';

const fadeIO = (e: Ev, f: number, a = 8, b = 8) => Math.min(prog(f, e.t, a), 1 - prog(f, e.t + e.d - b, b));

/** teks dengan spasi ditandai titik koral (lebar spasi tetap) */
const Dotted = ({s, size}: {s: string; size: number}) => (
  <>
    {s.split('').map((ch, i) =>
      ch === ' ' ? (
        <span key={i} style={{position: 'relative', whiteSpace: 'pre'}}>
          {' '}
          <span style={{position: 'absolute', left: '50%', top: '52%', width: size * 0.2, height: size * 0.2, marginLeft: -size * 0.1, marginTop: -size * 0.1, borderRadius: '50%', background: CORAL_DOT}} />
        </span>
      ) : (
        <span key={i}>{ch}</span>
      ),
    )}
  </>
);

export const TeksBA = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f);
  const before: string[] = e.before ?? [];
  const after: string[] = e.after ?? [];
  const p1 = backOut(clamp(prog(f, e.t + 2, 16)));
  const ap = prog(f, e.afterAt ?? e.t + 30, 10);
  const p2 = backOut(clamp(prog(f, (e.afterAt ?? e.t + 30) + 6, 16)));
  const card = (lines: string[], tint: string, dotted: boolean, p: number, label: string) => (
    <div style={{position: 'relative', width: 900, background: '#fff', borderRadius: 34, padding: '44px 46px 34px', boxSizing: 'border-box', boxShadow: '0 18px 44px rgba(70,50,130,0.22)', border: `3px solid ${tint}`, opacity: clamp(p * 2), transform: `translateY(${(1 - clamp(p, 0, 1)) * 40}px) scale(${0.9 + 0.1 * clamp(p, 0, 1.06)})`}}>
      <div style={{position: 'absolute', left: 30, top: -26, background: tint, borderRadius: 999, padding: '9px 24px', fontFamily: F.ui, fontWeight: 850, fontSize: 28, color: INK, boxShadow: '0 8px 20px rgba(47,42,69,0.15)'}}>{label}</div>
      {lines.map((l, i) => (
        <div key={i} style={{fontFamily: F.roboto, fontSize: 58, lineHeight: 1.3, color: INK, whiteSpace: 'pre', fontWeight: i === 0 ? 600 : 500}}>
          {dotted ? <Dotted s={l} size={58} /> : l}
        </div>
      ))}
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: e.top ?? 560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, opacity: a}}>
      {card(before, '#ffd9c7', true, p1, 'hasil copy-paste')}
      <div style={{fontFamily: F.ui, fontWeight: 900, fontSize: 80, color: '#a79fc4', opacity: clamp(ap * 2), transform: `translateY(${(1 - out(ap)) * -20}px)`}}>↓</div>
      {card(after, '#c9efdc', false, p2, 'setelah rumus')}
    </div>
  );
};

// ---------- ikon garis jalur kerja (tanpa emoji) ----------
export const Icon = ({name, c}: {name: string; c: string}) => {
  const s = {fill: 'none', stroke: c, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={74} height={74} viewBox="0 0 64 64">
      {name === 'hr' && (
        <g {...s}>
          <circle cx={32} cy={22} r={10} />
          <path d="M14 54 C14 42 22 36 32 36 C42 36 50 42 50 54" />
        </g>
      )}
      {name === 'fin' && (
        <g {...s}>
          <ellipse cx={32} cy={18} rx={16} ry={6} />
          <path d="M16 18 V30 C16 33 23 36 32 36 C41 36 48 33 48 30 V18" />
          <path d="M16 30 V42 C16 45 23 48 32 48 C41 48 48 45 48 42 V30" />
        </g>
      )}
      {name === 'sales' && (
        <g {...s}>
          <path d="M10 50 L26 34 L36 42 L54 20" />
          <path d="M42 20 H54 V32" />
        </g>
      )}
      {name === 'gudang' && (
        <g {...s}>
          <path d="M10 22 L32 10 L54 22 V48 L32 58 L10 48 Z" />
          <path d="M10 22 L32 34 L54 22 M32 34 V58" />
        </g>
      )}
      {name === 'guru' && (
        <g {...s}>
          <path d="M8 24 L32 14 L56 24 L32 34 Z" />
          <path d="M18 29 V42 C18 46 25 50 32 50 C39 50 46 46 46 42 V29" />
          <path d="M56 24 V38" />
        </g>
      )}
      {name === 'data' && (
        <g {...s}>
          <path d="M12 54 H54" />
          <path d="M18 46 V34 M30 46 V22 M42 46 V28 M54 46 V12" />
        </g>
      )}
    </svg>
  );
};

/** posisi chip modul (2 kolom × 4 baris) relatif ke `top` */
const chipPos = (i: number) => ({x: i % 2 === 0 ? 70 : 560, y: 40 + Math.floor(i / 2) * 150});

export const Jalur = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f, 8, 10);
  const top: number = e.top ?? 400;
  const modules: string[] = e.modules ?? [];
  const paths: {name: string; ex: string; icon: string; at: number; tint: string}[] = e.paths ?? [];
  const mergeAt: number = e.mergeAt;
  const m = inOut(prog(f, mergeAt, 14));
  const doneP = backOut(clamp(prog(f, mergeAt + 8, 16)));
  // kartu jadi: di tengah, setinggi 116
  const doneY = 20;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: a, pointerEvents: 'none'}}>
      {/* chip modul */}
      {m < 1 &&
        modules.map((name, i) => {
          const lit = e.litFrom + ((e.litTo - e.litFrom) * i) / Math.max(1, modules.length - 1);
          const p = backOut(clamp(prog(f, e.t + 2 + i * 2, 12)));
          const lp = out(prog(f, lit, 8));
          const pos = chipPos(i);
          const x = pos.x + (290 - pos.x) * m;
          const y = top + pos.y + (top + doneY - (top + pos.y)) * m;
          return (
            <div key={name} style={{position: 'absolute', left: x, top: y, width: 450, height: 118, borderRadius: 30, background: lp > 0.5 ? '#c9efdc' : '#fff', border: `3px solid ${lp > 0.5 ? '#7cc9a2' : LAVENDER}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '0 28px', fontFamily: F.ui, fontWeight: 800, fontSize: 40, color: INK, boxShadow: '0 12px 30px rgba(70,50,130,0.16)', opacity: clamp(p * 2) * (1 - m), transform: `scale(${(0.85 + 0.15 * clamp(p, 0, 1.06)) * (1 - 0.4 * m)})`}}>
              <div style={{width: 44, height: 44, borderRadius: 22, background: lp > 0.5 ? '#3fb47c' : '#eeeaf9', color: '#fff', fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.7 + 0.3 * lp})`, flexShrink: 0}}>{lp > 0.5 ? '✓' : ''}</div>
              <span style={{whiteSpace: 'nowrap'}}>{name}</span>
            </div>
          );
        })}
      {/* kartu Fondasi Kerja ✓ */}
      {doneP > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: top + doneY, display: 'flex', justifyContent: 'center'}}>
          <div style={{height: 116, borderRadius: 58, background: '#c9efdc', border: '4px solid #7cc9a2', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, padding: '0 46px', fontFamily: F.ui, fontWeight: 900, fontSize: 54, color: INK, letterSpacing: -1, boxShadow: '0 16px 40px rgba(60,140,100,0.28)', opacity: clamp(doneP * 2), transform: `scale(${0.8 + 0.2 * clamp(doneP, 0, 1.08)})`}}>
            <div style={{width: 64, height: 64, borderRadius: 32, background: '#3fb47c', color: '#fff', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
            {e.done ?? 'Fondasi Kerja'}
          </div>
        </div>
      )}
      {/* garis cabang dari kartu jadi ke kartu jalur */}
      {paths.length > 0 && f >= paths[0].at - 6 && (
        <svg width={1080} height={200} style={{position: 'absolute', left: 0, top: top + doneY + 116}}>
          {[290, 790].map((x, i) => {
            const p = out(prog(f, paths[0].at - 6, 12));
            return <path key={i} d={`M540 0 C540 60 ${x} 40 ${x} ${110}`} fill="none" stroke="#b9aef2" strokeWidth={5} strokeDasharray={260} strokeDashoffset={260 * (1 - p)} strokeLinecap="round" />;
          })}
        </svg>
      )}
      {/* enam kartu jalur, 2 kolom × 3 baris */}
      {paths.map((pt, i) => {
        const p = backOut(clamp(prog(f, pt.at, 14)));
        if (p <= 0) return null;
        const x = i % 2 === 0 ? 50 : 550;
        const y = top + 250 + Math.floor(i / 2) * 250;
        return (
          <div key={pt.name} style={{position: 'absolute', left: x, top: y, width: 480, height: 226, borderRadius: 34, background: pt.tint, boxSizing: 'border-box', padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 6, boxShadow: '0 14px 34px rgba(70,50,130,0.2)', opacity: clamp(p * 2), transform: `translateY(${(1 - clamp(p, 0, 1)) * 40}px) scale(${0.88 + 0.12 * clamp(p, 0, 1.06)})`, fontFamily: F.ui}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <div style={{width: 92, height: 92, borderRadius: 26, background: 'rgba(255,255,255,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                <Icon name={pt.icon} c={INK} />
              </div>
              <div style={{fontWeight: 900, fontSize: 44, color: INK, letterSpacing: -1, lineHeight: 1.02}}>{pt.name}</div>
            </div>
            <div style={{marginTop: 'auto', fontWeight: 700, fontSize: 30, color: '#5b5470'}}>{pt.ex}</div>
          </div>
        );
      })}
      {/* gelembung komentar */}
      {e.bubbleAt !== undefined &&
        (() => {
          const p = backOut(clamp(prog(f, e.bubbleAt, 14)));
          if (p <= 0) return null;
          return (
            <div style={{position: 'absolute', left: 860, top: top - 6, width: 150, height: 120, opacity: clamp(p * 2), transform: `scale(${clamp(p, 0, 1.1)}) rotate(${(1 - clamp(p)) * -12}deg)`, transformOrigin: '20% 100%'}}>
              <svg width={150} height={120} viewBox="0 0 150 120" style={{filter: 'drop-shadow(0 10px 20px rgba(70,50,130,0.3))'}}>
                <path d="M20 8 H130 A14 14 0 0 1 144 22 V72 A14 14 0 0 1 130 86 H58 L30 112 L34 86 H20 A14 14 0 0 1 6 72 V22 A14 14 0 0 1 20 8 Z" fill="#7a5fd3" />
                <circle cx={46} cy={47} r={8} fill="#fff" />
                <circle cx={75} cy={47} r={8} fill="#fff" />
                <circle cx={104} cy={47} r={8} fill="#fff" />
              </svg>
            </div>
          );
        })()}
    </div>
  );
};
