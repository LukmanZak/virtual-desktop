import {sec} from './format';
import type {AppDef, Episode, Ev, WindowDef} from './types';

/**
 * Penulis naskah episode. Waktu dihitung dalam detik dengan "kursor waktu" `t` yang maju otomatis
 * lewat wait()/step bersyarat, jadi naskah tidak perlu menghitung angka detik satu per satu.
 */
export class Scene {
  t = 0;
  evs: Ev[] = [];

  /** Menaruh kejadian di waktu sekarang (tidak memajukan waktu). */
  ev(k: string, props: Record<string, any> = {}, dur = 0): this {
    this.evs.push({k, t: sec(this.t), d: sec(dur), ...props});
    return this;
  }
  /** Menaruh kejadian lalu memajukan waktu sebesar dur. */
  do(k: string, props: Record<string, any>, dur: number): this {
    this.ev(k, props, dur);
    this.t += dur;
    return this;
  }
  at(s: number): this {
    this.t = s;
    return this;
  }
  wait(s: number): this {
    this.t += s;
    return this;
  }
  /** Menjalankan fn pada waktu sekarang; setelah selesai waktu maju ke akhir cabang terpanjang. */
  par(...branches: ((s: Scene) => void)[]): this {
    const t0 = this.t;
    let end = t0;
    for (const b of branches) {
      this.t = t0;
      b(this);
      end = Math.max(end, this.t);
    }
    this.t = end;
    return this;
  }

  // ---- jendela
  open(win: string, d = 0.45): this {
    return this.ev('open', {win}, d);
  }
  close(win: string, d = 0.3): this {
    return this.ev('close', {win}, d);
  }
  focus(win: string): this {
    return this.ev('focus', {win});
  }
  tab(win: string, app: string): this {
    return this.ev('tab', {win, app});
  }

  // ---- kursor
  /** Menaruh kursor langsung di target (tanpa gerak). */
  curSet(target: string): this {
    return this.ev('cur', {target, jump: true});
  }
  /** Menggerakkan kursor ke target selama d detik (memajukan waktu). */
  cur(target: string, d = 0.7): this {
    return this.do('cur', {target}, d);
  }
  click(wait = 0.14): this {
    this.ev('click');
    this.t += wait;
    return this;
  }
  clickOn(target: string, move = 0.7): this {
    return this.cur(target, move).click();
  }

  // ---- kamera
  /** Fokus kamera ke target ('wide' = tampilan awal). opts: fit, pad, zmax, zmin, whoosh. */
  cam(target: string, d = 0.9, opts: Record<string, any> = {}): this {
    return this.ev('cam', {target, ...opts}, d);
  }

  // ---- overlay layar
  step(n: number, total: number, title: string, d = 3): this {
    return this.ev('step', {n, total, title}, d);
  }
  cap(text: string, d = 2.5, opts: Record<string, any> = {}): this {
    return this.ev('cap', {text, ...opts}, d);
  }
  hud(text: string, d = 1.2): this {
    return this.ev('hud', {text}, d);
  }
  sfx(name: string, vol = 1): this {
    return this.ev('sfx', {name, vol});
  }

  build(meta: {id: string; name: string; clock: string; locale?: 'id' | 'en'; apps: AppDef[]; windows: WindowDef[]; tail?: number; music?: Episode['music']; voice?: Episode['voice']; hideDock?: boolean; formats?: Episode['formats']; layoutCheck?: boolean; frameCheck?: boolean}): Episode {
    // chip langkah tidak boleh tumpang tindih dengan chip berikutnya
    const steps = this.evs.filter((e) => e.k === 'step').sort((a, b) => a.t - b.t);
    steps.forEach((e, i) => {
      const next = steps[i + 1];
      if (next) e.d = Math.max(12, Math.min(e.d, next.t - e.t - 4));
    });
    const end = Math.max(this.t, ...this.evs.map((e) => (e.t + e.d) / 30));
    return {
      id: meta.id,
      name: meta.name,
      clock: meta.clock,
      locale: meta.locale ?? 'id',
      apps: meta.apps,
      windows: meta.windows,
      events: [...this.evs].sort((a, b) => a.t - b.t),
      duration: sec(end + (meta.tail ?? 1.2)),
      music: meta.music,
      voice: meta.voice,
      hideDock: meta.hideDock,
      formats: meta.formats,
      layoutCheck: meta.layoutCheck,
      frameCheck: meta.frameCheck,
    };
  }
}
