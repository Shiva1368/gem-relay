# Security Policy

## Supported version

Security fixes are applied to the latest maintained version on the default branch.

## Reporting a vulnerability

Please do not publish exploitable details in a public issue or pull request.

Use GitHub's private vulnerability reporting feature for this repository if it is enabled. Otherwise, contact the repository owner privately through their GitHub profile:

https://github.com/Shiva1368

Include the affected file or component, the impact, and concise reproduction steps. Please allow reasonable time for investigation before public disclosure.

## Scope and security notes

- Never commit `.env` files, API secrets, service-role keys, private keys, access tokens, or production credentials.
- The Supabase browser anon key is not a secret, but it must only be used with correctly configured Row Level Security.
- The optional leaderboard is anonymous and public. Submitted nicknames and scores can be viewed by other players; it is not an anti-cheat system.
- Do not submit real personal information to the leaderboard.
