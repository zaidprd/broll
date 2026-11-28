# ZAID PRD Motion Engine

Aplikasi **local-first** berbasis Remotion untuk membuat motion graphics video tentang AI, teknologi, automation, aplikasi, dan tutorial.

Bukan hanya kinetic typography. Satu project dapat berisi beberapa scene dengan kombinasi judul, angka besar, browser mockup, workflow, chart, notification, cursor, callout, dan audio. Semua dirender menjadi MP4 di komputer sendiri.

> Tidak perlu API key untuk workflow utama saat ini. **Script Planner** berjalan lokal dengan aturan/template bawaan, bukan memakai model AI eksternal.

---

## Yang bisa dilakukan

- Paste script → buat **Visual Plan** multi-scene otomatis
- Edit scene dan component lewat **Scene Builder**
- Tambahkan Kinetic Title, Big Number, Browser Window, Workflow, Chart, Cursor, Callout, dan lainnya
- Render MP4 lokal dari UI
- Menjalankan demo Motion Engine dari CLI
- Tetap mendukung preset Broll/typography lama
- Memakai SFX dan ambient pad pada render legacy

## Mulai cepat (Windows, 3 langkah)

1. **Install Node.js LTS** (versi 20 atau 22) dari https://nodejs.org, lalu restart terminal/komputer.
2. **Download project**: di halaman GitHub klik **Code → Download ZIP**, lalu extract. (Atau `git clone https://github.com/zaidprd/broll.git`)
3. **Klik dua kali `setup.bat`** (cukup sekali, tunggu sampai selesai), lalu **klik dua kali `start.bat`**.

Browser akan terbuka di http://localhost:5173. Pilih preset di sidebar kiri, ganti teks, klik **Render MP4**. Hasil tersimpan di folder `out/`.

> **Render pertama lebih lama.** Remotion mengunduh browser Chrome internal (sekitar 100-200 MB) dan font. Pastikan internet aktif. Setelah itu render jalan normal.

Biarkan window hitam `start.bat` tetap terbuka selama memakai aplikasi. Untuk berhenti, klik `stop.bat` atau tutup window tersebut.

### macOS / Linux

```bash
git clone https://github.com/zaidprd/broll.git
cd broll
npm ci && npm --prefix web ci
npm run ui
```

Lalu buka http://localhost:5173

### Update ke versi terbaru

Klik dua kali `update.bat` (Windows), atau jalankan `git pull && npm ci && npm --prefix web ci`.

### Kebutuhan

- Node.js 18 atau lebih baru (disarankan LTS 20/22)
- Windows 10/11, macOS, atau Linux
- RAM minimal 4 GB, ruang disk sekitar 1 GB
- Jangan menyalin folder `node_modules` dari komputer lain

### Kalau ada error

| Masalah | Solusi |
|---|---|
| `node is not recognized` | Install Node.js, lalu restart terminal/komputer |
| `ERR_MODULE_NOT_FOUND` | Jalankan ulang `setup.bat` (atau `npm ci` dan `npm --prefix web ci`) |
| Halaman tidak terbuka | Buka manual http://localhost:5173 setelah `start.bat` |
| Render gagal atau lama | Pastikan window `start.bat` masih terbuka; render pertama butuh internet |
| Port 3001/5173 dipakai | Klik `stop.bat`, lalu `start.bat` lagi |

---

## Mode mudah: pilih preset lalu ganti isi

Saat aplikasi dibuka, sidebar kiri menampilkan preset siap pakai. Ini adalah workflow utama untuk pemula:

1. Pilih preset.
2. Ubah field teks yang muncul di panel kanan.
3. Klik **Render MP4** untuk cutaway penuh, atau pilih **Overlay transparan MOV** untuk ditaruh di atas talking head di CapCut.

Dua keluarga preset:

- **Text 01–04** (teks bergaya Apple): kata muncul satu per satu dengan animasi opacity + blur halus, font campuran (sans, script, serif), dan satu kata aksen berwarna.
  - **Text 01 — Italic Classic**: script kecil + kata sans raksasa + aksen biru.
  - **Text 02 — Italic Mix**: tiga ukuran dan tiga font dalam satu kalimat.
  - **Text 03 — Mixed Script**: kalimat panjang dengan satu kata script besar.
  - **Text 04 — Apple Kata Kunci**: satu kalimat, kata terakhir berwarna biru lalu memudar.
