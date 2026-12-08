# King of Fruits — Website Audit

**Date:** 8 December 2026
**Scope:** `main` @ `8515ad9` (live: https://kof.stalite.in) plus local branch `arena/22f2eb5d-kof` @ `fc13542`
**Method:** source review of all components and data files, production build with `vite.config.deploy.ts`, `scripts/check-seo.mjs`, live-page fetch, manual WCAG contrast maths, Vercel deployment history.

## Scorecard

| Area | Grade | Headline |
|---|---|---|
| SEO fundamentals | A− | 10 crawlable pages, clean canonicals/OG/JSON-LD; a few titles and descriptions overflow |
| Content & copy | A− | Clear, honest, non-spammy seasonal copy; em dashes still live on production |
| Performance | C+ | 302 kB gzip JS dominated by Three.js; 4.4 MB of unused or oversized media |
| Accessibility | B− | Good semantics and 44px touch targets; two text colours fail AA, drawer has no focus management |
| Conversion | B+ | Strong CTA hierarchy and WhatsApp handoff; drawer form is thin on trust and autofill |
| Security / infra | B | HTTPS via Vercel, but no security headers and no cache policy |

---

## 1. Performance — the real risk

### 1.1 Three.js ships to every visitor, including phones that never render it
`three` is imported at module scope in `MangoHero.tsx`, `RealisticCrate3D.tsx` and `Scooter3D.tsx`. There is **zero code splitting** (`grep "import("` → no hits), so one JS chunk carries the whole 3D stack.

```
dist/assets/index-BD9iL_qD.js   1,047.06 kB │ gzip: 302.23 kB   (Vite warns: chunk > 500 kB)
dist/index.html (singlefile)    1,528.73 kB │ gzip: 639.70 kB
```

Since the last change, the hero 3D is `hidden lg:block` on mobile, so a phone downloads and parses ~300 kB gzip of WebGL code for an element that never appears. **Fix (high impact, low risk):**

```tsx
// MangoHero.tsx / MidSection.tsx
const HeroMango3D = React.lazy(() => import("./MangoHero3D").then(m => ({ default: m.HeroMango3D })));
const RealisticCrate3D = React.lazy(() => import("./RealisticCrate3D").then(m => ({ default: m.RealisticCrate3D })));
```

then gate the `lazy()` behind the existing desktop matchMedia check and wrap in `<Suspense fallback={<FlatMangoLogo/>}>`. Add a `manualChunks` split so `three` lands in its own cacheable vendor chunk.

### 1.2 Media weight
| File | Size | Verdict |
|---|---|---|
| `public/king-of-fruits-intro-1080p.mp4` | 2.9 MB | **Dead weight.** Nothing renders it; only `check-seo.mjs` asserts it exists |
| `public/king-of-fruits-logo-4k.png` | 1.43 MB | Used as the JSON-LD `logo`; a 4K PNG for a schema image is waste |
| `public/images/replacement-photo-check.jpg` | 320 kB @ 1920×1280 | Rendered at 1200×800 |
| `public/images/replacement-policy-hero.jpg` | 296 kB @ 1920×1280 | Rendered at 1200×800 |
| `public/king-of-fruits-logo-transparent.svg` | 3 kB | Unreferenced anywhere |

Serve the schema logo as a 512×512 PNG (~30 kB), keep the mp4 out of the deploy (or move to a hosted link), and export the two 1920px photos at 1200×800 WebP with JPEG fallback. That is roughly **4.5 MB** off the deploy for the price of one image pass.

### 1.3 Google Fonts requested twice
`index.html` links Newsreader + DM Mono + Plus Jakarta Sans (3 families, ~7 weights), and `MangoHero.tsx` line 60 injects an `@import url(...)` for **the same three families** inside a `<style>` tag. The `@import` blocks render and delays first paint. Delete the `@import`; the `<link>` with preconnect already covers it.

### 1.4 No cache or security headers
`vercel.json` contains only build/output/trailingSlash. Hashed assets under `/assets/*` should be `immutable, max-age=31536000`, and the site should send `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, and a `Content-Security-Policy` (the site is a good CSP candidate: only `self`, `fonts.googleapis.com`, `fonts.gstatic.com`, `wa.me`).

---

## 2. SEO — already strong, some precision work

Verified good: unique `<title>`, `<meta description>`, `rel=canonical`, `og:*`, `twitter:card`, exactly one `<h1>`, `lang="en-IN"` on all 10 pages, `robots.txt` with sitemap, `Store` + `WebPage` + `BreadcrumbList` + `BlogPosting` + `FAQPage` JSON-LD, pre-rendered HTML in `#root` so crawlers that ignore JS still see content, `scripts/check-seo.mjs` passes 10/10.

Issues:

| Page | Problem |
|---|---|
| `/` | title 66 chars (cut around 60), description 161 (cut ~160) |
| `/blog/*` (all 5) | titles 72–75 chars — Google will rewrite them |
| `/jogeshwari-west/` | title 66 chars |
| `/replacement-policy/` | description 175 chars |
| all | `sitemap.xml` has no `<lastmod>`; add it from the generator's `updated` constant |
| all | no `BreadcrumbList` **visible** markup on the React home page (schema exists on static pages only) |

**Live-vs-repo drift:** production is at `8515ad9`. Commit `fc13542` (em-dash removal) is committed but **not pushed to `main`**, so the live FAQ still reads "on your next order—read our replacement policy" and the live React page still renders "send us clear photos on WhatsApp—we will add…".

---

## 3. Accessibility

Measured contrast (WCAG 2.1, normal text needs 4.5:1):

| Token | Ratio | Result |
|---|---|---|
| `#6E7768` on `#FAF7F2` body small text (13px) | **4.37:1** | ✗ just under AA |
| `#7A8374` on `#FAF7F2` mono labels (10px) | **3.69:1** | ✗ |
| `#555E50`, `#476043`, `#6B7465`, `#7A3F00`, `#3A4335` | 4.71–8.78:1 | ✓ |
| `#F59E0B` on `#121611`, `#FDE68A` on `#182016` | 8.51 / 13.41:1 | ✓ |

Fixes: darken the two greys to `#5C6556` (≈5.4:1) and `#616A5C` (≈5.6:1). Everything else passes.

Other findings:
- **No skip link.** A keyboard user tabs through the nav and ~10 hero links before reaching content. Add `<a href="#harvest" class="sr-only focus:not-sr-only">Skip to mango boxes</a>`.
- **No visible focus styles.** No `:focus-visible` rule exists in `src/index.css`; Tailwind's default is removed by `focus:outline-none` on the drawer inputs with only a `border` swap on `:focus` (not `:focus-visible`).
- **Drawer has no focus trap and no initial focus.** `role="dialog" aria-modal="true"` is set correctly and Escape works, but Tab escapes into the page behind and focus is not moved in on open or restored on close. `aria-live` for the PIN status is correctly done.
- **Crate 3D is decorative and unlabelled**; the mobile `ViewportCrate` canvas sits above each box title with no `aria-hidden`, so screen readers announce a nameless canvas. Add `aria-hidden="true"` (the box title already conveys the product).
- `KingLogo` uses `aria-label` on an `<svg>` — correct pattern, though `role="img"` makes it explicit.

## 4. Conversion & UX

Strong: one primary CTA per section, 44px+ touch targets in `MobileActionBar`, sticky call/WhatsApp bar, PIN checker with honest "not a guarantee" copy, WhatsApp handoff with a pre-filled, itemised message, and Enquire now opens the cart.

Gaps worth closing:
- **Drawer form has no `autoComplete`.** `0` occurrences in `OrderDrawer.tsx`. Add `autoComplete="name"`, `"tel"`, and `"street-address"` so phones autofill; this is the single biggest form-conversion lever on mobile.
- **Phone input accepts anything.** No `inputMode="tel"` or pattern check before the WhatsApp link is built; a typo silently goes into the message.
- **No trust cue in the drawer.** "Nothing is booked or charged" is there, but there is no address line or timing expectation near the submit button. The replacement-policy line is good; add "We usually reply within X".
- **No prices, by design,** and the copy handles it well ("Ask today's rate"). Keep it — but consider "Typical rate last season: ₹___/dozen, confirmed on WhatsApp" so visitors can budget.
- **Empty cart state** offers three quick-add boxes but no way to say "just asking a question"; the drawer's WhatsApp button only appears with items selected.
- **`prefers-reduced-motion`** is respected in the hero (`MotionConfig reducedMotion="user"` + a media query) and in the 3D canvases — good, keep it that way when you lazy-load.

## 5. Code & build hygiene

- `npm run dev` / plain `npm run build` use `vite.config.ts` with `vite-plugin-singlefile`; Vercel overrides with `vite.config.deploy.ts`. Two build paths is a footgun — a local `npm run build` produces a 1.5 MB single HTML file that looks nothing like production. Consider making `singlefile` an opt-in flag (`build:single`) instead of the default config.
- `MangoHero.tsx` is 1,184 lines and contains the component, a 4 KB `<style>` string, the SVG logo and the Three.js scene. Split into `HeroCopy` + `HeroMango3D` + `FlatMangoLogo` for maintainability.
- `.gitignore` was missing entirely until this branch; now covers `node_modules/`, `dist/`, `.vercel/`.
- No formatter/linter configured (no ESLint, Prettier, or `tsc --noEmit` script in `package.json`). Add `"typecheck": "tsc --noEmit"` and `"check:seo": "node scripts/check-seo.mjs"` to scripts; both already pass and make CI trivial.
- No analytics or error tracking anywhere. `@vercel/analytics` is a one-line add and would tell you whether the 3D hero or the WhatsApp CTA actually converts.
- `robots.txt` allows `OAI-SearchBot` but disallows `GPTBot` — deliberate, just confirm it is the policy you want (AI search visible, training excluded).

---

## Priority order

1. **Lazy-load the three 3D modules** and split `three` into its own chunk — ~300 kB gzip off first load for mobile users. *(high impact, ~30 min)*
2. **Drop or shrink the 4.5 MB of media** (mp4, 4K PNG, 1920px photos, unused SVG). *(high impact, ~20 min)*
3. **Fix the two failing greys**, add a skip link and `:focus-visible`, add drawer focus handling. *(medium, ~45 min)*
4. **Add `autoComplete` + phone validation to the drawer form.** *(medium, ~15 min)*
5. **Trim 6 titles and 2 descriptions, add sitemap `<lastmod>`.** *(low-medium, ~20 min)*
6. **Add security + cache headers to `vercel.json`.** *(low effort, defensive)*
7. **Delete the duplicated `@import` font request.** *(trivial)*

Nothing here is a blocker; the site is honest, fast enough on a good connection, crawlable, and converts. Items 1–2 are the difference between "loads fine" and "loads fast on 4G in Andheri", which is exactly where this audience is.
