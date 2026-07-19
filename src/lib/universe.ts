// The curated, fixed US-listed universe (equities + ETFs only).
// Keeping it to ~32 tickers is deliberate: it bounds the data problem
// (one poller can refresh the whole board on a free API tier) and keeps
// the pick surface high-quality. See the-street/GAME.md §6.

export interface Ticker {
  symbol: string;
  name: string;
  sector: string;
  emoji: string;
  hue: number; // card art hue
  base: number; // reference price for the simulator
  vol: number; // daily volatility, fraction (0.02 = 2%)
  drift: number; // gentle trend bias
}

export const UNIVERSE: Ticker[] = [
  { symbol: "NVDA", name: "NVIDIA", sector: "Semis", emoji: "🖥️", hue: 145, base: 212.44, vol: 0.034, drift: 0.05 },
  { symbol: "TSLA", name: "Tesla", sector: "EV / Auto", emoji: "⚡", hue: 10, base: 358.12, vol: 0.042, drift: 0.02 },
  { symbol: "AAPL", name: "Apple", sector: "Hardware", emoji: "🍎", hue: 0, base: 261.34, vol: 0.018, drift: 0.02 },
  { symbol: "HOOD", name: "Robinhood", sector: "Fintech", emoji: "🪶", hue: 95, base: 118.06, vol: 0.038, drift: 0.06 },
  { symbol: "AMD", name: "AMD", sector: "Semis", emoji: "🧠", hue: 355, base: 224.6, vol: 0.036, drift: 0.03 },
  { symbol: "COIN", name: "Coinbase", sector: "Crypto platform", emoji: "🪙", hue: 215, base: 402.77, vol: 0.05, drift: 0.01 },
  { symbol: "PLTR", name: "Palantir", sector: "AI / Data", emoji: "🛰️", hue: 200, base: 189.52, vol: 0.04, drift: 0.04 },
  { symbol: "SPOT", name: "Spotify", sector: "Streaming", emoji: "🎧", hue: 150, base: 641.19, vol: 0.026, drift: 0.03 },
  { symbol: "META", name: "Meta", sector: "Social", emoji: "♾️", hue: 220, base: 612.8, vol: 0.024, drift: 0.03 },
  { symbol: "MSFT", name: "Microsoft", sector: "Software", emoji: "🪟", hue: 205, base: 438.15, vol: 0.017, drift: 0.02 },
  { symbol: "AMZN", name: "Amazon", sector: "E-commerce", emoji: "📦", hue: 30, base: 201.4, vol: 0.022, drift: 0.02 },
  { symbol: "GOOGL", name: "Alphabet", sector: "Search", emoji: "🔎", hue: 210, base: 178.9, vol: 0.02, drift: 0.02 },
  { symbol: "NFLX", name: "Netflix", sector: "Streaming", emoji: "🎬", hue: 0, base: 892.5, vol: 0.028, drift: 0.02 },
  { symbol: "DUOL", name: "Duolingo", sector: "EdTech", emoji: "🦉", hue: 120, base: 287.3, vol: 0.037, drift: 0.04 },
  { symbol: "SOFI", name: "SoFi", sector: "Fintech", emoji: "🏦", hue: 190, base: 31.48, vol: 0.04, drift: 0.03 },
  { symbol: "UBER", name: "Uber", sector: "Mobility", emoji: "🚗", hue: 250, base: 96.44, vol: 0.026, drift: 0.03 },
  { symbol: "ABNB", name: "Airbnb", sector: "Travel", emoji: "🏠", hue: 350, base: 172.05, vol: 0.027, drift: 0.0 },
  { symbol: "SMCI", name: "Super Micro", sector: "Servers", emoji: "🗄️", hue: 160, base: 64.88, vol: 0.06, drift: 0.02 },
  { symbol: "MRNA", name: "Moderna", sector: "Biotech", emoji: "🧬", hue: 280, base: 48.95, vol: 0.052, drift: -0.01 },
  { symbol: "NET", name: "Cloudflare", sector: "Cloud", emoji: "☁️", hue: 30, base: 218.73, vol: 0.038, drift: 0.04 },
  { symbol: "NKE", name: "Nike", sector: "Consumer", emoji: "👟", hue: 15, base: 71.22, vol: 0.028, drift: -0.03 },
  { symbol: "PYPL", name: "PayPal", sector: "Payments", emoji: "💳", hue: 220, base: 62.4, vol: 0.03, drift: -0.02 },
  { symbol: "DIS", name: "Disney", sector: "Media", emoji: "🏰", hue: 230, base: 98.16, vol: 0.025, drift: -0.01 },
  { symbol: "SBUX", name: "Starbucks", sector: "Consumer", emoji: "☕", hue: 140, base: 82.63, vol: 0.024, drift: -0.02 },
  { symbol: "BA", name: "Boeing", sector: "Aerospace", emoji: "✈️", hue: 210, base: 189.47, vol: 0.032, drift: -0.01 },
  { symbol: "GME", name: "GameStop", sector: "Retail", emoji: "🕹️", hue: 0, base: 27.85, vol: 0.08, drift: 0.0 },
  { symbol: "RDDT", name: "Reddit", sector: "Social", emoji: "👽", hue: 25, base: 142.6, vol: 0.045, drift: 0.05 },
  { symbol: "SMR", name: "NuScale Power", sector: "Nuclear", emoji: "☢️", hue: 55, base: 44.12, vol: 0.07, drift: 0.04 },
  { symbol: "IONQ", name: "IonQ", sector: "Quantum", emoji: "⚛️", hue: 265, base: 58.77, vol: 0.075, drift: 0.03 },
  { symbol: "SOXX", name: "iShares Semis ETF", sector: "ETF", emoji: "🔩", hue: 175, base: 289.34, vol: 0.022, drift: 0.02 },
  { symbol: "XOM", name: "ExxonMobil", sector: "Energy", emoji: "🛢️", hue: 20, base: 145.91, vol: 0.02, drift: 0.0 },
  { symbol: "VRTX", name: "Vertex Pharma", sector: "Biotech", emoji: "🧪", hue: 300, base: 512.09, vol: 0.024, drift: 0.02 },
];

export const BY_SYMBOL: Record<string, Ticker> = Object.fromEntries(UNIVERSE.map((t) => [t.symbol, t]));
