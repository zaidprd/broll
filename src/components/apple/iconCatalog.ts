// Katalog ikon Lucide (lisensi ISC, file di public/icons/lucide) + pencocokan ikon dari kata kunci topik.
// Dipakai agar ikon nyambung dengan isi teks, bukan ikon tetap per posisi.

type Rule = { icon: string; words: string[] };

// Urutan = prioritas (yang lebih spesifik di atas). Kata kunci memakai bahasa Indonesia dan Inggris.
const RULES: Rule[] = [
  // kesehatan
  { icon: "virus", words: ["virus", "covid", "corona", "flu", "infeksi", "pandemi", "kuman", "bakteri", "wabah"] },
  { icon: "syringe", words: ["vaksin", "suntik", "imunisasi", "vaccine"] },
  { icon: "pill", words: ["obat", "apotek", "resep", "vitamin", "suplemen", "medicine"] },
  { icon: "stethoscope", words: ["dokter", "medis", "klinik", "diagnosis", "periksa", "rumah sakit", "doctor"] },
  { icon: "heart-pulse", words: ["jantung", "kesehatan", "sehat", "detak", "olahraga", "health", "kebugaran", "fitness"] },
  { icon: "lungs", words: ["napas", "pernapasan", "paru", "bernapas", "asma", "batuk"] },
  { icon: "brain", words: ["otak", "pikiran", "mental", "psikologi", "memori", "brain", "ai ", "kecerdasan"] },
  { icon: "thermometer", words: ["suhu", "demam", "panas tubuh", "temperatur", "iklim", "cuaca"] },
  { icon: "droplets", words: ["air", "cairan", "hujan", "minum", "banjir", "water", "tetes"] },
  // keuangan
  { icon: "piggy-bank", words: ["tabung", "nabung", "menabung", "hemat", "irit", "celengan", "saving", "anggaran"] },
  { icon: "credit-card", words: ["kartu", "bayar", "pembayaran", "cicilan", "kredit", "payment", "transaksi"] },
  { icon: "banknote", words: ["uang", "gaji", "harga", "biaya", "tarif", "cash", "rupiah", "pendapatan", "income"] },
  { icon: "wallet", words: ["dompet", "saldo", "keuangan", "finansial", "wallet", "investasi", "modal"] },
  { icon: "receipt", words: ["struk", "tagihan", "pajak", "invoice", "faktur", "bill"] },
  { icon: "trending-up", words: ["naik", "tumbuh", "untung", "profit", "meningkat", "growth", "lonjak", "tren positif", "penjualan"] },
  { icon: "trending-down", words: ["turun", "rugi", "menurun", "anjlok", "loss", "penurunan"] },
  { icon: "chart-no-axes-combined", words: ["data", "analisis", "statistik", "grafik", "laporan", "metrik", "analytics", "survei"] },
  { icon: "scale", words: ["hukum", "adil", "keadilan", "legal", "regulasi", "undang"] },
  { icon: "gavel", words: ["pengadilan", "hakim", "putusan", "sidang", "gugatan"] },
  // energi & lingkungan
  { icon: "battery-charging", words: ["baterai", "isi daya", "charging", "charger", "powerbank"] },
  { icon: "plug", words: ["colokan", "stopkontak", "kabel listrik", "pln", "token listrik"] },
  { icon: "zap", words: ["listrik", "daya", "energi", "tenaga", "kilat", "power", "electric", "voltase", "watt"] },
  { icon: "sun", words: ["surya", "matahari", "solar", "terang", "siang", "panel surya"] },
  { icon: "wind", words: ["angin", "udara", "polusi", "turbin", "ventilasi"] },
  { icon: "flame", words: ["api", "kebakaran", "gas", "kompor", "bakar", "panas"] },
  { icon: "leaf", words: ["lingkungan", "hijau", "organik", "alam", "daun", "ramah lingkungan", "eco", "tanaman", "sampah"] },
  // teknologi
  { icon: "shield-check", words: ["keamanan", "aman", "proteksi", "lindungi", "security", "antivirus", "terlindungi"] },
  { icon: "lock", words: ["kunci", "privasi", "sandi", "password", "enkripsi", "rahasia", "terkunci"] },
  { icon: "fingerprint", words: ["biometrik", "sidik jari", "identitas", "verifikasi"] },
  { icon: "key", words: ["akses", "kredensial", "izin", "token api"] },
  { icon: "bug", words: ["bug", "error", "galat", "kesalahan", "rusak", "debug"] },
  { icon: "terminal", words: ["terminal", "perintah", "command", "cli", "skrip", "script"] },
  { icon: "code", words: ["kode", "program", "coding", "developer", "pemrograman", "software", "aplikasi web", "api"] },
  { icon: "database", words: ["database", "basis data", "penyimpanan data", "arsip"] },
  { icon: "server", words: ["server", "hosting", "pusat data", "backend"] },
  { icon: "cloud", words: ["cloud", "awan", "unggah", "sinkron", "backup", "cadangan"] },
  { icon: "wifi", words: ["internet", "wifi", "koneksi", "sinyal", "online", "jaringan nirkabel", "bandwidth"] },
  { icon: "smartphone", words: ["hp", "ponsel", "smartphone", "android", "iphone", "seluler", "mobile"] },
  { icon: "laptop", words: ["laptop", "komputer", "pc", "notebook", "desktop"] },
  { icon: "cpu", words: ["prosesor", "cpu", "gpu", "chip", "kartu grafis", "performa komputer"] },
  { icon: "globe", words: ["dunia", "global", "website", "web", "internasional", "negara", "bahasa"] },
  // pendidikan & kreatif
  { icon: "graduation-cap", words: ["sekolah", "kuliah", "pendidikan", "wisuda", "mahasiswa", "siswa", "kampus", "kursus", "ujian", "beasiswa"] },
  { icon: "book-open", words: ["buku", "belajar", "baca", "pelajaran", "materi", "ebook", "panduan", "tutorial"] },
  { icon: "lightbulb", words: ["ide", "inspirasi", "tips", "gagasan", "kreatif", "solusi", "trik", "cara"] },
  { icon: "palette", words: ["desain", "warna", "seni", "gambar", "ilustrasi", "branding", "logo"] },
  { icon: "pen-tool", words: ["menulis", "tulis", "artikel", "konten", "naskah", "copywriting", "blog"] },
  { icon: "camera", words: ["foto", "kamera", "fotografi", "potret"] },
  { icon: "video", words: ["video", "film", "youtube", "tiktok", "reels", "shorts", "rekam", "editing video"] },
  { icon: "mic", words: ["mikrofon", "suara", "podcast", "audio", "rekaman suara", "bicara"] },
  { icon: "music", words: ["musik", "lagu", "nada", "playlist"] },
  { icon: "file-text", words: ["dokumen", "berkas", "surat", "formulir", "proposal", "file"] },
  // orang & komunikasi
  { icon: "users", words: ["tim", "komunitas", "orang", "pelanggan", "audiens", "pengguna", "warga", "keluarga", "teman", "karyawan"] },
  { icon: "handshake", words: ["kerja sama", "kolaborasi", "kemitraan", "deal", "sepakat", "partner"] },
  { icon: "message-circle", words: ["chat", "pesan", "diskusi", "komentar", "balas", "wa", "whatsapp", "percakapan"] },
  { icon: "mail", words: ["email", "surel", "newsletter", "kotak masuk"] },
  { icon: "phone", words: ["telepon", "telpon", "panggilan", "hubungi", "kontak"] },
  { icon: "megaphone", words: ["promosi", "iklan", "umumkan", "pengumuman", "kampanye", "marketing", "pemasaran"] },
  { icon: "bell", words: ["notifikasi", "pengingat", "alarm", "peringatan dini"] },
  { icon: "thumbs-up", words: ["suka", "setuju", "like", "puas", "rekomendasi"] },
  { icon: "heart", words: ["cinta", "sayang", "favorit", "peduli", "donasi", "amal"] },
  { icon: "star", words: ["bintang", "rating", "ulasan", "terbaik", "unggulan", "premium"] },
  { icon: "share-2", words: ["bagikan", "share", "viral", "sebar"] },
  // kehidupan & bisnis
  { icon: "home", words: ["rumah", "properti", "kos", "hunian", "tempat tinggal", "kpr"] },
  { icon: "building-2", words: ["gedung", "kantor", "perusahaan", "bisnis", "instansi", "korporat", "kota"] },
  { icon: "factory", words: ["pabrik", "industri", "produksi", "manufaktur"] },
  { icon: "store", words: ["toko", "warung", "umkm", "jualan", "lapak", "olshop", "marketplace"] },
  { icon: "shopping-cart", words: ["belanja", "keranjang", "checkout", "beli", "pembelian"] },
  { icon: "package", words: ["paket", "produk", "kemasan", "barang", "pengiriman paket", "stok"] },
  { icon: "truck", words: ["kirim", "logistik", "ekspedisi", "antar", "kurir", "distribusi"] },
  { icon: "car", words: ["mobil", "kendaraan", "motor", "berkendara", "otomotif", "bensin"] },
  { icon: "plane", words: ["pesawat", "penerbangan", "wisata", "liburan", "travel", "perjalanan", "tiket"] },
  { icon: "map-pin", words: ["lokasi", "tempat", "peta", "alamat", "dekat", "navigasi"] },
  { icon: "utensils", words: ["makan", "makanan", "restoran", "kuliner", "masak", "resep masakan", "menu", "diet"] },
  { icon: "coffee", words: ["kopi", "kafe", "teh", "istirahat", "santai"] },
  { icon: "clock", words: ["waktu", "jam", "cepat", "durasi", "menit", "deadline", "hemat waktu"] },
  { icon: "calendar-days", words: ["jadwal", "tanggal", "kalender", "agenda", "bulan", "tahunan", "mingguan"] },
  // aksi
  { icon: "rocket", words: ["peluncuran", "luncurkan", "mulai", "startup", "rilis", "launch", "naik level", "percepat"] },
  { icon: "target", words: ["target", "tujuan", "sasaran", "fokus", "capaian", "goal"] },
  { icon: "flag", words: ["milestone", "tonggak", "bendera", "tahap akhir", "garis finis"] },
  { icon: "trophy", words: ["juara", "menang", "prestasi", "penghargaan", "kompetisi", "lomba", "sukses"] },
  { icon: "circle-check", words: ["selesai", "berhasil", "sukses", "valid", "terverifikasi", "lulus", "beres", "centang"] },
  { icon: "triangle-alert", words: ["peringatan", "bahaya", "risiko", "waspada", "awas", "hati-hati", "masalah", "ancaman"] },
  { icon: "search", words: ["cari", "temukan", "riset", "penelitian", "pencarian", "telusuri", "seo"] },
  { icon: "eye", words: ["lihat", "pantau", "monitor", "awasi", "tampilan", "visual", "observasi"] },
  { icon: "hammer", words: ["bangun", "bikin", "buat", "konstruksi", "tukang", "membangun", "rakit"] },
  { icon: "wrench", words: ["perbaiki", "servis", "perbaikan", "setelan teknis", "maintenance", "pemeliharaan"] },
  { icon: "refresh-cw", words: ["perbarui", "update", "ulang", "sinkronisasi", "ganti", "siklus"] },
  { icon: "network", words: ["jaringan", "terhubung", "koneksi sistem", "integrasi", "ekosistem"] },
  { icon: "workflow", words: ["alur", "proses", "workflow", "tahapan", "langkah", "otomatisasi", "sistem kerja"] },
  { icon: "gauge", words: ["kecepatan", "performa", "kinerja", "speed", "tes kecepatan", "beban"] },
  { icon: "settings", words: ["pengaturan", "setelan", "konfigurasi", "opsi", "atur"] },
];

