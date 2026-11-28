// api/server.mjs
// ============================================================
// Express backend. Terima form dari UI, generate preset JSON,
// panggil Remotion render, balikin URL MP4.
// ============================================================

import express from "express";
import cors from "cors";
import multer from "multer";
import { spawn } from "node:child_process";
import os from "node:os";
import { writeFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, extname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { legacyPresetToMotionProject } from "../scripts/legacy-motion.mjs";
import { planScript } from "../scripts/motion-templates.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const PRESETS_DIR = join(ROOT, "presets");
const OUT_DIR = join(ROOT, "out");
const JOBS_DIR = join(OUT_DIR, "jobs");
const CUSTOM_SFX_DIR = join(ROOT, "public", "sfx-custom");
const MEDIA_DIR = join(ROOT, "public", "uploads");
const AUDIO_EXTENSIONS = new Set([".wav", ".mp3", ".ogg", ".m4a", ".flac"]);
const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov"]);
const REMOTION_CLI = join(ROOT, "node_modules", "@remotion", "cli", "remotion-cli.js");
const MAX_RENDER_LOG_CHARS = 16000;

// Jumlah proses render paralel. Default menyesuaikan RAM supaya aman (PC 8 GB tetap 1).
// Ganti manual dengan variabel lingkungan RENDER_CONCURRENCY (mis. 2 atau 3) bila RAM besar dan ingin lebih cepat.
function autoConcurrency() {
  const override = Number(process.env.RENDER_CONCURRENCY);
  if (Number.isInteger(override) && override >= 1 && override <= 8) return String(override);
  const gb = os.totalmem() / 1073741824;
  const byRam = gb >= 24 ? 3 : gb >= 12 ? 2 : 1;
  return String(Math.max(1, Math.min(byRam, Math.floor(os.cpus().length / 2))));
}
const RENDER_CONCURRENCY = autoConcurrency();
const RENDER_TIMEOUT_MS = "120000";

function appendRenderLog(current, chunk) {
  const next = current + chunk.toString();
  return next.length > MAX_RENDER_LOG_CHARS ? next.slice(-MAX_RENDER_LOG_CHARS) : next;
}

function renderErrorMessage(log) {
  const lines = log.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  return lines.slice(-8).join("\n") || "Renderer berhenti tanpa memberikan detail error.";
}

mkdirSync(CUSTOM_SFX_DIR, { recursive: true });
mkdirSync(MEDIA_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: CUSTOM_SFX_DIR,
    filename: (req, file, callback) => {
      const extension = extname(file.originalname).toLowerCase();
      const baseName = file.originalname
        .slice(0, -extension.length)
        .replace(/[^a-zA-Z0-9-_]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || "custom-sfx";
      callback(null, `${Date.now()}-${baseName}${extension}`);
    },
  }),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const extension = extname(file.originalname).toLowerCase();
    callback(null, AUDIO_EXTENSIONS.has(extension));
  },
});

