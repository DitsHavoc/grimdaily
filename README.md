# GrimDaily
Unofficial tabletop games prototype v0.4.0. Daily quizzes, Sector Conquest and private Model Detective practice. Public photos await permission.

## Regression checks
On desktop and mobile open two tabs before playing. Win different daily quizzes in sequence and reload both. Both wins should remain. Check practice leaves totals unchanged. At UTC midnight verify the new day link appears within 30 seconds in an active tab and only reloads on request.

## Run locally
Run `python -m http.server 8000` in this directory, then open http://localhost:8000. Do not open index.html directly because the question bank is loaded via HTTP.

## Deploy
On Render create a Static Site connected to DitsHavoc/grimdaily, branch main, build command `echo Ready`, publish directory `.`. Enable auto-deploy. No environment variables or paid backend required.

Read PROJECT.md and AGENTS.md before making changes. See ROADMAP.md and CHANGELOG.md for scope and status.

Check the weekly campaign on Monday UTC, verify previous wins count once per date and practice never advances the map. Test Pause motion across reloads and system reduced motion. Deploy orbit.svg and campaign.js with the existing static assets.
