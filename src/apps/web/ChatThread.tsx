// Tiruan chat Gemini beberapa giliran dan beberapa utas (episode AI0-1 "halu"). Gambar kode, BUKAN tangkapan layar.
// Isi pesan dan jawaban = keluaran mentah run sungguhan (naskah/ai-run/<episode>/), dirender dari markdown aslinya oleh
// tata letak murni threadLayout.ts (baris dipatahkan sendiri, jadi kamera/sorotan/tes memakai geometri yang sama).
// cfg: {kind: 'chatthread', threads: Turn[][], preset?: number[], scroll0?: number[], anchors: Record<id, Anchor>}
//   threads[th] = percakapan (giliran {user, model}); preset[th] = jumlah giliran yang sudah tampil sejak awal.
// Kejadian (app = id aplikasi ini):
//   chat.new {th}                 pindah ke utas th (tombol "chat baru")
//   chat.ask {th, turn}           pesan giliran diketik di kolom selama d, lalu menjadi gelembung pengguna
//   chat.reply {th, turn}         jawaban giliran tampil bertahap (dari atas ke bawah) selama d
//   chat.scroll {th, to, align?}  gulir ke jangkar `to` (id di cfg.anchors), 'u:<turn>' / 'm:<turn>', atau angka px;
//                                 align = posisi atas sasaran di area pesan (0..1, bawaan 0.12)
//   chat.mark {a, color, style?, chip?}  sorotan pada jangkar a: 'bg' (stabilo, bawaan), 'under' (garis bawah tebal),
//                                 'slot' (kotak putus-putus di bawah jangkar: ada yang kurang), chip = tanda kecil
// Target: input, newchat, page, view (area pesan), a:<id> (jangkar), u:<turn> (gelembung giliran utas aktif).
import {staticFile} from 'remotion';
import {F, useRt} from '../../core/context';
import {clamp, inOut, out, prog, typedCount} from '../../core/ease';
import type {AppDef, Ev, Rect} from '../../core/types';
import {anchorRects, layoutThread, runW, unionRects, wrap, type Anchor, type Run, type ThreadLayout, type Turn} from './threadLayout';

export interface ThreadCfg {
  kind: 'chatthread';
  threads: Turn[][];
  preset?: number[];
  scroll0?: number[];
  anchors: Record<string, Anchor>;
}

const INK = '#1f1f1f';
const SUB = '#444746';
const BG2 = '#f0f4f9';
const HEAD = 58;
const IN_FS = 18;
const IN_LH = 26;

const cache = new Map<string, ThreadLayout>();
export const threadLayout = (app: AppDef, th: number, w: number): ThreadLayout => {
  const key = `${app.id}:${th}:${w}`;
  let L = cache.get(key);
  if (!L) {
    L = layoutThread((app.cfg as ThreadCfg).threads[th], w, th);
    cache.set(key, L);
  }
  return L;
};

const evsOf = (evs: Ev[], k: string, app: string) => evs.filter((e) => e.k === k && e.app === app);
/** utas aktif pada frame f */
export const threadAt = (evs: Ev[], app: string, f: number) => {
  let th = 0;
  let at = -1;
  for (const e of evsOf(evs, 'chat.new', app)) if (e.t <= f) (th = e.th), (at = e.t);
  return {th, at};
};

/** teks yang sedang diketik di kolom (atau null) */
const typingAt = (app: AppDef, evs: Ev[], f: number, th: number) => {
  for (const e of evsOf(evs, 'chat.ask', app.id)) {
    if (e.th !== th || f < e.t || f >= e.t + e.d) continue;
    const text: string = (app.cfg as ThreadCfg).threads[th][e.turn].user;
    return text.slice(0, typedCount(text.length, prog(f, e.t, Math.max(1, e.d - 4))));
  }
  return null;
};

export const inputGeom = (w: number, h: number, typed: string | null) => {
  const n = typed ? Math.min(4, inputLines(typed, w).length) : 1;
  const ih = 94 + (n - 1) * IN_LH;
  return {x: 20, y: h - 38 - ih, w: w - 40, h: ih};
};
const inputLines = (typed: string, w: number) => typed.split('\n').flatMap((p) => (p ? wrap([{t: p}], w - 40 - 40, IN_FS).map((l) => l.map((r) => r.t).join('')) : ['']));

