# King of Fruits: Mumbai local SEO audit and execution

Audit date: 8 December 2026. Canonical domain: https://kof.stalite.in/

## What was found

- The live domain already returned HTTP 200 for the homepage, `/blog/`, and five location guides. Its robots.txt allowed `OAI-SearchBot`, disallowed `GPTBot`, and advertised a sitemap. An unknown URL returned a real HTTP 404 on Vercel. These were worth preserving.
- This repository was **not the same build as the live site**. Before this change it had no sitemap, robots.txt or canonical link, started as an empty React root for non-JavaScript crawlers, showed the old `400060` PIN, displayed unverified prices, opening hours, delivery windows, GI/Brix claims, and generated a fake order confirmation without contacting the business.
- The user-provided source of truth is **King of Fruits**, Gala No. 20, Arb Heights, Hill Park Road, off Swami Vivekanand Road, Shastri Nagar, Jogeshwari West, Mumbai, Maharashtra **400102**. Display phone **086551 15473**; international link **+918655115473**. Keep the same name, address and phone on GBP, website and legitimate citations.
- The live site's 2 pm ordering cutoff and this repository's old 7 pm cutoff conflicted. Neither was confirmed by the user, so the new pages intentionally do **not** promise a fixed cutoff, rate, ETA or opening hours. Confirm these operational facts before publishing them anywhere.
- The existing studio-style store image is illustrative, **not a verified photograph of Gala No. 20**; the website labels it accordingly. Use real storefront, team, packing and product photographs on GBP.

## Research findings and prioritised keyword map

These are **search-intent hypotheses**, not measured monthly volumes or current rankings. Google's Keyword Planner, Google Search Console and GBP Performance access are required for volume and position baselines. The strongest differentiator is a real Jogeshwari West location plus a confirmed seasonal Mumbai delivery service, not repeating every neighborhood name in the footer.

| Priority | Search intent / phrase family | Page / next action |
| --- | --- | --- |
| P1 | buy Alphonso mangoes in Mumbai; Hapus mango delivery Mumbai; same-day Alphonso mango delivery Mumbai | Homepage and `/delivery-areas/` |
| P1 | Alphonso mango shop Jogeshwari West; Hapus near Jogeshwari; mangoes Shastri Nagar 400102 | `/jogeshwari-west/` and Google Business Profile |
| P1 | Ratnagiri Alphonso Mumbai; Devgad Hapus Mumbai; natural hay-ripened Hapus | Homepage, harvest boxes and actual harvest photography |
| P2 | Hapus mango delivery Powai; Alphonso Powai | Existing `/blog/alphonso-mango-delivery-powai/` |
| P2 | Hapus Lokhandwala; Alphonso Andheri West / Oshiwara | Existing `/blog/buy-hapus-mangoes-lokhandwala/` |
| P2 | Alphonso mangoes Goregaon East/West | Existing `/blog/alphonso-mangoes-goregaon/` |
| P2 | Hapus mangoes Malad East/West | Existing `/blog/hapus-mangoes-malad/` |
| P2 | Alphonso delivery Bandra / Khar; mango gift box Bandra | Existing `/blog/alphonso-mango-delivery-bandra/` |
| P2 | Hapus Juhu / Vile Parle / Santacruz; Alphonso Borivali / Kandivali | Helpful neighborhood sections on `/delivery-areas/`; only create a dedicated page if there is unique route/service evidence |
| P2 | Alphonso BKC / Dadar / Worli / Lower Parel / South Mumbai | Helpful neighborhood sections on `/delivery-areas/`; confirm fulfillment before expanding |
| P3 | how to ripen Alphonso at home; Hapus season in Mumbai; gift Alphonso box Mumbai | Future firsthand articles with actual photos, batch facts and useful tips |

Competing results commonly target citywide farm-direct shipping and prices. King of Fruits should communicate what these results cannot verify for the business: **its one physical base in Jogeshwari West**, real pickup conditions, actual batch availability, and a confirmed neighborhood handoff. Avoid copying competitor prices, GI claims, delivery guarantees or testimonials.