- **Apple · …** (preset visual bergaya Liquid Glass): Hero, Tombol Glass, Toggle Switch, Kartu Metrik, Grafik, Perbandingan, dan lainnya. Latar gradien dan kaca transparan, SFX otomatis sesuai animasinya.

Di panel kanan, ubah teks tiap kata (gaya font, ukuran, dan warna mengikuti preset).

Tombol **Mode lanjutan (Scene Builder)** hanya dipakai bila membutuhkan footage, browser mockup, diagram, atau component visual lain.

---

## Buat sendiri dengan AI (Impor JSON)

Tidak perlu coding. Model AI apa saja (ChatGPT, Claude, Gemini, dll.) bisa membuatkan project, kamu tinggal menempelnya:

1. Buka aplikasi → klik **Mode lanjutan (Scene Builder)** di bawah daftar preset → **Impor JSON dari AI**.
2. Klik **Salin prompt untuk AI**, tempel ke AI favoritmu, lalu ganti bagian *PERMINTAAN SAYA* di akhir prompt. Contoh: "Buat 3 scene teks gaya Apple untuk video hemat listrik, format portrait, kata kunci berwarna biru."
3. Salin jawaban AI (JSON), tempel di kotak aplikasi, klik **Validasi & muat ke editor**.
4. Cek preview, ubah teks kalau perlu, lalu klik **Render**.

**Tips: simpan sekali, pakai terus.** Di aplikasi ada tombol **Salin instruksi untuk Project**. Simpan hasilnya sebagai instruksi tetap di Project Claude, Project atau Custom GPT ChatGPT, atau Gem Gemini. Setelah itu setiap video baru cukup mengetik topik, misalnya `Topik: hemat listrik, landscape, Apple · Aliran Data, 3 scene`, dan AI langsung membalas JSON.

JSON project lengkap harus ditempel di tab **Impor JSON dari AI**. Kalau tidak sengaja tertempel di kotak Props JSON sebuah klip, aplikasi mengenalinya dan memuatnya sebagai project.

Kalau ada yang salah, aplikasi menampilkan daftar masalahnya. Klik **Salin pesan error untuk AI**, tempel ke AI, dan minta ia memperbaikinya. Prompt yang sama ada di [docs/AI-PROMPT.md](docs/AI-PROMPT.md).

<details>
<summary>Lihat isi prompt untuk AI</summary>

````text
Kamu adalah desainer motion graphics untuk "Motion Engine" (berbasis Remotion). Tugasmu: mengubah permintaan saya menjadi SATU file JSON "MotionProject" yang valid, lalu saya tempel ke aplikasi.

# ATURAN OUTPUT (WAJIB)
0. JANGAN bertanya balik dan jangan meminta detail tambahan. Jika permintaan di bagian "PERMINTAAN SAYA" kurang lengkap, buat asumsi yang masuk akal lalu langsung keluarkan JSON.
1. Keluarkan HANYA JSON valid. Tanpa penjelasan, tanpa komentar, tanpa teks lain. Boleh dibungkus satu blok ```json.
2. Semua id memakai huruf, angka, `-` atau `_`, dan diawali huruf (contoh: `scene-1`, `title_main`).
3. `durationFrames` dan `at` adalah bilangan bulat frame. 30 fps → 1 detik = 30 frame.
4. Setiap clip harus muat di dalam scene: `at + durationFrames <= durationFrames scene`.
5. Warna ditulis hex (`#F5F5F7`). Jangan memakai nama warna.
6. Jangan menambah field yang tidak ada di daftar di bawah.

