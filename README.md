# Gem Relay — Match-3 Puzzle Adventure

<p align="center">
  <img src="https://raw.githubusercontent.com/Shiva1368/gem-relay/main/public/icon.svg" alt="Gem Relay app icon" width="112" />
</p>

<p align="center">
  <a href="https://gem-relay.shivastudio.workers.dev/">Play the live game</a> ·
  <a href="https://github.com/Shiva1368/gem-relay">Source code</a>
</p>

![CI](https://github.com/Shiva1368/gem-relay/actions/workflows/ci.yml/badge.svg)

A mobile-friendly Match-3 game built with **React, TypeScript, and Vite**. The project explores how to design a reusable puzzle-game engine and connect it to a campaign-based player experience.

## The problem

A match-3 game needs more than a grid that detects matching tiles. It needs predictable board rules, responsive feedback, progression, balanced objectives, and controls that work equally well with touch and mouse input. Gem Relay brings those systems together in a small, playable browser game.

## My work

I designed and implemented the game interface and core gameplay systems, including:

- A reusable **7×7 match-3 engine** with swap validation, match detection, gravity, refill, cascades, and scoring.
- A **10-level campaign** with unlockable stages, mission goals, move limits, and 1–3 star results.
- Special clears, frozen gems, stone blockers, and separate gravity lanes.
- Responsive controls and a mobile-first interface.
- Local campaign progress and optional Supabase-powered online leaderboard support.
- Installable PWA support with a web manifest and service worker.

## Preview

<p align="center">
  <a href="https://gem-relay.shivastudio.workers.dev/">
    <img src="https://raw.githubusercontent.com/Shiva1368/gem-relay/main/public/icon.svg" alt="Gem Relay visual identity" width="160" />
  </a>
</p>

Open the live game to see the interactive board, campaign map, and level flow.

## Technology

| Area | Tools |
| --- | --- |
| Front end | React 18, TypeScript |
| Build | Vite |
| Styling | Tailwind CSS, custom CSS animations |
| Icons | lucide-react |
| PWA | Web App Manifest, Service Worker |
| Optional backend | Supabase |
| Hosting / automation | Cloudflare Workers, GitHub Actions |

## Run locally

**Requirements:** Node.js 20+ and npm.

```bash
git clone https://github.com/Shiva1368/gem-relay.git
cd gem-relay
npm install
npm run dev
```

Run the automated test suites:

```bash
npm test
```

Run quality checks and create a production build:

```bash
npm run typecheck
npm run lint
npm run build
```

## Project structure

- `src/game/engine.ts` — board operations, matching, gravity, cascades, scoring, and move validation.
- `src/game/campaign.ts` — level definitions, mission goals, star calculation, and local progression.
- `src/hooks/useGemGame.ts` — React state and game-flow orchestration.
- `src/components/` — board, gems, campaign map, HUD, and result screens.
- `src/lib/supabase.ts` — optional online leaderboard client.

## Quality checks

The repository includes separate engine and campaign test suites, TypeScript checking, ESLint, and a GitHub Actions workflow. The latest recorded CI run on 27 December 2026 completed successfully.

## Links

- **Live game:** https://gem-relay.shivastudio.workers.dev/
- **Repository:** https://github.com/Shiva1368/gem-relay
- **Developer:** [Shiva Hoseini](https://github.com/Shiva1368)
