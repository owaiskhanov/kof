import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = path.join(projectRoot, "dist", "index.html");
const rootMarker = '<div id="root"></div>';

const vite = await createServer({
  root: projectRoot,
  configFile: path.join(projectRoot, "vite.config.ts"),
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true },
});

try {
  const { default: App } = await vite.ssrLoadModule("/src/App.tsx");
  const renderedApp = renderToString(createElement(App));
  const html = await readFile(outputPath, "utf8");

  if (!html.includes(rootMarker)) {
    throw new Error(`Expected to find ${rootMarker} in ${outputPath}`);
  }

  await writeFile(outputPath, html.replace(rootMarker, `<div id="root">${renderedApp}</div>`));
  console.log("Prerendered the home page for search crawlers.");
} finally {
  await vite.close();
}
