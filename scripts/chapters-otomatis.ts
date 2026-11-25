// Menulis daftar bab berstempel waktu untuk deskripsi YouTube: out/otomatis-chapters.txt
// (bab pertama harus 0:00; tiap bab >= 10 dtk). Waktu diambil dari jadwal adegan (S) yang mengikuti panjang suara nyata.
// Usage: npx tsx scripts/chapters-otomatis.ts
import fs from 'node:fs';
import path from 'node:path';
import {CHAPTERS, S, otomatis} from '../src/episodes/otomatis/script';

const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec) % 60).padStart(2, '0')}`;
const lines = CHAPTERS.map((c, i) => `${i === 0 ? '0:00' : mmss(S[c.key])} ${c.title}`);
for (let i = 1; i < CHAPTERS.length; i++) {
  const len = S[CHAPTERS[i].key] - (i === 1 ? 0 : S[CHAPTERS[i - 1].key]);
  if (len < 10) throw new Error(`bab "${CHAPTERS[i - 1].title}" kurang dari 10 detik`);
}
const out = path.resolve(import.meta.dirname, '../out/otomatis-chapters.txt');
fs.writeFileSync(out, lines.join('\n') + '\n', 'utf8');
console.log(lines.join('\n'));
console.log(`\ndurasi video ${mmss(otomatis.duration / 30)} -> ${path.relative(process.cwd(), out)}`);
