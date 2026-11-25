# Virtual Desktop — panduan untuk sesi berikutnya

Proyek Remotion (4.0.543, React 18) yang menggambar desktop macOS tiruan berisi Sheets, Docs, Apps Script, Drive, Excel. Satu episode → dua video (`<Slug>-16x9`, `<Slug>-9x16`). Baca `README.md` dulu (perintah, DSL naskah, daftar target).

## Aturan kerja

- **Konten baru = episode baru** di `src/episodes/<nama>/script.ts` + daftarkan di `src/episodes/index.ts`. Jangan mengubah komponen desktop/aplikasi untuk satu konten; tambahkan kemampuan baru ke aplikasi hanya bila episode benar-benar butuh, lalu tulis kejadian baru di `state.ts` aplikasi itu dan penyelesai targetnya di `resolve.ts`.
- **Animasi harus fungsi dari nomor frame.** Tidak ada `Date`, `Math.random`, atau state React yang berubah sendiri. Acak pakai `rng(seed)` dari `src/core/ease.ts`.
- **Tulis data satu kali.** Data episode (mis. `episodes/rapor/data.ts`) dipakai video, uji, dan berkas ekspor. Rumus yang tampil di video harus dievaluasi oleh `src/engine/formula.ts`, jangan diketik hasilnya manual.
- **Kode yang tampil di video harus kode nyata.** Simpan di `code.ts` per episode, ekspor lewat skrip, dan uji dengan tiruan Node (`test/rapor-mock.test.ts`). Baris kode ≤ 46 karakter supaya muat di portrait saat zoom. Di `String.raw`, tulis `\\` persis seperti yang ingin muncul di berkas (tes pernah menangkap `'\{\{'` yang salah).
- **Periksa gambar diam di KEDUA format** sebelum render panjang: `node scripts/stills.mjs <Id> 12,30 --scale 0.5`, lalu baca gambarnya. Target kamera portrait sering perlu `targetP` (sasaran sempit) dan `zmaxP`.
- Zona aman: konten landscape di atas y≈930 (dock di bawah); portrait konten y 300–1400, chip langkah y≈204, caption y≈1496.
- **Tanpa lencana bernomor** ("1/5", pil berwarna) untuk judul langkah: user menyebutnya "AI slop". Judul langkah = teks polos di atas bayangan lembut (`Overlay.tsx`, `StepTitle`).
- Gaya dashboard/visual yang disukai user: **pastel** (lavender, mint, peach, butter, sky), hijau/merah hanya untuk naik/turun, ruang lega, kartu membulat, gambar jelas (cek gambar diam resolusi penuh, bukan hanya lembar kontak).
- Episode berpenjadwalan suara: durasi adegan dari `vo.json`, bukan angka tebakan; kamera portrait memakai `bounds` jendela (zoom minimal supaya layar penuh oleh aplikasi). Episode portrait-only boleh `hideDock: true` dengan jendela setinggi layar.
- Portrait melihat irisan ±607 px dunia: target kamera yang lebih lebar dari itu (baris daftar Gmail, tabel Triggers) harus dibuat sempit di `resolve.ts` (irisan kiri), bukan selebar baris. Target selebar ±600 px bisa memperlihatkan bilah menu macOS atau wallpaper di tepi jendela; beri `zminP: 1.9` (episode Senin membungkus `s.cam` dengan default itu).
- `step` (judul langkah) menutupi ±440 px teratas layar portrait: pada adegan dengan klik di bilah alat (tombol Run) pendekkan `step` (±2,4 dtk) supaya tombol tidak tersembunyi. Setelah klik tab Chrome (`goApp`), kejadian berikutnya baru boleh mulai ≥ saat klik + 0,45 dtk (tes geometri menangkap klik yang jatuh sebelum kamera selesai).
- Subtitle: bila jumlah frasa bertanda baca = jumlah segmen ucapan di `vo.json`, `wordTimes` menyelaraskan tiap frasa ke segmennya; selain itu waktu kata diperkirakan proporsional (bisa meleset ±0,5 dtk).
- **Video panjang landscape (episode Otomatis, YouTube):** daftarkan hanya `formats: ['16x9']`. Sinkronkan kejadian visual ke kata yang diucapkan dengan `T(adegan, kata, nth)` (melempar galat bila kata hilang; ±0,5 dtk), bukan detik tebakan; `PAD[adegan]` memberi waktu visual yang lebih panjang dari narasi. Judul bab = kartu krem (`kinbg` + `kin`, satu-dua kata) yang menutup perpindahan tab di bawahnya (tanpa kursor). Hook: visual, bukan kalimat panjang (user menolak hook penuh tulisan). Subtitle landscape ≤ 6 kata per baris. Target kamera panel samping pakai `sheets:panelhead` (bagian atas) supaya teks terbaca. Musik harus loop mulus (`scripts/music-loop.mjs`, `music.loop`). Render panjang pakai `--chunks N` dan jangan mengubah `src/` atau `public/` selama render berjalan (tiap potongan membundel ulang).
- **Suara ekspresif:** gaya dasar + `delivery` per adegan di `voice.json`; ukur dengan `scripts/voice-metrics.py` dan ulang adegan dengan register nada menyimpang (F0 median jauh dari median seluruh episode). Ukuran itu kasar: jangan mengaku suara "sudah ekspresif" tanpa telinga manusia.
- ID composition tidak boleh memakai garis bawah. ffmpeg Remotion tidak punya `afade`/`alimiter`: fade lewat `volume`.
- Jangan menjalankan `git init`/push tanpa diminta. Musik (`public/audio/music*`, `*.m4a`) milik user dan tidak ikut Git. Logo adalah merek dagang; catat sumbernya di `ASSETS.md`.
- Bahasa konten dan balasan ke user: Indonesia.

## Cek cepat

```powershell
npm run typecheck ; npm test
node scripts/render.mjs <Slug> both    # lama: ±10-20 menit per format; jalankan di latar belakang
```
