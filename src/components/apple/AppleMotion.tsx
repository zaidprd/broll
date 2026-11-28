import React, { type CSSProperties, type ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../../fonts";
import { SfxCues, type SfxCue } from "../../sfx/library";
import { LucideIcon, type LucideIconName } from "./LucideIcon";
import { iconFor } from "./iconCatalog";

export enum AppleMotionVariant {
  DarkStage = "dark-stage", LightStage = "light-stage", GlassButton = "glass-button", Toggle = "toggle",
  SegmentControl = "segment-control", Metric = "metric", LineChart = "line-chart", Comparison = "comparison",
  DataFlow = "data-flow", Table = "table", ScreenWindow = "screen-window", PresenterGraphic = "presenter-graphic",
  BigStatement = "big-statement", ProcessNetwork = "process-network", SummarySteps = "summary-steps",
}

export interface AppleMotionItem { label: string; value?: string | number; detail?: string; color?: string; icon?: string }
export interface AppleMotionProps {
  variant: AppleMotionVariant; title?: string; subtitle?: string; primary?: string; background?: string;
  value?: string | number; secondaryValue?: string | number; labels?: string[];
  items?: Array<AppleMotionItem | string>; icon?: LucideIconName | "none"; audioEnabled?: boolean; sfxVolume?: number; /** Durasi clip (frame). Dipakai untuk timing animasi/SFX; bila kosong memakai durasi komposisi. */ clipDuration?: number;
}

const DARK = "#000000";
const LIGHT = "#f5f5f7";
const BLUE = "#2997ff";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const editorialEase = Easing.bezier(.16, 1, .3, 1);
const tactileEase = Easing.bezier(.2, .9, .25, 1.18);
const mechanicalEase = Easing.bezier(.65, 0, .35, 1);
const at = (frame: number, duration: number, start: number, end: number, easing = editorialEase) =>
  interpolate(frame, [duration * start, duration * end], [0, 1], { ...clamp, easing });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const normalizeItems = (items: AppleMotionProps["items"], fallback: string[]): AppleMotionItem[] =>
  (items?.length ? items : fallback).map((item) => (typeof item === "string" ? { label: item } : item));

// Liquid Glass (iOS 26): kaca transparan dengan highlight tepi atas dan bayangan lembut.
const glass: CSSProperties = {
  background: "linear-gradient(150deg,rgba(255,255,255,.22),rgba(255,255,255,.07) 55%,rgba(255,255,255,.12))",
  border: "1px solid rgba(255,255,255,.26)",
  boxShadow: "0 24px 60px rgba(2,8,30,.38),inset 0 1.5px rgba(255,255,255,.45),inset 0 -1px rgba(255,255,255,.08)",
  backdropFilter: "blur(18px) saturate(160%)",
  WebkitBackdropFilter: "blur(18px) saturate(160%)",
};

const variantIcon: Record<AppleMotionVariant, LucideIconName> = {
  [AppleMotionVariant.DarkStage]: "microchip", [AppleMotionVariant.LightStage]: "panels-top-left",
  [AppleMotionVariant.GlassButton]: "mouse-pointer-click", [AppleMotionVariant.Toggle]: "toggle-right",
  [AppleMotionVariant.SegmentControl]: "settings", [AppleMotionVariant.Metric]: "gauge",
  [AppleMotionVariant.LineChart]: "chart-no-axes-combined", [AppleMotionVariant.Comparison]: "activity",
  [AppleMotionVariant.DataFlow]: "route", [AppleMotionVariant.Table]: "table-2",
  [AppleMotionVariant.ScreenWindow]: "monitor", [AppleMotionVariant.PresenterGraphic]: "presentation",
  [AppleMotionVariant.BigStatement]: "zap", [AppleMotionVariant.ProcessNetwork]: "network",
  [AppleMotionVariant.SummarySteps]: "list-checks",
};

// Cue sheet SFX per preset — waktu (pecahan durasi) mengikuti momen animasinya masing-masing.
// Sampel dari pack SFX-pilihan (public/sfx). Nama dan durasi sampel: src/sfx/library.tsx.
const CUES: Record<string, SfxCue[]> = {
  [AppleMotionVariant.DarkStage]: [{ t: .03, n: "whoosh-smooth", v: .4 }, { t: .32, n: "gear-soft", v: .35 }, { t: .47, n: "ui-open", v: .45 }, { t: .53, n: "pop-smooth", v: .4 }],
  [AppleMotionVariant.LightStage]: [{ t: .03, n: "whoosh-butter", v: .3 }, { t: .2, n: "pop-slow", v: .35 }, { t: .34, n: "pop-smooth", v: .3 }, { t: .5, n: "ui-enter", v: .35 }],
  [AppleMotionVariant.GlassButton]: [{ t: .03, n: "whoosh-fast", v: .3 }, { t: .49, n: "ui-button", v: .9 }, { t: .55, n: "pop-smooth", v: .35 }],
  [AppleMotionVariant.Toggle]: [{ t: .03, n: "whoosh-fast", v: .25 }, { t: .46, n: "ui-click", v: .7 }, { t: .56, n: "tick-hi", v: .5 }],
  [AppleMotionVariant.SegmentControl]: [{ t: .03, n: "whoosh-fast", v: .25 }, { t: .34, n: "tick-a", v: .5 }, { t: .47, n: "tick-c", v: .5 }, { t: .62, n: "ui-button", v: .85 }, { t: .66, n: "pop-smooth", v: .3 }],
  [AppleMotionVariant.Metric]: [{ t: .03, n: "whoosh-smooth", v: .3 }, { t: .3, n: "riser-short", v: .3 }, { t: .65, n: "data-collect", v: .5 }],
  [AppleMotionVariant.LineChart]: [{ t: .03, n: "whoosh-data", v: .3 }, { t: .3, n: "riser-smooth", v: .25 }, { t: .76, n: "data-collect", v: .5 }],
  [AppleMotionVariant.Comparison]: [{ t: .03, n: "whoosh-fast", v: .3 }, { t: .35, n: "whoosh-simple", v: .25 }, { t: .66, n: "pop-smooth", v: .4 }],
  [AppleMotionVariant.DataFlow]: [{ t: .03, n: "whoosh-data", v: .3 }, { t: .3, n: "tick-a", v: .45 }, { t: .45, n: "tick-c", v: .45 }, { t: .6, n: "tick-b", v: .45 }, { t: .73, n: "data-cine", v: .45 }],
  [AppleMotionVariant.Table]: [{ t: .03, n: "whoosh-simple", v: .25 }, { t: .3, n: "type", v: .35 }, { t: .34, n: "type", v: .35 }, { t: .38, n: "type", v: .35 }, { t: .72, n: "pop-slow", v: .35 }],
  [AppleMotionVariant.ScreenWindow]: [{ t: .03, n: "whoosh-smooth", v: .3 }, { t: .14, n: "ui-open", v: .45 }, { t: .5, n: "tick-hi", v: .4 }, { t: .66, n: "ui-button", v: .85 }],
  [AppleMotionVariant.PresenterGraphic]: [{ t: .03, n: "whoosh-smooth", v: .3 }, { t: .3, n: "pop-smooth", v: .35 }],
  [AppleMotionVariant.BigStatement]: [{ t: .03, n: "whoosh-deep", v: .4 }, { t: .37, n: "ui-premium", v: .5 }],
  [AppleMotionVariant.ProcessNetwork]: [{ t: .03, n: "whoosh-data", v: .3 }, { t: .3, n: "pop-smooth", v: .3 }, { t: .42, n: "pop-smooth", v: .3 }, { t: .54, n: "pop-smooth", v: .3 }, { t: .7, n: "gear-premium", v: .35 }, { t: .76, n: "data-collect", v: .45 }],
  [AppleMotionVariant.SummarySteps]: [{ t: .03, n: "whoosh-simple", v: .3 }, { t: .3, n: "tick-b", v: .45 }, { t: .45, n: "tick-b", v: .45 }, { t: .6, n: "tick-b", v: .45 }, { t: .78, n: "pop-open", v: .45 }],
};

const AudioCues: React.FC<{ enabled: boolean; variant: AppleMotionVariant; duration: number; volume?: number }> = ({ enabled, variant, duration, volume = 1 }) => (
  <SfxCues cues={CUES[variant] ?? CUES[AppleMotionVariant.DarkStage]} enabled={enabled} volume={volume} durationInFrames={duration} relative />
);

const MOTES = [
  { x: 14, y: 22, r: 3, sx: 0.7, sy: 0.5, ph: 0.2 },
  { x: 28, y: 74, r: 4, sx: 0.5, sy: 0.8, ph: 1.4 },
  { x: 46, y: 18, r: 2.5, sx: 0.9, sy: 0.6, ph: 2.1 },
  { x: 64, y: 82, r: 3.5, sx: 0.6, sy: 0.9, ph: 3.0 },
  { x: 78, y: 28, r: 4.5, sx: 0.8, sy: 0.4, ph: 4.1 },
  { x: 88, y: 66, r: 3, sx: 0.5, sy: 0.7, ph: 5.2 },
  { x: 36, y: 48, r: 2, sx: 0.4, sy: 0.6, ph: 2.7 },
  { x: 72, y: 52, r: 2.5, sx: 0.7, sy: 0.5, ph: 0.9 },
];

// Latar Apple (iOS 26): wallpaper gradien lembut — biru dalam, ayunan hijau-teal, lipatan biru terang.
// Hanya lapisan radial-gradient (murah dirender), bergeser pelan mengikuti frame.
const WALLPAPER_AT_CANVAS = true;
const Wallpaper: React.FC<{ primary: string; frame: number; duration: number; light?: boolean; payoff?: number }> = ({ primary, frame, duration, light, payoff = 0 }) => {
  const enter = at(frame, duration, 0, .25);
  const drift = Math.sin(frame / 90);
  const drift2 = Math.cos(frame / 110);
  const angle = 118 + drift * 5;
  const angle2 = 62 + drift2 * 5;
  const hex = (v: number) => Math.round(v).toString(16).padStart(2, "0");
  const layers = light
    ? [
        `linear-gradient(${angle}deg, transparent 36%, rgba(150,190,255,.55) 58%, rgba(200,170,255,.30) 70%, transparent 86%)`,
        `linear-gradient(${angle2}deg, rgba(170,225,255,.50) 0%, transparent 46%)`,
        `linear-gradient(100deg, transparent 42%, ${primary}${hex(14 + payoff * 20)} 58%, transparent 74%)`,
        "linear-gradient(160deg,#F8FAFF 0%,#EEF2FF 55%,#F6F0FF 100%)",
      ]
    : [
        `linear-gradient(${angle}deg, transparent 36%, rgba(26,86,255,.72) 58%, rgba(80,150,255,.34) 68%, transparent 84%)`,
        `linear-gradient(${angle2}deg, rgba(10,142,114,.62) 0%, rgba(16,160,128,.24) 30%, transparent 54%)`,
        `linear-gradient(100deg, transparent 40%, ${primary}${hex(18 + payoff * 26)} 56%, transparent 72%)`,
        "linear-gradient(180deg, rgba(120,200,255,.10) 0%, transparent 38%)",
        "linear-gradient(160deg,#050A22 0%,#091645 48%,#061B3C 100%)",
      ];
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: layers.join(","), opacity: enter }} />;
};

