// Mixed Type — kata ditumpuk per baris dengan font, berat, ukuran, dan warna berbeda.
// Animasi mengikuti preset "Apple" dari folder AXIS (Apple-Ion):
//  • Masuk: kata muncul satu per satu (0,36 dtk/kata, mulai 0,2 dtk, ease-out-quart).
//    Tiap kata naik dari 16 px, blur 6, opacity 0, warna abu #737378 → warna akhir.
//  • Kata Kunci (k: true): berwarna biru lalu memudar ke warna dasar pada 1,3 → 2,5 dtk.

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { getFontFamily, type FontKey } from "../../fonts";
import { SfxCues, type SfxCue, type SfxName } from "../../sfx/library";

type Word = { t: string; f?: "sans" | "script" | "serif"; w?: number; s: number; c?: string; o?: number; k?: boolean; kc?: string; x?: SfxName };
type Line = { words: Word[]; gap?: number; indent?: number; mt?: number };

export type MixedTypeProps = {
  props: { lines: Line[]; align?: "left" | "center"; padding?: number; offsetY?: number; sfx?: boolean | SfxCue[] };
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
const GREY = "#737378";
const KEY_FROM = 1.3;
const KEY_TO = 2.5;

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

  return (
    <div style={{
      position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center",
      alignItems: align === "center" ? "center" : "flex-start", paddingLeft: align === "center" ? 0 : pad, paddingRight: align === "center" ? 0 : pad,
      transform: `translateY(${offsetY}px)`, opacity: exit,
    }}>
      <div style={{ transform: `scale(${fit})`, transformOrigin: align === "center" ? "center center" : "left center", display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start" }}>
      <SfxCues cues={cues} enabled={audioEnabled && props.sfx !== false} volume={sfxVolume / 0.7} />
      {lines.map((line, li) => (
        <div key={li} style={{ display: "flex", alignItems: "baseline", gap: line.gap ?? 22, marginTop: line.mt ?? 0, paddingLeft: line.indent ?? 0, whiteSpace: "nowrap" }}>
          {line.words.map((word, wi) => {
            const p = easeOutQuart((time - START - index++ * perWord) / perWord);
            const family = getFontFamily(FONT_KEY[word.f ?? "sans"]);
            const isScript = word.f === "script";
            const base = word.c ?? "#F5F5F7";
            let color = mixColor(GREY, base, p);
            if (word.k) {
              const keyAmount = 1 - Math.min(1, Math.max(0, (time - KEY_FROM) / (KEY_TO - KEY_FROM)));
              color = mixColor(base, word.kc ?? "#4DA8FF", keyAmount * p);
            }
            return (
              <span key={wi} style={{
                fontFamily: family, fontWeight: isScript ? 400 : word.w ?? 500, fontSize: word.s, lineHeight: 1,
                letterSpacing: isScript ? "-0.01em" : word.s > 100 ? "-0.045em" : "-0.02em",
                color, opacity: p * (word.o ?? 1),
                transform: `translateY(${(1 - p) * RISE}px)`,
                filter: p < 1 ? `blur(${((1 - p) * BLUR).toFixed(2)}px)` : undefined,
                display: "inline-block",
              }}>{word.t}</span>
            );
          })}
        </div>
      ))}
      </div>
    </div>
  );
};
