import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { guides } from "./local-guides.mjs";

const root = resolve(import.meta.dirname, "..");
const publicDir = join(root, "public");
const business = JSON.parse(readFileSync(join(root, "src/data/business.json"), "utf8"));
const site = business.siteUrl;
const image = `${site}/social-share.jpg`;
const productPhoto = `${site}/images/alphonso-mango-editorial.jpg`;
const published = "2026-12-07"; // Original live articles published on this date.
const updated = "2026-12-08"; // These versions were revised on this date.

const fontHref = "https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;1,6..72,300;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap";

const html = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const whatsApp = (message) => `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(message)}`;
const json = (data) => JSON.stringify(data).replaceAll("<", "\\u003c");

function crumbsSchema(items, url) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: `${site}${item.path}` })),
  };
}

function breadcrumbs(items) {
  return `<nav class="crumbs" aria-label="Breadcrumb">${items.map((item, i) => i === items.length - 1 ? `<span aria-current="page">${html(item.name)}</span>` : `<a href="${item.path}">${html(item.name)}</a><span aria-hidden="true">/</span>`).join("")}</nav>`;
}

function head({ path, title, description, type = "website", schema = [] }) {
  const url = `${site}${path}`;
  const graph = [
    { "@type": "WebPage", "@id": `${url}#webpage`, url, name: title, description, inLanguage: "en-IN", isPartOf: { "@id": `${site}/#website` }, about: { "@id": `${site}/#business` } },
    ...schema,
  ];
  return `<!doctype html><html lang="en-IN"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${html(title)}</title><meta name="description" content="${html(description)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url}"><link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="stylesheet" href="/seo.css"><meta name="theme-color" content="#FAF7F2">
<style>html,body{background:#faf7f2;margin:0}</style>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fontHref}" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="${fontHref}"></noscript>
<meta property="og:locale" content="en_IN"><meta property="og:site_name" content="${business.name}">
<meta property="og:type" content="${type}"><meta property="og:url" content="${url}">
<meta property="og:title" content="${html(title)}"><meta property="og:description" content="${html(description)}">
<meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${html(title)}"><meta name="twitter:description" content="${html(description)}"><meta name="twitter:image" content="${image}">
<script type="application/ld+json">${json({ "@context": "https://schema.org", "@graph": graph })}</script>
</head><body>`;
}

function header() {
  return `<header class="site-head"><div class="wrap head-inner">
<a class="brand" href="/"><img src="/images/logo-small.webp" alt="King of Fruits logo" width="46" height="46">King of Fruits</a>
<nav class="nav" aria-label="Main navigation"><a href="/">Home</a><a href="/delivery-areas/">Mumbai delivery</a><a href="/replacement-policy/">Replacement policy</a><a href="/jogeshwari-west/">Jogeshwari West</a><a href="/blog/">Local guides</a><a class="nav-cta" href="tel:${business.telephone}">Call ${business.phoneDisplay}</a></nav>
</div></header>`;
}

function footer(waText = "Hi King of Fruits, I would like to enquire about Alphonso mangoes and Mumbai delivery.") {
  return `<footer class="site-foot"><div class="wrap foot-grid">
<div><strong>King of Fruits</strong><p>Seasonal Ratnagiri and Devgad Alphonso (Hapus) mangoes. Based in Jogeshwari West, Mumbai.</p><a href="/delivery-areas/">Delivery areas</a> · <a href="/replacement-policy/">Replacement policy</a> · <a href="/blog/">Ordering guides</a></div>
<address><strong>Our only Mumbai location</strong><br>${html(business.fullAddress)}<br><a href="tel:${business.telephone}">${business.phoneDisplay}</a> · <a href="${business.mapsUrl}" rel="noopener noreferrer" target="_blank">Directions</a><br>Call or message before visiting.</address>
</div><div class="wrap foot-fssai"><span class="foot-fssai-label">FSSAI Licence No.</span> <a href="https://foscos.fssai.gov.in/consumereducation/search" rel="noopener noreferrer" target="_blank">${html(business.fssaiLicence)}</a> <span class="foot-fssai-note">· Verify on FSSAI FoSCoS</span></div><div class="wrap foot-bottom">King of Fruits · Jogeshwari West, Mumbai 400102</div></footer>
<div class="mobile-bar" aria-label="Quick contact actions"><a class="mb-call" href="tel:${business.telephone}">Call ${business.phoneDisplay}</a><a class="mb-wa" href="${whatsApp(waText)}" rel="noopener noreferrer" target="_blank">WhatsApp</a></div>`;
}

