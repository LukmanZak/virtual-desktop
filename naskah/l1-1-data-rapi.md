# Naskah Reels L1-1: "Data kamu berantakan bukan karena rumusnya"

Status: **disetujui, diproduksi** (25 Nov 2026). Episode `DataRapi` (`src/episodes/datarapi/`), portrait saja, suara Achird (9 adegan, kecocokan transkrip 100%, ±85 dtk). Modul pertama Level 1 "Fondasi Kerja" di [path-belajar-sheets.md](path-belajar-sheets.md).

**Judul layar (gaya Label pastel) sengaja berbeda dari subtitle.** Kolom "Teks layar" di tabel adegan di bawah adalah rencana awal; yang dipakai di video:

| Adegan | Judul di layar |
|---|---|
| Hook | Kelihatan rapi... / tapi bermasalah |
| Tanya | Latte · Bandung / 3 bulan · tanpa promo → Rumusnya / macet |
| Subtotal | Subtotal ikut / terjumlah → Hasilnya / 2× lipat |
| Blok | Blok per bulan / bikin rumus bingung → Satu kolom / buat bulan |
| Rehook | Niatnya rapi... / malah repot |
| Warna | Warna / bukan data → Kolom Promo: / Ya / Tidak |
| Tabel | Tabel / bernama → Panggil pakai / Penjualan[...] |
| Jawaban | Balik ke / pertanyaan tadi → Jawabannya: / 250 latte (dihitung mesin rumus) → Rapi di mata / ≠ rapi buat rumus |
| CTA | jkt? Jakarta? / DKI Jakarta? → Follow / next: anti salah ketik |

Belum ada musik: `public/audio/music.wav` tidak ikut Git dan tidak ada di clone ini.

| | |
|---|---|
| Format | **9:16 portrait** (1080×1920), kamera zoom ke bagian aktif di virtual desktop |
| Durasi | ±1:16 (172 kata; 66–86 dtk pada 2,0–2,6 kata/dtk) |
| Suara | **Achird**, bahasa Indonesia santai, sama dengan episode Dashboard/Senin/Otomatis |
| Kasus | Admin Kopi Senja membuat laporan penjualan Q1 tiga cabang (Bandung, Jakarta, Yogyakarta) yang **cantik untuk dicetak, tapi ngga bisa dihitung** |
| Aplikasi di layar | Chrome + Google Sheets saja |
| Struktur | Hook → Tanya/tunda → Bongkar file (subtotal, blok bulan) → Rehook → Bongkar file (sel gabung, warna, tabel) → Jawaban → CTA |
| Beda dengan episode lain | Jebakan isi sel (angka-teks, spasi, ejaan beda) **tidak** dibahas di sini; itu milik L1-2 (dropdown) dan L1-8 (teks). Episode ini hanya soal **bentuk** tabel |

**Ide besar:** file yang rapi di mata belum tentu rapi buat rumus. Penonton diajak membongkar satu file laporan pelan-pelan, satu masalah mengalir ke masalah berikutnya tanpa daftar atau nomor:
- baris total yang ikut terjumlah;
- bulan yang dipisah jadi blok, lalu ditumpuk jadi satu tabel panjang;
- sel gabung dan warna kuning sebagai penanda promo, diganti dengan kolom Promo;
- tabel bernama.

Di akhir, pertanyaan dari hook terjawab dengan satu rumus.

## Data di layar (sketsa, untuk direview)

**Sebelum** (tab `Laporan Q1`, gaya laporan cetak):

```
┌ LAPORAN PENJUALAN Q1 · KOPI SENJA (sel gabung) ───────────────────────────┐
│      JANUARI (gabung)      │      FEBRUARI (gabung)    │   MARET (gabung)   │
│ Produk  Bdg  Jkt  Yog      │ Produk  Bdg  Jkt  Yog     │ Produk  Bdg ...    │
│ Latte   120  180  [ 90 ]   │ Latte  [140] 175   95     │ Latte   130 ...    │
│ Kopi Su  95  160   70      │ Kopi Su 100  150  [80]    │ ...                │
│ Americ   60   85   40      │ ...                       │                    │
│ TOTAL   275  425  200      │ TOTAL   ...               │ TOTAL   ...        │
│ TOTAL Q1 (gabung) ............................................ 2.715       │
└────────────────────────────────────────────────────────────────────────────┘
[ ] = sel kuning. Keterangan di pojok: "kuning = minggu promo"
```

**Sesudah** (tab `Data`, tabel bernama `Penjualan`):

```
Bulan     Cabang      Produk       Jumlah   Promo
Januari   Bandung     Latte          120    Tidak
Januari   Jakarta     Latte          180    Tidak
Januari   Yogyakarta  Latte           90    Ya
...       (3 bulan × 3 cabang × 3 produk = 27 baris, tanpa baris TOTAL)
```

Angka di sketsa hanya contoh. Angka asli ditulis satu kali di `src/episodes/datarapi/data.ts`, dan semua total di layar dihitung oleh mesin rumus.

## Adegan

