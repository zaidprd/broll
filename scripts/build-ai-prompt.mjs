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
console.log(`Katalog diperbarui: ${lines.length} preset.`);
