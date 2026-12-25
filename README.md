# Cricket Dynasty V4 — Vercel-ready Visual Edition

Static single-page HTML game. The existing game logic and bundled visual assets remain embedded in `index.html`. No build command or environment variables required.

## Deploy to Vercel
1. Import this folder into a new Vercel project (or push to GitHub and import the repository).
2. Framework preset: **Other**; root directory: repository root.
3. Build command: leave blank; output directory: leave blank (root static file).
4. Deploy. Verify the public URL after deployment.

## Local preview
`python -m http.server 8080` then open `http://localhost:8080`.

## Changes in this packaging pass
- Preserved the existing Visual Edition application and all six inline script bodies byte-for-byte.
- Added keyboard focus visibility, reduced-motion preference, and mobile tap feedback polish.
- Added Vercel configuration with basic response headers.

## Limitations
- No device/GPU, gameplay simulation, or browser-based regression suite executed in this packaging pass.
- The original baseline ZIP was not available for comparison.
- The live deployment URL is not yet verified.
- Embedded visual assets and font licensing should be reviewed before commercial release.
