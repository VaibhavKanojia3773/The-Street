# The Street

Ranked mock trading game for students with 1v1 duels, school leaderboards, and shareable tier cards. Built as an independent, standalone product in the OpenTrade universe.

Trade a mock $10,000, call the market in fast Quick Call duels or full multi-day Portfolio duels, climb your school's weekly ladder from Paper Hands to Shark, and fight to be crowned the Wolf of your Street. Every win mints a collectible, holographic tier card whose link preview is the invite.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Framer Motion (swipe physics, card tilt, transitions)
- Zustand + persist (localStorage) for accounts, balances, tiers, duels, referrals
- `next/og` for dynamic, server-rendered share-card link previews

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Add `?demo=1` to skip onboarding into a seeded account.

## How it works

- **Quick Call**: a same-seed 10-card duel (Wordle's daily-seed trick, Matiks' speed grading). Both players get the identical deck; correctness and reaction time decide the winner. State lives in the URL, so a duel needs no backend.
- **Portfolio Duel**: pick a horizon (1 Day, 1 Week, 1 Month), get an equal stake, and trade freely from the live movers, gainers, and losers board until it closes. Highest return wins.
- **The ladder**: three tiers (Paper Hands, Trader, Shark) recomputed weekly by percentile, plus one Wolf of the Street crown for the school's number one.
- **Two currencies**: Personal Balance (skill, from trading) and AUM (scale, from referrals) are kept separate so the leaderboard measures skill, not network size.

## Prices

Prices are deterministically simulated from a seed of (symbol + day) so every client agrees on the same live-moving board with zero backend. The `PriceSource` interface in `src/lib/prices.ts` is the adapter seam where a real Finnhub or Twelve Data poller drops in for production, server side, one poll for the whole fixed universe.

Mock money only. Figures illustrative. Not investment advice.
