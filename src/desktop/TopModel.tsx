// Episode Topmodel "Top 10 model AI saat ini" (naskah/top-10-model-ai.md), portrait 1080×1920.
// Papan peringkat benchlm.ai tiruan di atas desktop yang diredupkan (`aidim`). Tiap model: saat disebut, ikon + nama
// tampil BESAR di tengah (kartu pastel), lalu kartu itu bergerak mulus (satu elemen yang berubah bentuk) ke barisnya.
// Kejadian (semua waktu = frame absolut):
//  - `tmboard` {items: [{rank, name, v, score, appear, fly, flyD?}], wait1At?, shrinkAt?, hideAt?}
//      appear = kartu besar muncul, fly = mulai bergerak ke baris, flyD = lama gerak (frame, bawaan 26).
//      shrinkAt = papan mengecil ke atas (adegan penutup, judul di bawah); hideAt = papan memudar (CTA).
//  - `tmcta` {card2At}: dua kartu CTA ("Kirim ke temenmu", "Next ...") dengan ikon tiga vendor.
// Tanpa teks kecil di bawah judul; ikon = ikon resmi vendor (public/logos/ai, ASSETS.md).
import {staticFile} from 'remotion';
import {F} from '../core/context';
import {backOut, clamp, inOut, lerp, out, prog, rng} from '../core/ease';
import type {Ev} from '../core/types';
import {MODELS, TM, VENDOR, rowRect, type Vendor} from './topmodel-layout';

const INK = '#2f2a45';
const pct = (s: number) => Math.round(Math.max(8, Math.min(100, ((s - 70) / (95 - 70)) * 100)));
const fmt = (s: number) => String(s).replace('.', ',');

interface Item {
  rank: number;
  name: string;
  v: Vendor;
  score: number;
  appear: number;
  fly: number;
  flyD?: number;
}

