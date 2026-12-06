import { execFileSync } from "node:child_process";
import { defineConfig } from "vite";

let revision = "local";
try {
  revision = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
} catch {
  /* Source archives may not include Git metadata. */
}

export default defineConfig({
  define: { __BUILD_ID__: JSON.stringify(`M2 RC · ${revision}`) },
  // Relative assets support both the Cloud root and GitHub Pages /LOST_DC/.
  base: "./",
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
    allowedHosts: [".chatgpt.site"],
  },
});
