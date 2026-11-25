import {F} from '../../core/context';
import {clamp, out} from '../../core/ease';
import {formatNumber} from '../../engine/formula';

const INK = '#2f2a45';
const MUTED = '#6b6586';
const COLOR = '#8b7de0';

const smoothPath = (pts: [number, number][]): string => {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
  }
  return d;
};

/** Gambar grafik tren (hasil ekspor PNG grafik "Jangkauan naik atau turun?"): panel putih 410x250 yang diskalakan ke w x h. */
export const TrenChart = ({w, h, tren, draw = 1, uid = 'tc'}: {w: number; h: number; tren: [number, number][]; draw?: number; uid?: string}) => {
  const W = 410;
  const H = 250;
  const L = 54, R = 44, T = 66, B = 44;
  const pw = W - L - R;
  const ph = H - T - B;
  const vals = tren.map((x) => x[1]);
  const max = Math.max(1, ...vals) * 1.15;
  const pts: [number, number][] = vals.map((v, i) => [L + (i / Math.max(1, vals.length - 1)) * pw, T + ph - (v / max) * ph]);
  const d = out(clamp(draw * 1.1));
  const path = smoothPath(pts);
  const area = pts.length > 1 ? `${path} L ${pts[pts.length - 1][0]} ${T + ph} L ${pts[0][0]} ${T + ph} Z` : '';
  const hi = pts.length - 1;
  const opts = {decimalComma: true};
  return (
    <div style={{width: w, height: h, background: '#fff', borderRadius: 14 * (w / W), boxShadow: '0 0 0 1px #e4e0f2', overflow: 'hidden'}}>
      <svg width={w} height={h} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLOR} stopOpacity="0.34" />
            <stop offset="100%" stopColor={COLOR} stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${uid}-c`}>
            <rect x={0} y={0} width={L + pw * d + 6} height={H} />
          </clipPath>
        </defs>
        <text x={24} y={34} fontSize={18} fontWeight={750} fontFamily={F.ui} fill={INK}>
          Jangkauan naik atau turun?
        </text>
        <text x={24} y={54} fontSize={13} fontWeight={500} fontFamily={F.ui} fill={MUTED}>
          8 minggu terakhir
        </text>
        {[0, 1, 2].map((i) => {
          const y = T + (ph * i) / 2;
          return (
            <g key={i}>
              <line x1={L} x2={W - R} y1={y} y2={y} stroke="#e7e1f6" strokeWidth={1.5} strokeDasharray="4 6" />
              <text x={L - 10} y={y + 4} textAnchor="end" fontSize={12} fontFamily={F.ui} fill={MUTED}>
                {formatNumber(max * (1 - i / 2), 'k1', opts)}
              </text>
            </g>
          );
        })}
        {area && <path d={area} fill={`url(#${uid}-g)`} clipPath={`url(#${uid}-c)`} />}
        {path && <path d={path} fill="none" stroke={COLOR} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d} />}
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={5 * out(clamp(d * (pts.length - 1) - (i - 0.4)))} fill="#fff" stroke={COLOR} strokeWidth={3} />
        ))}
        {tren.map(([wk], i) => (
          <text key={i} x={pts[i][0]} y={H - 16} textAnchor="middle" fontSize={13} fontFamily={F.ui} fill={i === hi ? INK : MUTED} fontWeight={i === hi ? 800 : 500}>
            {`M${wk}`}
          </text>
        ))}
        {d > 0.95 && pts[hi] && (
          <g>
            <circle cx={pts[hi][0]} cy={pts[hi][1]} r={11} fill={COLOR} opacity={0.28} />
            <circle cx={pts[hi][0]} cy={pts[hi][1]} r={6.5} fill={COLOR} stroke="#fff" strokeWidth={3} />
            <rect x={Math.min(pts[hi][0] - 36, W - 84)} y={pts[hi][1] - 46} width={72} height={28} rx={14} fill="#fff" stroke={COLOR} strokeWidth={2} />
            <text x={Math.min(pts[hi][0], W - 48)} y={pts[hi][1] - 27} textAnchor="middle" fontSize={14} fontWeight={800} fontFamily={F.ui} fill={INK}>
              {formatNumber(vals[hi], 'k1', opts)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