const Ico = ({v, size}: {v: Vendor; size: number}) => {
  const d = VENDOR[v];
  const r = size * 0.23;
  if (d.full) return <img src={staticFile(d.icon)} style={{width: size, height: size, borderRadius: r, display: 'block', objectFit: 'cover', boxShadow: '0 5px 12px rgba(47,42,69,0.22)'}} />;
  return (
    <div style={{width: size, height: size, borderRadius: r, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 5px 12px rgba(47,42,69,0.22)'}}>
      <img src={staticFile(d.icon)} style={{width: size * 0.74, height: size * 0.74, objectFit: 'contain'}} />
    </div>
  );
};

/** Satu kartu yang berubah bentuk dari "besar di tengah" ke "baris peringkat". */
const Card = ({it, f, ringEnd}: {it: Item; f: number; ringEnd: number}) => {
  if (f < it.appear) return null;
  const champ = it.rank === 1;
  const R = rowRect(it.rank);
  const B = champ ? TM.bigChamp : TM.big;
  const flyD = it.flyD ?? 26;
  const land = it.fly + flyD;
  const pin = clamp(backOut(clamp(prog(f, it.appear, 16))), 0, 1.08);
  const p = inOut(prog(f, it.fly, flyD));
  const V = VENDOR[it.v];

  const x = lerp(B.x, R.x, p);
  const y = lerp(B.y, R.y, p);
  const w = lerp(B.w, R.w, p);
  const h = lerp(B.h, R.h, p);
  const enterS = lerp(0.8 + 0.2 * pin, 1, p);
  const enterY = (1 - Math.min(pin, 1)) * 80 * (1 - p);
  const pulse = 1 + 0.035 * Math.sin(prog(f, land - 4, 16) * Math.PI);
  const ringA = champ ? p : prog(f, land, 8) * (1 - prog(f, ringEnd, 12));

  // koordinat layar -> relatif kartu
  const rel = (sx: number, sy: number) => ({left: sx - x, top: sy - y});

  const noW = champ ? 110 : 76;
  const icBig = champ ? 320 : 280;
  const icRow = champ ? 88 : 58;
  const icS = lerp(icBig, icRow, p);
  const icRowLeft = R.x + 16 + noW + (champ ? 22 : 18);
  const icPos = rel(lerp(B.x + B.w / 2 - icBig / 2, icRowLeft, p), lerp(B.y + 56, R.y + (R.h - icRow) / 2, p));

  const nameBig = champ ? 88 : 80;
  const nameRow = champ ? 52 : 37;
  const nameLeftRow = icRowLeft + icRow + (champ ? 22 : 18);
  const nameC = rel(lerp(B.x + B.w / 2, nameLeftRow, p), lerp(B.y + (champ ? 456 : 420), R.y + R.h / 2 - (champ ? 12 : 10), p));
  const nameS = lerp(1, nameRow / nameBig, p);

  const vendC = rel(lerp(B.x + B.w / 2, nameLeftRow, p), lerp(B.y + (champ ? 540 : 494), R.y + R.h / 2 + (champ ? 28 : 20), p));
  const vendBig = 36;
  const vendRow = champ ? 26 : 20;
  const vendS = lerp(1, vendRow / vendBig, p);

  const numBig = 200;
  const numRow = champ ? 88 : 46;
  const numC = rel(lerp(B.x + B.w - 120, R.x + 16 + noW / 2, p), lerp(B.y + 100, R.y + R.h / 2, p));
  const numS = lerp(1, numRow / numBig, p);
  const mix = (a: number, b: number) => Math.round(lerp(a, b, p));

  const scoreA = clamp((p - 0.7) / 0.3);
  const bg = champ ? 'linear-gradient(100deg, #cdbcff 0%, #e6dcff 55%, #fff1c9 100%)' : `linear-gradient(120deg, ${V.from} 0%, ${V.to} 100%)`;
  const ring = champ ? '#7a5fd3' : '#7a5fd3';

  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, zIndex: 20, opacity: clamp(pin * 2.5), transform: `translateY(${enterY}px) scale(${enterS * pulse})`, transformOrigin: '50% 50%'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: lerp(64, 26, p),
          background: bg,
          boxShadow: `0 ${lerp(44, 10, p)}px ${lerp(96, 24, p)}px rgba(10,5,40,${lerp(0.55, 0.14, p)}), 0 0 0 ${champ ? 6 : 5}px rgba(122,95,211,${ringA}), 0 0 ${champ ? 70 : 0}px rgba(122,95,211,${champ ? 0.55 * p : 0})`,
        }}
      />
      <div style={{position: 'absolute', ...numC, transform: `scale(${numS}) translate(-50%, -50%)`, transformOrigin: '0 0', fontFamily: F.ui, fontWeight: 900, fontSize: numBig, lineHeight: 1, letterSpacing: -6, whiteSpace: 'nowrap', color: `rgb(${mix(255, champ ? 91 : 47)},${mix(255, champ ? 63 : 42)},${mix(255, champ ? 196 : 69)})`, opacity: lerp(0.6, champ ? 1 : 0.55, p)}}>
        {it.rank}
      </div>
      <div style={{position: 'absolute', ...icPos}}>
        <Ico v={it.v} size={icS} />
      </div>
      <div style={{position: 'absolute', ...nameC, transform: `scale(${nameS}) translate(${-50 * (1 - p)}%, -50%)`, transformOrigin: '0 0', fontFamily: F.ui, fontWeight: 900, fontSize: nameBig, letterSpacing: -2.5, lineHeight: 1, whiteSpace: 'nowrap', color: INK}}>{it.name}</div>
      <div style={{position: 'absolute', ...vendC, transform: `scale(${vendS}) translate(${-50 * (1 - p)}%, -50%)`, transformOrigin: '0 0', fontFamily: F.ui, fontWeight: 750, fontSize: vendBig, whiteSpace: 'nowrap', color: INK, opacity: 0.6}}>{V.label}</div>
      <div style={{position: 'absolute', right: 22, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end', opacity: scoreA, fontFamily: F.ui}}>
        <div style={{fontWeight: 900, fontSize: champ ? 58 : 36, letterSpacing: -1.5, color: INK, lineHeight: 1}}>{fmt(it.score)}</div>
        <div style={{marginTop: 5, width: champ ? 220 : 150, height: champ ? 14 : 9, borderRadius: 7, background: 'rgba(47,42,69,0.12)', overflow: 'hidden'}}>
          <div style={{width: `${pct(it.score) * scoreA}%`, height: '100%', borderRadius: 7, background: champ ? '#5b3fc4' : 'rgba(47,42,69,0.65)'}} />
        </div>
      </div>
      {champ && (
        <div style={{position: 'absolute', ...rel(lerp(B.x + B.w / 2 - 28, R.x + 14, p), lerp(B.y - 18, R.y - 38, p)), fontSize: lerp(120, 56, p), lineHeight: 1, transform: 'rotate(-14deg)', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.25))', opacity: clamp(pin * 2)}}>👑</div>
      )}
    </div>
  );
};

/** serpihan perayaan di baris juara (deterministik) */
const Confetti = ({f, at}: {f: number; at: number}) => {
  const t = prog(f, at, 60);
  if (t <= 0 || t >= 1) return null;
  const R = rowRect(1);
  const cx = R.x + R.w / 2;
  const cy = R.y + R.h / 2;
  const r = rng(7);
  const cols = ['#ffd666', '#7a5fd3', '#ff8fb1', '#6fd3b0', '#7fb7ff'];
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 40}}>
      {Array.from({length: 26}, (_, i) => {
        const a = r() * Math.PI * 2;
        const sp = 140 + r() * 360;
        const rot = r() * 540;
        const wdt = 12 + r() * 12;
        const px = cx + Math.cos(a) * sp * out(t) * 1.3;
        const py = cy + Math.sin(a) * sp * out(t) * 0.8 + 330 * t * t;
        return <div key={i} style={{position: 'absolute', left: px, top: py, width: wdt, height: wdt * 0.55, borderRadius: 3, background: cols[i % cols.length], transform: `rotate(${rot * t}deg)`, opacity: 1 - prog(t, 0.65, 0.35)}} />;
      })}
    </div>
  );
};

