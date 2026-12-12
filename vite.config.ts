import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { serviceWorkerPlugin } from "./scripts/serviceWorkerPlugin";

export default defineConfig({
  // Relative paths, so the app works under any GitHub Pages address (/dikir/, /another-name/ ...).
  base: "./",
  plugins: [react(), serviceWorkerPlugin()],
});
