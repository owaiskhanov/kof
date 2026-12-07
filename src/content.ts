/**
 * All editable business content lives here.
 * Update phone numbers, hours, prices and copy without touching the components.
 */

export const brand = {
  name: "King of Fruits",
  area: "Jogeshwari West, Mumbai",
  // WhatsApp number in international format, digits only (country code + number).
  whatsappNumber: "918655115473",
  phoneDisplay: "086551 15473",
  phoneHref: "tel:+918655115473",
  email: "hello@kingoffruits.in",
  addressLines: [
    "Gala No. 20, Arb Heights",
    "Hill Park Road, off Swami Vivekanand Road",
    "Shastri Nagar, Jogeshwari West",
    "Mumbai, Maharashtra 400102",
  ],
  orderCutoff: "2 pm",
  mapsUrl: "https://share.google/RaRKDpfHSJE2HCuY7",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Gala+No.+20,+Arb+Heights,+Hill+Park+Road,+off+Swami+Vivekanand+Road,+Shastri+Nagar,+Jogeshwari+West,+Mumbai,+Maharashtra+400102&z=16&output=embed",
};

export const whatsappLink = (message?: string) => {
  const text = encodeURIComponent(
    message ?? "Hi King of Fruits! I'd like to order Alphonso mangoes. Please confirm availability and delivery timing."
  );
  return `https://wa.me/${brand.whatsappNumber}?text=${text}`;
};

export const navLinks = [
  { label: "Why Alphonso", href: "#why" },
  { label: "Boxes", href: "#boxes" },
  { label: "Delivery", href: "#delivery" },
  { label: "FAQs", href: "#faq" },
  { label: "Warehouse", href: "#visit" },
];

export const faqs = [
  {
    question: "Where can I buy Alphonso mangoes in Mumbai?",
    answer:
      "Order hand-picked Alphonso, also known as Hapus, from King of Fruits. We deliver across Mumbai from our Jogeshwari West warehouse. Message us on WhatsApp to place an order and confirm availability.",
  },
  {
    question: "Do you offer same-day Hapus mango delivery in Mumbai?",
    answer:
      "During the March to June mango season, orders placed before 2 pm are delivered the same day across Mumbai. Orders placed after the cutoff are delivered the next day. Message us to confirm current availability.",
  },
  {
    question: "Where is the King of Fruits warehouse?",
    answer:
      "Gala No. 20, Arb Heights, Hill Park Road, off Swami Vivekanand Road, Shastri Nagar, Jogeshwari West, Mumbai, Maharashtra 400102. Please call or message before visiting to confirm availability.",
  },
  {
    question: "How are your Alphonso mangoes ripened?",
    answer:
      "Our Alphonso mangoes are naturally ripened in hay. We do not use calcium carbide.",
  },
  {
    question: "Which Alphonso mango boxes can I order?",
    answer:
      "Choose a Half Dozen box with 6 mangoes, The Dozen with 12 mangoes, or a Gift Box with 24 mangoes. Contact us on WhatsApp to confirm today's availability and rates.",
  },
  {
    question: "Where do your Alphonso mangoes come from?",
    answer:
      "We source Alphonso mangoes from Ratnagiri and Devgad on the Konkan coast of Maharashtra.",
  },
];

export const tickerItems = [
  "Same-day delivery in season across Mumbai",
  "Hand-picked Alphonso",
  "Naturally ripened, no carbide",
  "Order Hapus mangoes in Mumbai",
  "Ratnagiri & Devgad orchards",
  "In season, order before 2 pm for today",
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
    title: "Same-day delivery in season",
    body: `During the March to June season, order before ${brand.orderCutoff} and your box leaves our Jogeshwari warehouse for same-day delivery across Mumbai.`,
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
    body: "Message us on WhatsApp to confirm seasonal availability and delivery to your area. Choose a box and tell us where to send it.",
  },
  {
    title: "We pack it fresh",
    body: "Every mango is checked by hand at our Jogeshwari warehouse and packed in hay so it travels the way it should.",
  },
  {
    title: "Delivered across Mumbai",
    body: `During the March to June season, orders placed before ${brand.orderCutoff} are delivered the same day. Later orders arrive the next day.`,
  },
];