export const TmBoard = ({e, f}: {e: Ev; f: number}) => {
  const items: Item[] = e.items;
  const byRank = new Map(items.map((i) => [i.rank, i]));
  const wp = backOut(clamp(prog(f, e.t, 18)));
  const shrinkP = e.shrinkAt != null ? inOut(prog(f, e.shrinkAt, 30)) : 0;
  const hideP = e.hideAt != null ? prog(f, e.hideAt, 12) : 0;
  const presence = Math.max(0, ...items.map((i) => clamp(prog(f, i.appear, 8)) * (1 - clamp(prog(f, i.fly, 14)))));
  const landed = (r: number) => {
    const i = byRank.get(r);
    return !!i && prog(f, i.fly, i.flyD ?? 26) >= 0.98;
  };
  const sorted = [...items].sort((a, b) => a.appear - b.appear);
  const champLand = byRank.get(1) ? byRank.get(1)!.fly + (byRank.get(1)!.flyD ?? 26) : null;

  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - hideP, transform: `translateY(${-173 * shrinkP}px) scale(${1 - 0.22 * shrinkP})`, transformOrigin: '50% 0'}}>
      <div style={{position: 'absolute', left: TM.win.x, top: TM.win.y, width: TM.win.w, height: TM.win.h, borderRadius: 34, overflow: 'hidden', background: 'rgba(255,255,255,0.95)', boxShadow: '0 40px 100px rgba(10,5,40,0.55), 0 0 0 1px rgba(255,255,255,0.5)', opacity: clamp(wp * 2.5) * (1 - 0.5 * presence), transform: `scale(${0.9 + 0.1 * clamp(wp, 0, 1.05)})`, filter: `blur(${(3.5 * presence).toFixed(2)}px)`, fontFamily: F.ui}}>
        <div style={{height: TM.bar, background: '#e9e5f3', display: 'flex', alignItems: 'center', padding: '0 22px', gap: 12}}>
          {['#ff6159', '#ffbd2e', '#28c941'].map((c) => (
            <div key={c} style={{width: 18, height: 18, borderRadius: 9, background: c}} />
          ))}
          <div style={{marginLeft: 18, flex: 1, height: 38, borderRadius: 19, background: '#fff', color: '#7b7596', fontWeight: 600, fontSize: 22, display: 'flex', alignItems: 'center', padding: '0 18px'}}>
            benchlm.ai/best/overall
            <span style={{marginLeft: 'auto', opacity: 0.7}}>diperbarui 27 Nov 2026</span>
          </div>
        </div>
        <div style={{position: 'absolute', top: TM.bar, left: 0, right: 0, bottom: 0, background: 'linear-gradient(180deg, #fbf9ff 0%, #f3effc 100%)'}} />
      </div>
      {/* baris kosong bergaris putus (di bawah kartu yang mendarat) */}
      <div style={{position: 'absolute', inset: 0, opacity: clamp(wp * 2.5) * (1 - 0.5 * presence), filter: `blur(${(3.5 * presence).toFixed(2)}px)`, fontFamily: F.ui}}>
        {MODELS.map(({rank}) => {
          if (landed(rank)) return null;
          const R = rowRect(rank);
          const wait = rank === 1 && e.wait1At != null && f >= e.wait1At;
          const pulse = wait ? 0.5 + 0.5 * Math.sin((f - e.wait1At) * 0.22) : 0;
          return (
            <div key={rank} style={{position: 'absolute', left: R.x, top: R.y, width: R.w, height: R.h, boxSizing: 'border-box', borderRadius: 26, border: `${wait ? 4 : 3}px dashed ${wait ? '#a893ee' : '#cfc7ea'}`, background: wait ? 'rgba(217,210,250,0.35)' : 'rgba(217,210,250,0.18)', boxShadow: wait ? `0 0 ${20 + 30 * pulse}px rgba(122,95,211,${0.25 + 0.3 * pulse})` : 'none', display: 'flex', alignItems: 'center', padding: '0 22px 0 16px'}}>
              <div style={{width: rank === 1 ? 110 : 76, textAlign: 'center', fontWeight: 900, fontSize: rank === 1 ? 84 : 46, letterSpacing: -3, color: wait ? '#a893ee' : '#b7acdf'}}>{rank}</div>
              <div style={{marginLeft: 'auto', fontWeight: 900, fontSize: wait ? 66 : 40, color: wait ? '#a893ee' : '#c9bfec', letterSpacing: wait ? 12 : 6}}>{wait ? '???' : '?'}</div>
            </div>
          );
        })}
      </div>
      {sorted.map((it, i) => (
        <Card key={it.rank} it={it} f={f} ringEnd={sorted[i + 1]?.appear ?? e.t + e.d} />
      ))}
      {champLand != null && <Confetti f={f} at={champLand - 6} />}
    </div>
  );
};

