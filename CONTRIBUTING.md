# Contributing

Thanks for your interest in Gem Relay.

## Before opening a pull request

1. Open an issue or discussion first for substantial gameplay or architecture changes.
2. Keep gameplay rules in `src/game/` where practical, separate from React presentation.
3. Preserve keyboard, touch, responsive-layout, and reduced-motion behavior.
4. Do not add credentials, private environment files, production data, or personal information.
5. Keep changes focused and explain any user-visible behavior changes.

## Local setup

Requirements: Node.js 20+ and npm.

```bash
npm ci
npm run dev
```

## Validation

Run the checks before submitting:

```bash
npx --yes tsx src/game/engine.test.ts
npx --yes tsx src/game/campaign.test.ts
npm run typecheck
npm run lint
npm run build
```

## Pull request checklist

- [ ] Explain the problem and the proposed change.
- [ ] Include screenshots or a short recording for visual changes when possible.
- [ ] Add or update tests for gameplay-rule changes.
- [ ] Confirm the production build succeeds.
- [ ] Confirm no secrets or personal data are included.