const mediaUpload = multer({
  storage: multer.diskStorage({
    destination: MEDIA_DIR,
    filename: (req, file, callback) => {
      const extension = extname(file.originalname).toLowerCase();
      const baseName = file.originalname.slice(0, -extension.length)
        .replace(/[^a-zA-Z0-9-_]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") || "editorial-media";
      callback(null, `${Date.now()}-${baseName}${extension}`);
    },
  }),
  limits: { fileSize: 250 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const extension = extname(file.originalname).toLowerCase();
    callback(null, IMAGE_EXTENSIONS.has(extension) || VIDEO_EXTENSIONS.has(extension));
  },
});

let renderBusy = false;

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

// Serve static MP4 from out/
app.use("/out", express.static(OUT_DIR));

function listCustomSfx() {
  return readdirSync(CUSTOM_SFX_DIR)
    .filter((file) => AUDIO_EXTENSIONS.has(extname(file).toLowerCase()))
    .map((file) => ({
      name: file,
      label: file.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
    }));
}

// ─── Render job (asinkron): progres, batal, lokasi hasil ───
const renderJobs = new Map();
const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;

function jobView(job) {
  const elapsed = ((job.endedAt || Date.now()) - job.startedAt) / 1000;
  const eta = job.status === "running" && job.progress > 0.05 ? Math.max(0, elapsed / job.progress - elapsed) : null;
  return {
    id: job.id, status: job.status, stage: job.stage, progress: Math.round(job.progress * 100), elapsed: Math.round(elapsed),
    eta: eta === null ? null : Math.round(eta), mode: job.mode, name: job.name,
    url: job.url || null, file: job.file || null, folder: job.folder || null, sizeMB: job.sizeMB ?? null, error: job.error || null,
  };
}

function killTree(proc) {
  if (!proc || proc.exitCode !== null) return;
  if (process.platform === "win32") spawn("taskkill", ["/pid", String(proc.pid), "/T", "/F"], { stdio: "ignore" });
  else proc.kill("SIGTERM");
}

function parseProgress(job, text) {
  const clean = text.replace(ANSI, "");
  let m;
  if ((m = [...clean.matchAll(/Rendered (\d+)\/(\d+)/g)].pop())) { job.rendered = +m[1]; job.total = +m[2]; }
  if ((m = [...clean.matchAll(/Encoded (\d+)\/(\d+)/g)].pop())) { job.encoded = +m[1]; job.total = +m[2] || job.total; }
  if (/Downloading Chrome|Downloading browser/i.test(clean)) job.stage = "Mengunduh browser Chrome (hanya render pertama, perlu internet)";
  else if (/Bundling|Bundled/i.test(clean) && !job.total) job.stage = "Menyiapkan project";
  if (job.total) {
    const frames = job.rendered || 0, enc = job.encoded || 0;
    job.progress = Math.min(0.99, 0.06 + 0.94 * ((frames + enc) / (2 * job.total)));
    job.stage = enc > 0 && enc >= frames * 0.98 && frames >= job.total ? "Menyusun video (encoding)" : `Merender frame ${frames}/${job.total}`;
  }
}

function startMotionRender(res, project, audio, name = "motion-project", outputMode = "mp4") {
  if (renderBusy) {
    return res.status(409).json({ error: "Render sedang berjalan. Tunggu sampai selesai atau batalkan dulu." });
  }
  renderBusy = true;
  mkdirSync(JOBS_DIR, { recursive: true });
  const safeName = (name || "motion-project").replace(/[^a-zA-Z0-9-_]/g, "-");
  const jobId = `${Date.now()}-${safeName}`;
  const jobPath = join(JOBS_DIR, `${jobId}.json`);
  const jobData = {
    project,
    audio: audio || { sfxEnabled: true, padEnabled: true, sfxVolume: 0.7, padVolume: 0.4 },
  };
  writeFileSync(jobPath, JSON.stringify({ job: jobData }, null, 2));

  const alphaOutput = outputMode === "alpha";
  const outputRel = `${safeName}-${Date.now()}.${alphaOutput ? "mov" : "mp4"}`;
  const outputArg = `out/${outputRel}`;
  const renderJobPath = join("out", "jobs", `${jobId}.json`);
  const renderArgs = ["render", "src/index.ts", "Broll", outputArg, "--props", renderJobPath, "--concurrency", RENDER_CONCURRENCY, "--timeout", RENDER_TIMEOUT_MS, "--chrome-mode", "chrome-for-testing"];
  if (alphaOutput) renderArgs.push("--image-format=png", "--pixel-format=yuva444p10le", "--codec=prores", "--prores-profile=4444");
  const proc = spawn(process.execPath, [REMOTION_CLI, ...renderArgs], { cwd: ROOT, shell: false });

  const job = {
    id: jobId, name: safeName, mode: alphaOutput ? "alpha" : "mp4", status: "running", stage: "Menyiapkan project", progress: 0.02,
    startedAt: Date.now(), proc, cancelled: false, rendered: 0, encoded: 0, total: 0,
    file: outputRel, folder: OUT_DIR, url: null, error: null,
  };
  renderJobs.set(jobId, job);
  for (const key of [...renderJobs.keys()].slice(0, -20)) renderJobs.delete(key);

  let renderLog = "";
  const onData = (chunk) => { renderLog = appendRenderLog(renderLog, chunk); parseProgress(job, chunk.toString()); };
  proc.stdout.on("data", onData);
  proc.stderr.on("data", onData);
  proc.on("error", (error) => {
    renderBusy = false; job.status = "error"; job.endedAt = Date.now(); job.error = `Tidak bisa memulai renderer: ${error.message}`;
  });
  proc.on("close", (code) => {
    if (job.cancelled) return;
    renderBusy = false; job.endedAt = Date.now();
    if (code === 0) {
      job.status = "done"; job.progress = 1; job.stage = "Selesai"; job.url = `/out/${outputRel}`;
      try { job.sizeMB = Math.round((statSync(join(OUT_DIR, outputRel)).size / 1048576) * 10) / 10; } catch { /* ignore */ }
    } else {
      job.status = "error"; job.stage = "Gagal"; job.error = renderErrorMessage(renderLog);
    }
  });
  res.json({ ok: true, jobId });
}

app.get("/render-jobs/:id", (req, res) => {
  const job = renderJobs.get(req.params.id);
  if (!job) return res.status(404).json({ error: "Job tidak ditemukan." });
  res.json(jobView(job));
});

app.post("/render-jobs/:id/cancel", (req, res) => {
  const job = renderJobs.get(req.params.id);
  if (!job) return res.status(404).json({ error: "Job tidak ditemukan." });
  if (job.status === "running") {
    job.cancelled = true; job.status = "cancelled"; job.stage = "Dibatalkan"; job.endedAt = Date.now();
    renderBusy = false; // proses Chrome butuh beberapa detik untuk menutup; render baru boleh langsung dimulai
    killTree(job.proc);
  }
  res.json(jobView(job));
});

// Buka folder out/ (atau menyorot file hasil) di file manager komputer ini.
app.post("/open-folder", (req, res) => {
  const file = typeof req.body?.file === "string" ? basename(req.body.file) : "";
  const target = file && existsSync(join(OUT_DIR, file)) ? join(OUT_DIR, file) : OUT_DIR;
  try {
    if (process.platform === "win32") spawn("explorer.exe", file && target !== OUT_DIR ? [`/select,${target}`] : [OUT_DIR], { stdio: "ignore", detached: true }).unref();
    else if (process.platform === "darwin") spawn("open", file && target !== OUT_DIR ? ["-R", target] : [OUT_DIR], { stdio: "ignore", detached: true }).unref();
    else spawn("xdg-open", [OUT_DIR], { stdio: "ignore", detached: true }).unref();
    res.json({ ok: true, path: target });
  } catch (error) {
    res.status(500).json({ error: error.message, path: target });
  }
});

// ─── POST /render ───
// Body: { style, name, lines, audio: { sfxEnabled, padEnabled, sfxVolume, padVolume } }
app.post("/render", async (req, res) => {
  const { style, name, lines, audio } = req.body || {};

  if (renderBusy) {
    return res.status(409).json({
      error: "Render sedang berjalan. Tunggu sampai render sebelumnya selesai.",
    });
  }
  if (!style) return res.status(400).json({ error: "style required" });
  if (!Array.isArray(lines) || lines.length === 0) {
    return res.status(400).json({ error: "lines array required" });
  }

  // Load base preset
  const presetPath = join(PRESETS_DIR, `${style}.json`);
  if (!existsSync(presetPath)) {
    return res.status(400).json({ error: `unknown style: ${style}` });
  }
  const preset = JSON.parse(
    await import("node:fs").then(fs => fs.readFileSync(presetPath, "utf8"))
  );

  // Apply line overrides
  // lines[].index = which element to override (0-based)
  for (const ln of lines) {
    const idx = ln.index;
    if (typeof idx !== "number") continue;
    const el = preset.elements[idx];
    if (!el) continue;
    if (typeof ln.text === "string") el.text = ln.text;
    if (typeof ln.font === "string") el.font = ln.font;
    if (typeof ln.anim === "string") el.anim = ln.anim;
    if (typeof ln.x === "number") el.x = ln.x;
    if (typeof ln.y === "number") el.y = ln.y;
    if (typeof ln.fontSize === "number") el.fontSize = ln.fontSize;
    if (typeof ln.rotation === "number") el.rotation = ln.rotation;
    if (typeof ln.sfx === "string") el.sfx = ln.sfx;
    if (typeof ln.sfxFile === "string") el.sfxFile = ln.sfxFile;
    if (typeof ln.sfxOffset === "number") el.sfxOffset = ln.sfxOffset;
  }

  for (const element of preset.elements) {
    if (element.sfx === "custom") {
      const validFile = typeof element.sfxFile === "string" && listCustomSfx().some(
        (file) => file.name === element.sfxFile,
      );
      if (!validFile) {
        return res.status(400).json({
          error: "Custom SFX tidak ditemukan. Upload atau pilih file yang tersedia.",
        });
      }
    }
  }

  // Audio defaults
  const audioCfg = audio || {
    sfxEnabled: true,
    padEnabled: true,
    sfxVolume: 0.7,
    padVolume: 0.4,
  };

  renderBusy = true;

  // Create isolated input props for this render. The renderer source is never overwritten.
  mkdirSync(JOBS_DIR, { recursive: true });
  const jobId = `${Date.now()}-${(name || "broll").replace(/[^a-zA-Z0-9-_]/g, "-")}`;
  const jobPath = join(JOBS_DIR, `${jobId}.json`);
  const job = {
    project: legacyPresetToMotionProject(preset, {
      id: jobId,
      title: preset.name || "Broll Studio Scene",
    }),
    audio: audioCfg,
  };
  writeFileSync(jobPath, JSON.stringify({ job }, null, 2));

  // Output filename
  const safeName = (name || "broll").replace(/[^a-zA-Z0-9-_]/g, "-");
  const outputArg = `out/${safeName}-${Date.now()}.mp4`;

  // Spawn render through Node directly so Windows paths never need shell quoting.
  const renderJobPath = join("out", "jobs", `${jobId}.json`);
  const proc = spawn(
    process.execPath,
    [REMOTION_CLI, "render", "src/index.ts", "Broll", outputArg, "--props", renderJobPath, "--concurrency", "1", "--timeout", RENDER_TIMEOUT_MS, "--chrome-mode", "chrome-for-testing"],
    { cwd: ROOT, shell: false }
  );

  let renderLog = "";
  proc.stdout.on("data", (chunk) => { process.stdout.write(chunk); renderLog = appendRenderLog(renderLog, chunk); });
  proc.stderr.on("data", (chunk) => { process.stderr.write(chunk); renderLog = appendRenderLog(renderLog, chunk); });

  proc.on("error", (error) => {
    renderBusy = false;
    if (!res.headersSent) {
      res.status(500).json({ error: `Tidak bisa memulai renderer: ${error.message}` });
    }
  });

  proc.on("close", (code) => {
    renderBusy = false;
    if (code === 0) {
      const filename = outputArg.replace(/^out\//, "");
      res.json({ ok: true, url: `/out/${filename}` });
    } else {
      res.status(500).json({ error: "Render gagal", code, details: renderErrorMessage(renderLog) });
    }
  });
});

// ─── GET /motion-projects ───
app.get("/motion-projects", (req, res) => {
  const projects = readdirSync(PRESETS_DIR)
    .filter((file) => file.endsWith(".json"))
    .map((file) => ({ file, data: JSON.parse(readFileSync(join(PRESETS_DIR, file), "utf8")) }))
    .filter(({ data }) => data.schemaVersion === "1.0" && Array.isArray(data.scenes))
    .map(({ file, data }) => ({ id: file.replace(/\.json$/, ""), title: data.title, project: data }));
  res.json({ projects });
});

// ─── POST /plan ───
// Local rule-based Story Planner. Future LLM planner returns the same MotionProject shape.
app.post("/plan", (req, res) => {
  const { script, title } = req.body || {};
  if (typeof script !== "string" || script.trim().length < 8) {
    return res.status(400).json({ error: "Masukkan script minimal satu kalimat." });
  }
  res.json({ project: planScript(script, typeof title === "string" ? title : "AI Tutorial") });
});

// ─── POST /render-project ───
app.post("/render-project", (req, res) => {
  const { project, audio, name, outputMode } = req.body || {};
  if (!project || project.schemaVersion !== "1.0" || !Array.isArray(project.scenes)) {
    return res.status(400).json({ error: "MotionProject V1 tidak valid." });
  }
  return startMotionRender(res, project, audio, name || project.title, outputMode);
});

// ─── POST /motion-assets ───
// Upload image/video local untuk editorial footage, card, atau object visual.
app.post("/motion-assets", mediaUpload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Pilih gambar PNG/JPG/WEBP/GIF atau video MP4/WEBM/MOV (maks. 250 MB)." });
  }
  const extension = extname(req.file.filename).toLowerCase();
  const type = IMAGE_EXTENSIONS.has(extension) ? "image" : "video";
  const baseId = req.file.filename.slice(0, -extension.length).replace(/[^a-zA-Z0-9-_]/g, "-");
  return res.status(201).json({ asset: {
    id: `media-${baseId}`,
    type,
    src: `uploads/${req.file.filename}`,
    label: req.file.originalname,
  } });
});

