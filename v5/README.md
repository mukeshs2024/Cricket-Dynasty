# Cricket Dynasty V5 Gameplay Lab
## Current status
A standalone browser-playable prototype at `v5/preview.html`, separate from the existing `index.html` game. It does **not** replace or modify V4 Rival Duel.

Features: three solo scenarios, four shot decisions, three difficulty levels, deterministic seeded challenges, a UTC daily challenge, device-local statistics, invite URL parsing, and a GitHub-issue feedback form.

Open via a static web server, for example `python3 -m http.server 8080` then `http://localhost:8080/v5/preview.html`. Do not open directly using file:// because ES module imports may be blocked.

Run tests: `node --test v5/*.test.mjs v5/rival-arena/*.test.mjs`.

## Important limitations
- Friend challenges are **asynchronous scenario links**. Each friend plays the same seed, but scores are not independently verified or synchronized.
- Live 1v1 is not functional. It requires an authenticated server-authoritative backend and room transport.
- Feedback opens GitHub issue composition and requires the player to submit it; this is not frictionless anonymous feedback.
- No cloud save or automatic opponent comparison. Solo stats are saved to a new `dynV5SoloLab` key, avoiding V4 save keys.
- This prototype uses simplified chase mechanics; the V4 match engine remains authoritative for existing gameplay.
- Before promoting to production: browser test, balance test, mobile QA, secure backend and a real feedback intake endpoint.

## Deployment
Preview branches should be verified before promotion. Production `main` must remain unchanged until approval.
