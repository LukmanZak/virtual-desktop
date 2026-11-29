// Sisipan meme (mulai episode Query, L1-5): layar POLOS: latar hitam, klip landscape di tengah, tanpa tulisan, tanpa
// transisi atau SFX (potongan langsung masuk dan keluar, permintaan user). Klip 854×428 (scripts/meme.mjs memangkas
// pita watermark di bawah) diperbesar selebar layar portrait (1080×541) tanpa diregangkan, jadi video tetap format
// Reels. Sumber klip dicantumkan di caption (ASSETS.md).
// Kejadian: s.ev('meme', {src, vol?}, d)  src = berkas di public/ (dipotong + disamakan kerasnya oleh scripts/meme.mjs).
// Suara klip ikut terdengar (narasi berhenti selama meme, diatur naskah episode).
// Frame video mengikuti nomor frame lewat Sequence, jadi deterministik.
import {OffthreadVideo, Sequence, staticFile} from 'remotion';
import {MEME_BOX, MEME_BOX_L} from '../core/layout';
import {useRt} from '../core/context';
import type {Ev} from '../core/types';

export const Meme = ({e}: {e: Ev; f: number}) => {
  const {rt} = useRt();
  // landscape (Long YouTube, episode Laporan): klip 854×428 diperbesar 1440 lebar, tetap di tengah dengan latar hitam
  const b = rt.fmt.portrait ? MEME_BOX : MEME_BOX_L;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#000', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, overflow: 'hidden'}}>
        <Sequence from={e.t} durationInFrames={e.d} layout="none">
          <OffthreadVideo src={staticFile(e.src)} volume={e.vol ?? 1} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
        </Sequence>
      </div>
    </div>
  );
};
