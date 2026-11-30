// Tiruan jendela chat Gemini (tema terang, versi sempit tanpa sidebar supaya muat irisan portrait) untuk episode AI0-0.
// Gambar kode, BUKAN tangkapan layar; mengikuti mockup naskah/storyboard/layar-ai/ (Gemini). Isi jawaban harus dari run
// sungguhan (naskah/ai-run/<episode>/), dirender apa adanya: **tebal** dan *miring* dari markdown keluaran asli.
// cfg: {kind: 'chatai'}
// Kejadian (app = id aplikasi ini):
//   chat.ask {text}    prompt diketik di kolom selama d, lalu pindah menjadi gelembung pesan pengguna
//   chat.reply {lines} jawaban mengalir per karakter selama d (ikon Gemini di kiri)
// Target: web:input (kolom ketik), web:bubble (pesan pengguna), web:reply (jawaban), web:page.
import {staticFile} from 'remotion';
import {F, useRt} from '../../core/context';
import {clamp, out, prog, typedCount} from '../../core/ease';
import type {AppDef, Ev, Rect} from '../../core/types';

export interface ChatAiCfg {
  kind: 'chatai';
}

const INK = '#1f1f1f';
const SUB = '#444746';
const BG2 = '#f0f4f9';
const FS = 19;
const LH = 1.55;
const HEAD = 58;

/** perkiraan jumlah baris teks dengan lebar w (px) pada ukuran huruf fs */
const linesOf = (text: string, w: number, fs: number) => Math.max(1, Math.ceil((text.length * fs * 0.5) / w));

export const chatGeom = (w: number, h: number, prompt = '') => {
  const bw = Math.min(440, w - 120);
  const bh = 28 + linesOf(prompt, bw - 40, FS) * FS * LH;
  const bubble: Rect = {x: w - 24 - bw, y: HEAD + 20, w: bw, h: bh};
  const reply: Rect = {x: 24, y: bubble.y + bubble.h + 26, w: w - 48, h: 300};
  const input: Rect = {x: 20, y: h - 132, w: w - 40, h: 94};
  return {bubble, reply, input};
};