# KERANGKA JSON
```json
{
  "schemaVersion": "1.0",
  "id": "nama-project",
  "title": "Judul project",
  "format": { "width": 1280, "height": 720, "fps": 30, "background": "#000000" },
  "tokens": { "colors": {}, "fonts": {}, "spacing": {} },
  "assets": {},
  "scenes": [
    {
      "id": "scene-1",
      "durationFrames": 120,
      "layers": [
        {
          "id": "layer-1",
          "zIndex": 10,
          "clips": [
            { "id": "clip-1", "kind": "typography.mixed", "at": 0, "durationFrames": 120, "props": { } }
          ]
        }
      ]
    }
  ]
}
```
Ukuran video (`format.width` x `height`): landscape YouTube = 1280x720, portrait Shorts/Reels/TikTok = 1080x1920, square = 1080x1080.
Scene boleh lebih dari satu (diputar berurutan). Durasi yang enak: teks 90–150 frame, preset visual 120–150 frame.

# KOMPONEN 1 — `typography.mixed` (teks bergaya Apple, paling sering dipakai)
Kata ditumpuk per baris dengan font, ukuran, dan warna berbeda. Kata muncul satu per satu (naik 16px, blur, dari abu ke warna asli).
```json
"props": {
  "align": "left",
  "padding": 130,
  "lines": [
    { "words": [ { "t": "What you", "f": "script", "s": 98, "c": "#F5F5F7", "x": "tick-a" } ] },
    { "mt": -14, "gap": 14, "words": [
        { "t": "don’t", "f": "sans", "w": 500, "s": 190, "c": "#F5F5F7", "x": "tick-c" },
        { "t": "realize", "f": "sans", "w": 700, "s": 104, "c": "#4DA8FF", "x": "pop-smooth" } ] }
  ],
  "sfx": [ { "t": 0.13, "n": "whoosh-epic", "v": 0.5 } ]
}
```
- `align`: `"left"` atau `"center"`. `padding`: jarak kiri-kanan (px).
- Tiap baris: `words` (wajib), `gap` (jarak antar kata, px), `mt` (jarak atas, boleh negatif untuk merapatkan), `indent` (geser kanan).
- Tiap kata: `t` teks, `f` font: `"sans"` (Inter) | `"script"` (Great Vibes, miring kaligrafi) | `"serif"` (Playfair Display). `w` berat (300–900, hanya untuk sans/serif), `s` ukuran px, `c` warna, `o` opacity 0–1.
- Kata kunci: `"k": true` (+ opsional `"kc": "#4DA8FF"`) → kata berwarna biru lalu memudar ke warna dasar. Dipakai untuk satu kata penting di akhir kalimat.
- Gaya yang bagus: satu kata `script` kecil + satu kata `sans` raksasa + satu kata aksen biru `#4DA8FF`. Maksimal 1–2 kata script. Hindari lebih dari 8 kata per clip.
- SFX per kata: `"x": "<nama sfx>"` (suara saat kata itu muncul). SFX tingkat clip: `"sfx": [ {"t": detik, "n": "<nama sfx>", "v": volume 0–1} ]`. Isi `"sfx": false` untuk membisukan.

# KOMPONEN 2 — `apple.motion` (preset visual bergaya Apple / Liquid Glass)
```json
"props": { "variant": "metric", "title": "Performa yang terlihat.", "subtitle": "Tampilkan angka dengan jelas.",
           "value": "37%", "secondaryValue": "GPU aktif", "primary": "#FF9F0A", "audioEnabled": true }
```
`variant` (pilih satu): `dark-stage` (hero gelap + chip), `light-stage` (hero terang), `glass-button`, `toggle` (switch iOS), `segment-control`, `metric` (gauge + angka), `line-chart`, `comparison` (sebelum/sesudah, pakai `items`), `data-flow` (alur node, `items`), `table` (`items`, `labels`), `screen-window` (jendela aplikasi), `big-statement`, `process-network` (`items` sampai 6), `summary-steps` (`items`).
Field umum: `title`, `subtitle`, `primary` (warna aksen), `value`, `secondaryValue`, `labels` (daftar teks), `items` (daftar teks atau `{ "label", "value", "detail", "color" }`), `icon` (`activity`, `chart-no-axes-combined`, `cpu`, `gauge`, `list-checks`, `microchip`, `monitor`, `mouse-pointer-click`, `network`, `panels-top-left`, `presentation`, `route`, `settings`, `table-2`, `toggle-right`, `workflow`, `zap`, atau `"none"`), `audioEnabled` (true = SFX otomatis sesuai animasinya).
Latar Apple (wallpaper gradien) otomatis. Jangan mengisi `background` kecuali perlu `"transparent"` atau hijau chroma `"#00FF00"`.

