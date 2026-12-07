/**
 * All editable business content lives here.
 * Update phone numbers, hours, prices and copy without touching the components.
 */

export const brand = {
  name: "King of Fruits",
  area: "Jogeshwari, Mumbai",
  // WhatsApp number in international format, digits only (country code + number).
  whatsappNumber: "919876543210",
  phoneDisplay: "+91 98765 43210",
  phoneHref: "tel:+919876543210",
  email: "hello@kingoffruits.in",
  instagram: "https://instagram.com/",
  addressLines: ["King of Fruits", "Jogeshwari, Mumbai", "Maharashtra, India"],
  hours: [
    { days: "Monday – Saturday", time: "8:00 am – 10:00 pm" },
    { days: "Sunday", time: "9:00 am – 9:00 pm" },
  ],
  orderCutoff: "2 pm",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=King+of+Fruits+Alphonso+Mango+Jogeshwari+Mumbai",
  // Replace the query with your exact address / plus code for a precise pin.
  mapEmbedUrl: "https://www.google.com/maps?q=Jogeshwari,+Mumbai,+Maharashtra&z=14&output=embed",
};

export const whatsappLink = (message?: string) => {
  const text = encodeURIComponent(
    message ?? "Hi King of Fruits! I'd like to order Alphonso mangoes for same-day delivery."
  );
  return `https://wa.me/${brand.whatsappNumber}?text=${text}`;
};

export const navLinks = [
  { label: "Why Alphonso", href: "#why" },
  { label: "Boxes", href: "#boxes" },
  { label: "Delivery", href: "#delivery" },
  { label: "Visit", href: "#visit" },
];

export const tickerItems = [
  "Same-day delivery across Mumbai",
  "Hand-picked Alphonso",
  "Naturally ripened, no carbide",
  "Store in Jogeshwari",
  "Ratnagiri & Devgad orchards",
  "Order before 2 pm for today",
];

export const features = [
  {
    title: "Hand-picked at the orchard",
    body: "We source directly from Ratnagiri and Devgad growers we have worked with for years. Each mango is chosen by hand for size, aroma and blush.",
  },
  {
    title: "Naturally ripened",
    body: "No carbide, no shortcuts. Our Alphonso ripen slowly in hay the traditional way, so the flesh is saffron, fibreless and honey-sweet.",
  },
  {
    title: "Same-day across Mumbai",
    body: `Order before ${brand.orderCutoff} and your box leaves our Jogeshwari store the same afternoon — from Churchgate to Borivali, Thane to Navi Mumbai.`,
  },
];

export type Box = {
  name: string;
  count: string;
  price: string;
  note: string;
  highlight?: boolean;
};

export const boxes: Box[] = [
  {
    name: "Half Dozen",
    count: "6 mangoes",
    price: "₹799",
    note: "A taste of the season for one or two.",
  },
  {
    name: "The Dozen",
    count: "12 mangoes",
    price: "₹1,499",
    note: "Our most loved box. Enough for the whole house.",
    highlight: true,
  },
  {
    name: "Gift Box",
    count: "24 mangoes",
    price: "₹2,899",
    note: "Two dozen, hand-wrapped with a note. The classic Mumbai gift.",
  },
];

export const steps = [
  {
    title: "Tell us what you'd like",
    body: "Message us on WhatsApp or call the store. Pick a box, tell us the size you prefer and where to send it.",
  },
  {
    title: "We pack it fresh",
    body: "Every mango is checked by hand at our Jogeshwari store and packed in hay so it travels the way it should.",
  },
  {
    title: "At your door, today",
    body: `Orders placed before ${brand.orderCutoff} are delivered the same day, anywhere in Mumbai. Later orders arrive first thing tomorrow.`,
  },
];
