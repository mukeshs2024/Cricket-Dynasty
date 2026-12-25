# Rival Arena — Milestone 1
This is a **non-production, standalone protocol prototype**. Existing V4 index.html and Rival Duel remain untouched.
Run: `node --test v5/rival-arena/rival-core.test.mjs`.
Includes asynchronous challenge lifecycle, deterministic settings, invite links, score comparisons, and live-action message validation.
**Not yet live multiplayer:** no backend, room synchronization, identity verification, anti-cheat, server-authoritative scoring, or browser UI. Never trust scores submitted by an untrusted browser. Next: build secured backend, persistence, and room synchronization, then integrate UI behind a feature flag.
