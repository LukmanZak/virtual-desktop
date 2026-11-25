// Membuat musik latar yang bisa diulang mulus untuk video panjang (<Audio loop> di VirtualDesktop.tsx, ep.music.loop = true).
// Teknik: panjang loop N = L - X. Di X detik pertama, kepala dicampur (crossfade ekuipower) dengan ekor setelah N, jadi saat
// berkas diulang, sampel terakhir (N-1) langsung disambung sampel N dari musik asli: tanpa lonjakan. ffmpeg bawaan Remotion
// tidak punya afade/acrossfade, jadi dikerjakan langsung di PCM.
// Usage: node scripts/music-loop.mjs <masuk.wav> <keluar.wav> [--xfade 3]      (WAV PCM 16-bit stereo/mono, sample rate apa saja)
import fs from 'node:fs';

const [IN, OUT] = process.argv.slice(2);
const X = process.argv.includes('--xfade') ? +process.argv[process.argv.indexOf('--xfade') + 1] : 3;
if (!IN || !OUT) {
  console.error('usage: node scripts/music-loop.mjs <masuk.wav> <keluar.wav> [--xfade 3]');
  process.exit(1);
}
const buf = fs.readFileSync(IN);
if (buf.toString('ascii', 0, 4) !== 'RIFF') throw new Error('bukan WAV');
// cari chunk fmt dan data
let off = 12;
let ch = 2, sr = 48000, dataOff = 0, dataLen = 0;
while (off + 8 <= buf.length) {
  const id = buf.toString('ascii', off, off + 4);
  const len = buf.readUInt32LE(off + 4);
  if (id === 'fmt ') {
    ch = buf.readUInt16LE(off + 10);
    sr = buf.readUInt32LE(off + 12);
    if (buf.readUInt16LE(off + 22) !== 16) throw new Error('hanya PCM 16-bit');
  }
  if (id === 'data') { dataOff = off + 8; dataLen = Math.min(len, buf.length - dataOff); break; }
  off += 8 + len + (len % 2);
}
const frames = Math.floor(dataLen / 2 / ch);
const xf = Math.round(X * sr);
const N = frames - xf;
if (N < xf * 3) throw new Error('berkas terlalu pendek untuk crossfade ini');
const pcm = new Int16Array(buf.buffer.slice(buf.byteOffset + dataOff, buf.byteOffset + dataOff + frames * ch * 2));
const out = new Int16Array(N * ch);
for (let i = 0; i < N; i++) {
  for (let c = 0; c < ch; c++) {
    let v = pcm[i * ch + c];
    if (i < xf) {
      const a = Math.sin((i / xf) * Math.PI / 2); // kepala naik
      const b = Math.cos((i / xf) * Math.PI / 2); // ekor turun
      v = v * a + pcm[(N + i) * ch + c] * b;
    }
    out[i * ch + c] = Math.max(-32768, Math.min(32767, Math.round(v)));
  }
}
const hdr = Buffer.alloc(44);
hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + out.byteLength, 4); hdr.write('WAVEfmt ', 8);
hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(ch, 22); hdr.writeUInt32LE(sr, 24);
hdr.writeUInt32LE(sr * ch * 2, 28); hdr.writeUInt16LE(ch * 2, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(out.byteLength, 40);
fs.writeFileSync(OUT, Buffer.concat([hdr, Buffer.from(out.buffer)]));
console.log(`loop ${(N / sr).toFixed(2)} dtk (asal ${(frames / sr).toFixed(2)} dtk, crossfade ${X} dtk) -> ${OUT}`);