/** area pesan (di bawah kepala, di atas kolom ketik dalam ukuran dasarnya) */
export const viewGeom = (w: number, h: number): Rect => ({x: 0, y: HEAD, w, h: h - 38 - 94 - 12 - HEAD});

const anchorOf = (app: AppDef, id: string): Anchor => {
  const a = (app.cfg as ThreadCfg).anchors[id];
  if (!a) throw new Error(`jangkar chat "${id}" tidak ada di cfg.anchors ${app.id}`);
  return a;
};
/** kotak isi (koordinat isi utas) untuk sasaran gulir/kamera */
const targetBox = (app: AppDef, L: ThreadLayout, to: string | number): Rect | number => {
  if (typeof to === 'number') return to;
  const m = /^([um]):(\d+)$/.exec(to);
  if (m) {
    const b = L.turns[Number(m[2])][m[1] as 'u' | 'm'];
    return {...b, h: Math.min(b.h, 200)};
  }
  return unionRects(anchorRects(L, anchorOf(app, to)));
};

/** posisi gulir utas th pada frame f (px isi) */
export const scrollAt = (app: AppDef, evs: Ev[], f: number, w: number, h: number, th: number) => {
  const L = threadLayout(app, th, w);
  const vh = viewGeom(w, h).h;
  const max = Math.max(0, L.height - vh);
  const want = (e: Ev) => {
    const b = targetBox(app, L, e.to);
    const v = typeof b === 'number' ? b : b.y - vh * (e.align ?? 0.12);
    return clamp(v, 0, max);
  };
  let cur = clamp((app.cfg as ThreadCfg).scroll0?.[th] ?? 0, 0, max);
  for (const e of evsOf(evs, 'chat.scroll', app.id)) {
    if (e.th !== th || e.t > f) continue;
    const to = want(e);
    cur = e.d <= 0 ? to : cur + (to - cur) * inOut(clamp((f - e.t) / e.d));
  }
  return cur;
};

/** progres tampil giliran: pesan pengguna (0/1, plus waktu kirim) dan jawaban (0..1) */
const turnState = (app: AppDef, evs: Ev[], f: number, th: number, turn: number) => {
  const preset = (app.cfg as ThreadCfg).preset?.[th] ?? 0;
  if (turn < preset) return {u: true, sentAt: -999, m: 1, streaming: false};
  let u = false;
  let sentAt = -999;
  let m = 0;
  let streaming = false;
  for (const e of evsOf(evs, 'chat.ask', app.id)) if (e.th === th && e.turn === turn && e.t + e.d <= f) (u = true), (sentAt = e.t + e.d);
  for (const e of evsOf(evs, 'chat.reply', app.id)) {
    if (e.th !== th || e.turn !== turn || e.t > f) continue;
    m = clamp((f - e.t) / Math.max(1, e.d));
    streaming = m < 1;
  }
  return {u, sentAt, m, streaming};
};

const Ic = ({d, size = 22, c = SUB}: {d: string; size?: number; c?: string}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{flexShrink: 0}}>
    <path d={d} fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const P = {
  plus: 'M12 5 V19 M5 12 H19',
  mic: 'M12 3 A3 3 0 0 1 15 6 V12 A3 3 0 0 1 9 12 V6 A3 3 0 0 1 12 3 M5 11 A7 7 0 0 0 19 11 M12 18 V21',
  chev: 'M6 9 L12 15 L18 9',
  menu: 'M4 7 H20 M4 12 H20 M4 17 H20',
  pen: 'M4 20 H8 L19 9 A2.1 2.1 0 0 0 15 5 L4 16 Z M13.5 6.5 L17.5 10.5',
  up: 'M7 11 V20 M7 11 L11 3 A2 2 0 0 1 14 5 V9 H19 A2 2 0 0 1 21 11 L19 19 A2 2 0 0 1 17 20 H7',
  copy: 'M9 9 H19 V19 H9 Z M5 15 V5 H15',
};
/** ikon pena (chat baru) di kepala: avatar 32 px di tepi kanan (padding 22), jarak 14 */
export const newChatRect = (w: number): Rect => ({x: w - 22 - 32 - 14 - 24 - 2, y: 15, w: 28, h: 28});