// ─── GET /custom-sfx ───
app.get("/custom-sfx", (req, res) => {
  res.json({ files: listCustomSfx() });
});

// ─── POST /custom-sfx ───
// Upload 1 custom WAV/MP3/OGG/M4A/FLAC (max 25 MB).
app.post("/custom-sfx", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      error: "Pilih file .wav, .mp3, .ogg, .m4a, atau .flac (maks. 25 MB).",
    });
  }
  res.status(201).json({ file: { name: req.file.filename, label: req.file.originalname } });
});

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ error: `Upload gagal: ${error.message}` });
  }
  if (error) {
    return res.status(400).json({ error: error.message || "Upload gagal" });
  }
  next();
});

// ─── GET /presets ───
app.get("/presets", async (req, res) => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const files = readdirSync(PRESETS_DIR).filter((f) => f.endsWith(".json"));
  const presets = files
    .map((f) => ({ file: f, data: JSON.parse(readFileSync(join(PRESETS_DIR, f), "utf8")) }))
    .filter(({ data }) => Array.isArray(data.elements))
    .map(({ file: f, data: p }) => ({
      id: f.replace(".json", ""),
      name: p.name,
      description: p.description,
      elements: p.elements.map((e, i) => ({ 
        index: i,
        text: e.text,
        font: e.font,
        anim: e.anim,
        x: e.x,
        y: e.y,
        fontSize: e.fontSize,
        rotation: e.rotation,
        sfx: e.sfx,
        sfxFile: e.sfxFile,
        sfxOffset: e.sfxOffset,
      })),
    }));
  res.json({ presets });
});