// Ikon bawaan yang sudah ada sebelumnya (dipakai preset lama dan footage).
const BASE = ["activity", "chart-no-axes-combined", "cpu", "gauge", "list-checks", "microchip", "monitor", "mouse-pointer-click", "network", "panels-top-left", "presentation", "route", "settings", "table-2", "toggle-right", "workflow", "zap"];

export const ICON_NAMES: string[] = Array.from(new Set([...BASE, ...RULES.map((r) => r.icon)])).sort();

// Cocokkan ikon dari teks (judul, label, subjudul). Mengembalikan undefined bila tidak ada yang cocok.
export function iconFor(...texts: Array<string | undefined>): string | undefined {
  const hay = " " + texts.filter(Boolean).join(" ").toLowerCase().replace(/[^a-z0-9à-ÿ\s-]/gi, " ").replace(/\s+/g, " ") + " ";
  let best: { icon: string; score: number } | undefined;
  RULES.forEach((rule, order) => {
    for (const w of rule.words) {
      const needle = w.endsWith(" ") ? w : " " + w;
      // cocok sebagai awal kata (mis. "listrik" cocok untuk "listriknya"), bukan di tengah kata
      if (hay.includes(needle)) {
        const score = w.length * 10 - order * 0.01;
        if (!best || score > best.score) best = { icon: rule.icon, score };
      }
    }
  });
  return best?.icon;
}
