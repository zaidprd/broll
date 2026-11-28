// Mixed Type — kata ditumpuk per baris dengan font, berat, ukuran, dan warna berbeda.
// Animasi mengikuti preset "Apple" dari folder AXIS (Apple-Ion):
//  • Masuk: kata muncul satu per satu (0,36 dtk/kata, mulai 0,2 dtk, ease-out-quart).
//    Tiap kata naik dari 16 px, blur 6, opacity 0, warna abu #6E6E73 → warna akhir.
//  • Kata Kunci (k: true): berwarna biru lalu memudar ke warna dasar pada 1,3 → 2,5 dtk.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { getFontFamily, type FontKey } from "../../fonts";
import { SfxCues, type SfxCue, type SfxName } from "../../sfx/library";

type Word = { t: string; f?: "sans" | "script" | "serif"; w?: number; s: number; c?: string; o?: number; k?: boolean; kc?: string; x?: SfxName };
type Line = { words: Word[]; gap?: number; indent?: number; mt?: number };

export type MixedTypeProps = {
  props: { lines: Line[]; align?: "left" | "center"; padding?: number; offsetY?: number; sfx?: boolean | SfxCue[]; mode?: "build" | "single" | "scroll"; fx?: "rise" | "pop" | "slide" | "mask" | "fade" | "drift"; settle?: boolean };
  durationInFrames: number;
  audioEnabled?: boolean;
  sfxVolume?: number;
};

const FONT_KEY: Record<NonNullable<Word["f"]>, FontKey> = { sans: "sans", script: "script", serif: "serif" };

// Parameter animasi (detik) — sama dengan ekspresi pada template Apple-Ion.
const START = 0.2;
const PER_WORD = 0.36;
const RISE = 16;
const BLUR = 6;
const GREY = "#6E6E73";
const KEY_FROM = 1.3;
const KEY_TO = 2.5;

type Fx = NonNullable<MixedTypeProps["props"]["fx"]>;
const easeOutBack = (x: number) => { const c = 1.9; const t = Math.min(1, Math.max(0, x)) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };
// Gaya masuk tiap kata (dari template AXIS): fade = hanya memudar (Italic Classic), drift = naik + blur sebanding ukuran huruf (Italic Mix), rise = naik + blur (Apple-Ion), pop = membesar dengan pantulan, slide = geser dari kiri, mask = terbuka dari bawah.
function fxStyle(fx: Fx, p: number, size = 80): React.CSSProperties {
  switch (fx) {
    case "fade": return {};
    case "drift": return { transform: `translateY(${(1 - p) * size * 0.24}px)`, filter: p < 1 ? `blur(${((1 - p) * Math.min(14, size * 0.08)).toFixed(2)}px)` : undefined };
    case "pop": return { transform: `scale(${0.55 + 0.45 * easeOutBack(p)})`, filter: p < 1 ? `blur(${((1 - p) * 4).toFixed(2)}px)` : undefined };
    case "slide": return { transform: `translateX(${(1 - p) * -70}px)`, filter: p < 1 ? `blur(${((1 - p) * 5).toFixed(2)}px)` : undefined };
    case "mask": return { transform: `translateY(${(1 - p) * 0.45}em)`, clipPath: p < 1 ? `inset(${(1 - p) * 100}% -20% -20% -20%)` : undefined };
    default: return { transform: `translateY(${(1 - p) * RISE}px)`, filter: p < 1 ? `blur(${((1 - p) * BLUR).toFixed(2)}px)` : undefined };
  }
}

const easeOutQuart = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4);

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const n = parseInt(full, 16);
  return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [245, 245, 247];
}
function mixColor(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const m = (x: number, y: number) => Math.round(x + (y - x) * t);
  return `rgb(${m(ar, br)},${m(ag, bg)},${m(ab, bb)})`;
}

