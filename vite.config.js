import { defineConfig } from "vite";

export default defineConfig({
  // Use a relative base so the built site also works when hosted under a
  // sub-path (e.g. GitHub Pages).
  base: "./",
  build: {
    chunkSizeWarningLimit: 700,
  },
});
