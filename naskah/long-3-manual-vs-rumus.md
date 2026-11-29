# Naskah Long 3 (YouTube): "Manual vs Rumus"

Status: **dirender** (29 Nov 2026, 11:01, `out/ManualVsRumus-16x9.mp4`, -14,1 LUFS; bab YouTube di `out/manualvsrumus-chapters.txt`). Long ketiga (terakhir) Level 1 "Fondasi Kerja" di [path-belajar-sheets.md](path-belajar-sheets.md) (bagian *Versi long Level 1*). Isinya materi Reels L1-7 [Hari kerja](l1-7-hari-kerja.md) dan L1-8 [Teks](l1-8-teks-berantakan.md), ditambah **berbagi dan proteksi** yang belum pernah dibahas di Reels. Episode `ManualVsRumus` (`src/episodes/manualvsrumus/`).

**Beda produksi dari naskah:** (1) layar terbelah dua desktop diganti satu jendela: cara manual ditandai pil MANUAL + jam henti di kanan atas, skor di papan `vsboard` (latar krem) di akhir tiap bab; (2) bonus IMPORTRANGE (b3n, urutan pangkas no. 1) tidak dipakai; (3) kolom Sisa ikut dibungkus IF di b3m tanpa dibahas narasi.

**Revisi draf 2 (permintaan user, 29 Nov 2026): to the point.** Tutorial YouTube kebanyakan ditonton orang yang datang dari pencarian. Mereka sudah tahu yang dicari dan pergi kalau intronya muter dulu. Karena itu:
- **Materi mulai di detik ±26**, bukan 1:07. Hook langsung menunjukkan file jadinya dan tiga hal yang akan dibuat. Pertanyaan "siapa yang menang", kilas maju, dan peta jalan terpisah dibuang.
- **Manual vs Rumus jadi pembanding singkat, bukan alur cerita.** Tokoh Bima dan Laras dihapus. Di layar cukup label *Manual* dan *Rumus*. Cara manual tampil ±10 dtk per bab: apa yang dikerjakan dan di mana salahnya, lalu langsung rumusnya.
- **Skor dan timer jadi selingan kecil** di akhir tiap bab. Babak penentuan (poin keempat) dibuang. Skornya tiga ronde, **0–3**, dan ronde 3 hampir lepas karena file rumus dirusak kasir.
- **Meme 3, bukan 4.** *Bruce Almighty typing fast* di hook dibuang supaya pembuka tidak tertunda.
- Penjelasan detail (cara berpikir, kesalahan umum, cara mengecek) dari draf 1 **tidak dikurangi**. Yang dipangkas hanya bagian cerita.

| | |
|---|---|
| Format | **16:9 landscape** (1920×1080) saja, YouTube, `formats: ['16x9']`. Pola Long 2: kartu bab bertransisi (`chapter`), badge bab di kiri atas, subtitle ≤ 6 kata per baris, bab di deskripsi. **Baru:** layar terbelah *Manual* · *Rumus* dengan dua timer, hanya di awal tiap bab dan saat skor |
| Durasi | **±11 menit** (lihat *Catatan durasi*): narasi ±1.220 kata (±2 kata/dtk), 3 meme ±5 dtk, 3 kartu bab, dan jeda visual. Waktu di tabel adegan hanya perkiraan; waktu final diambil dari `vo.json` |
| Suara | **Achird**, santai seperti ngobrol ("ngga", "aja", "kalo"), satu narator. `phases`: hook, bab 1–3, cek hasil, rangkuman, CTA |
| Penonton | Admin atau staf yang sudah bisa rumus dasar, kebanyakan datang dari pencarian ("cara hitung hari kerja google sheets", "rapikan nomor HP", "kunci kolom google sheets"). Tiap bab bisa ditonton sendiri lewat bab di deskripsi |
| Data | Dipakai ulang, semuanya fiktif: tab `Pesanan` + `Libur` (`src/episodes/harikerja/data.ts`, `PESANAN`, `LIBUR_2026`, hari ini **Kamis 17/12/2026**), tab `Member` (`src/episodes/teks/data.ts`, 8 baris). Baru: 3 baris pesanan sore dan 3 member tempelan sore (lihat *Benang merah angka*) |
| Kasus | Kopi Senja, Kamis 17 Des 2026. Tiga tugas admin: tanggal kirim pesanan, data member untuk promo WA, dan file yang dibagi ke kasir tiga cabang |
| Struktur | Hook (hasil akhir + janji, ±26 dtk) → bab 1 → bab 2 (rehook `#VALUE!` + meme) → umpan bab 3 → bab 3 (rumus ketimpa + meme) → cek hasil (+ meme) → rangkuman → CTA |
| Aplikasi | Chrome + Google Sheets, dialog **Share**, panel **Version history**, panel **Protected sheets and ranges**, tiruan **WhatsApp Web** (dari episode `Teks`). Untuk sisi manual: kalender kecil dan grup WA cabang (tiruan WhatsApp Web). Tanpa pembuka desktop/notifikasi |

**Ide besar:** rumus memang lebih cepat, tapi cepat saja belum cukup. File kantor dipakai banyak orang, jadi file yang baik itu **benar, cepat, dan tidak bisa dirusak**. Tiga bab, satu file:
- **Tanggal:** tanggal merah diketik sekali, sisanya WORKDAY dan NETWORKDAYS;
- **Teks:** data copy-paste dirapikan rumus, bukan diketik ulang;
- **Kerja tim:** peran berbagi yang pas, kolom rumus dikunci, dan riwayat versi kalau ada yang rusak.