const LightField: React.FC<{
  primary: string; frame: number; duration: number; light?: boolean; transparent?: boolean; focus?: [number, number]; payoff?: number;
}> = ({ primary, frame, duration, light, transparent, focus = [62, 45], payoff = 0 }) => {
  // Wallpaper kini digambar di level kanvas penuh (lihat <Wallpaper> di AppleMotion) agar portrait/square ikut terisi.
  if (transparent || WALLPAPER_AT_CANVAS) return null;
  const enter = at(frame, duration, 0, .25);
  const drift = Math.sin(frame / 90);
  const drift2 = Math.cos(frame / 110);
  // Lipatan sutra miring (bukan lingkaran): terasa seperti wallpaper iOS 26, tanpa bentuk bola/orbit.
  const angle = 118 + drift * 5;
  const angle2 = 62 + drift2 * 5;
  const layers = light
    ? [
        `linear-gradient(${angle}deg, transparent 36%, rgba(150,190,255,.55) 58%, rgba(200,170,255,.30) 70%, transparent 86%)`,
        `linear-gradient(${angle2}deg, rgba(170,225,255,.50) 0%, transparent 46%)`,
        `linear-gradient(100deg, transparent 42%, ${primary}${Math.round(14 + payoff * 20).toString(16).padStart(2, "0")} 58%, transparent 74%)`,
        "linear-gradient(160deg,#F8FAFF 0%,#EEF2FF 55%,#F6F0FF 100%)",
      ]
    : [
        `linear-gradient(${angle}deg, transparent 36%, rgba(26,86,255,.72) 58%, rgba(80,150,255,.34) 68%, transparent 84%)`,
        `linear-gradient(${angle2}deg, rgba(10,142,114,.62) 0%, rgba(16,160,128,.24) 30%, transparent 54%)`,
        `linear-gradient(100deg, transparent 40%, ${primary}${Math.round(18 + payoff * 26).toString(16).padStart(2, "0")} 56%, transparent 72%)`,
        "linear-gradient(180deg, rgba(120,200,255,.10) 0%, transparent 38%)",
        "linear-gradient(160deg,#050A22 0%,#091645 48%,#061B3C 100%)",
      ];
  return <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: layers.join(","), opacity: enter }} />;
};

const GlassSheen: React.FC<{ progress: number; opacity?: number }> = ({ progress, opacity = 0.24 }) => {
  if (progress <= 0.01 || progress >= 0.99) return null;
  const x = mix(-35, 135, progress);
  return (
    <div style={{
      position: "absolute", top: -20, bottom: -20, left: `${x}%`, width: 110,
      background: `linear-gradient(90deg,transparent,rgba(255,255,255,${opacity}),transparent)`,
      transform: "skewX(-20deg)", filter: "blur(6px)", pointerEvents: "none",
    }} />
  );
};

// Aksen diterangkan 55% ke putih agar teks kecil tetap terbaca di atas wallpaper gradien dan kaca.
const tint = (color: string, amount = 0.55): string => {
  const m = /^#([0-9a-f]{6})/i.exec(color);
  if (!m) return color;
  const n = parseInt(m[1], 16);
  const mixc = (c: number) => Math.round(c + (255 - c) * amount);
  return `rgb(${mixc((n >> 16) & 255)},${mixc((n >> 8) & 255)},${mixc(n & 255)})`;
};

const Eyebrow: React.FC<{ children: ReactNode; color?: string; progress?: number }> = ({ children, color = "rgba(255,255,255,.52)", progress = 1 }) => (
  <div style={{ font: `600 13px ${fonts.sans}`, letterSpacing: ".1em", textTransform: "uppercase", color: tint(color), opacity: progress, transform: `translateY(${(1 - progress) * 10}px)` }}>
    {children}
  </div>
);

// Animasi teks kinetik Apple (resep template Apple-Ion), dipakai di SEMUA judul:
//  • kata masuk satu per satu (0,16-0,36 dtk per kata), naik 0,22em, blur 6, dari abu ke warna teks (ease-out-quart)
//  • seluruh blok teks mengecil pelan dari skala 1,2 ke 1,04 (zoom-settle)
//  • kata terakhir berwarna aksen lalu memudar ke warna teks.
const easeOutQuart = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4);
// Gaya teks kinetik = resep dari preset Text 01-06 (template AXIS), bukan karangan:
//  ion   = Text 04 / Apple-Ion : kata berurutan 0,36 dtk, naik 16 px + blur 6, abu ke putih, zoom-settle, kata kunci biru memudar
//  fade  = Text 01 / Italic Classic : tiap kata hanya memudar masuk (tanpa naik), kata kunci blur-in
//  drift = Text 02-03 / Italic Mix : naik 0,24em + blur 0,08em (sebanding ukuran huruf), pelan
//  sweep = Text 06 / Scroll-Ion : kata masuk bergantian, tiap kata biru lalu putih
// (Text 05 / Kata Tunggal hanya cocok untuk satu kata, jadi tidak dipakai untuk judul.)
export type KineticKind = "ion" | "fade" | "drift" | "sweep";
const kineticPer = (n: number, kind: KineticKind) => kind === "ion" ? Math.min(0.36, Math.max(0.16, 1.5 / n)) : kind === "drift" ? Math.min(0.35, Math.max(0.15, 1.6 / n)) : kind === "sweep" ? Math.min(0.3, Math.max(0.14, 1.4 / n)) : Math.min(0.14, Math.max(0.08, 0.9 / n));
export const kineticDuration = (text: string, kind: KineticKind): number => {
  const n = Math.max(1, text.split(" ").filter(Boolean).length);
  const per = kineticPer(n, kind);
  if (kind === "ion") return (n - 1) * per + per * 1.3;
  if (kind === "drift") return (n - 1) * per + 0.55;
  if (kind === "sweep") return (n - 1) * per + 0.75;
  return (n - 1) * per + 0.8;
};
const pxOf = (style?: CSSProperties): number => {
  const m = typeof style?.font === "string" ? /(\d+(?:\.\d+)?)px/.exec(style.font) : null;
  return m ? parseFloat(m[1]) : 60;
};
const KineticText: React.FC<{ children: ReactNode; delay?: number; accent?: string; style?: CSSProperties; progress?: number; kind?: KineticKind }> = ({ children, delay = 0.25, accent, style, kind = "ion" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps - delay;
  const text = typeof children === "string" ? children : "";
  const words = text.split(" ").filter(Boolean);
  const baseColor = typeof style?.color === "string" ? style.color : "#F5F5F7";
  if (!words.length) return <div style={style}>{children}</div>;
  const n = words.length;
  const per = kineticPer(n, kind);
  const keyAmount = 1 - Math.min(1, Math.max(0, (time - 1.1) / 1.2));
  const wrap: CSSProperties = { paddingBottom: ".12em", ...style };
  const accentOn = (i: number) => (accent && i === n - 1 ? accent : undefined);
  const px = pxOf(style);

  if (kind === "fade") {
    return (
      <div style={wrap}>
        {words.map((word, i) => {
          const p = easeOutQuart((time - i * per) / 0.32);
          const key = accentOn(i);
          const blur = key ? Math.max(0, 1 - Math.min(1, Math.max(0, (time - i * per) / 0.7))) * 6 : 0;
          return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, filter: blur > 0.05 ? `blur(${blur.toFixed(1)}px)` : undefined, color: key ? mixRgb(baseColor, key, keyAmount) : baseColor }}>{word}{i < n - 1 ? " " : ""}</span>;
        })}
      </div>
    );
  }
  if (kind === "drift") {
    const blurMax = Math.min(14, px * 0.08);
    return (
      <div style={wrap}>
        {words.map((word, i) => {
          const p = easeOutQuart((time - i * per) / 0.55);
          const key = accentOn(i);
          return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, transform: `translateY(${(1 - p) * 0.24}em)`, filter: p < 1 ? `blur(${((1 - p) * blurMax).toFixed(1)}px)` : undefined, color: key ? mixRgb(baseColor, key, keyAmount) : baseColor }}>{word}{i < n - 1 ? " " : ""}</span>;
        })}
      </div>
    );
  }
  if (kind === "sweep") {
    return (
      <div style={wrap}>
        {words.map((word, i) => {
          const ws = i * per;
          const p = easeOutQuart((time - ws) / 0.3);
          const sweepAmt = Math.min(1, Math.max(0, (time - ws - 0.25) / 0.4));
          return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, color: mixRgb(accent ?? "#2997FF", baseColor, sweepAmt) }}>{word}{i < n - 1 ? " " : ""}</span>;
        })}
      </div>
    );
  }
  const settle = 1 + 0.2 / Math.max(1, Math.max(0, time) / 0.43 + 1);
  return (
    <div style={{ ...wrap, transform: `scale(${settle})`, transformOrigin: "left top" }}>
      {words.map((word, i) => {
        const p = easeOutQuart((time - i * per) / (per * 1.3));
        const key = accentOn(i);
        const target = key ? mixRgb(baseColor, key, keyAmount) : baseColor;
        return (
          <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, transform: `translateY(${(1 - p) * 0.22}em)`, filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined, color: p < 1 ? mixRgb("#6E6E73", target, p) : target }}>
            {word}{i < n - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};
// Deskripsi muncul SETELAH judul selesai (kata terakhir sudah tampil), memakai gerak halus yang sama dengan Apple-Ion.
const SubText: React.FC<{ children: ReactNode; title: string; kind: KineticKind; delay?: number; style?: CSSProperties }> = ({ children, title, kind, delay = 0.25, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = easeOutQuart((frame / fps - (delay + kineticDuration(title, kind) + 0.12)) / 0.6);
  return <div style={{ ...style, opacity: p, transform: `translateY(${(1 - p) * 12}px)`, filter: p < 1 ? `blur(${((1 - p) * 5).toFixed(1)}px)` : undefined }}>{children}</div>;
};
const hex3 = (c: string): [number, number, number] => {
  const m = /^#?([0-9a-f]{6})/i.exec(c.trim());
  const n = m ? parseInt(m[1], 16) : 0xf5f5f7;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mixRgb = (from: string, to: string, t: number): string => {
  const [a1, a2, a3] = hex3(from), [b1, b2, b3] = hex3(to);
  const k = (x: number, y: number) => Math.round(x + (y - x) * t);
  return `rgb(${k(a1, b1)},${k(a2, b2)},${k(a3, b3)})`;
};
const MaskLine = KineticText;
// Tata letak portrait: preset yang sudah punya versi portrait memakai kanvas desain 720x1280 (bukan 1280x720 yang diperkecil).
const PortraitCtx = React.createContext(false);
const usePortrait = () => React.useContext(PortraitCtx);
const PORTRAIT_READY = new Set<string>(Object.values(AppleMotionVariant));

const IconBox: React.FC<{ icon?: LucideIconName; primary: string; size?: number; progress?: number; rotate?: number; style?: CSSProperties }> = ({ icon, primary, size = 34, progress = 1, rotate = 0, style }) =>
  icon ? <div style={{ display: "grid", placeItems: "center", opacity: progress, transform: `scale(${.72 + progress * .28}) rotate(${rotate}deg)`, ...style }}><LucideIcon name={icon} size={size} color={primary} /></div> : null;

const DarkStage: React.FC<{ title: string; subtitle?: string; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, primary, frame, duration, icon, transparent }) => {
  const silhouette = at(frame, duration, .02, .18);
  const edge = at(frame, duration, .08, .26);
  const titleIn = at(frame, duration, .05, .24);
  const sub = at(frame, duration, .16, .34);
  const pins = at(frame, duration, .3, .48, mechanicalEase);
  const activate = at(frame, duration, .46, .6, tactileEase);
  const settle = at(frame, duration, .14, .46);
  const { fps: stageFps } = useVideoConfig();
  const P = usePortrait();
  const pillIn = easeOutQuart((frame / stageFps - (0.25 + kineticDuration(title, "ion") + 0.12 + 0.4)) / 0.6);
  const scan = mix(-30, 125, edge);
  const flareOp = Math.sin(activate * Math.PI) * .72;

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[72, 48]} payoff={activate} />
      <div style={P ? { position: "absolute", left: 56, top: 150, width: 470, zIndex: 2, transform: "scale(1.3)", transformOrigin: "top left" } : { position: "absolute", left: 76, top: 76, width: 575, zIndex: 2 }}>
        <Eyebrow progress={titleIn} color={`${primary}dd`}>SISTEM · AKTIVASI</Eyebrow>
        <MaskLine kind="ion" delay={0.25} accent={primary} style={{ marginTop: 18, font: `600 72px/.97 ${fonts.sans}`, letterSpacing: "-.035em" }}>{title}</MaskLine>
        <SubText title={title} kind="ion" delay={0.25} style={{ font: `21px/1.5 ${fonts.sans}`, color: "rgba(255,255,255,.58)", maxWidth: 510, marginTop: 24 }}>{subtitle}</SubText>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginTop: 30, padding: "10px 18px", borderRadius: 999, ...glass, background: "rgba(255,255,255,.1)", opacity: pillIn, transform: `translateY(${(1 - pillIn) * 10}px)` }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: activate > .4 ? primary : "rgba(255,255,255,.4)", boxShadow: activate > .4 ? `0 0 12px ${primary}` : "none" }} />
          <span style={{ font: `600 13px ${fonts.sans}`, letterSpacing: ".06em", color: activate > .5 ? tint(primary, .45) : "rgba(255,255,255,.78)" }}>
            {activate > .55 ? "INTI PROSESOR · AKTIF" : "INISIALISASI · SIAP"}
          </span>
        </div>
      </div>

      <div style={P ? { position: "absolute", left: 180, top: 760, width: 360, height: 360, perspective: 900, transform: "scale(1.25)", transformOrigin: "center" } : { position: "absolute", right: 104, top: 142, width: 360, height: 360, perspective: 900 }}>
        {/* VectorCraft Precision HUD Reticle */}
        <Img
          src={staticFile("vectors/hud-reticle.svg")}
          style={{
            position: "absolute", inset: -42, width: 444, height: 444,
            opacity: edge * (.2 + activate * .22),
            transform: `rotate(${-frame * 0.25}deg) scale(${.92 + settle * .08})`,
            pointerEvents: "none",
          }}
        />
        <div style={{
          position: "absolute", inset: 25, borderRadius: 82,
          background: `linear-gradient(145deg,#101419,${primary}1a 48%,#070809)`,
          border: `1px solid rgba(255,255,255,${.06 + edge * .22})`,
          boxShadow: `0 40px 95px rgba(0,0,0,.54),inset 0 0 58px ${primary}${activate > .5 ? "36" : "14"},inset 0 1px rgba(255,255,255,.22)`,
          opacity: silhouette,
          transform: `rotateX(${(1 - settle) * 14}deg) rotateY(${(1 - settle) * -20}deg) scale(${.86 + settle * .14 + Math.sin(activate * Math.PI) * .028})`,
          overflow: "hidden",
        }}>
          {/* VectorCraft Silicon Die Substrate */}
          <Img
            src={staticFile("vectors/chip-die.svg")}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: .48 + activate * .36, pointerEvents: "none" }}
          />
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${scan}%`, width: 96, background: "linear-gradient(90deg,transparent,rgba(255,255,255,.38),transparent)", filter: "blur(8px)", transform: "skewX(-18deg)" }} />
          <IconBox icon={icon} primary={activate > .3 ? "#fff" : primary} size={110} progress={pins} style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 0 ${10 + activate * 22}px ${primary})` }} />
          {[0, 1, 2, 3].map((side) => (
            <div key={side} style={{
              position: "absolute", left: side < 2 ? `${25 + side * 50}%` : side === 2 ? -9 : undefined,
              right: side === 3 ? -9 : undefined, top: side >= 2 ? "25%" : side === 0 ? -9 : undefined, bottom: side === 1 ? -9 : undefined,
              width: side < 2 ? 3 : 18, height: side < 2 ? 18 : 3, background: primary, boxShadow: `0 0 12px ${primary}`,
              opacity: at(frame, duration, .4 + side * .025, .48 + side * .025),
            }} />
          ))}
        </div>
        {[0, 1].map((i) => (
          <div key={i} style={{
            position: "absolute", inset: -8 - i * 28, borderRadius: i ? "50%" : 96,
            border: `1px solid ${primary}${i ? "28" : "48"}`, opacity: edge,
            transform: `rotate(${(i ? 1 : -1) * frame * .08}deg) scale(${1 + activate * (i ? .035 : .02)})`,
          }} />
        ))}
        {/* EffectCraft Anamorphic Activation Flare */}
        {flareOp > 0.02 && (
          <Img
            src={staticFile("fx/anamorphic-flare.png")}
            style={{
              position: "absolute", left: "50%", top: "50%", width: 520, height: 150,
              transform: `translate(-50%,-50%) scaleX(${.6 + activate * .8})`, opacity: flareOp,
              mixBlendMode: transparent ? "normal" : "screen", pointerEvents: "none",
            }}
          />
        )}
        <div style={{ position: "absolute", left: "50%", top: "50%", width: 18 + activate * 340, height: 18 + activate * 340, borderRadius: "50%", border: `2px solid ${primary}`, opacity: activate * (1 - settle), transform: "translate(-50%,-50%)" }} />
      </div>
    </>
  );
};

