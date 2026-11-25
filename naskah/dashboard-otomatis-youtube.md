# Naskah: Dashboard Konten dari Nol sampai Terkirim Otomatis (YouTube, landscape)

Status: **video dibuat** (episode `Otomatis`, `src/episodes/otomatis/`, composition `Otomatis-16x9`). Naskah ini dihasilkan dari `voice.json` + `vo.json` (satu sumber: kalau narasi diubah, buat ulang suara lalu naskah ini).

- **Format:** 16:9 (1920×1080) saja. Subtitle semua ucapan (≤ 6 kata per baris), musik loop Fresh Dynamics milik user diturunkan saat suara.
- **Isi:** 38 adegan, 1089 kata, ±9.0 menit suara (tempo 1,04), total video lihat `out/otomatis-16x9.mp4`.
- **Hook:** visual saja (notifikasi macOS + email datang sendiri + PDF terbuka), teks layar hanya "Tanpa kirim manual" dan "Dari nol!".
- **Suara:** Gemini Live, Achird, gaya dasar "upbeat, bright, energetic" + catatan sutradara (`delivery`) per adegan. Catatan itu tidak dibaca keras (transkrip tiap adegan diperiksa ≥ 90% cocok).

## Bab untuk deskripsi YouTube

```
0:00 Hook
0:13 Peta jalan: 5 langkah
0:31 Data dari nol
1:34 Dashboard: dropdown, SUMIFS, kartu angka
3:13 Grafik, 5 postingan teratas, dan merapikan
4:46 Template laporan di Google Docs
5:17 Apps Script: kode pengirim email
6:53 Jalankan, beri izin, email terkirim
7:37 Jadwal tiap Senin
8:43 Catatan dan rangkuman
```

## Narasi per adegan

