// Jawaban AI sering "kotor" saat disalin dari chat. Tiap model punya kebiasaan sendiri:
//  • ChatGPT: spasi jadi &#x20;, garis miring \ di ujung baris
//  • Gemini : label "JSON / Copy code", spasi non-breaking (U+00A0), komentar //
//  • DeepSeek/Qwen: blok <think>...</think>, objek gaya JavaScript (kutip tunggal, kunci tanpa kutip)
//  • Umum   : kutip melengkung, koma berlebih, dua blok kode, JSON dibungkus {"project": ...} / array / string
// parseLenient membersihkan bertahap sampai JSON terbaca dan melaporkan apa yang diperbaiki.

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, n) => NAMED[n]);
}

// Ambil JSON dari kurung kurawal pertama sampai terakhir.
export function sliceBraces(text: string): string {
  const body = text.trim();
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  return start >= 0 && end > start ? body.slice(start, end + 1) : body;
}

// Kandidat teks JSON: blok kode ```...``` (yang memuat "scenes" lebih dulu), lalu seluruh teks.
export function candidates(raw: string): string[] {
  const text = raw.replace(/<think>[\s\S]*?<\/think>/gi, "");
  const blocks = [...text.matchAll(/```[a-z]*\s*([\s\S]*?)```/gi)].map((m) => m[1]);
  const ranked = [...blocks.filter((b) => /"?scenes"?\s*:/.test(b)), ...blocks.filter((b) => !/"?scenes"?\s*:/.test(b))];
  return [...ranked, text].filter((c) => c.includes("{"));
}

// Parser longgar (mirip JSON5): komentar, kutip tunggal, kunci tanpa kutip, koma berlebih.
class Unexpected extends Error {}
export function relaxedParse(source: string): unknown {
  let i = 0;
  const s = source;
  const ws = () => {
    for (;;) {
      while (i < s.length && /\s/.test(s[i])) i++;
      if (s.startsWith("//", i)) { while (i < s.length && s[i] !== "\n") i++; }
      else if (s.startsWith("/*", i)) { const end = s.indexOf("*/", i + 2); i = end < 0 ? s.length : end + 2; }
      else return;
    }
  };
  const fail = (msg: string): never => { throw new Unexpected(i >= s.length ? "TERPOTONG" : `${msg} di posisi ${i}`); };
  const str = (): string => {
    const q = s[i++];
    let out = "";
    while (i < s.length && s[i] !== q) {
      if (s[i] === "\\") {
        const n = s[++i];
        if (n === "u") { out += String.fromCharCode(parseInt(s.slice(i + 1, i + 5), 16)); i += 5; continue; }
        out += ({ n: "\n", t: "\t", r: "\r", b: "\b", f: "\f" } as Record<string, string>)[n] ?? n; i++;
      } else out += s[i++];
    }
    if (i >= s.length) fail("string tidak ditutup");
    i++;
    return out;
  };
  const value = (): unknown => {
    ws();
    const c = s[i];
    if (c === undefined) return fail("data berakhir");
    if (c === "{") {
      i++; const obj: Record<string, unknown> = {};
      for (;;) {
        ws();
        if (s[i] === "}") { i++; return obj; }
        let key: string;
        if (s[i] === '"' || s[i] === "'") key = str();
        else { const m = /^[A-Za-z_$][\w$-]*/.exec(s.slice(i)); if (!m) return fail("kunci tidak valid"); key = m[0]; i += key.length; }
        ws(); if (s[i] !== ":") return fail("':' diharapkan"); i++;
        obj[key] = value(); ws();
        if (s[i] === ",") { i++; continue; }
        if (s[i] === "}") { i++; return obj; }
        return fail("',' atau '}' diharapkan");
      }
    }
    if (c === "[") {
      i++; const arr: unknown[] = [];
      for (;;) {
        ws();
        if (s[i] === "]") { i++; return arr; }
        arr.push(value()); ws();
        if (s[i] === ",") { i++; continue; }
        if (s[i] === "]") { i++; return arr; }
        return fail("',' atau ']' diharapkan");
      }
    }
    if (c === '"' || c === "'") return str();
    const lit = /^(true|false|null)/.exec(s.slice(i));
    if (lit) { i += lit[0].length; return lit[0] === "true" ? true : lit[0] === "false" ? false : null; }
    const num = /^-?\d+(\.\d+)?([eE][+-]?\d+)?/.exec(s.slice(i));
    if (num) { i += num[0].length; return Number(num[0]); }
    return fail("karakter tak dikenal");
  };
  const result = value();
  ws();
  if (i < s.length) fail("sisa teks setelah JSON");
  return result;
}

