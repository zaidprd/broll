// Uji pipeline impor JSON terhadap kebiasaan keluaran berbagai model AI (disimulasikan).
// Jalankan: npm run test:import
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseLenient, unwrapProject } from "../web/src/repairJson";
import { dedupeIds } from "../web/src/dedupeIds";
import { parseMotionProject } from "../src/engine/MotionSchema";
import { validateMotionProject } from "../src/engine/MotionValidator";

const presets = (name: string) => JSON.parse(readFileSync(join(process.cwd(), "presets", name), "utf8"));
// Project uji: gabungan scene dari tiga preset asli (teks Apple, Aliran Data, Kartu Metrik).
const base = presets("text-04-apple-kata-kunci.json");
base.scenes = [...base.scenes, ...presets("apple-09-data-flow.json").scenes, ...presets("apple-06-metric.json").scenes];
const pretty = JSON.stringify(base, null, 2);
const compact = JSON.stringify(base);

function pipeline(text: string): { ok: boolean; detail: string } {
  const parsed = parseLenient(text);
  if ("error" in parsed) return { ok: false, detail: parsed.error };
  const notes = [...parsed.notes];
  const data = unwrapProject(parsed.data, notes);
  const fixed = dedupeIds(data);
  try {
    const project = parseMotionProject(data);
    const errors = validateMotionProject(project).filter((d) => d.level === "error");
    if (errors.length) return { ok: false, detail: errors.map((e) => e.message).join("; ") };
    return { ok: true, detail: `${project.scenes.length} scene${notes.length ? " | " + notes.join("; ") : ""}${fixed ? ` | ${fixed} id diperbaiki` : ""}` };
  } catch (e: any) { return { ok: false, detail: e?.issues ? e.issues[0].message : e.message }; }
}

const nbsp = pretty.replace(/^ +/gm, (m) => "\u00A0".repeat(m.length));
const single = pretty.replace(/"([A-Za-z]+)":/g, "$1:").replace(/"([^"\n]*)"/g, "'$1'").replace(/\}(\s*)\n(\s*)\]/g, "},\n$2]");
const entities = pretty.split("\n").map((l) => l.replace(/^ +/, (m) => "&#x20;".repeat(m.length)) + "\\").join("\n");
const withComments = pretty.replace(/"schemaVersion": "1.0",/, '"schemaVersion": "1.0", // versi').replace(/"zIndex": 10/, '"zIndex": 10 /* lapisan utama */');

const cases: Array<[string, string, boolean]> = [
  ["ChatGPT: &#x20; + backslash di ujung baris", entities, true],
  ["ChatGPT: blok ```json biasa + penjelasan", `Berikut project-nya:\n\`\`\`json\n${pretty}\n\`\`\`\nSemoga membantu!`, true],
  ["Gemini: label 'JSON / Copy code' + spasi NBSP", `JSON\nCopy code\n${nbsp}`, true],
  ["Gemini: komentar // dan /* */ di dalam JSON", `Tentu:\n\`\`\`json\n${withComments}\n\`\`\``, true],
  ["Claude: blok kode bersih", `\`\`\`json\n${pretty}\n\`\`\``, true],
  ["DeepSeek: <think> berisi kurung kurawal + JSON", `<think>Saya pakai {variant: data-flow} ...</think>\n\`\`\`json\n${compact}\n\`\`\``, true],
  ["Qwen/Grok: gaya JavaScript (kutip tunggal, kunci tanpa kutip)", single, true],
  ["Copilot: dua blok kode (contoh kecil, lalu project)", `**Contoh:**\n\`\`\`json\n{"a": 1}\n\`\`\`\n**Project:**\n\`\`\`json\n${pretty}\n\`\`\``, true],
  ["Dibungkus {\"project\": ...}", JSON.stringify({ project: base }), true],
  ["Dibungkus array [ {...} ]", JSON.stringify([base]), true],
  ["JSON di dalam string (double-escaped)", JSON.stringify(compact), true],
  ["BOM + kutip melengkung + koma berlebih", "\uFEFF" + pretty.replace(/\n {2}\]\n\}$/, ",\n  ]\n}").replace(/"/g, (_m, o: number) => (o % 2 ? "”" : "“")), true],
  ["Terpotong di tengah (batas token) — harus ditolak jelas", pretty.slice(0, Math.floor(pretty.length * 0.6)), false],
  ["Bukan JSON sama sekali — harus ditolak jelas", "Maaf, saya tidak bisa membantu dengan itu.", false],
];

let failed = 0;
for (const [name, text, mustPass] of cases) {
  const r = pipeline(text);
  const good = r.ok === mustPass;
  if (!good) failed++;
  console.log(`${good ? "✓" : "✗"} ${name}\n    ${r.ok ? "lolos" : "ditolak"}: ${r.detail.slice(0, 150)}`);
}
// Semua preset bawaan harus lolos validasi (agar orang yang mengunduh tidak mendapat preset rusak).
let presetFail = 0;
for (const file of readdirSync(join(process.cwd(), "presets")).filter((f) => f.endsWith(".json"))) {
  try {
    const project = parseMotionProject(JSON.parse(readFileSync(join(process.cwd(), "presets", file), "utf8")));
    const errors = validateMotionProject(project).filter((d) => d.level === "error");
    if (errors.length) throw new Error(errors.map((e) => e.message).join("; "));
  } catch (e: any) { presetFail++; console.log(`✗ preset ${file}: ${e?.issues ? e.issues[0].message : e.message}`); }
}
console.log(presetFail ? `${presetFail} preset gagal validasi` : "Semua preset bawaan valid");
failed += presetFail;
console.log(failed ? `\n${failed} kasus tidak sesuai harapan` : `\nSemua ${cases.length} kasus sesuai harapan`);
process.exit(failed ? 1 : 0);

