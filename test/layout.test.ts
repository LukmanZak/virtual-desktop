// Tata letak (episode `layoutCheck`): data yang ditunjuk tidak boleh tertutup judul ttl / kartu teks atau subtitle.
// Portrait: judul ttl Label pastel + pita subtitle; landscape: kartu teks (cap style card) + pita subtitle bawah.
// Frame dengan penutup layar penuh yang disengaja (kartu bab, latar krem, peta jalan, hero) dilewati.
// Dicek tiap 3 frame saat judul tampil penuh / subtitle tampil: kursor, titik klik, sasaran kamera yang sudah diam,
// sel tunggal yang sedang ditandai (pilih, warnai, ketik, kilat, keterangan), dan pusat animasi Lottie.
import test from 'node:test';
import assert from 'node:assert/strict';
import {compile} from '../src/core/compile';
import {BADGE_L, SUB_BAND, SUB_BAND_L, ZONE_L, ZONE_P, cardBox, faceBox, lottieCenter, qcardBox, titleBox} from '../src/core/layout';
import type {Ev, FormatId, Rect, Runtime} from '../src/core/types';
import {EPISODES} from '../src/episodes';

const TOL = 6;
const shrink = (r: Rect, d = TOL): Rect => ({x: r.x + d, y: r.y + d, w: r.w - 2 * d, h: r.h - 2 * d});
const hit = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inside = (p: {x: number; y: number}, r: Rect) => p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h;
const MAX_H: Record<FormatId, number> = {'9x16': Math.max(...Object.values(ZONE_P).map((z) => z.h)), '16x9': Math.max(...Object.values(ZONE_L).map((z) => z.h))};
const FULL = new Set(['chapter', 'kinbg', 'roadmap', 'illus', 'meme', 'dim']);
/** penutup layar penuh yang disengaja sedang tampil (data memang tidak terlihat) */
const fullCover = (evs: Ev[], f: number) => evs.some((e) => f >= e.t && f < e.t + e.d && (FULL.has(e.k) || (e.k === 'cap' && e.style === 'hero')));

const toScreen = (rt: Runtime, r: Rect, f: number): Rect => {
  const c = rt.camAt(f);
  const {w, h} = rt.fmt;
  return {x: (r.x - c.cx) * c.z + w / 2, y: (r.y - c.cy) * c.z + h / 2, w: r.w * c.z, h: r.h * c.z};
};
const ptScreen = (rt: Runtime, p: {x: number; y: number}, f: number) => {
  const c = rt.camAt(f);
  return {x: (p.x - c.cx) * c.z + rt.fmt.w / 2, y: (p.y - c.cy) * c.z + rt.fmt.h / 2};
};
const sec = (f: number) => (f / 30).toFixed(2);

/** penutup yang aktif pada frame f: judul / kartu yang sudah tampil penuh, subtitle */
const covers = (evs: Ev[], f: number, fid: FormatId): {name: string; r: Rect}[] => {
  const out: {name: string; r: Rect}[] = [];
  for (const e of evs) {
    if (e.k === 'ttl' && f >= e.t + 6 && f < e.t + e.d - 8) out.push({name: `judul "${(e.lines as string[]).join(' / ')}"`, r: titleBox(e)});
    if (e.k === 'cap' && e.style === 'card' && f >= e.t + 6 && f < e.t + e.d - 8) out.push({name: `kartu "${String(e.text).split(String.fromCharCode(10)).join(' / ')}"`, r: cardBox(e)});
    if (e.k === 'sub' && f >= e.t && f < e.t + e.d) out.push({name: 'subtitle', r: fid === '9x16' ? SUB_BAND : SUB_BAND_L});
    if (e.k === 'badge' && f >= e.t + 6 && f < e.t + e.d - 8) out.push({name: `badge "${e.title}"`, r: BADGE_L});
    if (e.k === 'cap' && e.style === 'code' && f >= e.t && f < e.t + e.d) out.push({name: 'kartu rumus', r: {x: 0, y: e.top ?? 320, w: 1920, h: 140}});
    if (e.k === 'face' && f >= e.t + 6 && f < e.t + e.d - 8) out.push({name: 'wajah', r: faceBox(e)});
    if (e.k === 'qcard' && f >= e.t && f < e.t + e.d) out.push({name: 'kartu rumus QUERY', r: qcardBox(e)});
  }
  return out.map((c) => ({...c, r: shrink(c.r)}));
};