const RunEl = ({r, fs}: {r: Run; fs: number}) => {
  const w = runW(r, fs);
  const pad = {paddingLeft: r.padL ?? 0, paddingRight: r.padR ?? 0, boxSizing: 'border-box' as const};
  if (r.frac) {
    const f2 = fs * 0.82;
    return (
      <span style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', width: w, ...pad, lineHeight: 1.15}}>
        <span style={{fontSize: f2, whiteSpace: 'pre'}}>{r.frac.num.map((x, i) => <RunEl key={i} r={x} fs={f2} />)}</span>
        <span style={{alignSelf: 'stretch', borderTop: '1.5px solid currentColor', margin: '2px 2px'}} />
        <span style={{fontSize: f2, whiteSpace: 'pre'}}>{r.frac.den.map((x, i) => <RunEl key={i} r={x} fs={f2} />)}</span>
      </span>
    );
  }
  const small = r.sup || r.sub;
  return (
    <span
      style={{
        display: 'inline-block',
        width: w,
        whiteSpace: 'pre',
        fontWeight: r.b ? 700 : 400,
        fontStyle: r.i || r.mi ? 'italic' : 'normal',
        fontSize: small ? fs * 0.7 : r.code ? fs * 0.88 : fs,
        verticalAlign: r.sup ? '0.55em' : r.sub ? '-0.25em' : 'baseline',
        fontFamily: r.code ? F.mono : F.ui,
        background: r.code ? '#eef1f4' : undefined,
        borderRadius: r.code ? 5 : undefined,
        textAlign: r.code ? 'center' : undefined,
        color: r.code ? '#3c4043' : undefined,
        ...pad,
      }}
    >
      {r.t}
    </span>
  );
};

