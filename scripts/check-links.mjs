import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const dist = path.resolve("dist");
const htmlFiles = [];

async function walk(dir) {
  for (const entry of await readdir(dir)) {
    const full = path.join(dir, entry);
    const info = await stat(full);
    if (info.isDirectory()) {
      await walk(full);
    } else if (entry.endsWith(".html")) {
      htmlFiles.push(full);
    }
  }
}

await walk(dist);

const linkPattern = /\s(href|src)="([^"]+)"/g;
const missing = [];
const trailingSlashIssues = [];

for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  for (const match of html.matchAll(linkPattern)) {
    const [, attr, value] = match;
    if (/^(https?:|mailto:|tel:|#|data:)/.test(value)) continue;
    if (value.includes("sitemap")) continue;

    const clean = value.split("#")[0].split("?")[0];
    if (!clean || clean.startsWith("//")) continue;

    const hasFileExtension = /\/[^/?#]+\.[^/?#]+$/.test(clean);
    if (attr === "href" && clean !== "/" && !clean.endsWith("/") && !hasFileExtension) {
      trailingSlashIssues.push(`${path.relative(".", file)} -> ${value}`);
    }

    let target;
    if (clean.startsWith("/")) {
      const base = process.env.PUBLIC_BASE_PATH || "/";
      const withoutBase = base !== "/" && clean.startsWith(base) ? clean.slice(base.length - 1) : clean;
      target = path.join(dist, withoutBase);
    } else {
      target = path.join(path.dirname(file), clean);
    }

    try {
      const targetInfo = await stat(target);
      if (targetInfo.isDirectory()) {
        await stat(path.join(target, "index.html"));
      }
    } catch {
      missing.push(`${path.relative(".", file)} -> ${value}`);
    }
  }
}

if (trailingSlashIssues.length) {
  console.error("Internal page links must include trailing slashes:");
  console.error(trailingSlashIssues.join("\n"));
  process.exit(1);
}

if (missing.length) {
  console.error("Broken local links:");
  console.error(missing.join("\n"));
  process.exit(1);
}

console.log(`Checked ${htmlFiles.length} HTML files for local links.`);
