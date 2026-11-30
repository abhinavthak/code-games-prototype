# Code Games Prototype

A mobile-web prototype of a coding games app with three tracks and 1v1 battles.

**Live:** https://abhinavthak.github.io/code-games-prototype/

## What's in it
- **Onboarding:** pick a goal: Explorer (school kids), Builder (college) or Pro (job seekers).
- **Five tabs:** Home, Learn, Battle, Ranks, Me.
- **Playable levels:**
  - Explorer: block-based robot puzzles on a 5×5 grid
  - Builder: fill-the-gap Python using a code keyboard
  - Pro: predict-the-output, debugging and complexity questions (dark theme)
- **Battles:** 3-round duels with a 90-second round timer. Quick match searches for 15 seconds, then offers a labelled practice bot (unranked). Explorer players only face bots.
- **Result:** rounds summary, XP, and an alternative solution to compare.

## Notes
- Static HTML, CSS and JS with no build step. Content lives in `content.js`.
- Progress is stored in the browser's localStorage. "Reset demo" is under Me.
- All names, ratings and leaderboards are sample data. There is no real matchmaking: every quick match falls back to a bot.
