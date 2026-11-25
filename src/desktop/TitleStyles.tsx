// Lima gaya judul (hook dan judul bagian) yang tampil langsung DI ATAS spreadsheet, tanpa latar penuh.
// Kejadian: s.ev('ttl', {variant: 1..5, lines: ['baris 1', 'baris 2'], hi: ['kata'], top?}, d)
// Referensi pilihan gaya: episode JudulRef (naskah/l1-1-data-rapi.md). Gaya terpilih nantinya dipakai seri Fondasi Kerja.
import type {CSSProperties} from 'react';
import {F} from '../core/context';
import {backOut, clamp, out, prog} from '../core/ease';
import type {Ev} from '../core/types';

const INK = '#2f2a45';
const PASTEL = ['#d9d2fa', '#ffd3bf', '#c8efdc', '#ffe9a8', '#cfe6ff'];

const fadeOut = (e: Ev, f: number, o = 8) => 1 - prog(f, e.t + e.d - o, o);
const key = (w: string) => w.replace(/[^\p{L}\p{N}-]/gu, '').toLowerCase();
const isHi = (e: Ev, w: string) => ((e.hi ?? []) as string[]).includes(key(w));

/** 1. Label pastel: tiap baris di atas blok pastel membulat, sedikit miring bergantian. */
const Label = ({e, f}: {e: Ev; f: number}) => {
  const lines: string[] = e.lines;
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
      {lines.map((ln, i) => {
        const p = backOut(clamp(prog(f, e.t + i * 5, 16)));
        const hi = ln.split(' ').some((w) => isHi(e, w));
        return (
          <div key={i} style={{background: hi ? '#ffe08a' : PASTEL[(i + (e.tint ?? 0)) % PASTEL.length], color: INK, fontFamily: F.ui, fontWeight: 900, fontSize: e.size ?? 96, letterSpacing: -2.5, lineHeight: 1.05, padding: '14px 34px 20px', borderRadius: 30, boxShadow: '0 18px 40px rgba(47,42,69,0.28)', whiteSpace: 'nowrap', opacity: clamp(p * 3), transform: `translateY(${(1 - p) * 60}px) rotate(${(i % 2 ? 2.2 : -2.2) * clamp(p)}deg) scale(${0.8 + 0.2 * p})`}}>
            {ln}
          </div>
        );
      })}
    </div>
  );
};

