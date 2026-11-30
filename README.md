# Code Games Prototype

A mobile-web prototype of a coding games app with three tracks and 1v1 battles.

**Live:** https://abhinavthak.github.io/code-games-prototype/

## What's in it
- **Learning path:** units of lesson nodes on a winding path, with a START marker, a popup to begin each lesson, locked nodes ahead and a treasure chest at the end of each unit.
- **Mascot:** Bugsy, a friendly bug in nerdy glasses with `{ }` on its shell, guides each exercise and reacts to how you do. Practice bots are "glitch monsters", one per difficulty: Blip (easy), Glitch (medium), Crash (hard) and Kernel (expert).
- **Lessons:** four exercise types: fill-the-blank word tiles, multiple choice, put lines in order, and robot block puzzles (Explorer). Each answer gets a green or red feedback bar; wrong answers cost a heart and come back at the end of the lesson.
- **Rewards:** XP, streak (with a streak celebration), gems, hearts, daily quests with chests, and a weekly Bronze League.
- **Battles:** 3-round races. Quick match searches for 15 seconds, then offers a labelled practice bot (unranked). Explorer players only face bots.
- **Tracks:** Explorer (school kids), Builder (college), Pro (job seekers). Switch from the top-left chip.

## Notes
- Static HTML, CSS and JS with no build step. Content lives in `content.js`.
- Progress is stored in the browser's localStorage. "Reset demo" is under Me.
- All names, ratings and leaderboards are sample data. There is no real matchmaking: every quick match falls back to a bot.
