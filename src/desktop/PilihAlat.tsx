// Episode AI0-0 "Alat AI mana yang cocok buat kerjaanmu?" (naskah/ai0-0-pilih-alat.md), portrait 1080×1920.
// Semua adegan di desktop macOS. Ikon produk = berkas resmi di public/logos/ai (merek dagang pemiliknya, ASSETS.md).
// Semua waktu di props = frame absolut.
//  DUNIA (digambar di Desktop, ikut kamera):
//   - AiFinderLayer (`aifinder`): jendela Finder "Aplikasi AI" berisi tiga kelompok ikon (Chat AI, Agen kode, Browser AI).
//     Props: {at (muncul), hot: [{group, at}] (ikon kelompok melompat), sel: [{icon, at}] (ikon terpilih ala Finder),
//             tip: {at, to, icons} (tooltip ikon AI di samping ikon Chrome; kotaknya = finderTip())}
//     Geometri: FINDER + finderIcon()/finderRow() (satu sumber untuk gambar, kamera, dan kursor).
//  LAYAR (overlay, momen sinematik di atas desktop yang diredupkan):
//   - AiDim (`aidim`): layar diredupkan + blur tipis. Props: {a?, blur?}
//   - AiGrid (`aigrid`): empat kartu pertanyaan bergambar naik berurutan lalu melayang. Props: {top, at: number[]}
//   - AiUlang (`aiulang`): kalender tiap minggu + panah ulang → agen kode → berkas. Props: {top, calAt, toolAt, fileAt}
//   - AiSens (`aisens`): gembok + nomor buatan disamarkan + dua chip + chip "ada episodenya sendiri" (TANPA ID episode). Props: {top, maskAt, chips: [{t, at}], epAt}
//   - AiSteps (`aisteps`): lima langkah besar menyala per kata. Props: {top, steps: [{w, at}]}
//   - AiSum (`aisum`): CTA, empat pertanyaan dengan jawaban bergambar + kartu Next. Props: {top, nextAt}
// Aturan user (30 Nov 2026): tanpa teks kecil/subjudul di bawah judul atau kartu; jangan tampilkan ID episode internal.
import type {ReactNode} from 'react';
import {staticFile} from 'remotion';
import {F, useRt} from '../core/context';
import {backOut, clamp, out, prog} from '../core/ease';
import {LottieAt} from './Lotties';
import {AI_TINT, FULL_BLEED, ICON_NAME, BROWSER_AI, AI_GROUPS, FINDER, finderH, finderRect, secY, finderIcon, finderRow, finderTip, rectStr} from './pilihalat-layout';

export {AI_GROUPS, AI_TINT, BROWSER_AI} from './pilihalat-layout';
import type {Ev} from '../core/types';

const INK = '#2f2a45';
const SOFT = '#6b6585';
const fadeIO = (e: Ev, f: number, a = 8, b = 10) => Math.min(prog(f, e.t, a), 1 - prog(f, e.t + e.d - b, b));
const pop = (f: number, at: number, d = 16) => backOut(clamp(prog(f, at, d)));
const popStyle = (p: number, dy = 40) => ({opacity: clamp(p * 2.5), transform: `translateY(${(1 - clamp(p, 0, 1)) * dy}px) scale(${0.86 + 0.14 * clamp(p, 0, 1.08)})`});