const LightStage: React.FC<{ title: string; subtitle?: string; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const label = at(frame, duration, .04, .18);
  const type = at(frame, duration, .12, .34);
  const italic = at(frame, duration, .22, .4);
  const lock = at(frame, duration, .54, .67, tactileEase);
  const sub = at(frame, duration, .48, .66);
  const sheen = at(frame, duration, .62, .85, mechanicalEase);

  return (
    <>
      <LightField light primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[68, 46]} payoff={lock} />
      <div style={P ? { position: "absolute", left: 56, top: 140, width: 470, zIndex: 2, transform: "scale(1.3)", transformOrigin: "top left" } : { position: "absolute", left: 82, top: 82, width: 575, zIndex: 2 }}>
        <Eyebrow color="#6e6e73" progress={label}>EDISI PRODUK · 02</Eyebrow>
        <MaskLine kind="fade" delay={0.25} style={{ font: `600 78px/1 ${fonts.sans}`, color: transparent ? "#FFFFFF" : "#1d1d1f", marginTop: 24, letterSpacing: "-.035em" }}>
          {title.split(" ").slice(0, -2).join(" ") || title}
        </MaskLine>
        <MaskLine kind="drift" delay={0.9} style={{ font: `700 78px/1 ${fonts.sans}`, color: primary, marginTop: 2, letterSpacing: "-.035em" }}>
          {title.split(" ").slice(-2).join(" ")}
        </MaskLine>
        <div style={{ width: 56, height: 2.5, background: primary, marginTop: 28, transform: `scaleX(${sub})`, transformOrigin: "left" }} />
        <SubText title={title} kind="drift" delay={0.9} style={{ font: `18px/1.55 ${fonts.sans}`, color: transparent ? "rgba(255,255,255,.78)" : "rgba(29,29,31,.62)", maxWidth: 470, marginTop: 18 }}>{subtitle}</SubText>
      </div>

      <div style={P ? { position: "absolute", left: 165, top: 780, width: 390, height: 390, transform: "scale(1.1)", transformOrigin: "center" } : { position: "absolute", right: 105, top: 130, width: 390, height: 390 }}>
        {[0, 1, 2].map((i) => {
          const p = at(frame, duration, .18 + i * .08, .42 + i * .08, mechanicalEase);
          const positions = [[0, 78], [118, 0], [118, 118]];
          return (
            <div key={i} style={{
              position: "absolute", left: positions[i][0], top: positions[i][1],
              width: i ? 230 : 105, height: i === 2 ? 230 : 105, borderRadius: 30,
              background: `linear-gradient(145deg,rgba(255,255,255,.88),${primary}${i === 2 ? "1c" : "0f"})`,
              border: "1px solid rgba(29,29,31,.12)",
              boxShadow: "0 26px 60px rgba(34,40,45,.13),inset 0 1px white",
              backdropFilter: "blur(12px)", opacity: p, overflow: "hidden",
              transform: `translate(${(1 - p) * (i === 0 ? -90 : 70)}px,${(1 - p) * (i === 1 ? -70 : 65)}px) rotate(${(1 - p) * (i === 0 ? -8 : 6)}deg)`,
            }}>
              {i === 2 && (
                <>
                  <Img src={staticFile("vectors/prism-emblem.svg")} style={{ position: "absolute", inset: 14, width: "calc(100% - 28px)", height: "calc(100% - 28px)", opacity: .34, transform: `rotate(${frame * 0.15}deg)`, pointerEvents: "none" }} />
                  <GlassSheen progress={sheen} opacity={0.55} />
                </>
              )}
            </div>
          );
        })}
        <IconBox icon={icon} primary="#18181b" size={92} progress={lock} rotate={(1 - lock) * -18} style={{ position: "absolute", left: 118, top: 118, width: 230, height: 230, filter: `drop-shadow(0 12px 18px ${primary}35)` }} />
        <div style={{ position: "absolute", left: 110, top: 110, width: 246, height: 246, borderRadius: 36, border: `2px solid ${primary}`, opacity: lock * (1 - at(frame, duration, .68, .78)), transform: `scale(${.9 + lock * .16})` }} />
      </div>
    </>
  );
};

const KIND_BY_TAG: Record<string, KineticKind> = { "TELEMETRI · LANGSUNG": "drift", "ANALISIS · TREN": "fade", "PERBANDINGAN · DAMPAK": "drift", "ALUR · SISTEM": "sweep", "AUDIT · PERANGKAT": "ion", "ORKESTRASI · JARINGAN": "sweep" };
const KIND_BY_INDEX: Record<string, KineticKind> = { KLIK: "ion", SAKELAR: "fade", MODE: "sweep" };
const InteractionTitle: React.FC<{ title: string; subtitle?: string; primary: string; frame: number; duration: number; index: string }> = ({ title, subtitle, primary, frame, duration, index }) => {
  const P = usePortrait();
  const a = at(frame, duration, .02, .18);
  const b = at(frame, duration, .1, .25);
  return (
    <div style={P ? { position: "absolute", left: 56, top: 130, width: 470, transform: "scale(1.3)", transformOrigin: "top left" } : { position: "absolute", left: 82, top: 70, width: 540 }}>
      <Eyebrow progress={a} color={`${primary}cc`}>INTERAKSI · {index}</Eyebrow>
      <KineticText kind={KIND_BY_INDEX[index] ?? "ion"} delay={0.3} accent={primary} style={{ font: `700 48px/1.02 ${fonts.sans}`, letterSpacing: "-.05em", marginTop: 15 }}>{title}</KineticText>
      <SubText title={title} kind={KIND_BY_INDEX[index] ?? "ion"} delay={0.3} style={{ font: `17px/1.45 ${fonts.sans}`, color: "rgba(255,255,255,.52)", marginTop: 13, maxWidth: 480 }}>{subtitle}</SubText>
    </div>
  );
};