export const ChatThreadApp = ({app, w, h}: {app: AppDef; w: number; h: number}) => {
  const {rt, f} = useRt();
  const cfg = app.cfg as ThreadCfg;
  const {th, at: newAt} = threadAt(rt.evs, app.id, f);
  const L = threadLayout(app, th, w);
  const view = viewGeom(w, h);
  const sc = scrollAt(app, rt.evs, f, w, h, th);
  const typed = typingAt(app, rt.evs, f, th);
  const ig = inputGeom(w, h, typed);
  const states = cfg.threads[th].map((_, i) => turnState(app, rt.evs, f, th, i));
  const appear = newAt >= 0 ? clamp(prog(f, newAt, 8)) : 1;
  /** batas bawah yang sudah tampil untuk elemen giliran tertentu (y isi) */
  const shownTo = (turn: number, part: 'u' | 'm') => {
    const s = states[turn];
    if (part === 'u') return s.u ? Infinity : -Infinity;
    const b = L.turns[turn].m;
    return s.m <= 0 ? -Infinity : s.m >= 1 ? Infinity : b.y + s.m * b.h;
  };
  const visible = (turn: number, part: 'u' | 'm', y: number) => y < shownTo(turn, part);
  const bubbleP = (turn: number) => {
    const s = states[turn];
    return s.sentAt < -100 ? 1 : out(prog(f, s.sentAt, 10));
  };

  // sorotan aktif (utas aktif)
  const marks = evsOf(rt.evs, 'chat.mark', app.id).filter((e) => f >= e.t && f < e.t + e.d && (anchorOf(app, e.a).th ?? 0) === th);
  const markEls = (layer: 'under' | 'over') =>
    marks.flatMap((e, i) => {
      const style: string = e.style ?? 'bg';
      if ((layer === 'under') !== (style === 'bg')) return [];
      const a = clamp(Math.min(prog(f, e.t, 6), prog(e.t + e.d, f, 6)));
      const rs = anchorRects(L, anchorOf(app, e.a));
      if (style === 'slot') {
        const u = unionRects(rs);
        return [
          <div key={`s${i}`} style={{position: 'absolute', left: u.x + 20, top: u.y + u.h + 6, width: Math.min(300, w - u.x - 60), height: 34, border: `3px dashed ${e.color}`, borderRadius: 10, opacity: a, display: 'flex', alignItems: 'center', justifyContent: 'center', color: e.color, fontWeight: 800, fontSize: 24, background: 'rgba(255,255,255,0.7)'}}>?</div>,
        ];
      }
      const grow = out(clamp(prog(f, e.t, 10)));
      return rs.map((r, j) => {
        const k = clamp(grow * rs.length - j);
        if (style === 'under') return <div key={`u${i}-${j}`} style={{position: 'absolute', left: r.x + 2, top: r.y + r.h - 3, width: (r.w - 4) * k, height: 4, borderRadius: 2, background: e.color, opacity: a}} />;
        if (style === 'ring') return <div key={`r${i}-${j}`} style={{position: 'absolute', left: r.x - 4, top: r.y - 4, width: r.w + 8, height: r.h + 8, borderRadius: 10, border: `3px solid ${e.color}`, opacity: a * k}} />;
        return <div key={`b${i}-${j}`} style={{position: 'absolute', left: r.x, top: r.y, width: r.w * k, height: r.h, borderRadius: 6, background: e.color, opacity: a * 0.85}} />;
      }).concat(
        e.chip && layer === 'over'
          ? [(() => {
              const u = unionRects(rs);
              return <div key={`c${i}`} style={{position: 'absolute', left: Math.min(u.x + u.w + 6, w - 70), top: u.y - 16, minWidth: 34, height: 34, padding: '0 8px', boxSizing: 'border-box', borderRadius: 17, background: e.color, color: '#fff', fontWeight: 800, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: a, transform: `scale(${0.6 + 0.4 * out(clamp(prog(f, e.t + 6, 8)))})`}}>{e.chip}</div>;
            })()]
          : [],
      );
    });

  const lines = typed ? inputLines(typed, w) : [];
  const shownIn = lines.slice(-4);
  return (
    <div style={{position: 'relative', width: w, height: h, background: '#fff', fontFamily: F.ui, color: INK, overflow: 'hidden', fontKerning: 'none'}}>
      <div style={{height: HEAD, display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px', fontSize: 21, color: SUB}}>
        <Ic d={P.menu} size={24} />
        <span>Gemini</span>
        <span style={{background: BG2, borderRadius: 16, padding: '4px 12px', fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 4}}>
          Fast <Ic d={P.chev} size={14} />
        </span>
        <span style={{flex: 1}} />
        <Ic d={P.pen} size={24} />
        <span style={{width: 32, height: 32, borderRadius: 16, background: '#ffd3bf'}} />
      </div>
      <div style={{position: 'absolute', left: view.x, top: view.y, width: view.w, height: h - view.y, overflow: 'hidden', opacity: appear}}>
        <div style={{position: 'absolute', left: 0, top: -sc, width: w, height: L.height}}>
          {L.decos.map((d, i) => {
            if (!visible(d.turn, d.part, d.y)) return null;
            if (d.kind === 'bubble') {
              const p = bubbleP(d.turn);
              return <div key={i} style={{position: 'absolute', left: d.x, top: d.y, width: d.w, height: d.h, background: BG2, borderRadius: '24px 24px 6px 24px', opacity: p, transform: `translateY(${(1 - p) * 24}px)`}} />;
            }
            if (d.kind === 'icon') return <img key={i} src={staticFile('logos/ai/gemini.png')} style={{position: 'absolute', left: d.x, top: d.y, width: d.w, height: d.h, transform: `rotate(${states[d.turn].streaming ? (f * 6) % 360 : 0}deg)`}} />;
            if (d.kind === 'hr') return <div key={i} style={{position: 'absolute', left: d.x, top: d.y, width: d.w, height: 1, background: '#dadce0'}} />;
            if (d.kind === 'bar') return <div key={i} style={{position: 'absolute', left: d.x, top: d.y, width: d.w, height: d.h, background: '#c4c7c5', borderRadius: 2}} />;
            if (d.kind === 'bullet') return <div key={i} style={{position: 'absolute', left: d.x, top: d.y, width: d.w, height: d.h, lineHeight: `${d.h}px`, fontSize: 18, textAlign: 'right', color: INK}}>{d.mark}</div>;
            return <div key={i} style={{position: 'absolute', left: d.x, top: d.y, width: d.w, height: d.h, boxSizing: 'border-box', border: '1px solid #dadce0', marginLeft: -0.5, marginTop: -0.5, background: d.head ? '#f8f9fa' : '#fff'}} />;
          })}
          {markEls('under')}
          {L.lines.map((l, i) => {
            if (!visible(l.turn, l.part, l.y)) return null;
            const p = l.part === 'u' ? bubbleP(l.turn) : 1;
            return (
              <div key={i} style={{position: 'absolute', left: l.x, top: l.y, height: l.h, lineHeight: `${l.h}px`, fontSize: l.fs, whiteSpace: 'pre', color: l.color ?? INK, opacity: p, transform: l.part === 'u' ? `translateY(${(1 - p) * 24}px)` : undefined}}>
                {l.runs.map((r, j) => <RunEl key={j} r={r} fs={l.fs} />)}
              </div>
            );
          })}
          {markEls('over')}
          {L.turns.map((b, i) =>
            states[i].m >= 1 ? (
              <div key={`act${i}`} style={{position: 'absolute', left: b.m.x, top: b.m.y + b.m.h - 2, display: 'flex', gap: 16}}>
                <Ic d={P.up} size={19} />
                <Ic d={P.copy} size={19} />
              </div>
            ) : null,
          )}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: ig.y - 24, height: 24, background: 'linear-gradient(rgba(255,255,255,0), #fff)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: ig.y - 4, bottom: 0, background: '#fff'}} />
      <div style={{position: 'absolute', left: ig.x, top: ig.y, width: ig.w, height: ig.h, boxSizing: 'border-box', borderRadius: 28, background: BG2, padding: '14px 20px 10px', boxShadow: typed !== null ? '0 0 0 2px #a8c7fa' : 'none'}}>
        <div style={{fontSize: IN_FS, lineHeight: `${IN_LH}px`, color: typed !== null ? INK : '#5f6368', whiteSpace: 'pre', overflow: 'hidden', height: Math.max(1, shownIn.length) * IN_LH}}>
          {typed !== null ? (
            shownIn.map((t, i) => (
              <div key={i}>
                {t}
                {i === shownIn.length - 1 && <span style={{color: '#1a73e8', opacity: Math.floor(f / 8) % 2 ? 0 : 1}}>|</span>}
              </div>
            ))
          ) : (
            <span>Ask Gemini</span>
          )}
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 14, color: SUB}}>
          <Ic d={P.plus} />
          <span style={{flex: 1}} />
          <span style={{fontSize: 15}}>Fast</span>
          <Ic d={P.mic} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: h - 30, textAlign: 'center', fontSize: 12.5, color: '#5f6368'}}>Gemini can make mistakes, so double-check it. · hasil bisa berbeda</div>
    </div>
  );
};