// ===================================================================== CTA: dua kartu besar
export const TmCta = ({e, f}: {e: Ev; f: number}) => {
  const a = Math.min(prog(f, e.t, 8), 1 - prog(f, e.t + e.d - 10, 10));
  const p1 = backOut(clamp(prog(f, e.t, 18)));
  const p2 = backOut(clamp(prog(f, e.card2At, 18)));
  const wob = Math.sin(f * 0.12) * 4;
  const pop = (p: number) => ({opacity: clamp(p * 2.5), transform: `translateY(${(1 - clamp(p, 0, 1)) * 60}px) scale(${0.86 + 0.14 * clamp(p, 0, 1.08)})`});
  const vs: Vendor[] = ['an', 'oa', 'gg'];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: a, fontFamily: F.ui}}>
      <div style={{position: 'absolute', left: 100, right: 100, top: 560, height: 400, borderRadius: 64, background: 'linear-gradient(135deg,#ffd3bf,#ffe9a8)', boxShadow: '0 30px 70px rgba(10,5,40,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30, ...pop(p1)}}>
        <div style={{display: 'flex', gap: 26}}>
          {vs.map((v, i) => (
            <div key={v} style={{transform: `translateY(${Math.sin(f * 0.1 + i * 1.6) * 8}px) rotate(${(i - 1) * 8}deg)`}}>
              <Ico v={v} size={128} />
            </div>
          ))}
        </div>
        <div style={{fontWeight: 900, fontSize: 76, letterSpacing: -3, color: INK}}>Kirim ke temenmu</div>
      </div>
      <div style={{position: 'absolute', left: 100, right: 100, top: 1010, height: 340, borderRadius: 64, background: 'linear-gradient(135deg,#d9d2fa,#cfe6ff)', boxShadow: '0 30px 70px rgba(10,5,40,0.5)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, ...pop(p2)}}>
        <div style={{fontWeight: 900, fontSize: 56, color: '#7a5fd3', transform: `rotate(${wob}deg)`}}>Next</div>
        <div style={{fontWeight: 900, fontSize: 74, letterSpacing: -3, color: INK, textAlign: 'center', lineHeight: 1.05}}>
          Milih alat
          <br />
          sesuai kerjaan
        </div>
      </div>
    </div>
  );
};
