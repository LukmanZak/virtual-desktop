import {appModules} from '../apps/registry';
import {chromeResolve, CHROME_H, NATIVE_TITLE_H} from '../apps/chrome/layout';
import {deskIconRect, dockRect, notifRect} from '../desktop/layout';
import {clamp, inOut, lerp, move} from './ease';
import {FORMATS, WORLD} from './format';
import type {CamState, Episode, FormatId, Fmt, Rect, Runtime, WindowDef} from './types';

const cache = new WeakMap<Episode, Map<FormatId, Runtime>>();

const center = (r: Rect) => ({x: r.x + r.w / 2, y: r.y + r.h / 2});
const inflate = (r: Rect, p: number): Rect => ({x: r.x - p, y: r.y - p, w: r.w + 2 * p, h: r.h + 2 * p});
const union = (a: Rect, b: Rect): Rect => {
  const x0 = Math.min(a.x, b.x), y0 = Math.min(a.y, b.y);
  const x1 = Math.max(a.x + a.w, b.x + b.w), y1 = Math.max(a.y + a.h, b.y + b.h);
  return {x: x0, y: y0, w: x1 - x0, h: y1 - y0};
};

/** Menempatkan kamera agar rect masuk ke zona aman format (zoom dijepit ke [minZoom, maxZoom]). */
export const frameRect = (rect: Rect, fmt: Fmt, o: {fit?: string; pad?: number; zmax?: number; zmin?: number; bounds?: Rect; safe?: Rect} = {}): CamState => {
  const r = inflate(rect, o.pad ?? 24);
  // `safe` = zona layar tempat sasaran dipusatkan (mis. area kosong di antara judul dan subtitle, lihat core/layout.ts)
  const safe = o.safe ?? fmt.safe;
  const zc = Math.min(safe.w / r.w, safe.h / r.h);
  const zw = safe.w / r.w;
  const zh = safe.h / r.h;
  const raw = o.fit === 'width' ? zw : o.fit === 'height' ? zh : zc;
  // Portrait: zoom minimal supaya pandangan setinggi-tingginya setinggi jendela (layar penuh oleh aplikasi, bukan wallpaper),
  // kecuali sasaran terlalu lebar untuk itu (lebar sasaran menang).
  const zFill = fmt.portrait && o.bounds ? Math.min(fmt.h / o.bounds.h, zw) : 0;
  const zmin = Math.max(o.zmin ?? 0, fmt.minZoom, zFill);
  const z = Math.max(zmin, Math.min(raw, o.zmax ?? fmt.maxZoom, fmt.maxZoom));
  const c = center(rect);
  const sc = {x: safe.x + safe.w / 2, y: safe.y + safe.h / 2};
  return clampCam({cx: c.x - (sc.x - fmt.w / 2) / z, cy: c.y - (sc.y - fmt.h / 2) / z, z}, fmt, o.bounds);
};

/**
 * Menjaga pandangan tetap di dalam desktop; bila pandangan cukup kecil untuk muat di dalam kotak `bounds`
 * (gabungan jendela episode), pandangan juga dijaga di dalam kotak itu supaya layar terisi aplikasi, bukan wallpaper.
 */
export const clampCam = (c: CamState, fmt: Fmt, bounds?: Rect): CamState => {
  const vw = fmt.w / c.z;
  const vh = fmt.h / c.z;
  const axis = (center: number, view: number, world: number, b0?: number, b1?: number) => {
    if (view >= world) return world / 2;
    if (b0 !== undefined && b1 !== undefined && view <= b1 - b0) return clamp(center, b0 + view / 2, b1 - view / 2);
    return clamp(center, view / 2, world - view / 2);
  };
  return {
    z: c.z,
    cx: axis(c.cx, vw, WORLD.w, bounds?.x, bounds ? bounds.x + bounds.w : undefined),
    cy: axis(c.cy, vh, WORLD.h, bounds?.y, bounds ? bounds.y + bounds.h : undefined),
  };
};

const wideCam = (fmt: Fmt): CamState => clampCam({cx: WORLD.w / 2, cy: WORLD.h / 2, z: fmt.minZoom}, fmt);

