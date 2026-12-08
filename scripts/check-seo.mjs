import { readFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dist = join(root, "dist");
const business = JSON.parse(readFileSync(join(root, "src/data/business.json"), "utf8"));
const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>(https:\/\/[^<]+)<\/loc>/g)].map((match) => match[1]);

let errors = 0;
function assert(condition, message) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    errors++;
  }
}

assert(urls.length === 10, "Sitemap should list the home, three info/policy pages, blog index and five existing locality URLs");
assert(new Set(urls).size === urls.length, "Sitemap URLs must be unique");
assert(sitemap.startsWith('<?xml version="1.0"'), "Sitemap must be XML");

const titles = new Set();
for (const url of urls) {
  const path = new URL(url).pathname;
  const file = path === "/" ? join(dist, "index.html") : join(dist, path, "index.html");
  assert(existsSync(file), `${path} must have its own HTML file`);
  if (!existsSync(file)) continue;
  const contents = readFileSync(file, "utf8");
  const title = contents.match(/<title>([^<]+)<\/title>/)?.[1];
  const canonical = contents.match(/<link rel="canonical" href="([^"]+)"/g) ?? [];
  const description = contents.match(/<meta name="description" content="([^"]+)"/)?.[1];
  const h1s = contents.match(/<h1\b/g) ?? [];

  assert(Boolean(title) && !titles.has(title), `${path} must have a unique title`);
  titles.add(title);
  assert(canonical.length === 1 && canonical[0].includes(`href="${url}"`), `${path} must have one matching canonical`);
  assert(Boolean(description) && description.length >= 80, `${path} needs a useful description`);
  assert(h1s.length === 1, `${path} must have exactly one H1 in crawlable HTML`);
  assert(contents.includes(business.telephone), `${path} needs the same phone number`);
  assert(contents.includes(business.postalCode), `${path} needs the correct Jogeshwari West PIN`);
  assert(!contents.includes("400060"), `${path} contains the old incorrect location PIN`);
  assert(/<meta name="robots" content="index, follow, max-image-preview:large"/.test(contents), `${path} should be indexable`);

  const blocks = [...contents.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert(blocks.length >= 1, `${path} should include JSON-LD`);
  for (const [, block] of blocks) {
    try {
      const ld = JSON.parse(block);
      assert(ld["@context"] === "https://schema.org", `${path} schema context`);
      if (path === "/") {
        const store = ld["@graph"]?.find((node) => node["@type"] === "Store");
        assert(store?.telephone === business.telephone, "Homepage Store schema phone");
        assert(store?.address?.postalCode === business.postalCode, "Homepage Store schema PIN");
      }
      if (path.startsWith("/blog/") && path !== "/blog/") {
        assert(ld["@graph"]?.some((node) => node["@type"] === "BlogPosting"), `${path} needs article schema`);
      }
      if (path === "/replacement-policy/") {
        assert(ld["@graph"]?.some((node) => node["@type"] === "FAQPage"), `${path} needs FAQPage schema`);
      }
    } catch {
      assert(false, `${path} has invalid JSON-LD`);
    }
  }

  // Static guides must link to existing indexable pages, not stale client-side anchors.
  if (path !== "/") {
    for (const [, href] of contents.matchAll(/<a\b[^>]*href="(\/[^"]+)"/g)) {
      const pathname = href.split("#")[0];
      if (!pathname || pathname === "/") continue;
      const dest = join(dist, pathname, "index.html");
      assert(existsSync(dest), `${path} has a broken internal link to ${href}`);
    }
  }
  console.log(`PASS ${path} | ${title}`);
}

const robots = readFileSync(join(dist, "robots.txt"), "utf8");
assert(robots.includes("User-agent: OAI-SearchBot\nAllow: /"), "OAI-SearchBot must be allowed");
assert(robots.includes(`Sitemap: ${business.siteUrl}/sitemap.xml`), "Robots sitemap URL");
assert(existsSync(join(dist, "social-share.jpg")), "Social image must exist");
assert(existsSync(join(dist, "images/replacement-policy-hero.jpg")), "Replacement policy hero image must exist");
assert(existsSync(join(dist, "images/replacement-photo-check.jpg")), "Replacement policy crate photo must exist");
assert(existsSync(join(dist, "king-of-fruits-intro-1080p.mp4")), "Video must remain available as separate file");

if (errors) process.exitCode = 1;
else console.log(`SEO checks passed for ${urls.length} crawlable URLs.`);