/** "**a** *b* c" -> potongan dengan gaya */
type Seg = {s: string; b?: boolean; i?: boolean};
export const parseMd = (line: string): Seg[] => {
  const out: Seg[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push({s: line.slice(last, m.index)});
    out.push(m[1] !== undefined ? {s: m[1], b: true} : {s: m[2], i: true});
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({s: line.slice(last)});
  return out;
};
/** teks polos satu baris markdown (tanpa tanda bintang) */
export const plainMd = (line: string) => parseMd(line).map((x) => x.s).join('');

const last = (evs: Ev[], k: string, app: string, f: number) => {
  let hit: Ev | undefined;
  for (const e of evs) if (e.k === k && e.app === app && e.t <= f) hit = e;
  return hit;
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
  up: 'M7 11 V20 M7 11 L11 3 A2 2 0 0 1 14 5 V9 H19 A2 2 0 0 1 21 11 L19 19 A2 2 0 0 1 17 20 H7',
  copy: 'M9 9 H19 V19 H9 Z M5 15 V5 H15',
  menu: 'M4 7 H20 M4 12 H20 M4 17 H20',
};

export const ChatAiApp = ({app, w, h}: {app: AppDef; w: number; h: number}) => {
  const {rt, f} = useRt();
  const ask = last(rt.evs, 'chat.ask', app.id, f);
  const reply = last(rt.evs, 'chat.reply', app.id, f);
  const prompt: string = ask?.text ?? '';
  const g = chatGeom(w, h, prompt);
  const typing = ask && f < ask.t + ask.d;
  const sent = ask && f >= ask.t + ask.d;
  const typed = ask ? prompt.slice(0, typedCount(prompt.length, prog(f, ask.t, Math.max(1, ask.d - 4)))) : '';
  const bp = sent ? out(prog(f, ask!.t + ask!.d, 10)) : 0;
  // jawaban mengalir: jumlah karakter polos yang sudah tampil
  const lines: string[] = reply?.lines ?? [];
  const total = lines.reduce((a, l) => a + plainMd(l).length, 0);
  const shown = reply ? typedCount(total, prog(f, reply.t, reply.d)) : 0;
  let budget = shown;
  return (
    <div style={{position: 'relative', width: w, height: h, background: '#fff', fontFamily: F.ui, color: INK, overflow: 'hidden'}}>
      <div style={{height: HEAD, display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px', fontSize: 21, color: SUB}}>
        <Ic d={P.menu} size={24} />
        <span>Gemini</span>
        <span style={{background: BG2, borderRadius: 16, padding: '4px 12px', fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 4}}>
          Fast <Ic d={P.chev} size={14} />
        </span>
        <span style={{flex: 1}} />
        <span style={{width: 32, height: 32, borderRadius: 16, background: '#ffd3bf'}} />
      </div>
      {sent && (
        <div style={{position: 'absolute', left: g.bubble.x, top: g.bubble.y, width: g.bubble.w, boxSizing: 'border-box', background: BG2, borderRadius: '24px 24px 6px 24px', padding: '14px 20px', fontSize: FS, lineHeight: LH, opacity: bp, transform: `translateY(${(1 - bp) * 24}px)`}}>{prompt}</div>
      )}
      {reply && f >= reply.t && (
        <div style={{position: 'absolute', left: g.reply.x, top: g.reply.y, width: g.reply.w, display: 'flex', gap: 14}}>
          <img src={staticFile('logos/ai/gemini.png')} style={{width: 30, height: 30, flexShrink: 0, marginTop: 2, transform: `rotate(${f < reply.t + reply.d ? (f * 6) % 360 : 0}deg)`}} />
          <div style={{flex: 1, fontSize: FS, lineHeight: LH}}>
            {lines.map((l, i) => {
              if (budget <= 0) return null;
              const segs = parseMd(l);
              const parts: JSX.Element[] = [];
              segs.forEach((sg, j) => {
                if (budget <= 0) return;
                const s = sg.s.slice(0, budget);
                budget -= sg.s.length;
                parts.push(
                  <span key={j} style={{fontWeight: sg.b ? 700 : 400, fontStyle: sg.i ? 'italic' : 'normal', color: sg.i ? '#5f6368' : INK}}>
                    {s}
                  </span>,
                );
              });
              return (
                <div key={i} style={{marginBottom: i === 0 ? 10 : 6}}>
                  {parts}
                </div>
              );
            })}
            {reply && f >= reply.t + reply.d && (
              <div style={{display: 'flex', gap: 16, marginTop: 8, opacity: clamp(prog(f, reply.t + reply.d, 8))}}>
                <Ic d={P.up} size={19} />
                <Ic d={P.copy} size={19} />
              </div>
            )}
          </div>
        </div>
      )}
      <div style={{position: 'absolute', left: g.input.x, top: g.input.y, width: g.input.w, height: g.input.h, boxSizing: 'border-box', borderRadius: 28, background: BG2, padding: '14px 20px 10px', boxShadow: typing ? '0 0 0 2px #a8c7fa' : 'none'}}>
        <div style={{fontSize: 18, color: typing ? INK : '#5f6368', whiteSpace: 'nowrap', overflow: 'hidden'}}>
          <span>{typing ? (typed.length > 44 ? `…${typed.slice(-44)}` : typed) : 'Ask Gemini'}</span>
          {typing && <span style={{color: '#1a73e8', opacity: Math.floor(f / 8) % 2 ? 0 : 1}}>|</span>}
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 14, color: SUB}}>
          <Ic d={P.plus} />
          <span style={{flex: 1}} />
          <span style={{fontSize: 15}}>Fast</span>
          <Ic d={P.mic} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: h - 32, textAlign: 'center', fontSize: 12.5, color: '#5f6368'}}>Gemini can make mistakes, so double-check it. · hasil bisa berbeda</div>
    </div>
  );
};

export const chatResolve = (ref: string, app: AppDef, ctx: {w: number; h: number; evs: Ev[]; f: number}): Rect | null => {
  const ask = last(ctx.evs, 'chat.ask', app.id, Number.MAX_SAFE_INTEGER);
  const g = chatGeom(ctx.w, ctx.h, ask?.text ?? '');
  if (ref === 'input') return g.input;
  if (ref === 'bubble') return g.bubble;
  if (ref === 'reply') return g.reply;
  if (ref === 'page') return {x: 0, y: 0, w: ctx.w, h: ctx.h};
  return null;
};