# KOMPONEN 3 — `typography.headline` (judul sederhana satu blok)
```json
"props": { "text": "TULIS PESAN\nKAMU DI SINI.", "layout": { "position": [112, 205] }, "font": "display", "fontSize": 94,
           "fontWeight": 800, "color": "#F5F5F7", "maxWidth": 1056, "eyebrow": "SOROTAN" }
```
`font`: display | displayItalic | sans | classic | mono | script | playfair. Opsional: `highlight {word,color}`, `accent {word,font,color}`, `textAlign`.

# KATALOG PRESET (props asli dari aplikasi — salin bentuknya, ganti teksnya)
Bila permintaan menyebut nama preset di bawah, pakai kind/variant dan bentuk props persis seperti contohnya. Satu clip per scene; isi `id` clip dan scene sendiri.
- "Apple · Hero Gelap" → kind "apple.motion", variant "dark-stage", durationFrames 150
  props: {"variant":"dark-stage","title":"Dirancang untuk langkah berikutnya.","subtitle":"Panggung produk sinematik dengan kedalaman, cahaya, dan fokus.","primary":"#0A84FF","audioEnabled":true}
- "Apple · Hero Terang" → kind "apple.motion", variant "light-stage", durationFrames 150
  props: {"variant":"light-stage","title":"Jelas dalam setiap detail.","subtitle":"Panggung editorial bersih untuk penjelasan dan cerita produk.","primary":"#0071E3","audioEnabled":true}
- "Apple · Tombol Glass" → kind "apple.motion", variant "glass-button", durationFrames 120
  props: {"variant":"glass-button","title":"Satu tindakan yang jelas.","subtitle":"Tombol kaca dengan gerakan halus dan fokus.","value":"Performa Tinggi","primary":"#0A84FF","audioEnabled":true}
- "Apple · Toggle Switch" → kind "apple.motion", variant "toggle", durationFrames 120
  props: {"variant":"toggle","title":"Aktifkan performa maksimal.","subtitle":"Ideal untuk pengaturan, akselerasi, dan status fitur.","primary":"#30D158","audioEnabled":true}
- "Apple · Segmented Control" → kind "apple.motion", variant "segment-control", durationFrames 120
  props: {"variant":"segment-control","title":"Pilih mode yang tepat.","subtitle":"Pengaturan pilihan yang bersih dan mudah dipahami.","value":2,"labels":["Otomatis","Hemat Daya","Performa Tinggi"],"primary":"#0A84FF","audioEnabled":true}
- "Apple · Kartu Metrik" → kind "apple.motion", variant "metric", durationFrames 135
  props: {"variant":"metric","title":"Performa yang terlihat.","subtitle":"Tampilkan persentase, FPS, kecepatan, dan hasil dengan jelas.","value":"37%","secondaryValue":"GPU aktif","primary":"#FF9F0A","audioEnabled":true}
- "Apple · Grafik Garis" → kind "apple.motion", variant "line-chart", durationFrames 150
  props: {"variant":"line-chart","title":"Perkembangan yang terlihat.","subtitle":"Grafik sinematik untuk performa dan pertumbuhan.","value":"PENGGUNAAN GPU","labels":["MULAI","PUTAR","EDIT","EKSPOR"],"primary":"#30D158","audioEnabled":true}
- "Apple · Perbandingan" → kind "apple.motion", variant "comparison", durationFrames 150
  props: {"variant":"comparison","title":"Sebelum dan sesudah.","subtitle":"Bandingkan produk, paket, atau kondisi performa.","items":[{"label":"Grafis Bawaan","value":"92%","detail":"Beban CPU","color":"#94A3B8"},{"label":"GPU Dedicated","value":"37%","detail":"Aktif","color":"#2997ff"}],"primary":"#0A84FF","audioEnabled":true}
- "Apple · Aliran Data" → kind "apple.motion", variant "data-flow", durationFrames 165
  props: {"variant":"data-flow","title":"Setiap langkah terhubung.","subtitle":"Visualisasikan proses tanpa tampilan yang ramai.","items":["Aplikasi","Windows","GPU","Hasil"],"primary":"#64D2FF","audioEnabled":true}