function hero({
  kicker,
  title,
  intro,
  alt,
  message,
  ctaLabel = "Enquire on WhatsApp",
  imgSrc = "/images/alphonso-mango-editorial.jpg",
  caption = "Editorial mango photograph; not a photograph of our location.",
}) {
  return `<div class="hero"><div class="hero-copy"><p class="eyebrow">${html(kicker)}</p><h1>${html(title)}</h1><p class="lead">${html(intro)}</p><div class="actions"><a class="button" href="${whatsApp(message)}" rel="noopener noreferrer" target="_blank">${html(ctaLabel)}</a><a class="button button-outline" href="tel:${business.telephone}">Call ${business.phoneDisplay}</a></div></div><figure><img src="${imgSrc}" width="1200" height="800" alt="${html(alt)}"><figcaption>${html(caption)}</figcaption></figure></div>`;
}

function section(title, paragraphs, bullets = []) {
  return `<section class="copy"><h2>${html(title)}</h2>${paragraphs.map((p) => `<p>${html(p)}</p>`).join("")}${bullets.length ? `<ul>${bullets.map((b) => `<li>${html(b)}</li>`).join("")}</ul>` : ""}</section>`;
}

function related(omit = "") {
  return `<div class="related"><h2>More Mumbai Hapus guides</h2><ul>${guides.filter((g) => g.path !== omit).map((g) => `<li><a href="${g.path}">${html(g.title)}</a></li>`).join("")}</ul></div>`;
}

const paths = ["/"];
function writePage(path, contents) {
  const target = join(publicDir, path, "index.html");
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, contents, "utf8");
  paths.push(path);
}

const deliveryPath = "/delivery-areas/";
const deliveryTitle = "Alphonso Mango Delivery in Mumbai | Areas & How to Order";
const deliveryDescription = "Enquire about seasonal Hapus mango delivery from King of Fruits, Jogeshwari West, to Andheri, Juhu, Bandra, Powai, Goregaon and more Mumbai areas.";
const deliveryTrail = [{ name: "Home", path: "/" }, { name: "Mumbai delivery areas", path: deliveryPath }];
writePage(deliveryPath, head({ path: deliveryPath, title: deliveryTitle, description: deliveryDescription, schema: [crumbsSchema(deliveryTrail, `${site}${deliveryPath}`)] }) + header() + `<main class="wrap">${breadcrumbs(deliveryTrail)}${hero({
  kicker: "Seasonal Hapus delivery · Based in Jogeshwari West",
  title: "Alphonso mango delivery across Mumbai",
  intro: "King of Fruits takes delivery enquiries for seasonal Ratnagiri and Devgad Alphonso (Hapus) mangoes from one location in Shastri Nagar, Jogeshwari West. Same-day service is available when fruit and your exact route allow it; no neighborhood has an automatic guaranteed slot.",
  alt: "Sliced ripe mango on a wooden board with green leaves",
  message: "Hi King of Fruits, I would like to check Alphonso mango delivery to my Mumbai area. My six-digit PIN and full address are:",
})}<div class="contact-strip"><strong>Ordering starts with your PIN:</strong><span>Tell us your building, wing or gate and preferred date.</span><a href="/jogeshwari-west/">Our Jogeshwari West address</a></div><div class="sections">
${section("Western Mumbai: near our Jogeshwari base", ["We take enquiries from Jogeshwari West, Oshiwara, Andheri West and East, Lokhandwala, Versova, Juhu, Vile Parle, Santacruz, Khar and Bandra. For apartment deliveries, send the complex, wing and gate in addition to the six-digit PIN.", "Being near our location does not guarantee a specific number of minutes. Ask us to check the day's harvest and a realistic hand-off time."], ["Choose a Half Dozen (6), The Dozen (12) or Gift Box (24); ask for the current rate.", "If the fruit is a gift, confirm the recipient can receive it that day."])}
${section("North-west suburbs: Goregaon to Borivali", ["Goregaon, Malad, Kandivali and Borivali enquiries should include East or West, the full PIN, street and building. The locality name alone does not tell us which entrance or route to use.", "Tell us when the fruit will be eaten so we can check the ripeness of the available batch. Same-day service is subject to stock and the actual route."])}
${section("Central, eastern and South Mumbai", ["For Powai, BKC, Ghatkopar, Chembur, Kurla, Sion, Matunga and Dadar, include your tower, office reception or society hand-off point. For Lower Parel, Worli, Prabhadevi, Mahalaxmi, Malabar Hill, Fort and Colaba, share a complete address and preferred delivery day.", "We can check Thane or Navi Mumbai requests separately, but please do not assume these have the same-day Mumbai schedule. The team will confirm whether delivery is available."])}
${section("How to enquire about same-day delivery", ["First, message your six-digit PIN, full address and intended date. Second, ask which Ratnagiri or Devgad Alphonso box is in stock, how ripe it is and what it costs today. Finally, wait for the team to confirm delivery timing and any charge before treating your order as placed.", "We do not operate shops in the neighborhoods above; the only address on this website is in Jogeshwari West."])}
${related()}</div></main>${footer()}</body></html>`);