/** Ikon aplikasi AI resmi: berlatar penuh dipotong membulat, transparan di atas ubin putih. */
export const AppIcon = ({name, size}: {name: string; size: number}) => {
  const r = size * 0.23;
  if (FULL_BLEED.has(name))
    return <img src={staticFile(`logos/ai/${name}.png`)} style={{width: size, height: size, borderRadius: r, display: 'block', boxShadow: '0 3px 8px rgba(30,20,60,0.22)'}} />;
  return (
    <div style={{width: size, height: size, borderRadius: r, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 8px rgba(30,20,60,0.22)'}}>
      <img src={staticFile(name === 'chrome' ? 'logos/chrome.svg' : `logos/ai/${name}.png`)} style={{width: size * 0.7, height: size * 0.7, objectFit: 'contain'}} />
    </div>
  );
};

const AiFinder = ({e, f}: {e: Ev; f: number}) => {
  const p = backOut(clamp(prog(f, e.at ?? e.t, 14)));
  const hot: {group: number; at: number}[] = e.hot ?? [];
  const sel: {icon: string; at: number}[] = e.sel ?? [];
  const selNow = [...sel].reverse().find((s) => f >= s.at)?.icon;
  return (
    <div style={{position: 'absolute', left: FINDER.x, top: FINDER.y, width: FINDER.w, height: finderH(), borderRadius: 14, background: 'rgba(246,245,250,0.97)', boxShadow: '0 28px 60px rgba(10,6,40,0.5), 0 0 0 1px rgba(0,0,0,0.08)', overflow: 'hidden', opacity: clamp(p * 2), transform: `scale(${0.9 + 0.1 * clamp(p, 0, 1.04)})`, transformOrigin: '50% 60%', fontFamily: F.ui}}>
      <div style={{height: FINDER.bar, background: 'linear-gradient(#ecebf1,#e2e1e9)', borderBottom: '1px solid #d4d3dc', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9}}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
          <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />
        ))}
        <div style={{flex: 1, textAlign: 'center', fontWeight: 700, fontSize: 18, color: '#3a3747', marginRight: 60}}>Aplikasi AI</div>
      </div>
      {AI_GROUPS.map((g, gi) => (
        <div key={gi} style={{position: 'absolute', left: FINDER.padX, top: secY(gi) - FINDER.y, width: FINDER.w - FINDER.padX * 2}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, height: 26}}>
            <div style={{width: 12, height: 12, borderRadius: 6, background: g.tint, boxShadow: 'inset 0 0 0 1.5px rgba(47,42,69,0.25)'}} />
            <div style={{fontWeight: 800, fontSize: 19, color: '#4a4660', letterSpacing: 0.2}}>{g.label}</div>
            <div style={{flex: 1, height: 1, background: '#dcdae5', marginLeft: 6}} />
          </div>
          <div style={{display: 'flex', marginTop: 8}}>
            {g.icons.map((n, i) => {
              const h = hot.filter((x) => x.group === gi && f >= x.at + i * 3).pop();
              const bp = h ? prog(f, h.at + i * 3, 24) : 1;
              const bounce = h && bp < 1 ? -22 * Math.abs(Math.sin(bp * Math.PI * 2)) * (1 - bp) : 0;
              const on = selNow === n;
              return (
                <div key={n} style={{width: FINDER.cell, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
                  <div style={{padding: 4, borderRadius: 16, background: on ? 'rgba(60,60,80,0.14)' : 'transparent', transform: `translateY(${bounce}px)`}}>
                    <AppIcon name={n} size={FINDER.icon - 8} />
                  </div>
                  <div style={{fontSize: 16, fontWeight: 650, color: on ? '#fff' : '#2f2d3a', background: on ? '#2d6ee0' : 'transparent', borderRadius: 5, padding: '1px 7px', whiteSpace: 'nowrap'}}>{ICON_NAME[n]}</div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      {e.tip && f >= e.tip.at && f < e.tip.to && <FinderTip tip={e.tip} f={f} />}
    </div>
  );
};

/** Gelembung tooltip (gaya popover macOS) berisi ikon AI, panah menunjuk ke ikon Chrome. */
const FinderTip = ({tip, f}: {tip: {at: number; to: number; icons: string[]}; f: number}) => {
  const r = finderTip(tip.icons.length);
  const p = backOut(clamp(prog(f, tip.at, 12)));
  const o = clamp(p * 2.5) * (1 - prog(f, tip.to - 6, 6));
  return (
    <div style={{position: 'absolute', left: r.x - FINDER.x, top: r.y - FINDER.y, width: r.w, height: r.h, boxSizing: 'border-box', borderRadius: 18, background: '#fff', boxShadow: '0 14px 34px rgba(20,12,50,0.32), 0 0 0 1px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: o, transform: `translateX(${(1 - clamp(p, 0, 1)) * -18}px) scale(${0.85 + 0.15 * clamp(p, 0, 1.05)})`, transformOrigin: '0 50%'}}>
      <div style={{position: 'absolute', left: -9, top: r.h / 2 - 9, width: 18, height: 18, background: '#fff', transform: 'rotate(45deg)', boxShadow: '-2px 2px 4px rgba(0,0,0,0.06)'}} />
      {tip.icons.map((n, i) => {
        const ip = backOut(clamp(prog(f, tip.at + 4 + i * 4, 12)));
        return (
          <div key={n} style={{opacity: clamp(ip * 2.5), transform: `translateY(${(1 - clamp(ip, 0, 1)) * 14}px) scale(${0.7 + 0.3 * clamp(ip, 0, 1.1)})`}}>
            <AppIcon name={n} size={56} />
          </div>
        );
      })}
    </div>
  );
};

/** lapisan dunia: dipasang di Desktop (di bawah kursor). */
export const AiFinderLayer = () => {
  const {rt, f} = useRt();
  return (
    <>
      {rt.evs
        .filter((e) => e.k === 'aifinder' && f >= e.t && f < e.t + e.d)
        .map((e, i) => (
          <AiFinder key={i} e={e} f={f} />
        ))}
    </>
  );
};

// ===================================================================== layar: peredupan sinematik
export const AiDim = ({e, f}: {e: Ev; f: number}) => {
  const k = fadeIO(e, f, 9, 9);
  const a = k * (e.a ?? 1);
  const blur = (e.blur ?? 7) * k;
  return <div style={{position: 'absolute', inset: 0, backdropFilter: `blur(${blur.toFixed(2)}px)`, background: `radial-gradient(ellipse at 50% 45%, rgba(16,12,36,${0.5 * a}) 0%, rgba(16,12,36,${0.74 * a}) 100%)`}} />;
};

// ---------- ikon garis sederhana (tanpa emoji) ----------
const Line = ({name, size = 120, c = INK}: {name: string; size?: number; c?: string}) => {
  const s = {fill: 'none', stroke: c, strokeWidth: 4.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {name === 'tas' && (
        <g {...s}>
          <rect x={10} y={20} width={44} height={32} rx={6} />
          <path d="M24 20 V15 A3 3 0 0 1 27 12 H37 A3 3 0 0 1 40 15 V20 M10 34 H54" />
        </g>
      )}
      {name === 'ulang' && (
        <g {...s}>
          <path d="M50 26 A19 19 0 0 0 16 20 M14 38 A19 19 0 0 0 48 44" />
          <path d="M50 14 V26 H38 M14 50 V38 H26" />
        </g>
      )}
      {name === 'gembok' && (
        <g {...s}>
          <rect x={14} y={28} width={36} height={28} rx={6} />
          <path d="M22 28 V20 A10 10 0 0 1 42 20 V28" />
          <circle cx={32} cy={41} r={3.4} fill={c} />
          <path d="M32 44 V49" />
        </g>
      )}
      {name === 'centang' && (
        <g {...s}>
          <circle cx={32} cy={32} r={22} />
          <path d="M22 33 L29 40 L43 25" />
        </g>
      )}
      {name === 'berkas' && (
        <g {...s}>
          <path d="M16 8 H38 L50 20 V56 H16 Z" />
          <path d="M38 8 V20 H50" />
          <path d="M28 30 L40 37.5 L28 45 Z" fill={c} />
        </g>
      )}
    </svg>
  );
};

// ---------- empat kartu pertanyaan (adegan tunda): bergambar, tanpa teks kecil ----------
const MiniCal = ({w = 170, hl = 1}: {w?: number; hl?: number}) => (
  <div style={{width: w, borderRadius: 18, background: '#fff', overflow: 'hidden', boxShadow: '0 10px 22px rgba(47,42,69,0.2)'}}>
    <div style={{height: w * 0.2, background: '#f29b7b'}} />
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: w * 0.04, padding: w * 0.08}}>
      {Array.from({length: 15}, (_, i) => (
        <div key={i} style={{height: w * 0.1, borderRadius: 4, background: i % 5 === 0 && hl > Math.floor(i / 5) / 3 ? '#ffb796' : '#ece8f7'}} />
      ))}
    </div>
  </div>
);
const Badge = ({bg, children, size = 76}: {bg: string; children: ReactNode; size?: number}) => (
  <div style={{width: size, height: size, borderRadius: size / 2, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 18px rgba(47,42,69,0.25)', border: '4px solid #fff', boxSizing: 'border-box'}}>{children}</div>
);
const Check = ({size = 30}: {size?: number}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M5 12.5 L10 17 L19 7" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const GRID = [
  {q: 'Kerjaanmu apa?', from: '#f1edff', to: AI_TINT.lav},
  {q: 'Bakal diulang?', from: '#eefbf4', to: AI_TINT.mint},
  {q: 'Datanya sensitif?', from: '#fff3ec', to: AI_TINT.peach},
  {q: 'Udah punya yang mana?', from: '#eef6ff', to: AI_TINT.sky},
];
const GridArt = ({i, f, at}: {i: number; f: number; at: number}) => {
  const b = (k: number) => clamp(backOut(clamp(prog(f, at + 6 + k * 4, 14))), 0, 1.1);
  if (i === 0) {
    const icons = ['gemini', 'claude-code', 'chrome'];
    return (
      <div style={{position: 'relative', width: 250, height: 150}}>
        {icons.map((n, k) => (
          <div key={n} style={{position: 'absolute', left: 10 + k * 76, top: k === 1 ? 6 : 30, transform: `rotate(${(k - 1) * 12}deg) scale(${b(k)})`, zIndex: k === 1 ? 2 : 1}}>
            <AppIcon name={n} size={k === 1 ? 104 : 90} />
          </div>
        ))}
      </div>
    );
  }
  if (i === 1)
    return (
      <div style={{position: 'relative', width: 250, height: 150}}>
        <div style={{position: 'absolute', left: 20, top: 4, transform: `scale(${b(0)})`}}>
          <MiniCal w={170} hl={prog(f, at + 14, 30) * 3} />
        </div>
        <div style={{position: 'absolute', left: 156, top: 64, transform: `scale(${b(1)}) rotate(${out(prog(f, at + 14, 30)) * 360}deg)`}}>
          <Badge bg={AI_TINT.butter}>
            <Line name="ulang" size={52} />
          </Badge>
        </div>
      </div>
    );
  if (i === 2)
    return (
      <div style={{position: 'relative', width: 250, height: 150}}>
        <div style={{position: 'absolute', left: 63, top: -14, width: 124, height: 124, transform: `scale(${b(0)})`}}>
          <LottieAt name="ikon-perisai" from={at + 6} dur={9999} w={124} h={124} color="#d9673f" />
        </div>
        <div style={{position: 'absolute', left: 8, top: 104, fontFamily: F.mono, fontWeight: 700, fontSize: 26, color: INK, background: '#fff', borderRadius: 14, padding: '6px 14px', boxShadow: '0 6px 14px rgba(47,42,69,0.18)', transform: `scale(${b(1)})`, whiteSpace: 'nowrap'}}>0812-••••-••••</div>
      </div>
    );
  return (
    <div style={{position: 'relative', width: 250, height: 150}}>
      {['chatgpt', 'claude', 'gemini'].map((n, k) => (
        <div key={n} style={{position: 'absolute', left: 6 + k * 80, top: 40, transform: `scale(${b(k)})`, opacity: k === 1 ? 1 : 0.5}}>
          <AppIcon name={n} size={74} />
        </div>
      ))}
      <div style={{position: 'absolute', left: 122, top: 0, transform: `scale(${b(3)})`, zIndex: 2}}>
        <Badge bg="#3fb47c" size={58}>
          <Check />
        </Badge>
      </div>
    </div>
  );
};

export const AiGrid = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f, 4, 8);
  const at: number[] = e.at;
  const box = 410;
  const gap = 26;
  return (
    <div style={{position: 'absolute', left: (1080 - box * 2 - gap) / 2, top: e.top ?? 600, width: box * 2 + gap, display: 'flex', flexWrap: 'wrap', gap, opacity: a}}>
      {GRID.map((g, i) => {
        const p = pop(f, at[i], 18);
        const bob = Math.sin((f - at[i]) * 0.07 + i * 1.3) * 6 * clamp(prog(f, at[i] + 18, 12));
        return (
          <div key={i} style={{opacity: clamp(p * 2.5), transform: `translateY(${(1 - clamp(p, 0, 1)) * 90 + bob}px) scale(${0.86 + 0.14 * clamp(p, 0, 1.08)})`, width: box, height: 360, boxSizing: 'border-box', borderRadius: 46, background: `linear-gradient(160deg, ${g.from} 0%, ${g.to} 100%)`, boxShadow: '0 22px 46px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.8)', position: 'relative', overflow: 'hidden', padding: '30px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between'}}>
            <div style={{position: 'absolute', right: 18, top: -26, fontFamily: F.ui, fontWeight: 900, fontSize: 190, color: 'rgba(255,255,255,0.55)', lineHeight: 1}}>{i + 1}</div>
            <div style={{width: 250 * 1.36, height: 150 * 1.36, marginTop: 14, display: 'flex', justifyContent: 'center'}}>
              <div style={{transform: 'scale(1.36)', transformOrigin: '50% 0'}}>
                <GridArt i={i} f={f} at={at[i]} />
              </div>
            </div>
            <div style={{position: 'relative', fontFamily: F.ui, fontWeight: 900, fontSize: i === 3 ? 36 : 40, color: INK, letterSpacing: -0.8, textAlign: 'center', lineHeight: 1.08}}>{g.q}</div>
          </div>
        );
      })}
    </div>
  );
};

const IconRow = ({icons, size, gap = 10}: {icons: string[]; size: number; gap?: number}) => (
  <div style={{display: 'flex', gap, justifyContent: 'center'}}>
    {icons.map((n) => (
      <AppIcon key={n} name={n} size={size} />
    ))}
  </div>
);

const ToolCard = ({name, icons, tint, hl}: {name: string; icons: string[]; tint: string; hl?: boolean}) => (
  <div style={{width: 360, minHeight: 200, boxSizing: 'border-box', borderRadius: 34, background: tint, border: hl ? `5px solid ${INK}` : '5px solid transparent', padding: '26px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: '0 12px 28px rgba(70,50,130,0.16)'}}>
    <IconRow icons={icons} size={76} />
    <div style={{fontFamily: F.ui, fontWeight: 900, fontSize: 48, color: INK, letterSpacing: -1}}>{name}</div>
  </div>
);

const Arrow = ({p}: {p: number}) => (
  <svg width={70} height={40} viewBox="0 0 70 40" style={{opacity: clamp(p * 2), flexShrink: 0}}>
    <path d={`M4 20 H${4 + 54 * out(clamp(p))}`} stroke="#8d86a8" strokeWidth={6} strokeLinecap="round" fill="none" />
    {p > 0.6 && <path d="M46 8 L60 20 L46 32" stroke="#8d86a8" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
  </svg>
);

// ---------- pertanyaan 2: hasilnya berkas, tinggal jalankan lagi ----------
const BigCalendar = ({p, hl}: {p: number; hl: number}) => (
  <div style={{width: 420, borderRadius: 30, background: '#fff', overflow: 'hidden', boxShadow: '0 14px 30px rgba(70,50,130,0.18)', ...popStyle(p, 40)}}>
    <div style={{background: '#f29b7b', color: '#fff', fontFamily: F.ui, fontWeight: 900, fontSize: 40, textAlign: 'center', padding: '14px 0 16px'}}>Tiap minggu</div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10, padding: 22}}>
      {Array.from({length: 28}, (_, i) => {
        const col = i % 7;
        const row = Math.floor(i / 7);
        const on = col === 0 && hl > row / 4;
        return <div key={i} style={{height: 34, borderRadius: 8, background: on ? '#ffb796' : '#ece8f7'}} />;
      })}
    </div>
  </div>
);

export const AiUlang = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f, 8, 10);
  const cp = pop(f, e.t, 18);
  const calP = pop(f, e.calAt, 16);
  const hl = prog(f, e.calAt + 10, 30);
  const spin = prog(f, e.calAt + 6, 40);
  const toolP = pop(f, e.toolAt, 16);
  const fileP = pop(f, e.fileAt, 16);
  const ap = prog(f, e.fileAt - 6, 10);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: e.top ?? 150, ...popStyle(cp, 40), opacity: a * clamp(cp * 2.5)}}>
      <div style={{borderRadius: 52, background: AI_TINT.mint, padding: '44px 34px 48px', display: 'flex', flexDirection: 'column', gap: 44, boxShadow: '0 22px 50px rgba(0,0,0,0.35)'}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 50}}>
          <BigCalendar p={calP} hl={hl} />
          <div style={{opacity: clamp(calP * 2), transform: `rotate(${out(spin) * 360}deg)`}}>
            <Line name="ulang" size={170} />
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14}}>
          <div style={popStyle(toolP, 30)}>
            <ToolCard name="Agen kode" icons={AI_GROUPS[1].icons} tint={AI_TINT.butter} hl />
          </div>
          <Arrow p={ap} />
          <div style={{width: 300, minHeight: 200, boxSizing: 'border-box', borderRadius: 34, background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, boxShadow: '0 12px 28px rgba(70,50,130,0.16)', ...popStyle(fileP, 30)}}>
            <Line name="berkas" size={110} c="#7a5fd3" />
            <div style={{fontFamily: F.ui, fontWeight: 900, fontSize: 38, color: INK, textAlign: 'center', lineHeight: 1.1}}>jalankan lagi</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- pertanyaan 3: samarkan dulu ----------
export const AiSens = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f, 8, 10);
  const cp = pop(f, e.t, 18);
  const lockP = pop(f, e.t + 4, 18);
  const sampleP = pop(f, e.t + 8, 16);
  const mp = prog(f, e.maskAt, 14);
  const chips: {t: string; at: number}[] = e.chips;
  const epP = pop(f, e.epAt, 14);
  const raw = '0812-0000-0000';
  const masked = '0812-••••-••••';
  const shown = raw.split('').map((ch, i) => (i >= 5 && ch !== '-' && mp > (i - 5) / 9 ? masked[i] : ch)).join('');
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: e.top ?? 150, ...popStyle(cp, 40), opacity: a * clamp(cp * 2.5)}}>
      <div style={{borderRadius: 52, background: AI_TINT.peach, padding: '44px 34px 44px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, boxShadow: '0 22px 50px rgba(0,0,0,0.35)'}}>
        <div style={popStyle(lockP, 40)}>
          <Line name="gembok" size={170} />
        </div>
        <div style={{fontFamily: F.mono, fontWeight: 700, fontSize: 56, color: INK, background: '#fff', borderRadius: 22, padding: '14px 30px', boxShadow: '0 8px 20px rgba(70,50,130,0.14)', ...popStyle(sampleP, 20)}}>{shown}</div>
        {chips.map((c, i) => {
          const p = pop(f, c.at, 16);
          return (
            <div key={i} style={{fontFamily: F.ui, fontWeight: 850, fontSize: 52, color: INK, background: '#fff', borderRadius: 28, padding: '18px 44px 22px', boxShadow: '0 10px 24px rgba(70,50,130,0.16)', ...popStyle(p, 30)}}>{c.t}</div>
          );
        })}
        <div style={{fontFamily: F.ui, fontWeight: 850, fontSize: 40, color: '#5b45b8', background: AI_TINT.lav, borderRadius: 999, padding: '12px 32px', ...popStyle(epP, 16)}}>ada episodenya sendiri</div>
      </div>
    </div>
  );
};

