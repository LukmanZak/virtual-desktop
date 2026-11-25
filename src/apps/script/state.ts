import {inOut, prog} from '../../core/ease';
import type {Ev, Rect} from '../../core/types';

export interface ScriptCfg {
  project: string; // "Rapor Otomatis"
  file: string; // "Code.gs"
  code: string;
  /** daftar fungsi di dropdown (yang terpilih awal = pertama) */
  fns: string[];
  /** jam dasar log eksekusi "HH:MM" (default 09:41) */
  clock?: string;
  /** akun yang memberi izin pada dialog otorisasi */
  account?: string;
}

export const LH = 28;
export const FONT = 17;
export const CH = FONT * 0.6; // lebar karakter JetBrains Mono
export const RAIL_W = 56;
export const FILES_W = 210;
export const MAIN_X = RAIL_W + FILES_W;
export const TOOLBAR_H = 56;
export const LOG_H = 200;
export const GUTTER_W = 60;
export const CODE_X = MAIN_X + GUTTER_W + 14; // koordinat lokal teks kode
export const MAX_COLS = 46;

/** Halaman Triggers (ikon jam di rel kiri) dan dialog izin akses. Koordinat lokal konten aplikasi. */
export const TRIG = {x: RAIL_W + 32, headY: 118, rowY: 166, rowH: 64, cols: [400, 190, 150, 150, 120] as const};
export const AUTH = {w: 540, y: 190, h1: 300, h2: 480};

export type AuthStep = 'review' | 'allow';
export const authRect = (w: number, step: AuthStep): Rect => ({x: MAIN_X + (w - MAIN_X - AUTH.w) / 2, y: AUTH.y, w: AUTH.w, h: step === 'review' ? AUTH.h1 : AUTH.h2});
export const authButton = (w: number, step: AuthStep): Rect => {
  const r = authRect(w, step);
  const bw = step === 'review' ? 200 : 110;
  return {x: r.x + r.w - 28 - bw, y: r.y + r.h - 28 - 46, w: bw, h: 46};
};

export interface ScriptState {
  visible: number; // jumlah baris yang sudah muncul (boleh pecahan selama kaskade)
  scroll: number; // baris paling atas (boleh pecahan)
  marks: {from: number; to: number; label: string; n?: number; p: number}[];
  fn: string;
  running: boolean;
  logs: {text: string; level: string; at: number}[];
  toast: null | {text: string; p: number};
  view: 'editor' | 'triggers';
  triggers: {fn: string; desc: string; at: number}[];
  auth: null | {step: AuthStep; p: number};
}

export const scriptState = (cfg: ScriptCfg, evs: Ev[], appId: string, f: number): ScriptState => {
  const st: ScriptState = {visible: 0, scroll: 0, marks: [], fn: cfg.fns[0], running: false, logs: [], toast: null, view: 'editor', triggers: [], auth: null};
  for (const e of evs) {
    if (e.app !== appId || e.t > f) continue;
    switch (e.k) {
      case 'script.reveal': {
        const p = prog(f, e.t, e.d);
        st.visible = Math.max(st.visible, st.visible + (e.upto - st.visible) * (f >= e.t + e.d ? 1 : p));
        break;
      }
      case 'script.scroll': {
        // dari posisi sekarang ke 'top'
        const from = e.from ?? st.scroll;
        st.scroll = from + (e.top - from) * inOut(prog(f, e.t, e.d));
        break;
      }
      case 'script.mark':
        if (f < e.t + e.d) st.marks.push({from: e.from, to: e.to, label: e.label ?? '', n: e.n, p: prog(f, e.t, 6)});
        break;
      case 'script.fn':
        st.fn = e.name;
        break;
      case 'script.run':
        if (f < e.t + e.d) st.running = true;
        break;
      case 'script.log':
        st.logs.push({text: e.text, level: e.level ?? 'Info', at: e.t});
        break;
      case 'script.toast':
        if (f < e.t + e.d) st.toast = {text: e.text, p: Math.min(prog(f, e.t, 6), 1 - prog(f, e.t + e.d - 6, 6))};
        break;
      case 'script.view':
        st.view = e.view;
        break;
      case 'script.trigger':
        st.triggers.push({fn: e.fn, desc: e.desc, at: e.t});
        break;
      case 'script.auth':
        st.auth = f < e.t + e.d ? {step: e.step, p: prog(f, e.t, 8)} : null;
        break;
    }
  }
  return st;
};

/** Rect (lokal) baris a..b (1-based) pada posisi gulir tertentu. */
export const linesRect = (a: number, b: number, scroll: number, w: number): Rect => ({
  x: MAIN_X,
  y: TOOLBAR_H + (a - 1 - scroll) * LH,
  w: Math.min(w - MAIN_X, GUTTER_W + 14 + MAX_COLS * CH + 24),
  h: (b - a + 1) * LH,
});
