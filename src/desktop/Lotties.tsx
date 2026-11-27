// Animasi Lottie (LottieFiles, lihat ASSETS.md) sebagai aksen SESEKALI: menunjuk data, menandai data salah, merayakan hasil.
// Kejadian: s.ev('lottie', {name, target?, side?, x?, y?, size?, w?, h?, loop?, rate?, rot?, flip?, color?}, d)
//   target = sasaran dunia (mis. 'sheets:D3'); animasi menempel di sisi `side` sasaran itu dan ikut bergerak bersama kamera.
//   tanpa target: x, y = pusat di layar. Frame Lottie mengikuti nomor frame video (lewat Sequence), jadi deterministik.
//   w/h = kotak tidak persegi (bawaan size×size); color = ganti semua warna isi/garis Lottie (lihat recolor).
import {Lottie, type LottieAnimationData} from '@remotion/lottie';
import {Sequence} from 'remotion';
import {useRt} from '../core/context';
import {lottieCenter} from '../core/layout';
import {clamp, prog} from '../core/ease';
import type {Ev} from '../core/types';
import berhasil from '../../public/lottie/berhasil.json';
import cari from '../../public/lottie/cari.json';
import ikonCari from '../../public/lottie/ikon-cari.json';
import ikonPerisai from '../../public/lottie/ikon-perisai.json';
import ikonTabel from '../../public/lottie/ikon-tabel.json';
import jam from '../../public/lottie/jam.json';
import lingkar from '../../public/lottie/lingkar.json';
import lonceng from '../../public/lottie/lonceng.json';
import panah from '../../public/lottie/panah.json';
import panahLengkung from '../../public/lottie/panah-lengkung.json';
import panahLoop from '../../public/lottie/panah-loop.json';
import peringatan from '../../public/lottie/peringatan.json';
import ilusBersih from '../../public/lottie/ilus-bersih.json';
import ilusBingung from '../../public/lottie/ilus-bingung.json';
import ilusBos from '../../public/lottie/ilus-bos.json';
import ilusGudang from '../../public/lottie/ilus-gudang.json';
import ilusKetik from '../../public/lottie/ilus-ketik.json';
import ilusTim from '../../public/lottie/ilus-tim.json';

const asLottie = (x: unknown) => x as LottieAnimationData;
export const LOTTIE: Record<string, LottieAnimationData> = {
  berhasil: asLottie(berhasil),
  cari: asLottie(cari),
  panah: asLottie(panah),
  peringatan: asLottie(peringatan),
  'panah-lengkung': asLottie(panahLengkung),
  'panah-loop': asLottie(panahLoop),
  lingkar: asLottie(lingkar),
  jam: asLottie(jam),
  lonceng: asLottie(lonceng),
  'ikon-tabel': asLottie(ikonTabel),
  'ikon-perisai': asLottie(ikonPerisai),
  'ikon-cari': asLottie(ikonCari),
  // ilustrasi adegan cerita (kejadian `illus`, src/desktop/Illus.tsx)
  'ilus-bersih': asLottie(ilusBersih),
  'ilus-bingung': asLottie(ilusBingung),
  'ilus-bos': asLottie(ilusBos),
  'ilus-gudang': asLottie(ilusGudang),
  'ilus-ketik': asLottie(ilusKetik),
  'ilus-tim': asLottie(ilusTim),
};

const hexRgb = (hex: string): number[] => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
/** warna yang hampir putih dibiarkan (isi putih ikon), sisanya diganti */
const isWhite = (k: number[]) => k.length >= 3 && k[0] > 0.95 && k[1] > 0.95 && k[2] > 0.95;
const paint = (o: unknown, rgb: number[]): unknown => {
  if (Array.isArray(o)) return o.map((x) => paint(x, rgb));
  if (!o || typeof o !== 'object') return o;
  const src = o as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(src)) out[k] = paint(v, rgb);
  if ((src.ty === 'fl' || src.ty === 'st') && src.c && typeof src.c === 'object') {
    const c = src.c as {a?: number; k?: unknown};
    if (c.a === 0 && Array.isArray(c.k) && !isWhite(c.k as number[])) out.c = {...c, k: [...rgb, ...(c.k as number[]).slice(3)]};
  }
  return out;
};
const recolorCache = new Map<string, LottieAnimationData>();
/** Lottie `name` dengan semua warna isi/garis (kecuali putih) diganti `hex`; hasil disimpan (deterministik). */
export const lottieData = (name: string, hex?: string): LottieAnimationData => {
  if (!hex) return LOTTIE[name];
  const key = `${name}|${hex}`;
  if (!recolorCache.has(key)) recolorCache.set(key, paint(LOTTIE[name], hexRgb(hex)) as LottieAnimationData);
  return recolorCache.get(key)!;
};

/** Satu animasi Lottie yang diputar mulai frame `from` (frame Lottie = frame video - from). */
export const LottieAt = ({name, from, dur, w, h, loop = false, rate = 1, color}: {name: string; from: number; dur: number; w: number; h: number; loop?: boolean; rate?: number; color?: string}) => (
  <Sequence from={from} durationInFrames={dur} layout="none">
    <Lottie animationData={lottieData(name, color)} loop={loop} playbackRate={rate} style={{width: w, height: h}} />
  </Sequence>
);

export const Lotties = () => {
  const {rt, f} = useRt();
  const act = rt.evs.filter((e: Ev) => e.k === 'lottie' && f >= e.t && f < e.t + e.d);
  return (
    <>
      {act.map((e, i) => {
        const size: number = e.size ?? 160;
        const w: number = e.w ?? size;
        const h: number = e.h ?? size;
        const {x, y} = lottieCenter(e, rt, f);
        const a = clamp(Math.min(prog(f, e.t, 5), 1 - prog(f, e.t + e.d - 7, 7)));
        const tf = [e.rot ? `rotate(${e.rot}deg)` : '', e.flip ? 'scaleX(-1)' : ''].join(' ').trim();
        return (
          <div key={i} style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: a, transform: tf || undefined, filter: 'drop-shadow(0 6px 14px rgba(47,42,69,0.25))'}}>
            <LottieAt name={e.name} from={e.t} dur={e.d} w={w} h={h} loop={e.loop} rate={e.rate} color={e.color} />
          </div>
        );
      })}
    </>
  );
};
