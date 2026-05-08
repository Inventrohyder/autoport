import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";

const base = process.env.PUBLIC_BASE_PATH || "/";
const site =
  process.env.SITE_URL ||
  (process.env.GITHUB_REPOSITORY_OWNER
    ? `https://${process.env.GITHUB_REPOSITORY_OWNER}.github.io`
    : "https://www.autoportsfreight.com");
const srcDir = fileURLToPath(new URL("./src", import.meta.url));

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  output: "static",
  integrations: [react(), mdx(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Three.js is isolated in a lazy scene chunk; keep the warning threshold above that deliberate payload.
      chunkSizeWarningLimit: 650,
    },
    resolve: {
      alias: {
        "@": srcDir,
      },
    },
  },
});
