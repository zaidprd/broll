import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../../fonts";
import { SfxCues } from "../../sfx/library";
import { LucideIcon, type LucideIconName } from "./LucideIcon";

export type IconMotion = "reveal" | "pulse" | "orbit" | "float" | "rotate" | "scan" | "pop";

export type LucideIconFootageProps = {
  icon?: LucideIconName;
  motion?: IconMotion;
  title?: string;
  subtitle?: string;
  primary?: string;
  background?: string;
  iconSize?: number;
  audioEnabled?: boolean; clipDuration?: number;
};

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ease = Easing.bezier(.22, 1, .36, 1);

export const LucideIconFootage: React.FC<LucideIconFootageProps> = ({
  icon = "microchip",
  motion = "orbit",
  title = "Teknologi yang bekerja.",
  subtitle = "Ikon motion siap digunakan sebagai footage.",
  primary = "#2997ff",
  background = "#000000",
  iconSize = 150,
  audioEnabled = true,
  clipDuration,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const duration = Math.max(1, clipDuration ?? durationInFrames);
  const isTransparent = background === "transparent";

  const enter = interpolate(frame, [0, duration * .24], [0, 1], { ...clamp, easing: ease });
  const text = interpolate(frame, [duration * .18, duration * .42], [0, 1], { ...clamp, easing: ease });
  const payoff = interpolate(frame, [duration * .58, duration * .76], [0, 1], { ...clamp, easing: ease });
  const alphaFade = isTransparent ? interpolate(frame, [Math.max(1, duration - 10), duration], [1, 0], clamp) : 1;

  const pulse = 1 + Math.sin(frame / 11) * .055;
  const float = Math.sin(frame / 18) * 13;
  const rotation = motion === "rotate" ? frame * 1.5 : motion === "orbit" ? Math.sin(frame / 28) * 6 : 0;
  const iconScale = motion === "pop"
    ? .7 + enter * .3 + Math.sin(Math.min(1, enter) * Math.PI) * .12
    : enter * (motion === "pulse" ? pulse : 1);
  const iconY = motion === "float" || motion === "orbit" ? float : (1 - enter) * 55;
  const scanX = interpolate(frame, [duration * .25, duration * .78], [-240, 240], clamp);
  const scale = Math.min(width / 1280, height / 720);

  return (
    <AbsoluteFill style={{ background, color: "white", overflow: "hidden", fontFamily: fonts.sans, opacity: alphaFade }}>
      <SfxCues enabled={audioEnabled} durationInFrames={duration} relative cues={[{ t: .02, n: "whoosh-smooth", v: .4 }, { t: .38, n: "gear-mid", v: .35 }, { t: .6, n: "ui-open", v: .45 }, { t: .66, n: "pop-smooth", v: .35 }]} />
            <div style={{ position: "absolute", left: "50%", top: "43%", width: 380, height: 380, transform: `translate(-50%,-50%) rotate(${rotation}deg)`, display: "grid", placeItems: "center" }}>
        <Img
          src={staticFile("vectors/hud-reticle.svg")}
          style={{
            position: "absolute", inset: -16, width: 412, height: 412,
            opacity: enter * (.52 + payoff * .32),
            transform: `rotate(${-frame * 0.35}deg) scale(${.92 + payoff * .08})`,
            pointerEvents: "none",
          }}
        />
        {[0, 1, 2].map((ring) => (
          <div key={ring} style={{
            position: "absolute", inset: 34 + ring * 34, borderRadius: ring === 1 ? 72 : "50%",
            border: `1px solid ${primary}${ring === 0 ? "70" : "38"}`,
            transform: `rotate(${frame * (ring % 2 ? -.18 : .13)}deg) scale(${1 + Math.sin(frame / 24 + ring) * .025})`,
            opacity: enter,
          }} />
        ))}
        {motion === "orbit" && [0, 1, 2].map((dot) => {
          const angle = frame / 17 + (dot * Math.PI * 2) / 3;
          return dot === 0 ? (
            <Img key={dot} src={staticFile("vectors/spark-flare.svg")} style={{ position: "absolute", left: 190 + Math.cos(angle) * 155 - 14, top: 190 + Math.sin(angle) * 155 - 14, width: 28, height: 28, pointerEvents: "none" }} />
          ) : (
            <i key={dot} style={{ position: "absolute", left: 190 + Math.cos(angle) * 155, top: 190 + Math.sin(angle) * 155, width: 9, height: 9, borderRadius: "50%", background: primary, boxShadow: `0 0 18px ${primary}` }} />
          );
        })}
        <div style={{
          position: "relative", width: 230, height: 230, borderRadius: 62, display: "grid", placeItems: "center",
          background: "linear-gradient(145deg,rgba(255,255,255,.19),rgba(255,255,255,.055))",
          border: "1px solid rgba(255,255,255,.26)",
          boxShadow: `0 35px 90px rgba(0,0,0,.38),0 0 ${35 + payoff * 45}px ${primary}55,inset 0 1px rgba(255,255,255,.35)`,
          backdropFilter: "blur(12px)", overflow: "hidden", opacity: enter,
          transform: `translateY(${iconY}px) scale(${iconScale})`,
        }}>
          <LucideIcon name={icon} size={iconSize} color={primary} />
          <span style={{ position: "absolute", left: scanX, top: 0, bottom: 0, width: 90, background: "linear-gradient(90deg,transparent,rgba(255,255,255,.32),transparent)", filter: "blur(7px)", transform: "skewX(-18deg)", opacity: motion === "scan" ? 1 : payoff * .65 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 65, textAlign: "center", opacity: text, transform: `translateY(${(1 - text) * 28}px)` }}>
        <div style={{ fontSize: 56, fontWeight: 700, letterSpacing: "-.032em" }}>{title}</div>
        <div style={{ fontFamily: fonts.sans, fontSize: 19, color: "rgba(255,255,255,.58)", marginTop: 12 }}>{subtitle}</div>
      </div>
    </AbsoluteFill>
  );
};
