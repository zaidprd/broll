# Analisis gaya teks kinetik Apple (dari materi referensi)

Sumber: `Template-Teks.ecproj` (36 comp, ekspresi animasi dibaca langsung), 9 video `preset-brand/*.mp4`,
dan 3 video REF (`REF-Intro`, `REF-List`, `REF-Carousel`). Pencarian web tidak menemukan spesifikasi resmi
Apple untuk teks kinetik, jadi semua angka di bawah berasal dari file-file itu, bukan dari dokumen Apple.

## Resep yang sama di semua gaya
- Font Inter Medium, tracking -30 sampai -45, warna teks `#F5F5F7`, latar hitam.
- Easing selalu ease-out-quart: `1 - (1 - t)^4`.
- Kata muncul dari abu `#6E6E73` / transparan menuju warna teks. Blur 6-7 px, naik 12-22 px.
- Kata kunci berwarna biru lalu memudar ke putih (sekitar 1,3 s sampai 2,5 s).
- Ukuran kecil: sekitar 60-70 px pada kanvas 1080 lebar. Teks adalah pelengkap video, bukan panggung.

## Katalog gaya
| # | Gaya | Gerakan (angka dari ekspresi) | Dipakai di |
|---|---|---|---|
| 1 | Kata berurutan (Apple-Ion) | 0,36 s per kata mulai 0,2 s; naik 16 px, blur 6; seluruh blok zoom turun 1,5 ke 1,05 | Text 04, judul Hero Gelap, Jendela Aplikasi |
| 2 | Caption akumulasi (Caption-Ion) | "Same idea new" muncul 0,4 s per kata, lalu kata kunci diganti: blur 7 ke 0, turun 14 px | belum ada |
| 3 | Fade murni (Italic Classic) | tiap kata opacity 0 ke 82-100% dalam 0,25-0,35 s, tanpa naik; kata kunci blur-in 0,25 ke 0,95 s | Text 01 |
| 4 | Drift sebanding ukuran (Italic Mix) | naik 0,24x ukuran, blur 0,08x ukuran, 0,45-0,6 s, jeda antar kata 0,35 s | Text 02, 03 |
| 5 | Kata tunggal | satu kata 0,45 s, fade 0,1 s, blur 7 ke 0 dalam 0,25 s, melayang naik 22 px | Text 05 |
| 6 | Scroll Ion | kata masuk bergantian 0,37 s; tiap kata biru lalu putih 0,4 s | Text 06 |
| 7 | Ikon Pops | ikon kecil muncul di tengah kalimat ("A [ikon] pops off") | belum ada |
| 8 | Campuran bobot ("Gemini Pro, serius") | kata kedua lebih kecil dan abu | Text 01-03 (lewat per kata) |
| 9 | Daftar kaca bernomor (REF-List) | baris kaca naik satu per satu, lencana biru bernomor, teks muncul mengikuti | Apple Ringkasan Langkah (versi besar) |
| 10 | Carousel + caption (REF-Carousel) | tiga kartu video, lencana biru di atas, caption di bawah: kata kunci biru lalu putih | belum ada |

## Tambahan yang kutulis di preset Apple (judul)
mask (naik dari balik garis), highlight (abu lalu menyala per kata), tracking (huruf renggang lalu merapat),
focus (blur besar jadi tajam), gradient (biru, ungu, oranye bergeser). Lima gaya ini adalah usulanku berdasarkan
praktik umum, bukan hasil bacaan dari file referensimu. Jadi buang atau ganti bila tidak cocok.

## Catatan penting
Semua referensi adalah overlay kecil di atas video (teks di atas atau bawah wajah, daftar kaca di sisi bawah).
Preset Apple 01-16 sekarang berupa panggung penuh dengan teks besar. Itu berbeda dari referensi.

## Temuan dari Pinterest (pencarian "apple kinetic typography text animation", 16 pin dilihat sebagai gambar diam)
Judul pin yang terlihat: "Make it you", "has a plan.", "Introducing", "Creator Studio", "Online", "Made by Google",
"Got [emoji] an idea?", "Take your design a...", "How will today change tomorrow?", "new era", "Big",
"DESIGN MOTION" bertumpuk, "improve" berputar, "Apple Style Text Animation in DEPTH", "everything" berulang.
Karena pin video hanya terlihat sebagai bingkai diam, gerakannya disimpulkan dari bingkai itu dan bisa meleset.

| Gaya di pin | Ciri yang terlihat | Status di preset |
|---|---|---|
| Ketik + kursor ("Make it you\|") | huruf muncul satu per satu, kursor berkedip | kind `type`, dipakai Tombol Glass, Toggle, Segmented |
| Gradien ("Online", "Made by Google") | isian teks biru, ungu, oranye bergeser | kind `gradient`, dipakai Hero Terang (baris kedua) |
| Sapuan blur horizontal ("new era") | kata masuk dari kiri dengan blur besar | kind `smear`, dipakai Kartu Metrik dan keluarga DataTitle |
| Kata berputar vertikal ("improve") | kata naik dari bawah dengan blur | kind `roll`, dipakai Jendela Aplikasi |
| Kata besar mendadak ("Big") | satu kata raksasa | kind `big`, dipakai Perbandingan dan Segmented |
| Ikon di tengah kalimat ("Got [emoji] an idea?") | chip kecil di dalam kalimat | belum ada (mirip Ikon-Pops) |
| Huruf berganti warna ("Creator Studio") | tiap huruf memutar warna Apple lalu mengendap | kind `colorcycle`, dipakai Toggle Switch. Kotak seleksi belum ada |
| Tumpukan berulang ("DESIGN MOTION") | salinan teks bertingkat | kind `stack`, dipakai Aliran Data. Marquee belum ada |