const locationPath = "/jogeshwari-west/";
const locationTitle = "King of Fruits Jogeshwari West | Alphonso Mangoes & Directions";
const locationDescription = "Find King of Fruits at Gala No. 20, Arb Heights, Hill Park Road, Shastri Nagar, Jogeshwari West, Mumbai 400102. Call 086551 15473 before visiting.";
const locationTrail = [{ name: "Home", path: "/" }, { name: "Jogeshwari West location", path: locationPath }];
const businessSchema = {
  "@type": "Store", "@id": `${site}/#business`, name: business.name, url: `${site}/`, telephone: business.telephone,
  logo: `${site}/king-of-fruits-logo-4k.png`, hasMap: business.mapsUrl,
  address: { "@type": "PostalAddress", streetAddress: business.streetAddress, addressLocality: "Jogeshwari West, Mumbai", addressRegion: business.addressRegion, postalCode: business.postalCode, addressCountry: business.addressCountry },
  areaServed: [{ "@type": "City", name: "Mumbai" }],
};
writePage(locationPath, head({ path: locationPath, title: locationTitle, description: locationDescription, schema: [crumbsSchema(locationTrail, `${site}${locationPath}`), businessSchema] }) + header() + `<main class="wrap">${breadcrumbs(locationTrail)}${hero({
  kicker: "One Mumbai location · Shastri Nagar · PIN 400102",
  title: "Find King of Fruits in Jogeshwari West",
  intro: "Our only business location is Gala No. 20, Arb Heights, Hill Park Road, off Swami Vivekanand Road, Shastri Nagar, Jogeshwari West, Mumbai 400102. Call or message first to confirm seasonal Alphonso stock, collection options and visiting hours.",
  alt: "Editorial photograph of sliced mangoes with leaves",
  message: "Hi King of Fruits, I would like to ask about Alphonso mangoes at your Jogeshwari West location. When is a good time to visit?",
})}<div class="contact-strip"><strong>Phone: <a href="tel:${business.telephone}">${business.phoneDisplay}</a></strong><a href="${business.mapsUrl}" target="_blank" rel="noopener noreferrer">Open the business location in Google Maps</a></div><div class="sections">
${section("Full address and directions", [business.fullAddress, "The location is in Shastri Nagar, off Swami Vivekanand Road. Use the map link above for directions to the listing. Please call before you set out; public visiting hours and stock should be confirmed with the team rather than assumed from a saved web page."])}
${section("What can I ask before visiting?", ["Ask which Ratnagiri or Devgad Alphonso boxes are currently available, their ripeness and price. If you want to collect an order, ask whether collection is possible on your preferred day and when the box would be ready.", "Our seasonal enquiry options include a Half Dozen with 6 mangoes, The Dozen with 12 and a 24-mango Gift Box. Availability changes during the harvest season."])}
${section("Delivery from Jogeshwari West", ["You do not need to visit to enquire. Message us with the delivery PIN, full building address and preferred date; we will check if the current harvest can be delivered to your area. Same-day Mumbai service is subject to stock and route confirmation."])}
<div class="related"><h2>Continue exploring</h2><ul><li><a href="/delivery-areas/">Mumbai Alphonso delivery areas</a></li><li><a href="/blog/">Local Hapus ordering guides</a></li><li><a href="/#harvest">Seasonal mango box sizes</a></li></ul></div></div></main>${footer()}</body></html>`);

