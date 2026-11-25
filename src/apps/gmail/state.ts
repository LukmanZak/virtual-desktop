import {prog} from '../../core/ease';
import type {AppDef, Ev, Rect} from '../../core/types';
import type {ResolveCtx} from '../sheets/resolve';
import {CHIP, MAIL, PANE_X, SLICE_W, TOP_H, pdfPageRect, rowRect} from './layout';

export interface GmailState {
  hasMail: boolean;
  arriveAt: number;
  arriveP: number;
  time: string;
  view: 'list' | 'mail';
  viewAt: number;
  viewP: number;
  pdf: null | {p: number};
}

/**
 * Keadaan Gmail dari kejadian: gmail.reset (kotak masuk tanpa email baru), gmail.arrive {time} (email baru masuk di atas),
 * gmail.open / gmail.back (buka email / kembali), gmail.pdf / gmail.pdfclose (pratinjau lampiran).
 */
export const gmailState = (evs: Ev[], appId: string, f: number): GmailState => {
  const st: GmailState = {hasMail: false, arriveAt: -999, arriveP: 0, time: '08.12', view: 'list', viewAt: -999, viewP: 1, pdf: null};
  for (const e of evs) {
    if (e.app !== appId || e.t > f) continue;
    switch (e.k) {
      case 'gmail.reset':
        st.hasMail = false;
        st.arriveAt = -999;
        st.arriveP = 0;
        st.view = 'list';
        st.viewAt = -999;
        st.viewP = 1;
        st.pdf = null;
        break;
      case 'gmail.arrive':
        st.hasMail = true;
        st.arriveAt = e.t;
        st.arriveP = prog(f, e.t, Math.max(1, e.d));
        st.time = e.time ?? st.time;
        break;
      case 'gmail.open':
        st.view = 'mail';
        st.viewAt = e.t;
        st.viewP = prog(f, e.t, 8);
        break;
      case 'gmail.back':
        st.view = 'list';
        st.viewAt = e.t;
        st.viewP = prog(f, e.t, 8);
        break;
      case 'gmail.pdf':
        st.pdf = {p: prog(f, e.t, 8)};
        break;
      case 'gmail.pdfclose':
        st.pdf = null;
        break;
    }
  }
  return st;
};

/**
 * Target 'gmail:<ref>'. Daftar: 'inbox', 'row:<i>', 'chip'. Email: 'mailhead', 'mailnums', 'mailimg', 'attach', 'mailbody',
 * 'back'. Pratinjau PDF: 'pdfpage', 'pdfbar'. Sasaran daftar dibuat sempit (irisan kiri) agar kamera portrait tidak melebar.
 */
export const gmailResolve = (ref: string, app: AppDef, ctx: ResolveCtx): Rect | null => {
  const st = gmailState(ctx.evs, app.id, ctx.f);
  const [what, a] = ref.split(':');
  switch (what) {
    case 'inbox':
      return {x: PANE_X, y: TOP_H, w: SLICE_W, h: 520};
    case 'row':
      return rowRect(+a, st.hasMail);
    case 'chip':
      return CHIP;
    case 'mailhead':
      return {x: 272, y: 116, w: 600, h: 140};
    case 'mailnums':
      return {x: MAIL.x - 72, y: MAIL.numsY, w: MAIL.imgW + 104, h: MAIL.numsH};
    case 'mailimg':
      return {x: MAIL.x, y: MAIL.imgY, w: MAIL.imgW, h: MAIL.imgH};
    case 'attach':
      return {x: MAIL.x, y: MAIL.attachY, w: MAIL.attachW, h: MAIL.attachH};
    case 'mailbody':
      return {x: MAIL.x - 72, y: MAIL.numsY, w: MAIL.imgW + 104, h: MAIL.attachY + MAIL.attachH - MAIL.numsY};
    case 'back':
      return {x: 272, y: 70, w: 40, h: 36};
    case 'pdfpage':
      return pdfPageRect(ctx.w, ctx.h);
    case 'pdfbar':
      return {x: 0, y: 0, w: 640, h: 56};
  }
  return null;
};
