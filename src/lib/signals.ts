// Quick Call deck — fast up/down calls on real-shaped setups.
// `move` is the "verified" next-session direction the call is graded against.
// Emphasis with *stars* renders underlined.

export interface Signal {
  symbol: string;
  src: string;
  line: string;
  move: number; // signed % — grading truth
  date: string;
}

export const SIGNALS: Signal[] = [
  { symbol: "NVDA", src: "Supply-chain check", line: "Blackwell allocations reportedly *sold out through Q2*. Supply is the story again.", move: +2.4, date: "Jul 8" },
  { symbol: "SOXX", src: "X persona signal", line: "A big-name investor *named the ticker* — a clean sector-sentiment read for the crowd.", move: -0.1, date: "Jul 6" },
  { symbol: "TSLA", src: "News catalyst", line: "Robotaxi expands to *city #3*. Bulls call it scale, bears call it a demo.", move: +1.9, date: "Jul 9" },
  { symbol: "NKE", src: "Insider activity", line: "*Fifth straight* China decline — but the new CEO keeps buying stock.", move: -1.2, date: "Jul 9" },
  { symbol: "GME", src: "Social velocity", line: "Mentions *up 6x* in a week. The last three spikes faded within days.", move: +3.1, date: "Jul 10" },
  { symbol: "XOM", src: "Macro event", line: "OPEC trims 2026 demand but *lifts 2027*. Crude barely moved on the print.", move: -0.4, date: "Jul 10" },
  { symbol: "SPOT", src: "Pricing data", line: "The price hike *stuck across 50 markets*. Pricing-power stories compound.", move: +1.1, date: "Jul 11" },
  { symbol: "BA", src: "Ops update", line: "Output *below target* and another charge — but the backlog keeps growing.", move: -0.8, date: "Jul 11" },
  { symbol: "COIN", src: "Flows data", line: "ETF inflows *two weeks straight*. Alt volumes — the high-fee stuff — up 47%.", move: +2.7, date: "Jul 12" },
  { symbol: "SBUX", src: "Earnings read", line: "Labor spend *crushes margin now*, promises comps later. Market hates 'later.'", move: -1.5, date: "Jul 12" },
  { symbol: "AMD", src: "Leak / rumor", line: "Leaked MI400 benchmarks: *90% of the flagship* at 60% of the price.", move: +2.2, date: "Jul 13" },
  { symbol: "PYPL", src: "Share data", line: "Branded checkout *slips again* while buybacks shrink the float 6% a year.", move: -0.6, date: "Jul 13" },
  { symbol: "SMR", src: "Policy catalyst", line: "Regulators *fast-track* the design review. Data-center power deals loom.", move: +4.2, date: "Jul 14" },
  { symbol: "DIS", src: "Segment data", line: "Parks bookings *cool 6%* into fall, but streaming just turned profitable.", move: -0.9, date: "Jul 14" },
  { symbol: "RDDT", src: "Growth read", line: "Ad revenue *+56%* and every AI lab wants the data. Priced accordingly?", move: +1.8, date: "Jul 15" },
  { symbol: "MRNA", src: "Trial data", line: "Melanoma vaccine *hits the endpoint*. Biotech bounces are violent both ways.", move: +2.9, date: "Jul 15" },
  { symbol: "PLTR", src: "Contract news", line: "New *$480M* government AI deal — but it trades at 60x forward sales.", move: +1.5, date: "Jul 16" },
  { symbol: "SMCI", src: "Order book", line: "A fresh *$3B hyperscaler order* lands after a messy year. Redemption?", move: +3.4, date: "Jul 16" },
  { symbol: "IONQ", src: "Frontier tech", line: "Claims a *99.9% two-qubit* fidelity milestone. Quantum FOMO is loud.", move: +2.1, date: "Jul 17" },
  { symbol: "UBER", src: "Cash flow", line: "Eighth straight beat, *9% FCF margin* — boring is the new alpha.", move: +0.9, date: "Jul 17" },
];

export function renderEmphasis(line: string): { text: string; em: boolean }[] {
  return line.split("*").map((chunk, i) => ({ text: chunk, em: i % 2 === 1 }));
}
