// Overlay episode Hari Kerja (L1-7), koordinat layar portrait 1080×1920. Semua waktu di props = frame absolut.
//  - HkCal (kejadian `hkcal`): kalender besar Desember 2026. Sabtu-Minggu abu-abu (dilewati), `today` bercincin,
//    `dots` = titik lavender bermunculan (tanggal yang dihitung), `pick` = tanggal tujuan dilingkari lavender,
//    `reds` = tanggal berubah merah, `legend` = pil keterangan di bawah kalender.
//    Props: {top, month, first (0 = Minggu), days, today?, dots: [{d, at}], pick?: {d, at}, reds: [{d, at}], legend: [{text, at, tint}]}
//  - FxParts (kejadian `fxparts`): kartu rumus yang bagian-bagiannya menyala bergiliran sesuai kata narasi.
//    Props: {top, size, label?, parts: [{s, at?, bg?, tag?}]}  (bagian tanpa `at` tidak pernah disorot; s '\n' = baris baru;
//    tag = pil kecil di bawah bagian itu saat menyala)
//  - WkCode (kejadian `wkcode`): tujuh digit kode akhir pekan dengan label hari di bawahnya; digit `hi` disorot koral.
//    Props: {top, code, hi: number[], hiAt}
//  - BonusCards (kejadian `bonus`): kartu rumus bertumpuk muncul bergiliran, tiap kartu: rumus -> hasil + keterangan.
//    Props: {top, items: [{f, result, label, at, tint}]}
//  - Messy (kejadian `messy`): dua sel teks berantakan yang bergoyang (pengantar episode berikutnya).
//    Props: {top, items: string[]}
import {F} from '../core/context';
import {backOut, clamp, out, prog} from '../core/ease';
import type {Ev} from '../core/types';

const INK = '#2f2a45';
const LAVENDER = '#e4ddfb';
const LAV_DOT = '#8b6fe0';
const CORAL = '#ffc2b3';
const CORAL_INK = '#b3261e';
const BUTTER = '#ffe08a';

const fadeIO = (e: Ev, f: number, a = 8, b = 8) => Math.min(prog(f, e.t, a), 1 - prog(f, e.t + e.d - b, b));