const policyPath = "/replacement-policy/";
const policyTitle = "Foul Mango Replacement Policy | King of Fruits Mumbai";
const policyDescription = "King of Fruits replacement policy for Mumbai Alphonso orders: send clear photos of any foul mangoes on WhatsApp and receive those exact extra mangoes added on your next order.";
const policyTrail = [{ name: "Home", path: "/" }, { name: "Replacement policy", path: policyPath }];
const policyFaqs = [
  {
    q: "How does the King of Fruits foul mango replacement policy work?",
    a: "If any mangoes in your box turn out foul, send us clear photos of the affected mangoes on WhatsApp. Once reviewed, we add the exact same number of replacement mangoes as extra additions on your next (second) order.",
  },
  {
    q: "Can you share an example of how replacement mangoes are added?",
    a: "Yes. For example, if you purchase 1 dozen (12 Alphonso mangoes) and 3 turn out foul, send us photos of those 3 mangoes on WhatsApp. On your next order, we add +3 replacement mangoes on top of your new box.",
  },
  {
    q: "What photo proof is required for a replacement?",
    a: "Send clear, well-lit photos on WhatsApp showing the foul mangoes clearly. If the spoilage is inside the fruit, please slice the mango open so the affected pulp is clearly visible, and include the name or mobile number used on your order.",
  },
  {
    q: "Are replacements sent as a separate delivery or added to the next order?",
    a: "Replacements are provided as additions on your next order rather than as a standalone replacement delivery. Simply remind our team of your approved replacement count when messaging us for your next order.",
  },
];
const policyFaqSchema = {
  "@type": "FAQPage",
  "@id": `${site}${policyPath}#faq`,
  mainEntity: policyFaqs.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};
const policyWaText = "Hi King of Fruits, I am sharing photos of foul mangoes from my recent order so replacement mangoes can be added to my next order.";