export const MixedType: React.FC<MixedTypeProps> = ({ props, durationInFrames, audioEnabled = true, sfxVolume = 0.7 }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const time = frame / fps;
  const { lines, align = "left", padding = 120, offsetY = 0 } = props;
  const exit = interpolate(frame, [Math.max(0, durationInFrames - 8), durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Auto-fit: perkecil seluruh blok bila baris terlebar melebihi lebar kanvas (portrait / square).
  const estWidth = (line: Line) => line.words.reduce((n, w) => n + w.s * (w.f === "script" ? 0.42 : 0.53) * w.t.length, 0) + (line.words.length - 1) * (line.gap ?? 22) + (line.indent ?? 0);
  const widest = Math.max(...lines.map(estWidth));
  const pad = align === "center" ? 60 : Math.min(padding, width * 0.1);
  const fit = Math.min(1, (width - pad * 2) / Math.max(1, widest));
  let index = 0;
  const totalWords = lines.reduce((n, l) => n + l.words.length, 0);
  // Bila kata banyak, percepat sedikit agar semua tampil sebelum clip berakhir.
  const perWord = Math.min(PER_WORD, Math.max(0.16, ((durationInFrames / fps) * 0.55 - START) / Math.max(1, totalWords)));

  // SFX: suara per kata (word.x) + cue tingkat clip (props.sfx). Tanpa keduanya: whoosh halus + pop di kata terakhir.
  const wordCues: SfxCue[] = [];
  let wi0 = 0;
  for (const line of lines) for (const word of line.words) { if (word.x) wordCues.push({ t: START + wi0 * perWord, n: word.x, v: 0.5 }); wi0++; }
  const defaultCues: SfxCue[] = [{ t: START, n: "whoosh-smooth", v: 0.35 }, { t: START + Math.max(0, totalWords - 1) * perWord + 0.1, n: "pop-smooth", v: 0.4 }];
  const cues: SfxCue[] = Array.isArray(props.sfx) ? [...props.sfx, ...wordCues] : wordCues.length ? wordCues : defaultCues;

  const fx: Fx = props.fx ?? "rise";
  const flat = lines.flatMap((l) => l.words);
  const wordStyle = (word: Word, p: number, forceBase?: boolean): React.CSSProperties => {
    const isScript = word.f === "script";
    const base = word.c ?? "#F5F5F7";
    let color = fx === "fade" || fx === "drift" ? base : mixColor(GREY, base, p);
    if (word.k) {
      const keyAmount = 1 - Math.min(1, Math.max(0, (time - KEY_FROM) / (KEY_TO - KEY_FROM)));
      color = mixColor(base, word.kc ?? "#2997FF", forceBase ? 1 : keyAmount * p);
    }
    return {
      fontFamily: getFontFamily(FONT_KEY[word.f ?? "sans"]), fontWeight: isScript ? 400 : word.w ?? 500, fontSize: word.s, lineHeight: 1,
      letterSpacing: isScript ? "-0.01em" : word.s > 100 ? "-0.045em" : "-0.02em", color, opacity: p * (word.o ?? 1), display: "inline-block", whiteSpace: "nowrap",
      ...fxStyle(fx, p, word.s),
    };
  };

  if (props.mode === "single") {
    // Satu kata pada satu waktu, di tengah (gaya Kata-Tunggal): tiap kata 0,45 dtk, fade 0,1 dtk, blur 7 -> 0 dalam 0,25 dtk,
    // melayang naik 22 px selama kata itu tampil; kata terakhir bertahan lebih lama.
    const S0 = 0.15;
    const slot = Math.max(0.3, Math.min(0.45, ((durationInFrames / fps) - S0 - 0.9) / Math.max(1, flat.length - 1)));
    const idx = Math.min(flat.length - 1, Math.max(0, Math.floor((time - S0) / slot)));
    const word = flat[idx];
    const local = Math.max(0, time - S0 - idx * slot);
    const isLast = idx === flat.length - 1;
    const life = isLast ? 0.8 : slot;
    const op = Math.min(1, local / 0.1);
    const blurPx = 7 * (1 - easeOutQuart(local / 0.25));
    const rise = -22 * Math.min(1, local / life);
    const sizeFit = Math.min(1, (width - 160) / Math.max(1, word.s * 0.55 * word.t.length));
    const cuesSingle: SfxCue[] = flat.map((w, i) => ({ t: S0 + i * slot, n: w.x ?? (i === flat.length - 1 ? "pop-smooth" : "tick-b"), v: 0.45 }));
    const sw: Word = { ...word, c: word.c ?? "#F5F5F7" };
    return (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${offsetY}px)`, opacity: exit }}>
        <SfxCues cues={Array.isArray(props.sfx) ? props.sfx : cuesSingle} enabled={audioEnabled && props.sfx !== false} volume={sfxVolume / 0.7} />
        <div style={{ transform: `scale(${sizeFit}) translateY(${rise}px)` }}>
          <span style={{ ...wordStyle(sw, 1, true), opacity: op * (word.o ?? 1), filter: blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : undefined, transform: undefined }}>{word.t}</span>
        </div>
      </div>
    );
  }

  if (props.mode === "scroll") {
    // Satu baris yang bergulir dari kanan ke kiri; kata muncul bergantian (gaya Scroll-Ion).
    const rowW = flat.reduce((n, w) => n + w.s * (w.f === "script" ? 0.42 : 0.5) * w.t.length, 0) + (flat.length - 1) * 24;
    const view = width - pad * 2;
    const travel = Math.max(0, rowW - view);
    const dur = Math.max(0.5, durationInFrames / fps - 0.5);
    const prog = interpolate(time, [START, START + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const slide = easeOutQuart((time - START) / 0.7);
    const x = (1 - slide) * width * 0.35 - prog * travel;
    const cuesScroll: SfxCue[] = [{ t: START, n: "whoosh-smooth", v: 0.35 }, ...flat.map((w, i) => ({ t: START + (i * dur) / Math.max(1, flat.length) * 0.8, n: w.x ?? "tick-b", v: 0.35 }))];
    return (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", paddingLeft: pad, overflow: "hidden", opacity: exit, transform: `translateY(${offsetY}px)` }}>
        <SfxCues cues={Array.isArray(props.sfx) ? props.sfx : cuesScroll} enabled={audioEnabled && props.sfx !== false} volume={sfxVolume / 0.7} />
        <div style={{ display: "flex", alignItems: "baseline", gap: 24, whiteSpace: "nowrap", transform: `translateX(${x}px)` }}>
          {flat.map((word, i) => {
            const ws = START + (i * dur * 0.8) / Math.max(1, flat.length);
            const p = easeOutQuart((time - ws) / 0.3);
            const sweep = Math.min(1, Math.max(0, (time - ws - 0.25) / 0.4)); // biru -> warna dasar setelah kata masuk (Scroll-Ion)
            return <span key={i} style={{ ...wordStyle({ ...word, k: false }, 1), color: mixColor(word.kc ?? "#2997FF", word.c ?? "#F5F5F7", sweep), opacity: p * (word.o ?? 1), transform: undefined, filter: undefined }}>{word.t}</span>;
          })}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center",
      alignItems: align === "center" ? "center" : "flex-start", paddingLeft: align === "center" ? 0 : pad, paddingRight: align === "center" ? 0 : pad,
      transform: `translateY(${offsetY}px)`, opacity: exit,
    }}>
      <div style={{ transform: `scale(${fit * (props.settle ? 1 + 0.5 / Math.max(1, (time - 0.2) / 0.43 + 1) : 1)})`, transformOrigin: align === "center" ? "center center" : "left center", display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start" }}>
      <SfxCues cues={cues} enabled={audioEnabled && props.sfx !== false} volume={sfxVolume / 0.7} />
      {lines.map((line, li) => (
        <div key={li} style={{ display: "flex", alignItems: "baseline", gap: line.gap ?? 22, marginTop: line.mt ?? 0, paddingLeft: line.indent ?? 0, whiteSpace: "nowrap" }}>
          {line.words.map((word, wi) => {
            const p = easeOutQuart((time - START - index++ * perWord) / perWord);
            return (
              <span key={wi} style={wordStyle(word, p)}>{word.t}</span>
            );
          })}
        </div>
      ))}
      </div>
    </div>
  );
};