const GlassButton: React.FC<{ title: string; subtitle?: string; value: string | number; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, value, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const enter = at(frame, duration, .16, .32);
  const approach = at(frame, duration, .31, .47, mechanicalEase);
  const contact = at(frame, duration, .47, .53, Easing.in(Easing.cubic));
  const release = at(frame, duration, .53, .63, tactileEase);
  const success = at(frame, duration, .61, .76);
  const ripple = at(frame, duration, .51, .73);
  const sheen = at(frame, duration, .35, .58, mechanicalEase);
  const x = mix(300, 165, approach);
  const y = mix(155, 42, approach);

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[62, 61]} payoff={success} />
      <InteractionTitle title={title} subtitle={subtitle} primary={primary} frame={frame} duration={duration} index="KLIK" />
      <div style={{ position: "absolute", left: "50%", top: P ? "62%" : "61%", transform: P ? "translate(-50%,-50%) scale(1.55)" : "translate(-50%,-50%)", zIndex: 2 }}>
        <div style={{
          ...glass, minWidth: 380, padding: "26px 56px", borderRadius: 999, textAlign: "center", font: `700 25px ${fonts.sans}`,
          overflow: "hidden", transform: `scale(${(.9 + enter * .1) * (1 - contact * .065 + release * .03)})`,
          boxShadow: `0 24px 60px rgba(0,0,0,.35),0 0 ${success * 34}px ${primary}45,inset 0 1px rgba(255,255,255,.28)`,
          border: `1px solid ${success > .4 ? primary : "rgba(255,255,255,.2)"}`,
          opacity: enter, position: "relative",
        }}>
          <GlassSheen progress={sheen} opacity={0.32} />
          <span style={{ opacity: 1 - success, transform: `translateY(${-success * 18}px)`, display: "inline-block" }}>{value}</span>
          <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, opacity: success, transform: `translateY(${(1 - success) * 18}px)`, color: "white" }}>
            <LucideIcon name="list-checks" size={27} color={primary} />Berhasil diterapkan
          </span>
          <i style={{ position: "absolute", left: "50%", top: "50%", width: 160, height: 160, borderRadius: "50%", border: `2px solid ${primary}`, opacity: (1 - ripple) * .75, transform: `translate(-50%,-50%) scale(${ripple * 2.2})` }} />
          <i style={{ position: "absolute", left: "50%", top: "50%", width: 120, height: 120, borderRadius: "50%", border: "1.5px solid rgba(255,255,255,.7)", opacity: (1 - ripple) * .55, transform: `translate(-50%,-50%) scale(${ripple * 1.5})` }} />
        </div>
        {success > 0.15 && (
          <Img
            src={staticFile("vectors/spark-flare.svg")}
            style={{
              position: "absolute", right: -22, top: -22, width: 52, height: 52,
              opacity: Math.sin(success * Math.PI), transform: `scale(${.6 + success * .6}) rotate(${success * 35}deg)`, pointerEvents: "none",
            }}
          />
        )}
        {icon !== undefined && (
          <div style={{ position: "absolute", left: x, top: y, opacity: enter, transform: `rotate(${(1 - approach) * -10}deg) scale(${1 - contact * .18 + release * .08})`, filter: "drop-shadow(0 8px 12px rgba(0,0,0,.65))" }}>
            <Img src={staticFile("vectors/cursor-apple.svg")} style={{ width: 44, height: 44 }} />
          </div>
        )}
      </div>
    </>
  );
};

// Toggle iOS: trek 51:31, knob putih dengan bayangan lembut, trek berubah abu → warna sistem.
const Toggle: React.FC<{ title: string; subtitle?: string; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, primary, frame, duration, transparent }) => {
  const P = usePortrait();
  const enter = at(frame, duration, .17, .31);
  const pointer = at(frame, duration, .3, .45, mechanicalEase);
  const press = at(frame, duration, .45, .51);
  const move = at(frame, duration, .52, .65, tactileEase);
  const done = at(frame, duration, .64, .77);
  const W = 300, H = 182, M = 12, K = H - M * 2;
  const knobW = K + press * (1 - done) * 22; // knob melebar sedikit saat ditekan, seperti iOS
  const knobX = M + move * (W - M * 2 - K) - (knobW - K) * move;

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[62, 62]} payoff={done} />
      <InteractionTitle title={title} subtitle={subtitle} primary={primary} frame={frame} duration={duration} index="SAKELAR" />
      <div style={{ position: "absolute", left: "50%", top: P ? "62%" : "64%", transform: P ? "translate(-50%,-50%) scale(1.6)" : "translate(-50%,-50%)", opacity: enter }}>
        <div style={{ position: "relative", width: W, height: H, borderRadius: H / 2, background: "#39393D", boxShadow: "0 18px 50px rgba(0,0,0,.35)", overflow: "hidden", transform: `scale(${.94 + enter * .06})` }}>
          <div style={{ position: "absolute", inset: 0, background: primary, opacity: move }} />
          <div style={{ position: "absolute", top: M, left: knobX, width: knobW, height: K, borderRadius: K / 2, background: "#FFFFFF", boxShadow: "0 6px 16px rgba(0,0,0,.30),0 1px 3px rgba(0,0,0,.25)" }} />
        </div>
        <div style={{ position: "absolute", left: M + K / 2 + (1 - pointer) * 170, top: M + K / 2 + (1 - pointer) * 110, opacity: enter * (1 - done * .6), transform: `scale(${1 - press * .16})`, filter: "drop-shadow(0 8px 12px rgba(0,0,0,.55))" }}>
          <Img src={staticFile("vectors/cursor-apple.svg")} style={{ width: 42, height: 42 }} />
        </div>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 26, padding: "7px 14px", borderRadius: 999, ...glass, font: `600 13px ${fonts.sans}`, color: done > .6 ? "#FFFFFF" : "rgba(255,255,255,.6)", opacity: enter }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: done > .6 ? primary : "rgba(255,255,255,.35)" }} />
          {done > .75 ? "Performa aktif" : "Siap diaktifkan"}
        </div>
      </div>
    </>
  );
};

const SegmentControl: React.FC<{ title: string; subtitle?: string; value: string | number; labels: string[]; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, value, labels, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const enter = at(frame, duration, .15, .29);
  const inspect1 = at(frame, duration, .3, .42, mechanicalEase);
  const inspect2 = at(frame, duration, .43, .54, mechanicalEase);
  const select = at(frame, duration, .55, .68, tactileEase);
  const done = at(frame, duration, .68, .8);
  const selected = Math.min(labels.length - 1, Math.max(0, Math.round(Number(value) || labels.length - 1)));
  const focusPos = inspect2 < 1 ? inspect1 * Math.min(1, selected) : mix(Math.min(1, selected), selected, select);

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[63, 60]} payoff={done} />
      <InteractionTitle title={title} subtitle={subtitle} primary={primary} frame={frame} duration={duration} index="MODE" />
      <div style={{ position: "absolute", left: "50%", top: P ? "62%" : "61%", width: 850, transform: P ? "translate(-50%,-50%) scale(.8)" : "translate(-50%,-50%)", display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ position: "relative", width: 68, height: 68, flexShrink: 0 }}>
          <Img src={staticFile("vectors/hud-reticle.svg")} style={{ position: "absolute", inset: -14, width: 96, height: 96, opacity: enter * .55, transform: `rotate(${frame * .6}deg)`, pointerEvents: "none" }} />
          <IconBox icon={icon} primary={done ? primary : "rgba(255,255,255,.75)"} size={38} progress={enter} rotate={select * 150 + inspect1 * 45 + inspect2 * 45} style={{ width: 68, height: 68, borderRadius: 22, ...glass }} />
        </div>
        <div style={{ ...glass, display: "flex", padding: 7, borderRadius: 22, flex: 1, position: "relative", opacity: enter, transform: `translateY(${(1 - enter) * 25}px)`, overflow: "hidden" }}>
          <GlassSheen progress={done} opacity={0.22} />
          <div style={{
            position: "absolute", left: 7, top: 7, bottom: 7, width: `calc((100% - 14px) / ${labels.length})`, borderRadius: 15,
            background: done ? `linear-gradient(180deg,${primary}38,${primary}18)` : "rgba(255,255,255,.12)",
            border: `1px solid ${done ? primary : "rgba(255,255,255,.18)"}`,
            boxShadow: `0 8px 24px rgba(0,0,0,.22),0 0 ${done * 22}px ${primary}30`,
            transform: `translateX(${focusPos * 100}%)`,
          }} />
          {labels.map((label, i) => (
            <div key={label} style={{ flex: 1, padding: "20px 12px", textAlign: "center", font: `${i === selected && done > .4 ? 700 : 500} 16px ${fonts.sans}`, color: i === selected && done > .4 ? "white" : "rgba(255,255,255,.52)", zIndex: 1, transform: `translateY(${i === selected ? -done * 2 : 0}px)` }}>
              {label}
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: "50%", top: "77%", font: `700 12px ${fonts.mono}`, letterSpacing: ".13em", color: primary, opacity: done, transform: `translate(-50%,${(1 - done) * 12}px)` }}>
        MODE TERPILIH · {labels[selected]}
      </div>
    </>
  );
};