## Implemented in this repository

1. **Accurate, centralized NAP:** `src/data/business.json` feeds the React footer, contact links and generated HTML. The phone is clickable; the Google Maps link is the existing link used on the live site. The homepage and location page carry matching LocalBusiness/Store JSON-LD.
2. **Crawlable content:** the homepage `index.html` includes visible, matching semantic HTML before React replaces it. The service-area page, physical-location page and blog pages are plain HTML, readable without JavaScript by Googlebot and `OAI-SearchBot`.
3. **Unique metadata:** titles, descriptions, self-referencing canonicals, Open Graph, Twitter cards, `en-IN`, and a 1200x630 branded social image. The `Store`, `WebSite`, `WebPage`, `BreadcrumbList` and, where appropriate, `BlogPosting` schema reflect content users can see. No fake reviews, prices or unsupported product offers are marked up.
4. **Preserved URLs:** the five live `/blog/.../` slugs and `/blog/` hub remain in the sitemap, avoiding lost backlinks after deployment. New `/delivery-areas/` and `/jogeshwari-west/` pages give citywide and true physical-location intent clear destinations. No near-duplicate pages have been generated for every Mumbai suburb.
5. **Technical crawlability:** `public/robots.txt` allows `OAI-SearchBot` and other crawlers, retains the live site's GPTBot opt-out, and points to `public/sitemap.xml`. `vercel.json` requests trailing-slash canonical URLs without a catch-all SPA rewrite; `public/404.html` is noindex. Vite preview's automatic SPA fallback returns 200 for unknown URLs locally; the live Vercel site returned a real 404. Verify production routing after deployment.
6. **Honest lead flow:** no hardcoded or speculative fruit rates, 45-minute ETAs, 7 pm cutoff, fake booking codes or automated order confirmations. The enquiry drawer opens a prefilled WhatsApp message and tells the customer they must send it and await stock, price and route confirmation.
7. **Lighter initial HTML:** video and 4K logo now load from separate `/public/` files rather than being inlined into the Vite single-file bundle. Off-screen WebGL crates and the delivery scooter now initialize only when approached. The existing `npm run build` still uses the preconfigured single-file plugin; **Vercel uses `vite.config.deploy.ts`** via `vercel.json` to serve hashed JS/CSS separately. That means raw HTML, business identity and local links can paint before the 3D JavaScript loads. The branded OG image and small WebP logo are independent assets.

## Google Business Profile: use the profile you already have

**Do not create duplicate Bandra, Powai or other GBP listings.** Google ranks local results based chiefly on relevance, distance and prominence, so a Jogeshwari address does not guarantee a map-pack rank in South Mumbai. Review the following on the existing profile:

- Confirm the exact real-world business name **King of Fruits**, the address and the phone above. Do not append "Alphonso / best / Mumbai" to the GBP name just for search.
- Decide with the owner whether customers may actually visit Gala No. 20. If it is a staffed, signed public-facing shop and you also deliver, use a hybrid/storefront profile with accurate hours. If it is a warehouse that does **not** receive customers, use the appropriate service-area setup and hide the address on GBP as Google's rules require. Align site language after this decision.
- Add only the neighborhoods you really serve to GBP's service-area settings, respecting Google's limit (up to 20) and practical travel area. Start with true nearby routes (Jogeshwari West, Oshiwara, Andheri West/East, Goregaon, Malad, Juhu, Versova, Bandra/Khar) and add Powai, BKC, Worli and others **only after confirming operations**.
- Use the most specific accurate primary category for the actual business type; add only necessary secondary categories. Keep regular and holiday hours accurate. Upload **real** photos of the storefront/signage, crates, hay packing and fruit; add GBP products only with currently valid details and actual availability.
- Ask real customers for reviews after fulfillment; never buy reviews or use self-serving review schema. Respond helpfully to reviews. Consistent real-world mentions or local editorial links matter more than mass directory submissions.
- Set the GBP website link to `https://kof.stalite.in/`. Optionally use `?utm_source=google&utm_medium=organic&utm_campaign=gbp` for reporting; canonical still points to the clean URL. Confirm the Maps share URL currently in `src/data/business.json` opens the right profile.