/** tab aktif tiap app pada frame f */
const tabAt = (evs: Ev[], app: string, f: number, first: string) => {
  let tab = first;
  for (const e of evs) if (e.k === 'sheet.tab' && e.app === app && e.t <= f) tab = e.name;
  return tab;
};

const single = (ref: string | undefined) => !!ref && /^[A-Z]+\d+$/.test(ref);

for (const {slug, ep} of EPISODES) {
  if (!ep.layoutCheck) continue;
  for (const fid of ep.formats ?? (['16x9', '9x16'] as FormatId[]))
  test(`episode ${slug} ${fid}: kursor, klik, sasaran kamera, dan data yang ditandai tidak tertutup judul/subtitle`, () => {
    const rt = compile(ep, fid);
    const evs = rt.evs;
    const firstTab = (app: string) => {
      const a = ep.apps.find((x) => x.id === app);
      return (a?.cfg as {tabs?: string[]})?.tabs?.[0] ?? '';
    };
    // satu baris per masalah yang berurutan (frame pertama sampai terakhir), maksimal 40 baris
    const runs: {k: string; f0: number; f1: number}[] = [];
    const errs = {
      get length() {
        return runs.length;
      },
      join: (sep: string) => runs.map((r) => `@${sec(r.f0)}–${sec(r.f1)} dtk (frame ${r.f0}): ${r.k}`).join(sep),
    };
    const note = (f: number, what: string, cov: string) => {
      const k = `${what} tertutup ${cov}`;
      const open = runs.find((r) => r.k === k && f - r.f1 <= 9);
      if (open) open.f1 = f;
      else if (runs.length < 40) runs.push({k, f0: f, f1: f});
    };

    const cams = evs.filter((e) => e.k === 'cam');
    for (let f = 0; f < ep.duration; f += 3) {
      const cov = covers(evs, f, fid);
      if (!cov.length || fullCover(evs, f)) continue;
      // (a) kursor
      const cur = rt.cursorAt(f);
      const prev = rt.cursorAt(f - 2);
      // hanya kursor yang diam (sedang menunjuk); kursor yang sekadar lewat tidak dihitung
      if (cur.visible && Math.hypot(cur.x - prev.x, cur.y - prev.y) < 0.5) {
        const p = ptScreen(rt, cur, f);
        for (const c of cov) if (inside(p, c.r)) note(f, 'kursor', c.name);
      }
      // (c) sasaran kamera yang sudah diam
      let cam: Ev | undefined;
      for (const e of cams) if (e.t <= f) cam = e;
      if (cam && f >= cam.t + cam.d && cam.target !== 'wide') {
        const tg: string = cam.targetP ?? cam.target;
        const parts = tg.split('+').map((p) => rt.resolve(p, f));
        const r = toScreen(rt, parts.reduce((u, p) => ({x: Math.min(u.x, p.x), y: Math.min(u.y, p.y), w: Math.max(u.x + u.w, p.x + p.w) - Math.min(u.x, p.x), h: Math.max(u.y + u.h, p.y + p.h) - Math.min(u.y, p.y)})), f);
        if (r.h <= MAX_H[fid]) for (const c of cov) if (hit(r, c.r)) note(f, `sasaran kamera ${tg}`, c.name);
      }
      // (d) sel tunggal yang sedang ditandai (±1,5 dtk setelah kejadian)
      for (const e of evs) {
        // jendela pemeriksaan: kilatan sheet.set berlangsung 22 frame; tanda lain ±1,5 dtk (atau selama kejadiannya)
        const win = e.k === 'sheet.set' ? 24 : Math.max(e.d, 45);
        if (!e.app || f < e.t || f > e.t + win) continue;
        let ref: string | undefined;
        if (e.k === 'sheet.select' && (!e.b || e.b === e.a)) ref = e.a;
        else if (e.k === 'sheet.format' && e.style?.bg) ref = e.range;
        else if ((e.k === 'sheet.set' && e.flash) || e.k === 'sheet.type' || e.k === 'sheet.tip') ref = e.ref;
        if (!single(ref)) continue;
        if (e.tab && e.tab !== tabAt(evs, e.app, f, firstTab(e.app))) continue;
        // pilihan yang sudah diganti pilihan lain tidak dihitung
        if (e.k === 'sheet.select' && evs.some((o) => o.k === 'sheet.select' && o.app === e.app && o.t > e.t && o.t <= f)) continue;
        const r = toScreen(rt, rt.resolve(`${e.app}:${ref}`, f), f);
        if (r.y + r.h < 0 || r.y > rt.fmt.h) continue; // di luar layar (mis. tab lain sedang tampil)
        for (const c of cov) if (hit(r, c.r)) note(f, `sel ${ref} (${e.k})`, c.name);
      }
      // Lottie: pusat animasi tidak boleh di bawah judul/subtitle
      for (const e of evs) {
        if (e.k !== 'lottie' || f < e.t || f >= e.t + e.d) continue;
        const p = lottieCenter(e, rt, f);
        for (const c of cov) if (inside(p, c.r)) note(f, `Lottie ${e.name}`, c.name);
      }
    }
    // (b) titik klik
    for (const k of rt.clicks) {
      const p = ptScreen(rt, k, k.t + 1);
      if (fullCover(evs, k.t + 1)) continue;
      for (const c of covers(evs, k.t + 1, fid)) if (inside(p, c.r)) note(k.t, `klik (${Math.round(k.x)},${Math.round(k.y)})`, c.name);
    }
    assert.equal(errs.length, 0, `\n${errs.join('\n')}`);
  });
}

