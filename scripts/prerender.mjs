import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputRoot = path.join(projectRoot, "dist");
const rootMarker = '<div id="root"></div>';
const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function updateTag(html, expression, replacement, label) {
  if (!expression.test(html)) throw new Error(`Could not find the ${label} tag in the HTML shell.`);
  return html.replace(expression, replacement);
}

function withPageMetadata(html, seo) {
  const title = escapeHtml(seo.title);
  const description = escapeHtml(seo.description);
  const canonical = escapeHtml(`https://kof.stalite.in${seo.path}`);
  let output = html;
  output = updateTag(output, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`, "title");
  output = updateTag(output, /<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${description}" />`, "description");
  output = updateTag(output, /<link\s+rel="canonical"[^>]*\/?\s*>/, `<link rel="canonical" href="${canonical}" />`, "canonical");
  output = updateTag(output, /<meta\s+property="og:type"[^>]*\/?\s*>/, `<meta property="og:type" content="${seo.type}" />`, "Open Graph type");
  output = updateTag(output, /<meta\s+property="og:url"[^>]*\/?\s*>/, `<meta property="og:url" content="${canonical}" />`, "Open Graph URL");
  output = updateTag(output, /<meta\s+property="og:title"[^>]*\/?\s*>/, `<meta property="og:title" content="${title}" />`, "Open Graph title");
  output = updateTag(output, /<meta\s+property="og:description"[^>]*\/?\s*>/, `<meta property="og:description" content="${description}" />`, "Open Graph description");
  output = updateTag(output, /<meta\s+name="twitter:title"[^>]*\/?\s*>/, `<meta name="twitter:title" content="${title}" />`, "Twitter title");
  output = updateTag(output, /<meta\s+name="twitter:description"[^>]*\/?\s*>/, `<meta name="twitter:description" content="${description}" />`, "Twitter description");
  return output;
}

const vite = await createServer({
  root: projectRoot,
  configFile: path.join(projectRoot, "vite.config.ts"),
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true },
});

try {
  const [{ default: App }, { BLOG_INDEX_SEO, blogPosts, getBlogSeo }] = await Promise.all([
    vite.ssrLoadModule("/src/App.tsx"),
    vite.ssrLoadModule("/src/content/blog.ts"),
  ]);
  const shell = await readFile(path.join(outputRoot, "index.html"), "utf8");
  if (!shell.includes(rootMarker)) throw new Error(`Expected to find ${rootMarker} in the built HTML shell.`);

  for (const route of [BLOG_INDEX_SEO.path, ...blogPosts.map((post) => `/blog/${post.slug}/`)]) {
    const seo = getBlogSeo(route);
    if (!seo) throw new Error(`Missing SEO metadata for ${route}`);

    const renderedApp = renderToString(createElement(App, { path: route }));
    const html = withPageMetadata(shell, seo).replace(rootMarker, `<div id="root">${renderedApp}</div>`);
    const outputDirectory = route.endsWith("/")
      ? path.join(outputRoot, route.slice(1))
      : path.dirname(path.join(outputRoot, route));
    const outputFile = path.join(outputDirectory, "index.html");
    await mkdir(outputDirectory, { recursive: true });
    await writeFile(outputFile, html);
    console.log(`Prerendered ${route}`);
  }

  const home = await vite.ssrLoadModule("/src/App.tsx");
  const homeMarkup = renderToString(createElement(home.default, { path: "/" }));
  await writeFile(path.join(outputRoot, "index.html"), shell.replace(rootMarker, `<div id="root">${homeMarkup}</div>`));
  console.log("Prerendered the home page for search crawlers.");
} finally {
  await vite.close();
}
