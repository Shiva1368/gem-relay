# GEM RELAY

A polished, fully playable 7×7 Match-3 puzzle game built with React and TypeScript.
Portfolio project for a Junior Game Developer application at Good Job Games.

## Gameplay

- 7×7 board with **five gem types** and tap-to-select, adjacent-swap controls
- Horizontal **and** vertical match detection (3 or more)
- Gravity collapse, gem refill from the top, and **cascading chain reactions**
- Scoring: 50 points per gem, bonus for 4+ runs, and a rising cascade multiplier (×1.5, ×2, ×2.5, …)
- **10-level campaign** with a world map, progressively increasing score targets, and tighter move budgets
- Campaign unlocks, best star ratings (1–3), and progress are saved locally in the browser
- Ten handcrafted mission profiles: score attacks, colour collection, ice-seal clearing, cascade challenges, and multi-objective finales
- Mission HUD tracks score, collection, cascades, ice seals, and special crystal bursts independently
- Frozen gems are locked in place until cleared; they segment gravity and cannot be swapped
- Permanent stone obstacles split columns into separate gravity lanes and remain fixed throughout a level
- Four-gem matches trigger a row/column crystal burst; five-gem matches trigger a cross-shaped clear
- Late campaign stages introduce handcrafted obstacle layouts and multi-objective combinations
- The result screen offers replay, map navigation, stars, and next-level progression
- The first level starts with **25 moves** and a **1,200-point** target
- Invalid swaps shake and snap back without costing a move
- Board auto-shuffles if no valid moves remain, and a hint pulses after 5 seconds idle
- Win/lose overlay with level-specific run stats, star rating, name entry, and a persistent top-10 leaderboard

## Technology Stack

| Layer      | Tech                          |
| ---------- | ----------------------------- |
| Frontend   | React 18, TypeScript, Vite    |
| Styling    | Tailwind CSS, custom keyframe animations |
| Icons      | lucide-react                  |
| Backend    | Supabase (PostgreSQL + Data API) |
| Language   | Pure TypeScript game engine (fully separated from UI) |

## Architecture

The game engine is **pure TypeScript logic** with zero React dependencies — the swap,
match-detection, gravity, refill, cascade, scoring, and deadlock-detection rules live in
`src/game/engine.ts`, and the React layer (`src/hooks/useGemGame.ts`, `src/components/`)
consumes it as a plain library. This separation made the engine fully unit-testable
before any UI existed (see `src/game/engine.test.ts`, 18 passing assertions).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a Supabase project (or use your own Postgres-backed backend) and add a
   `.env` file at the project root with:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
   The leaderboard table schema lives in `supabase/migrations/`.
3. Run the dev server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── components/     # UI: board, gems, HUD, overlays, leaderboard
├── game/
│   ├── engine.ts       # Pure match-3 logic (no React)
│   └── engine.test.ts  # Engine unit tests
├── hooks/
│   └── useGemGame.ts   # React glue: turn flow, animations, scoring
└── lib/
    └── supabase.ts     # Database client + leaderboard types
supabase/
└── migrations/     # Leaderboard table schema + RLS policies
```

## Verification

- Engine logic: `npx tsx src/game/engine.test.ts` (all tests pass)
- Type check: `npm run typecheck`
- Production build: `npm run build`