| Adegan | Dtk | Narasi | Arahan suara (tidak dibaca) |
|---|---|---|---|
| `hook` | 12.3 | Senin pagi. Kamu belum buka laptop... tapi dashboard sudah masuk inbox tim! Tada! Bukan sulap. Dan hari ini, kamu bikin sendiri. Dari nol! | Excited and quick, like announcing great news to a friend; big smile in the voice, a dramatic beat after 'Tada!', then warm and confident. |
| `peta` | 18.1 | Rencananya lima langkah. Satu, siapkan data. Dua, bikin dashboard-nya. Tiga, susun laporan di Docs. Empat, tulis skrip yang mengirim email. Dan lima, pasang jadwal, supaya semuanya jalan sendiri. Santai, kita pelan-pelan. Yuk, mulai! | Bright, upbeat and brisk, laying out a fun plan; a little rise on each step, a cheerful 'Yuk, mulai!' at the end. |
| `d1` | 15.6 | Langkah pertama: data. Ini Google Sheets yang masih kosong. Tab-nya kita namai Data, karena di sinilah semua postingan tim disimpan. Brand kita hari ini? Kopi Senja. Fiktif ya, tapi datanya bisa kamu ganti dengan punyamu sendiri. | Upbeat and confident, like starting a new chapter of a tutorial; a clear lift on 'data'. |
| `d2` | 13.2 | Aturan emasnya cuma satu: satu baris, satu postingan. Jadi kolomnya begini: tanggal, minggu, format, judul, jangkauan, dan interaksi. Ketik dulu judul kolomnya. | Friendly and curious, like sharing a favourite rule; steady pace, strong stress on 'satu baris, satu postingan'. |
| `d3` | 16.1 | Sekarang isinya. Tempel data postingan kamu di sini... Nah, ini dia! Enam puluh baris, delapan minggu penuh. Lihat, tidak ada warna-warni, tidak ada rumus. Cuma data yang polos dan jujur. | Building excitement, then a delighted reveal on 'Nah, ini dia!', then relaxed and satisfied. |
| `d4` | 16.3 | Satu trik kecil yang berguna: ubah jadi tabel. Klik Format, lalu Convert to table. Sekarang datamu punya header yang rapi dan filter bawaan. Dan karena rumus kita nanti membaca kolom penuh, data baru yang kamu tambah di bawah otomatis ikut terhitung. | Friendly and helpful, like sharing a handy trick; clear and steady, a smile on the last sentence. |
| `k1` | 14.9 | Langkah kedua: dashboard. Kita bikin tab baru dan namai Dashboard. Prinsipnya penting banget: tab ini tidak pernah menyimpan data. Dia cuma membaca dari tab Data. Jadi tidak ada yang boleh diketik di sini, kecuali dua pilihan di atas. | Upbeat and confident, opening a new chapter; serious emphasis on 'tidak pernah menyimpan data'. |
| `k2` | 13.8 | Dua pilihan itu: minggu, dan format. Kita buat jadi dropdown supaya tim tinggal klik. Caranya: klik selnya, buka menu Data, pilih Data validation, lalu pilih Dropdown dan isi daftarnya. Gampang, kan? | Friendly and encouraging, walking through the menu step by step, light playful lift on 'Gampang, kan?'. |
| `k3` | 17.1 | Sekarang rumus andalan kita: SUMIFS. Dia menjumlahkan jangkauan, tapi hanya untuk baris yang minggunya sama dengan pilihan kita. Dan kalau formatnya Semua, kita pakai tanda bintang, artinya format apa saja. Ketik, tekan Enter... dan angkanya muncul! | Curious and focused, then a thrilled lift when the number appears ('dan angkanya muncul!'). |
| `k3b` | 16.2 | Kalau dibedah, SUMIFS punya tiga bagian. Pertama, kolom yang dijumlahkan: jangkauan. Kedua, syarat minggu: samakan dengan pilihan di sel C tiga. Ketiga, syarat format: samakan dengan kriteria tadi. Satu rumus, dua syarat. | Clear and patient like a good teacher, counting the three parts with a steady rhythm, a friendly smile on 'Satu rumus, dua syarat'. |
| `k4` | 15.4 | Angka tanpa pembanding itu seperti sayur tanpa garam. Jadi kita hitung juga minggu lalu, yaitu minggu dikurangi satu. Lalu interaksi, dengan cara yang sama. Dan tingkat interaksi? Tinggal interaksi dibagi jangkauan. | Playful and wise, a smile on the salt joke, then clear and steady for the formulas. |
| `k5` | 18.9 | Biar enak dilihat, jadikan kartu. Klik Insert, lalu Chart, dan ganti jenisnya menjadi Scorecard. Pilih angkanya, tambahkan pembanding dari minggu lalu. Satu kartu untuk jangkauan, satu untuk interaksi, satu untuk tingkat interaksi. Lihat? Naik atau turun, langsung kelihatan. | Building excitement as the cards appear, a delighted 'Lihat?' and a satisfied finish. |
| `g1` | 14.6 | Soal grafik, cukup dua. Setiap grafik harus menjawab satu pertanyaan. Pertanyaan pertama: jangkauan kita naik atau turun? Siapkan tabel kecil per minggu, lalu Insert, Chart, dan pilih Line chart. | Upbeat and decisive, strong stress on 'cukup dua', curious lift on the question. |
| `g2` | 16.0 | Pertanyaan kedua: format mana yang paling disukai? Cocoknya grafik batang. Satu batang untuk tiap format: Reels, Carousel, Foto, dan Story. Sekali lihat, kamu tahu mana yang layak diulang. | Friendly and curious, a rhetorical question lift, then a satisfied tone on the payoff. |
| `g3` | 16.2 | Berikutnya, lima postingan teratas. Rumusnya agak panjang, tapi tenang, tinggal salin. FILTER menyaring minggu dan format pilihan kita, lalu SORTN mengambil lima dengan interaksi tertinggi. Dan lihat, tabelnya langsung terisi! | Reassuring about the long formula ('tenang, tinggal salin'), then a delighted tone when the table fills. |
| `g4` | 12.9 | Soal warna, hemat saja. Satu warna utama, dan hijau atau merah hanya untuk naik dan turun. Pilih pastel yang lembut, supaya yang bersinar angkanya, bukan warnanya. | Calm, stylish and slightly slower, like a design tip; a smile on the last clause. |
| `g5` | 11.6 | Terakhir, rapikan. Buka View, Show, lalu matikan Gridlines. Garis-garis kisi itu hilang, dan tiba-tiba dashboard-nya kelihatan seperti produk jadi. | Friendly and quick for the steps, then amazed and delighted at the before-and-after. |
| `g6` | 13.5 | Dan sekarang bagian serunya! Ganti minggunya ke sebelas, ganti formatnya ke Reels... dan semuanya ikut berubah. Kartu, grafik, sampai lima teratas. Satu halaman, banyak jawaban. | Very excited, like unveiling the best part, quick and playful, then a satisfied wrap-up. |
| `l1` | 19.2 | Langkah ketiga: laporan. Buka Google Docs dan bikin template. Judul laporan, lalu tiga baris: jangkauan, interaksi, dan tingkat interaksi. Tapi lihat, angkanya belum angka. Kita tulis kurung kurawal ganda, lalu nama kolomnya. Ini namanya placeholder, dan nanti skrip kita yang mengisinya. | Upbeat opening of a new chapter, then patient and clear while explaining the placeholder idea, a smile on 'nanti skrip kita yang mengisinya'. |
| `l2` | 11.2 | Satu hal lagi: salin ID dokumen ini dari alamat URL-nya, yaitu deretan huruf dan angka di antara d dan edit. Kita butuh ID itu sebentar lagi. | Helpful and clear, like a quick reminder. |
| `s1` | 13.8 | Langkah keempat: skripnya. Kembali ke Google Sheets, klik Extensions, lalu Apps Script. Tab baru terbuka, dan ini editor kodenya. Jangan takut, kodenya pendek dan kita bahas pelan-pelan. | Upbeat chapter opening, reassuring and friendly on 'Jangan takut'. |
| `s2` | 10.7 | Di paling atas ada dua konstanta. Pertama, penerima email. Boleh banyak, tinggal pisahkan dengan koma. Kedua, ID template Docs yang tadi kita salin. | Friendly and curious, steady pace, gentle emphasis on 'boleh banyak'. |
| `s3` | 17.4 | Fungsi pertama: ambil angka. Dia membuka tab Dashboard, lalu membaca angka persis seperti yang tampil di layar. Minggu, jangkauan, interaksi, tingkat interaksi, dan lima postingan teratas. Terakhir, dia memanggil si pencari grafik. | Clear and engaged, like explaining a favourite function; building a little at the end to hand over to the next function. |
| `s4` | 12.7 | Pencari grafik ini sederhana. Dia memeriksa semua grafik di sheet, memilih yang judulnya cocok, lalu mengubahnya jadi gambar PNG. Gambar inilah yang nanti menempel di email. | Light and curious, a small smile on 'sederhana'. |
| `s5` | 20.1 | Sekarang laporannya. Fungsi ganti menukar placeholder dengan angka. Lalu buat laporan menyalin template, mengganti keempat placeholder, menambahkan grafik dan tabel lima teratas, menyimpannya, dan mengubahnya jadi PDF. Salinan dokumennya dibuang, jadi Drive tetap bersih. | Energetic and clear, ticking off the steps one by one, a small satisfied smile on 'Drive tetap bersih'. |
| `s6` | 19.5 | Dan ini bintangnya: kirim dashboard. Dia panggil ambil angka, buat laporan, lalu merangkai isi email: judul, tiga angka, dan gambar grafik. Terakhir, MailApp mengirimnya, lengkap dengan PDF di lampiran. Tips dari aku: coba kirim ke dirimu sendiri dulu. | Excited, presenting the star of the show ('Dan ini bintangnya'), then friendly and helpful on the tip. |
| `s7` | 5.5 | Saatnya uji coba! Pilih fungsi kirim dashboard di sini, lalu klik Run. | Energetic and encouraging, like counting down to a test run, a thrilled lift on 'Run!'. |
| `s8` | 16.2 | Nah, muncul permintaan izin. Tenang, ini normal. Klik Review permissions, pilih akunmu, lalu Allow. Skrip memang perlu izin untuk membaca sheet, membuat dokumen, dan mengirim email. Ingat ini baik-baik, karena nanti penting banget. | Reassuring first ('Tenang, ini normal'), then warm and serious with a stress on 'penting banget'. |
| `s9` | 17.7 | Eksekusi selesai! Sekarang cek inbox... ada! Grafiknya langsung tampil di badan email, dan laporan PDF-nya menempel di lampiran. Kita buka... angka, grafik, dan lima postingan teratas, semuanya terisi sendiri. Keren, kan? | Thrilled and delighted, a wide pitch rise on 'ada!', then proud and satisfied on 'Keren, kan?'. |
| `j1` | 7.5 | Tapi tadi kita masih menekan Run sendiri. Padahal tujuan kita kan tanpa tangan. Langkah kelima: jadwal. | Playful, a teasing 'tapi...', then upbeat opening of the last chapter. |
| `j2` | 15.7 | Fungsi pasang jadwal membuat sebuah pemicu. Untuk fungsi kirim dashboard, berbasis waktu, tiap hari Senin, pukul delapan. Perhatikan: pemicunya jalan sekitar jam itu, jadi bisa bergeser sedikit dalam satu jam. | Clear and friendly, steady pace, a gentle note of caution on the last sentence. |
| `j3` | 16.4 | Pilih fungsi pasang jadwal, lalu Run. Cukup sekali! Buka halaman Triggers, dan pemicunya sudah terpasang. Ingat izin tadi? Itulah kenapa kita menjalankan kirim dashboard secara manual lebih dulu: jadwal tidak bisa meminta izin sendiri. | Encouraging, then warm and serious on the permission reminder, stress on 'tidak bisa meminta izin sendiri'. |
| `j4` | 10.1 | Sekarang kita lompat ke Senin pagi. Jam delapan lewat sedikit... dan lihat! Email dashboard masuk sendiri. Tidak ada yang menekan apa pun. | Dramatic and fun, like a time-lapse narrator, then genuinely delighted on 'lihat!', a proud smile on the last sentence. |
| `j5` | 12.8 | Mau ganti hari atau jamnya? Gampang. Ubah MONDAY jadi hari lain, atau angka delapan jadi jam pilihanmu. Dan kalau suatu hari mau berhenti, hapus saja pemicunya dari halaman Triggers. | Friendly and helpful, quick and light, like a bonus tip; a smile on the last sentence. |
| `c1` | 12.3 | Satu catatan penting: penerima boleh banyak, tapi akun Gmail biasa dibatasi seratus penerima per hari. Kalau timmu lebih besar, itu saatnya pindah ke akun Google Workspace. | Warm and serious but friendly, like giving an important tip, slightly slower, stress on 'seratus penerima per hari'. |
| `r1` | 14.3 | Jadi, ini yang barusan kita bangun: data yang rapi, dashboard yang cuma membaca, laporan dari template, skrip yang mengirim, dan jadwal yang menjalankannya. Lima langkah, nol kirim manual. | Proud and satisfied, ticking off the list with a rising rhythm, a big smile on 'nol kirim manual'. |
| `jawaban` | 5.7 | Dashboard terbaik bukan yang paling sering dibuka. Tapi yang sampai ke orang yang butuh. | Calm, thoughtful and a little slower, a short pause before 'Tapi', warm and meaningful. |
| `cta` | 8.8 | Kalau video ini membantu, Subscribe ya! Masih banyak tips Sheets dan Apps Script berikutnya. Sampai jumpa, dan selamat Senin! | Warm and energetic, genuinely thankful, a cheerful sign-off. |