## Google and ChatGPT search: what to do after deployment

1. Deploy this repository to the Vercel project serving `kof.stalite.in` (**not deployed from this sandbox**). Confirm all nine URLs in `sitemap.xml` return the intended 200 HTML, canonicals match, unknown URLs return 404, and `robots.txt`, `social-share.jpg`, `seo.css`, the small logo and intro video return 200. Do not use a catch-all rewrite to the homepage.
2. Submit `https://kof.stalite.in/sitemap.xml` in **Google Search Console** and Bing Webmaster Tools. Inspect `/`, `/delivery-areas/`, `/jogeshwari-west/`, and one blog guide with Google's URL Inspection and Rich Results Test; check both the raw and rendered HTML. Request indexing after deployment if appropriate.
3. In Search Console, record a baseline by **page and query** for impressions, clicks, CTR and average position. Compare branded queries vs. Mumbai-wide vs. neighborhood queries monthly. Rankings vary by searcher location; check GBP Performance for calls, directions, search terms and website clicks instead of claiming a single "Mumbai rank".
4. OpenAI says `OAI-SearchBot` is used for ChatGPT search. It is allowed by robots.txt here, and the crawlable HTML contains direct answers and consistent business information. `GPTBot` (model-training crawler) remains disallowed, matching the existing live configuration; that is an independent choice. This **does not guarantee** placement or citation in ChatGPT. Track `utm_source=chatgpt.com` referral traffic and citations over time.
5. Ask the owner to confirm hours, public access, seasonal ordering cutoff, real prices and delivery charges. Update `src/data/business.json` and visible copy, then run `node scripts/generate-seo-pages.mjs`, `npm run build`, and `node scripts/check-seo.mjs`. Do not publish exact ETAs, "GI certified", Brix readings, free-delivery policies or availability without evidence.
6. After the season starts, publish genuinely helpful new content with original photos and first-hand detail: actual packing process, how the team's current batch ripens at home, and real gift/delivery practices. Do **not** generate near-identical pages for 20 suburbs: Google calls those doorway or scaled-content abuse.

## Sources reviewed

- Google Business Profile local ranking: https://support.google.com/business/answer/7091?hl=en
- Google Business Profile representation and service areas: https://support.google.com/business/answer/3038177?hl=en and https://support.google.com/business/answer/9157481?hl=en-GB
- Google LocalBusiness markup: https://developers.google.com/search/docs/appearance/structured-data/local-business
- Google JavaScript SEO: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- Google title links and starter guide: https://developers.google.com/search/docs/appearance/title-link and https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Google doorway and scaled-content policies: https://developers.google.com/search/docs/essentials/spam-policies
- OpenAI search crawler documentation: https://platform.openai.com/docs/bots
- Vercel Vite and URL behavior: https://vercel.com/docs/frameworks/frontend/vite and https://vercel.com/docs/project-configuration/vercel-json
- Live site audited: https://kof.stalite.in/ and its `/blog/`, `robots.txt`, `sitemap.xml` on 8 December 2026.

## Verification boundary

This repository can verify compilation, crawlable static HTML, internal links, JSON-LD parsing and local HTTP responses. Synthetic Lighthouse on software WebGL indicated a performance bottleneck in the old inlined build; the Vercel external-asset build addresses the HTML download delay, while live Core Web Vitals must still be checked after deployment. It cannot verify current Google/ChatGPT rankings, Google Business Profile settings, Search Console indexing, actual order fulfillment, keyword search volumes or the production deployment without the owner's accounts and operational data. No one can guarantee a Google or ChatGPT top ranking.