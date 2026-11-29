// Overlay episode Warna (L1-6), koordinat layar portrait 1080×1920.
//  - CfLesson (kejadian `cflesson`): dua kartu bertumpuk di tengah layar di atas latar krem. Kartu 1 "Less than 100%"
//    -> tabel mini dengan satu sel koral per baris; kartu 2 "=$E2<100%" -> baris penuh koral, tanda $ disorot butter.
//    Props: {top, at2 (frame kartu 2 muncul), hiAt (frame sorotan $)}.
//  - MiniCal (kejadian `minical`): kalender kecil Desember 2026 (1 Des = Selasa), tanggal `marks` dilingkari koral.
//    Props: {top, month, first (0 = Minggu), days, marks: number[]}.
import {F} from '../core/context';
import {backOut, clamp, out, prog} from '../core/ease';
import type {Ev} from '../core/types';

const INK = '#2f2a45';
const CORAL = '#ffc2b3';
const BUTTER = '#ffe08a';

/** tabel mini 3 kolom × 4 baris; `hot` = baris yang belum tembus, `whole` = seluruh baris diwarnai */
const MiniTable = ({hot, whole, p}: {hot: number[]; whole: boolean; p: number}) => (
  <div style={{display: 'grid', gridTemplateColumns: '196px 196px 196px', gap: 8}}>
    {[0, 1, 2, 3].flatMap((r) =>
      [0, 1, 2].map((c) => {
        const on = hot.includes(r) && (whole || c === 2);
        const q = clamp(p * 4 - r * 0.6);
        return <div key={`${r}${c}`} style={{height: 50, borderRadius: 10, background: on && q > 0 ? `rgba(255,170,150,${0.35 + 0.65 * q})` : '#f1eef8', border: on && q > 0.5 ? '2px solid #f29b7b' : '2px solid transparent', boxSizing: 'border-box'}} />;
      }),
    )}
  </div>
);

export const CfLesson = ({e, f}: {e: Ev; f: number}) => {
  const a = Math.min(prog(f, e.t, 8), 1 - prog(f, e.t + e.d - 9, 9));
  const top: number = e.top ?? 560;
  const card = (k: number, at: number, rule: React.ReactNode, caption: string, whole: boolean) => {
    const p = backOut(clamp(prog(f, at, 16)));
    const fill = out(prog(f, at + 10, 22));
    return (
      <div key={k} style={{opacity: clamp(p * 3), transform: `translateY(${(1 - clamp(p, 0, 1.06)) * 60}px) scale(${0.9 + 0.1 * clamp(p, 0, 1.06)})`, background: '#fff', borderRadius: 40, padding: '34px 44px 36px', boxShadow: '0 20px 50px rgba(70,50,130,0.22)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, width: 780}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
          <div style={{fontFamily: F.mono, fontSize: 62, fontWeight: 700, color: INK, letterSpacing: -1}}>{rule}</div>
        </div>
        <MiniTable hot={[0, 2]} whole={whole} p={fill} />
        <div style={{fontFamily: F.ui, fontWeight: 850, fontSize: 56, color: INK, letterSpacing: -1}}>{caption}</div>
      </div>
    );
  };
  const hi = out(prog(f, e.hiAt ?? e.t + 60, 12));
  const rule2 = (
    <>
      =
      <span style={{position: 'relative', display: 'inline-block'}}>
        <span style={{position: 'absolute', left: -4, right: -4, top: 6, bottom: 2, borderRadius: 8, background: BUTTER, transform: `scaleX(${hi})`, transformOrigin: '0 50%', zIndex: 0}} />
        <span style={{position: 'relative'}}>$</span>
      </span>
      E2&lt;100%
    </>
  );
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40, opacity: a}}>
      {card(1, e.t, 'Less than 100%', 'satu sel', false)}
      {f >= (e.at2 ?? e.t) && card(2, e.at2 ?? e.t, rule2, 'satu baris', true)}
    </div>
  );
};

export const MiniCal = ({e, f}: {e: Ev; f: number}) => {
  const a = Math.min(prog(f, e.t, 8), 1 - prog(f, e.t + e.d - 8, 8));
  const pop = backOut(clamp(prog(f, e.t, 16)));
  const first: number = e.first ?? 0;
  const days: number = e.days ?? 31;
  const marks: number[] = e.marks ?? [];
  const cell = 92;
  const head = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: e.top ?? 620, display: 'flex', justifyContent: 'center', opacity: a}}>
      <div style={{background: '#fff', borderRadius: 40, padding: '30px 34px 34px', boxShadow: '0 24px 60px rgba(70,50,130,0.28)', transform: `scale(${0.85 + 0.15 * clamp(pop, 0, 1.06)})`, fontFamily: F.ui}}>
        <div style={{fontWeight: 850, fontSize: 52, color: INK, letterSpacing: -1, marginBottom: 14, paddingLeft: 10}}>{e.month ?? 'Desember 2026'}</div>
        <div style={{display: 'grid', gridTemplateColumns: `repeat(7, ${cell}px)`}}>
          {head.map((h, i) => (
            <div key={`h${i}`} style={{height: 56, textAlign: 'center', fontSize: 32, fontWeight: 700, color: i === 0 ? '#e8618c' : '#8a84a3'}}>{h}</div>
          ))}
          {Array.from({length: first}, (_, i) => (
            <div key={`b${i}`} />
          ))}
          {Array.from({length: days}, (_, k) => {
            const d = k + 1;
            const on = marks.includes(d);
            const p = on ? backOut(clamp(prog(f, e.t + 14 + marks.indexOf(d) * 6, 14))) : 0;
            return (
              <div key={d} style={{height: cell - 14, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', fontSize: 36, fontWeight: on ? 850 : 600, color: on ? '#b3261e' : (first + k) % 7 === 0 ? '#e8618c' : INK}}>
                {on && <div style={{position: 'absolute', width: 70, height: 70, borderRadius: '50%', background: CORAL, transform: `scale(${clamp(p, 0, 1.1)})`}} />}
                <span style={{position: 'relative'}}>{d}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
