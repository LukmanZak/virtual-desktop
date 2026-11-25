// Mencetak jumlah frame sebuah episode (dipakai scripts/render.mjs --chunks tanpa membundel Remotion).
// Usage: npx tsx scripts/duration.ts <Slug>
import {EPISODES} from '../src/episodes';

const slug = process.argv[2];
const e = EPISODES.find((x) => x.slug === slug);
if (!e) {
  console.error(`episode ${slug} tidak ada: ${EPISODES.map((x) => x.slug).join(', ')}`);
  process.exit(1);
}
console.log(e.ep.duration);