writePage(
  policyPath,
  head({
    path: policyPath,
    title: policyTitle,
    description: policyDescription,
    schema: [crumbsSchema(policyTrail, `${site}${policyPath}`), policyFaqSchema],
  }) +
    header() +
    `<main class="wrap">${breadcrumbs(policyTrail)}${hero({
      kicker: "Freshness & quality promise · Jogeshwari West, Mumbai",
      title: "Foul mango replacement policy",
      intro: "Naturally hay-ripened Ratnagiri and Devgad Alphonso is a living seasonal fruit, so occasionally a mango can spoil inside even when it looks fine from outside. If any mangoes in your box turn out foul, send us clear photos on WhatsApp and we will add those exact mangoes as free replacements on your next order.",
      alt: "Hands carefully inspecting a ripe golden Alphonso mango over a straw-lined wooden crate",
      message: policyWaText,
      ctaLabel: "Share photos on WhatsApp",
      imgSrc: "/images/replacement-policy-hero.jpg",
      caption: "Editorial illustration of inspecting hay-ripened Alphonso mangoes.",
    })}<div class="contact-strip"><strong>How it works in short:</strong><span>Send clear photos of foul mangoes on WhatsApp → we add the exact replacement count to your next order.</span><a href="tel:${business.telephone}">Call ${business.phoneDisplay}</a></div><div class="sections">
<section class="copy">
  <h2>A clear example</h2>
  <p>Our replacement policy is straightforward and transparent, with no complicated forms:</p>
  <div class="example-box">
    <p class="example-kicker">Worked example · 1 Dozen order</p>
    <div class="example-math">
      <div class="example-pill"><span>1. Your order</span><strong>1 Dozen (12 mangoes)</strong></div>
      <div class="example-pill"><span>2. Reported with photos</span><strong>3 foul mangoes</strong></div>
      <div class="example-pill highlight"><span>3. Added on next order</span><strong>+3 replacement mangoes</strong></div>
    </div>
    <p style="margin:0;color:#2e3d2d;font-size:14px">If you buy <strong>1 dozen (12 mangoes)</strong> and <strong>3 mangoes</strong> turn out foul, share photos of those 3 mangoes on WhatsApp. When you place your next order, we add <strong>+3 extra mangoes</strong> as your replacement (for example, a second 1-dozen box arrives with 12 + 3 = 15 mangoes).</p>
  </div>
</section>
<section class="copy">
  <h2>How to claim your replacement in 3 steps</h2>
  <div class="step-grid">
    <div class="step-card"><span class="step-num">Step 01</span><h3>Check &amp; set aside</h3><p>When unpacking or slicing your Alphonso mangoes, set aside any fruit that has turned foul or spoiled inside.</p></div>
    <div class="step-card"><span class="step-num">Step 02</span><h3>Send clear photos</h3><p>Take clear, well-lit photos of all affected mangoes (sliced open if the spoilage is inside) and send them on WhatsApp to ${business.phoneDisplay}.</p></div>
    <div class="step-card"><span class="step-num">Step 03</span><h3>Receive +extras next order</h3><p>Our team confirms the count and records it under your name/number. On your next order, we pack those exact replacement mangoes as additions.</p></div>
  </div>
  <figure class="inline-figure">
    <img src="/images/replacement-photo-check.jpg" width="1200" height="800" loading="lazy" alt="Extra golden Alphonso mangoes being carefully placed into a straw-lined wooden crate">
    <figcaption>Approved replacement mangoes are packed right into your next Alphonso order.</figcaption>
  </figure>
</section>
${section(
  "What to include in your WhatsApp message",
  ["To help our Jogeshwari West team verify and log your replacement quickly, please share these details together on WhatsApp:"],
  [
    "Clear photos of every foul mango (if spoiled on the inside, photograph the cut halves clearly in good light).",
    "The total number of foul mangoes from your box.",
    "The name and phone number used when placing your order.",
    "When placing your second/next order, simply mention your recorded replacement count so our packers include the extra fruit.",
  ]
)}
${section("Policy notes", [
  "Replacements are provided strictly as additional mangoes added to your next order, rather than as cash refunds or separate standalone replacement deliveries.",
  "Photo proof of the foul mangoes is required so our orchard and packing team can verify the issue and keep batch quality high across the season.",
  "Because Alphonso is a natural hay-ripened fruit, please store unripe mangoes at room temperature in breathable air rather than refrigerating them before they ripen.",
])}
<section class="copy">
  <h2>Replacement policy FAQs</h2>
  <div class="faq-list">${policyFaqs
    .map((item) => `<div class="faq-item"><h3>${html(item.q)}</h3><p>${html(item.a)}</p></div>`)
    .join("")}</div>
</section>
<div class="related"><h2>Continue exploring</h2><ul><li><a href="/">Home · Browse Alphonso boxes</a></li><li><a href="/delivery-areas/">Mumbai delivery areas</a></li><li><a href="/jogeshwari-west/">Jogeshwari West location</a></li><li><a href="/blog/">Local Hapus ordering guides</a></li></ul></div>
</div></main>${footer(policyWaText)}</body></html>`
);