export const threadResolve = (ref: string, app: AppDef, ctx: {w: number; h: number; evs: Ev[]; f: number}): Rect | null => {
  const {w, h, evs, f} = ctx;
  const {th} = threadAt(evs, app.id, f);
  if (ref === 'page') return {x: 0, y: 0, w, h};
  if (ref === 'view') return viewGeom(w, h);
  if (ref === 'newchat') return newChatRect(w);
  if (ref === 'input') return inputGeom(w, h, typingAt(app, evs, f, th));
  const L = threadLayout(app, th, w);
  const sc = scrollAt(app, evs, f, w, h, th);
  const toScreen = (r: Rect): Rect => ({x: r.x, y: HEAD + r.y - sc, w: r.w, h: r.h});
  if (ref.startsWith('a:')) {
    const a = anchorOf(app, ref.slice(2));
    if ((a.th ?? 0) !== th) throw new Error(`jangkar ${ref} milik utas ${a.th ?? 0}, utas aktif ${th} pada frame ${f}`);
    return toScreen(unionRects(anchorRects(L, a)));
  }
  const m = /^([um]):(\d+)$/.exec(ref);
  if (m) {
    const b = L.turns[Number(m[2])][m[1] as 'u' | 'm'];
    return toScreen({...b, h: Math.min(b.h, 260)});
  }
  return null;
};
