// Menulis berkas pendamping episode Rapor dari satu sumber data (src/episodes/rapor):
//   Code.gs (skrip Apps Script persis seperti di video), nilai.csv (data untuk diimpor ke Sheets), template-rapor.txt (isi template Docs).
// Usage: npx tsx scripts/export-rapor.ts
import fs from 'node:fs';
import path from 'node:path';
import {CODE} from '../src/episodes/rapor/code';
import {HEADER, SISWA} from '../src/episodes/rapor/data';

const dir = path.resolve(import.meta.dirname, '../src/episodes/rapor/apps-script');
fs.mkdirSync(dir, {recursive: true});

fs.writeFileSync(path.join(dir, 'Code.gs'), CODE);

// CSV hanya berisi kolom data (A-G); kolom H-J (Rata-rata, Peringkat, Predikat) diisi lewat rumus di video.
const csv = [HEADER.join(',')].concat(SISWA.map((s) => [s.nis, s.nama, ...s.nilai, '', '', ''].join(','))).join('\n') + '\n';
fs.writeFileSync(path.join(dir, 'nilai.csv'), csv);

const template = `RAPOR HASIL BELAJAR
SMP Nusantara Mandiri · Tahun Ajaran 2025/2026

Nama      : {{Nama}}
NIS       : {{NIS}}
Kelas     : 8A
Semester  : 1 (Ganjil)

Mata Pelajaran            Nilai
Matematika                {{MTK}}
Ilmu Pengetahuan Alam     {{IPA}}
Bahasa Indonesia          {{BIND}}
Bahasa Inggris            {{BING}}
Ilmu Pengetahuan Sosial   {{IPS}}

Rata-rata                 {{Rata-rata}}
Peringkat di kelas        {{Peringkat}}
Predikat                  {{Predikat}}

Catatan wali kelas: Pertahankan prestasi dan terus semangat belajar.
`;
fs.writeFileSync(path.join(dir, 'template-rapor.txt'), template);
console.log('->', path.relative(process.cwd(), dir), ': Code.gs, nilai.csv, template-rapor.txt');