const blogPath = "/blog/";
const blogTitle = "Mumbai Alphonso Mango Guides | King of Fruits";
const blogDescription = "Practical neighborhood guides to ordering Ratnagiri and Devgad Hapus mangoes in Powai, Lokhandwala, Goregaon, Malad and Bandra, from Jogeshwari West.";
const blogTrail = [{ name: "Home", path: "/" }, { name: "Local guides", path: blogPath }];
writePage(blogPath, head({ path: blogPath, title: blogTitle, description: blogDescription, schema: [crumbsSchema(blogTrail, `${site}${blogPath}`)] }) + header() + `<main class="wrap">${breadcrumbs(blogTrail)}${hero({
  kicker: "From Jogeshwari West · Mumbai ordering notes",
  title: "Local guides to buying Alphonso mangoes in Mumbai",
  intro: "Hapus mango season brings questions about ripeness, gift boxes and exact delivery addresses. These guides help you prepare a useful enquiry for your neighborhood; none of the areas below is a separate King of Fruits shop.",
  alt: "Sliced mangoes on a wooden board with green leaves",
  message: "Hi King of Fruits, I want to enquire about seasonal Alphonso mangoes in my Mumbai area.",
})}<div class="sections"><section class="copy"><h2>Browse by neighborhood</h2><ul>${guides.map((g) => `<li><a href="${g.path}">${html(g.title)}</a><br><span class="fineprint">${html(g.description)}</span></li>`).join("")}</ul></section>${section("Not seeing your neighborhood?", ["We also take enquiries from Juhu, Khar, Santacruz, Vile Parle, Kandivali, Borivali, BKC, Dadar, Worli and Lower Parel. Use the Mumbai delivery guide to check what to send us before requesting the day's route."])}<div class="related"><a href="/delivery-areas/">View the complete Mumbai delivery guide</a></div></div></main>${footer()}</body></html>`);

for (const guide of guides) {
  const url = `${site}${guide.path}`;
  const trail = [{ name: "Home", path: "/" }, { name: "Local guides", path: "/blog/" }, { name: guide.title, path: guide.path }];
  const article = {
    "@type": "BlogPosting", "@id": `${url}#article`, headline: guide.title, description: guide.description, image: productPhoto,
    datePublished: published, dateModified: updated, author: { "@id": `${site}/#business` }, publisher: { "@id": `${site}/#business` },
    mainEntityOfPage: { "@id": `${url}#webpage` }, inLanguage: "en-IN",
  };
  writePage(guide.path, head({ path: guide.path, title: `${guide.title} | King of Fruits`, description: guide.description, type: "article", schema: [crumbsSchema(trail, url), article] }) + header() + `<main class="wrap">${breadcrumbs(trail)}${hero({
    kicker: "Mumbai neighborhood guide · Published 7 December 2026 · Updated 8 December 2026",
    title: guide.title, intro: guide.intro,
    alt: "Sliced mangoes on a wooden board with leaves (editorial image)",
    message: "Hi King of Fruits, I read your guide and want to ask about Alphonso mango delivery to my neighborhood. My PIN code is:",
  })}<div class="contact-strip"><span>By King of Fruits · Based in Jogeshwari West</span><span>Rates and same-day availability require confirmation.</span></div><article class="sections">${guide.sections.map((s) => section(s.title, s.paragraphs, s.bullets)).join("")}<section class="copy"><h2>Ask King of Fruits</h2><p>Send your PIN, full address and preferred date to <a href="tel:${business.telephone}">${business.phoneDisplay}</a>. We will confirm today's stock, box rate and possible delivery route. <a href="/delivery-areas/">Read the full Mumbai delivery guide</a>.</p></section>${related(guide.path)}</article></main>${footer()}</body></html>`);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `  <url><loc>${site}${path}</loc></url>`).join("\n")}\n</urlset>\n`;
writeFileSync(join(publicDir, "sitemap.xml"), sitemap);
console.log(`Generated ${paths.length - 1} static pages and ${paths.length} sitemap entries.`);