// Bingkai (episode `frameCheck`, keputusan user 1 Des 2026): yang ditunjuk harus UTUH di layar, tidak terpotong tepi.
// Dicek tiap 3 frame: sasaran kamera yang sudah diam dan rentang sheet.mark yang sedang tampil (di tab asalnya).
for (const {slug, ep} of EPISODES) {
  if (!ep.frameCheck) continue;
  for (const fid of ep.formats ?? (['16x9', '9x16'] as FormatId[]))
  test(`episode ${slug} ${fid}: sasaran kamera dan sorotan utuh di dalam layar (tidak terpotong)`, () => {
    const rt = compile(ep, fid);
    const evs = rt.evs;
    const {w, h} = rt.fmt;
    const firstTab = (app: string) => ((ep.apps.find((x) => x.id === app)?.cfg as {tabs?: string[]})?.tabs?.[0] ?? '');
    const out = (r: Rect) => r.x < -TOL || r.y < -TOL || r.x + r.w > w + TOL || r.y + r.h > h + TOL;
    const bad = new Map<string, {f0: number; f1: number}>();
    const note = (f: number, k: string) => {
      const o = bad.get(k);
      if (o && f - o.f1 <= 9) o.f1 = f;
      else if (!o) bad.set(k, {f0: f, f1: f});
    };
    const cams = evs.filter((e) => e.k === 'cam');
    for (let f = 0; f < ep.duration; f += 3) {
      if (fullCover(evs, f)) continue;
      let cam: Ev | undefined;
      for (const e of cams) if (e.t <= f) cam = e;
      if (cam && f >= cam.t + cam.d && cam.target !== 'wide') {
        const tg: string = cam.targetP ?? cam.target;
        const parts = tg.split('+').map((p) => rt.resolve(p, f));
        const u = parts.reduce((a, p) => ({x: Math.min(a.x, p.x), y: Math.min(a.y, p.y), w: Math.max(a.x + a.w, p.x + p.w) - Math.min(a.x, p.x), h: Math.max(a.y + a.h, p.y + p.h) - Math.min(a.y, p.y)}));
        if (out(toScreen(rt, u, f))) note(f, `sasaran kamera ${tg}`);
      }
      for (const e of evs) {
        if (e.k !== 'sheet.mark' || f < e.t + 6 || f >= e.t + e.d - 6) continue;
        const app = e.app as string;
        if (tabAt(evs, app, f, firstTab(app)) !== tabAt(evs, app, e.t, firstTab(app))) continue;
        if (out(toScreen(rt, rt.resolve(`${e.app}:${e.range}`, f), f))) note(f, `sorotan ${e.range}`);
      }
    }
    const lines = [...bad.entries()].map(([k, v]) => `@${sec(v.f0)}–${sec(v.f1)} dtk: ${k} terpotong tepi layar`);
    assert.equal(lines.length, 0, `\n${lines.join('\n')}`);
  });
}
