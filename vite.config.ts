import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Built into docs/ so GitHub Pages can serve it straight from the master branch.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: { outDir: "docs", emptyOutDir: true },
});
