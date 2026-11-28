// Membangun ulang katalog preset di prompt AI (docs/AI-PROMPT.md) dan salinannya di README.md
// dari berkas presets/*.json, supaya contoh props selalu sama dengan preset asli.
// Jalankan: npm run ai-prompt

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PRESETS = join(ROOT, "presets");
const PROMPT = join(ROOT, "docs", "AI-PROMPT.md");
const README = join(ROOT, "README.md");

const files = readdirSync(PRESETS).filter((f) => f.endsWith(".json")).sort();
const lines = [];
for (const file of files) {
  const project = JSON.parse(readFileSync(join(PRESETS, file), "utf8"));
  if (project.schemaVersion !== "1.0" || !Array.isArray(project.scenes)) continue;
  const clip = project.scenes[0]?.layers?.[0]?.clips?.[0];
  if (!clip) continue;
  const name = project.title.replace(/^Apple · /, "");
  const frames = clip.durationFrames;
  const props = { ...clip.props };
  if (clip.kind === "apple.motion") delete props.background; // wallpaper otomatis
  const label = clip.kind === "apple.motion" ? `Apple · ${name}` : name;
  lines.push(`- "${label}" → kind "${clip.kind}"${clip.kind === "apple.motion" ? `, variant "${props.variant}"` : ""}, durationFrames ${frames}\n  props: ${JSON.stringify(props)}`);
}

const catalog = `<!-- CATALOG:START (dibuat otomatis oleh npm run ai-prompt) -->
# KATALOG PRESET (props asli dari aplikasi — salin bentuknya, ganti teksnya)
Bila permintaan menyebut nama preset di bawah, pakai kind/variant dan bentuk props persis seperti contohnya. Satu clip per scene; isi \`id\` clip dan scene sendiri.
${lines.join("\n")}
<!-- CATALOG:END -->`;

const replaceBetween = (text, start, end, body) => {
  const a = text.indexOf(start);
  const b = text.indexOf(end);
  if (a < 0 || b < 0) throw new Error(`Penanda ${start} / ${end} tidak ditemukan`);
  return text.slice(0, a) + body + text.slice(b + end.length);
};

let prompt = readFileSync(PROMPT, "utf8");
prompt = replaceBetween(prompt, "<!-- CATALOG:START", "<!-- CATALOG:END -->", catalog);
writeFileSync(PROMPT, prompt);

// Salinan di README (blok teks di dalam <details>)
let readme = readFileSync(README, "utf8");
const open = "<summary>Lihat isi prompt untuk AI</summary>\n\n````text\n";
const close = "\n````\n\n</details>";
const i = readme.indexOf(open);
const j = readme.indexOf(close, i);
if (i >= 0 && j >= 0) {
  readme = readme.slice(0, i + open.length) + prompt.replace(/<!--[\s\S]*?-->\n?/g, "").trim() + readme.slice(j);
  writeFileSync(README, readme);
}

