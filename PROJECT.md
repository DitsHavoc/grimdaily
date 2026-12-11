# GrimDaily — project specification
Version: 0.3.0 (prototype; deployment status tracked in Render)

## Purpose
Independent tabletop gaming destination, initially Warhammer 40,000. Combine knowledge, tactics, deduction and progression; avoid becoming just another trivia site. Short daily puzzles, unlimited practice, repeat visits, shareable results. Aim for low-cost operation and eventual advertising or sponsorship revenue.

## Architecture
Static HTML/CSS/JavaScript, separate JSON question bank, GitHub repository DitsHavoc/grimdaily, Render static site with automatic deployments. No backend or paid services initially. UTC daily rotation shared across players. Local storage for daily attempts, wins and streaks; version storage schema before future migrations.

## Current implementation
Four text-first modes: character, unit, weapon and faction. Five progressive clues per puzzle; normalised answers and aliases with conservative typo tolerance (one edit for 5–8 letters, two for 9+; exact matches take precedence; ambiguous matches rejected). Searchable suggestions from the question bank plus a larger candidate catalogue embedded in app.js. Daily and practice modes, local progress, statistics, shareable daily results. Mobile-first layout. 84 puzzles, 21 per mode, plus 197 additional searchable answer candidates. New clues are editorial drafts and require source verification before launch. Daily schedule preserves legacy dates through 11 December 2026; fixed ID rotation starts 12 December 2026 and currently repeats every 21 days. Do not change the existing schedule ID order or modulus; future expansions should use a dated schedule epoch. Practice uses the full bank except the current daily answer. Client-side answers are inspectable; no competitive leaderboard yet.

## Design
Original dark charcoal, antique gold and muted green identity; accessible contrast; mobile-first. No official images, logos or copied rules text. Unofficial fan trivia, no affiliation implied.

## Commercial and legal
Do not enable adverts, sponsorships or affiliate links until commercial IP position is reviewed and owner approves. Use original questions, factual references, independently licensed imagery if added. Privacy and cookie compliance review before analytics/ads. No advertising SDK or third-party tracking in prototype.

## Question schema
Each item: id, mode, answer, aliases (array), clues (five increasingly direct original clues). Keep IDs stable. Add source references and editorial review status before publishing a large bank. Never silently alter existing daily puzzles; preserve dated schedule epochs and introduce new epochs for future expansions.

## Source of truth
Read PROJECT.md, AGENTS.md, ROADMAP.md and CHANGELOG.md, then inspect existing files before any change. GitHub is the canonical source. Update documentation and version with every release.

## Game design direction
Classic game inspirations: Mastermind (Vox Decoder), Battleship (Orbital Strike), Blockbusters (Sector Conquest), Minesweeper (Minefield), Civilization (Galactic Dominion), FTL (Void Expedition), Slay the Spire (Crusade deckbuilding), Wordle (Auspex attribute deduction). These are inspirations, not copies of branding, assets or code. Prioritise gameplay decisions and original graphics using CSS/SVG, tactical boards, cards, maps, progress bars and animations. Each mode should have a clear win/loss condition, a daily challenge, shareable outcomes and replayable training where suitable. Build incrementally, no paid backend until justified.

## Sector Conquest (implemented v0.3.0)
5x5 offset tactical grid with six-neighbour movement. Attack from left edge or adjacent to captured sectors, spend one of ten supply per attack, correct multiple choice captures the sector, wrong answer blocks it. Connect a continuous captured path left to right to win; supply exhaustion or blocked route loses. Date-seeded board and answers; training independent and unlimited. Separate local storage key grimdaily-conquest-v1:DATE, existing quiz saves unchanged. Excludes four current daily quiz answers. Uses existing draft clues, original CSS graphics and no external assets. Daily board schedule currently depends on pool order; freeze a versioned question pool before subsequent expansions to preserve historic boards. Browser verification pending.
