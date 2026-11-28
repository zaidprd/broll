// Membundel scripts/test-import.entry.ts dengan esbuild (sudah terpasang bersama Vite di web/) lalu menjalankannya.
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(ROOT, "out", "test-import.mjs");
mkdirSync(dirname(out), { recursive: true });
const esbuild = join(ROOT, "web", "node_modules", "esbuild", "bin", "esbuild");
const build = spawnSync(process.execPath, [esbuild, join(ROOT, "scripts", "test-import.entry.ts"), "--bundle", "--platform=node", "--format=esm", `--outfile=${out}`, "--log-level=error"], { cwd: ROOT, stdio: "inherit" });
if (build.status !== 0) process.exit(build.status ?? 1);
const run = spawnSync(process.execPath, [out], { cwd: ROOT, stdio: "inherit" });
process.exit(run.status ?? 1);