export type Parsed = { data: unknown; notes: string[] } | { error: string };

const STEPS: Array<[string, (s: string) => string]> = [
  ["spasi/karakter tak terlihat dibersihkan", (s) => s.replace(/[  -   　]/g, " ").replace(/[​-‍⁠﻿]/g, "")],
  ["kode HTML (mis. &#x20;) dibersihkan", decodeEntities],
  ["garis miring \\ di ujung baris dibuang", (s) => s.replace(/\\[ \t]*$/gm, "")],
  ["tanda kutip melengkung diganti kutip lurus", (s) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'")],
  ["koma berlebih sebelum } atau ] dibuang", (s) => s.replace(/,\s*([}\]])/g, "$1")],
];

function tryCandidate(raw: string): Parsed {
  let text = raw;
  const notes: string[] = [];
  let firstError = "";
  const attempt = (): unknown | undefined => {
    try { return JSON.parse(sliceBraces(text)); } catch (e: any) { if (!firstError) firstError = e.message; return undefined; }
  };
  let data = attempt();
  if (data !== undefined) return { data, notes };
  for (const [label, fn] of STEPS) {
    const next = fn(text);
    if (next === text) continue;
    text = next; notes.push(label);
    data = attempt();
    if (data !== undefined) return { data, notes };
  }
  try {
    const relaxed = relaxedParse(sliceBraces(text));
    return { data: relaxed, notes: [...notes, "format JSON longgar (komentar, kutip tunggal, kunci tanpa kutip) dirapikan"] };
  } catch (e: any) {
    if (e instanceof Unexpected && e.message === "TERPOTONG") return { error: "TERPOTONG" };
    return { error: firstError || e.message };
  }
}

export function parseLenient(raw: string): Parsed {
  // JSON yang dibungkus sebagai string ("{\"a\":1}") — dibuka dulu.
  const trimmed = raw.trim();
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    try {
      const inner = JSON.parse(trimmed);
      if (typeof inner === "string") {
        const unwrapped = parseLenient(inner);
        if (!("error" in unwrapped)) return { data: unwrapped.data, notes: ["JSON di dalam string dibuka", ...unwrapped.notes] };
      }
    } catch { /* bukan string JSON, lanjut */ }
  }
  let firstError = "";
  for (const candidate of candidates(raw)) {
    const result = tryCandidate(candidate);
    if (!("error" in result)) return result;
    if (!firstError || result.error === "TERPOTONG") firstError = result.error;
  }
  return { error: firstError === "TERPOTONG" ? "Jawaban AI terpotong (kurung tidak lengkap). Minta AI melanjutkan atau membuat project dengan scene lebih sedikit" : firstError || "Tidak ada JSON ditemukan" };
}

// Beberapa model membungkus project: {"project": {...}}, [ {...} ], atau JSON di dalam string.
export function unwrapProject(data: unknown, notes: string[] = []): unknown {
  let current = data;
  for (let n = 0; n < 3; n++) {
    if (typeof current === "string") {
      const inner = parseLenient(current);
      if ("error" in inner) break;
      current = inner.data; notes.push("JSON di dalam string dibuka");
    } else if (Array.isArray(current) && current.length === 1) {
      current = current[0]; notes.push("array pembungkus dibuka");
    } else if (current && typeof current === "object" && !("schemaVersion" in current) && typeof (current as any).project === "object" && (current as any).project) {
      current = (current as any).project; notes.push("pembungkus \"project\" dibuka");
    } else break;
  }
  return current;
}