// ─── GET /fonts ───
app.get("/fonts", (req, res) => {
  res.json({
    fonts: [
      { id: "display", label: "Plus Jakarta Sans (Bold sans)" },
      { id: "displayItalic", label: "Plus Jakarta Sans Italic" },
      { id: "sans", label: "Inter (Clean sans)" },
      { id: "classic", label: "Instrument Serif (Italic)" },
      { id: "mono", label: "JetBrains Mono" },
      { id: "script", label: "Great Vibes (Calligraphy)" },
      { id: "playfair", label: "Playfair Display Italic" },
    ],
    anims: [
      { id: "fade", label: "Fade in" },
      { id: "slideUp", label: "Slide up" },
      { id: "slideLeft", label: "Slide from right" },
      { id: "slideRight", label: "Slide from left" },
      { id: "scaleIn", label: "Scale in" },
      { id: "wordPop", label: "Word pop" },
      { id: "reveal", label: "Reveal (slow, for hero)" },
    ],
    sfx: [
      { id: "auto", label: "Auto (from animation)" },
      { id: "whoosh", label: "Whoosh" },
      { id: "impact", label: "Impact (bass hit)" },
      { id: "tick", label: "Tick (click)" },
      { id: "riser", label: "Riser (buildup)" },
      { id: "click", label: "Click" },
      { id: "silent", label: "Silent (no SFX)" },
      { id: "custom", label: "Custom file (dari public/sfx-custom/)" },
    ],
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, "127.0.0.1", () => {
  console.log(`🎬 Broll API running at http://127.0.0.1:${PORT} (render paralel: ${RENDER_CONCURRENCY})`);
});
