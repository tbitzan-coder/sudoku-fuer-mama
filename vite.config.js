import { readdir, writeFile } from "node:fs/promises";
import { resolve, relative, sep } from "node:path";
import { cwd, env } from "node:process";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const isGitHubPagesBuild = env.GITHUB_ACTIONS === "true";
const base = isGitHubPagesBuild ? "/sudoku-fuer-mama/" : "/";

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await listFiles(fullPath));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

// Creates a list of the exact production files that the service worker
// should cache on installation, including Vite's hashed JS and CSS bundles.
function pwaPrecacheManifest() {
  return {
    name: "pwa-precache-manifest",
    apply: "build",
    async closeBundle() {
      const outputDirectory = resolve(cwd(), "dist");
      const files = await listFiles(outputDirectory);
      const urls = files
        .filter((file) => !["sw.js", "precache-manifest.json"].includes(relative(outputDirectory, file)))
        .map((file) => relative(outputDirectory, file).split(sep).join("/"));

      await writeFile(
        resolve(outputDirectory, "precache-manifest.json"),
        JSON.stringify(urls, null, 2),
        "utf8",
      );
    },
  };
}

export default defineConfig({
  // Local development stays at "/", while the GitHub project page uses its
  // repository subpath. This avoids broken asset URLs after deployment.
  base,
  plugins: [react(), pwaPrecacheManifest()],
});
