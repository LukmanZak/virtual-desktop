import test from 'node:test';
import assert from 'node:assert/strict';
import {compile} from '../src/core/compile';
import {FORMATS, WORLD} from '../src/core/format';
import {EPISODES} from '../src/episodes';
import type {FormatId} from '../src/core/types';
import {deskIconRect, notifRect} from '../src/desktop/layout';

for (const {slug, ep} of EPISODES) {
  for (const fid of (ep.formats ?? ['16x9', '9x16']) as FormatId[]) {
  test(`episode ${slug} ${fid}: semua target kursor dan kamera terselesaikan`, () => {
    const rt = compile(ep, fid); // melempar bila ada target yang tak dikenal
    assert.ok(rt.clicks.length >= (slug === 'Rapor' ? 18 : 6));
    assert.ok(ep.duration > 10 * 30);
  });

  test(`episode ${slug} ${fid}: kamera selalu menutup kanvas dan berada dalam dunia`, () => {
    const rt = compile(ep, fid);
    const fmt = FORMATS[fid];
    for (let f = 0; f < ep.duration; f += 7) {
      const c = rt.camAt(f);
      assert.ok(c.z >= fmt.minZoom - 1e-6 && c.z <= fmt.maxZoom + 1e-6, `zoom ${c.z} di frame ${f}`);
      const vw = fmt.w / c.z;
      const vh = fmt.h / c.z;
      assert.ok(c.cx - vw / 2 >= -1e-6 && c.cx + vw / 2 <= WORLD.w + 1e-6, `x keluar dunia di frame ${f}`);
      assert.ok(c.cy - vh / 2 >= -1e-6 && c.cy + vh / 2 <= WORLD.h + 1e-6, `y keluar dunia di frame ${f}`);
    }
  });

  test(`episode ${slug} ${fid}: tiap klik terjadi di dalam jendela Chrome dan di dalam pandangan kamera`, () => {
    const rt = compile(ep, fid);
    const fmt = FORMATS[fid];
    for (const k of rt.clicks) {
      // klik di kartu notifikasi desktop yang sedang tampil juga sah (episode Teks: chat bos diklik untuk membuka sheet)
      const onNotif = rt.evs.some((e) => e.k === 'notif' && k.t >= e.t && k.t < e.t + e.d && (() => {
        const r = notifRect(e.slot ?? 0);
        return k.x >= r.x && k.x <= r.x + r.w && k.y >= r.y && k.y <= r.y + r.h;
      })());
      // klik di ikon berkas desktop yang sedang tampil juga sah (episode AI0-0: laporan/kontrak dipilih di desktop)
      const onDesk = rt.evs.some((e) => e.k === 'desk' && k.t >= e.t && k.t < e.t + e.d && (e.icons as unknown[]).some((_, i) => {
        const r = deskIconRect(i);
        return k.x >= r.x && k.x <= r.x + r.w && k.y >= r.y && k.y <= r.y + r.h;
      }));
      assert.ok(onNotif || onDesk || ep.windows.some((w) => k.x >= w.rect.x && k.x <= w.rect.x + w.rect.w && k.y >= w.rect.y && k.y <= w.rect.y + w.rect.h) || ep.apps.length === 0, `klik di luar jendela: ${k.x},${k.y} @${k.t}`);
      const c = rt.camAt(k.t + 1);
      const vw = fmt.w / c.z;
      const vh = fmt.h / c.z;
      const inX = k.x >= c.cx - vw / 2 - 2 && k.x <= c.cx + vw / 2 + 2;
      const inY = k.y >= c.cy - vh / 2 - 2 && k.y <= c.cy + vh / 2 + 2;
      assert.ok(inX && inY, `klik @frame ${k.t} (${Math.round(k.x)},${Math.round(k.y)}) di luar pandangan kamera (cx ${Math.round(c.cx)}, cy ${Math.round(c.cy)}, z ${c.z.toFixed(2)})`);
    }
  });
}
}

test('kursor selalu terhingga dan tampil setelah perintah kursor pertama', () => {
  for (const {ep} of EPISODES) {
    const rt = compile(ep, '16x9');
    for (let f = 0; f < ep.duration; f += 5) {
      const c = rt.cursorAt(f);
      assert.ok(Number.isFinite(c.x) && Number.isFinite(c.y), `kursor NaN di frame ${f}`);
    }
    assert.equal(rt.cursorAt(ep.duration - 1).visible, true);
  }
});
