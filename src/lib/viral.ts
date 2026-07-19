// "Going viral" signals — news + social chatter per ticker, for the Explore picker's
// Viral tab and the Pot's daily options. Editorial/curated (not a live news feed);
// a real NewsAPI integration is the documented fast-follow.

export interface ViralSignal {
  symbol: string;
  source: "reddit" | "news" | "fintwit" | "tiktok";
  badge: string; // short chip, e.g. "38k mentions"
  headline: string;
}

const SRC_META: Record<ViralSignal["source"], { icon: string; label: string }> = {
  reddit: { icon: "👽", label: "Reddit" },
  news: { icon: "📰", label: "News" },
  fintwit: { icon: "𝕏", label: "fintwit" },
  tiktok: { icon: "🎵", label: "TikTok" },
};

export const VIRAL: ViralSignal[] = [
  { symbol: "GME", source: "reddit", badge: "38k mentions", headline: "The squeeze cohort is back — mentions up 6x on r/wallstreetbets this week." },
  { symbol: "RDDT", source: "news", badge: "ad darling", headline: "Ad revenue +56% and every AI lab wants the data license." },
  { symbol: "SMR", source: "news", badge: "policy spike", headline: "Regulators fast-track the reactor design — data centers want the power." },
  { symbol: "IONQ", source: "fintwit", badge: "quantum FOMO", headline: "Loudest quantum ticker after the error-correction paper dropped." },
  { symbol: "TSLA", source: "tiktok", badge: "robotaxi clips", headline: "Robotaxi ride-along videos are all over the FYP again." },
  { symbol: "COIN", source: "fintwit", badge: "flows story", headline: "ETF inflows two weeks straight — alt volumes ripping." },
  { symbol: "NVDA", source: "news", badge: "backlog sold out", headline: "Blackwell reportedly booked through Q2 '27. Supply is the story." },
  { symbol: "SMCI", source: "reddit", badge: "redemption arc", headline: "A fresh $3B order lands after a brutal year. WSB is watching." },
  { symbol: "MRNA", source: "news", badge: "trial pop", headline: "Melanoma vaccine hits its endpoint — biotech desks lit up." },
  { symbol: "DUOL", source: "tiktok", badge: "owl memes", headline: "The green owl's chaos marketing is going viral again." },
  { symbol: "PLTR", source: "fintwit", badge: "$480M deal", headline: "New government AI contract reignites the retail army." },
  { symbol: "HOOD", source: "reddit", badge: "gen-z pile-in", headline: "Prediction markets vertical has the timeline talking." },
];

export function viralFor(symbol: string): ViralSignal | undefined {
  return VIRAL.find((v) => v.symbol === symbol);
}

export function sourceMeta(source: ViralSignal["source"]) {
  return SRC_META[source];
}

export const VIRAL_SYMBOLS = VIRAL.map((v) => v.symbol);
