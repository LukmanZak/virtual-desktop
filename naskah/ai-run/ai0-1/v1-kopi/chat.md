# Run chat AI: AI0-1 (prompt samar vs brief)

- **Alat:** Gemini API (`@google/genai`, `generateContent`, lewat `scripts/ai-run.mjs`), model `gemini-3.5-flash`, dua permintaan terpisah (tanpa riwayat percakapan bersama).
- **Brand:** Kedai Senja, Kopi Literan, harga, dan promo **fiktif**; nomor WA buatan (pola `0000`).

## Run 1: prompt samar

- **Tanggal:** 2026-12-01T01:36:29.418Z (UTC)
- **Prompt (persis seperti tampil di jendela chat video):**

  > Bikinin caption promo kopi dong

- **Keluaran mentah** (tanpa disunting; markdown asli dari API):

```text
Boleh banget! Ini beberapa pilihan caption promo kopi yang siap pakai, tinggal kamu sesuaikan sama jenis promo, nama menu, dan gaya brand kamu:

---

### 1. Gaya Lucu & Relatable (Cocok buat Gen Z / Anak Muda)
> "Mata udah 5 watt tapi deadline masih 100 watt? 🔌😴  
> Tenang, *caffeine boost* kamu lagi PROMO nih! Dapatkan **[Nama Menu]** cuma **Rp[Harga]** khusus hari ini!  
> 
> Yuk mampir sebelum otak kamu benar-benar *shutdown*! 🏃💨  
> 📍 [Nama Cafe] | ⏱️ Jam [00:00 - 00:00]"

---

### 2. Promo Buy 1 Get 1 (Langsung ke tujuan / Hard Sell)
> "PROMO BUY 1 GET 1 FREE! ☕✨  
> 
> Beli 1 **[Nama Kopi Favorit]**, GRATIS 1 lagi buat gebetan (atau diminum sendiri biar melek seharian 😜).  
> 
> Promo cuma berlaku dari tanggal **[Tanggal]** aja ya. Tag temen kamu yang wajib diajak ke sini! 👇  
> 
> #PromoKopi #Buy1Get1 #[NamaCafe]"

---

### 3. Tema Tanggal Tua (Penyelamat Dompet)
> "Tanggal tua tapi jiwa ngopi menolak padam? 💸☕  
> 
> Tenang, **[Nama Cafe]** punya *Paket Hemat Tanggal Tua*! Cuma **[Harga]**, kamu udah bisa dapet [Kopi + Snack].  
> 
> Perut kenyang, pikiran tenang, dompet aman. Yuk, serbu sekarang! 🔥"

---

### 4. Gaya Estetik & Santai (Cocok buat Kopi Kenikmatan / Anak Senja)
> "Ada yang manis, tapi bukan janji. ☕✨  
> 
> Rehat sejenak dari riuhnya hari. Nikmati **[Nama Menu]** dengan harga spesial hanya minggu ini. Karena setiap ide bagus, selalu dimulai dari secangkir kopi yang pas.  
> 
> Kami tunggu kedatangannya ya! 🍃  
> 📍 [Lokasi Cafe]"

---

### 5. Promo WFC / Anak Sekolah (Kopi + Snack Bundle)
> "Butuh suasana baru buat ngerjain tugas atau WFC? 💻⚡  
> 
> Biar makin fokus, ada **Combo Workaholic**:  
> ☕ [Menu Kopi] + 🥐 [Menu Snack]  
> Cuma **Rp[Harga]** (Hemat s.d [XX]%)!  
> 
> Wi-Fi kenceng, colokan banyak, kopi enak. Kurang apa lagi? Cus meluncur ke **[Nama Cafe]**! 🚀"

---

### 6. Singkat & Padat (Cocok buat Instastory / Reels / TikTok)
> "Hari Senin berat? Kopinya di-diskon-in aja biar ringan! ☕🥳  
> Disc **[XX]%** untuk ALL VARIANT khusus hari ini!  
> 
> 📍 Langsung klik link di bio buat order via Ojol / mampir langsung!"

---

**💡 Tips Tambahan:**
* Jangan lupa ganti teks di dalam kurung siku **[ ]** sesuai detail promomu.
* Sertakan **foto/video kopi yang menggugah selera** (ada efek embun dingin atau asap hangat).
* Gunakan **Hashtag** lokal, contoh: `#KopiJakarta #PromoKopiBandung #KulinerSurabaya`.
```

## Run 2: prompt dengan brief empat bagian

- **Tanggal:** 2026-12-01T01:36:41.752Z (UTC)
- **Prompt (persis seperti tampil di jendela chat video):**

  > Tujuan: bikin orang pesan paket Kopi Literan lewat WhatsApp pas gajian akhir bulan.
  > Konteks: Kedai Senja, kedai kopi kecil. Pembelinya pekerja kantoran umur 25–35. Nadanya santai, jangan lebay.
  > Bahan: Kopi Literan = 1 liter kopi susu gula aren, Rp85.000. Promo tanggal 25 sampai akhir bulan: beli 2 gratis 1 es kopi susu. Pesan lewat WA 0812-0000-0000.
  > Bentuk hasil: 3 pilihan caption Instagram, maks 30 kata, ada ajakan pesan lewat WA, maks 3 hashtag.

- **Keluaran mentah** (tanpa disunting; markdown asli dari API):

```text
Berikut 3 pilihan caption Instagram yang santai dan sesuai target pekerja kantoran:

**Opsi 1 (Fokus stok kantor/rumah)**
Gajian dah cair? Waktunya stok Kopi Literan Gula Aren (85rb). Beli 2 gratis 1 es kopi susu s.d. akhir bulan. Pesan lewat WA 0812-0000-0000 ya!
#KedaiSenja #KopiLiteran #PromoGajian

**Opsi 2 (Fokus self-reward)**
Self-reward pas gajian gak harus mahal. Kopi Literan cuma 85rb, promo Beli 2 Gratis 1 Es Kopi Susu sampai akhir bulan. Chat WA 0812-0000-0000 sekarang.
#KedaiSenja #KopiSusu #GajianKopi

**Opsi 3 (Fokus amunisi kerja)**
Biar tenang ngadepin kerjaan akhir bulan, amankan Kopi Literan (85rb). Promo Beli 2 Gratis 1 Es Kopi Susu (25-akhir bulan). Order via WA 0812-0000-0000.
#KedaiSenja #KopiLiteran #PromoPayday
```

## Hitungan (diperiksa manual, bukan dari AI)

- Run 1: 18 isian kurung siku (mis. `[Nama Cafe]`, `[Harga]`); 6 pilihan caption; promo "Buy 1 Get 1" dan "Paket Hemat Tanggal Tua" tidak pernah diminta.
- Run 2: jumlah kata caption (tanpa hashtag): Opsi 1 = 25, Opsi 2 = 25, Opsi 3 = 24 (batas 30). Harga 85rb, promo beli 2 gratis 1, periode, dan nomor WA cocok dengan brief; hashtag 3 per caption.

## Catatan jujur

Jendela di video memakai tampilan tiruan Gemini (kode, bukan tangkapan layar), karena run ini lewat Gemini API, bukan aplikasi web Gemini. Hasil bisa berbeda bila dijalankan ulang. Saat brand mitra ditentukan, kedua run diulang dengan data brand dan berkas ini diganti.
