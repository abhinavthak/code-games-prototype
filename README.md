# Code Games Prototype

A mobile-web prototype of a coding games app for job seekers: interview-style Python practice, 1v1 battles, courses and jobs.

**Live:** https://abhinavthak.github.io/code-games-prototype/

## What's in it
- **Home feed (new first tab):** a social-style feed personalised by learner stage (Exploring, Current learner, Alumni). Story-style shortcuts at the top push games and features; cards include continue-learning, the learner's upGrad program (current learners), alumni events and referrals (alumni only), a free masterclass (prospects), upGrad's latest YouTube uploads (embedded from the official channel), tips, quests, boss and job nudges, and links to upGrad's official social pages. Each personalised card says why it's shown. Switch stage from the chip on Home or in Profile.
- **Courses (Learn tab → Courses):** courses open fully inside the app. Current learners see their program with progress and "Up next"; modules expand into lectures (in-app player with play/pause, seek, speed and captions; simulated, no real video), readings, quizzes and assignments (file upload, stays on the device). Alumni see the completed program and a certificate. Everyone can browse the sample catalogue; free courses can be started in one tap; paid programs offer "Request a callback". Home feed cards, the My course shortcut and course-deadline notifications all open the course in-app.
- **Bite-size reels (Courses):** a row of vertical reels at the top of Courses opens a full-screen, swipe-up reel player (progress bars, like, save, share). Add upGrad Instagram reel links to `UPGRAD_REELS` in `content.js` and the player embeds the real reels; until then it shows labelled sample bite-size reels.
- **Jobs tab:** rank card (top X%, rating, job-ready score). Roles are open, bespoke (unlocked in the top 10% by rating) or alumni-only. "Apply with my profile" shares rank, job-ready score and interview result (demo).
- **AI mock interview:** chat-style interview with per-answer stars and tips and a final report. Feedback is rule-based (keywords and length) in this prototype; production would use an AI model.
- **AI skill test:** adaptive test that gets harder after correct answers and easier after wrong ones, ending in a level and a per-topic breakdown.
- **Lifecycle messaging (CLM):** rules (streak at risk, win-back, job unlock nudge, boss unlocked, quest reminder, course deadline, alumni event, masterclass) generate personalised notifications on app open. They show as an in-app push banner and in the bell inbox, and as real browser notifications if the learner turns on push in Profile. Profile → Lifecycle messages shows every rule and whether it is active.
- **Learning path:** units of lesson nodes on a winding path, with a START marker, a popup to begin each lesson, locked nodes ahead and a treasure chest at the end of each unit.
- **Mascot:** Bugsy, a friendly bug in nerdy glasses with `{ }` on its shell, guides each exercise and reacts to how you do. Practice bots are "glitch monsters", one per difficulty: Blip (easy), Glitch (medium), Crash (hard) and Kernel (expert).
- **Lessons:** four exercise types: fill-the-blank word tiles, multiple choice, put lines in order, and find the bug. Each answer gets a green or red feedback bar; wrong answers cost a heart and come back at the end of the lesson.
- **Rewards:** XP, streak (with a streak celebration), gems, hearts, daily quests with chests, and a weekly Bronze League.
- **Battles:** 3-round races. Quick match finds an "opponent" in 4–9 seconds: a bot shown as a ranked human player (name, city, rating) with human-like pacing, and the result changes your rating. Practice bots (the glitch monsters) stay clearly labelled and unranked.
- **Switch:** set `MATCH.disguisedBots = false` in `content.js` to go back to the honest flow (search for 15 seconds, then offer a labelled bot). Matches against disguised bots are flagged `ai: true` in saved history for analytics; this is never shown in the UI.
- **Arcade (Play tab):**
  - **Swipe Rush:** 60 seconds of true/false cards. Swipe right for true, left for false (or use the buttons or arrow keys). Combos multiply your score; wrong answers cost 3 s.
  - **Bug Hunt:** 5 buggy programs in 2 minutes. Tap the broken line, then pick the fix. Wrong taps cost 5 s.
- **Tournaments (Play tab):**
  - **City Cup:** weekend points tournament for your city (change city in the tournament hub). Up to 5 matches; win 3 pts, draw 1. Top 3 win prizes and get featured to hiring partners; top 10 qualify for the national finals.
  - **India Code Championship:** the same format nationally, with job-linked rewards.
  - **Private:** create a 4- or 8-player knockout, invite friends, share a CG-XXXX code, or join with a code. Live bracket; ties go to the faster solver. Winning the final gives +100 gems.
  - Tournament matches don't change your ranked rating. Opponents are bots shown as players (see `MATCH.disguisedBots`); leaderboards and prizes are sample data.
- **Boss battles:** each unit ends with a glitch-monster boss instead of a chest. Correct answers deal damage (critical hits under 10 s), wrong or slow answers cost you one of 3 hearts. Beat the boss to unlock the next unit and earn 30 gems.
- **Bug exercises in lessons:** "find the bug" questions are mixed into the regular lessons.
- **PvP timer:** a countdown clock sits between the players in every match and turns orange at 20 s and red (pulsing, with ticks) in the last 10 s.
- **Match report:** after every PvP match: average solve times, first-try solves, wrong submits, a round-by-round breakdown, strong points and weak points by topic and skill, plus a button to practise the weakest unit.
- **Pro track:** every lesson and boss is unlocked from the start.
- **Coding language (asked in onboarding):** Python, JavaScript, Java or C++. The chosen language drives the practice path, Swipe Rush cards, Bug Hunt bugs, boss fights and duels, the Home feed (tip of the day, bug challenge, recommended course for prospects), language-specific jobs, one interview question, the City/National tournament names, reels, and the Profile leaderboard. Switch from the chip in the top bar or in Profile; progress is kept per language. All stages are unlocked (interview prep for job seekers). The beginner Python questions are kept as the quiz bank for course modules.
- **Context-aware Profile (per language):** a league per language (Bronze → Silver → Gold → Platinum → Diamond, from that language's XP) with progress to the next league and a row showing your league in every language; strengths and weak spots by topic and by skill type, built from every answer in lessons, duels, boss fights, the skill test, Bug Hunt and Swipe Rush; and "What to learn next" suggestions that link straight to the right lesson, Bug Hunt, Swipe Rush, reel, course lecture, boss fight, skill test or recommended course. New profiles start with labelled demo history.
- **Profile leaderboard:** ranked by XP in your chosen language, with Friends, your city and India views (sample players and learner counts).

## Notes
- Static HTML, CSS and JS with no build step. Content lives in `content.js`.
- Progress is stored in the browser's localStorage. "Reset demo" is under Me.
- All names, ratings and leaderboards are sample data. There is no real matchmaking: every quick match opponent is a bot. If disguised bots ship in a real product, consider a general disclosure (e.g. "some opponents may be AI") in the terms or FAQ.
