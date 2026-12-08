export type RipenessId = "ready" | "staggered" | "hay";

export interface RipenessOption {
  id: RipenessId;
  label: string;
  description: string;
  colorDot: string;
}

export interface HarvestBox {
  id: string;
  title: string;
  subtitle: string;
  pieces: number;
  origin: string;
  badge?: string;
  tastingNote: string;
}

export interface MumbaiZone {
  id: string;
  name: string;
  areas: string;
  serviceNote: string;
}

export const RIPENESS_OPTIONS: RipenessOption[] = [
  {
    id: "staggered",
    label: "Mixed ripeness",
    description: "Ask for a mix of fruit to eat soon and fruit to ripen at home, subject to the day's harvest.",
    colorDot: "#F59E0B",
  },
  {
    id: "ready",
    label: "Ready to enjoy",
    description: "Ask which Alphonso mangoes are ready to eat. The team will confirm the current batch.",
    colorDot: "#EA7B00",
  },
  {
    id: "hay",
    label: "Ripen at home",
    description: "Ask for fruit at an earlier stage and get storage guidance for your batch.",
    colorDot: "#749F28",
  },
];

export const HARVEST_BOXES: HarvestBox[] = [
  {
    id: "half-dozen",
    title: "Half Dozen",
    subtitle: "6 Alphonso mangoes",
    pieces: 6,
    origin: "Ratnagiri & Devgad",
    tastingNote: "A small box for trying the season or sharing at home. Ask about the current fruit size, ripeness and rate.",
  },
  {
    id: "dozen",
    title: "The Dozen",
    subtitle: "12 Alphonso mangoes",
    pieces: 12,
    origin: "Ratnagiri & Devgad",
    badge: "Popular choice",
    tastingNote: "A seasonal box for the family table. We confirm the available harvest, packing and today's price before you order.",
  },
  {
    id: "gift-box",
    title: "Gift Box",
    subtitle: "24 Alphonso mangoes",
    pieces: 24,
    origin: "Ratnagiri & Devgad",
    badge: "For sharing",
    tastingNote: "Planning a mango gift? Share the recipient's address and preferred date so we can check availability and delivery.",
  },
];

export const MUMBAI_ZONES: MumbaiZone[] = [
  {
    id: "western-suburbs",
    name: "Jogeshwari and western suburbs",
    areas: "Jogeshwari West, Oshiwara, Andheri, Lokhandwala, Versova, Juhu, Vile Parle, Santacruz, Khar and Bandra",
    serviceNote: "Share your six-digit PIN and full building address for today's route.",
  },
  {
    id: "north-west",
    name: "Goregaon to Borivali",
    areas: "Goregaon, Malad, Kandivali and Borivali",
    serviceNote: "Tell us East or West, your PIN code and a convenient delivery hand-off point.",
  },
  {
    id: "central-east",
    name: "Central and eastern Mumbai",
    areas: "Powai, BKC, Ghatkopar, Chembur, Kurla, Sion, Matunga and Dadar",
    serviceNote: "For offices and residential complexes, include the tower or building name.",
  },
  {
    id: "south-mumbai",
    name: "Central and South Mumbai",
    areas: "Lower Parel, Worli, Prabhadevi, Mahalaxmi, Malabar Hill, Fort and Colaba",
    serviceNote: "Send the exact address and preferred hand-off time to check the route.",
  },
];

export function checkMumbaiPincode(rawPin: string): {
  valid: boolean;
  serviced: boolean;
  zoneTitle: string;
  detail: string;
} {
  const pin = rawPin.trim();
  if (!/^\d{6}$/.test(pin)) {
    return {
      valid: false,
      serviced: false,
      zoneTitle: "Enter a six-digit PIN",
      detail: "For example, use 400102 for our Jogeshwari West location. This check is not a delivery guarantee.",
    };
  }

  const number = Number(pin);
  if (pin === "400102") {
    return {
      valid: true,
      serviced: true,
      zoneTitle: "Jogeshwari West · 400102",
      detail: "Our location is in Shastri Nagar. Message us to confirm today's harvest and delivery or collection options.",
    };
  }

  if (number >= 400001 && number <= 400105) {
    return {
      valid: true,
      serviced: true,
      zoneTitle: `Mumbai area · ${pin}`,
      detail: "Same-day delivery may be available in mango season. Send us your full address to confirm stock, the route and timing.",
    };
  }

  if ((number >= 400601 && number <= 400615) || (number >= 400701 && number <= 400710)) {
    return {
      valid: true,
      serviced: true,
      zoneTitle: `Mumbai metropolitan region · ${pin}`,
      detail: "Please message us to check whether delivery is available to your exact address and on which day.",
    };
  }

  return {
    valid: true,
    serviced: false,
    zoneTitle: `Check your address · ${pin}`,
    detail: "Our regular delivery focus is Mumbai. Message us to ask about your PIN before making plans.",
  };
}