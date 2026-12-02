import type {CSSProperties} from 'react';
import {staticFile} from 'remotion';
import {F, useRt} from '../core/context';
import {backOut, clamp, out, prog} from '../core/ease';
import type {Ev} from '../core/types';
import {CfLesson, MiniCal} from './CfLesson';
import {ChapterCard} from './Chapter';
import {Face} from './Face';
import {CodeCard, Illus, SessionBadge} from './Illus';
import {VsBoard, VsTag} from './Versus';
import {BonusCards, FxParts, HkCal, Messy, WkCode} from './HariKerja';
import {Jalur, TeksBA} from './Teks';
import {AiDim, AiGrid, AiSens, AiSteps, AiSum, AiUlang} from './PilihAlat';
import {HaluBrief, HaluCard} from './Halu';
import {Meme} from './Meme';
import {TmBoard, TmCta} from './TopModel';
import {QueryCard} from './QueryCard';
import {Lotties} from './Lotties';
import {Titles} from './TitleStyles';

const fade = (e: Ev, f: number, i = 6, o = 8) => Math.min(prog(f, e.t, i), 1 - prog(f, e.t + e.d - o, o));
const active = (evs: Ev[], k: string, f: number) => evs.filter((e) => e.k === k && f >= e.t && f < e.t + e.d);

const ACCENT = '#f6c85f';

