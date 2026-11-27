import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const rootModules = (name: string) => fileURLToPath(new URL(`../node_modules/${name}`, import.meta.url));

export default defineConfig({
  plugins: [react()],
  // Aset (fx, vectors, icons, uploads) berada di ../public dan dipakai juga oleh renderer.
  publicDir: "../public",
  resolve: {
    // Preview memakai komponen di ../src; pastikan hanya ada satu salinan React/Remotion.
    alias: {
      react: rootModules("react"),
      "react-dom": rootModules("react-dom"),
      remotion: rootModules("remotion"),
    },
    dedupe: ["react", "react-dom", "remotion"],
  },
  server: {
    port: 5173,
    host: "127.0.0.1",
    fs: { allow: [".."] },
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3001",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      "/out": {
        target: "http://127.0.0.1:3001",
        changeOrigin: true,
      },
    },
  },
});
