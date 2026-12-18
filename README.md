# Gem Relay — Enchanted Match-3 Adventure

A mobile-friendly Match-3 puzzle game built with **React 18, TypeScript, and Vite**. Gem Relay pairs a custom puzzle engine with a ten-level, objective-driven campaign, cascading matches, special clears, and locally saved progression.

**Play the current published build:** https://gem-relay.shivastudio.workers.dev/  
**Repository:** https://github.com/Shiva1368/gem-relay  
**Current visual redesign:** [Enchanted Forest pull request](https://github.com/Shiva1368/gem-relay/pull/2)

> An independent portfolio project exploring frontend engineering, interactive game systems, responsive UI, browser storage, testing, and Progressive Web App delivery.

## The experience

Players swap adjacent pieces on a **7 × 7 board**, create matches of three or more, and complete missions across ten themed realms. The campaign introduces different combinations of score targets, collection goals, ice seals, cascades, special clears, and stone obstacles.

The current redesign explores an enchanted-garden art direction: a deep woodland atmosphere, warm storybook typography, moss-and-gold interface details, and flower-inspired game pieces. The redesign is being reviewed in the linked pull request; the published build remains unchanged until it is merged and released.

## Gameplay systems

- **Ten-level campaign:** realm selection, level unlocks, replayable stages, and up to three stars per level.
- **Objective-based missions:** score thresholds, collecting selected piece types, clearing ice, reaching cascade targets, and triggering special clears.
- **Match-3 engine:** horizontal and vertical match detection, gravity, refills, cascades, and move validation.
- **Special clears:** matches of four clear a full row or column; matches of five or more create a cross-shaped clear.
- **Board challenges:** fixed stone blockers, ice-covered cells, and segmented gravity lanes.
- **Game feedback:** invalid-swap feedback, idle move hints, automatic reshuffling when no valid move remains, score animations, and win/loss summaries.
- **Progress persistence:** unlocked levels and earned stars are saved locally in the browser.
- **Responsive interaction:** touch-friendly controls and layouts for mobile and desktop.
- **Reduced-motion support:** key animations respect the user's reduced-motion preference.

## Progressive Web App

The project includes a web app manifest, SVG app icon, and service worker. Supported browsers can offer installation to a device's home screen or app launcher.

The service worker caches the application shell and same-origin assets, with a network-first navigation strategy and a cached-page fallback. Campaign progress is stored separately in browser local storage.

## Technology

| Area | Technologies |
| --- | --- |
| UI | React 18, TypeScript |
| Build | Vite 7 |
| Styling | Tailwind CSS, custom CSS and animations |
| Icons | lucide-react |
| PWA | Web App Manifest, Service Worker |
| Optional online leaderboard | Supabase |
| Hosting | Cloudflare Workers |
| Continuous integration | GitHub Actions |

## Codebase structure

- `src/game/engine.ts` — board representation, match detection, swaps, gravity, refills, cascades, scoring, special clears, and move validation.
- `src/game/campaign.ts` — ten campaign definitions, mission evaluation, star calculation, and local progression storage.
- `src/hooks/useGemGame.ts` — React state and turn-resolution orchestration.
- `src/components/` — board, game pieces, campaign map, HUD, leaderboard, and result screens.
- `src/lib/` — shared integrations, including the optional Supabase client.
- `public/sw.js` — service-worker caching and navigation fallback.
- `public/manifest.webmanifest` — install metadata for supported browsers.

The game rules are separated from the React presentation layer. The engine and campaign objective evaluator have standalone test suites, making core rules easier to validate independently of the UI.

## Run locally

**Requirements:** Node.js 20+ and npm.

```bash
git clone https://github.com/Shiva1368/gem-relay.git
cd gem-relay
npm ci
npm run dev
```

Vite prints the local development URL in the terminal.

### Validation

Run the same checks used by the GitHub Actions workflow:

```bash
npx --yes tsx src/game/engine.test.ts
npx --yes tsx src/game/campaign.test.ts
npm run typecheck
npm run lint
npm run build
```

To preview a production build locally:

```bash
npm run preview
```

## Privacy and online leaderboard

The core game and campaign do **not** require a backend. Campaign progress is stored in the browser's local storage. The game does not need a player account.

The optional Supabase leaderboard is public by design: if enabled, a nickname (up to 16 characters) and the submitted run statistics are visible to other players. Do not enter your real name, email address, or other personal information as a nickname. The current anonymous leaderboard accepts client-submitted scores with basic value validation; it is **not an anti-cheat system**, and scores should not be treated as verified competition results. The migration enables Row Level Security and permits public reads/inserts only; it does not permit public updates or deletes.

No Supabase service-role key or private server credential belongs in the browser or repository. The public anon key is intended for client use only when database Row Level Security is correctly configured.

## Optional Supabase leaderboard

The core game and campaign do **not** require a backend. The online leaderboard is an optional integration.

To enable it:

1. Create a Supabase project.
2. Apply the SQL migration in `supabase/migrations/`.
3. Configure the following build-time environment variables:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

For local development, place the values in a root-level `.env` file. Configure them in the Cloudflare build environment for deployment. Never commit real credentials. Use the public anon key with appropriate Row Level Security policies; keep service-role keys private.

Without these variables, the core game remains playable and the online leaderboard reports that it is unavailable or not configured.

## Quality checks and delivery

GitHub Actions runs the game-engine tests, campaign tests, TypeScript validation, ESLint, and a production build for pull requests and configured branches. The current enchanted-forest redesign has passed those checks on its latest commit and has a Cloudflare preview linked from the pull request.

The redesign is not yet merged into `main`; the public play link above continues to point to the currently published build.

## Portfolio summary

Gem Relay is a browser-based Match-3 game with a custom TypeScript engine, a ten-stage campaign, multiple mission types, cascading clears, board obstacles, persistent progression, responsive touch controls, and PWA support. It demonstrates component-based frontend development, game-state orchestration, algorithmic board logic, unit testing, and CI-based delivery.

---

Created by [Shiva Hosseini](https://github.com/Shiva1368).

**License:** No open-source license is currently included. Public visibility allows people to inspect the source, but does not grant permission to reuse, redistribute, or publish modified copies. A license can be added once the owner chooses one.
