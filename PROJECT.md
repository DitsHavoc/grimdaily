# GrimDaily — project specification
Version: 0.4.2 (prototype; deployment status tracked in Render)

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


## Model Detective (v0.3.1)
Use real painted miniature photographs or official box art, never generic/AI substitutes. Five progressive zoom, saturation and scanline stages, free-text guessing with existing typo resolver, optional skip, final reveal. Local practice accepts image files and model names/aliases, stays in browser memory (no uploads, no retention after reload); a friend can set up a session. Public daily mode is implemented but disabled until approved photos exist. Catalogue schema: id, answer, aliases, faction, src, source, credit, permission, cropX/cropY. Only publicly cleared photos may enter the approved array; record evidence and commercial scope before enabling monetisation. Official GW product photos and box art are preferred but permission not yet obtained; terms https://www.warhammer-community.com/en-gb/terms-of-use/. Photographer permission alone does not necessarily clear underlying miniature IP. Target 500 verified images eventually, then Retrohammer and Sprue Detective. Keep image data separate from quiz rotation. No changes to existing question data or saved progress. Browser testing pending.

## Reliability (v0.3.2)
Version asset URLs on every release (JS and CSS, not only footer). Optional game initialization is isolated so failures cannot disable daily quizzes. Log actual initialization errors. Suspected v0.3.1 regression was mixed cached assets, not confirmed by browser logs.

## Quiz persistence and UTC rollover (v0.3.3)
Refresh quiz records before daily guesses and on storage events. Keep completed wins and prefer longer incomplete records. Storage keys and puzzle order are unchanged. A date change offers a manual reload to protect in-memory photos. Existing tabs retain their displayed challenge date until reloaded. Local storage provides no atomic locking for simultaneous writes.

## The Ashen Reach (v0.4.0)
Independent campaign module in index.html reads existing daily saves. Monday to Sunday UTC, any daily quiz win or daily Sector Conquest victory secures one sector per date. Three, five and seven days award bronze, silver and gold for the displayed week. No archive UI yet. Select a day to inspect the record. Original inline SVG and CSS motion honour reduced motion and a local grimdaily-motion preference. Keep the campaign optional and the quiz date element in place.

## Sector display (v0.4.2)
The point-up hex layout matches the existing odd-row offsets. SVG links join captured neighbours using the same coordinates as the buttons. Supply lines, scans, capture and result animations respect motion settings. Training and daily runs remain separate. Check newer saved move counts before resolving a daily answer and on storage events. Failed writes retain this tab’s run across training and display a warning. Simultaneous writes are still not atomic.
