// Jawaban AI sering "kotor" saat disalin dari chat: spasi jadi &#x20;, ada garis miring di ujung baris,
// kutip melengkung, atau koma berlebih. Fungsi ini mencoba membersihkannya bertahap sampai JSON terbaca.

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, n) => NAMED[n]);
}

// Ambil JSON dari blok ```json ... ``` atau dari kurung kurawal pertama sampai terakhir.
export function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = (fenced ? fenced[1] : text).trim();
  const start = body.indexOf("{");
  const end = body.lastIndexOf("}");
  return start >= 0 && end > start ? body.slice(start, end + 1) : body;
}

export type Parsed = { data: unknown; notes: string[] } | { error: string };

const STEPS: Array<[string, (s: string) => string]> = [
  ["kode HTML (mis. &#x20;) dibersihkan", decodeEntities],
  ["garis miring \\ di ujung baris dibuang", (s) => s.replace(/\\[ \t]*$/gm, "")],
  ["tanda kutip melengkung diganti kutip lurus", (s) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'")],
  ["koma berlebih sebelum } atau ] dibuang", (s) => s.replace(/,\s*([}\]])/g, "$1")],
];

export function parseLenient(raw: string): Parsed {
  let text = raw;
  const notes: string[] = [];
  let firstError = "";
  for (let i = -1; i < STEPS.length; i++) {
    if (i >= 0) {
      const next = STEPS[i][1](text);
      if (next === text) continue; // langkah ini tidak mengubah apa pun
      text = next;
      notes.push(STEPS[i][0]);
    }
    try {
      return { data: JSON.parse(extractJson(text)), notes };
    } catch (error: any) {
      if (!firstError) firstError = error.message;
    }
  }
  return { error: firstError };
}