/** Judul langkah: teks polos di atas bayangan lembut (tanpa nomor, tanpa lencana); kata muncul bergantian. */
const StepTitle = ({e, f, P}: {e: Ev; f: number; P: boolean}) => {
  const a = fade(e, f, 8, 10);
  const words: string[] = String(e.title).split(' ');
  const bar = out(prog(f, e.t, 14));
  return (
    <div style={{opacity: a}}>
      <div style={{width: (P ? 84 : 60) * bar, height: P ? 8 : 6, borderRadius: 4, background: ACCENT, marginBottom: P ? 22 : 14}} />
      <div style={{fontFamily: F.ui, fontWeight: 800, fontSize: P ? 66 : 46, lineHeight: 1.08, letterSpacing: P ? -1.5 : -1, color: '#fff', textShadow: '0 3px 22px rgba(20,12,50,0.55)', maxWidth: P ? 880 : 760}}>
        {words.map((w, i) => {
          const p = out(prog(f, e.t + 3 + i * 3, 12));
          return (
            <span key={i} style={{display: 'inline-block', marginRight: '0.28em', opacity: p, transform: `translateY(${(1 - p) * 22}px)`}}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const heroLines = (text: string, P: boolean, light: boolean): JSX.Element[] =>
  String(text)
    .split('\n')
    .map((line, i) => {
      const st: CSSProperties = light
        ? {display: 'inline-block', padding: '0 0.16em', backgroundImage: 'linear-gradient(transparent 58%, rgba(255,214,102,0.95) 58%, rgba(255,214,102,0.95) 92%, transparent 92%)'}
        : {display: 'inline-block'};
      return (
        <div key={i}>
          <span style={st}>{line}</span>
        </div>
      );
    });

/** Latar pembuka tipografi kinetik: krem dengan gumpalan pastel yang melayang pelan. */
const KineticBackdrop = ({e, f}: {e: Ev; f: number}) => {
  const a = Math.min(e.t === 0 ? 1 : prog(f, e.t, 4), 1 - prog(f, e.t + e.d - 14, 14));
  const blobs = [
    {c: '#d9d2fa', x: 18, y: 20, r: 520, sx: 0.7, sy: 0.5},
    {c: '#ffd3bf', x: 85, y: 30, r: 460, sx: 0.5, sy: 0.8},
    {c: '#c8efdc', x: 25, y: 78, r: 500, sx: 0.8, sy: 0.6},
    {c: '#ffe9a8', x: 82, y: 82, r: 440, sx: 0.6, sy: 0.7},
  ];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: a, background: '#fff8ef', overflow: 'hidden'}}>
      {blobs.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${b.x}%`,
            top: `${b.y}%`,
            width: b.r,
            height: b.r,
            marginLeft: -b.r / 2 + Math.sin((f + i * 40) * 0.02 * b.sx) * 40,
            marginTop: -b.r / 2 + Math.cos((f + i * 70) * 0.017 * b.sy) * 40,
            borderRadius: '50%',
            background: b.c,
            filter: 'blur(70px)',
            opacity: 0.85,
          }}
        />
      ))}
    </div>
  );
};

/** Satu frasa tipografi kinetik: kata masuk bergantian dengan pantulan, kata kunci diberi penanda pastel. */
const KineticPhrase = ({e, f, P}: {e: Ev; f: number; P: boolean}) => {
  const lines: (string | {t: string; s?: number})[] = e.lines;
  const hi: Record<string, string> = e.hi ?? {};
  const size = e.size ?? (P ? 142 : 120);
  const outP = prog(f, e.t + e.d - 9, 9);
  let n = 0;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: e.top ?? (P ? 640 : 330), textAlign: 'center', opacity: 1 - outP, transform: `translateY(${-outP * 50}px)`, fontFamily: F.ui}}>
      {lines.map((ln, li) => {
        const line = typeof ln === 'string' ? ln : ln.t;
        const ls = typeof ln === 'string' ? size : ln.s ?? size;
        return (
        <div key={li} style={{fontWeight: 900, fontSize: ls, lineHeight: 1.1, letterSpacing: -3, color: '#2f2a45', whiteSpace: 'nowrap'}}>
          {line.split(' ').map((w, wi) => {
            const idx = n++;
            const p = backOut(clamp(prog(f, e.t + idx * 3, 15)));
            const key = w.replace(/[^\p{L}\p{N}-]/gu, '').toLowerCase();
            const col = hi[key];
            const wipe = out(prog(f, e.t + idx * 3 + 8, 12));
            return (
              <span key={wi} style={{display: 'inline-block', position: 'relative', margin: '0 0.12em', opacity: clamp(p * 3), transform: `translateY(${(1 - p) * 90}px) rotate(${(1 - p) * (idx % 2 ? 7 : -7)}deg) scale(${0.65 + 0.35 * p})`}}>
                {col && <span style={{position: 'absolute', left: '-0.08em', right: '-0.08em', top: '0.22em', bottom: '0.06em', background: col, borderRadius: '0.16em', transformOrigin: '0 50%', transform: `scaleX(${wipe}) rotate(-1.6deg)`, zIndex: -1}} />}
                {w}
              </span>
            );
          })}
        </div>
        );
      })}
    </div>
  );
};

const RoadIcon = ({name}: {name: string}) => {
  if (name === 'chart')
    return (
      <svg width="132" height="132" viewBox="0 0 132 132">
        <rect x="14" y="62" width="26" height="56" rx="7" fill="#b9aef2" />
        <rect x="53" y="30" width="26" height="88" rx="7" fill="#8b7de0" />
        <rect x="92" y="48" width="26" height="70" rx="7" fill="#8fd3b6" />
      </svg>
    );
  if (name === 'table')
    return (
      <svg width="132" height="132" viewBox="0 0 132 132">
        <rect x="14" y="20" width="104" height="92" rx="12" fill="#fff" stroke="#8b7de0" strokeWidth="8" />
        <path d="M14 48 H118 M14 76 H118 M50 20 V112" stroke="#8b7de0" strokeWidth="7" />
        <rect x="18" y="24" width="96" height="22" rx="6" fill="#d9d2fa" />
      </svg>
    );
  if (name === 'shield')
    return (
      <svg width="132" height="132" viewBox="0 0 132 132">
        <path d="M66 12 L112 30 V62 C112 92 92 110 66 120 C40 110 20 92 20 62 V30 Z" fill="#c8efdc" stroke="#3aa57a" strokeWidth="7" strokeLinejoin="round" />
        <path d="M44 66 L60 82 L90 50" fill="none" stroke="#2f2a45" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (name === 'search')
    return (
      <svg width="132" height="132" viewBox="0 0 132 132">
        <circle cx="56" cy="56" r="36" fill="#fff" stroke="#f29b7b" strokeWidth="9" />
        <path d="M82 82 L114 114" stroke="#2f2a45" strokeWidth="12" strokeLinecap="round" />
      </svg>
    );
  if (name === 'colors')
    // tabel dengan baris berwarna (conditional formatting, episode Laporan)
    return (
      <svg width="132" height="132" viewBox="0 0 132 132">
        <rect x="14" y="20" width="104" height="92" rx="12" fill="#fff" stroke="#e58a6a" strokeWidth="8" />
        <rect x="18" y="50" width="96" height="24" fill="#ffd6cc" />
        <rect x="18" y="78" width="96" height="26" rx="4" fill="#cdeedd" />
        <path d="M14 48 H118 M14 76 H118 M50 20 V112" stroke="#e58a6a" strokeWidth="6" />
      </svg>
    );
  if (name === 'clock')
    return (
      <svg width="132" height="132" viewBox="0 0 132 132">
        <circle cx="66" cy="66" r="52" fill="#fff" stroke="#f29b7b" strokeWidth="9" />
        <path d="M66 34 V68 L88 80" fill="none" stroke="#2f2a45" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  return <img src={staticFile(`logos/${name}`)} style={{width: 124, height: 124, objectFit: 'contain'}} />;
};

/** Peta jalan: kartu pastel (ikon + satu kata) muncul bergantian; `items[i].at` = frame absolut kartu i muncul. Hanya landscape. */
const Roadmap = ({e, f}: {e: Ev; f: number}) => {
  const items: {label: string; icon: string; at: number; tint: string}[] = e.items;
  const a = Math.min(prog(f, e.t, 8), 1 - prog(f, e.t + e.d - 10, 10));
  const W: number = e.cardW ?? 270;
  const G = 62;
  const x0 = (1920 - (items.length * W + (items.length - 1) * G)) / 2;
  const top = e.top ?? 330;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: a, fontFamily: F.ui}}>
      {items.map((it, i) => {
        const p = backOut(clamp(prog(f, it.at, 18)));
        const x = x0 + i * (W + G);
        const link = i > 0 ? out(prog(f, it.at - 4, 14)) : 0;
        return (
          <div key={i}>
            {i > 0 && (
              <div style={{position: 'absolute', left: x - G + 12, top: top + 150, width: (G - 24) * link, height: 8, borderRadius: 4, background: '#b9aef2'}}>
                <div style={{position: 'absolute', right: -6, top: -6, width: 0, height: 0, borderTop: '10px solid transparent', borderBottom: '10px solid transparent', borderLeft: '14px solid #b9aef2', opacity: link}} />
              </div>
            )}
            <div style={{position: 'absolute', left: x, top, width: W, height: 330, boxSizing: 'border-box', borderRadius: 44, background: it.tint, boxShadow: '0 22px 50px rgba(70,50,130,0.26)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, opacity: clamp(p * 3), transform: `translateY(${(1 - clamp(p, 0, 1.08)) * 70}px) scale(${0.8 + 0.2 * clamp(p, 0, 1.08)})`}}>
              <RoadIcon name={it.icon} />
              <div style={{fontWeight: 800, fontSize: e.labelSize ?? 46, letterSpacing: -1, color: '#2f2a45', textAlign: 'center', lineHeight: 1.05}}>{it.label}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Subtitle: kapsul gelap, kata yang sedang diucapkan menyala kuning dan membesar sedikit. */
const Subtitle = ({e, f, P}: {e: Ev; f: number; P: boolean}) => {
  const words: {w: string; t0: number; t1: number}[] = e.words;
  const inP = out(prog(f, e.t, 6));
  const outP = prog(f, e.t + e.d - 4, 4);
  const chars = words.reduce((a, w) => a + w.w.length + 1, 0);
  const fs = (P ? (chars > 24 ? 50 : 60) : chars > 24 ? 34 : 40);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: P ? 1488 : undefined, bottom: P ? undefined : 34, display: 'flex', justifyContent: 'center', opacity: inP * (1 - outP), transform: `translateY(${(1 - inP) * 14}px) scale(${0.94 + 0.06 * inP})`}}>
      <div style={{background: 'rgba(38,28,74,0.9)', borderRadius: P ? 40 : 28, padding: P ? '18px 38px' : '10px 26px', fontFamily: F.ui, fontWeight: 800, fontSize: fs, letterSpacing: -0.5, whiteSpace: 'nowrap', boxShadow: '0 12px 34px rgba(30,20,70,0.35)'}}>
        {words.map((w, i) => {
          const now = f >= w.t0 && f < w.t1;
          const done = f >= w.t1;
          return (
            <span key={i} style={{display: 'inline-block', marginRight: i < words.length - 1 ? '0.28em' : 0, color: now ? '#ffd666' : '#fff', opacity: done || now ? 1 : 0.55, transform: `scale(${now ? 1.09 : 1})`, transition: 'none'}}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Lapisan layar (di luar kamera): judul langkah, caption, judul besar, HUD pintasan.
 * Posisi memakai zona aman tiap format (portrait mengikuti zona Reels).
 */
export const Overlay = () => {
  const {rt, f} = useRt();
  const {fmt, evs} = rt;
  const P = fmt.portrait;
  const steps = active(evs, 'step', f);
  const caps = active(evs, 'cap', f);
  const huds = active(evs, 'hud', f);
  const hero = caps.filter((c) => c.style === 'hero');
  const cards = caps.filter((c) => c.style === 'card');
  const codes = caps.filter((c) => c.style === 'code');
  const normal = caps.filter((c) => c.style !== 'hero' && c.style !== 'card' && c.style !== 'code');
  const heroA = hero.length ? Math.max(...hero.map((c) => fade(c, f, 10, 12))) : 0;
  const heroLight = hero.some((c) => c.tone === 'light');
  const stepA = steps.length ? Math.max(...steps.map((s) => fade(s, f, 8, 10))) : 0;

  return (
    <>
      {/* latar krem paling bawah: kartu teks, hero, peta jalan, dan judul kinetik tampil di atasnya */}
      {active(evs, 'kinbg', f).map((e, i) => <KineticBackdrop key={`kb${i}`} e={e} f={f} />)}
      {/* bayangan lembut di bawah judul langkah */}
      {stepA > 0.001 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: P ? 0 : undefined,
            bottom: P ? undefined : 0,
            height: P ? 440 : 320,
            opacity: stepA,
            background: P
              ? 'linear-gradient(180deg, rgba(38,28,74,0.93) 0%, rgba(38,28,74,0.86) 48%, rgba(38,28,74,0.5) 78%, rgba(38,28,74,0) 100%)'
              : 'linear-gradient(0deg, rgba(38,28,74,0.7) 0%, rgba(38,28,74,0.4) 55%, rgba(38,28,74,0) 100%)',
          }}
        />
      )}
      {heroA > 0.001 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: heroLight
              ? `rgba(255,247,239,${0.86 * heroA})`
              : `linear-gradient(rgba(6,8,18,${0.55 * heroA}), rgba(6,8,18,${0.72 * heroA}))`,
          }}
        />
      )}
      {hero.map((c, i) => {
        const a = fade(c, f, 10, 12);
        const light = c.tone === 'light';
        const y = (1 - out(prog(f, c.t, 16))) * 34;
        return (
          <div key={i} style={{position: 'absolute', left: P ? 60 : 160, right: P ? 60 : 160, top: c.top ?? (P ? 700 : 380), textAlign: 'center', opacity: a, transform: `translateY(${y}px)`, fontFamily: F.ui}}>
            <div style={{fontWeight: 800, fontSize: c.size ?? (P ? 108 : 96), lineHeight: 1.16, color: light ? '#2f2a45' : '#fff', letterSpacing: -2, textShadow: light ? 'none' : '0 6px 30px rgba(0,0,0,0.5)'}}>{heroLines(c.text, P, light)}</div>
            {c.sub && <div style={{marginTop: 30, fontWeight: 650, whiteSpace: 'pre-line', fontSize: P ? 46 : 38, color: light ? '#7a5fd3' : '#ffd978', textShadow: light ? 'none' : '0 3px 12px rgba(0,0,0,0.5)'}}>{c.sub}</div>}
          </div>
        );
      })}

      {cards.map((c, i) => {
        const a = fade(c, f, 8, 10);
        const pop = backOut(prog(f, c.t, 16));
        return (
          <div key={`card${i}`} style={{position: 'absolute', left: 0, right: 0, top: c.top ?? (P ? 1235 : 640), display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - clamp(pop, 0, 1)) * 40}px) scale(${0.88 + 0.12 * clamp(pop, 0, 1.08)})`}}>
            <div style={{background: c.tint ?? '#ffe9a8', color: '#2f2a45', borderRadius: P ? 44 : 32, padding: P ? '30px 52px' : '20px 38px', fontFamily: F.ui, fontWeight: 800, fontSize: c.size ?? (P ? 70 : 52), lineHeight: 1.12, letterSpacing: -1.2, textAlign: 'center', whiteSpace: 'pre-line', boxShadow: '0 16px 40px rgba(70,50,130,0.30)', maxWidth: P ? 960 : 900}}>
              {c.text}
            </div>
          </div>
        );
      })}

      {codes.map((c, i) => <CodeCard key={`code${i}`} e={c} f={f} />)}

      {(() => {
        const cap = (c: Ev, i: number) => {
          const a = fade(c, f);
          return (
            <div key={`c${i}`} style={{display: 'flex', justifyContent: P ? 'center' : 'flex-start', opacity: a, transform: `translateY(${(1 - a) * 14}px)`}}>
              <div style={{maxWidth: P ? 940 : 760, background: 'rgba(14,15,22,0.84)', color: '#fff', borderRadius: P ? 30 : 20, padding: P ? '20px 38px' : '12px 26px', fontFamily: F.ui, fontWeight: 650, fontSize: P ? 46 : 30, lineHeight: 1.25, textAlign: P ? 'center' : 'left', whiteSpace: 'pre-line', boxShadow: '0 8px 28px rgba(0,0,0,0.4)'}}>{c.text}</div>
            </div>
          );
        };
        if (P) {
          return (
            <>
              <div style={{position: 'absolute', left: 72, right: 72, top: 150}}>{steps.map((s, i) => <StepTitle key={i} e={s} f={f} P />)}</div>
              <div style={{position: 'absolute', left: 70, right: 70, top: 1496}}>{normal.map(cap)}</div>
            </>
          );
        }
        // landscape: kolom kiri-bawah, judul langkah di atas caption, di sisi kiri dock
        return (
          <div style={{position: 'absolute', left: 56, bottom: 104, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start'}}>
            {steps.map((s, i) => <StepTitle key={i} e={s} f={f} P={false} />)}
            {normal.map(cap)}
          </div>
        );
      })()}

      {active(evs, 'roadmap', f).map((e, i) => <Roadmap key={`rm${i}`} e={e} f={f} />)}
      {active(evs, 'kin', f).map((e, i) => <KineticPhrase key={`kp${i}`} e={e} f={f} P={P} />)}
      {active(evs, 'cflesson', f).map((e, i) => <CfLesson key={`cl${i}`} e={e} f={f} />)}
      {active(evs, 'minical', f).map((e, i) => <MiniCal key={`mc${i}`} e={e} f={f} />)}
      {active(evs, 'hkcal', f).map((e, i) => <HkCal key={`hc${i}`} e={e} f={f} />)}
      {active(evs, 'fxparts', f).map((e, i) => <FxParts key={`fp${i}`} e={e} f={f} />)}
      {active(evs, 'wkcode', f).map((e, i) => <WkCode key={`wk${i}`} e={e} f={f} />)}
      {active(evs, 'bonus', f).map((e, i) => <BonusCards key={`bn${i}`} e={e} f={f} />)}
      {active(evs, 'messy', f).map((e, i) => <Messy key={`ms${i}`} e={e} f={f} />)}
      {active(evs, 'teksba', f).map((e, i) => <TeksBA key={`tb${i}`} e={e} f={f} />)}
      {active(evs, 'jalur', f).map((e, i) => <Jalur key={`jl${i}`} e={e} f={f} />)}
      {active(evs, 'aidim', f).map((e, i) => <AiDim key={`ad${i}`} e={e} f={f} />)}
      {active(evs, 'aigrid', f).map((e, i) => <AiGrid key={`ag${i}`} e={e} f={f} />)}
      {active(evs, 'aiulang', f).map((e, i) => <AiUlang key={`au${i}`} e={e} f={f} />)}
      {active(evs, 'aisens', f).map((e, i) => <AiSens key={`as${i}`} e={e} f={f} />)}
      {active(evs, 'aisteps', f).map((e, i) => <AiSteps key={`ax${i}`} e={e} f={f} />)}
      {active(evs, 'aisum', f).map((e, i) => <AiSum key={`am${i}`} e={e} f={f} />)}
      {active(evs, 'tmboard', f).map((e, i) => <TmBoard key={`tb2${i}`} e={e} f={f} />)}
      {active(evs, 'tmcta', f).map((e, i) => <TmCta key={`tc${i}`} e={e} f={f} />)}
      {active(evs, 'halucard', f).map((e, i) => <HaluCard key={`hc2${i}`} e={e} f={f} />)}
      {active(evs, 'halubrief', f).map((e, i) => <HaluBrief key={`hb${i}`} e={e} f={f} />)}
      {/* wajah di bawah Lottie: aksen Lottie boleh menempel di tepi lingkaran wajah */}
      {active(evs, 'face', f).map((e, i) => <Face key={`fc${i}`} e={e} f={f} />)}
      <Lotties />
      {active(evs, 'illus', f).map((e, i) => <Illus key={`il${i}`} e={e} f={f} P={P} />)}
      {active(evs, 'badge', f).map((e, i) => <SessionBadge key={`bd${i}`} e={e} f={f} />)}
      {active(evs, 'vsboard', f).map((e, i) => <VsBoard key={`vb${i}`} e={e} f={f} />)}
      {active(evs, 'vstag', f).map((e, i) => <VsTag key={`vt${i}`} e={e} f={f} />)}
      {active(evs, 'chapter', f).map((e, i) => <ChapterCard key={`ch${i}`} e={e} f={f} />)}
      {active(evs, 'meme', f).map((e, i) => <Meme key={`mm${i}`} e={e} f={f} />)}
      {active(evs, 'qcard', f).map((e, i) => <QueryCard key={`qc${i}`} e={e} f={f} />)}
      <Titles evs={evs} f={f} P={P} />
      {active(evs, 'sub', f).map((e, i) => <Subtitle key={`sb${i}`} e={e} f={f} P={P} />)}

      {huds.map((h, i) => {
        const a = fade(h, f, 5, 6);
        return (
          <div key={i} style={{position: 'absolute', left: 0, right: 0, top: P ? 1396 : undefined, bottom: P ? undefined : 232, display: 'flex', justifyContent: 'center', opacity: a, transform: `scale(${0.9 + 0.1 * clamp(a * 1.2)})`}}>
            <div style={{background: 'rgba(30,30,36,0.9)', color: '#fff', borderRadius: 18, padding: P ? '10px 32px' : '6px 22px', fontFamily: F.ui, fontWeight: 600, fontSize: P ? 44 : 28, border: '2px solid rgba(255,255,255,0.35)', letterSpacing: 2}}>{h.text}</div>
          </div>
        );
      })}
    </>
  );
};