const DataTitle: React.FC<{ title: string; subtitle?: string; primary: string; frame: number; duration: number; tag: string }> = ({ title, subtitle, primary, frame, duration, tag }) => {
  const P = usePortrait();
  const p = at(frame, duration, .02, .17);
  const s = at(frame, duration, .12, .27);
  return (
    <div style={P ? { position: "absolute", left: 56, top: 130, width: 470, display: "flex", flexDirection: "column", gap: 18, transform: "scale(1.3)", transformOrigin: "top left" } : { position: "absolute", left: 78, top: 60, right: 78, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
      <div>
        <Eyebrow progress={p} color={`${primary}c8`}>{tag}</Eyebrow>
        <KineticText kind={KIND_BY_TAG[tag] ?? "drift"} delay={0.3} accent={primary} style={{ font: `700 43px/1.05 ${fonts.sans}`, letterSpacing: "-.045em", marginTop: 11 }}>{title}</KineticText>
      </div>
      <SubText title={title} kind={KIND_BY_TAG[tag] ?? "drift"} delay={0.3} style={{ font: `15px/1.5 ${fonts.sans}`, color: "rgba(255,255,255,.5)", ...(P ? { width: "100%", textAlign: "left" as const } : { width: 390, textAlign: "right" as const }) }}>{subtitle}</SubText>
    </div>
  );
};

const Metric: React.FC<{ title: string; subtitle?: string; value: string | number; secondary: string | number; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, value, secondary, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const shell = at(frame, duration, .18, .32);
  const gauge = at(frame, duration, .3, .68, Easing.inOut(Easing.cubic));
  const overshoot = at(frame, duration, .55, .68, tactileEase);
  const settle = at(frame, duration, .68, .76);
  const status = at(frame, duration, .73, .86);
  const sheen = at(frame, duration, .65, .88, mechanicalEase);

  const raw = String(value);
  const m = raw.match(/^([^\d-]*)(-?\d+(?:[.,]\d+)?)(.*)$/);
  const target = m ? Number(m[2].replace(",", ".")) : 0;
  const decimals = m?.[2].match(/[.,](\d+)/)?.[1].length ?? 0;
  const count = settle < 1 ? target * gauge + Math.sin(overshoot * Math.PI) * Math.max(1, target * .055) : target;
  const shown = m ? `${m[1]}${count.toFixed(decimals).replace(".", m[2].includes(",") ? "," : ".")}${m[3]}` : raw;
  const arc = 220 * gauge;

  // Exact tip point along M55 235 A135 135 0 1 1 305 235 (center 180, 184.01, radius 135)
  const tipRad = ((157.81 + gauge * 224.38) * Math.PI) / 180;
  const tipX = 180 + 135 * Math.cos(tipRad);
  const tipY = 184.01 + 135 * Math.sin(tipRad);

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[64, 60]} payoff={status} />
      <DataTitle title={title} subtitle={subtitle} primary={primary} frame={frame} duration={duration} tag="TELEMETRI · LANGSUNG" />
      <div style={{ position: "absolute", left: "50%", top: P ? "63%" : "61%", width: 780, height: 356, transform: P ? "translate(-50%,-50%) scale(.85)" : "translate(-50%,-50%)", ...glass, borderRadius: 42, opacity: shell, overflow: "hidden" }}>
        <GlassSheen progress={sheen} opacity={0.22} />
        <Img src={staticFile("vectors/hud-reticle.svg")} style={{ position: "absolute", left: 45, top: 20, width: 310, height: 310, opacity: shell * .42, transform: `rotate(${-frame * .2}deg)`, pointerEvents: "none" }} />
        <svg viewBox="0 0 360 300" style={{ position: "absolute", left: 25, top: 18, width: 350, height: 300, overflow: "visible" }}>
          <defs>
            <linearGradient id="metric-arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={primary} stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path d="M55 235 A135 135 0 1 1 305 235" pathLength="220" fill="none" stroke="rgba(255,255,255,.09)" strokeWidth="16" strokeLinecap="round" />
          <path d="M55 235 A135 135 0 1 1 305 235" pathLength="220" fill="none" stroke="url(#metric-arc-grad)" strokeWidth="16" strokeLinecap="round" strokeDasharray="220" strokeDashoffset={220 - arc} style={{ filter: `drop-shadow(0 0 ${6 + status * 12}px ${primary})` }} />
          {gauge > 0.02 && (
            <circle cx={tipX} cy={tipY} r={8 + Math.sin(status * Math.PI) * 3} fill="#FFFFFF" stroke={primary} strokeWidth="4" style={{ filter: `drop-shadow(0 0 14px ${primary})` }} />
          )}
        </svg>
        <IconBox icon={icon} primary={primary} size={42} progress={gauge} rotate={-35 + gauge * 70} style={{ position: "absolute", left: 174, top: 158, width: 52, height: 52, transformOrigin: "50% 50%" }} />
        <div style={{ position: "absolute", left: 410, top: 72 }}>
          <Eyebrow progress={shell}>NILAI SAAT INI</Eyebrow>
          <div style={{ font: `800 94px ${fonts.sans}`, fontVariantNumeric: "tabular-nums", letterSpacing: "-.075em", marginTop: 10, transform: `scale(${.96 + Math.sin(overshoot * Math.PI) * .04})`, transformOrigin: "left" }}>{shown}</div>
          <div style={{ display: "inline-flex", gap: 9, alignItems: "center", padding: "9px 15px", borderRadius: 999, background: `${primary}1c`, border: `1px solid ${primary}44`, color: primary, font: `700 14px ${fonts.mono}`, opacity: status, transform: `translateY(${(1 - status) * 12}px)` }}>
            ↗ {secondary}
          </div>
        </div>
      </div>
    </>
  );
};

const LineChart: React.FC<{ title: string; subtitle?: string; value: string | number; labels: string[]; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, value, labels, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const shell = at(frame, duration, .16, .29);
  const iconIn = at(frame, duration, .23, .36);
  const first = at(frame, duration, .33, .55, Easing.inOut(Easing.cubic));
  const pause = at(frame, duration, .55, .62);
  const finish = at(frame, duration, .62, .78, Easing.inOut(Easing.cubic));
  const callout = at(frame, duration, .76, .88, tactileEase);
  const draw = first * .56 + finish * .44;
  const path = "M 32 225 C 105 220,120 188,190 194 C 245 200,265 142,325 150 C 365 156,395 96,455 111 C 512 124,535 57,604 68 C 660 76,704 29,770 38";
  const areaPath = `${path} L 770 250 L 32 250 Z`;
  const trackerX = mix(32, 770, draw);

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[65, 61]} payoff={callout} />
      <DataTitle title={title} subtitle={subtitle} primary={primary} frame={frame} duration={duration} tag="ANALISIS · TREN" />
      <div style={{ position: "absolute", left: "50%", top: P ? "64%" : "62%", width: P ? 640 : 980, height: P ? 560 : 400, transform: P ? "translate(-50%,-50%) scale(1.05)" : "translate(-50%,-50%)", ...glass, borderRadius: 38, opacity: shell, padding: "28px 42px", boxSizing: "border-box", overflow: "hidden" }}>
        <GlassSheen progress={callout} opacity={0.18} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
            <IconBox icon={icon} primary={primary} size={30} progress={iconIn} style={{ width: 44, height: 44, borderRadius: 15, background: `${primary}18`, border: `1px solid ${primary}38` }} />
            <b style={{ font: `700 20px ${fonts.mono}`, letterSpacing: ".04em" }}>{value}</b>
            <span style={{ font: `700 13px ${fonts.mono}`, color: tint(primary), opacity: callout, padding: "6px 12px", borderRadius: 99, background: `${primary}16`, border: `1px solid ${primary}40` }}>PERTUMBUHAN +24,8%</span>
          </div>
        </div>
        <svg viewBox="0 0 800 270" preserveAspectRatio={P ? "none" : undefined} style={{ width: "100%", height: P ? 360 : 270, overflow: "visible", marginTop: P ? 24 : 5 }}>
          <defs>
            <linearGradient id="chart-area-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={primary} stopOpacity="0.34" />
              <stop offset="100%" stopColor={primary} stopOpacity="0.0" />
            </linearGradient>
            <clipPath id="chart-area-clip">
              <rect x="0" y="-30" width={trackerX} height="310" />
            </clipPath>
          </defs>
          {[55, 120, 185, 250].map((y, i) => (
            <line key={y} x1="25" x2="780" y1={y} y2={y} stroke="rgba(255,255,255,.08)" strokeDasharray={i < 3 ? "4 6" : undefined} opacity={at(frame, duration, .24 + i * .025, .4 + i * .025)} />
          ))}
          <path d={areaPath} fill="url(#chart-area-fill)" clipPath="url(#chart-area-clip)" />
          {draw > 0.02 && draw < 0.99 && (
            <line x1={trackerX} x2={trackerX} y1="20" y2="250" stroke={`${primary}55`} strokeWidth="1.5" strokeDasharray="4 4" />
          )}
          <path d={path} pathLength="1" fill="none" stroke={primary} strokeWidth="7" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - draw} style={{ filter: `drop-shadow(0 0 ${6 + callout * 10}px ${primary})` }} />
          <ellipse cx="325" cy="150" rx={(5 + pause * 3) / (P ? .695 : 1)} ry={(5 + pause * 3) / (P ? 1.333 : 1)} fill="#000000" stroke={primary} strokeWidth="4" opacity={pause} />
          <ellipse cx="770" cy="38" rx={(6 + Math.sin(callout * Math.PI) * 5) / (P ? .695 : 1)} ry={(6 + Math.sin(callout * Math.PI) * 5) / (P ? 1.333 : 1)} fill="#fff" stroke={primary} strokeWidth="5" opacity={callout} style={{ filter: `drop-shadow(0 0 12px ${primary})` }} />
          <g opacity={callout} transform={`translate(${(1 - callout) * 18} 0)`}>
            <rect x="616" y="-18" width="132" height="42" rx="13" fill="#111216" stroke={`${primary}88`} />
            <text x="682" y="8" textAnchor="middle" fill="#fff" fontFamily={fonts.mono} fontSize="12">PUNCAK EKSPOR</text>
          </g>
        </svg>
        {callout > 0.25 && (
          <Img src={staticFile("vectors/spark-flare.svg")} style={{ position: "absolute", right: 44, top: 82, width: 42, height: 42, opacity: callout, transform: `scale(${.6 + callout * .4})`, pointerEvents: "none" }} />
        )}
        <div style={{ display: "flex", justifyContent: "space-between", font: `11px ${fonts.mono}`, color: "rgba(255,255,255,.38)", padding: "0 18px" }}>
          {(labels.length ? labels : ["MULAI", "PROSES", "HASIL"]).map((x) => <span key={x}>{x}</span>)}
        </div>
      </div>
    </>
  );
};

const Comparison: React.FC<{ title: string; subtitle?: string; items: AppleMotionItem[]; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, items, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const shell = at(frame, duration, .17, .3);
  const before = at(frame, duration, .25, .42);
  const sweep = at(frame, duration, .43, .66, mechanicalEase);
  const settle = at(frame, duration, .64, .75, tactileEase);
  const payoff = at(frame, duration, .72, .86);
  const left = items[0] ?? { label: "Sebelum", value: "92%" };
  const right = items[1] ?? { label: "Sesudah", value: "37%" };

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[58, 61]} payoff={payoff} />
      <DataTitle title={title} subtitle={subtitle} primary={primary} frame={frame} duration={duration} tag="PERBANDINGAN · DAMPAK" />
      <div style={{ position: "absolute", left: "50%", top: P ? "64%" : "62%", width: P ? 620 : 930, height: P ? 760 : 365, transform: P ? "translate(-50%,-50%) scale(1.06)" : "translate(-50%,-50%)", ...glass, borderRadius: 38, overflow: "hidden", opacity: shell }}>
        <GlassSheen progress={payoff} opacity={0.2} />
        <div style={{ position: "absolute", inset: 0, display: "grid", ...(P ? { gridTemplateRows: `${50 - sweep * 12}% ${50 + sweep * 12}%` } : { gridTemplateColumns: `${50 - sweep * 12}% ${50 + sweep * 12}%` }) }}>
          <div style={{ padding: "54px 48px", filter: `saturate(${1 - sweep * .72})`, opacity: .72 + .28 * before }}>
            <Eyebrow progress={before}>SEBELUM</Eyebrow>
            <div style={{ font: `700 25px ${fonts.sans}`, marginTop: 22 }}>{left.label}</div>
            <div style={{ font: `800 82px ${fonts.sans}`, letterSpacing: "-.07em", marginTop: 10 }}>{left.value ?? "92%"}</div>
            <svg viewBox="0 0 280 55" style={{ width: 260, marginTop: 22 }}>
              <path d="M0 28 C25 4,42 51,68 25 S110 8,135 31 S176 52,204 20 S246 4,280 29" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="4" />
            </svg>
          </div>
          <div style={{ padding: "54px 48px", background: `linear-gradient(110deg,${primary}08,${primary}24)`, transform: `translateX(${(1 - settle) * 26}px)`, position: "relative" }}>
            <Eyebrow color={primary} progress={settle}>SESUDAH</Eyebrow>
            <div style={{ font: `700 25px ${fonts.sans}`, marginTop: 22 }}>{right.label}</div>
            <div style={{ font: `800 82px ${fonts.sans}`, letterSpacing: "-.07em", marginTop: 10, color: "#fff" }}>{right.value ?? "37%"}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 21, opacity: payoff }}>
              <IconBox icon={icon} primary={primary} size={27} />
              <svg viewBox="0 0 235 48" style={{ width: 235 }}>
                <path d="M0 25 C28 22,43 27,67 24 S110 23,135 25 S178 24,205 25 S222 25,235 25" fill="none" stroke={primary} strokeWidth="4" strokeDasharray="235" strokeDashoffset={235 - payoff * 235} style={{ filter: `drop-shadow(0 0 8px ${primary})` }} />
              </svg>
            </div>
            {payoff > 0.25 && (
              <Img src={staticFile("vectors/spark-flare.svg")} style={{ position: "absolute", right: 32, top: 32, width: 44, height: 44, opacity: payoff, transform: `scale(${.6 + payoff * .4})`, pointerEvents: "none" }} />
            )}
          </div>
        </div>
        <div style={{ position: "absolute", left: P ? 0 : `${50 - sweep * 12}%`, right: P ? 0 : undefined, top: P ? `${50 - sweep * 12}%` : 0, bottom: P ? undefined : 0, width: P ? undefined : 2.5, height: P ? 2.5 : undefined, background: `linear-gradient(${P ? "90deg," : ""}transparent,${primary},transparent)`, boxShadow: `0 0 ${12 + payoff * 18}px ${primary}`, transform: `translateX(${Math.sin(settle * Math.PI) * 5}px)` }} />
      </div>
    </>
  );
};

