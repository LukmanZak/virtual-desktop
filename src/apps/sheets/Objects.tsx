import type {CSSProperties} from 'react';
import {F} from '../../core/context';
import {clamp, out, rng} from '../../core/ease';
import {parseRange, refStr} from '../../engine/a1';
import {Calc, formatNumber, isErr} from '../../engine/formula';
import type {SheetObj} from './layout';

export const INK = '#2f2a45';
const MUTED = '#6b6586';
export const UP = '#2f9e76';
export const DOWN = '#d9605f';

const num = (calc: Calc, ref?: string): number | null => {
  if (!ref) return null;
  const v = calc.value(ref);
  return typeof v === 'number' && !isErr(v) ? v : null;
};

/** Nilai satu rentang sel (kolom atau baris) sebagai larik, untuk grafik. */
const rangeVals = (calc: Calc, rng_?: string): (number | string | null)[] => {
  if (!rng_) return [];
  const rg = parseRange(rng_);
  if (!rg) return [];
  const out_: (number | string | null)[] = [];
  for (let r = rg.r0; r <= rg.r1; r++)
    for (let c = rg.c0; c <= rg.c1; c++) {
      const v = calc.value(refStr(c, r));
      out_.push(typeof v === 'number' || typeof v === 'string' ? v : null);
    }
  return out_;
};

const panel = (o: SheetObj, p: number, flash: number): CSSProperties => ({
  position: 'absolute',
  left: 0,
  top: 0,
  width: o.w,
  height: o.h,
  borderRadius: 22,
  background: o.tint,
  boxShadow: `0 10px 26px rgba(90,70,150,${0.12 + 0.12 * flash}), 0 0 0 ${3 * flash}px ${o.color}55`,
  opacity: p,
  transform: `translateY(${(1 - out(p)) * 22}px) scale(${0.95 + 0.05 * out(p) + 0.025 * flash})`,
  transformOrigin: '50% 60%',
  fontFamily: F.ui,
  color: INK,
  overflow: 'hidden',
});

/** Kartu skor: judul, angka besar (hitung naik saat muncul), dan selisih terhadap pembanding. */
export const Scorecard = ({o, calc, opts, p, flash}: {o: SheetObj; calc: Calc; opts: {decimalComma: boolean}; p: number; flash: number}) => {
  const v = num(calc, o.value);
  const b = num(calc, o.baseline);
  const shown = v === null ? null : v * out(clamp(p * 1.25));
  const delta = v !== null && b ? v / b - 1 : null;
  const up = (delta ?? 0) >= 0;
  const col = up ? UP : DOWN;
  return (
    <div style={panel(o, p, flash)}>
      <div style={{position: 'absolute', left: 22, top: 16, fontSize: 15, fontWeight: 650, color: MUTED}}>{o.title}</div>
      <div style={{position: 'absolute', left: 22, top: 38, fontSize: 42, fontWeight: 800, letterSpacing: -1.2, color: INK, lineHeight: '50px'}}>
        {shown === null ? '–' : formatNumber(shown, o.fmt ?? 'int', opts)}
      </div>
      {delta !== null && (
        <div style={{position: 'absolute', left: 22, bottom: 14, display: 'flex', alignItems: 'center', gap: 10, opacity: out(clamp((p - 0.45) * 2)), whiteSpace: 'nowrap'}}>
          <div style={{background: `${col}26`, color: col, fontWeight: 750, fontSize: 16, borderRadius: 12, padding: '3px 11px'}}>{formatNumber(delta, 'delta0', opts)}</div>
          <div style={{fontSize: 13, color: MUTED, fontWeight: 500}}>dibanding minggu lalu</div>
        </div>
      )}
    </div>
  );
};

