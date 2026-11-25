// Data fiktif akun "Kopi Senja" untuk episode dashboard. Total jangkauan dan tingkat interaksi per minggu ditetapkan
// agar minggu 12 vs 11 memperlihatkan: jangkauan naik, interaksi naik tipis, tingkat interaksi turun (contoh ▲▲▼).
import {rng} from '../../core/ease';

export const MINGGU = [5, 6, 7, 8, 9, 10, 11, 12] as const;
export const FORMAT = ['Reels', 'Carousel', 'Foto', 'Story'] as const;

/** Total jangkauan per minggu (minggu 12 / 11 = 1,12). */
const REACH: Record<number, number> = {5: 31200, 6: 33800, 7: 36100, 8: 34900, 9: 38700, 10: 41200, 11: 43000, 12: 48200};
/** Tingkat interaksi = interaksi / jangkauan per minggu. */
const RATE: Record<number, number> = {5: 0.082, 6: 0.084, 7: 0.083, 8: 0.081, 9: 0.086, 10: 0.087, 11: 0.0865, 12: 0.0815};
const COUNT: Record<number, number> = {5: 7, 6: 8, 7: 7, 8: 8, 9: 7, 10: 8, 11: 7, 12: 8};

const TITLES = [
  'Cara seduh V60 di rumah',
  '5 kesalahan seduh kopi',
  'Kopi susu gula aren 3 bahan',
  'Di balik layar roastery',
  'Tur kebun kopi Toraja',
  'Es kopi untuk cuaca panas',
  'Kopi vs teh: mana lebih sehat?',
  'Tips simpan biji kopi',
  'Menu baru minggu ini',
  'Latte art untuk pemula',
  'Cerita petani kopi Gayo',
  'Kopi hitam tanpa pahit?',
  'Rekomendasi kopi pagi',
  'Grinder manual vs listrik',
  'Review mesin espresso rumahan',
  'Tanya barista: jawab live',
  'Cold brew 12 jam',
  'Playlist kerja ditemani kopi',
  'Promo akhir pekan',
  'Mengenal single origin',
  'Seduh Aeropress 2 menit',
  'Kopi tubruk anti ampas',
  'Flat lay kopi pagi',
  'Kenalan sama tim baru',
  'Kopi dan buku favorit',
  'Kopi aman untuk lambung?',
  'Resep affogato 2 bahan',
  'Pilih biji sesuai selera',
  'Rahasia crema espresso',
  'Hari kopi: cerita tim',
];

const FORMAT_WEIGHT: Record<string, number> = {Reels: 2.0, Carousel: 1.5, Foto: 1.0, Story: 0.8};
const FORMAT_RATE: Record<string, number> = {Reels: 1.1, Carousel: 1.2, Foto: 0.9, Story: 0.6};
const PATTERN = ['Reels', 'Carousel', 'Reels', 'Foto', 'Story', 'Reels', 'Carousel', 'Foto'];
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export interface Post {
  tanggal: string;
  minggu: number;
  format: string;
  judul: string;
  jangkauan: number;
  interaksi: number;
}

const tanggal = (week: number, day: number) => {
  const d = new Date(Date.UTC(2025, 1, 3) + ((week - 5) * 7 + day) * 86400000);
  return `${d.getUTCDate()} ${BULAN[d.getUTCMonth()]}`;
};

/** Menyebar total ke n bagian bilangan bulat (jumlah tepat sama dengan total). */
const spread = (total: number, shares: number[]): number[] => {
  const sum = shares.reduce((a, b) => a + b, 0);
  const out = shares.map((s) => Math.round((s / sum) * total));
  const big = out.indexOf(Math.max(...out));
  out[big] += total - out.reduce((a, b) => a + b, 0);
  return out;
};

const build = (): Post[] => {
  const r = rng(20251125);
  const posts: Post[] = [];
  let ti = 0;
  for (const w of MINGGU) {
    const n = COUNT[w];
    const formats = PATTERN.slice(0, n);
    const days = [0, 1, 2, 3, 4, 5, 6, 6].slice(0, n);
    const reachShares = formats.map((f, i) => FORMAT_WEIGHT[f] * (0.7 + r() * 0.6) * (w === 12 && i === 0 ? 1.9 : 1));
    const reach = spread(REACH[w], reachShares);
    const intShares = reach.map((x, i) => x * FORMAT_RATE[formats[i]] * (0.85 + r() * 0.3));
    const inter = spread(Math.round(REACH[w] * RATE[w]), intShares);
    formats.forEach((f, i) => {
      posts.push({tanggal: tanggal(w, days[i]), minggu: w, format: f, judul: TITLES[(ti++ * 7 + w) % TITLES.length], jangkauan: reach[i], interaksi: inter[i]});
    });
  }
  // judul pertama minggu 12 dipaksa menjadi bintang minggu itu
  const first12 = posts.findIndex((p) => p.minggu === 12);
  posts[first12].judul = TITLES[0];
  // tidak ada judul kembar dalam satu minggu (geser ke judul berikutnya yang belum dipakai minggu itu)
  for (const w of MINGGU) {
    const used = new Set<string>();
    posts.forEach((p, idx) => {
      if (p.minggu !== w) return;
      let k = TITLES.indexOf(p.judul);
      while (used.has(TITLES[k]) || (w === 12 && idx !== first12 && TITLES[k] === TITLES[0])) k = (k + 1) % TITLES.length;
      p.judul = TITLES[k];
      used.add(p.judul);
    });
  }
  return posts;
};

export const POSTS: Post[] = build();
export const HEADER = ['Tanggal', 'Minggu', 'Format', 'Judul', 'Jangkauan', 'Interaksi'] as const;

/** Sel tab Data: baris 1 = judul kolom, baris 2.. = satu postingan per baris. */
export const dataCells = (): Record<string, string> => {
  const c: Record<string, string> = {};
  HEADER.forEach((h, i) => (c[`${String.fromCharCode(65 + i)}1`] = h));
  POSTS.forEach((p, i) => {
    const r = i + 2;
    c[`A${r}`] = p.tanggal;
    c[`B${r}`] = String(p.minggu);
    c[`C${r}`] = p.format;
    c[`D${r}`] = p.judul;
    c[`E${r}`] = String(p.jangkauan);
    c[`F${r}`] = String(p.interaksi);
  });
  return c;
};
