// Tiruan terminal agen kode gaya Claude Code (tema gelap) untuk episode AI0-0. Gambar kode, BUKAN tangkapan layar;
// mengikuti mockup naskah/storyboard/layar-ai/ (Claude Code). Teks antarmuka Inggris seperti aslinya.
// Isi kode harus dari run sungguhan (naskah/ai-run/<episode>/), baris ≤ 46 karakter supaya muat di portrait.
// cfg: {cwd: '~/menu-kopi'}
// Kejadian (app = id aplikasi ini):
//   term.prompt {text}              prompt diketik di kotak prompt selama d
//   term.write {file, lines, total} pemanggilan alat Write(file) lalu baris kode muncul bergiliran selama d
// Target: <app>:prompt, <app>:code, <app>:page.
import {F, useRt} from '../../core/context';
import {clamp, prog, typedCount} from '../../core/ease';
import type {AppDef, Ev, Rect} from '../../core/types';

export interface TerminalCfg {
  cwd: string;
}

const FS = 17.5;
const LH = 27;
const C = {bg: '#171717', fg: '#e6e4de', dim: '#8a8782', green: '#4eba65', orange: '#d77757', lav: '#b1b9f9', box: '#2b2b2b'};

export const termGeom = (w: number, promptText = '') => {
  const pLines = Math.max(1, Math.ceil((promptText.length + 2) * FS * 0.6 / (w - 72)));
  const prompt: Rect = {x: 24, y: 112, w: w - 48, h: 18 + pLines * LH};
  const call = prompt.y + prompt.h + 20;
  const code: Rect = {x: 24, y: call + LH * 2 + 6, w: w - 48, h: 12 * LH + 20};
  return {prompt, call, code};
};

const last = (evs: Ev[], k: string, app: string, f: number) => {
  let hit: Ev | undefined;
  for (const e of evs) if (e.k === k && e.app === app && e.t <= f) hit = e;
  return hit;
};

/** maskot piksel oranye (bentuk mengikuti mockup, digambar ulang) */
const Mascot = () => (
  <div style={{position: 'relative', width: 92, height: 62, flexShrink: 0}}>
    {[
      [8, 4, 76, 34],
      [0, 14, 10, 12],
      [82, 14, 10, 12],
      [14, 38, 9, 14],
      [30, 38, 9, 14],
      [53, 38, 9, 14],
      [69, 38, 9, 14],
    ].map(([l, t, w, h], i) => (
      <i key={i} style={{position: 'absolute', left: l, top: t, width: w, height: h, background: C.orange, borderRadius: i === 0 ? 4 : 0}} />
    ))}
    <i style={{position: 'absolute', left: 24, top: 12, width: 8, height: 12, background: '#2a1a14'}} />
    <i style={{position: 'absolute', left: 60, top: 12, width: 8, height: 12, background: '#2a1a14'}} />
  </div>
);

export const TerminalApp = ({app, w, h}: {app: AppDef; w: number; h: number}) => {
  const {rt, f} = useRt();
  const cfg = app.cfg as TerminalCfg;
  const pr = last(rt.evs, 'term.prompt', app.id, f);
  const wr = last(rt.evs, 'term.write', app.id, f);
  const text: string = pr?.text ?? '';
  const g = termGeom(w, text);
  const typing = pr && f < pr.t + pr.d;
  const typed = pr ? text.slice(0, typedCount(text.length, prog(f, pr.t, Math.max(1, pr.d - 3)))) : '';
  const lines: string[] = wr?.lines ?? [];
  const nShown = wr ? Math.floor(clamp(prog(f, wr.t + 8, Math.max(1, wr.d - 8))) * lines.length + 1e-6) : 0;
  const spin = '✢✳✶✻✽'[Math.floor(f / 4) % 5];
  return (
    <div style={{position: 'relative', width: w, height: h, background: C.bg, color: C.fg, fontFamily: F.mono, fontSize: FS, lineHeight: `${LH}px`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 24, top: 22, display: 'flex', gap: 18, alignItems: 'center'}}>
        <Mascot />
        <div>
          <div style={{fontWeight: 700, color: '#fff'}}>Claude Code</div>
          <div style={{color: C.dim}}>{cfg.cwd}</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: g.prompt.x, top: g.prompt.y, width: g.prompt.w, minHeight: g.prompt.h, boxSizing: 'border-box', background: C.box, borderRadius: 6, padding: '9px 12px', border: typing ? `1px solid ${C.lav}` : '1px solid transparent'}}>
        <span style={{color: C.dim}}>&gt; </span>
        {typed}
        {typing && <span style={{background: C.fg, opacity: Math.floor(f / 8) % 2 ? 0 : 1}}>&nbsp;</span>}
      </div>
      {wr && f >= wr.t && (
        <>
          <div style={{position: 'absolute', left: 24, top: g.call}}>
            <span style={{color: nShown >= lines.length ? C.green : C.orange}}>{nShown >= lines.length ? '●' : spin}</span> <b style={{color: '#fff'}}>Write</b>({wr.file})
          </div>
          <div style={{position: 'absolute', left: 24, top: g.call + LH, color: C.dim}}>
            {'  ⎿  '}Wrote {wr.total ?? lines.length} lines to {wr.file}
          </div>
          <div style={{position: 'absolute', left: g.code.x, top: g.code.y, width: g.code.w, boxSizing: 'border-box', border: '1px solid #3a3a3a', borderRadius: 8, padding: '8px 10px'}}>
            {lines.slice(0, nShown).map((l, i) => (
              <div key={i} style={{display: 'flex', whiteSpace: 'pre'}}>
                <span style={{width: 34, color: C.dim, textAlign: 'right', marginRight: 14, flexShrink: 0}}>{i + 1}</span>
                <span style={{color: /^\s*</.test(l) ? C.lav : C.fg}}>{l}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const terminalResolve = (ref: string, app: AppDef, ctx: {w: number; h: number; evs: Ev[]}): Rect | null => {
  const pr = last(ctx.evs, 'term.prompt', app.id, Number.MAX_SAFE_INTEGER);
  const g = termGeom(ctx.w, pr?.text ?? '');
  if (ref === 'prompt') return g.prompt;
  if (ref === 'code') return g.code;
  if (ref === 'page') return {x: 0, y: 0, w: ctx.w, h: ctx.h};
  return null;
};