/** 2. Stabilo: huruf tebal bergaris tepi putih, kata kunci disapu stabilo kuning. */
const Marker = ({e, f}: {e: Ev; f: number}) => {
  const lines: string[] = e.lines;
  const outline = '0 0 0 #fff, 4px 0 0 #fff, -4px 0 0 #fff, 0 4px 0 #fff, 0 -4px 0 #fff, 3px 3px 0 #fff, -3px 3px 0 #fff, 3px -3px 0 #fff, -3px -3px 0 #fff, 0 14px 30px rgba(47,42,69,0.35)';
  let n = 0;
  return (
    <div style={{textAlign: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: e.size ?? 112, lineHeight: 1.08, letterSpacing: -3, color: INK}}>
      {lines.map((ln, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {ln.split(' ').map((w, wi) => {
            const idx = n++;
            const p = out(prog(f, e.t + idx * 3, 12));
            const wipe = out(prog(f, e.t + idx * 3 + 6, 12));
            return (
              <span key={wi} style={{position: 'relative', display: 'inline-block', margin: '0 0.12em', opacity: p, transform: `translateY(${(1 - p) * 40}px)`}}>
                {isHi(e, w) && <span style={{position: 'absolute', left: '-0.12em', right: '-0.12em', top: '0.42em', bottom: '0.02em', background: '#ffd84d', borderRadius: '0.1em', transformOrigin: '0 50%', transform: `scaleX(${wipe}) rotate(-2deg)`, zIndex: 0, boxShadow: '0 6px 16px rgba(47,42,69,0.25)'}} />}
                <span style={{position: 'relative', zIndex: 1, textShadow: outline}}>{w}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** 3. Sel raksasa: judul di dalam sel terseleksi ala Sheets (garis biru, gagang isi, bilah fx). */
const Cell = ({e, f}: {e: Ev; f: number}) => {
  const lines: string[] = e.lines;
  const p = backOut(clamp(prog(f, e.t, 16)));
  const typed = clamp(prog(f, e.t + 4, 22));
  const all = lines.join(' ');
  const shown = all.slice(0, Math.round(all.length * typed));
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: clamp(p * 3), transform: `scale(${0.86 + 0.14 * p})`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, background: '#fff', borderRadius: 18, padding: '12px 26px', marginBottom: 22, boxShadow: '0 10px 26px rgba(32,33,36,0.22)', fontFamily: F.roboto, fontSize: 34, color: '#202124', maxWidth: 900}}>
        <span style={{fontStyle: 'italic', color: '#5f6368', fontWeight: 500}}>fx</span>
        <span style={{width: 2, height: 36, background: '#dadce0'}} />
        <span style={{whiteSpace: 'nowrap'}}>{shown}<span style={{opacity: Math.floor(f / 8) % 2 ? 0 : 1, color: '#1a73e8'}}>|</span></span>
      </div>
      <div style={{position: 'relative', background: 'rgba(255,255,255,0.96)', border: '7px solid #1a73e8', boxShadow: '0 0 0 6px rgba(26,115,232,0.22), 0 20px 44px rgba(32,33,36,0.3)', padding: '20px 40px 26px', fontFamily: F.roboto, fontWeight: 700, fontSize: e.size ?? 92, lineHeight: 1.08, letterSpacing: -1.5, color: '#202124', textAlign: 'center'}}>
        {lines.map((ln, i) => (
          <div key={i} style={{whiteSpace: 'nowrap'}}>
            {ln.split(' ').map((w, wi) => (
              <span key={wi} style={{color: isHi(e, w) ? '#0b57d0' : undefined}}>{w}{wi < ln.split(' ').length - 1 ? ' ' : ''}</span>
            ))}
          </div>
        ))}
        <div style={{position: 'absolute', right: -16, bottom: -16, width: 22, height: 22, background: '#1a73e8', border: '4px solid #fff', borderRadius: 3}} />
      </div>
    </div>
  );
};

/** 4. Sinematik: spreadsheet diredupkan, huruf putih sangat besar, kata kunci kuning. */
const Cinema = ({e, f}: {e: Ev; f: number}) => {
  const lines: string[] = e.lines;
  let n = 0;
  return (
    <div style={{textAlign: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: e.size ?? 128, lineHeight: 1.02, letterSpacing: -4, color: '#fff', textShadow: '0 8px 40px rgba(0,0,0,0.55)'}}>
      {lines.map((ln, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {ln.split(' ').map((w, wi) => {
            const idx = n++;
            const p = out(prog(f, e.t + idx * 3, 14));
            return (
              <span key={wi} style={{display: 'inline-block', margin: '0 0.11em', opacity: p, transform: `scale(${1.25 - 0.25 * p})`, filter: `blur(${(1 - p) * 8}px)`, color: isHi(e, w) ? '#ffd666' : '#fff'}}>
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** 5. Kertas tempel: catatan tempel miring dengan selotip, seperti ditempel di layar. */
const Sticky = ({e, f}: {e: Ev; f: number}) => {
  const lines: string[] = e.lines;
  const p = backOut(clamp(prog(f, e.t, 18)));
  const col = e.tint === undefined ? '#ffe9a8' : PASTEL[e.tint % PASTEL.length];
  const rot = e.rot ?? -3;
  return (
    <div style={{display: 'flex', justifyContent: 'center'}}>
      <div style={{position: 'relative', background: col, padding: '52px 56px 46px', boxSizing: 'border-box', whiteSpace: 'nowrap', transform: `translateY(${(1 - p) * -120}px) rotate(${rot * clamp(p, 0, 1.1)}deg) scale(${0.9 + 0.1 * p})`, opacity: clamp(p * 3), boxShadow: '0 28px 36px -18px rgba(47,42,69,0.45), 0 6px 14px rgba(47,42,69,0.15)', borderRadius: '6px 6px 6px 30px'}}>
        <div style={{position: 'absolute', left: '50%', top: -26, width: 230, height: 54, marginLeft: -115, background: 'rgba(255,255,255,0.62)', transform: 'rotate(2deg)', boxShadow: '0 2px 6px rgba(0,0,0,0.08)'}} />
        <div style={{fontFamily: F.ui, fontWeight: 850, fontSize: e.size ?? 92, lineHeight: 1.06, letterSpacing: -2.5, color: INK}}>
          {lines.map((ln, i) => (
            <div key={i}>
              {ln.split(' ').map((w, wi) => {
                const hi = isHi(e, w);
                const st: CSSProperties = hi ? {textDecoration: 'underline', textDecorationColor: '#f29b7b', textDecorationThickness: 12, textUnderlineOffset: 10} : {};
                return <span key={wi} style={st}>{w}{wi < ln.split(' ').length - 1 ? ' ' : ''}</span>;
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/** Lapisan judul: gaya dipilih per kejadian. Gaya 4 meredupkan layar di belakangnya. */
export const Titles = ({evs, f, P}: {evs: Ev[]; f: number; P: boolean}) => {
  const act = evs.filter((e) => e.k === 'ttl' && f >= e.t && f < e.t + e.d);
  return (
    <>
      {act.map((e, i) => {
        const a = fadeOut(e, f);
        const dim = e.variant === 4 ? out(prog(f, e.t, 10)) * a : 0;
        const body = [Label, Marker, Cell, Cinema, Sticky][(e.variant ?? 1) - 1];
        const Body = body;
        return (
          <div key={i}>
            {dim > 0 && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 38%, rgba(24,18,48,${0.5 * dim}) 0%, rgba(24,18,48,${0.78 * dim}) 100%)`}} />}
            <div style={{position: 'absolute', left: 0, right: 0, top: e.top ?? (P ? 420 : 300), display: 'flex', justifyContent: 'center', opacity: a}}>
              <Body e={e} f={f} />
            </div>
          </div>
        );
      })}
    </>
  );
};
