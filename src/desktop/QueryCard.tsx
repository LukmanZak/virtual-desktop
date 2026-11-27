// Kartu rumus QUERY multi-baris (episode Query, L1-5): satu klausa per baris (≤ 46 karakter), klausa yang sedang
// dibahas menyala pastel dan diberi label artinya (pilih, saring, kelompokin, urutin, judul).
// Kejadian: s.ev('qcard', {lines: [{text, clause, tag?}], show: [klausa yang ada], hi?: klausa menyala, fresh?: [klausa baru],
//   seq?: [{clause, at}] (menyala bergantian, at = frame absolut), tags?: semua label tampil, top, size, noIn?, noOut?}, d)
// Baris berklausa 'open'/'close' selalu tampil. Geometri di core/layout.ts (qcardGeom), dipakai juga test/layout.test.ts.
import {F} from '../core/context';
import {backOut, clamp, out, prog} from '../core/ease';
import {qcardGeom} from '../core/layout';
import type {Ev} from '../core/types';

const INK = '#2f2a45';
/** warna pastel per klausa */
export const CLAUSE_TINT: Record<string, string> = {select: '#e4ddfb', where: '#d6f2e6', group: '#fff1b8', order: '#ffe0d2', label: '#d9ecfb'};
const KW = /\b(select|where|and|group by|order by|label|desc|date|sum)\b/g;

/** pewarnaan sederhana: kata kunci ungu, teks berkutip hijau tua, sisanya tinta */
const tokens = (text: string) => {
  const out: {s: string; c: string; b?: boolean}[] = [];
  let last = 0;
  const re = /('[^']*'|"|=QUERY|Data!A:H|\b(?:select|where|and|group by|order by|label|desc|date|sum)\b)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({s: text.slice(last, m.index), c: INK});
    const t = m[0];
    out.push(t.startsWith("'") ? {s: t, c: '#1f7a55'} : t === '"' ? {s: t, c: '#a39cb8'} : t === '=QUERY' || t === 'Data!A:H' ? {s: t, c: '#1a5fb4', b: true} : {s: t, c: '#7a5fd3', b: true});
    last = m.index + t.length;
  }
  if (last < text.length) out.push({s: text.slice(last), c: INK});
  return out;
};

export const QueryCard = ({e, f}: {e: Ev; f: number}) => {
  const g = qcardGeom(e);
  const a = Math.min(e.noIn ? 1 : prog(f, e.t, 8), e.noOut ? 1 : 1 - prog(f, e.t + e.d - 8, 8));
  const pop = e.noIn ? 1 : backOut(clamp(prog(f, e.t, 14)));
  const fresh: string[] = e.fresh ?? [];
  const seq: {clause: string; at: number}[] = e.seq ?? [];
  // klausa yang menyala sekarang: hi tetap, atau yang terakhir dicapai dalam seq
  let hi: string | undefined = e.hi;
  for (const s of seq) if (f >= s.at) hi = s.clause;
  const seen = new Set(seq.filter((s) => f >= s.at).map((s) => s.clause));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: g.top, display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - clamp(pop)) * 30}px)`}}>
      <div style={{position: 'relative', background: '#fff', borderRadius: 30, padding: `${g.pad}px ${Math.round(g.size * 1.1)}px`, boxShadow: '0 20px 50px rgba(70,50,130,0.22)', border: '3px solid #e4ddfb', minWidth: 760}}>
        {g.lines.map((l: {text: string; clause: string; tag?: string}, i: number) => {
          const isNew = fresh.includes(l.clause);
          const np = isNew ? out(prog(f, e.t, 10)) : 1;
          const lit = hi === l.clause || (seq.length > 0 && seen.has(l.clause) && e.keep);
          const tint = CLAUSE_TINT[l.clause];
          const showTag = l.tag && (e.tags || (lit && tint));
          return (
            <div key={i} style={{position: 'relative', height: g.lh, display: 'flex', alignItems: 'center', opacity: np, transform: `translateX(${(1 - np) * -18}px)`}}>
              {tint && (
                <div style={{position: 'absolute', left: -14, right: -14, top: 3, bottom: 3, borderRadius: 12, background: tint, opacity: lit ? 1 : 0, transition: 'none'}} />
              )}
              <div style={{position: 'relative', fontFamily: F.mono, fontSize: g.size, whiteSpace: 'pre', letterSpacing: -0.5}}>
                {tokens(l.text).map((t, k) => (
                  <span key={k} style={{color: t.c, fontWeight: t.b ? 700 : 500}}>
                    {t.s}
                  </span>
                ))}
              </div>
              {showTag && (
                <div style={{position: 'relative', marginLeft: 'auto', paddingLeft: 24}}>
                  <div style={{background: tint ?? '#eee', borderRadius: 999, padding: `4px ${Math.round(g.size * 0.55)}px`, fontFamily: F.ui, fontWeight: 850, fontSize: Math.round(g.size * 0.78), color: INK, whiteSpace: 'nowrap', boxShadow: '0 6px 14px rgba(47,42,69,0.14)'}}>
                    {l.tag}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