const nodeIcons: LucideIconName[] = ["workflow", "panels-top-left", "microchip", "monitor"];
const DataFlow: React.FC<{ title: string; subtitle?: string; items: AppleMotionItem[]; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, items, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const shown = items.slice(0, 4);
  const complete = at(frame, duration, .78, .9);
  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[58, 61]} payoff={complete} />
      <DataTitle title={title} subtitle={subtitle} primary={primary} frame={frame} duration={duration} tag="ALUR · SISTEM" />
      <div style={P ? { position: "absolute", left: "50%", top: 900, width: 400, transform: "translate(-50%,-50%) scale(1.55)", display: "grid", gridTemplateColumns: "168px 168px", gap: 36, justifyContent: "center" } : { position: "absolute", left: "50%", top: "62%", width: 1020, transform: "translate(-50%,-50%)", display: "flex", alignItems: "center" }}>
        {shown.map((item, i) => {
          const start = .18 + i * .15;
          const node = at(frame, duration, start, start + .1, tactileEase);
          const active = at(frame, duration, start + .1, start + .18);
          const packet = i < shown.length - 1 ? at(frame, duration, start + .13, start + .28, mechanicalEase) : 0;
          const semantic = item.icon ?? iconFor(item.label, item.detail) ?? (i === 2 && icon ? icon : nodeIcons[i]);
          return (
            <React.Fragment key={item.label}>
              <div style={{
                ...glass, width: 168, height: 164, borderRadius: i === 3 ? 34 : 48, display: "grid", placeItems: "center", textAlign: "center",
                opacity: node, transform: `scale(${.82 + node * .18 + Math.sin(active * Math.PI) * .035})`,
                border: `1px solid ${active > .4 ? primary : "rgba(255,255,255,.16)"}`,
                boxShadow: `0 24px 55px rgba(0,0,0,.28),0 0 ${active * 26}px ${primary}30`,
                position: "relative", overflow: "hidden",
              }}>
                {active > 0.3 && (
                  <Img src={staticFile("vectors/hud-reticle.svg")} style={{ position: "absolute", inset: -16, width: "calc(100% + 32px)", height: "calc(100% + 32px)", opacity: active * .25, transform: `rotate(${frame * .4}deg)`, pointerEvents: "none" }} />
                )}
                <div style={{ position: "relative", zIndex: 1 }}>
                  <IconBox icon={semantic} primary={active > .3 ? primary : "rgba(255,255,255,.65)"} size={38} progress={node} style={{ margin: "0 auto 18px" }} />
                  <div style={{ font: `700 16px ${fonts.sans}` }}>{item.label}</div>
                  <div style={{ font: `700 10px ${fonts.mono}`, letterSpacing: ".12em", color: active > .5 ? primary : "rgba(255,255,255,.35)", marginTop: 9 }}>{active > .6 ? "AKTIF" : "MENUNGGU"}</div>
                </div>
              </div>
              {!P && i < shown.length - 1 && (
                <div style={{ height: 28, flex: 1, position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 13, height: 2, background: "rgba(255,255,255,.1)" }} />
                  <div style={{ position: "absolute", left: 0, top: 13, width: `${packet * 100}%`, height: 2.5, background: primary, boxShadow: `0 0 12px ${primary}` }} />
                  <div style={{ position: "absolute", left: `${packet * 100}%`, top: 7, width: 14, height: 14, borderRadius: "50%", background: "white", boxShadow: `0 0 16px ${primary}`, opacity: packet * (1 - at(frame, duration, start + .27, start + .29)) }} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: 55, transform: "translateX(-50%)", font: `700 12px ${fonts.mono}`, letterSpacing: ".13em", color: primary, opacity: complete, display: "flex", alignItems: "center", gap: 8 }}>
        <Img src={staticFile("vectors/spark-flare.svg")} style={{ width: 20, height: 20 }} />
        ALUR SELESAI · HASIL SIAP
      </div>
    </>
  );
};

const Table: React.FC<{ title: string; subtitle?: string; items: AppleMotionItem[]; labels: string[]; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, items, labels, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const shell = at(frame, duration, .15, .28);
  const grid = at(frame, duration, .25, .45, mechanicalEase);
  const scan = at(frame, duration, .43, .74, Easing.linear);
  const validate = at(frame, duration, .67, .82);

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[63, 62]} payoff={validate} />
      <DataTitle title={title} subtitle={subtitle} primary={primary} frame={frame} duration={duration} tag="AUDIT · PERANGKAT" />
      <div style={{ position: "absolute", left: "50%", top: P ? "64%" : "62%", width: P ? 620 : 960, transform: P ? "translate(-50%,-50%) scale(1.05)" : "translate(-50%,-50%)", ...glass, borderRadius: 34, overflow: "hidden", opacity: shell }}>
        <GlassSheen progress={validate} opacity={0.18} />
        <div style={{ height: 54, display: "flex", alignItems: "center", gap: 13, padding: "0 25px", borderBottom: "1px solid rgba(255,255,255,.09)" }}>
          <IconBox icon={icon} primary={primary} size={25} progress={grid} rotate={(1 - grid) * -25} />
          <span style={{ font: `700 11px ${fonts.mono}`, letterSpacing: ".14em", color: "rgba(255,255,255,.52)" }}>TABEL KONFIGURASI</span>
        </div>
        <div style={{ position: "relative", clipPath: `inset(0 ${100 - grid * 100}% 0 0)` }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr", padding: P ? "20px 24px" : "16px 28px", font: `700 ${P ? 14 : 11}px ${fonts.mono}`, letterSpacing: ".12em", color: "rgba(255,255,255,.38)" }}>
            {(labels.length ? labels : ["NAMA", "NILAI", "STATUS"]).slice(0, 3).map((x) => <span key={x}>{x}</span>)}
          </div>
          {items.slice(0, 5).map((item, i) => {
            const row = at(frame, duration, .34 + i * .055, .43 + i * .055);
            const checked = at(frame, duration, .67 + i * .035, .75 + i * .035);
            return (
              <div key={item.label} style={{
                display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr", padding: P ? "30px 24px" : "17px 28px", borderTop: "1px solid rgba(255,255,255,.075)",
                font: `${P ? 20 : 15}px ${fonts.sans}`, opacity: row, transform: `translateX(${(1 - row) * 18}px)`,
                background: checked > 0.5 ? `${primary}08` : "transparent",
              }}>
                <b>{item.label}</b>
                <span style={{ color: "rgba(255,255,255,.68)" }}>{item.value ?? `${88 - i * 7}%`}</span>
                <span style={{ display: "flex", gap: 9, alignItems: "center", color: checked ? tint(item.color ?? primary, 0.6) : "rgba(255,255,255,.5)" }}>
                  <span style={{ width: 17, height: 17, borderRadius: 5, border: `1px solid ${checked ? item.color ?? primary : "rgba(255,255,255,.22)"}`, background: checked > .55 ? `${item.color ?? primary}22` : "transparent", display: "grid", placeItems: "center", fontSize: 11, transform: `scale(${.8 + checked * .2})` }}>
                    {checked > .55 ? "✓" : ""}
                  </span>
                  {item.detail ?? "Aktif"}
                </span>
              </div>
            );
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 42, transform: "translateY(-100%)", background: `linear-gradient(180deg,transparent,${primary}28)`, opacity: scan * (1 - validate), pointerEvents: "none" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 2.5, background: `linear-gradient(90deg,transparent,${primary},transparent)`, boxShadow: `0 0 18px ${primary}`, opacity: scan * (1 - validate) }} />
        </div>
      </div>
    </>
  );
};

const ScreenWindow: React.FC<{ title: string; subtitle?: string; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const iconIn = at(frame, duration, .03, .16);
  const expand = at(frame, duration, .13, .4, tactileEase);
  const ui = at(frame, duration, .36, .52);
  const cursor = at(frame, duration, .5, .66, mechanicalEase);
  const select = at(frame, duration, .65, .76, tactileEase);
  const ripple = at(frame, duration, .66, .84);
  const x = P ? mix(560, 430, cursor) : mix(720, 580, cursor);
  const y = P ? mix(640, 520, cursor) : mix(330, 238, cursor);

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[52, 53]} payoff={select} />
      <div style={P ? { position: "absolute", left: 56, top: 130, zIndex: 3, width: 470, transform: "scale(1.3)", transformOrigin: "top left" } : { position: "absolute", left: 74, top: 50, zIndex: 3 }}>
        <Eyebrow progress={iconIn} color={`${primary}cc`}>TAMPILAN · PENGATURAN</Eyebrow>
        <KineticText kind="ion" delay={0.3} accent={primary} style={{ font: `600 54px/1.05 ${fonts.sans}`, letterSpacing: "-.03em", marginTop: 12 }}>{title}</KineticText>
        <SubText title={title} kind="ion" delay={0.3} style={{ font: `16px ${fonts.sans}`, color: "rgba(255,255,255,.5)", marginTop: 8 }}>{subtitle}</SubText>
      </div>
      <div style={{ position: "absolute", left: "50%", top: P ? "66%" : "63%", width: P ? 620 : 900, height: P ? 760 : 430, transform: `translate(-50%,-50%) scale(${(.18 + expand * .82) * (P ? 1.05 : 1)}) rotateX(${(1 - expand) * 12}deg) rotateY(${(1 - expand) * -15}deg)`, transformOrigin: "50% 50%", ...glass, borderRadius: 32, overflow: "hidden", opacity: iconIn, perspective: 1000 }}>
        <GlassSheen progress={select} opacity={0.22} />
        <IconBox icon={icon} primary={primary} size={130} progress={1 - ui} style={{ position: "absolute", inset: 0 }} />
        <div style={{ opacity: ui }}>
          <div style={{ height: 52, borderBottom: "1px solid rgba(255,255,255,.1)", display: "flex", alignItems: "center", padding: "0 20px", gap: 8 }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} style={{ width: 11, height: 11, borderRadius: "50%", background: c }} />)}
            <span style={{ margin: "auto", font: `12px ${fonts.mono}`, color: "rgba(255,255,255,.45)" }}>PENGATURAN GRAFIS</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: P ? "1fr" : ".65fr 1.35fr", gridTemplateRows: P ? "auto 1fr" : undefined, height: P ? 708 : 378 }}>
            <aside style={P ? { borderBottom: "1px solid rgba(255,255,255,.08)", padding: "22px 24px 14px", display: "flex", gap: 10, flexWrap: "wrap" } : { borderRight: "1px solid rgba(255,255,255,.08)", padding: 28 }}>
              {["Sistem", "Layar", "Grafis", "Tentang"].map((navItem, i) => (
                <div key={navItem} style={{ padding: "12px 14px", borderRadius: 10, background: i === 2 ? `${primary}20` : "transparent", color: i === 2 ? "white" : "rgba(255,255,255,.42)", font: `14px ${fonts.sans}`, marginBottom: 5, border: i === 2 ? `1px solid ${primary}40` : "1px solid transparent" }}>
                  {navItem}
                </div>
              ))}
            </aside>
            <main style={{ padding: P ? "34px 30px" : 34, position: "relative", fontSize: P ? 22 : undefined }}>
              <Eyebrow>Aplikasi aktif</Eyebrow>
              <div style={{ font: `700 ${P ? 34 : 25}px/1.1 ${fonts.sans}`, marginTop: 12 }}>Preferensi performa grafis</div>
              {["Hemat daya · Grafis bawaan", "Performa tinggi · GPU dedicated"].map((label, i) => (
                <div key={label} style={{ marginTop: 24, padding: "18px 20px", borderRadius: 16, border: `1px solid ${i === 1 && select > .3 ? primary : "rgba(255,255,255,.11)"}`, background: i === 1 ? `${primary}${select > .3 ? "24" : "08"}` : "rgba(255,255,255,.025)", boxShadow: i === 1 && select > .3 ? `0 0 28px ${primary}28` : "none", font: `15px ${fonts.sans}`, transform: `scale(${i === 1 ? 1 + Math.sin(select * Math.PI) * .018 : 1})` }}>
                  {label}
                  {i === 1 && <span style={{ float: "right", color: primary, opacity: select, fontWeight: 700 }}>✓ Dipilih</span>}
                </div>
              ))}
            </main>
          </div>
        </div>
        {ripple > 0.02 && ripple < 0.98 && (
          <div style={{ position: "absolute", left: x, top: y, width: 70, height: 70, borderRadius: "50%", border: `2px solid ${primary}`, opacity: 1 - ripple, transform: `translate(-50%,-50%) scale(${.3 + ripple * 1.6})`, pointerEvents: "none" }} />
        )}
        {icon !== undefined && (
          <div style={{ position: "absolute", left: x, top: y, opacity: ui, transform: `scale(${1 - select * .15})`, filter: "drop-shadow(0 8px 10px rgba(0,0,0,.65))" }}>
            <Img src={staticFile("vectors/cursor-apple.svg")} style={{ width: 40, height: 40 }} />
          </div>
        )}
      </div>
    </>
  );
};

