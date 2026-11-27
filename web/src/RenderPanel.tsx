export type RenderJobView = {
  id: string;
  status: "running" | "done" | "error" | "cancelled";
  stage: string;
  progress: number;
  elapsed: number;
  eta: number | null;
  mode: "mp4" | "alpha";
  name: string;
  url: string | null;
  file: string | null;
  folder: string | null;
  sizeMB: number | null;
  error: string | null;
};

const fmt = (seconds: number | null) => {
  if (seconds === null) return "menghitung…";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m} mnt ${s} dtk` : `${s} dtk`;
};

export default function RenderPanel({ job, onCancel, onOpenFolder, onClose }: {
  job: RenderJobView;
  onCancel: () => void;
  onOpenFolder: () => void;
  onClose: () => void;
}) {
  if (job.status === "running") {
    return (
      <div className="render-panel running" role="status" aria-live="polite">
        <div className="render-panel-head">
          <strong>Sedang merender… {job.progress}%</strong>
          <button className="render-cancel" onClick={onCancel}>Batalkan render</button>
        </div>
        <div className="render-bar"><i style={{ width: `${Math.max(2, job.progress)}%` }} /></div>
        <p>{job.stage}</p>
        <small>Berjalan {fmt(job.elapsed)} · sisa sekitar {fmt(job.eta)}. Jangan tutup window API (start.bat).</small>
      </div>
    );
  }
  if (job.status === "done") {
    return (
      <div className="render-panel done" role="status">
        <div className="render-panel-head">
          <strong>✓ Render selesai</strong>
          <button className="render-close" onClick={onClose} aria-label="Tutup">Tutup</button>
        </div>
        <p><b>{job.file}</b>{job.sizeMB !== null ? ` · ${job.sizeMB} MB` : ""}</p>
        <small>Tersimpan di folder: <code>{job.folder}</code></small>
        <div className="render-actions">
          {job.url && <a className="render-download" href={job.url} download={job.file || undefined}>⬇ Download {job.mode === "alpha" ? "MOV" : "MP4"}</a>}
          <button className="render-folder" onClick={onOpenFolder}>Tampilkan di folder</button>
        </div>
      </div>
    );
  }
  if (job.status === "cancelled") {
    return (
      <div className="render-panel cancelled" role="status">
        <div className="render-panel-head"><strong>Render dibatalkan</strong><button className="render-close" onClick={onClose}>Tutup</button></div>
        <small>Tidak ada file yang disimpan. Klik Render lagi kapan saja.</small>
      </div>
    );
  }
  return (
    <div className="render-panel error" role="alert">
      <div className="render-panel-head"><strong>Render gagal</strong><button className="render-close" onClick={onClose}>Tutup</button></div>
      <pre>{job.error}</pre>
    </div>
  );
}