Waktu perkiraan (2,3 kata/dtk + jeda kecil). Tidak ada judul langkah; teks layar hanya muncul di momen penting, selebihnya cukup subtitle.

| # | Waktu | Tahap | Suara (VO) | Teks layar | Visual di virtual desktop (portrait) |
|---|---|---|---|---|---|
| 1 | 0:00–0:04 | HOOK | File ini kayanya rapi sekali. Tapi, justru itu masalahnya! | **RAPI SEKALI. JUSTRU ITU MASALAHNYA!** (judul besar) | Tab `Laporan Q1`: judul gabung, tiga blok bulan berdampingan berwarna pastel, baris TOTAL tebal, beberapa sel kuning. Kamera pelan menyapu dari kiri ke kanan. |
| 2 | 0:04–0:16 | TANYA / TUNDA | Kalo nanya, berapa latte yang terjual di Bandung selama tiga bulan, di luar promo? Datanya ada di sini. Tapi coba suruh rumus yang jawab... ngga bisa. Kenapa? | **Latte · Bandung · 3 bulan · tanpa promo = ?** | Kursor melompat dari sel Latte-Bandung di blok Januari ke Februari ke Maret, berhenti di sel kuning dan ragu. Bilah rumus menampilkan `=SUMIFS(` lalu kursor teks berkedip tanpa lanjut. |
| 3 | 0:16–0:25 | BONGKAR | Coba lihat baris total ini. Kelihatannya membantu, kan? Tapi begitu kolomnya dijumlah, totalnya ikut kehitung. Hasilnya jadi dua kali lipat. | **×2** (kecil, di samping hasil) | Sel kosong di bawah kolom Bandung: `=SUM(...)` seluruh kolom → hasil **dua kali** total yang benar. Baris TOTAL disorot merah muda lalu dihapus; hasil SUM turun menjadi angka yang benar. |
| 4 | 0:25–0:37 | BONGKAR | Terus, bulannya dipisah jadi blok sendiri-sendiri. Enak dilihat, tapi rumus jadi bingung harus baca yang mana. Jadi kita tumpuk aja ke bawah, dan bulannya cukup jadi satu kolom. | (subtitle saja) | Pindah ke tab `Data` baru. Blok Januari, Februari, Maret meluncur dan menumpuk ke bawah; muncul kolom **Bulan** dan **Cabang**; kolom Bdg/Jkt/Yog berubah menjadi isi kolom Cabang. Hasil: satu tabel panjang 27 baris. |
| 5 | 0:37–0:43 | REHOOK | Nah, yang ini paling sering kejadian. Justru sama orang yang pengin filenya rapi. | **YANG INI PALING SERING** (judul, goyang kamera ringan) | Potongan cepat ke judul gabung dan sel kuning di tab lama. |
| 6 | 0:43–0:53 | BONGKAR | Sel digabung, terus warna kuning buat nandain promo. Masalahnya, rumus ngga bisa baca warna. Jadi bikin aja kolom Promo, isinya ya atau tidak. | **Rumus ngga bisa baca warna** | Judul gabung dilepas menjadi satu baris kepala kolom biasa. Sel kuning memudar; di tabel `Data` muncul kolom **Promo** berisi "Ya" tepat di baris yang tadi kuning. |
| 7 | 0:53–1:00 | BONGKAR | Biar makin enak, jadiin tabel, kasih nama Penjualan. Sekarang rumus bisa manggil datanya pakai nama itu. | (subtitle saja) | Menu Format → Convert to table. Tabel berubah tampilan (kepala berwarna, baris selang-seling); nama tabel diganti menjadi `Penjualan`. |
| 8 | 1:00–1:10 | JAWABAN | Sekarang balik ke pertanyaan tadi. Satu rumus, langsung kejawab! Jadi, rapi di mata belum tentu rapi buat rumus. Pisahin data dari laporan. | **RAPI DI MATA ≠ RAPI BUAT RUMUS** | Sel jawaban: `=SUMIFS(Penjualan[Jumlah]; Penjualan[Cabang]; "Bandung"; Penjualan[Produk]; "Latte"; Penjualan[Promo]; "Tidak")` diketik, hasil muncul. Kamera lebar: tab `Data` rapi, tab laporan tetap ada sebagai tampilan. |
| 9 | 1:10–1:16 | CTA | Next, gimana caranya biar ngga ada yang salah ketik lagi. Follow, biar ngga ketinggalan! | **Follow** · sub: Biar ngga ada salah ketik lagi | Kursor mengetik "jkt" di kolom Cabang; sel diberi garis merah tipis (pengantar L1-2). |

Jika melewati ±1:20 setelah TTS, pangkas dengan urutan ini:
1. Buang "Datanya ada di sini." di adegan 2.
2. Buang "Kelihatannya membantu, kan?" di adegan 3.

Jika terlalu pendek, tambahkan "Ngga perlu pilih satu-satu lagi." di adegan 8.

## Cek fakta

Perilaku di bawah ditulis dari pengetahuan dan dokumentasi yang dikutip di naskah Dashboard; **belum diuji di akun Google Anda**. Uji yang bertanda 🟡 sebelum merekam.

