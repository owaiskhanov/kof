import { CANONICAL_ORIGIN, BLOG_INDEX_SEO, blogPosts, getBlogPost } from "@/content/blog";
import { whatsappLink } from "@/content";

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

function formatBlogDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(`${date}T12:00:00+05:30`));
}

function Breadcrumbs({ current }: { current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8 text-sm text-ink-500">
      <ol className="flex flex-wrap items-center gap-2">
        <li><a className="transition-colors hover:text-mango-700" href="/">Home</a></li>
        <li aria-hidden="true">/</li>
        <li><a className="transition-colors hover:text-mango-700" href="/blog/">Blog</a></li>
        {current !== "Blog" && (
          <>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink-700">{current}</li>
          </>
        )}
      </ol>
    </nav>
  );
}

export function BlogIndexPage() {
  const url = `${CANONICAL_ORIGIN}${BLOG_INDEX_SEO.path}`;
  const listData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#blog`,
    name: BLOG_INDEX_SEO.title,
    description: BLOG_INDEX_SEO.description,
    url,
    inLanguage: "en-IN",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: blogPosts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${CANONICAL_ORIGIN}/blog/${post.slug}/`,
        name: post.title,
      })),
    },
  };

  return (
    <>
      <JsonLd data={listData} />
      <section id="top" className="relative overflow-hidden pt-32 pb-16 sm:pt-40 md:pb-24">
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 -right-36 size-[34rem] rounded-full bg-mango-200/35 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-6">
          <Breadcrumbs current="Blog" />
          <p className="text-xs font-medium tracking-[0.2em] text-mango-700 uppercase">From the Konkan to Mumbai</p>
          <h1 className="font-display mt-4 max-w-4xl text-5xl leading-[1.05] font-light text-ink-900 sm:text-6xl">
            The Alphonso <em className="font-normal text-mango-600 italic">mango journal.</em>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-500">
            Seasonal Hapus notes and local ordering guides from King of Fruits. Find practical information for ordering Ratnagiri and Devgad Alphonso mangoes in Powai, Lokhandwala, Goregaon, Malad and Bandra.
          </p>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {blogPosts.map((post, index) => (
              <article key={post.slug} className="flex flex-col rounded-3xl border border-cream-300/80 bg-cream-50/75 p-7 shadow-[0_10px_35px_rgba(75,54,27,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(75,54,27,0.09)]">
                <p className="text-xs font-medium tracking-[0.16em] text-mango-700 uppercase">Mumbai neighbourhood guide · 0{index + 1}</p>
                <h2 className="font-display mt-4 text-2xl leading-snug text-ink-900">
                  <a href={`/blog/${post.slug}/`} className="transition-colors hover:text-mango-700">{post.title}</a>
                </h2>
                <p className="mt-4 flex-1 leading-relaxed text-ink-500">{post.summary}</p>
                <a href={`/blog/${post.slug}/`} className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-mango-700 hover:text-mango-800">
                  Read the guide <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>

          <aside className="mt-12 rounded-3xl bg-ink-900 p-7 text-cream-50 sm:p-10">
            <p className="font-display text-2xl">Checking today's Alphonso availability?</p>
            <p className="mt-2 max-w-2xl leading-relaxed text-cream-200/80">Mangoes are seasonal and delivery routes can vary by date. Message us with your PIN code to confirm stock, box sizes and timing.</p>
            <a href={whatsappLink("Hi King of Fruits! Please confirm today's Alphonso mango availability, box options and delivery to my PIN code.")} className="mt-6 inline-flex rounded-full bg-mango-400 px-5 py-3 text-sm font-medium text-ink-900 transition-colors hover:bg-mango-300">
              Ask on WhatsApp
            </a>
          </aside>
        </div>
      </section>
    </>
  );
}

export function BlogPostPage({ slug }: { slug: string }) {
  const post = getBlogPost(slug);
  if (!post) return <BlogNotFound />;

  const url = `${CANONICAL_ORIGIN}/blog/${post.slug}/`;
  const articleData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: post.title,
    description: post.description,
    datePublished: post.datePublished,
    dateModified: post.dateModified,
    keywords: post.keywords.join(", "),
    image: `${CANONICAL_ORIGIN}/social-share.jpg`,
    author: { "@type": "Organization", name: "King of Fruits", url: CANONICAL_ORIGIN },
    publisher: {
      "@type": "Organization",
      name: "King of Fruits",
      logo: { "@type": "ImageObject", url: `${CANONICAL_ORIGIN}/king-of-fruits-logo.webp` },
    },
    inLanguage: "en-IN",
  };
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: CANONICAL_ORIGIN },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${CANONICAL_ORIGIN}/blog/` },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };

  return (
    <>
      <JsonLd data={articleData} />
      <JsonLd data={breadcrumbData} />
      <article id="top" className="relative overflow-hidden pt-32 pb-20 sm:pt-40">
        <div className="mx-auto max-w-4xl px-6">
          <Breadcrumbs current={post.title} />
          <p className="text-xs font-medium tracking-[0.2em] text-mango-700 uppercase">Mumbai neighbourhood guide</p>
          <h1 className="font-display mt-4 text-4xl leading-[1.08] font-light text-ink-900 sm:text-6xl">{post.title}</h1>
          <p className="mt-6 max-w-3xl text-xl leading-relaxed text-ink-500">{post.intro}</p>
          <p className="mt-4 text-sm text-ink-500">
            By <span className="font-medium text-ink-700">King of Fruits</span>
            <span aria-hidden="true"> · </span>
            Published <time dateTime={post.datePublished}>{formatBlogDate(post.datePublished)}</time>
            {post.dateModified !== post.datePublished && (
              <>
                <span aria-hidden="true"> · </span>
                Updated <time dateTime={post.dateModified}>{formatBlogDate(post.dateModified)}</time>
              </>
            )}
          </p>

          <div className="mt-12 space-y-10">
            {post.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-3xl text-ink-900">{section.heading}</h2>
                <div className="mt-4 space-y-4 text-[17px] leading-[1.85] text-ink-700">
                  {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                </div>
                {section.bullets && (
                  <ul className="mt-5 space-y-2 pl-5 text-[17px] leading-relaxed text-ink-700 marker:text-mango-600">
                    {section.bullets.map((bullet) => <li key={bullet} className="list-disc">{bullet}</li>)}
                  </ul>
                )}
                {section.links && (
                  <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-mango-700">
                    {section.links.map((link) => (
                      <li key={link.href}>
                        <a className="underline decoration-mango-300 underline-offset-4 hover:text-mango-800" href={link.href}>{link.label}</a>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <aside className="mt-14 rounded-3xl bg-mango-100 p-7 sm:p-9">
            <h2 className="font-display text-2xl text-ink-900">Confirm today's delivery to your area</h2>
            <p className="mt-3 leading-relaxed text-ink-700">Send your PIN code and preferred box size. We'll confirm current stock, pricing and delivery timing during the season.</p>
            <a href={whatsappLink(`Hi King of Fruits! Please confirm Alphonso mango delivery, current box options and today's availability for ${post.title.split(":")[0]}.`)} className="mt-6 inline-flex rounded-full bg-ink-900 px-5 py-3 text-sm font-medium text-cream-50 transition-colors hover:bg-ink-700">
              Check availability on WhatsApp
            </a>
          </aside>

          <div className="mt-12 border-t border-cream-300 pt-8">
            <a href="/blog/" className="text-sm font-medium text-mango-700 hover:text-mango-800">← More local mango guides</a>
          </div>
        </div>
      </article>
    </>
  );
}

function BlogNotFound() {
  return (
    <section id="top" className="mx-auto min-h-[60vh] max-w-4xl px-6 pt-40 pb-20">
      <p className="text-xs font-medium tracking-[0.2em] text-mango-700 uppercase">Page not found</p>
      <h1 className="font-display mt-4 text-5xl font-light">This mango note isn't here.</h1>
      <p className="mt-5 text-lg text-ink-500">Browse all local guides or return to King of Fruits.</p>
      <div className="mt-8 flex gap-5">
        <a className="font-medium text-mango-700" href="/blog/">Visit the blog</a>
        <a className="font-medium text-mango-700" href="/">Go to home</a>
      </div>
    </section>
  );
}
