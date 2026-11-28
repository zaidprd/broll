import { useState } from "react";
import aiPrompt from "../../docs/AI-PROMPT.md?raw";
import aiPromptShort from "../../docs/AI-PROMPT-RINGKAS.md?raw";
import { parseMotionProject } from "../../src/engine/MotionSchema";
import { validateMotionProject } from "../../src/engine/MotionValidator";
import { dedupeIds } from "./dedupeIds";

const cleanPrompt = (text: string) => text.replace(/<!--[\s\S]*?-->\n?/g, "").trim();

// Versi instruksi tetap (untuk Project Claude / Project atau GPT ChatGPT / Gem Gemini): tanpa bagian permintaan.
const projectInstructions = (text: string) => {
  const body = cleanPrompt(text);
  const at = body.indexOf("# PERMINTAAN SAYA");
  const base = at >= 0 ? body.slice(0, at).trim() : body;
  return `${base}\n\n# CARA KERJA\nSetiap pesan saya berikutnya adalah permintaan baru (topik, format, gaya/preset, jumlah scene). Balas LANGSUNG dengan SATU JSON MotionProject sesuai aturan di atas, tanpa penjelasan. Jangan bertanya balik; bila kurang lengkap, buat asumsi yang masuk akal.\nContoh pesan: "hemat listrik" (otomatis, AI menyusun semua scene) atau "Topik: hemat listrik, landscape, Apple · Aliran Data, 1 scene" (manual).\n`;
};

type Result = { ok: true; project: any; warnings: string[] } | { ok: false; errors: string[] };

// Terima JSON mentah ataupun jawaban AI yang dibungkus ```json ... ```.
function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = (fenced ? fenced[1] : text).trim();
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  return start >= 0 && end > start ? body.slice(start, end + 1) : body;
}

export function validateProjectText(text: string): Result {
  let data: unknown;
  try {
    data = JSON.parse(extractJson(text));
  } catch (error: any) {
    return { ok: false, errors: [`JSON tidak bisa dibaca: ${error.message}. Pastikan kutip, koma, dan kurung lengkap.`] };
  }
  const fixedIds = dedupeIds(data);
  try {
    const project = parseMotionProject(data);
    const diagnostics = validateMotionProject(project);
    const errors = diagnostics.filter((d) => d.level === "error").map((d) => `${d.path}: ${d.message}`);
    if (errors.length) return { ok: false, errors };
    const notes = fixedIds ? [`${fixedIds} ID yang kembar diperbaiki otomatis (diberi akhiran -2, -3, ...)`] : [];
    return { ok: true, project, warnings: [...notes, ...diagnostics.filter((d) => d.level === "warning").map((d) => `${d.path}: ${d.message}`)] };
  } catch (error: any) {
    const issues: any[] | undefined = error?.issues;
    return { ok: false, errors: issues ? issues.map((i) => `${i.path.join(".") || "root"}: ${i.message}`) : [String(error?.message || error)] };
  }
}

export default function ImportJson({ onLoad }: { onLoad: (project: any) => void }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(value: string, label: string) {
    try { await navigator.clipboard.writeText(value); setCopied(label); setTimeout(() => setCopied(null), 2200); } catch { setCopied("Gagal menyalin — salin manual"); }
  }
  function submit() {
    const next = validateProjectText(text);
    setResult(next);
    if (next.ok) onLoad(next.project);
  }
  const errorMessage = result && !result.ok
    ? `JSON yang kamu buat gagal divalidasi. Perbaiki semua masalah berikut, lalu kirim ulang JSON LENGKAP (hanya JSON):\n${result.errors.map((e) => `- ${e}`).join("\n")}`
    : "";

  return (
    <section className="import-panel">
      <h1>Impor JSON dari AI</h1>
      <p className="import-lead">Minta AI apa saja (ChatGPT, Claude, Gemini, dll.) membuatkan project, tempel hasilnya di sini, lalu render.</p>
      <ol className="import-steps">
        <li>
          <b>Sekali saja:</b> salin <i>instruksi untuk Project</i> dan simpan sebagai instruksi tetap di Project Claude, Project/GPT ChatGPT, atau Gem Gemini. Setelah itu tiap video baru <b>cukup ketik topiknya saja</b>, misalnya <i>"hemat listrik"</i>. AI menyusun sendiri scene dan presetnya. <b>ChatGPT membatasi instruksi Project 8000 karakter</b>, jadi pakai tombol <i>versi ringkas</i> untuk ChatGPT. Tidak mau membuat Project? Pakai <i>prompt sekali pakai</i> dan isi bagian PERMINTAAN SAYA di akhirnya.
          <div className="import-actions"><button className="render-button" onClick={() => copy(projectInstructions(aiPrompt), "Instruksi disalin — tempel di Project/GPT/Gem")}>Salin instruksi untuk Project (disarankan)</button><button className="render-folder" onClick={() => copy(aiPromptShort.trim(), `Versi ringkas disalin (${aiPromptShort.trim().length} karakter) — untuk ChatGPT`)}>Salin versi ringkas (ChatGPT, maks 8000 karakter)</button><button className="render-folder" onClick={() => copy(cleanPrompt(aiPrompt), "Prompt lengkap disalin")}>Salin prompt sekali pakai</button>{copied && <span className="import-copied">{copied}</span>}</div>
        </li>
        <li><b>Tempel jawaban AI</b> (JSON) di kotak berikut.</li>
        <li><b>Validasi &amp; muat</b>. Kalau ada error, salin pesannya ke AI supaya ia memperbaiki.</li>
      </ol>
      <textarea className="import-text" value={text} onChange={(e) => { setText(e.target.value); setResult(null); }} placeholder='Tempel JSON di sini, misalnya {"schemaVersion":"1.0", ...}' spellCheck={false} />
      <div className="import-actions">
        <button className="render-button" onClick={submit} disabled={!text.trim()}>Validasi &amp; muat ke editor</button>
        {result?.ok && <span className="import-ok">✓ Valid — project dimuat{result.warnings.length ? ` (${result.warnings.length} peringatan)` : ""}</span>}
      </div>
      {result && !result.ok && (
        <div className="import-errors" role="alert">
          <strong>JSON belum valid ({result.errors.length} masalah)</strong>
          <ul>{result.errors.slice(0, 12).map((e, i) => <li key={i}>{e}</li>)}</ul>
          <button className="render-folder" onClick={() => copy(errorMessage, "Pesan error disalin — tempel ke AI")}>Salin pesan error untuk AI</button>
        </div>
      )}
      {result?.ok && result.warnings.length > 0 && <ul className="import-warnings">{result.warnings.slice(0, 8).map((w, i) => <li key={i}>{w}</li>)}</ul>}
    </section>
  );
}
