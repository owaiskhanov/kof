export type BlogSection = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  links?: { label: string; href: string }[];
};

export type BlogPost = {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  summary: string;
  intro: string;
  sections: BlogSection[];
  keywords: string[];
};

export const CANONICAL_ORIGIN = "https://kof.stalite.in";

export const BLOG_INDEX_SEO = {
  title: "Alphonso Mango Blog: Mumbai Hapus Guides | King of Fruits",
  description:
    "Local guides to buying Ratnagiri and Devgad Alphonso mangoes in Mumbai. Explore seasonal Hapus delivery tips for Powai, Lokhandwala, Goregaon, Malad and Bandra.",
  path: "/blog/",
  type: "website",
};

export const blogPosts: BlogPost[] = [
  {
    slug: "alphonso-mango-delivery-powai",
    title: "Ordering Alphonso Mangoes in Powai: A Local Hapus Guide",
    metaTitle: "Alphonso Mango Delivery in Powai | King of Fruits",
    description:
      "Looking for Alphonso mangoes in Powai? Learn how to order seasonal Ratnagiri and Devgad Hapus from King of Fruits and confirm delivery to your PIN code.",
    summary:
      "A practical guide to choosing a Hapus box, confirming delivery to your Powai address and ordering during the short Mumbai mango season.",
    intro:
      "Powai homes have plenty of reasons to make room for Alphonso season, from a family mango afternoon to a box shared between neighbours. King of Fruits brings hand-picked Hapus from Ratnagiri and Devgad to Mumbai during the season. Share your Powai PIN code on WhatsApp to confirm the current delivery route, availability and today's box options before ordering.",
    sections: [
      {
        heading: "How to order Hapus in Powai",
        paragraphs: [
          "Start by checking what is available that day. Mango harvests are seasonal, so varieties, box counts and rates can change as the crop moves through the March-to-June season. A quick WhatsApp message lets the team confirm the current selection and whether delivery is available to your exact Powai address.",
          "When you message, include your PIN code, preferred box size and a convenient contact number. This is especially useful for apartment deliveries: the team can confirm the route and you can share any gate or hand-off details directly, rather than relying on assumptions about a particular building.",
        ],
        bullets: [
          "Half Dozen: 6 mangoes",
          "The Dozen: 12 mangoes",
          "Gift Box: 24 mangoes",
        ],
      },
      {
        heading: "What to expect from Ratnagiri and Devgad Alphonso",
        paragraphs: [
          "Alphonso is also called Hapus in Maharashtra. King of Fruits sources from Ratnagiri and Devgad on the Konkan coast and says its mangoes are hand-picked and naturally ripened in hay, without calcium carbide. Ask the team about the day's ripeness and how soon to enjoy your box; individual fruit can mature at different rates.",
          "If you are ordering for a household, choose a count that suits how quickly everyone will eat ripe fruit. For a first order, a smaller box is an easy way to try the season; a dozen works well when the mangoes will be shared. Check the current box details before paying, as the harvest and rates are seasonal.",
        ],
      },
      {
        heading: "Same-day delivery and seasonal timing",
        paragraphs: [
          "The business offers same-day Mumbai delivery in season for orders placed before 2 pm, subject to current availability and delivery confirmation. Message early with your Powai PIN code so the team can check the day's schedule. Outside the March-to-June season, contact King of Fruits to ask when the next harvest is expected rather than assuming mangoes are in stock.",
          "Explore the box options, read the Mumbai delivery information, or message King of Fruits to check Powai availability for your PIN code.",
        ],
        links: [
          { label: "Alphonso mango box options", href: "/#boxes" },
          { label: "Mumbai delivery information", href: "/#delivery" },
          { label: "Ask about Powai delivery on WhatsApp", href: "https://wa.me/918655115473?text=Hi%20King%20of%20Fruits%2C%20please%20confirm%20Alphonso%20mango%20delivery%20to%20my%20Powai%20PIN%20code." },
        ],
      },
    ],
    keywords: ["Alphonso mango delivery Powai", "Hapus mangoes Powai", "buy Alphonso mangoes Powai"],
  },
  {
    slug: "buy-hapus-mangoes-lokhandwala",
    title: "Buy Hapus Mangoes in Lokhandwala: An Alphonso Season Guide",
    metaTitle: "Buy Alphonso Hapus Mangoes in Lokhandwala | King of Fruits",
    description:
      "Want to buy Hapus mangoes in Lokhandwala, Andheri West? See how to check seasonal Alphonso availability, box sizes and delivery with King of Fruits.",
    summary:
      "How Lokhandwala shoppers can check the season's Hapus, choose a box and confirm their delivery details with a Mumbai mango seller.",
    intro:
      "If you are searching for fresh Alphonso mangoes in Lokhandwala, plan around the harvest rather than a year-round catalogue. King of Fruits operates from Jogeshwari West and offers Ratnagiri and Devgad Hapus during Mumbai's mango season. Send your exact Lokhandwala PIN code to confirm availability and the current delivery schedule before placing an order.",
    sections: [
      {
        heading: "Check today's availability before you choose",
        paragraphs: [
          "Alphonso availability changes with the crop and the stage of the season. Ask which boxes are ready to order, what the current rates are and whether delivery is available to your address in Lokhandwala. This simple check helps avoid relying on an old price or a delivery estimate that no longer applies.",
          "Orders placed before 2 pm are eligible for the business's same-day delivery across Mumbai during the March-to-June season, with availability confirmed by the team. Share your PIN code and a contact number, then agree on the delivery timing through WhatsApp. Avoid assuming that a particular tower, lane or building has a fixed time slot.",
        ],
      },
      {
        heading: "Choosing a box for home or sharing",
        paragraphs: [
          "King of Fruits lists a Half Dozen with 6 mangoes, The Dozen with 12, and a 24-mango Gift Box. A smaller count can suit a first taste or a smaller household; a dozen is a practical choice when several people will share the fruit. Confirm the exact count, rate and packing for the current harvest when you order.",
          "The seller describes its Alphonso as hand-picked from Ratnagiri and Devgad and naturally ripened in hay without calcium carbide. Ask how ripe the current batch is and how to store it at home. Follow the seller's guidance for that batch instead of treating every mango as ready to eat on arrival.",
        ],
      },
      {
        heading: "Ordering from Lokhandwala with confidence",
        paragraphs: [
          "The warehouse is in Jogeshwari West, but you do not need to assume that visiting is the best way to order. The business asks customers to call or message before visiting to confirm stock. For home delivery, provide the PIN code and delivery address in your order conversation and wait for confirmation.",
          "Review the available boxes and seasonal delivery details, then contact the team to confirm Lokhandwala availability for your order date.",
        ],
        links: [
          { label: "Mango box options", href: "/#boxes" },
          { label: "Seasonal delivery across Mumbai", href: "/#delivery" },
          { label: "Ask about Lokhandwala delivery on WhatsApp", href: "https://wa.me/918655115473?text=Hi%20King%20of%20Fruits%2C%20please%20confirm%20Hapus%20delivery%20to%20Lokhandwala%2C%20Andheri%20West." },
        ],
      },
    ],
    keywords: ["Alphonso mangoes Lokhandwala", "Hapus delivery Lokhandwala", "buy Hapus Andheri West"],
  },
  {
    slug: "alphonso-mangoes-goregaon",
    title: "Alphonso Mangoes in Goregaon: How to Order Hapus in Season",
    metaTitle: "Alphonso Mangoes in Goregaon | Seasonal Hapus Delivery",
    description:
      "Order seasonal Alphonso mangoes in Goregaon from King of Fruits. Check Ratnagiri and Devgad Hapus availability, box sizes and delivery timing before you buy.",
    summary:
      "A clear checklist for Goregaon households ordering seasonal Alphonso: verify stock, choose a count and confirm the route to your PIN code.",
    intro:
      "Goregaon shoppers looking for Alphonso mango delivery can order directly from King of Fruits during the Mumbai season. The business is based in Jogeshwari West and sources Hapus from Ratnagiri and Devgad. Since routes and stock can change from day to day, share your exact PIN code to confirm delivery to your Goregaon address before choosing a box.",
    sections: [
      {
        heading: "A simple checklist for a Goregaon mango order",
        paragraphs: [
          "Before ordering, confirm three details with the seller: which Alphonso boxes are available, the current price, and whether your PIN code is on the delivery route that day. If you live in Goregaon East or West, make that clear in the message along with your PIN; the locality name alone may not give the team enough detail to confirm the route.",
          "King of Fruits lists 6-, 12- and 24-mango boxes. Pick a count based on how many people will share the fruit and how quickly it will be eaten. If you are sending mangoes to another household, confirm the recipient's address and contact details before finalising the order.",
        ],
        bullets: [
          "Ask for today's stock and rate.",
          "Share the PIN code and full delivery address.",
          "Confirm the delivery date and hand-off details.",
        ],
      },
      {
        heading: "Understanding the Alphonso season",
        paragraphs: [
          "The business describes its season as March to June. Harvest availability varies, so do not assume every box is in stock throughout those months or that mangoes can be ordered year-round. Message the team to check what is ready on your chosen date.",
          "King of Fruits says its Hapus are hand-picked from Ratnagiri and Devgad and naturally ripened in hay, without calcium carbide. If you want to serve the fruit on a particular day, ask about the batch's ripeness and allow the seller to advise when it should be enjoyed.",
        ],
      },
      {
        heading: "Delivery timing to Goregaon",
        paragraphs: [
          "During the season, the business offers same-day delivery across Mumbai for orders placed before 2 pm, subject to availability and confirmation. Contact the team early in the day with your Goregaon PIN code. They can confirm whether the route is operating and share the current timing for your order.",
          "Read the full delivery process and common ordering answers, then contact King of Fruits to check delivery to your Goregaon PIN code.",
        ],
        links: [
          { label: "Mumbai delivery guide", href: "/#delivery" },
          { label: "Alphonso ordering FAQs", href: "/#faq" },
          { label: "Ask about Goregaon delivery on WhatsApp", href: "https://wa.me/918655115473?text=Hi%20King%20of%20Fruits%2C%20please%20confirm%20Alphonso%20mango%20delivery%20to%20Goregaon%20and%20my%20PIN%20code." },
        ],
      },
    ],
    keywords: ["Alphonso mango delivery Goregaon", "Hapus mangoes Goregaon", "buy mangoes Goregaon Mumbai"],
  },
  {
    slug: "hapus-mangoes-malad",
    title: "Hapus Mangoes in Malad: Buying Alphonso in Mumbai Season",
    metaTitle: "Hapus Mango Delivery in Malad | King of Fruits Mumbai",
    description:
      "Looking for Hapus mangoes in Malad? Check seasonal Alphonso stock, natural ripening details, box sizes and delivery to your PIN code with King of Fruits.",
    summary:
      "What to ask before ordering Alphonso in Malad, from today's harvest and ripeness to the exact delivery route and box count.",
    intro:
      "For Malad residents planning an Alphonso order, the best first step is a stock and route check. King of Fruits sells seasonal Hapus from Ratnagiri and Devgad, with its warehouse in Jogeshwari West. Message your Malad PIN code to confirm current availability and delivery timing; the team can advise what is in stock for your date.",
    sections: [
      {
        heading: "What to ask when buying Alphonso in Malad",
        paragraphs: [
          "Ask which box sizes are available, the current price and whether the delivery route covers your exact PIN code. If your delivery has a preferred day or a recipient who may be away, share that before confirming. Same-day service is offered in season for orders placed before 2 pm, but the team should confirm availability and timing for the address.",
          "A Half Dozen contains 6 mangoes, The Dozen contains 12, and the Gift Box contains 24 according to the current site listings. Harvest quantities and rates can change, so confirm the details directly rather than relying on a saved screenshot or an older post.",
        ],
      },
      {
        heading: "How the mangoes are sourced and ripened",
        paragraphs: [
          "King of Fruits identifies Ratnagiri and Devgad as its Alphonso origins and says the fruit is hand-picked and naturally ripened in hay without calcium carbide. Those details help you understand the seller's process, but each fruit can still vary in size and readiness as a natural crop.",
          "If you are buying for a meal, celebration or gift in Malad, tell the team when you plan to serve the mangoes. Ask about the current batch and follow its storage and ripeness advice. Do not assume every mango in a box will soften on exactly the same day.",
        ],
      },
      {
        heading: "When to order for delivery in Malad",
        paragraphs: [
          "The stated mango season runs from March to June. During this period, placing an order before the 2 pm cutoff may qualify for same-day Mumbai delivery, subject to the day's stock and route. Confirm the service window with King of Fruits before making plans around a specific delivery time.",
          "Review the available boxes and common Hapus questions, then contact the team to check Malad delivery. Confirm the exact address, stock and current rate before ordering.",
        ],
        links: [
          { label: "Available mango boxes", href: "/#boxes" },
          { label: "Common Hapus questions", href: "/#faq" },
          { label: "Check Malad delivery on WhatsApp", href: "https://wa.me/918655115473?text=Hi%20King%20of%20Fruits%2C%20please%20confirm%20Alphonso%20mango%20stock%20and%20delivery%20to%20Malad%20for%20my%20PIN%20code." },
        ],
      },
    ],
    keywords: ["Hapus mango delivery Malad", "Alphonso mangoes Malad", "buy Hapus mangoes Malad Mumbai"],
  },
  {
    slug: "alphonso-mango-delivery-bandra",
    title: "Alphonso Mango Delivery in Bandra: A Hapus Buying Guide",
    metaTitle: "Alphonso Mango Delivery in Bandra | King of Fruits",
    description:
      "Order Ratnagiri and Devgad Alphonso mangoes in Bandra during the season. Check box sizes, gifting options and delivery to your PIN code with King of Fruits.",
    summary:
      "Planning a seasonal mango box for a Bandra home or as a gift? Check current Hapus availability, delivery details and box counts before ordering.",
    intro:
      "A box of Alphonso can make a thoughtful seasonal gift or a welcome addition to a Bandra table. King of Fruits offers hand-picked Ratnagiri and Devgad Hapus during the Mumbai mango season. Before ordering for yourself or someone else, message the team with the Bandra PIN code to confirm stock, the delivery route and the timing available for that date.",
    sections: [
      {
        heading: "Choosing a Hapus box for a Bandra home or gift",
        paragraphs: [
          "The listed options are a Half Dozen with 6 mangoes, The Dozen with 12 and a 24-mango Gift Box. Choose based on the number of people sharing the fruit and the occasion. If the box is a gift, confirm the recipient's name, phone number, full address and a suitable hand-off plan before the order is packed.",
          "Ask for the current rate and batch details when you order. Prices and stock can change through the harvest, and a saved price may no longer be current. If you have a preferred serving date, mention it and ask the team about the ripeness of the available batch.",
        ],
      },
      {
        heading: "Seasonal Alphonso from the Konkan",
        paragraphs: [
          "King of Fruits sources Alphonso from Ratnagiri and Devgad and describes its fruit as hand-picked and naturally ripened in hay without calcium carbide. Alphonso is also widely known as Hapus in Maharashtra. The seller's seasonal window is March to June, although actual availability depends on the crop and current stock.",
          "For a gift, do not assume delivery on a particular date until the team confirms it. Send the recipient's Bandra PIN code and ask whether the route can accommodate the requested day. This gives the seller a chance to confirm the address and timing before you promise a delivery to someone else.",
        ],
      },
      {
        heading: "Confirm delivery before making plans",
        paragraphs: [
          "King of Fruits offers same-day Mumbai delivery in season for orders placed before 2 pm, subject to availability and delivery confirmation. Contact the team early with the full Bandra address, PIN code and preferred date. For a later order or a date outside the season, ask directly about the next available delivery.",
          "See the box options and Mumbai delivery details. For a personal or gift order, send the Bandra PIN code and preferred date to King of Fruits for confirmation.",
        ],
        links: [
          { label: "Mango box options", href: "/#boxes" },
          { label: "Mumbai delivery information", href: "/#delivery" },
          { label: "Arrange a Bandra order on WhatsApp", href: "https://wa.me/918655115473?text=Hi%20King%20of%20Fruits%2C%20please%20confirm%20an%20Alphonso%20mango%20box%20and%20delivery%20to%20Bandra." },
        ],
      },
    ],
    keywords: ["Alphonso mango delivery Bandra", "Hapus mangoes Bandra", "buy mango gift box Bandra Mumbai"],
  },
];

export function getBlogPost(slug: string | undefined) {
  return blogPosts.find((post) => post.slug === slug);
}

export function getBlogSeo(pathname: string) {
  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;
  if (normalizedPath === "/blog/") return BLOG_INDEX_SEO;
  const post = blogPosts.find((entry) => normalizedPath === `/blog/${entry.slug}/`);
  if (!post) return undefined;

  return {
    title: post.metaTitle,
    description: post.description,
    path: normalizedPath,
    type: "article",
  };
}