// ───── Versi ringkas untuk batas instruksi 8000 karakter (ChatGPT Project / Custom GPT) ─────
const shape = (value) => {
  if (Array.isArray(value)) return value.length && typeof value[0] === "object" ? `[{${Object.keys(value[0]).join(",")}}]` : "[teks]";
  return "";
};
const compact = [];
for (const file of files) {
  const project = JSON.parse(readFileSync(join(PRESETS, file), "utf8"));
  const clip = project.scenes?.[0]?.layers?.[0]?.clips?.[0];
  if (!clip || clip.kind !== "apple.motion") continue;
  const keys = Object.keys(clip.props).filter((k) => !["variant", "audioEnabled", "background"].includes(k));
  compact.push(`- "${project.title.replace(/^Apple · /, "")}" → variant "${clip.props.variant}", ${clip.durationFrames} frame: ${keys.map((k) => k + shape(clip.props[k])).join(", ")}`);
}
const text04 = JSON.parse(readFileSync(join(PRESETS, "text-04-apple-kata-kunci.json"), "utf8")).scenes[0].layers[0].clips[0].props;
const sfxNames = "tick-a, tick-b, tick-c, tick-hi, type, pop-smooth, pop-slow, pop-open, ui-button, ui-click, ui-open, ui-enter, ui-premium, whoosh-epic, whoosh-fast, whoosh-simple, whoosh-smooth, whoosh-butter, whoosh-deep, whoosh-data, riser-short, riser-smooth, data-collect, data-cine, gear-soft, gear-mid, gear-premium";
const ringkas = `Kamu desainer motion graphics untuk "Motion Engine" (Remotion). Ubah setiap permintaan saya menjadi SATU JSON "MotionProject" valid yang saya tempel ke aplikasi.

ATURAN
- Tulis JSON polos: tanpa kode HTML (mis. &#x20;), tanpa backslash di akhir baris, kutip lurus.
- Balas HANYA JSON (boleh satu blok \`\`\`json). Tanpa penjelasan. JANGAN bertanya balik; bila kurang lengkap, buat asumsi wajar.
- id scene, layer, dan clip: huruf/angka/-/_ diawali huruf, UNIK di seluruh project (layer-1, layer-2, clip-1, clip-2, ...).
- durationFrames dan at = bilangan bulat frame, 30 fps (30 frame = 1 detik). at + durationFrames clip <= durationFrames scene.
- Warna hex. Jangan tambah field di luar daftar.

SATU PRESET, SATU SCENE (aturan utama): setiap permintaan = 1 project berisi 1 scene dengan 1 preset. Jangan menggabung preset dan jangan menambah scene pembuka/penutup. Pengguna memilih preset (nama persis seperti katalog di bawah); pakai kind/variant/durasi dari katalog dan isi teksnya dengan kata-kata pengguna APA ADANYA (klip ini hanya pelengkap video pengguna; jangan mengganti atau menambah klaim; lengkapi item hanya seperlunya dengan kata netral). Tanpa preset disebut: pilih SATU preset yang paling cocok. Hanya bila diminta N scene secara eksplisit, buat N scene.
JANGAN mengarang angka/fakta spesifik: pakai angka ilustrasi jelas contoh (mis. "XX%") bila data tidak diberikan.

KERANGKA
{"schemaVersion":"1.0","id":"nama","title":"Judul","format":{"width":1280,"height":720,"fps":30,"background":"#000000"},"tokens":{},"assets":{},"scenes":[{"id":"scene-1","durationFrames":120,"layers":[{"id":"layer-1","zIndex":10,"clips":[{"id":"clip-1","kind":"typography.mixed","at":0,"durationFrames":120,"props":{}}]}]}]}
Ukuran: landscape 1280x720, portrait 1080x1920, square 1080x1080.

KIND typography.mixed (teks gaya Apple, kata muncul satu per satu)
props: {align:"left"|"center", padding:130, fx:"rise"|"fade"|"drift", mode:"single"|"scroll" (opsional), settle:true (opsional), lines:[{gap,mt,indent,words:[{t,f,w,s,c,k,kc,x}]}], sfx:[{t:detik,n:nama,v:0-1}]}
- t teks; f "sans"|"script"|"serif"; w berat 300-900; s ukuran px; c warna; k:true = kata kunci biru lalu memudar (kc warna); x = SFX saat kata muncul; mt boleh negatif (merapatkan baris).
- Gaya bagus: 1 kata script kecil + 1 kata sans raksasa + 1 kata aksen biru #2997FF. Maks 8 kata per clip.
Contoh props: ${JSON.stringify(text04)}

KIND apple.motion (preset visual Liquid Glass). props: variant, title, subtitle, primary, value, secondaryValue, labels[], items[], icon, audioEnabled:true
Katalog (di aplikasi nama preset diawali "Apple · ", mis. "Apple · Hero Gelap"; → variant, durasi, field yang dipakai):
${compact.join("\n")}
items = teks atau {label,value,detail,color,icon}. icon = nama ikon Lucide yang nyambung dengan topik (mis. virus, wallet, zap, graduation-cap, heart-pulse, shield-check, truck, rocket) atau kosongkan agar aplikasi mencocokkan otomatis; "none" = tanpa ikon. Item boleh punya icon sendiri. Jangan isi background.

KIND apple.iconFootage ("Apple · Ikon Animasi", 150 frame): props {icon, motion:"orbit", title, subtitle, primary, iconSize:150, audioEnabled:true}.
NAMA PRESET TEKS (kind typography.mixed; props lines[{words[{t,f,w,s,c,k,kc}],gap,mt,indent}], align, fx, mode). Tiap preset punya ANIMASI sendiri, jadi isi fx/mode persis seperti ini:
- "Text 01 — Italic Classic": fx "fade"; baris 1 script kecil (s~98); baris 2 sans w500 besar (s~190) + satu kata sans w700 biru (s~104).
- "Text 02 — Italic Mix": fx "drift"; baris 1 script kecil + sans w700 kecil; baris 2 sans w700 besar (s~164) + sans kecil; baris 3 serif w700 biru (s~120, indent 96).
- "Text 03 — Mixed Script": fx "drift"; baris 1 kalimat sans w400 kecil (s~48) + satu kata script besar (s~176); baris 2 sans w700 besar abu (s~150) + sans kecil.
- "Text 04 — Apple Kata Kunci": fx "rise", settle true; satu baris sans w500 (s~76), kata terakhir k:true biru.
- "Text 05 — Kata Tunggal": mode "single", align "center" (tanpa fx); satu kata tampil sendirian lalu diganti kata berikutnya (semua kata di satu baris, sans w600 s~150, kata terakhir k:true biru), 96 frame.
- "Text 06 — Scroll Baris": mode "scroll" (tanpa fx); satu baris panjang bergulir dari kanan ke kiri (sans w500 s~96, kata pertama k:true biru), 105 frame.
"Teks Apple saja" = pakai Text 01-06 yang paling cocok dengan isinya.

SFX (untuk n dan x): ${sfxNames}

WARNA APPLE: teks #F5F5F7, abu #86868B, biru #2997FF, hijau #30D158, oranye #FF9F0A, ungu #BF5AF2, teal #64D2FF. Latar teks #000000. Teks pendek, satu ide per clip.

CARA KERJA: tiap pesan saya adalah permintaan baru dengan baris Teks (kata yang harus tampil), Preset (nama persis di aplikasi), dan opsional Format. Contoh pesan saya:
Teks: Hemat listrik 30%
Preset: Apple · Aliran Data
Balas langsung dengan JSON, tanpa penjelasan.
`;
if (ringkas.length > 7800) throw new Error(`Versi ringkas ${ringkas.length} karakter (> 7800). Perpendek template.`);
writeFileSync(join(ROOT, "docs", "AI-PROMPT-RINGKAS.md"), ringkas);
console.log(`Katalog diperbarui: ${lines.length} preset. Versi ringkas: ${ringkas.length} karakter.`);
