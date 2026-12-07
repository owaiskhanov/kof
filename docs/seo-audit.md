# King of Fruits — SEO audit

**Audit date:** 7 December 2026  
**Scope:** Public homepage, repository SEO configuration, crawl directives, sitemap, local business content, and the new blog routes. This is a code and public-page review, not a Search Console, analytics, or Core Web Vitals report.

## Executive summary

The site has a solid technical starting point: the homepage is server-rendered into HTML for crawlers, has a relevant title and description, uses canonical and social metadata, and includes LocalBusiness and WebSite JSON-LD. `robots.txt` allows `OAI-SearchBot` and points to a sitemap. The live sitemap inspected for this audit listed only the homepage, leaving no discoverable editorial content.

**Addressed in this change (pending deployment):** a `/blog/` archive and five neighbourhood-focused, pre-rendered article URLs; unique page titles, descriptions, canonicals and social metadata; Article/Breadcrumb structured data; contextual internal links; and sitemap entries for all seven site URLs.

These changes improve crawlability and give each article a clear local search intent. They cannot guarantee Google rankings, ChatGPT citations, traffic, or indexing.

## Findings and actions

| Priority | Finding | Action / status |
|---|---|---|
| High | The public sitemap inspected on 7 Dec 2026 contained only `https://kof.stalite.in/`. | **Addressed in this branch:** sitemap now lists the homepage, blog archive and five article URLs. Recheck the deployed sitemap after merge. |
| High | Both `kof.stalite.in` and `king-of-fruits.vercel.app` returned the homepage during review. The HTML declares `https://kof.stalite.in/` canonical. | **Needs owner confirmation:** keep `kof.stalite.in` as the preferred hostname if correct, and configure a permanent redirect from the Vercel alias. The repository has no redirect configuration. Keep all canonicals, sitemap URLs and social URLs on the chosen host. |
| High | Service-area, seasonal, ripening and price claims affect local relevance and buyer trust. The live copy includes same-day delivery, March–June season, hay ripening and listed box prices. | **Needs business verification:** confirm the live delivery routes (especially each target PIN code), cutoff, season dates, ripening claims and current prices. Blog copy asks customers to confirm stock, route and timing instead of promising an unverified neighbourhood-specific slot. |
| Medium | The existing home page includes LocalBusiness and WebSite JSON-LD and a clear Jogeshwari West NAP. | Keep the address, phone, email, map and service area consistent with the real business and its Google Business Profile. Add opening hours only if verified. |
| Medium | The requested cinematic splash now runs on each full page load, including blog routes. The prerendered HTML remains present underneath, but the overlay delays access to the content. The single-file production output increased from 340.69 KB (97.42 KB gzip) before the splash to 525.54 KB (160.49 KB gzip) with it. | Measure mobile Core Web Vitals and real-user impact after deployment. If speed or engagement suffers, consider limiting the splash to the home page or first visit, or shortening/skipping it. |
| Medium | The home page uses a remotely hosted Pexels image and Google Fonts. No field performance data was available in this audit. | Measure mobile Core Web Vitals after deployment. Consider serving appropriately sized, compressed images locally and reducing third-party font/image dependencies if LCP or layout shift is poor. |
| Medium | No search-position, click-through, indexing or conversion data was available from Google Search Console or analytics. | Verify the chosen domain in Search Console, submit `/sitemap.xml`, inspect the seven URLs after deployment, and monitor impressions, clicks, queries and index coverage. Do not judge success from rankings alone. |
| Medium | The business operates seasonally, so stock, timing and price information can become stale. | Review the homepage and all five articles at the start of each mango season; update operational facts and remove or amend anything that is no longer true. |

## Local keyword and content map

These are intent-led topic targets based on the requested locations and the site's actual Alphonso/Hapus offer. They are **not** claims of measured search volume; no authoritative volume data was available in this audit.

| Page | Primary topic | Supporting intent |
|---|---|---|
| `/blog/alphonso-mango-delivery-powai/` | Alphonso mango delivery in Powai | Hapus in Powai, box selection, PIN-code delivery confirmation |
| `/blog/buy-hapus-mangoes-lokhandwala/` | Buy Hapus in Lokhandwala | Lokhandwala / Andheri West, seasonal stock and delivery |
| `/blog/alphonso-mangoes-goregaon/` | Alphonso mangoes in Goregaon | East/West PIN-code confirmation, ordering checklist |
| `/blog/hapus-mangoes-malad/` | Hapus delivery in Malad | Seasonal availability, ripeness and delivery timing |
| `/blog/alphonso-mango-delivery-bandra/` | Alphonso delivery in Bandra | Home and gift boxes, delivery confirmation |

The pages are written as useful, distinct local buying guides rather than pages claiming a different storefront in each neighbourhood. Keep them genuinely useful and update them when service details change; avoid adding near-duplicate locality pages just to target more place names.

## Crawl and structured-data notes

- The live `robots.txt` reviewed here allows `OAI-SearchBot`, allows general crawlers, disallows `GPTBot`, and declares the sitemap. OAI-SearchBot is the relevant OpenAI search crawler; GPTBot is a separate crawler. Ensure hosting/CDN rules do not block OAI-SearchBot. See [OpenAI's publishers guidance](https://help.openai.com/en/articles/12627856-publishers-and-developers-faq).
- The new article pages are generated as static HTML at build time, with page-specific canonical, title, description, Open Graph and Twitter metadata. The React content is present in the HTML response rather than relying on client-side rendering alone.
- BlogPosting, BreadcrumbList and archive ItemList/CollectionPage JSON-LD describe visible content. Structured data helps machines interpret pages; it does not guarantee a rich result or ranking.
- Google recommends useful people-first content, descriptive titles and accurate structured data. See the [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) and [LocalBusiness structured-data guide](https://developers.google.com/search/docs/appearance/structured-data/local-business).

## Validation performed

- Reviewed both public hostnames and the live homepage content.
- Checked the live `robots.txt` and `sitemap.xml` before changes; only the homepage was in the sitemap.
- Built and prerendered the homepage, blog archive and five article routes.
- Verified each generated route has a unique title, canonical URL and H1; parsed each JSON-LD block as valid JSON.
- Ran TypeScript checks and `git diff --check`.

**Not tested:** Google Search Console coverage or rankings, ChatGPT citation visibility, Google Business Profile status, Lighthouse/PageSpeed scores, and real-user Core Web Vitals. These require access to the relevant services or post-deployment measurements.