// ---------- pertanyaan 4: lima langkah, besar, menyala per kata ----------
export const AiSteps = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f, 8, 10);
  const steps: {w: string; at: number}[] = e.steps;
  const tints = [AI_TINT.butter, AI_TINT.lav, AI_TINT.mint, AI_TINT.peach, AI_TINT.sky];
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: e.top ?? 700, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: a, fontFamily: F.ui}}>
      {steps.map((s, i) => {
        const p = backOut(clamp(prog(f, s.at, 14)));
        const lit = out(prog(f, s.at, 10));
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, opacity: 0.25 + 0.75 * clamp(p * 2), transform: `translateX(${(1 - clamp(p, 0, 1)) * -40}px) scale(${0.94 + 0.06 * clamp(p, 0, 1.1)})`}}>
            <div style={{width: 74, height: 74, borderRadius: 37, background: lit > 0.5 ? tints[i] : 'rgba(255,255,255,0.18)', color: INK, fontWeight: 900, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
            <div style={{position: 'relative', width: 520, fontWeight: 900, fontSize: 92, letterSpacing: -2, lineHeight: 1.05, color: '#fff', textShadow: '0 6px 26px rgba(0,0,0,0.5)'}}>
              <span style={{color: lit > 0.5 ? '#ffd666' : '#fff'}}>{s.w}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- CTA: empat pertanyaan + jawaban bergambar (tanpa teks kecil) + Next ----------
const SUM: {q: string; tint: string; ans: ReactNode}[] = [
  {q: 'Kerjaanmu apa?', tint: AI_TINT.lav, ans: <IconRow icons={['gemini', 'claude-code', 'chrome']} size={58} gap={8} />},
  {q: 'Bakal diulang?', tint: AI_TINT.mint, ans: <IconRow icons={['claude-code', 'antigravity']} size={58} gap={8} />},
  {
    q: 'Datanya sensitif?',
    tint: AI_TINT.peach,
    ans: (
      <Badge bg="#fff" size={66}>
        <Line name="gembok" size={42} />
      </Badge>
    ),
  },
  {
    q: 'Udah punya yang mana?',
    tint: AI_TINT.sky,
    ans: (
      <Badge bg="#3fb47c" size={66}>
        <Check size={32} />
      </Badge>
    ),
  },
];
export const AiSum = ({e, f}: {e: Ev; f: number}) => {
  const a = fadeIO(e, f, 8, 10);
  const cp = pop(f, e.t, 18);
  const np = pop(f, e.nextAt, 18);
  const wob = Math.sin(f * 0.12) * 5;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: e.top ?? 600, opacity: a}}>
      <div style={{borderRadius: 44, background: '#fff', padding: 22, display: 'flex', flexDirection: 'column', gap: 14, boxShadow: '0 22px 50px rgba(0,0,0,0.35)', ...popStyle(cp, 40)}}>
        {SUM.map((s, i) => {
          const p = pop(f, e.t + 4 + i * 4, 14);
          return (
            <div key={i} style={{borderRadius: 26, background: s.tint, height: 104, boxSizing: 'border-box', padding: '0 22px 0 28px', display: 'flex', alignItems: 'center', gap: 16, ...popStyle(p, 20)}}>
              <div style={{flex: 1, fontFamily: F.ui, fontWeight: 900, fontSize: 42, color: INK, letterSpacing: -0.8}}>{s.q}</div>
              {s.ans}
            </div>
          );
        })}
      </div>
      <div style={{marginTop: 30, borderRadius: 40, background: AI_TINT.butter, padding: '26px 34px', display: 'flex', alignItems: 'center', gap: 28, boxShadow: '0 18px 40px rgba(0,0,0,0.3)', ...popStyle(np, 40)}}>
        <div style={{width: 110, height: 110, flexShrink: 0, borderRadius: '50%', background: AI_TINT.lav, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.ui, fontWeight: 900, fontSize: 82, color: INK, transform: `rotate(${wob}deg)`, position: 'relative', overflow: 'hidden'}}>
          ?
          {/* retakan: tanda tanya "pecah" */}
          <svg width={110} height={110} viewBox="0 0 110 110" style={{position: 'absolute', inset: 0}}>
            <path d="M62 6 L50 40 L64 54 L46 104" stroke="#fff" strokeWidth={6} fill="none" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{fontFamily: F.ui, fontWeight: 900, fontSize: 48, color: INK, lineHeight: 1.1, letterSpacing: -0.8}}>
          Next: kenapa hasil
          <br />
          AI-mu sering zonk
        </div>
      </div>
    </div>
  );
};