| Klaim di naskah | Status | Catatan |
|---|---|---|
| Kolom dijumlah, baris total ikut kehitung, hasil dua kali lipat | ✅ | SUM menjumlah semua angka di rentang. Hanya dua kali lipat bila rentang memuat isi **dan** satu baris TOTAL yang menjumlah isi itu (di video: satu blok, tanpa TOTAL Q1). |
| "Rumus ngga bisa baca warna" | ✅ | Tidak ada fungsi bawaan Sheets yang membaca warna sel. Menu filter bisa menyaring berdasarkan warna, tetapi itu bukan rumus; kalimat sengaja menyebut "rumus". |
| "Coba suruh rumus yang jawab... ngga bisa" (hook) | 🟡 | Secara ketat, orang bisa menjumlah tiga sel manual (`=B4+F4+J4`) dan mengurangi sel kuning dengan mata. Kalimat ini benar untuk **satu rumus yang tetap benar saat data bertambah**, dan promo yang hanya berupa warna memang tidak bisa dibaca rumus. |
| Format → Convert to table, tabel bisa diberi nama, rumus memakai `NamaTabel[Kolom]` | ✅ | Fitur tabel Google Sheets ([sumber](https://support.google.com/docs/answer/14239833), dikutip di naskah Dashboard). Format rujukan `Penjualan[Jumlah]` perlu dicek ulang di Sheets saat merekam. |
| `SUMIFS` dengan beberapa syarat teks | ✅ | [Dokumentasi SUMIFS](https://support.google.com/docs/answer/3238496). Pemisah `;` untuk locale Indonesia. |
| "Pisahin data dari laporan" | Pendapat | Prinsip yang sama dengan episode Dashboard. |

## Kebutuhan produksi (bila naskah disetujui)

- **Mesin rumus** (`src/engine/formula.ts`): `SUM` dan `SUMIFS` sudah ada. Perlu ditambah: **rujukan tabel** `Penjualan[Kolom]` (nama tabel → rentang kolom).
- **Tampilan Sheets baru**:
  - sel gabung (judul dan kepala bulan);
  - warna isi sel per sel (kuning promo);
  - animasi "blok meluncur dan menumpuk" dari tiga blok ke satu tabel panjang, kemungkinan berupa kejadian baru `sheet.reshape` di `src/apps/sheets/state.ts`;
  - unmerge (lepas gabung);
  - mengganti nama tabel setelah `sheet.table`.
- **Sudah ada dan bisa dipakai ulang**: `sheet.table` (Convert to table), `sheet.addtab`, `sheet.type`, `sheet.menu` dengan submenu, tipografi judul (`kin`), subtitle kata-aktif.
- **Satu sumber data** `src/episodes/datarapi/data.ts` (27 angka) untuk video dan uji; slug episode `DataRapi` (tanpa garis bawah).
- **Portrait**: tiga blok berdampingan lebih lebar dari irisan ±607 px. Adegan 1 memakai sapuan kamera, sedangkan adegan 2–3 memakai target sempit per blok (`targetP`).

## Catatan suara (Achird)

- Bahasa santai ("kayanya", "kalo", "ngga", "jadiin", "kejawab"). Uji dulu dua kalimat: TTS kadang membaca ragam santai terlalu kaku. Bila kaku, tambahkan `delivery` "casual, like chatting with a friend" di `voice.json`.
- Kata yang rawan salah baca: **latte**, **Next**, **Follow**, **Penjualan** (nama tabel). Bila salah, tulis fonetik di naskah TTS saja.
- Nada per adegan:
  - adegan 1: tenang, lalu naik di "justru itu masalahnya!";
  - adegan 2: penasaran, dengan jeda sebelum "ngga bisa";
  - adegan 5: berbisik seperti membocorkan rahasia;
  - adegan 8: lega.

## Caption Instagram (draf)

File-mu rapi, tapi rumusnya ngga bisa jawab? Mungkin masalahnya bukan di rumus, tapi di bentuk datanya.

Rapi di mata belum tentu rapi buat rumus. Simpan dulu, cek file-mu nanti.

Seri Fondasi Kerja Google Sheets, eps 1. Data di video fiktif.

#googlesheets #spreadsheet #tipskerja #admin #kerjakantoran

## Alternatif hook

- "Laporan ini bagus buat dicetak. Tapi buat dihitung? Nyerah."
- "Satu pertanyaan dari bos, dan file secantik ini langsung KO."

## Yang perlu Anda putuskan saat review

1. **Pertanyaan hook** (latte, Bandung, tiga bulan, di luar promo) sudah cukup memancing, atau mau pertanyaan lain?
2. **Rumus jawaban** memakai rujukan tabel (`Penjualan[Jumlah]`, panjang tetapi menunjukkan manfaat tabel bernama) atau rentang kolom (`D:D`, lebih pendek di layar portrait)?
3. **CTA** mengarah ke L1-2 (dropdown). Sesuai urutan, atau mau langsung ke XLOOKUP?
