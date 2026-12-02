// Gambar diam dari composition untuk dicek mata.
// Usage: node scripts/stills.mjs <CompositionId> <detik,detik,...> [--scale 0.5]
//   contoh: node scripts/stills.mjs Rapor-9x16 4,12.5,30
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

// peramban bawaan (sesi cloud tanpa unduhan)
const CHROME = process.env.REMOTION_BROWSER || ['/opt/pw-browsers/chromium/chrome-linux/chrome', '/opt/pw-browsers/chromium'].find((p) => process.platform !== 'win32' && fs.existsSync(p) && fs.statSync(p).isFile());
const browser = CHROME ? {browserExecutable: CHROME, chromeMode: 'chrome-for-testing'} : {};

const root = path.resolve(import.meta.dirname, '..');
const [id, secs, ...rest] = process.argv.slice(2);
if (!id || !secs) {
  console.error('usage: node scripts/stills.mjs <CompositionId> <detik,detik,...> [--scale 0.5]');
  process.exit(1);
}
const scale = rest.includes('--scale') ? Number(rest[rest.indexOf('--scale') + 1]) : 1;
const outDir = path.join(root, 'out/stills');
fs.mkdirSync(outDir, {recursive: true});

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), onProgress: () => {}});
const composition = await selectComposition({serveUrl, id, chromiumOptions: {gl: 'angle'}, ...browser});
for (const s of secs.split(',').map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps));
  const output = path.join(outDir, `${id}-t${String(s).padStart(6, '0')}.jpg`);
  await renderStill({composition, serveUrl, frame, output, imageFormat: 'jpeg', jpegQuality: 86, scale, chromiumOptions: {gl: 'angle'}, ...browser});
  console.log('OK', path.relative(root, output), `(frame ${frame})`);
}
console.log('total', composition.durationInFrames, 'frame =', (composition.durationInFrames / composition.fps).toFixed(1), 'dtk');
