import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));

// Vercel serves hashed JS/CSS separately so crawlable HTML can paint immediately.
// The existing vite.config.ts is retained for the project's standard build.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(root, "src") } },
  build: {
    rollupOptions: {
      output: {
        // Three.js is large and changes rarely: keep it in its own chunk so it
        // can be cached across deploys and fetched on demand by lazy 3D views.
        manualChunks: (id) => (id.includes("node_modules/three") ? "three" : undefined),
      },
    },
  },
});