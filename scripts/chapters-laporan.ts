// Menulis daftar bab berstempel waktu untuk deskripsi YouTube Long 2: out/laporan-chapters.txt
// (bab pertama 0:00; tiap bab >= 10 dtk). Waktu bab = awal kartu bab (chapterStart), mengikuti panjang suara nyata.
// Usage: npx tsx scripts/chapters-laporan.ts
import fs from 'node:fs';
import path from 'node:path';
import {CHAPTERS, chapterStart, laporan} from '../src/episodes/laporan/script';

const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec) % 60).padStart(2, '0')}`;
const at = CHAPTERS.map((c, i) => (i === 0 ? 0 : chapterStart(c.key)));
const lines = CHAPTERS.map((c, i) => `${mmss(at[i])} ${c.title}`);
for (let i = 1; i < CHAPTERS.length; i++) if (at[i] - at[i - 1] < 10) throw new Error(`bab "${CHAPTERS[i - 1].title}" kurang dari 10 detik`);
const out = path.resolve(import.meta.dirname, '../out/laporan-chapters.txt');
fs.writeFileSync(out, lines.join('\n') + '\n', 'utf8');
console.log(lines.join('\n'));
console.log(`\ndurasi video ${mmss(laporan.duration / 30)} -> ${path.relative(process.cwd(), out)}`);
