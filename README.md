# Gem Relay — Magical Match-3 Adventure

A mobile-friendly Match-3 puzzle game built with **React, TypeScript, and Vite**. Gem Relay combines a 10-level campaign, handcrafted mission objectives, special gem clears, cascading matches, and locally saved progression in an installable Progressive Web App (PWA).

**Play:** https://gem-relay.shivastudio.workers.dev/  
**Repository:** https://github.com/Shiva1368/gem-relay

> Portfolio project demonstrating frontend engineering, interactive game systems, TypeScript architecture, responsive UI, automated tests, and PWA delivery.

## Overview

Gem Relay is structured around a reusable game engine and a campaign-driven interface. Players swap adjacent gems on a 7×7 board, create matches, trigger cascades, and complete missions across ten themed realms. Each level introduces a different combination of objectives, move limits, and board obstacles.

## Gameplay features

- **10-level campaign** with a world map, level unlocks, and replayable stages.
- **Mission-based objectives**, including score targets, gem collection, ice clearing, cascade goals, special crystal bursts, and combined objectives.
- **Match-3 engine** supporting horizontal and vertical matches, gravity, refill, and chain reactions.
- **Special clears:** four-gem matches create row/column crystal bursts; five-gem matches create a cross-shaped clear.
- **Board mechanics:** frozen gems, fixed stone obstacles, and separate gravity lanes.
- **Progression and scoring:** move budgets, score targets, 1–3 star ratings, and locally persisted campaign progress.
- **Player feedback:** invalid-swap feedback, idle hints, automatic reshuffling when no valid moves remain, and level result summaries.
- **Responsive controls and layout** designed for desktop and touch devices.

## Installable PWA

Gem Relay includes a web app manifest, app icon, and service worker. On supported browsers, players can add it to their home screen and launch it in a standalone app window.

- Responsive mobile-first layout and portrait orientation.
- Service-worker caching for the application shell and static assets.
- Campaign progress stored locally in the browser.
- Cloudflare Workers deployment configuration is included in the repository.

To install on Android, open the live game in Chrome, then use **Install app** or **Add to Home screen** from the browser menu when offered.

## Technology

| Area | Technologies |
| --- | --- |
| UI | React 18, TypeScript |
| Build tooling | Vite |
| Styling | Tailwind CSS, custom CSS animations |
| Icons | lucide-react |
| PWA | Web App Manifest, Service Worker |
| Optional online leaderboard | Supabase (PostgreSQL) |
| Hosting / CI | Cloudflare Workers, GitHub Actions |

## Architecture

The core match-3 rules are kept separate from the React presentation layer:

- `src/game/engine.ts` — board operations, swaps, match detection, gravity, refills, cascades, scoring, and move validation.
- `src/game/campaign.ts` — level definitions, mission goals, star calculation, and local campaign progression.
- `src/hooks/useGemGame.ts` — React state and game-flow orchestration.
- `src/components/` — board rendering, gem visuals, campaign map, HUD, and result screens.
- `src/lib/supabase.ts` — optional online leaderboard client.

This separation keeps the game logic independently testable and makes UI and campaign features easier to extend.

## Run locally

**Requirements:** Node.js 20+ and npm.

1. Clone the repository:
   ```bash
   git clone https://github.com/Shiva1368/gem-relay.git
   cd gem-relay
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Run both test suites:
   ```bash
   npm test
   ```

   Or run them individually:
   ```bash
   npm run test:engine
   npm run test:campaign
   ```

5. Run static checks and create a production build:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```

## Optional Supabase leaderboard

The campaign and core gameplay do **not** require a backend. Campaign progress is saved locally in the browser. The shared online leaderboard is an optional integration.

To enable it, create a Supabase project, apply the SQL migration in `supabase/migrations/`, and add these build-time environment variables:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

For local development, place them in a root-level `.env` file. For Cloudflare builds, configure them in the Worker build environment. Never commit real credentials; use the public anon key with appropriate Row Level Security policies and keep service-role keys private.

If these variables are not configured, the game remains playable and the online leaderboard displays an unavailable/configuration message.

## Project status and quality checks

- The `main` branch is the canonical, merged project branch.
- GitHub Actions runs `npm test`, TypeScript checks, ESLint, and a production build on pushes and pull requests.
- The game-engine suite covers matching, swaps, gravity, scoring, board generation, frozen cells, blockers, and special clears.
- The campaign suite covers level definitions, scoring thresholds, and single/combined objective evaluation.
- The repository includes Cloudflare Workers static-asset configuration. Production gameplay and the public demo URL still require a separate live-browser verification.

## Portfolio summary

**Gem Relay** is a browser-based Match-3 game developed with React and TypeScript. It features a custom game engine, a 10-stage objective-driven campaign, cascading match mechanics, special clears, obstacle systems, local progression, responsive touch-friendly UI, PWA installation support, and automated test suites. The project demonstrates component-based frontend development, state management, game logic design, unit testing, and CI workflows.

---

Created by [Shiva Hoseini](https://github.com/Shiva1368).
