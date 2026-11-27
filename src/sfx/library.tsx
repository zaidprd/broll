// Library SFX berbasis sampel (public/sfx/*.wav) + "cue sheet":
// tiap preset punya daftar suara dengan waktunya sendiri, selaras dengan animasinya.

import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";

export const SFX_NAMES = [
  "tick-a", "tick-b", "tick-c", "tick-hi", "type",
  "pop-smooth", "pop-slow", "pop-open",
  "ui-button", "ui-click", "ui-open", "ui-enter", "ui-premium",
  "whoosh-epic", "whoosh-fast", "whoosh-simple", "whoosh-smooth", "whoosh-butter", "whoosh-deep", "whoosh-data",
  "riser-short", "riser-smooth",
  "data-collect", "data-cine",
  "gear-soft", "gear-mid", "gear-premium",
] as const;
export type SfxName = (typeof SFX_NAMES)[number];

// Durasi sampel (detik) — dari SFX-pilihan/daftar.json.
export const SFX_LENGTH: Record<SfxName, number> = {
  "tick-a": 0.09, "tick-b": 0.23, "tick-c": 0.22, "tick-hi": 0.15, type: 0.12,
  "pop-smooth": 0.5, "pop-slow": 0.72, "pop-open": 1.0,
  "ui-button": 0.27, "ui-click": 0.6, "ui-open": 1.2, "ui-enter": 0.8, "ui-premium": 2.2,
  "whoosh-epic": 0.55, "whoosh-fast": 0.86, "whoosh-simple": 1.3, "whoosh-smooth": 1.6, "whoosh-butter": 2.5, "whoosh-deep": 2.0, "whoosh-data": 2.0,
  "riser-short": 1.0, "riser-smooth": 2.5, "data-collect": 1.0, "data-cine": 2.2,
  "gear-soft": 0.74, "gear-mid": 0.72, "gear-premium": 1.34,
};

export const sfxUrl = (name: SfxName) => staticFile(`sfx/${name}.wav`);

/** Satu cue: `t` dalam detik (atau pecahan durasi bila `rel`), `n` nama sampel, `v` volume 0–1. */
export type SfxCue = { t: number; n: SfxName; v?: number };

export const SfxCues: React.FC<{ cues: SfxCue[]; enabled?: boolean; volume?: number; durationInFrames?: number; relative?: boolean }> = ({
  cues, enabled = true, volume = 1, durationInFrames, relative,
}) => {
  const { fps, durationInFrames: compDuration } = useVideoConfig();
  if (!enabled) return null;
  const total = durationInFrames ?? compDuration;
  return (
    <>
      {cues.map((cue, i) => {
        const from = Math.max(0, Math.round(relative ? cue.t * total : cue.t * fps));
        const length = Math.max(2, Math.ceil((SFX_LENGTH[cue.n] ?? 0.5) * fps));
        return (
          <Sequence key={i} from={from} durationInFrames={length}>
            <Audio src={sfxUrl(cue.n)} volume={Math.min(1, (cue.v ?? 0.6) * volume)} />
          </Sequence>
        );
      })}
    </>
  );
};
