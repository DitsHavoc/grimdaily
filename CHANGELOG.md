# Changelog
## 0.4.2 — 2026-12-12
- Added tactical terrain, hex coordinates, animated supply links, low supply colour, capture and outcome effects. Board rules and daily seeds unchanged.
- Protected newer daily moves from stale tabs and retained in-memory progress during storage failures.
- Simulated victories, blocked routes, training isolation, stale answers, failed storage, reloads, UTC rollover, quiz rotation and weekly medals. Mobile visual checks pending.
## 0.4.1 — 2026-12-12
- Embedded the orbital SVG and independent campaign module after live checks showed missing campaign assets.
## 0.4.0 — 2026-12-12
- Added The Ashen Reach, a seven-day campaign derived from existing quiz and Conquest wins. No migration.
- Original planet and animated orbital display, selectable sectors, weekly medals, clue and sector feedback, saved pause control and reduced motion support.
- Node simulations covered medals, Monday reset, motion preference, quiz rotation, persistence and practice. Mobile rendering requires device verification.
## 0.3.3 — 2026-12-12
- Fixed stale tabs overwriting other quiz wins on sequential guesses. Keep save warnings visible after rendering.
- Added a UTC date change prompt and corrected singular clue wording.
- Simulated two tabs, reload, rollover, older markup, practice isolation and all 84 daily answers in Node. Mobile visual QA pending.
## 0.3.2 — 2026-12-11
- Corrected stale JS/CSS version query strings and isolated optional game initialization from core quiz error handling.
- Added diagnostic console errors. Existing progress unchanged.
- Browser verification pending.

## 0.3.1 — 2026-12-11
- Added Model Detective progressive photo scans, typo-tolerant guesses and private local practice.
- Public daily image mode remains disabled until approved images are available; no official images copied or hotlinked.
- Updated project documentation and roadmap. Browser verification pending.

## 0.3.0 — 2026-12-11
- Added Sector Conquest: daily 5x5 tactical territory game, training, supply, multiple-choice encounters and shareable results.
- Added original graphical board and game selector; preserved four quiz modes and their saved progress.
- Documented long-term classic-game-inspired design direction.
- Browser testing pending.

## 0.2.0 — 2026-12-11
- Expanded to 84 puzzles (21 per mode) and 197 extra answer candidates.
- Preserved existing daily schedule through 11 December, new fixed ID schedule from 12 December.
- Practice excludes current daily answer and cycles independently.
- New clues are drafts; editorial and browser verification outstanding.

## 0.1.1 — 2026-12-11
- Accept minor spelling mistakes and adjacent letter swaps, including aliases.
- Add searchable answer suggestions without changing saved progress or puzzle rotation.
- Reject ambiguous fuzzy matches; exact known answers take precedence.
- Browser testing pending.

## 0.1.0 — 2026-12-11
- Created static prototype and project documentation.
- Added starter question bank and four progressive clue modes.
- Added daily and practice sessions, local progress, sharing and streaks.
- Not yet deployed; starter questions need independent editorial review.