**Dasar riset format** (29 Nov 2026):
- Untuk tutorial yang ditemukan lewat pencarian, intro dibuat sangat pendek dan langsung ke jawaban ([Teleprompter.com](https://www.teleprompter.com/blog/how-long-should-a-youtube-intro-be), [Renderforest](https://www.renderforest.com/blog/how-long-should-youtube-intro-be)). YouTube mengukur "intro" sebagai penonton yang masih menonton setelah 30 detik pertama ([YouTube Help](https://support.google.com/youtube/answer/9314415)). Di naskah ini materi mulai di detik ±26.
- Tutorial menunjukkan **hasil akhir lebih dulu** ([DEV: template naskah](https://dev.to/clumsynavigator/youtube-script-templates-3-proven-formulas-to-retain-40-60-more-viewers-36e)), dan bagian berikutnya diumpan tiap 2–3 menit ([Hashnode](https://hashnode.com/posts/how-to-structure-a-youtube-video-for-maximum-retention/69df173e91716f3cfba47632), [OutlierKit](https://outlierkit.com/resources/youtube-hooks-and-retention/)). Di sini: skor kecil di akhir bab dan satu kalimat umpan sebelum bab 3.
- Judul dengan pertentangan atau angka termasuk yang paling sering diklik ([vidIQ](https://vidiq.com/blog/post/types-youtube-video-titles/), [Fluxnote](https://fluxnote.io/guides/youtube-title-formula-2026)). Format "manual vs rumus" dipertahankan untuk judul dan thumbnail, bukan untuk memperpanjang isi.
- Catatan jujur: sumber riset kebanyakan blog kreator dan alat SEO, bukan data resmi YouTube. Sesudah tayang, cek *Traffic source* dan grafik retensi 30 detik pertama di YouTube Studio, lalu bandingkan dengan Long 2 (intro 1:04).

**Benang yang disambung sepanjang video:**
- **Kafe Teras:** cara manual menulis 24 Des (cuti bersama), rumus mengoreksinya jadi **28 Des** (bab 1). Di bab 3 kasir Jakarta mengetik **24 Des lagi** di atas rumus. Setelah dipulihkan dan dikunci, di cek hasil tanggalnya tidak bisa diubah.
- **Nomor Budi dobel:** member 8 → 7 setelah rapi (bab 2). Di cek hasil tiga member baru ditempel; Siti ternyata sudah terdaftar, jadi member unik **7 → 9**, bukan 10.
- **Timer dan skor:** 0–1 → 0–2 → 0–3, dengan ronde 3 "hampir lepas". Total waktu manual ±2 jam 40 menit, rumus ±14 menit (ilustrasi).

## Bab (perkiraan, untuk deskripsi YouTube)

```
0:00 Hasil akhir: 3 hal yang kita bikin
0:26 Tanggal kirim otomatis (WORKDAY, NETWORKDAYS)
3:30 Rapiin nomor HP + link WA (TRIM, REGEXREPLACE)
6:23 Bagi file ke tim tanpa rusak (Share, proteksi, riwayat versi)
9:17 Cek hasil
9:53 Rangkuman
```

## Benang merah angka

Semua tanggal dan hasil rumus dihitung mesin rumus. Angka bab 1 dan 2 sudah diuji di `test/harikerja.test.ts` dan `test/teks.test.ts`. Yang bertanda **baru** harus diuji di `test/manualvsrumus.test.ts`.

| Bagian | Tugas | Angka di layar |
|---|---|---|
| Hook | (hasil akhir) | Tur cepat file jadi: D5 28/12/2026, link *Chat*, gembok di kolom D:E |
| Bab 1 | Tanggal kirim | 17/12/2026 = **46.373** (**baru**) → versi manual: Kafe Teras 24/12, Warung Lima 25/12 → `WORKDAY` + tab `Libur` (25 tanggal): **28/12** dan **29/12**, Rumah Seduh 17/12 dan Kedai Pagi 23/12 tidak berubah → `WORKDAY.INTL "0000001"` Kafe Teras 23/12 → `NETWORKDAYS` 1, 5, 7, 6 |
| Bab 2 | Member WA | `PROPER(TRIM())` 8 nama → `REGEXREPLACE` 2 baris `#VALUE!` (baris 4 dan 7) → `&""` → semua diawali `628` → link *Chat* → `UNIQUE` nomor mentah 8 → rapi **7** |
| Bab 3 | File tim | D5 Kafe Teras `=WORKDAY(...)` 28/12 → diketik kasir **24/12/2026** → riwayat edit sel D5 → versi dipulihkan, 28/12 kembali → `IF` untuk baris kosong (**baru**) |
| Cek hasil | (data sore masuk) | 3 pesanan baru, tanggal kirim terisi sendiri (**baru**) · kasir mengetik di D5 → peringatan proteksi · 3 member tempelan → unik 7 → **9** (**baru**) |

Data baru (usul, dihitung ulang saat produksi):

| Tab | Baris | Isi | Hasil |
|---|---|---|---|
| `Pesanan` | 6 | Kopi Pojok (Bandung), 17/12/2026, 3 hari | `WORKDAY` → **22/12/2026** |
| `Pesanan` | 7 | Seduh Kita (Jakarta), 17/12/2026, 4 hari | → **23/12/2026** |
| `Pesanan` | 8 | Ruang Tamu (Yogya), 17/12/2026, 6 hari | → **29/12/2026** (melewati 24, 25, akhir pekan) |
| `Member` | 10 | `␣sITI rahma` · `0813 0000 2002` | Siti Rahma · `6281300002002` (**sama dengan baris 3**) |
| `Member` | 11 | `yoga PRATAMA` · `0812.0000.8008` | Yoga Pratama · `6281200008008` |
| `Member` | 12 | `nur␣␣aini` · `85700009009` (angka, nol hilang) | Nur Aini · `6285700009009` |

Syarat data (diuji):

| Syarat | Kenapa |
|---|---|
| Hanya D4 dan D5 berubah saat `WORKDAY` ditarik (sama dengan L1-7) | Rumus tidak "mengoreksi" yang sudah benar |
| Tanpa `$`, rumus baris 5 merujuk `Libur!A6:A30` dan hasil Kafe Teras **tetap 28/12** (24/12 dan 25/12 ada di baris 25–26), tapi rentang di baris lain melewatkan tanggal di atasnya | Kilasan `b1i`: kesalahannya diam-diam. **Cek** baris mana yang hasilnya benar-benar berubah tanpa `$`. Bila tidak ada yang berubah, kilasan cukup memperlihatkan rentang yang bergeser, tanpa mengklaim hasilnya salah |
| Ketiga pesanan sore tidak melewati 31/12/2026 | Tab `Libur` 2027 tidak diperlukan |
| Setelah 3 member sore ditempel, `COUNTA(UNIQUE(D2:D12))` = 9 | Siti terdeteksi dobel |
| Baris kosong dengan rumus `IF($A9="";"";WORKDAY(...))` kosong; tanpa `IF` tampil tanggal 1899 | Kilasan `b3n` |

## Layar *Manual* vs *Rumus*

- **Bukan tokoh.** Di atas tiap setengah layar cukup ada label pastel *Manual* (peach) dan *Rumus* (mint), tanpa nama atau avatar.
- **Layar terbelah hanya muncul di tiga tempat:** awal tiap bab (cara manual ±10 dtk), saat skor, dan cek hasil. Selebihnya desktop *Rumus* tampil layar penuh dengan badge bab di kiri atas.
- **Timer:** pil jam henti di bawah tiap label, menampilkan **waktu ilustrasi** (dipercepat) dengan tulisan kecil *ilustrasi* di sudut.
- **Skor:** pil kecil di tengah atas, `Manual 0 – 1 Rumus`, muncul ±3 dtk di akhir bab lalu hilang.

## Adegan

Waktu kumulatif dan masih perkiraan (±2 kata/dtk + jeda). Kolom **Meme / teks**: teks layar hanya untuk momen penting, berupa kartu pastel atas/bawah (aturan `layoutCheck` landscape) dan **berbeda dari subtitle**. Di adegan yang tidak menunjuk sheet (latar krem, skor), tulisan boleh di tengah.

Baris **M1–M3** adalah sisipan meme. Narasi diam dan yang terdengar suara asli meme. Layarnya polos: latar hitam, klip landscape di tengah (±1440 px lebar), tanpa tulisan, subtitle, transisi, atau SFX.

Nama menu Inggris (*Share*, *General access*, *Show edit history*, *Version history*, *Protect sheets and ranges*, *Restrict who can edit*) cukup tampil di layar. Narasi menyebutnya dengan bahasa ngobrol, kecuali nama fitur yang perlu dicari penonton (nama fungsi, Share, Viewer/Commenter/Editor).

### Hook: hasil akhir (±26 dtk)

| Waktu | Kunci | Narasi | Visual | Meme / teks |
|---|---|---|---|---|
| 0:00–0:17 | `h1` | Ini file yang bakal kamu bikin di video ini. Tanggal kirim yang ngelompatin tanggal merah sendiri. Nomor WA hasil copy-paste, rapi dan tinggal diklik. Sama kolom rumus yang ngga bisa dirusak orang lain. | Detik 0 langsung di Sheets, file jadi. Tiga sorotan cepat sesuai kata: D5 `28/12/2026` dengan kalender mini (24, 25 merah); kolom E *Chat* → klik → tab WhatsApp Web; kursor *Kasir* mencoba mengetik di D5 → gembok + peringatan. Strip tiga kartu kecil di bawah (*Tanggal* · *Teks* · *Kerja tim*) menyala sesuai kata | teks: **3 hal, 1 file** |
| 0:17–0:26 | `h2` | Biar keliatan bedanya, tiap bagian kita bandingin sama cara manual. Tugasnya sama, waktunya kita hitung. Mulai dari tanggal. | Layar terbelah *Manual* · *Rumus*, dua timer `00:00:00` mulai berjalan di "Mulai" | teks: **Manual vs Rumus** |

### Bab 1: Tanggal kirim (±3:04)

| Waktu | Kunci | Narasi | Visual | Meme / teks |
|---|---|---|---|---|
| 0:26–0:28 | `b1kartu` | (tanpa narasi) | Kartu bab **Tanggal kirim** · *ngelompatin tanggal merah* (sapuan mint) | — |
| 0:28–0:38 | `b1a` | Kopi Senja janji ke pelanggan: dikirim sekian hari kerja setelah pesan. Gudangnya libur Sabtu Minggu, sama tanggal merah. | Tab `Pesanan` A1:E5, kolom *Hari kerja* disorot | — |
| 0:38–0:52 | `b1b` | Cara manual: buka kalender, hitung lima hari kerja, lompatin Sabtu Minggu. Kafe Teras jadi dua empat Desember. Masalahnya, dua empat itu cuti bersama, dua lima Natal. Gudang tutup. | Layar terbelah, sisi *Manual* membesar: kalender kecil di D5 (`sheet.datepick`), titik lavender 18 → 21 → 22 → 23 → 24, `24/12/2026` masuk. Lalu 24 dan 25 berubah merah, label *cuti bersama* · *Natal*; D4 `25/12/2026` ikut disorot koral | teks: **Jatuh di hari libur** |
| 0:52–1:12 | `b1c` | Sekarang pake rumus. Mulai dari hal yang sering dilupain: di Sheets, tanggal itu sebenernya angka. Ubah formatnya jadi angka biasa. Tujuh belas Desember dua ribu dua puluh enam... empat puluh enam ribu tiga ratus tujuh puluh tiga. | Sisi *Rumus* layar penuh. Sel B5 → **Format → Number → Number** → `46.373`, lalu kembali ke tanggal | teks: **Tanggal = angka** |
| 1:12–1:24 | `b1d` | Tiap nambah sehari, angkanya nambah satu. Makanya Sheets bisa ngitung maju, ngelompatin Sabtu Minggu. Tapi tanggal merah? Dia ngga tau. Harus dikasih tau, sekali. | Kartu kecil: `46.373 + 1 = 46.374` (18/12); lalu kalender dengan 24/25 bertanda tanya | — |
| 1:24–1:37 | `b1e` | Bikin tab Libur. Isi tanggal merah sama cuti bersama dua ribu dua puluh enam, dari SKB tiga menteri. Dua puluh lima tanggal. Cukup sekali setahun. | Tab `Libur` (`sheet.addtab`), 25 tanggal ditempel (`sheet.paste`), gulir ke 24/12 dan 25/12 (koral). Cip kecil *setneg.go.id* | teks: **Tab Libur · SKB 2026** |
| 1:37–1:46 | `b1f` | Balik ke Pesanan. Di kolom Kirim, tulis WORKDAY. Isiannya tiga: tanggal pesan, berapa hari kerja, sama daftar libur. | `goTab Pesanan`. D2 `=WORKDAY(B2; C2; Libur!$A$2:$A$26)` diketik; kartu rumus (`fxparts`) menyalakan tiga bagian sesuai kata | — |
| 1:46–1:54 | `b1g` | Hari pesannya sendiri ngga ikut dihitung. Pesan Kamis, lima hari kerja, ngitungnya mulai Jumat. | Kalender kecil: 17 abu-abu, titik hitungan mulai 18 | teks: **Hari pesan tidak dihitung** |
| 1:54–2:13 | `b1h` | Rentang liburnya dikunci pake dolar. Kalo ngga, pas ditarik ke bawah dia ikut geser: baris tiga ngecek A3 sampe A27, baris empat A4 sampe A28. Tanggal merah di atasnya kelewat, dan ngga ada error yang ngasih tau. | `$` disorot butter. Kilas: rumus tanpa `$` ditarik, kartu per baris memperlihatkan `A3:A27`, `A4:A28` (bagian atas tab Libur yang terlewat digelapkan); lalu kembali ke versi `$` | teks: **$ = rentang ngga geser** |
| 2:13–2:24 | `b1i` | Tarik ke bawah. Kafe Teras jadi dua delapan. Warung Lima, dua sembilan. Dua baris lain ngga berubah, karena emang udah bener. | Isi-seret D2 → D5. D4 25/12 → **29/12**, D5 24/12 → **28/12** (angka bergulir); D2, D3 diam, centang kecil | — |
| 2:24–2:40 | `b1j` | Kalo hasilnya malah angka aneh, empat puluh enam ribu sekian? Itu tanggal yang belum diformat: ubah formatnya jadi tanggal. Kalo hasilnya error, cek tanggal pesannya. Rata kiri? Berarti masih teks, bukan tanggal. | Dua kilas: sel `46.384` → **Format → Number → Date** → `28/12/2026`; sel `17/12/2026` rata kiri (teks) → `#VALUE!` | teks: **Rata kiri = teks** |
| 2:40–2:56 | `b1k` | Kantormu masuk Sabtu? Pake WORKDAY titik INTL, terus kode tujuh angka. Urutannya Senin sampe Minggu, angka satu artinya libur. Nol nol nol nol nol nol satu: yang libur cuma Minggu. | G2 `=WORKDAY.INTL(B5; C5; "0000001"; Libur!$A$2:$A$26)`. Kartu tujuh digit dengan label *Sen ... Min*, digit `1` + *Min* koral. Hasil **23/12/2026** | teks: **Sen → Min, 1 = libur** |
| 2:56–3:12 | `b1l` | Terakhir, sisa waktunya. NETWORKDAYS, dari hari ini sampe tanggal kirim. Rumah Seduh dapet satu. Bukan nol, karena hari ini sama hari kirimnya, dua-duanya dihitung. Jadi satu artinya: kirim hari ini. | E2 `=NETWORKDAYS(TODAY(); D2; Libur!$A$2:$A$26)`, isi-seret → 1, 5, 7, 6. E2 disorot, pil *hari ini = hari kirim* | teks: **1 = kirim hari ini** |
| 3:12–3:22 | `b1m` | Bonusnya cepet aja: EOMONTH buat akhir bulan, EDATE buat nambah bulan, kayak kontrak tiga bulan, sama DATEDIF buat masa kerja. | Latar krem, tiga kartu `code` + hasil: `=EOMONTH(TODAY(); 0)` → 31/12/2026 · `=EDATE(B5; 3)` → 17/03/2027 · `=DATEDIF(DATE(2023; 3; 2); TODAY(); "Y")` → 3 | — |
| 3:22–3:30 | `b1skor` | Manual: dua puluh lima menit, dua janji jatuh di hari libur. Rumus: empat menit. | Layar terbelah, timer berhenti (`00:25:00` vs `00:04:00`). Pil skor `0 – 1`, pil koral *2 janji salah* di sisi *Manual* | teks: **0 – 1** |

### Bab 2: Nomor HP dan link WA (±2:53)

| Waktu | Kunci | Narasi | Visual | Meme / teks |
|---|---|---|---|---|
| 3:30–3:32 | `b2kartu` | (tanpa narasi) | Kartu bab **Nomor HP + link WA** · *data hasil copy-paste* (sapuan lavender) | — |
| 3:32–3:48 | `b2a` | Sekarang data member buat promo WA. Hasil copy-paste dari grup. Spasinya nyasar, huruf besar kecil campur. Nomornya ada strip, titik, kurung, ada yang diawali enam dua, dan dua nomor nol depannya ilang. | Tab `Member` A1:B9 mentah. Sorotan bergiliran sesuai kata (pola L1-8 adegan 1b): titik koral di spasi, huruf campur, B2 strip, B5 titik, B6 kurung, B3 `62`, B4/B7 rata kanan + pil *nol hilang* | teks: **Hasil copy-paste** |
| 3:48–3:56 | `b2b` | Cara manual: ketik ulang satu-satu. Delapan baris sih cepet. Tapi kalo member-nya tiga ratus... | Layar terbelah, sisi *Manual*: mengetik ulang A2 huruf demi huruf; lalu nomor baris bergulir cepat sampai 300 | — |
| 3:56–3:57 | **M1** | — | *SpongeBob, 75 Years Later* (utuh 1,81 dtk) | lama banget |
| 3:57–4:11 | `b2c` | Pake rumus, mulai dari nama. TRIM buang spasi di depan, di belakang, sama spasi dobel di tengah. PROPER bikin huruf pertama tiap kata jadi besar, sisanya kecil. | Sisi *Rumus* layar penuh. C2 `=PROPER(TRIM(A2))`; kartu rumus menyalakan `TRIM(` lalu `PROPER(` | — |
| 4:11–4:27 | `b2d` | Bacanya dari dalem: spasinya dirapiin dulu, baru hurufnya. Tarik ke bawah, rapi. Satu catatan: PROPER ngga ngerti singkatan. PT ABC bakal jadi Pt Abc. Datamu banyak nama perusahaan? Cek lagi. | Panah kecil dari dalam ke luar di kartu rumus; isi-seret C2 → C9. Kilas: `PT ABC` → `Pt Abc` | teks: **PT → Pt** |
| 4:27–4:41 | `b2e` | Sekarang nomornya. Cara mikirnya gini: daripada nyari strip, titik, kurung satu-satu, mending buang semua yang bukan angka. REGEXREPLACE, polanya backslash D besar, artinya bukan angka. Diganti kosong. | D2 `=REGEXREPLACE(B2; "\D"; "")`; `"\D"` disorot dengan label *bukan angka*; simbol `- . ( )` berjatuhan dari kartu | teks: **\D = bukan angka** |
| 4:41–4:45 | `b2f` | Tarik ke bawah... lho, dua baris error? | Isi-seret D2 → D9; D4 dan D7 `#VALUE!` + segitiga merah, keterangan galat (`sheet.tip`) | teks: **#VALUE!** |
| 4:45–4:59 | `b2g` | Liat kolom B. Dua nomor ini rata kanan. Waktu ditempel, ngga ada strip atau spasinya, jadi Sheets ngira ini angka. Nol depannya dibuang. Dan REGEX cuma mau teks. | B4 dan B7 disorot (rata kanan, pil *angka*), dibandingkan B2 rata kiri (pil *teks*) | teks: **Nol hilang = angka** |
| 4:59–5:09 | `b2h` | Obatnya kecil: tambahin dan kutip kutip di belakang B2. Angka disambung teks kosong, hasilnya teks. Tarik lagi, semua keluar. | `B2&""` disisipkan (`sheet.type {from}`), `&""` butter; isi-seret → D4, D7 terisi | teks: **&"" = jadi teks** |
| 5:09–5:27 | `b2i` | Tinggal awalannya. Ada yang nol, ada yang enam dua, ada yang langsung delapan. Bungkus sekali lagi pake REGEXREPLACE: depannya nol, enam dua, atau kosong, ganti jadi enam dua. Sekarang semuanya mulai dari enam dua delapan. | Rumus dibungkus `REGEXREPLACE(…; "^(62|0)?"; "62")` (kartu dua baris), `^(62|0)?` dengan label *0 · 62 · kosong*; kolom D seragam `628…` | teks: **Semua 628…** |
| 5:27–5:39 | `b2j` | Kenapa harus enam dua? Link WA mintanya format internasional, tanpa plus, tanpa nol depan. HYPERLINK ke wa.me, plus nomornya. Klik... chat-nya langsung kebuka. | E2 `=HYPERLINK("https://wa.me/"&D2; "Chat")`, isi-seret; klik E2 → pratinjau tautan → tab tiruan WhatsApp Web, chat `+62 812-0000-1001` | — |
| 5:39–5:52 | `b2k` | Bonus yang ternyata penting. Hitung nomor unik pake UNIQUE. Sebelum dirapiin: delapan. Sesudah rapi: tujuh. Budi kedaftar dua kali, dengan dua cara nulis nomor. | Kembali ke `Member`. G2 `=COUNTA(UNIQUE(B2:B9))` → 8, G3 `=COUNTA(UNIQUE(D2:D9))` → **7**. Baris 2 dan 7 butter, garis penghubung | teks: **8 → 7 member** |
| 5:52–6:07 | `b2l` | UNIQUE-nya sengaja dari nomor, bukan nama. Dia peka huruf besar kecil: budi pake b kecil sama Budi pake B besar, dianggap dua orang. Nomor yang udah seragam ngga bisa bohong. | Kartu kecil: `budi santoso` ≠ `Budi Santoso` (UNIQUE) vs `6281200001001` = `6281200001001` | — |
| 6:07–6:23 | `b2skor` | Manual: satu jam lima puluh menit, dan Budi dapet promo dua kali. Rumus: enam menit. Kayanya udah pasti ya? Tunggu dulu. Bagian berikutnya justru tempat file rumus paling sering rusak. | Layar terbelah, timer berhenti (`02:15:00` vs `00:10:00`, total berjalan). Pil skor `0 – 2`, pil *Budi ×2* di sisi *Manual*. Di "paling sering rusak", sisi *Rumus* retak tipis | teks: **0 – 2** |

### Bab 3: Bagi file ke tim (±2:54)

| Waktu | Kunci | Narasi | Visual | Meme / teks |
|---|---|---|---|---|
| 6:23–6:25 | `b3kartu` | (tanpa narasi) | Kartu bab **Bagi file ke tim** · *tanpa ngerusak rumus* (sapuan peach) | — |
| 6:25–6:32 | `b3a` | Mulai minggu depan, pesanan diinput langsung sama kasir tiga cabang. Filenya harus dibagi. | Ilustrasi bos (`illus`, `ilus-bos`), balon *Kasir cabang input sendiri ya* | — |
| 6:32–6:43 | `b3b` | Cara manual: file didownload, dikirim ke grup WA tiap cabang. Nanti balik tiga file: final, final revisi, final revisi dua. Isinya beda-beda. | Layar terbelah, sisi *Manual*: tiruan WhatsApp Web, `Pesanan.xlsx` dikirim ke tiga grup *Kasir Jakarta/Bandung/Yogya*; lalu tiga ikon `Pesanan_final.xlsx`, `Pesanan_final_rev.xlsx`, `Pesanan_final_rev2.xlsx` bertumpuk | — |
| 6:43–6:55 | `b3c` | Pake rumus, cara paling cepet: klik Share, aksesnya diubah jadi siapa aja yang punya link bisa edit. Kirim linknya. Satu menit, beres. | Sisi *Rumus* layar penuh: tombol **Share** → dialog: *General access* → *Anyone with the link* · *Editor* (disorot) → *Copy link* | — |
| 6:55–7:08 | `b3d` | Sepuluh menit kemudian, kasir Jakarta ditelepon Kafe Teras: kirimannya tanggal berapa? Dia buka file, liat kolom Kirim, terus... ngetik dua empat Desember. Di atas rumusnya. | `clock` *Kam 10.12*. Kursor kolaborator (label *Kasir Jakarta*, oranye) masuk ke D5, mengetik `24/12/2026`, Enter. Bilah rumus D5 kini teks biasa | — |
| 7:08–7:09 | **M2** | — | *Despicable Me, Minion "What?"* (utuh 1,02 dtk) | kaget |
| 7:09–7:23 | `b3e` | Tanggal yang tadi udah dibenerin, balik salah lagi. Dan ngga ada yang sadar, karena selnya keliatan biasa aja. Kalo berhenti di sini, ronde ini punya cara manual. | D5 `24/12/2026` koral; kilas kecil bab 1 (24 → 28) di sampingnya. Pil skor sebentar: `1 – 2?` (bertanda tanya, abu-abu) | teks: **24 lagi?** |
| 7:23–7:35 | `b3f` | Jadi, pertama: cari tau apa yang berubah. Klik kanan di sel itu, liat riwayat edit. Keliatan siapa yang ngubah, jam berapa, sama isi sebelumnya. | Klik kanan D5 → **Show edit history** → kotak riwayat: *Kasir Jakarta · 10.12*, isi lama `=WORKDAY(B5; C5; Libur!$A$2:$A$26)` | — |
| 7:35–7:46 | `b3g` | Kalo yang rusak banyak, buka riwayat versi. Tiap orang punya warna sendiri. Pilih versi sebelum jam sepuluh, pulihin. Rumusnya balik. | **File → Version history → See version history**: daftar versi di kanan, perubahan kasir berwarna oranye; versi *09.58* → **Restore this version** → D5 kembali 28/12 | teks: **Riwayat versi** |
| 7:46–7:58 | `b3h` | Sekarang yang beneran nyelesain masalah: atur siapa boleh apa. Di Share ada tiga peran. Viewer cuma liat. Commenter bisa ninggalin komen. Editor bisa ngubah. | Dialog Share, menu peran terbuka: *Viewer · Commenter · Editor* menyala bergantian | teks: **Viewer · Commenter · Editor** |
| 7:58–8:10 | `b3i` | Link-nya juga jangan dibuka buat semua orang. Balikin ke terbatas, terus undang email kasirnya satu-satu, sebagai Editor. Mereka emang harus ngisi data. | *General access* → **Restricted**; tiga email `kasir.jakarta@…`, `kasir.bandung@…`, `kasir.yogya@…` (fiktif) ditambahkan sebagai *Editor* | — |
| 8:10–8:21 | `b3j` | Tapi Editor bisa ngubah semuanya, termasuk rumus. Jadi kolom rumusnya dikunci. Blok kolom Kirim sama Sisa, buka Data, terus proteksi range. | Blok `D2:E100` → **Data → Protect sheets and ranges** → panel kanan | `panah` (chevron) di menu Data |
| 8:21–8:35 | `b3k` | Ada dua pilihan. Cuma kasih peringatan: orang masih bisa ngedit, tapi ditanya dulu, yakin? Atau dibatasi: cuma orang tertentu yang boleh. Buat kolom rumus, pilih dibatasi, cuma kamu. | Dialog izin: *Show a warning when editing this range* vs *Restrict who can edit this range* → *Only you* | teks: **Peringatan vs dibatasi** |
| 8:35–8:45 | `b3l` | Sebagai pemilik file, kamu tetep bisa ngedit. Pemilik ngga bisa dikunci. Jadi jangan pernah jadiin kasir pemilik file. | Pil kecil *Owner* di samping akun sendiri; ikon gembok | — |
| 8:45–9:03 | `b3m` | Satu lagi yang sering kelewat. Kasir bakal nambah baris, jadi rumusnya ditarik duluan sampe baris seratus. Tapi baris kosong malah keluar tanggal tahun delapan belas sembilan sembilan. Bungkus pake IF: kalo nama pelanggannya kosong, biarin kosong. | Isi-seret D5 → D100: baris 6 ke bawah berisi `30/12/1899` (kilas). Rumus dibungkus `=IF($A2=""; ""; WORKDAY(...))` → baris kosong bersih | teks: **Baris kosong? IF** |
| 9:03–9:17 | `b3n` | Bonus, kalo tiap cabang pengen file sendiri. Kantor pusat narik datanya pake IMPORTRANGE. Pertama kali dipake, keluar error minta izin. Klik izinkan, sekali aja, datanya masuk. | File `Pusat`: `=IMPORTRANGE("…/Pesanan Bandung"; "Pesanan!A:E")` → `#REF!` + tombol **Allow access** → data masuk | teks: **IMPORTRANGE · izinkan sekali** |

### Cek hasil (±36 dtk)

| Waktu | Kunci | Narasi | Visual | Meme / teks |
|---|---|---|---|---|
| 9:17–9:24 | `c1` | Sorenya, kasir tiga cabang mulai ngisi. Tanggal kirimnya keisi sendiri, tanggal merahnya udah dilompatin. | `clock` *Kam 16.00*. Kursor *Kasir Bandung* mengisi A6:C6; D6 langsung **22/12/2026**. Dua baris lagi → 23/12 dan **29/12** | — |
| 9:24–9:30 | `c2` | Kasir Jakarta nyoba lagi ngetik di kolom Kirim. Ditolak. Rumusnya aman. | Kursor *Kasir Jakarta* klik D5, mengetik → dialog proteksi Sheets, D5 tetap 28/12 | teks: **Dikunci** |
| 9:30–9:40 | `c3` | Member baru ditempel di bawah, langsung rapi. Ditempel tiga, tapi member unik cuma nambah dua. Siti ternyata udah ada. | Tab `Member`: 3 baris ditempel (`sheet.paste`), C/D/E terisi; G3 bergulir 7 → **9**; baris 3 dan 10 butter, garis penghubung | teks: **+3 baris, +2 member** |
| 9:40–9:51 | `c4` | Sementara cara manual masih ngegabungin tiga file. Skor akhir: tiga kosong. Dua jam empat puluh menit, lawan empat belas menit. | Layar terbelah: sisi *Manual* dua jendela file dengan Kafe Teras berbeda (24/12 vs 28/12). Pil skor `0 – 3`, timer akhir `02:40:00` vs `00:14:00` | teks: **0 – 3** |
| 9:51–9:53 | **M3** | — | *Despicable Me, Minions cheer* (potongan 0–2,5 dtk) | sorak |

### Rangkuman dan CTA (±52 dtk)

| Waktu | Kunci | Narasi | Visual | Meme / teks |
|---|---|---|---|---|
| 9:53–10:04 | `s1` | Tapi inget, ronde tiga hampir lepas. Rumus doang ngga cukup. File yang bagus itu benar, cepat, dan ngga gampang dirusak. | Latar krem, tiga kata di tengah: *benar* · *cepat* · *ngga bisa dirusak* | teks: **Benar · cepat · aman** |
| 10:04–10:18 | `s2` | Jadi: tanggal merah diketik sekali di tab Libur, sisanya WORKDAY sama NETWORKDAYS, rentangnya dikunci pake dolar. Nomor HP: buang yang bukan angka, jadiin teks dulu, seragamin enam dua. | Tiga kartu pastel; *Tanggal* lalu *Teks* menyala, masing-masing dengan `code` rumusnya | — |
| 10:18–10:27 | `s3` | Kerja tim: kasih peran yang pas, kunci kolom rumus, dan kalo ada yang rusak, buka riwayat versi. | Kartu *Kerja tim* + ikon gembok dan jam | — |
| 10:27–10:45 | `cta` | Dan sama ini, Level satu resmi tamat. Kamu selama ini masih pake cara manual yang mana? Terus kerja di bagian apa: HR, keuangan, sales, gudang, guru, atau data analyst? Tulis di komen. Subscribe, sampai jumpa! | Tiga kartu Long 1–3 menyatu jadi *Fondasi Kerja ✓*; enam ikon jalur muncul saat disebut; *Subscribe* + Lottie `lonceng` | teks: **Masih manual yang mana?** |

**Urutan pangkas** bila hasil TTS lebih dari ±12 menit (masing-masing ±10–20 dtk):
1. Buang `b3n` (IMPORTRANGE); isinya pindah ke deskripsi.
2. Buang `b1m` (bonus EOMONTH, EDATE, DATEDIF); sudah ada di Reels L1-7.
3. Singkat `b1k` (WORKDAY.INTL) jadi satu kalimat, kode tujuh angka cukup di layar.
4. Buang catatan PROPER di `b2d` ("PT ABC") dan `b2l` (UNIQUE peka huruf).

## Catatan durasi

Narasi 51 potongan, **1.217 kata** (dihitung skrip 29 Nov 2026), totalnya **±10:45**. Waktu di tabel adegan memakai ±2 kata/dtk + jeda 0,5 dtk per potongan + durasi meme + 2 dtk per kartu bab. Di Long 2, Achird ±6% lebih pelan dari perkiraan semacam ini, jadi hasil TTS kemungkinan **±11:25**. Draf 1 (1.442 kata, 12:46) jadi lebih pendek ±2 menit karena bagian cerita dipangkas; penjelasan rumusnya sama. Bila ingin ±12–13 menit seperti target long, kandidat tambahan: contoh kode weekend lain di `b1k` (`"1000001"`, libur Senin dan Minggu), CHAR(160) untuk TRIM yang tidak ngefek di `b2d`, dan mode peringatan dicoba sungguhan di `b3k`.

## Meme

Tiga sisipan, hanya di momen emosi terkuat dan **tidak ada di hook**, supaya penonton dari pencarian langsung dapat materinya. *75 Years Later* dan *Minion "What?"* belum pernah dipakai di seri Sheets; *Minions cheer* sudah tampil di L1-7.

| # | Setelah kalimat | Klip (`naskah/meme/`) | Durasi | Suasana |
|---|---|---|---|---|
| M1 | "Tapi kalo member-nya tiga ratus..." | `vlipsy-spongebob-squarepants-75-years-later-832wlvF7.mp4` | 1,81 dtk (utuh) | lama banget |
| M2 | "...ngetik dua empat Desember. Di atas rumusnya." | `vlipsy-despicable-me-minion-what-YRACEXgM.mp4` | 1,02 dtk (utuh) | kaget, file rusak |
| M3 | "...Dua jam empat puluh menit, lawan empat belas menit." | `vlipsy-despicable-me-minions-cheer-Ox7XRguT.mp4` | 2,5 dtk (potongan 0–2,5, sama dengan L1-7) | sorak |

Rehook `#VALUE!` di bab 2 sengaja tanpa meme, karena M1 baru tayang sekitar satu menit sebelumnya.

Tampilannya sama dengan Long 2: latar hitam, klip landscape di tengah (±1440 px lebar, tidak dipaksa penuh layar), tanpa tulisan, subtitle, transisi, atau SFX. Watermark Vlipsy dipangkas. Suaranya disetel 1 dB di bawah narasi, lalu ikut masterisasi. Tambahkan `years75` dan `what` ke `scripts/meme.mjs`; `cheer` sudah ada.

**Peringatan YouTube:** ketiga klip berasal dari film/serial (Nickelodeon, Illumination), jadi bisa kena Content ID di YouTube. Akibatnya monetisasi bisa dialihkan ke pemilik hak, atau suaranya dibisukan. Sumber klip ditulis di deskripsi. Cadangan dari kreator: M2 → *Explosion* (Jos Bantes), M3 → *Azonto Ghost "Oh my God, wow"*. M1 tidak punya cadangan yang suasananya pas; bisa diganti timer *Manual* yang berputar cepat dengan SFX jam.

## Cek fakta

Klaim yang sudah dicek di naskah L1-7 dan L1-8 (WORKDAY, NETWORKDAYS inklusif, kode WORKDAY.INTL, SKB 2026, TRIM, PROPER, REGEXREPLACE hanya teks, `&""`, wa.me, UNIQUE peka huruf) tidak diulang di sini. Yang baru di Long 3:

| Klaim / adegan | Status | Catatan |
|---|---|---|
| 17/12/2026 = angka seri 46.373 | ✅ | 1/1/2026 = 46.023, ditambah 350 hari. Uji di `test/manualvsrumus.test.ts` dengan mesin tanggal |
| Hasil WORKDAY yang belum diformat tampil sebagai angka seri | 🟡 | Sudah tercatat di L1-7; Sheets kadang memformat otomatis. Kilasan `b1j` tetap berlaku untuk EOMONTH/EDATE |
| Tanggal teks di argumen WORKDAY memberi `#VALUE!` | 🟡 | Tergantung bentuk teksnya: teks yang bisa dibaca sebagai tanggal kadang diubah otomatis. Contoh di video memakai teks yang jelas bukan tanggal (mis. diawali apostrof). Cek sekali |
| Dialog Share: *General access* → *Restricted* / *Anyone with the link*, peran *Viewer / Commenter / Editor* | ✅ | Label dialog Share Google Drive/Sheets saat ini |
| Klik kanan sel → *Show edit history* menampilkan siapa, kapan, dan isi sebelumnya | ✅ / 🟡 | Fitur ada di Sheets. Cek apakah isi lama berupa rumus tampil sebagai rumus atau sebagai nilai; tiruan mengikuti hasil cek |
| *File → Version history → See version history*: perubahan tiap editor berwarna, *Restore this version* | ✅ | Pintasan Ctrl+Alt+Shift+H |
| *Data → Protect sheets and ranges*: *Show a warning when editing this range* vs *Restrict who can edit this range* | ✅ | Sudah dicek di naskah L1-8 ([Zapier](https://zapier.com/blog/how-to-lock-cells-google-sheets)) |
| Pemilik file selalu bisa mengedit range yang dilindungi | ✅ | Sudah dicek di naskah L1-8 |
| Teks peringatan saat mengedit sel yang dilindungi | 🟡 | Perkiraan: *"You are trying to edit a protected cell or object. Please contact the spreadsheet owner to remove protection if you need to edit."* Cek kata-katanya sekali |
| Rumus yang ditarik ke baris kosong: `WORKDAY(kosong; kosong; …)` → 30/12/1899 | 🟡 | Kosong dibaca 0 (= 30/12/1899, hari Sabtu). Hasil persisnya (tanggal 1899, `#NUM!`, atau tanggal lain) **harus dicek**. Bila berbeda, narasi `b3m` disesuaikan ("keluar tanggal aneh" / "keluar error"). `IF($A2="";"";…)` tetap jadi solusinya |
| IMPORTRANGE pertama kali memberi `#REF!` dengan tombol *Allow access* | ✅ | Izin cukup sekali per pasangan file |
| Mengunduh file sebagai .xlsx dan mengirim lewat WA membuat beberapa salinan yang tidak sinkron | ✅ | Dasar "hampir lepas" di bab 3 |
| Waktu manual 2 jam 40 menit vs rumus 14 menit | ⚠️ jujur | **Ilustrasi**, bukan hasil uji. Di video timer ditandai *ilustrasi*, dan di deskripsi ditulis "waktu di video ilustrasi" |

## Kebutuhan produksi (bila naskah disetujui)

- **Slug** usul `ManualVsRumus`, `formats: ['16x9']`, `layoutCheck: true`, `clock: 'Kam 09.00'`. Pola dan helper dari `src/episodes/laporan/` (`T(adegan, kata)`, `PAD`, `chapter`, `illus`, meme landscape). Tanpa pembuka desktop.
- **Baru: layar terbelah.** Dua jendela Chrome setengah layar dengan label *Manual*/*Rumus*, pil timer (waktu ilustrasi), pil skor kecil, dan transisi dari layar terbelah ke layar penuh sisi *Rumus*. Tes tata letak: subtitle dan kartu pastel tidak menutup sel penting di setengah layar.
- **Baru: tur hasil akhir** di hook (`h1`): file jadi tampil di detik 0, dengan tiga sorotan cepat (kalender mini, klik *Chat* → WhatsApp Web, gembok proteksi). Butuh state akhir file sudah siap di awal video, lalu di-reset ke data mentah saat bab 1 mulai.
- **Baru: kolaborator.** Kursor kedua dengan label dan warna (*Kasir Jakarta*, *Kasir Bandung*) yang mengetik di sel, seperti kursor multi-user Sheets.
- **Baru di Sheets:** dialog Share (peran, *General access*, tambah email), kotak *Show edit history*, panel *Version history* (daftar versi + warna editor + *Restore*), panel *Protected sheets and ranges* (dua pilihan izin), dialog peringatan proteksi, `#REF!` IMPORTRANGE dengan tombol *Allow access*, format *Number ↔ Date* di sel.
- **Dipakai ulang:** mesin tanggal + `LIBUR_2026` + `PESANAN` (HariKerja), mesin teks + `MEMBER` + WaWeb (Teks), `sheet.datepick`, `fxparts` (kartu rumus dua baris), `sheet.type {from}`, `sheet.tip`, `sheet.paste`, `sheet.addtab`, `goTab`, `clock`, Lottie `panah`, `lonceng`.
- **Mesin rumus:** `IF` dengan `""`, `IMPORTRANGE` (cukup tiruan: nilai dari tab lain di file `Pusat`), angka seri tanggal ditampilkan sebagai Number.
- **Uji (`test/manualvsrumus.test.ts`):** angka benang merah (46.373; 28/12 dan 29/12; 1, 5, 7, 6; 8 → 7 → 9), tiga pesanan sore, baris kosong dengan `IF`, hanya D4/D5 berubah, meme polos, tata letak layar terbelah.
- **Render panjang:** `node scripts/render.mjs ManualVsRumus 16x9 --chunks 12`, bab dari `vo.json`.

## Catatan suara (Achird)

- `style` dan `phases` dari `src/episodes/laporan/voice.json`, `medium` "YouTube tutorial, relaxed and unhurried". Di bagian skor, nada sedikit seperti komentator (lebih cepat, bersemangat), lalu kembali sabar saat menjelaskan.
- Pelafalan (fonetik di `delivery`, bukan di narasi):
  - WORKDAY "werk-dei", WORKDAY titik INTL "werk-dei titik in-tel", NETWORKDAYS "net-werk-deis", EOMONTH "i-o-mans", EDATE "i-deit", DATEDIF "deit-dif";
  - TRIM, PROPER "pro-per", REGEXREPLACE "re-jeks ri-pleis", REGEX "re-jeks", HYPERLINK "hai-per-link", UNIQUE "yu-nik", wa.me "we-a titik mi", IMPORTRANGE "im-port-reinj", IF "if";
  - Share "syer", Viewer "vyu-er", Commenter "ko-men-ter", Editor "e-di-tor";
  - "dolar"; "A3 sampe A27" dibaca "a tiga sampe a dua puluh tujuh"; "backslash D besar".
- Angka diucapkan sebagai kata; subtitle menampilkannya sebagai digit (`subWords`): "dua empat" → 24, "empat puluh enam ribu tiga ratus tujuh puluh tiga" → 46.373, "tiga kosong" → 3–0.
- Nada per fase:
  - hook: percaya diri dan langsung, seperti memamerkan hasil (`h1`); mengajak dan cepat di `h2`;
  - bab: sabar dan jelas saat menjelaskan; sisi manual dibacakan dengan iba, bukan mengejek; kaget di "lho, dua baris error?"; komentator di tiap skor; menggoda di "Tunggu dulu" (`b2skor`);
  - `b3d`: bercerita menegangkan, melambat di "Di atas rumusnya." (M2);
  - cek hasil: puas di `c2`, megah di `c4` (M3);
  - rangkuman tenang dan bijak di `s1`; CTA hangat, bercanda di "masih pake cara manual yang mana?".

## Judul dan deskripsi YouTube (final, 29 Nov 2026, mengikuti *Kriteria long* di path-belajar-sheets.md)

**Judul (rekomendasi, revisi user 29 Nov: tiga topik yang dijejer di judul terasa tidak nyambung):** 3 Kerjaan Admin yang Masih Manual (Padahal Google Sheets Bisa Otomatis)

Satu payung "kerjaan admin yang masih manual" menyatukan tanggal, nomor WA, dan kerja tim, dan sama dengan pertanyaan CTA video ("masih pake cara manual yang mana?"). Kata kunci per topik ditaruh di bab dan deskripsi, bukan dijejer di judul.

Cadangan:
- Stop Hitung Hari Kerja Pakai Kalender! Google Sheets Bisa Otomatis (satu topik utama; bab 2 dan 3 jadi bonus di bab)
- Manual vs Rumus: Kerjaan Admin di Google Sheets yang Harusnya Otomatis

Angka 2 jam 40 menit vs 14 menit tidak dipakai di judul atau thumbnail karena hanya ilustrasi (di video diberi label, di judul tidak bisa).

**Thumbnail:** kiri peach berlabel MANUAL, sel `24/12` dicoret koral; kanan mint berlabel RUMUS, sel `28/12` dengan centang hijau; tulisan besar "MASIH MANUAL?". Tanpa emoji.

**Deskripsi** (tanpa contekan rumus, permintaan user 29 Nov; tanpa karakter `<` `>` karena ditolak YouTube):

```
Hitung hari kerja otomatis yang ngelompatin tanggal merah dan cuti bersama 2026, rapikan nomor HP hasil copy-paste jadi link WhatsApp, dan bagi file Google Sheets ke tim tanpa rumusnya rusak. Tiap bagian dibandingin sama cara manual.

0:00 Hasil akhir: 3 hal yang kita bikin
0:25 Tanggal kirim otomatis (WORKDAY, NETWORKDAYS)
3:36 Rapiin nomor HP + link WA (TRIM, REGEXREPLACE)
6:36 Bagi file ke tim tanpa rusak (Share, proteksi, riwayat versi)
9:23 Cek hasil
10:04 Rangkuman

Daftar libur nasional dan cuti bersama 2026 diambil dari SKB 3 Menteri (setneg.go.id).

Seri Fondasi Kerja Google Sheets, bagian terakhir Level 1:
Long 1: Sheet Input Anti-Salah
Long 2: Dari Data ke Laporan

Semua data, nama, dan nomor di video fiktif. Waktu manual vs rumus di video adalah ilustrasi.
Meme: SpongeBob SquarePants (Nickelodeon), Despicable Me (Illumination), via Vlipsy.

#GoogleSheets #Spreadsheet #AdminKantor
```

Tambahkan tautan Long 1 dan Long 2 setelah judulnya di deskripsi, dan pasang keduanya di end screen. Bila ada file contoh yang bisa disalin (File > Make a copy), taruh tautannya di baris kedua deskripsi.

## Yang perlu Anda putuskan saat review

1. **Hook tur hasil akhir ±25 dtk**, tanpa cerita bos dan tanpa meme. Sudah cukup to the point, atau mau lebih pendek lagi (cukup `h1`, langsung bab 1)?
2. **Skor 0–3** dengan ronde 3 "hampir lepas" (pil `1 – 2?` sebentar saat rumus ketimpa). Dipertahankan, atau skor/timer dibuang sama sekali dan cara manual cukup jadi pembanding tanpa angka?
3. **Ronde 3 berisi materi baru** (Share, riwayat edit, riwayat versi, proteksi, IF untuk baris kosong, IMPORTRANGE). Mau dibuat Reels pendek "kunci kolom rumus" dulu sebagai teaser, atau langsung long?
4. **Durasi ±10:45** (hasil TTS kemungkinan ±11:25), lebih pendek dari Long 2 (15:26) karena bagian cerita dipangkas. Sudah pas, atau tambahkan tiga kandidat di *Catatan durasi* supaya jadi ±12 menit?
5. **Meme:** tiga klip film/serial (risiko Content ID), atau pakai cadangan meme kreator?
6. **Judul:** pilih salah satu dari tiga draf, atau gabungan.
