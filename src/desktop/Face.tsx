// Wajah pembawa acara dalam lingkaran (mulai episode Pivot, L1-4: rekaman user sendiri, bukan TTS).
// Kejadian: s.ev('face', {clips: [{src, at, d}], x, y, size, tint?}, d)
//   clips = klip wajah per adegan (public/video/<ep>/face-<adegan>.mp4, dibuat scripts/face-track.py dengan potongan
//           yang SAMA dengan audio vo/<adegan>.wav), at = frame mulai klip (= frame mulai suara adegan), d = panjang frame.
//   x, y = pusat lingkaran di layar; size = diameter (px layar; sumber 478p, jadi tajam sampai ±600).
// Frame video dikunci ke nomor frame (Freeze), jadi deterministik dan sinkron dengan suara; di luar klip (masuk/keluar)
// frame pertama/terakhir klip terdekat ditahan.
import {Freeze, OffthreadVideo, staticFile} from 'remotion';
import {backOut, clamp, prog} from '../core/ease';
import type {Ev} from '../core/types';

export interface FaceClip {
  src: string;
  at: number;
  d: number;
}

/** klip dan frame lokal yang tampil pada frame f */
export const faceFrame = (clips: FaceClip[], f: number): {clip: FaceClip; lf: number} => {
  let clip = clips[0];
  for (const c of clips) if (c.at <= f) clip = c;
  return {clip, lf: Math.max(0, Math.min(clip.d - 1, f - clip.at))};
};

const RING: Record<string, string> = {lavender: '#b9aef2', mint: '#8fd3b6', peach: '#f6b49a', butter: '#f6d36b', sky: '#9cc7f0'};

export const Face = ({e, f}: {e: Ev; f: number}) => {
  const size: number = e.size ?? 560;
  const inP = backOut(clamp(prog(f, e.t, 14)));
  const outP = prog(f, e.t + e.d - 9, 9);
  const s = clamp(inP, 0, 1.06) * (1 - outP);
  if (s <= 0.001) return null;
  const {clip, lf} = faceFrame(e.clips as FaceClip[], f);
  const ring = RING[e.tint ?? 'lavender'] ?? e.tint;
  const bob = Math.sin((f - e.t) / 20) * 3;
  return (
    <div style={{position: 'absolute', left: e.x - size / 2, top: e.y - size / 2 + bob, width: size, height: size, transform: `scale(${s})`, opacity: clamp(s * 2)}}>
      {/* cincin pastel + bayangan lembut */}
      <div style={{position: 'absolute', inset: -size * 0.03, borderRadius: '50%', background: `conic-gradient(from ${(f * 1.2) % 360}deg, ${ring}, #ffd3bf, #c8efdc, #ffe9a8, ${ring})`, boxShadow: '0 22px 56px rgba(47,42,69,0.30)'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: '#e9e6e1', border: `${Math.max(4, size * 0.012)}px solid #fff`, boxSizing: 'border-box'}}>
        <Freeze frame={lf}>
          <OffthreadVideo src={staticFile(clip.src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </Freeze>
      </div>
    </div>
  );
};
