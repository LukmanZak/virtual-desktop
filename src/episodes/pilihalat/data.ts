// Data tampilan episode AI0-0, ditulis satu kali. Isi hasil AI berasal dari run sungguhan di naskah/ai-run/ai0-0/:
//  - chat.json: prompt + keluaran mentah Gemini API (gemini-3.5-flash), ditampilkan apa adanya di jendela chat
//  - kode/menu.html: berkas yang ditulis Claude Code; 12 baris pertamanya tampil di terminal
// test/pilihalat.test.ts memeriksa bahwa CODE_LINES = awal menu.html dan CHAT_LINES = keluaran chat.json.
import chatRun from '../../../naskah/ai-run/ai0-0/chat.json';

export const CHAT_PROMPT: string = chatRun.prompt;
/** baris jawaban (markdown asli; baris kosong dibuang) */
export const CHAT_LINES: string[] = chatRun.text.split('\n').filter((l: string) => l.trim() !== '');

export const CODE_PROMPT = 'bikin halaman web daftar menu kopi, satu berkas HTML';
export const CODE_FILE = 'menu.html';
export const CODE_TOTAL = 30;
/** 12 baris pertama naskah/ai-run/ai0-0/kode/menu.html (≤ 46 karakter per baris) */
export const CODE_LINES = [
  '<!doctype html>',
  '<html lang="id">',
  '<head>',
  '  <meta charset="utf-8">',
  '  <title>Menu Kopi Senja</title>',
  '  <style>',
  '    body { font-family: sans-serif; }',
  '    .menu { max-width: 420px; margin: auto; }',
  '    .item { display: flex; }',
  '    .harga { margin-left: auto; }',
  '  </style>',
  '</head>',
];

/** tiga situs toko fiktif untuk "ngumpulin bahan dari banyak situs" (data fiktif, bukan hasil AI) */
export const SITES = [
  {id: 'situs1', url: 'kedaisenja.example', name: 'Kedai Senja', tint: '#ffe9a8', accent: '#c98a1b', items: [{n: 'Kopi susu aren', p: 'Rp18.000'}, {n: 'Americano', p: 'Rp15.000'}, {n: 'Matcha latte', p: 'Rp22.000'}]},
  {id: 'situs2', url: 'kopipagi.example', name: 'Kopi Pagi', tint: '#c8efdc', accent: '#2f9b6e', items: [{n: 'Kopi susu aren', p: 'Rp20.000'}, {n: 'Cappuccino', p: 'Rp23.000'}, {n: 'Es teh susu', p: 'Rp12.000'}]},
  {id: 'situs3', url: 'rumahseduh.example', name: 'Rumah Seduh', tint: '#ffd3bf', accent: '#d9673f', items: [{n: 'Kopi susu aren', p: 'Rp17.000'}, {n: 'V60', p: 'Rp25.000'}, {n: 'Coklat panas', p: 'Rp19.000'}]},
];