const smoothPath = (pts: [number, number][]): string => {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1: [number, number] = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: [number, number] = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${p2[0]} ${p2[1]}`;
  }
  return d;
};

/** Grafik garis halus yang menggambar diri; titik minggu terpilih diberi cincin dan gelembung nilai. */
export const LineChart = ({o, calc, opts, p, flash}: {o: SheetObj; calc: Calc; opts: {decimalComma: boolean}; p: number; flash: number}) => {
  const labels = rangeVals(calc, o.labels);
  const vals = rangeVals(calc, o.values).map((x) => (typeof x === 'number' ? x : 0));
  const hiWeek = num(calc, o.hi);
  const L = 54, R = 44, T = 66, B = 44;
  const pw = o.w - L - R;
  const ph = o.h - T - B;
  const max = Math.max(1, ...vals) * 1.15;
  const pts: [number, number][] = vals.map((v, i) => [L + (vals.length < 2 ? pw / 2 : (i / (vals.length - 1)) * pw), T + ph - (v / max) * ph]);
  const draw = out(clamp(p * 1.15));
  const path = smoothPath(pts);
  const area = pts.length > 1 ? `${path} L ${pts[pts.length - 1][0]} ${T + ph} L ${pts[0][0]} ${T + ph} Z` : '';
  const hiIdx = labels.findIndex((l) => typeof l === 'number' && l === hiWeek);
  const gid = `lg-${o.id}`;
  return (
    <div style={panel(o, p, flash)}>
      <div style={{position: 'absolute', left: 24, top: 18, fontSize: 18, fontWeight: 750, color: INK}}>{o.title}</div>
      <div style={{position: 'absolute', left: 24, top: 42, fontSize: 13, color: MUTED, fontWeight: 500}}>8 minggu terakhir</div>
      <svg width={o.w} height={o.h} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={o.color} stopOpacity="0.34" />
            <stop offset="100%" stopColor={o.color} stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${gid}-c`}>
            <rect x={0} y={0} width={L + pw * draw + 6} height={o.h} />
          </clipPath>
        </defs>
        {[0, 1, 2].map((i) => {
          const y = T + (ph * i) / 2;
          return (
            <g key={i}>
              <line x1={L} x2={o.w - R} y1={y} y2={y} stroke="#e7e1f6" strokeWidth={1.5} strokeDasharray="4 6" />
              <text x={L - 10} y={y + 4} textAnchor="end" fontSize={12} fontFamily={F.ui} fill={MUTED}>
                {formatNumber(max * (1 - i / 2), 'k1', opts)}
              </text>
            </g>
          );
        })}
        {area && <path d={area} fill={`url(#${gid})`} clipPath={`url(#${gid}-c)`} />}
        {path && <path d={path} fill="none" stroke={o.color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />}
        {pts.map(([x, y], i) => {
          const shown = out(clamp(draw * (pts.length - 1) - (i - 0.4)));
          return <circle key={i} cx={x} cy={y} r={5 * shown} fill="#fff" stroke={o.color} strokeWidth={3} />;
        })}
        {labels.map((l, i) => (
          <text key={i} x={pts[i]?.[0] ?? 0} y={o.h - 16} textAnchor="middle" fontSize={13} fontFamily={F.ui} fill={i === hiIdx ? INK : MUTED} fontWeight={i === hiIdx ? 800 : 500}>
            {typeof l === 'number' ? `M${l}` : l ?? ''}
          </text>
        ))}
        {hiIdx >= 0 && pts[hiIdx] && draw > 0.95 && (
          <g>
            <circle cx={pts[hiIdx][0]} cy={pts[hiIdx][1]} r={11} fill={o.color} opacity={0.28} />
            <circle cx={pts[hiIdx][0]} cy={pts[hiIdx][1]} r={6.5} fill={o.color} stroke="#fff" strokeWidth={3} />
            <rect x={Math.min(pts[hiIdx][0] - 36, o.w - 84)} y={pts[hiIdx][1] - 46} width={72} height={28} rx={14} fill="#fff" stroke={o.color} strokeWidth={2} />
            <text x={Math.min(pts[hiIdx][0], o.w - 48)} y={pts[hiIdx][1] - 27} textAnchor="middle" fontSize={14} fontWeight={800} fontFamily={F.ui} fill={INK}>
              {formatNumber(vals[hiIdx], 'k1', opts)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

/** Grafik batang pastel; batang tertinggi diberi label tebal. */
export const ColumnChart = ({o, calc, opts, p, flash}: {o: SheetObj; calc: Calc; opts: {decimalComma: boolean}; p: number; flash: number}) => {
  const labels = rangeVals(calc, o.labels);
  const vals = rangeVals(calc, o.values).map((x) => (typeof x === 'number' ? x : 0));
  const L = 28, R = 28, T = 76, B = 46;
  const pw = o.w - L - R;
  const ph = o.h - T - B;
  const n = Math.max(1, vals.length);
  const slot = pw / n;
  const bw = Math.min(64, slot * 0.62);
  const max = Math.max(1, ...vals) * 1.12;
  const top = vals.indexOf(Math.max(...vals));
  const cols = o.colors ?? [o.color];
  return (
    <div style={panel(o, p, flash)}>
      <div style={{position: 'absolute', left: 24, top: 18, fontSize: 18, fontWeight: 750, color: INK}}>{o.title}</div>
      <div style={{position: 'absolute', left: 24, top: 42, fontSize: 13, color: MUTED, fontWeight: 500}}>Total interaksi minggu terpilih</div>
      <svg width={o.w} height={o.h} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={L} x2={o.w - R} y1={T + ph} y2={T + ph} stroke="#e7e1f6" strokeWidth={2} />
        {vals.map((v, i) => {
          const g = out(clamp(p * 1.3 - i * 0.1));
          const h = (v / max) * ph * g;
          const x = L + slot * i + (slot - bw) / 2;
          const y = T + ph - h;
          const c = cols[i % cols.length];
          return (
            <g key={i}>
              <path d={`M ${x} ${T + ph} L ${x} ${y + 14} Q ${x} ${y} ${x + 14} ${y} L ${x + bw - 14} ${y} Q ${x + bw} ${y} ${x + bw} ${y + 14} L ${x + bw} ${T + ph} Z`} fill={c} opacity={i === top ? 1 : 0.82} />
              <text x={x + bw / 2} y={y - 9} textAnchor="middle" fontSize={14} fontWeight={i === top ? 800 : 600} fontFamily={F.ui} fill={INK} opacity={g}>
                {formatNumber(v, 'k1', opts)}
              </text>
              <text x={x + bw / 2} y={o.h - 18} textAnchor="middle" fontSize={13} fontFamily={F.ui} fill={i === top ? INK : MUTED} fontWeight={i === top ? 800 : 500}>
                {labels[i] ?? ''}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/** Tumpukan grafik mini warna-warni (dashboard berantakan) yang menghilang satu per satu saat dirapikan. */
export const Clutter = ({n, w, h, progress}: {n: number; w: number; h: number; progress: number}) => {
  const r = rng(20261125);
  const pal = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00acc1', '#fdd835', '#d81b60'];
  const items = Array.from({length: n}, (_, i) => {
    const iw = 120 + r() * 110;
    const ih = 80 + r() * 70;
    return {i, x: r() * (w - iw), y: r() * (h - ih), w: iw, h: ih, c: pal[Math.floor(r() * pal.length)], c2: pal[Math.floor(r() * pal.length)], kind: Math.floor(r() * 3), a: r(), b: r(), z: r()};
  });
  return (
    <>
      {items.map((it) => {
        const start = (it.i / n) * 0.78;
        const k = clamp((progress - start) / 0.22);
        if (k >= 1) return null;
        return (
          <div
            key={it.i}
            style={{
              position: 'absolute',
              left: it.x,
              top: it.y,
              width: it.w,
              height: it.h,
              background: '#fff',
              border: `2px solid ${it.c}`,
              borderRadius: 4,
              boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
              opacity: 1 - k,
              transform: `scale(${1 - 0.4 * k}) rotate(${(it.a - 0.5) * 20 * k}deg)`,
              zIndex: Math.floor(it.z * 10),
              overflow: 'hidden',
            }}
          >
            <svg width={it.w} height={it.h}>
              {it.kind === 0 &&
                [0.5, 0.8, 0.35, 0.65, 0.9].map((q, j) => <rect key={j} x={10 + j * ((it.w - 20) / 5)} y={it.h - 10 - q * (it.h - 28)} width={(it.w - 20) / 5 - 6} height={q * (it.h - 28)} fill={j % 2 ? it.c : it.c2} />)}
              {it.kind === 1 && <polyline fill="none" stroke={it.c} strokeWidth={3} points={[0.3, 0.7, 0.45, 0.85, 0.5, 0.9].map((q, j) => `${10 + j * ((it.w - 20) / 5)},${it.h - 10 - q * (it.h - 24)}`).join(' ')} />}
              {it.kind === 2 && (
                <>
                  <circle cx={it.w / 2} cy={it.h / 2} r={Math.min(it.w, it.h) / 2 - 8} fill={it.c} />
                  <path d={`M ${it.w / 2} ${it.h / 2} L ${it.w / 2} 8 A ${Math.min(it.w, it.h) / 2 - 8} ${Math.min(it.w, it.h) / 2 - 8} 0 0 1 ${it.w / 2 + 30 + it.b * 20} ${it.h / 2 - 20} Z`} fill={it.c2} />
                </>
              )}
            </svg>
          </div>
        );
      })}
    </>
  );
};