- "Apple · Tabel Data" → kind "apple.motion", variant "table", durationFrames 165
  props: {"variant":"table","title":"Detail yang tertata rapi.","subtitle":"Untuk aplikasi, klien, berkas, dan hasil.","labels":["APLIKASI","GPU","STATUS"],"items":[{"label":"CapCut","value":"NVIDIA","detail":"Aktif"},{"label":"Browser","value":"Intel","detail":"Bawaan","color":"#94A3B8"},{"label":"Premiere Pro","value":"NVIDIA","detail":"Aktif"}],"primary":"#0A84FF","audioEnabled":true}
- "Apple · Jendela Aplikasi" → kind "apple.motion", variant "screen-window", durationFrames 150
  props: {"variant":"screen-window","title":"Pengaturan Grafis","subtitle":"Bingkai rekaman layar sebagai antarmuka premium.","primary":"#0A84FF","audioEnabled":true}
- "Apple · Pernyataan Besar" → kind "apple.motion", variant "big-statement", durationFrames 120
  props: {"variant":"big-statement","title":"GPU BEKERJA.","subtitle":"Satu pesan dengan kejelasan maksimal.","icon":"zap","primary":"#BF5AF2","audioEnabled":true}
- "Apple · Jaringan Proses" → kind "apple.motion", variant "process-network", durationFrames 165
  props: {"variant":"process-network","title":"Semuanya bekerja bersama.","subtitle":"Tampilkan kolaborasi sistem, integrasi, atau perangkat keras.","items":["CapCut","CPU","GPU","RAM","Media","Pratinjau"],"primary":"#8E8CFF","audioEnabled":true}
- "Apple · Ringkasan Langkah" → kind "apple.motion", variant "summary-steps", durationFrames 150
  props: {"variant":"summary-steps","title":"Tiga langkah. Selesai.","subtitle":"Penutup ringkas untuk tutorial dan video penjelasan.","items":[{"label":"Tambahkan aplikasi","detail":"Pilih berkas aplikasi .exe"},{"label":"Performa tinggi","detail":"Pilih GPU dedicated"},{"label":"Simpan dan uji","detail":"Periksa penggunaan di Task Manager"}],"primary":"#30D158","audioEnabled":true}
- "Ikon Animasi" → kind "apple.iconFootage", durationFrames 150
  props: {"icon":"microchip","motion":"orbit","title":"GPU SIAP BEKERJA.","subtitle":"Ikon animasi dapat digunakan sebagai footage atau transisi.","primary":"#0A84FF","background":"#000000","iconSize":150,"audioEnabled":true}
- "Text 01 — Italic Classic" → kind "typography.mixed", durationFrames 105
  props: {"align":"left","padding":130,"lines":[{"words":[{"t":"What you","f":"script","s":98,"c":"#F5F5F7","x":"tick-a"}]},{"mt":-14,"gap":14,"words":[{"t":"don’t","f":"sans","w":500,"s":190,"c":"#F5F5F7","x":"tick-c"},{"t":"realize","f":"sans","w":700,"s":104,"c":"#4DA8FF","x":"pop-smooth"}]}],"sfx":[{"t":0.13,"n":"whoosh-epic","v":0.5}]}
- "Text 02 — Italic Mix" → kind "typography.mixed", durationFrames 105
  props: {"align":"left","padding":130,"lines":[{"gap":16,"words":[{"t":"So","f":"script","s":84,"c":"#F5F5F7","x":"tick-a"},{"t":"instead","f":"sans","w":700,"s":56,"c":"#F5F5F7","x":"tick-c"}]},{"mt":-22,"gap":24,"words":[{"t":"take","f":"sans","w":700,"s":164,"c":"#F5F5F7","x":"pop-smooth"},{"t":"the","f":"sans","w":700,"s":108,"c":"#F5F5F7","x":"tick-b"}]},{"mt":-14,"indent":96,"words":[{"t":"winning","f":"serif","w":700,"s":120,"c":"#4DA8FF","x":"pop-slow"}]}],"sfx":[{"t":0.2,"n":"whoosh-fast","v":0.4}]}
