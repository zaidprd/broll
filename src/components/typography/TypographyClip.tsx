// src/components/typography/TypographyClip.tsx
// Phase 1 compatibility renderer. It renders the existing typography language
// through a normalized MotionProject clip rather than legacy generated source.

import React from "react";
import { Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts, type FontKey } from "../../fonts";
import { getSfxUrl, type SfxType } from "../../sfx/synth";
import { resolveSfx } from "../../sfx/mapper";
import type { ClipAnimation } from "../../engine/MotionProject";

const CREAM = "#FFFFFF";
const SFX_URLS: Record<SfxType, string> = {
  whoosh: getSfxUrl("whoosh"),
  impact: getSfxUrl("impact"),
  tick: getSfxUrl("tick"),
  riser: getSfxUrl("riser"),
  pad: getSfxUrl("pad"),
  click: getSfxUrl("click"),
};

type TypographyProps = {
  text: string;
  layout: { position: [number, number] };
  font: FontKey;
  fontStyle?: "normal" | "italic";
  fontWeight?: number;
  fontSize: number;
  letterSpacing?: number;
  /** Lebar teks. Bila tidak diisi, engine memakai safe area otomatis. */
  maxWidth?: number;
  textAlign?: "left" | "center" | "right";
  color?: string;
  eyebrow?: string;
  highlight?: { word: string; color?: string };
  accent?: { word: string; font?: "script" | "classic"; color?: string };
  flourish?: boolean;
  sweep?: boolean;
  rotation?: number;
  opacity?: number;
  sfx?: "auto" | "whoosh" | "impact" | "tick" | "riser" | "click" | "silent" | "custom";
  sfxFile?: string;
  sfxOffset?: number;
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getLuminanceContrastText(hex?: string) {
  if (!hex || !hex.startsWith("#")) return undefined;
  const normalized = hex.replace("#", "");
  if (normalized.length !== 6) return undefined;
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? "#0B1120" : "#FFFFFF";
}

export const TypographyClip: React.FC<{
  props: TypographyProps;
  enter?: ClipAnimation;
  durationInFrames: number;
  audioEnabled: boolean;
  sfxVolume: number;
}> = ({ props, enter, durationInFrames, audioEnabled, sfxVolume }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const animationDuration = enter?.durationFrames ?? 1;
  const progress = interpolate(frame, [0, animationDuration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const eased = progress;

  let tx = 0;
  let ty = 0;
  let scale = 1;
  switch (enter?.preset) {
    case "slideUp": ty = (1 - eased) * 42; break;
    case "slideLeft": tx = (1 - eased) * 64; break;
    case "slideRight": tx = (1 - eased) * -64; break;
    case "scaleIn": scale = 0.78 + 0.22 * eased; break;
    case "wordPop": scale = 0.72 + 0.28 * eased; break;
    case "reveal": ty = (1 - eased) * 50; break;
    default: break;
  }

  const safeTextWidth = Math.max(240, width - props.layout.position[0] - 80);
  const maxWidth = props.maxWidth ?? safeTextWidth;
  const markerStart = Math.max(4, animationDuration - 4);
  const markerProgress = interpolate(frame, [markerStart, markerStart + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const sparkPop = interpolate(frame, [markerStart + 8, markerStart + 16, markerStart + 28], [0, 1.15, 0.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sweepProgress = interpolate(frame, [animationDuration, animationDuration + 24], [-35, 135], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const eyebrowProgress = interpolate(frame, [0, Math.max(8, Math.round(animationDuration * 0.75))], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const peakOpacity = props.opacity ?? 1;
  const exitStart = Math.max(animationDuration, durationInFrames - Math.round(fps * 0.45));
  const opacity = interpolate(
    frame,
    [0, Math.max(6, Math.round(animationDuration * 0.75)), exitStart, durationInFrames],
    [0, peakOpacity, peakOpacity, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const blurPx = (1 - eased) * 5;

  const resolved = audioEnabled ? resolveSfx(props.sfx, enter?.preset ?? "fade") : null;
  const sfxType = resolved === "custom" ? null : resolved;
  const customFile = resolved === "custom" && props.sfxFile ? props.sfxFile : null;
  const audioFrom = Math.max(0, Math.round((props.sfxOffset ?? 0) * fps));
  const proceduralDuration = Math.round(0.8 * fps);

  const highlightColor = props.highlight?.color ?? "#FDE047";
  const highlightTextColor = getLuminanceContrastText(highlightColor);
  const accentColor = props.accent?.color ?? "#10B981";
  const accentFontKey: FontKey = props.accent?.font === "classic" ? "classic" : "script";

  const renderInlineStyledText = () => {
    if (props.highlight?.word) {
      const regex = new RegExp(`(${escapeRegExp(props.highlight.word)})`, "gi");
      return props.text.split(regex).map((part, index) => {
        if (part.toLowerCase() !== props.highlight?.word.toLowerCase()) return part;
        return (
          <span
            key={index}
            style={{
              position: "relative",
              display: "inline-block",
              color: markerProgress > 0.35 && highlightTextColor ? highlightTextColor : undefined,
              backgroundImage: `linear-gradient(176deg, transparent 7%, ${highlightColor} 9%, ${highlightColor} 89%, transparent 92%)`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${markerProgress * 106}% 100%`,
              padding: "0.02em 0.14em",
              margin: "0 -0.04em",
              filter: markerProgress > 0.2 ? `drop-shadow(0 8px 22px ${highlightColor}44)` : undefined,
            }}
          >
            {part}
            {markerProgress > 0.55 && (
              <Img
                src={staticFile("vectors/spark-flare.svg")}
                style={{
                  position: "absolute",
                  right: "-0.34em",
                  top: "-0.26em",
                  width: "0.52em",
                  height: "0.52em",
                  opacity: Math.min(1, markerProgress * 1.15),
                  transform: `scale(${sparkPop}) rotate(${markerProgress * 32}deg)`,
                  filter: `drop-shadow(0 0 10px ${highlightColor})`,
                  pointerEvents: "none",
                }}
              />
            )}
          </span>
        );
      });
    }

    if (props.accent?.word) {
      const regex = new RegExp(`(${escapeRegExp(props.accent.word)})`, "gi");
      return props.text.split(regex).map((part, index) => {
        if (part.toLowerCase() !== props.accent?.word.toLowerCase()) return part;
        const isScript = accentFontKey === "script";
        return (
          <span
            key={index}
            style={{
              position: "relative",
              display: "inline-block",
              fontFamily: fonts[accentFontKey],
              fontStyle: isScript ? "normal" : "italic",
              fontWeight: 400,
              fontSize: isScript ? "1.26em" : "1.08em",
              lineHeight: 0.92,
              letterSpacing: isScript ? "-0.015em" : "-0.03em",
              color: accentColor,
              padding: "0 0.08em",
              transform: `rotate(-2.5deg) translateY(${(1 - markerProgress) * 14}px)`,
              textShadow: `0 12px 32px ${accentColor}55, 0 2px 14px rgba(0,0,0,0.45)`,
            }}
          >
            {part}
            <Img
              src={staticFile("vectors/brush-swoosh.svg")}
              style={{
                position: "absolute",
                left: "-4%",
                bottom: "-0.22em",
                width: "108%",
                height: "0.26em",
                objectFit: "fill",
                opacity: markerProgress,
                clipPath: `inset(0 ${(1 - markerProgress) * 100}% 0 0)`,
                filter: `drop-shadow(0 0 12px ${accentColor}88)`,
                pointerEvents: "none",
              }}
            />
          </span>
        );
      });
    }

    return props.text;
  };

  return (
    <>
      {sfxType && (
        <Sequence from={audioFrom} durationInFrames={proceduralDuration}>
          <Audio src={SFX_URLS[sfxType]} endAt={proceduralDuration} volume={sfxVolume} />
        </Sequence>
      )}
      {customFile && (
        <Sequence from={audioFrom} durationInFrames={Math.max(1, durationInFrames - audioFrom)}>
          <Audio src={staticFile(`sfx-custom/${customFile}`)} volume={sfxVolume} />
        </Sequence>
      )}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transform: `translate(${props.layout.position[0] + tx}px, ${props.layout.position[1] + ty}px) rotate(${props.rotation ?? 0}deg) scale(${scale})`,
          transformOrigin: "top left",
          opacity,
          filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
          maxWidth,
          textAlign: props.textAlign ?? "left",
          userSelect: "none",
        }}
      >
        {props.eyebrow && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 18,
              padding: "7px 14px",
              borderRadius: 999,
              background: "rgba(15, 23, 42, 0.58)",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              backdropFilter: "blur(12px)",
              opacity: eyebrowProgress,
              transform: `translateY(${(1 - eyebrowProgress) * 12}px)`,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 99,
                background: props.accent?.color ?? props.highlight?.color ?? "#10B981",
                boxShadow: `0 0 12px ${props.accent?.color ?? props.highlight?.color ?? "#10B981"}`,
              }}
            />
            <span
              style={{
                fontFamily: fonts.mono,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.18em",
                color: "rgba(255,255,255,0.88)",
              }}
            >
              {props.eyebrow}
            </span>
          </div>
        )}
        <div
          style={{
            position: "relative",
            fontFamily: fonts[props.font],
            fontStyle: props.fontStyle ?? "normal",
            fontWeight: props.fontWeight ?? 400,
            fontSize: props.fontSize,
            lineHeight: 1.02,
            color: props.color ?? CREAM,
            letterSpacing: `${props.letterSpacing ?? 0}em`,
            clipPath: enter?.preset === "reveal" ? `inset(0 ${(1 - eased) * 100}% 0 0)` : undefined,
            whiteSpace: "pre-wrap",
            overflowWrap: "break-word",
            textShadow: "0 16px 42px rgba(0, 0, 0, 0.42)",
          }}
        >
          {renderInlineStyledText()}
          {props.sweep && sweepProgress > -30 && sweepProgress < 130 && (
            <Img
              src={staticFile("fx/anamorphic-flare.png")}
              style={{
                position: "absolute",
                left: `${sweepProgress}%`,
                top: "50%",
                width: 340,
                height: 110,
                transform: "translate(-50%, -50%) rotate(-12deg)",
                opacity: Math.sin(((sweepProgress + 35) / 170) * Math.PI) * 0.45,
                mixBlendMode: "screen",
                pointerEvents: "none",
              }}
            />
          )}
        </div>
        {props.flourish && !props.accent?.word && (
          <div
            style={{
              marginTop: 18,
              display: "flex",
              alignItems: "center",
              gap: 12,
              opacity: markerProgress,
            }}
          >
            <div
              style={{
                width: 110 * markerProgress,
                height: 4,
                borderRadius: 99,
                background: `linear-gradient(90deg, ${props.highlight?.color ?? "#10B981"}, #38BDF8)`,
                boxShadow: `0 0 18px ${(props.highlight?.color ?? "#10B981")}88`,
              }}
            />
            <Img
              src={staticFile("vectors/spark-flare.svg")}
              style={{
                width: 24,
                height: 24,
                transform: `scale(${sparkPop}) rotate(${markerProgress * 45}deg)`,
                pointerEvents: "none",
              }}
            />
          </div>
        )}
      </div>
    </>
  );
};