const PresenterGraphic: React.FC<{ title: string; subtitle?: string; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const portrait = at(frame, duration, .04, .26);
  const rim = at(frame, duration, .16, .38);
  const card = at(frame, duration, .25, .5, tactileEase);
  const pointer = at(frame, duration, .48, .64);
  const copy = at(frame, duration, .57, .75);

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[34, 56]} payoff={copy} />
      <div style={{ position: "absolute", left: P ? 145 : 90, bottom: 0, width: 430, height: 570, opacity: portrait, transformOrigin: "bottom center", transform: `translateX(${(1 - portrait) * -60}px) scale(${P ? .8 : 1})` }}>
        <Img src={staticFile("vectors/hud-reticle.svg")} style={{ position: "absolute", left: -12, top: 8, width: 380, height: 380, opacity: rim * .52, transform: `rotate(${frame * .2}deg)`, pointerEvents: "none" }} />
        <div style={{ position: "absolute", left: 30, top: 45, width: 300, height: 300, borderRadius: "48% 52% 44% 46%", background: `radial-gradient(circle at 48% 31%,#f1c4a9 0 22%,#242128 23% 44%,${primary} 45% 70%,#111218 71%)`, boxShadow: `-16px 20px 0 ${primary}18,0 40px 70px rgba(0,0,0,.38)`, transform: `translateY(${Math.sin(frame / 32) * 3}px)` }} />
        <div style={{ position: "absolute", left: 2, top: 25, width: 350, height: 350, borderRadius: "50%", border: `1px solid ${primary}70`, opacity: rim, clipPath: "inset(0 0 0 50%)" }} />
        <div style={{ position: "absolute", left: 34, bottom: 65 }}>
          <Eyebrow progress={rim} color={primary}>PRESENTER · UTAMA</Eyebrow>
          <div style={{ font: `400 30px ${fonts.playfair}`, marginTop: 9, opacity: rim }}>Penjelasan yang meyakinkan</div>
        </div>
      </div>
      <div style={{ position: "absolute", right: P ? 27 : 82, top: P ? 110 : 155, width: 665, padding: "48px 52px", ...glass, borderRadius: 36, opacity: card, transform: `translateX(${(1 - card) * 85}px) rotateY(${(1 - card) * -8}deg)`, overflow: "hidden" }}>
        <GlassSheen progress={copy} opacity={0.22} />
        <Img src={staticFile("vectors/prism-emblem.svg")} style={{ position: "absolute", right: -30, bottom: -30, width: 170, height: 170, opacity: .14, pointerEvents: "none" }} />
        <Eyebrow progress={card}>INTI PEMBAHASAN</Eyebrow>
        <KineticText kind="fade" delay={0.3} accent={primary} style={{ font: `400 54px/1.04 ${fonts.classic}`, marginTop: 19 }}>{title}</KineticText>
        <SubText title={title} kind="fade" delay={0.3} style={{ font: `700 21px/1.45 ${fonts.displayItalic}`, color: primary, marginTop: 18 }}>{subtitle}</SubText>
        <div style={{ height: 1, background: "rgba(255,255,255,.14)", margin: "30px 0 22px", transform: `scaleX(${copy})`, transformOrigin: "left" }} />
        <div style={{ font: `15px/1.55 ${fonts.sans}`, color: "rgba(255,255,255,.5)", opacity: copy }}>Informasi utama hadir berdampingan dengan presenter, tetap jelas tanpa kehilangan hubungan personal.</div>
      </div>
      <div style={{ position: "absolute", left: 438, top: 318, width: 130, height: 2.5, background: `linear-gradient(90deg,${primary},transparent)`, transform: `scaleX(${pointer}) rotate(-8deg)`, transformOrigin: "left", boxShadow: `0 0 11px ${primary}` }} />
      <IconBox icon={icon} primary={primary} size={31} progress={pointer} rotate={(1 - pointer) * -20} style={{ position: "absolute", left: 424, top: 292, width: 54, height: 54, borderRadius: 18, background: "#101114", border: `1px solid ${primary}66`, boxShadow: `0 0 22px ${primary}33` }} />
    </>
  );
};

const BigStatement: React.FC<{ title: string; subtitle?: string; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const charge = at(frame, duration, .02, .22, Easing.in(Easing.cubic));
  const flash = at(frame, duration, .22, .34, tactileEase);
  const words = title.split(" ");
  const first = at(frame, duration, .13, .3, editorialEase);
  const second = at(frame, duration, .29, .46, tactileEase);
  const settle = at(frame, duration, .45, .58);
  const sub = at(frame, duration, .52, .7);
  const lineWidth = charge * 240;

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[50, 48]} payoff={flash * (1 - settle)} />
      <Img src={staticFile("vectors/hud-reticle.svg")} style={{ position: "absolute", left: "50%", top: "50%", width: 520, height: 520, opacity: charge * .22, transform: `translate(-50%,-50%) rotate(${frame * .18}deg) scale(${.85 + settle * .15})`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: "50%", top: 82, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: lineWidth, height: 1.5, background: `linear-gradient(90deg,transparent,${primary})` }} />
        <div style={{ position: "relative" }}>
          <IconBox icon={icon} primary={flash > .35 ? "#fff" : primary} size={44} progress={charge} rotate={-16 + flash * 16} style={{ width: 72, height: 72, borderRadius: 24, border: `1px solid ${primary}75`, background: `${primary}${charge > .7 ? "26" : "0e"}`, boxShadow: `0 0 ${charge * 34}px ${primary}55` }} />
          {flash > 0.1 && (
            <Img src={staticFile("vectors/spark-flare.svg")} style={{ position: "absolute", left: "50%", top: "50%", width: 110, height: 110, transform: `translate(-50%,-50%) scale(${flash * 1.2}) rotate(${flash * 45}deg)`, opacity: flash * (1 - settle * .7), pointerEvents: "none" }} />
          )}
        </div>
        <div style={{ width: lineWidth, height: 1.5, background: `linear-gradient(90deg,${primary},transparent)` }} />
      </div>
      {/* EffectCraft Anamorphic Flash */}
      <Img src={staticFile("fx/anamorphic-flare.png")} style={{ position: "absolute", left: "50%", top: "48%", width: 1200, height: 220, transform: `translate(-50%,-50%) scaleX(${.5 + flash * .65})`, opacity: flash * (1 - settle * .75), mixBlendMode: transparent ? "normal" : "screen", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: "47%", height: 2, background: "white", opacity: flash * (1 - settle), boxShadow: `0 0 36px 14px ${primary}`, transform: `scaleX(${flash})` }} />
      <div style={{ position: "absolute", left: "50%", top: "52%", width: "94%", transform: "translate(-50%,-50%)", textAlign: "center" }}>
        <div style={{ font: `700 ${words.length > 2 ? 108 : 142}px/.9 ${fonts.sans}`, letterSpacing: "-.04em" }}>
          {words.map((word, i) => {
            const p = i === 0 ? first : second;
            const hierarchy = i === 0 ? .62 : 1;
            return (
              <span key={`${word}-${i}`} style={{
                display: "inline-block", margin: "0 .08em", opacity: p,
                transform: `translateY(${(1 - p) * (i === 0 ? 55 : -55)}px) scale(${hierarchy * (.84 + p * .16) + Math.sin(p * Math.PI) * .045})`,
                color: i === 0 ? "rgba(255,255,255,.62)" : "#fff", fontFamily: fonts.sans, fontWeight: i === 0 ? 600 : 700,
                fontStyle: "normal",
                textShadow: i ? `0 14px ${settle * 32}px ${primary}55` : undefined,
              }}>
                {word}
              </span>
            );
          })}
        </div>
        <SubText title={title} kind="fade" delay={0.3} style={{ font: `500 22px ${fonts.sans}`, color: tint(primary, 0.5), marginTop: 36, letterSpacing: ".01em" }}>{subtitle}</SubText>
      </div>
    </>
  );
};