- "Text 03 — Mixed Script" → kind "typography.mixed", durationFrames 105
  props: {"align":"left","padding":130,"lines":[{"gap":18,"words":[{"t":"you’ll never need","f":"sans","w":400,"s":48,"c":"#F5F5F7","x":"tick-b"},{"t":"to","f":"sans","w":400,"s":48,"c":"#A1A1A6","x":"tick-b"},{"t":"find","f":"script","s":176,"c":"#F5F5F7","x":"whoosh-epic"}]},{"mt":-34,"gap":22,"words":[{"t":"clients","f":"sans","w":700,"s":150,"c":"#A1A1A6","x":"pop-smooth"},{"t":"ever again","f":"sans","w":400,"s":56,"c":"#F5F5F7","x":"tick-hi"}]}],"sfx":[{"t":0.1,"n":"whoosh-smooth","v":0.4}]}
- "Text 04 — Apple Kata Kunci" → kind "typography.mixed", durationFrames 120
  props: {"align":"left","padding":150,"lines":[{"gap":20,"words":[{"t":"Sepuluh","f":"sans","w":500,"s":76,"c":"#F5F5F7"},{"t":"ribu","f":"sans","w":500,"s":76,"c":"#F5F5F7"},{"t":"dapat","f":"sans","w":500,"s":76,"c":"#F5F5F7"},{"t":"apa?","f":"sans","w":500,"s":76,"c":"#F5F5F7","k":true,"kc":"#4DA8FF"}]}],"sfx":[{"t":0.13,"n":"whoosh-epic","v":0.5},{"t":0.2,"n":"tick-b","v":0.45},{"t":0.6,"n":"tick-b","v":0.45},{"t":1,"n":"tick-b","v":0.45},{"t":1.4,"n":"ui-button","v":0.6},{"t":1.4,"n":"pop-smooth","v":0.5}]}

# DAFTAR SFX (isi `n` dan `x` hanya dengan nama ini)
tick-a, tick-b, tick-c, tick-hi, type, pop-smooth, pop-slow, pop-open, ui-button, ui-click, ui-open, ui-enter, ui-premium, whoosh-epic, whoosh-fast, whoosh-simple, whoosh-smooth, whoosh-butter, whoosh-deep, whoosh-data, riser-short, riser-smooth, data-collect, data-cine, gear-soft, gear-mid, gear-premium
Pedoman: tick = tiap kata kecil; pop = kata penting; whoosh = awal/transisi; ui-button/ui-click = momen klik; riser = menaik sebelum angka muncul; data-collect = hasil data.

# GAYA APPLE (ikuti agar hasilnya konsisten)
- Warna: teks `#F5F5F7`, abu `#A1A1A6`, aksen biru `#4DA8FF` atau `#2997FF`; hijau `#30D158`, oranye `#FF9F0A`, ungu `#BF5AF2`, teal `#64D2FF` secukupnya. Latar teks: `#000000`.
- Teks pendek, tegas, satu ide per clip. Ukuran besar untuk kata terpenting.
- Jangan menumpuk banyak efek. Satu kata aksen, satu momen SFX utama.

# CONTOH LENGKAP (Apple kata kunci)
```json
{"schemaVersion":"1.0","id":"apple-keyword","title":"Apple Kata Kunci","format":{"width":1280,"height":720,"fps":30,"background":"#000000"},"tokens":{"colors":{},"fonts":{},"spacing":{}},"assets":{},"scenes":[{"id":"scene-1","durationFrames":120,"layers":[{"id":"layer-1","zIndex":10,"clips":[{"id":"clip-1","kind":"typography.mixed","at":0,"durationFrames":120,"props":{"align":"left","padding":150,"lines":[{"gap":20,"words":[{"t":"Sepuluh","s":76,"w":500,"c":"#F5F5F7"},{"t":"ribu","s":76,"w":500,"c":"#F5F5F7"},{"t":"dapat","s":76,"w":500,"c":"#F5F5F7"},{"t":"apa?","s":76,"w":500,"c":"#F5F5F7","k":true,"kc":"#4DA8FF"}]}],"sfx":[{"t":0.13,"n":"whoosh-epic","v":0.5},{"t":0.2,"n":"tick-b","v":0.45},{"t":0.6,"n":"tick-b","v":0.45},{"t":1.0,"n":"tick-b","v":0.45},{"t":1.4,"n":"ui-button","v":0.6},{"t":1.4,"n":"pop-smooth","v":0.5}]}}]}]}]}
```