export const HkCal = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f);
  const pop = backOut(clamp(prog(f, e.t, 16)));
  const first: number = e.first ?? 0;
  const days: number = e.days ?? 31;
  const dots: {d: number; at: number}[] = e.dots ?? [];
  const reds: {d: number; at: number}[] = e.reds ?? [];
  const legend: {text: string; at: number; tint?: string}[] = e.legend ?? [];
  const cell = 116;
  const head = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: e.top ?? 560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: a}}>
      <div style={{background: '#fff', borderRadius: 44, padding: '30px 30px 26px', boxShadow: '0 24px 60px rgba(70,50,130,0.28)', transform: `scale(${0.85 + 0.15 * clamp(pop, 0, 1.06)})`, fontFamily: F.ui}}>
        <div style={{fontWeight: 850, fontSize: 50, color: INK, letterSpacing: -1, marginBottom: 10, paddingLeft: 14}}>{e.month ?? 'Desember 2026'}</div>
        <div style={{display: 'grid', gridTemplateColumns: `repeat(7, ${cell}px)`}}>
          {head.map((h, i) => (
            <div key={`h${i}`} style={{height: 54, textAlign: 'center', fontSize: 28, fontWeight: 750, color: i === 0 || i === 6 ? '#b9b3cc' : '#8a84a3'}}>{h}</div>
          ))}
          {Array.from({length: first}, (_, i) => (
            <div key={`b${i}`} />
          ))}
          {Array.from({length: days}, (_, k) => {
            const d = k + 1;
            const col = (first + k) % 7;
            const weekend = col === 0 || col === 6;
            const dot = dots.find((x) => x.d === d);
            const dp = dot ? backOut(clamp(prog(f, dot.at, 10))) : 0;
            const red = reds.find((x) => x.d === d);
            const rp = red ? backOut(clamp(prog(f, red.at, 12))) : 0;
            const pk = e.pick && e.pick.d === d ? backOut(clamp(prog(f, e.pick.at, 12))) : 0;
            const today = e.today === d;
            const color = rp > 0.5 ? CORAL_INK : weekend ? '#c4bfd3' : INK;
            return (
              <div key={d} style={{height: cell - 16, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', fontSize: 40, fontWeight: rp > 0.5 || pk > 0.5 || today ? 850 : 600, color}}>
                {today && <div style={{position: 'absolute', width: 84, height: 84, borderRadius: '50%', border: `4px solid ${LAV_DOT}`, boxSizing: 'border-box'}} />}
                {pk > 0 && <div style={{position: 'absolute', width: 84, height: 84, borderRadius: '50%', background: LAVENDER, transform: `scale(${clamp(pk, 0, 1.1)})`}} />}
                {rp > 0 && <div style={{position: 'absolute', width: 88, height: 88, borderRadius: '50%', background: CORAL, transform: `scale(${clamp(rp, 0, 1.1)})`}} />}
                <span style={{position: 'relative'}}>{d}</span>
                {dp > 0 && <div style={{position: 'absolute', bottom: 2, width: 16, height: 16, borderRadius: '50%', background: LAV_DOT, transform: `scale(${clamp(dp, 0, 1.2)})`}} />}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{display: 'flex', gap: 22, justifyContent: 'center'}}>
        {legend.map((l, i) => {
          const p = backOut(clamp(prog(f, l.at, 14)));
          if (p <= 0) return null;
          return (
            <div key={i} style={{background: l.tint ?? CORAL, borderRadius: 999, padding: '16px 34px', fontFamily: F.ui, fontWeight: 850, fontSize: 44, color: INK, letterSpacing: -0.5, boxShadow: '0 12px 30px rgba(70,50,130,0.22)', opacity: clamp(p * 2), transform: `translateY(${(1 - clamp(p, 0, 1)) * 30}px) scale(${0.85 + 0.15 * clamp(p, 0, 1.06)})`}}>
              {l.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const FxParts = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f);
  const pop = backOut(clamp(prog(f, e.t, 16)));
  const size: number = e.size ?? 40;
  const parts: {s: string; at?: number; bg?: string; tag?: string}[] = e.parts ?? [];
  // bagian '\n' = pindah baris (rumus panjang dua baris, episode Teks)
  const lines: (typeof parts)[] = [[]];
  for (const p of parts) {
    if (p.s === '\n') lines.push([]);
    else lines[lines.length - 1].push(p);
  }
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: e.top ?? 400, display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - clamp(pop)) * 36}px) scale(${0.9 + 0.1 * clamp(pop, 0, 1.06)})`}}>
      <div style={{position: 'relative', background: '#fff', borderRadius: 30, padding: `${size * 0.95}px ${size * 0.9}px ${size * (parts.some((p) => p.tag) ? 1.9 : 0.8)}px`, boxShadow: '0 20px 50px rgba(70,50,130,0.22)', border: `3px solid ${LAVENDER}`}}>
        {e.label && <div style={{position: 'absolute', left: 30, top: -24, background: LAVENDER, borderRadius: 999, padding: '9px 22px', fontFamily: F.ui, fontWeight: 850, fontSize: 24, color: INK, boxShadow: '0 8px 20px rgba(47,42,69,0.15)', whiteSpace: 'nowrap'}}>{e.label}</div>}
        {lines.map((ln, li) => (
          <div key={li} style={{fontFamily: F.mono, fontSize: size, whiteSpace: 'nowrap', letterSpacing: -0.5, fontWeight: 600, color: INK, marginTop: li ? size * 0.35 : 0}}>
            {ln.map((p, i) => {
              const on = p.at !== undefined ? out(prog(f, p.at, 8)) : 0;
              const tp = p.tag && p.at !== undefined ? backOut(clamp(prog(f, p.at + 6, 12))) : 0;
              return (
                <span key={i} style={{position: 'relative', display: 'inline-block', whiteSpace: 'pre'}}>
                  {on > 0 && <span style={{position: 'absolute', left: -3, right: -3, top: 2, bottom: -2, borderRadius: 10, background: p.bg ?? LAVENDER, transform: `scaleX(${on})`, transformOrigin: '0 50%'}} />}
                  <span style={{position: 'relative', color: /^[A-Z.]+\($/.test(p.s) || /^=?[A-Z.]+\($/.test(p.s) ? '#7a5fd3' : INK, fontWeight: /\($/.test(p.s) ? 750 : 600}}>{p.s}</span>
                  {tp > 0 && (
                    <span style={{position: 'absolute', left: '50%', top: '100%', marginTop: 8, transform: `translateX(-50%) scale(${clamp(tp, 0, 1.08)})`, transformOrigin: '50% 0', opacity: clamp(tp * 2), background: p.bg ?? LAVENDER, borderRadius: 999, padding: '4px 14px', fontFamily: F.ui, fontWeight: 850, fontSize: Math.round(size * 0.62), color: INK, letterSpacing: 0, whiteSpace: 'nowrap', boxShadow: '0 6px 14px rgba(47,42,69,0.16)'}}>
                      {p.tag}
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export const WkCode = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f);
  const code: string = e.code ?? '0000001';
  const hi: number[] = e.hi ?? [];
  const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const hp = out(prog(f, e.hiAt ?? e.t + 30, 10));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: e.top ?? 520, display: 'flex', justifyContent: 'center', opacity: a}}>
      <div style={{background: '#fff', borderRadius: 44, padding: '40px 34px 34px', boxShadow: '0 24px 60px rgba(70,50,130,0.26)', display: 'flex', gap: 14}}>
        {code.split('').map((c, i) => {
          const p = backOut(clamp(prog(f, e.t + 4 + i * 4, 12)));
          const on = hi.includes(i) ? hp : 0;
          return (
            <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: clamp(p * 2), transform: `translateY(${(1 - clamp(p, 0, 1)) * 30}px)`}}>
              <div style={{width: 112, height: 150, borderRadius: 26, background: on > 0 ? `rgba(255,194,179,${on})` : '#f3f0fb', border: on > 0.5 ? '4px solid #f29b7b' : '4px solid transparent', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 104, color: on > 0.5 ? CORAL_INK : INK}}>{c}</div>
              <div style={{fontFamily: F.ui, fontWeight: 850, fontSize: 34, color: on > 0.5 ? CORAL_INK : '#8a84a3', background: on > 0.5 ? CORAL : 'transparent', borderRadius: 999, padding: '4px 12px'}}>{days[i]}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const BonusCards = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f);
  const items: {f: string; result: string; label: string; at: number; tint?: string}[] = e.items ?? [];
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: e.top ?? 440, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 46, opacity: a}}>
      {items.map((it, i) => {
        const p = backOut(clamp(prog(f, it.at, 16)));
        if (p <= 0) return null;
        const rp = backOut(clamp(prog(f, it.at + 12, 14)));
        return (
          <div key={i} style={{position: 'relative', width: 960, background: '#fff', borderRadius: 34, padding: '40px 40px 30px', boxSizing: 'border-box', boxShadow: '0 18px 44px rgba(70,50,130,0.22)', border: `3px solid ${it.tint ?? LAVENDER}`, opacity: clamp(p * 2), transform: `translateY(${(1 - clamp(p, 0, 1)) * 50}px) scale(${0.9 + 0.1 * clamp(p, 0, 1.06)})`}}>
            <div style={{position: 'absolute', left: 30, top: -26, background: it.tint ?? LAVENDER, borderRadius: 999, padding: '9px 24px', fontFamily: F.ui, fontWeight: 850, fontSize: 28, color: INK, boxShadow: '0 8px 20px rgba(47,42,69,0.15)'}}>{it.label}</div>
            <div style={{fontFamily: F.mono, fontWeight: 650, fontSize: 40, color: '#5b4a9e', whiteSpace: 'nowrap', letterSpacing: -0.8}}>{it.f}</div>
            <div style={{marginTop: 14, display: 'flex', alignItems: 'center', gap: 18, opacity: clamp(rp * 2), transform: `translateX(${(1 - clamp(rp, 0, 1)) * -30}px)`}}>
              <span style={{fontFamily: F.ui, fontWeight: 800, fontSize: 44, color: '#a79fc4'}}>→</span>
              <span style={{fontFamily: F.ui, fontWeight: 900, fontSize: 64, color: INK, letterSpacing: -1}}>{it.result}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Messy = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f);
  const items: string[] = e.items ?? [];
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: e.top ?? 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40, opacity: a}}>
      {items.map((s, i) => {
        const p = backOut(clamp(prog(f, e.t + i * 6, 14)));
        const wob = Math.sin((f - e.t) / 3.2 + i * 1.7) * 3.2 * clamp(1 - prog(f, e.t + 40, 30));
        return (
          <div key={i} style={{background: '#fff', border: '3px solid #d9d2fa', borderRadius: 16, padding: '26px 30px', minWidth: 640, boxShadow: '0 16px 40px rgba(70,50,130,0.2)', fontFamily: F.roboto, fontSize: 64, color: INK, whiteSpace: 'pre', opacity: clamp(p * 2), transform: `rotate(${wob}deg) scale(${0.85 + 0.15 * clamp(p, 0, 1.06)})`}}>
            <span style={{background: 'repeating-linear-gradient(90deg, rgba(242,155,123,0.0) 0 0)'}}>{s}</span>
          </div>
        );
      })}
    </div>
  );
};

export {BUTTER as HK_BUTTER, CORAL as HK_CORAL, LAVENDER as HK_LAVENDER};
