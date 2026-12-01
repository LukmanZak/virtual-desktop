// Menjalankan prompt chat ke Gemini API dan menyimpan hasil mentahnya sebagai bukti run sungguhan
// (aturan path-belajar-ai: isi jendela AI di video harus dari run nyata).
// usage: node scripts/ai-run.mjs <keluaran.json> <prompt.txt> [--model gemini-3.5-flash]
// Percakapan beberapa giliran: pisahkan giliran di prompt.txt dengan baris "=== giliran ===".
// Tiap giliran dikirim ke percakapan yang sama (riwayat ikut), dijalankan satu kali.
// Kunci API dibaca dari .env.local (folder ini atau induknya, maksimal 5 tingkat); nilainya tidak pernah dicetak.
import fs from 'node:fs';
import path from 'node:path';
import {GoogleGenAI} from '@google/genai';

const ROOT = path.resolve(import.meta.dirname, '..');
const arg = (flag, def) => (process.argv.includes(flag) ? process.argv[process.argv.indexOf(flag) + 1] : def);
const [OUT, PROMPT_FILE] = process.argv.slice(2);
if (!OUT || !PROMPT_FILE) {
  console.error('usage: node scripts/ai-run.mjs <keluaran.json> <prompt.txt> [--model gemini-3.5-flash]');
  process.exit(1);
}
const MODEL = arg('--model', 'gemini-3.5-flash');

for (let up = 0; up <= 5; up++) {
  const p = path.resolve(ROOT, ...Array(up).fill('..'), '.env.local');
  if (fs.existsSync(p)) { try { process.loadEnvFile(p); break; } catch {} }
}
if (!process.env.GEMINI_API_KEY) { console.error('GEMINI_API_KEY tidak ditemukan di .env.local'); process.exit(1); }

const turns = fs.readFileSync(PROMPT_FILE, 'utf8').replace(/\r\n/g, '\n')
  .split(/^=== giliran ===$/m).map((t) => t.trim()).filter(Boolean);
// --lanjut: lanjutkan percakapan yang sudah tersimpan di <keluaran.json> (giliran lama jadi riwayat, giliran baru ditambahkan)
const LANJUT = process.argv.includes('--lanjut');
const prev = LANJUT ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null;
const convo = prev ? (prev.turns ?? [{date: prev.date, prompt: prev.prompt, text: prev.text}]) : [];
if (prev && prev.model !== MODEL) { console.error(`model berbeda: ${prev.model} vs ${MODEL}`); process.exit(1); }
const history = convo.flatMap((t) => [{role: 'user', parts: [{text: t.prompt}]}, {role: 'model', parts: [{text: t.text}]}]);
const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});
const chat = ai.chats.create({model: MODEL, history});
for (const prompt of turns) {
  const date = new Date().toISOString();
  const res = await chat.sendMessage({message: prompt});
  convo.push({date, prompt, text: res.text});
  console.log(`\n== [${convo.length}] ${MODEL} @ ${date}\n>> ${prompt}\n\n${res.text}`);
}
// satu giliran: bentuk lama {model, date, prompt, text} supaya tes episode lama tetap jalan
const out = convo.length === 1 ? {model: MODEL, ...convo[0]} : {model: MODEL, turns: convo};
fs.mkdirSync(path.dirname(OUT), {recursive: true});
fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