# PERMINTAAN SAYA
(Isi bagian ini lalu kirim. Baris yang dibiarkan kosong atau masih berupa contoh = pakai asumsi sendiri, jangan bertanya.)
Topik:
Format: landscape | portrait | square
Gaya / preset: (mis. "Apple · Aliran Data", atau "teks Apple saja")
Jumlah scene:
Teks khusus yang harus tampil: (opsional)

Jika semua baris di atas kosong: buat project contoh 3 scene bertema "hemat listrik", format landscape, gaya teks Apple.
````

</details>

## Format video: landscape dan portrait

Di header ada pemilih format: **Landscape 16:9** (YouTube, 1280×720), **Portrait 9:16** (Shorts/Reels/TikTok, 1080×1920), dan **Square 1:1**. Preview dan hasil render mengikuti format yang dipilih. Teks otomatis mengecil bila terlalu lebar untuk layar portrait.

## Saat render

- Panel di bawah preview menampilkan **persen**, tahap yang sedang berjalan (menyiapkan, merender frame, encoding), dan perkiraan sisa waktu.
- Klik **Batalkan render** kapan saja. Tidak ada file yang disimpan.
- Setelah selesai tampil nama file, ukuran, dan folder penyimpanan (`out/` di dalam folder project). Ada tombol **Download** dan **Tampilkan di folder**.
- Render pertama lebih lama karena mengunduh Chrome internal (hanya sekali, perlu internet).

## SFX

Setiap preset punya suaranya sendiri yang mengikuti animasinya (tick per kata, klik saat tombol ditekan, whoosh saat transisi, dan seterusnya). Matikan lewat centang **Aktifkan SFX**. Preview mulai tanpa suara; klik ikon speaker di pemutar untuk mendengarnya. Sampel ada di `public/sfx/`; nama yang tersedia tercantum di prompt AI di atas.

---

## Workflow utama: Script menjadi video

1. Buka `http://localhost:5173`.
2. Pilih menu **Script Planner**.
3. Paste script video Anda.
4. Klik **Buat Visual Plan**.
5. Planner lokal memilih scene template yang sesuai, seperti Hook, Browser Demo, Workflow, Feature Grid, Comparison, dan Conclusion.
6. Masuk ke **Scene Builder** untuk memilih scene, menambah/menghapus component, mengubah teks, nilai, timing, atau properti lanjutan.
7. Klik **Render MP4**.
8. Pilih **Full-screen MP4** untuk cutaway penuh, atau **Overlay transparan MOV** untuk graphic di atas presenter.
9. Setelah render selesai, video muncul di aplikasi dan dapat di-download. File juga tersimpan di folder `out/`.

Untuk overlay presenter, import file MOV ke CapCut dan letakkan di track atas tanpa Chroma Key. Format ini memakai ProRes 4444 dengan alpha asli. Scale dan pindahkan graphic ke negative space agar tidak menutupi wajah presenter.

### Catatan penting

- Planner saat ini berbasis aturan lokal. Ia tidak mengirim script ke layanan AI mana pun.
- Hasil planner adalah draft visual yang dapat Anda edit sebelum render.
- Preview di Stage memakai Remotion Player, jadi tampilannya sama dengan hasil render. Tombol Render MP4 tetap dipakai untuk menghasilkan file video.

---

## Scene Builder

| Area | Fungsi |
|---|---|
| Sidebar kiri | Berpindah project, Scene Builder, atau Script Planner |
| Scene rail | Memilih, menambah, dan menghapus scene |
| Stage | Memilih component secara visual |
| Timeline | Mengatur urutan serta durasi component dalam scene |
| Inspector kanan | Menambah component dan mengedit properti component terpilih |

Component inti yang tersedia:

- **Typography:** Kinetic Title, Body Text, Mono Label
- **Chart:** Big Number, Comparison, Bar Chart, Counter
- **UI:** Browser Window, App Grid, Notification, Checklist, Progress, Terminal, Cursor
- **Storytelling:** Workflow Flow, Callout, Spotlight, Device Frame, Icon

Gunakan field cepat seperti **Text**, **Title**, dan **Value** untuk kebutuhan umum. `Props JSON` hanya untuk pengaturan lanjutan; nilainya harus JSON valid.

### Editorial Tools: footage dan script italic

Di panel kanan terdapat **EDITORIAL TOOLS** untuk membuat visual B-roll lebih profesional tanpa JSON:

1. Pilih scene yang ingin diubah.
2. Klik **Upload Footage / Image** dan pilih gambar (`PNG`, `JPG`, `WEBP`, `GIF`) atau video (`MP4`, `WEBM`, `MOV`) lokal, maksimum 250 MB.
3. Pilih salah satu template:
   - **Footage + Script** — footage penuh dengan judul bold dan satu kata script.
   - **Portrait Sidecard** — footage/gambar vertikal di samping typography.
   - **Object Editorial** — gambar/objek besar dengan script accent.
4. Klik component judul `typography.headline` di Stage.
5. Pada **Accent Typography**, isi kata yang ingin ditekankan, pilih **Great Vibes** atau **Instrument Serif italic**, lalu pilih warna accent dan klik **Apply Accent**.
6. Klik **Render MP4**.

Gunakan maksimal satu kata script sebagai accent dalam satu scene agar tetap premium dan mudah dibaca. File upload disimpan lokal di `public/uploads/`.

---

## Render demo Motion Engine

Untuk membuat video contoh V2 langsung dari terminal:

```bash
npm run b-roll:motion
```

Hasilnya:

```text
out/motion-engine-v2-demo.mp4
```

Demo tersebut berisi Hook/Big Number, Browser + Cursor + Spotlight + Callout, serta Workflow + Notification.

---

## Preset

Semua preset ada di folder `presets/` dan muncul otomatis di sidebar. Render satu preset dari terminal:

```bash
npm run b-roll:list
node scripts/broll.mjs --preset text-01-headline-bersih --output out/judul.mp4
```

---

## Audio dan SFX

Pada workflow legacy, setiap elemen dapat memakai SFX bawaan atau file audio sendiri. Format upload: WAV, MP3, OGG, M4A, FLAC, maksimum 25 MB.

Posisi SFX diatur dengan **SFX offset** relatif terhadap waktu masuk elemen:

- `-0.15`: audio 0,15 detik lebih awal
- `0`: bersamaan dengan animasi
- `0.20`: audio 0,20 detik lebih lambat

Untuk Motion Engine V2, audio menggunakan component `audio.clip` dan asset manifest lokal. Ini memastikan audio menjadi bagian eksplisit dari timeline, bukan efek samping animasi teks.

---

## Struktur project

```text
broll/
├── api/                 # Backend lokal dan render API
├── docs/                # Kontrak arsitektur dan visual grammar V2
├── presets/             # Preset legacy dan MotionProject contoh
├── public/              # Asset lokal: audio, gambar, video
├── scripts/             # CLI, migration legacy, template/planner
├── src/
│   ├── components/      # Component Motion Engine
│   ├── engine/          # Schema, validator, compiler, asset resolver
│   └── scenes/          # Renderer scene
├── web/                 # UI Scene Builder + Script Planner
├── out/                 # Video hasil render dan job props terisolasi
├── setup.bat            # Instalasi Windows
├── start.bat            # Menjalankan aplikasi Windows
└── stop.bat             # Menghentikan aplikasi Windows
```

---

## Dokumentasi arsitektur

- [Motion Engine V2 Architecture](docs/MOTION-ENGINE-V2-ARCHITECTURE.md)
- [Visual Grammar V1](docs/VISUAL-GRAMMAR-V1.md)
- [Scene Template Catalog V1](docs/SCENE-TEMPLATE-CATALOG-V1.md)
- [Panduan pemula](PANDUAN.md)

## Lisensi

Untuk penggunaan pribadi. Font mengikuti lisensi open-source masing-masing.