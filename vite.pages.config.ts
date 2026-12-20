import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { resolve } from "node:path";

// PAGES_BASE_PATH can be set to "/" for a custom domain or a user/organization
// Pages site. The default targets this repository's project Pages URL.
export default defineConfig({
  base: process.env.PAGES_BASE_PATH ?? "/crawler-command-interface/",
  build: {
    outDir: "dist-pages",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        app: resolve(import.meta.dirname, "index.html"),
      },
    },
  },
  plugins: [react()],
});