## Cek fakta

| Klaim di video | Status |
|---|---|
| Jenis grafik **Scorecard chart**, **Line chart**, **Column chart** lewat Insert > Chart | ✅ nama jenis grafik di Google Sheets |
| Dropdown lewat **Data > Data validation** (kriteria Dropdown) | ✅ nama menu; tampilan panelnya 🟡 perkiraan |
| **SUMIFS** dengan kriteria `"*"` (bintang = teks apa saja) | ✅ dokumentasi Google Sheets (wildcard) |
| **FILTER** + **SORTN** untuk lima teratas | ✅ fungsi ada; hasilnya dihitung mesin rumus proyek, bukan Sheets asli 🟡 |
| **View > Show > Gridlines**, **Format > Convert to table** | ✅ |
| **Extensions > Apps Script** | ✅ |
| `MailApp.sendEmail` dengan `htmlBody`, `inlineImages`, `attachments` | ✅ dokumentasi Apps Script |
| Akun Gmail biasa: 100 penerima/hari; Workspace lebih besar | ✅ halaman kuota Apps Script (sebut "akun biasa"; angka bisa berubah) |
| Pemicu `atHour(8)` berjalan sekitar jam itu (dalam rentang satu jam) | ✅ dokumentasi ScriptApp |
| Jadwal tidak bisa meminta izin sendiri → jalankan manual sekali | ✅ perilaku umum Apps Script (izin per proyek) |
| `getAs('image/png')` pada grafik sheet, `getOptions().get('title')` | 🟡 belum dijalankan di akun Google |
| `.onWeekDay(...)` tanpa `.everyWeeks(1)` | 🟡 belum diuji (skrip uji: `naskah/uji-akun-google.gs`) |
| Dialog izin, halaman Triggers, tampilan Gmail, panel Chart editor | 🟡 tiruan perkiraan, bukan tangkapan layar asli; peringatan "Google hasn't verified this app" tidak digambar |

Batas lain: data dan merek "Kopi Senja" fiktif; angka di video dihitung mesin rumus dari tab Data (tes `test/otomatis.test.ts` membuktikan hasil "dari nol" sama dengan dashboard jadi). Waktu kata subtitle diperkirakan (±0,5 dtk) karena TTS tidak memberi cap waktu kata.

## Cara membuat ulang

```powershell
node scripts/tts.mjs otomatis --only <adegan> --force   # ulangi satu adegan yang terdengar datar
node scripts/retime.mjs otomatis 1.04                    # tempo tanpa memanggil API
node scripts/render.mjs Otomatis 16x9 --chunks 8         # render berpotong (bisa dilanjutkan), master -14 LUFS
npx tsx scripts/chapters-otomatis.ts                     # bab untuk deskripsi YouTube
```
