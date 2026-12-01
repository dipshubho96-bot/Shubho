# My Charts — Cloudflare Pages edition

## Included changes
- Cloudflare Pages Functions provide same-origin `/api/chart` (historical/quote candles) and `/api/search` (symbol autocomplete) relays to Yahoo Finance.
- Removed browser-side public CORS proxy chaining.
- Kept existing watchlists, indicators, cached data and saved drawings.
- OHLC / percentage-change display can be toggled in Indicators.
- Drawing tools support both drag-to-draw and two-tap placement on touch screens; H-Line and Eraser are tap actions.
- Drawing overlay is limited to the candle plot area and does not cover the right price scale.
- Price-axis drag scaling is enabled in Lightweight Charts; chart-level vertical touch scrolling is disabled so a vertical gesture is less likely to be consumed as chart panning. Price zoom buttons remain available.

## Market-data limitations
Yahoo Finance endpoints are unofficial. Quotes and candles may be delayed, incomplete, rate-limited, or unavailable, and the provider can change its endpoints without notice. The 15-second app refresh is a polling interval, not a guarantee of a new exchange quote every 15 seconds. This is not a guaranteed real-time NSE feed.

## Deploy to Cloudflare Pages (recommended: Git integration)
Cloudflare Pages Direct Upload does not deploy a `functions/` directory. Use Git integration so both API functions are deployed.

1. Download and extract this ZIP.
2. Create a new GitHub repository (private is fine).
3. Upload the *contents* of this folder to the repository root. The root must contain `index.html`, `_redirects`, and the `functions/` folder.
4. In Cloudflare Dashboard, open **Workers & Pages → Create application → Pages → Connect to Git** and connect the repository.
5. Select **None** as framework preset. Leave the build command blank. Set build output directory to `.` (the repository root).
6. Deploy. Cloudflare should discover `functions/api/chart.js` and `functions/api/search.js` and route them to `/api/chart` and `/api/search`.

Cloudflare's Git-connected Pages deploys when you push a commit. Non-production branches can be used for preview deployments.

## Verify before using
After deployment, open these URLs (replace the host with your Pages domain):
- `/api/chart?symbol=%5ENSEI&interval=1d&range=5d` — should return JSON containing `chart.result`.
- `/api/search?q=RELIANCE` — should return JSON with a `quotes` array.

If Yahoo blocks the request, the API may return an error or empty result; this is an upstream limitation, not a chart-rendering issue.

## Local use
Opening `index.html` as `file://` will not run Cloudflare Pages Functions. Use `wrangler pages dev .` from this folder (with Wrangler installed) to test the site and `/api/*` functions locally.

## Mobile drawing / price-axis checks
- Select Trend / Ray / Box / Fib. Either drag between two points or tap a start point then an end point.
- H-Line: select it and tap once. Eraser: select it and tap a drawing.
- Press Escape to cancel a pending drawing.
- Drag vertically on the right-side price labels to scale the price axis. Double-tap/double-click the axis to reset if supported by the browser.
