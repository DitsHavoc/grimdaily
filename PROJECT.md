# GrimDaily — project specification
Version: 0.1.1 (prototype; deployment status tracked in Render)

## Purpose
Independent tabletop trivia site, initially Warhammer 40,000. Short daily puzzles, unlimited practice, repeat visits, shareable results. Aim for low-cost operation and eventual advertising or sponsorship revenue.

## Architecture
Static HTML/CSS/JavaScript, separate JSON question bank, GitHub repository DitsHavoc/grimdaily, Render static site with automatic deployments. No backend or paid services initially. UTC daily rotation shared across players. Local storage for daily attempts, wins and streaks; version storage schema before future migrations.

## Current implementation
Four text-first modes: character, unit, weapon and faction. Five progressive clues per puzzle; normalised answers and aliases with conservative typo tolerance (one edit for 5–8 letters, two for 9+; exact matches take precedence; ambiguous matches rejected). Searchable suggestions from the mode's question bank. Daily and practice modes, local progress, statistics, shareable daily results. Mobile-first layout. Starter question bank is small and requires editorial verification before launch. Daily rotation repeats when bank is exhausted. Client-side answers are inspectable; no competitive leaderboard yet.

## Design
Original dark charcoal, antique gold and muted green identity; accessible contrast; mobile-first. No official images, logos or copied rules text. Unofficial fan trivia, no affiliation implied.

## Commercial and legal
Do not enable adverts, sponsorships or affiliate links until commercial IP position is reviewed and owner approves. Use original questions, factual references, independently licensed imagery if added. Privacy and cookie compliance review before analytics/ads. No advertising SDK or third-party tracking in prototype.

## Question schema
Each item: id, mode, answer, aliases (array), clues (five increasingly direct original clues). Keep IDs stable. Add source references and editorial review status before publishing a large bank. Never silently alter existing daily puzzles; introduce a versioned schedule before public launch.

## Source of truth
Read PROJECT.md, AGENTS.md, ROADMAP.md and CHANGELOG.md, then inspect existing files before any change. GitHub is the canonical source. Update documentation and version with every release.