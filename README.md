# GrimDaily
Unofficial tabletop trivia prototype.

## Run locally
Run `python -m http.server 8000` in this directory, then open http://localhost:8000. Do not open index.html directly because the question bank is loaded via HTTP.

## Deploy
On Render create a Static Site connected to DitsHavoc/grimdaily, branch main, build command `echo Ready`, publish directory `.`. Enable auto-deploy. No environment variables or paid backend required.

Read PROJECT.md and AGENTS.md before making changes. See ROADMAP.md and CHANGELOG.md for scope and status.