const ProcessNetwork: React.FC<{ title: string; subtitle?: string; items: AppleMotionItem[]; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, items, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const nodes = items.slice(0, 6);
  const blueprint = at(frame, duration, .04, .18);
  const expand = at(frame, duration, .15, .36, tactileEase);
  const result = at(frame, duration, .76, .9);
  const NW = P ? 640 : 900, NH = P ? 780 : 410;
  const coords: [[number, number], [number, number], [number, number], [number, number], [number, number], [number, number]] = P ? [[320, 390], [105, 90], [320, 55], [535, 90], [170, 690], [470, 690]] : [[450, 205], [105, 75], [450, 55], [795, 75], [245, 350], [655, 350]];
  const [cx0, cy0] = coords[0];
  const routeIcons: LucideIconName[] = [icon ?? "network", "workflow", "cpu", "microchip", "route", "monitor"];

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[50, 59]} payoff={result} />
      <DataTitle title={title} subtitle={subtitle} primary={primary} frame={frame} duration={duration} tag="ORKESTRASI · JARINGAN" />
      <div style={{ position: "absolute", left: "50%", top: P ? "64%" : "63%", width: NW, height: NH, transform: P ? "translate(-50%,-50%) scale(1.08)" : "translate(-50%,-50%)" }}>
        <Img src={staticFile("vectors/hud-reticle.svg")} style={{ position: "absolute", left: cx0, top: cy0, width: 320, height: 320, opacity: blueprint * .45, transform: `translate(-50%,-50%) rotate(${frame * .25}deg)`, pointerEvents: "none" }} />
        <svg viewBox={`0 0 ${NW} ${NH}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {coords.slice(1).map(([x, y], i) => {
            const line = at(frame, duration, .28 + i * .035, .48 + i * .035);
            const packet = at(frame, duration, .48 + i * .045, .68 + i * .045, mechanicalEase);
            const sx = cx0, sy = cy0;
            const px = sx + (x - sx) * packet, py = sy + (y - sy) * packet;
            return (
              <g key={i}>
                <line x1={sx} y1={sy} x2={x} y2={y} stroke="rgba(255,255,255,.1)" strokeWidth="2" />
                <line x1={sx} y1={sy} x2={x} y2={y} stroke={primary} strokeWidth="2.5" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - line} />
                <circle cx={px} cy={py} r="6.5" fill="#fff" opacity={packet * (1 - at(frame, duration, .67 + i * .045, .71 + i * .045))} style={{ filter: `drop-shadow(0 0 10px ${primary})` }} />
              </g>
            );
          })}
        </svg>
        {nodes.map((item, i) => {
          const center = i === 0;
          const [x, y] = coords[i];
          const p = center ? expand : at(frame, duration, .3 + (i - 1) * .035, .45 + (i - 1) * .035, tactileEase);
          const active = center ? blueprint : at(frame, duration, .65 + (i - 1) * .045, .72 + (i - 1) * .045);
          return (
            <div key={item.label} style={{
              position: "absolute", left: x - (center ? 72 : 54), top: y - (center ? 72 : 54), width: center ? 144 : 108, height: center ? 144 : 108,
              borderRadius: center ? 44 : "50%", ...glass, display: "grid", placeItems: "center", textAlign: "center", opacity: p,
              transform: `scale(${.72 + p * .28 + Math.sin(active * Math.PI) * .04})`,
              border: `1px solid ${active > .35 ? primary : "rgba(255,255,255,.15)"}`,
              boxShadow: `0 20px 45px rgba(0,0,0,.28),0 0 ${active * 24}px ${primary}30`,
            }}>
              <div>
                <IconBox icon={item.icon ?? iconFor(item.label, item.detail) ?? routeIcons[i]} primary={active > .3 ? primary : "rgba(255,255,255,.65)"} size={center ? 38 : 25} progress={p} style={{ margin: "0 auto 9px" }} />
                <span style={{ font: `700 ${center ? 15 : 12}px ${fonts.sans}` }}>{item.label}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: 35, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 10, font: `700 11px ${fonts.mono}`, letterSpacing: ".13em", color: primary, opacity: result }}>
        <LucideIcon name="list-checks" size={20} color={primary} />SEMUA SISTEM TERHUBUNG
      </div>
    </>
  );
};

const SummarySteps: React.FC<{ title: string; subtitle?: string; items: AppleMotionItem[]; primary: string; frame: number; duration: number; icon?: LucideIconName; transparent?: boolean }> = ({ title, subtitle, items, primary, frame, duration, icon, transparent }) => {
  const P = usePortrait();
  const shown = items.slice(0, 3);
  const final = at(frame, duration, .77, .9, tactileEase);
  const icons: LucideIconName[] = ["workflow", "gauge", "monitor"];

  return (
    <>
      <LightField primary={primary} frame={frame} duration={duration} transparent={transparent} focus={[58, 59]} payoff={final} />
      <div style={P ? { position: "absolute", left: 56, top: 130, width: 470, display: "flex", flexDirection: "column", gap: 18, transform: "scale(1.3)", transformOrigin: "top left" } : { position: "absolute", left: 78, top: 65, right: 78, display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <Eyebrow progress={at(frame, duration, .02, .16)} color={`${primary}c8`}>RINGKASAN · TIGA LANGKAH</Eyebrow>
          <KineticText kind="sweep" delay={0.3} accent={primary} style={{ font: `700 49px ${fonts.sans}`, letterSpacing: "-.05em", marginTop: 12 }}>{title}</KineticText>
        </div>
        <SubText title={title} kind="sweep" delay={0.3} style={{ font: `700 16px/1.45 ${fonts.displayItalic}`, color: "rgba(255,255,255,.52)", width: 390, textAlign: "right" }}>{subtitle}</SubText>
      </div>
      <div style={{ position: "absolute", left: "50%", top: P ? "66%" : "59%", width: P ? 600 : 1050, transform: "translate(-50%,-50%)", display: "flex", alignItems: P ? "stretch" : "center", flexDirection: P ? "column" : "row" }}>
        {shown.map((item, i) => {
          const start = .18 + i * .18;
          const p = at(frame, duration, start, start + .12, tactileEase);
          const complete = at(frame, duration, start + .11, start + .2);
          return (
            <React.Fragment key={item.label}>
              <div style={{
                width: P ? "100%" : 264, minHeight: P ? 178 : 228, padding: "29px 28px", boxSizing: "border-box", borderRadius: 30, ...glass, opacity: p,
                transform: `translateY(${(1 - p) * 32}px) scale(${.94 + p * .06})`,
                border: `1px solid ${complete > .5 ? primary : "rgba(255,255,255,.14)"}`,
                boxShadow: `0 24px 60px rgba(0,0,0,.32),0 0 ${complete * 22}px ${primary}28`,
                position: "relative", overflow: "hidden",
              }}>
                <GlassSheen progress={complete} opacity={0.22} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <IconBox icon={item.icon ?? iconFor(item.label, item.detail) ?? icons[i]} primary={complete > .3 ? primary : "rgba(255,255,255,.58)"} size={30} progress={p} />
                  <span style={{ font: `700 24px ${fonts.mono}`, color: "rgba(255,255,255,.26)" }}>0{i + 1}</span>
                </div>
                <div style={{ font: `700 18px/1.25 ${fonts.sans}`, marginTop: 26 }}>{item.label}</div>
                <div style={{ font: `13px/1.45 ${fonts.sans}`, color: "rgba(255,255,255,.48)", marginTop: 10 }}>{item.detail}</div>
                <div style={{ marginTop: 22, font: `700 10px ${fonts.mono}`, letterSpacing: ".12em", color: primary, opacity: complete }}>✓ SELESAI</div>
              </div>
              {i < shown.length - 1 && (
                <div style={P ? { width: 2, height: 34, background: "rgba(255,255,255,.1)", position: "relative", alignSelf: "center" } : { width: 120, height: 2, background: "rgba(255,255,255,.1)", position: "relative" }}>
                  <div style={P ? { width: 2.5, marginLeft: -.25, height: `${at(frame, duration, start + .17, start + .28) * 100}%`, background: primary, boxShadow: `0 0 12px ${primary}` } : { height: 2.5, width: `${at(frame, duration, start + .17, start + .28) * 100}%`, background: primary, boxShadow: `0 0 12px ${primary}` }} />
                  <div style={P ? { position: "absolute", left: -4, bottom: -1, width: 10, height: 10, borderTop: `2px solid ${primary}`, borderRight: `2px solid ${primary}`, transform: "rotate(135deg)", opacity: at(frame, duration, start + .24, start + .28) } : { position: "absolute", right: -1, top: -4, width: 10, height: 10, borderTop: `2px solid ${primary}`, borderRight: `2px solid ${primary}`, transform: "rotate(45deg)", opacity: at(frame, duration, start + .24, start + .28) }} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: 35, transform: `translateX(-50%) scale(${.86 + final * .14})`, display: "flex", alignItems: "center", gap: 12, padding: "12px 22px", borderRadius: 999, background: `${primary}1a`, border: `1px solid ${primary}75`, font: `700 12px ${fonts.mono}`, letterSpacing: ".12em", color: primary, opacity: final }}>
        <LucideIcon name={icon ?? "list-checks"} size={22} color={primary} />
        SEMUA LANGKAH TUNTAS
        <Img src={staticFile("vectors/spark-flare.svg")} style={{ width: 20, height: 20 }} />
      </div>
    </>
  );
};

export const AppleMotion: React.FC<AppleMotionProps> = ({
  variant, title = "Dirancang untuk langkah berikutnya.", subtitle = "Ide kuat yang disampaikan dengan jelas.",
  primary = BLUE, background, value = "Lanjutkan", secondaryValue = "+18,4%", labels = [], items, icon, audioEnabled = false, sfxVolume = 1, clipDuration,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps, durationInFrames } = useVideoConfig();
  const duration = Math.max(1, clipDuration ?? durationInFrames);
  // Koreografi selesai dalam ~3,4 dtk (seperti template Apple-Ion), sisanya dipakai untuk menahan tampilan supaya terbaca.
  const choreo = Math.max(1, Math.min(duration, Math.round(fps * 3.4)));
  const settleZoom = 1 + 0.035 * (1 - easeOutQuart(frame / (fps * 1.8)));
  const isLight = variant === AppleMotionVariant.LightStage;
  const bg = background ?? (isLight ? LIGHT : DARK);
  const isChroma = bg.toUpperCase() === "#00FF00";
  const isTransparent = bg === "transparent" || isChroma;
  const normalized = normalizeItems(items, ["Temukan", "Rancang", "Bangun", "Sempurnakan", "Kirim", "Kembangkan"]);
  const selectedIcon = icon === "none" ? undefined : (icon ?? iconFor(title, subtitle) ?? variantIcon[variant]);
  const portraitMode = height > width && PORTRAIT_READY.has(variant);
  const BW = portraitMode ? 720 : 1280;
  const BH = portraitMode ? 1280 : 720;
  const scale = Math.min(width / BW, height / BH);
  const alphaFade = isTransparent
    ? interpolate(frame, [Math.max(1, duration - 10), duration], [1, 0], clamp)
    : 1;

  let content: ReactNode;
  switch (variant) {
    case AppleMotionVariant.DarkStage: content = <DarkStage title={title} subtitle={subtitle} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.LightStage: content = <LightStage title={title} subtitle={subtitle} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.GlassButton: content = <GlassButton title={title} subtitle={subtitle} value={value} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.Toggle: content = <Toggle title={title} subtitle={subtitle} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.SegmentControl: content = <SegmentControl title={title} subtitle={subtitle} value={value} labels={labels.length ? labels : ["Otomatis", "Hemat Daya", "Performa Tinggi"]} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.Metric: content = <Metric title={title} subtitle={subtitle} value={value} secondary={secondaryValue} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.LineChart: content = <LineChart title={title} subtitle={subtitle} value={value} labels={labels} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.Comparison: content = <Comparison title={title} subtitle={subtitle} items={normalized} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.DataFlow: content = <DataFlow title={title} subtitle={subtitle} items={normalized} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.Table: content = <Table title={title} subtitle={subtitle} items={normalized} labels={labels} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.ScreenWindow: content = <ScreenWindow title={title} subtitle={subtitle} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.PresenterGraphic: content = <PresenterGraphic title={title} subtitle={subtitle} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.BigStatement: content = <BigStatement title={title} subtitle={subtitle} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.ProcessNetwork: content = <ProcessNetwork title={title} subtitle={subtitle} items={normalized} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    case AppleMotionVariant.SummarySteps: content = <SummarySteps title={title} subtitle={subtitle} items={normalized} primary={primary} frame={frame} duration={choreo} icon={selectedIcon} transparent={isTransparent} />; break;
    default: content = null;
  }

  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden", color: isLight && !isTransparent ? "#1d1d1f" : "#f5f5f7" }}>
      {!isTransparent && <Wallpaper primary={primary} frame={frame} duration={duration} light={isLight} />}
      <AudioCues enabled={audioEnabled} variant={variant} duration={choreo} volume={sfxVolume} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: BW, height: BH, transform: `translate(-50%,-50%) scale(${scale * settleZoom})`, overflow: "hidden", opacity: alphaFade }}>
        <PortraitCtx.Provider value={portraitMode}>{content}</PortraitCtx.Provider>
      </div>
    </AbsoluteFill>
  );
};