export const compile = (ep: Episode, fid: FormatId): Runtime => {
  const perEp = cache.get(ep) ?? new Map<FormatId, Runtime>();
  cache.set(ep, perEp);
  const hit = perEp.get(fid);
  if (hit) return hit;
  const fmt = FORMATS[fid];
  const evs = ep.events;

  const winMap = new Map(ep.windows.map((w) => [w.id, w]));
  const bounds = ep.windows.reduce<Rect | undefined>((u, w) => (u ? union(u, w.rect) : w.rect), undefined);
  const appWin = new Map<string, WindowDef>();
  for (const w of ep.windows) {
    if (w.kind === 'chrome') w.tabs?.forEach((t) => appWin.set(t.app, w));
    else if (w.app) appWin.set(w.app, w);
  }
  const appMap = new Map(ep.apps.map((a) => [a.id, a]));

  const appRect = (appId: string): Rect => {
    const w = appWin.get(appId);
    if (!w) throw new Error(`app ${appId} tidak berada di jendela mana pun`);
    const top = w.kind === 'chrome' ? CHROME_H : NATIVE_TITLE_H;
    return {x: w.rect.x, y: w.rect.y + top, w: w.rect.w, h: w.rect.h - top};
  };

  const resolve = (target: string, f: number): Rect => {
    const parts = target.replace(/@\w+$/, '').split(':');
    const head = parts[0];
    if (head === 'screen' || head === 'wide') return {x: 0, y: 0, w: WORLD.w, h: WORLD.h};
    if (head === 'rect') {
      const [x, y, w, h] = parts[1].split(',').map(Number);
      return {x, y, w, h};
    }
    if (head === 'window') {
      const w = winMap.get(parts[1]);
      if (!w) throw new Error(`jendela ${parts[1]} tidak ada`);
      return w.rect;
    }
    if (head === 'dock') return dockRect(parts[1], ep);
    // notif:<slot> = kartu notifikasi macOS (kejadian `notif`, kanan atas)
    if (head === 'notif') return notifRect(Number(parts[1] ?? 0));
    if (head === 'desk') {
      // desk:<i> = ikon file ke-i di desktop (bagian gambar, tanpa label)
      const r = deskIconRect(Number(parts[1]));
      return {x: r.x + 24, y: r.y + 4, w: r.w - 48, h: 78};
    }
    const w = winMap.get(head);
    if (w && w.kind === 'chrome') return chromeResolve(parts.slice(1).join(':'), w);
    const app = appMap.get(head);
    if (app) {
      const mod = appModules[app.type];
      const ar = appRect(app.id);
      const local = mod.resolve(parts.slice(1).join(':'), app, {evs, f, locale: ep.locale, w: ar.w, h: ar.h});
      if (!local) throw new Error(`target tidak dikenal: ${target}`);
      return {x: ar.x + local.x, y: ar.y + local.y, w: local.w, h: local.h};
    }
    throw new Error(`target tidak dikenal: ${target}`);
  };

  const anchorPoint = (target: string, f: number) => {
    const r = resolve(target, f);
    const m = /@(\w+)$/.exec(target);
    const a = m?.[1] ?? 'c';
    if (a === 'tl') return {x: r.x + 6, y: r.y + 6};
    if (a === 'l') return {x: r.x + Math.min(24, r.w / 3), y: r.y + r.h / 2};
    if (a === 'r') return {x: r.x + r.w - Math.min(24, r.w / 3), y: r.y + r.h / 2};
    if (a === 'br') return {x: r.x + r.w - 3, y: r.y + r.h - 3};
    return center(r);
  };

  // ---- kamera
  interface CamSeg {t0: number; d: number; from: CamState; to: CamState; free?: boolean}
  const camSegs: CamSeg[] = [];
  const cues: Runtime['cues'] = [];
  {
    let prev = wideCam(fmt);
    for (const e of evs) {
      if (e.k !== 'cam') continue;
      const tf = e.t + e.d;
      let to: CamState;
      const tgt: string = fmt.portrait && e.targetP ? e.targetP : e.target;
      if (tgt === 'wide') to = wideCam(fmt);
      else {
        const targets: string[] = String(tgt).split('+');
        let r = resolve(targets[0], tf);
        for (const t of targets.slice(1)) r = union(r, resolve(t, tf));
        const zmax = fmt.portrait ? e.zmaxP ?? e.zmax : e.zmaxL ?? e.zmax;
        const zone = fmt.portrait ? e.safeP : e.safeL;
        const safe = zone ? {x: 0, w: fmt.w, ...zone} : undefined;
        to = frameRect(r, fmt, {fit: e.fit, pad: e.pad, zmax, zmin: fmt.portrait ? e.zminP : e.zminL ?? e.zmin, bounds: e.free ? undefined : bounds, safe});
      }
      camSegs.push({t0: e.t, d: e.d, from: prev, to, free: !!e.free});
      const dz = Math.abs(Math.log2(to.z / prev.z));
      const dist = Math.hypot(to.cx - prev.cx, to.cy - prev.cy) * Math.min(to.z, prev.z);
      if (e.whoosh !== false && e.d >= 12 && (dz > 0.4 || dist > 350)) cues.push({t: e.t + 2, name: 'whoosh', vol: 0.32});
      prev = to;
    }
  }
  const camAt = (f: number): CamState => {
    let seg: CamSeg | undefined;
    for (const s of camSegs) if (s.t0 <= f) seg = s;
    if (!seg) return wideCam(fmt);
    const p = seg.d <= 0 ? 1 : inOut(clamp((f - seg.t0) / seg.d));
    const z = seg.from.z * Math.pow(seg.to.z / seg.from.z, p);
    return clampCam({cx: lerp(seg.from.cx, seg.to.cx, p), cy: lerp(seg.from.cy, seg.to.cy, p), z}, fmt, seg.free ? undefined : bounds);
  };

  // ---- kursor
  interface CurSeg {t0: number; d: number; from: {x: number; y: number}; to: {x: number; y: number}}
  const curSegs: CurSeg[] = [];
  {
    let pos: {x: number; y: number} | null = null;
    for (const e of evs) {
      if (e.k !== 'cur') continue;
      const to = anchorPoint(e.target, e.t + e.d);
      curSegs.push({t0: e.t, d: e.jump ? 0 : e.d, from: pos ?? to, to});
      pos = to;
    }
  }
  const cursorAt = (f: number) => {
    let seg: CurSeg | undefined;
    for (const s of curSegs) if (s.t0 <= f) seg = s;
    if (!seg) return {x: 0, y: 0, visible: false};
    const p = seg.d <= 0 ? 1 : move(clamp((f - seg.t0) / seg.d));
    const dx = seg.to.x - seg.from.x;
    const dy = seg.to.y - seg.from.y;
    const arc = Math.sin(Math.PI * p) * 0.05;
    return {x: seg.from.x + dx * p - dy * arc, y: seg.from.y + dy * p + dx * arc, visible: true};
  };
  const clicks = evs.filter((e) => e.k === 'click').map((e) => ({t: e.t, ...cursorAt(e.t + 1)}));

  // ---- audio
  for (const e of evs) {
    if (e.k === 'click') cues.push({t: e.t, name: 'click', vol: 0.55});
    else if (e.k === 'open') cues.push({t: e.t, name: 'pop', vol: 0.45});
    else if (e.k === 'sfx') cues.push({t: e.t, name: e.name, vol: e.vol ?? 1});
    else if (e.k === 'sheet.dialog') cues.push({t: e.t, name: 'ding', vol: 0.6});
    else if (e.k === 'script.reveal') cues.push({t: e.t, name: 'pop', vol: 0.3});
  }
  cues.sort((a, b) => a.t - b.t);
  const typing: [number, number][] = evs.filter((e) => (e.k.endsWith('.type') || e.k === 'script.reveal') && e.d > 0).map((e) => [e.t, e.t + e.d]);

  const rt: Runtime = {ep, fmt, evs, appRect, winOf: (id) => appWin.get(id), resolve, camAt, cursorAt, clicks, cues, typing};
  perEp.set(fid, rt);
  return rt;
};

