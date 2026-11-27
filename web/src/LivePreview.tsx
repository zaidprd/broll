import { useMemo } from "react";
import { Player } from "@remotion/player";
import { Broll } from "../../src/Composition";
import { getProjectDuration } from "../../src/scenes/SceneRenderer";

// Preview asli: memakai komponen Remotion yang sama dengan hasil render MP4.
export default function LivePreview({ project, audio }: { project: any; audio: any }) {
  const inputProps = useMemo(() => ({ job: { project, audio } }), [project, audio]);
  const duration = useMemo(() => {
    try { return Math.max(1, getProjectDuration(project)); } catch { return 0; }
  }, [project]);
  if (!duration) return <div className="live-preview-error">Preview belum bisa ditampilkan. Periksa isi scene.</div>;
  return (
    <Player
      component={Broll as any}
      inputProps={inputProps as any}
      durationInFrames={duration}
      fps={project.format.fps}
      compositionWidth={project.format.width}
      compositionHeight={project.format.height}
      style={{ width: "100%", height: "100%" }}
      controls
      initiallyMuted
      loop
      autoPlay
      clickToPlay
      acknowledgeRemotionLicense
    />
  );
}
