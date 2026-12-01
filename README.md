# Code Games Prototype

A mobile-web prototype of a coding games app for job seekers: interview-style Python practice, 1v1 battles, courses and jobs.

**Live:** https://abhinavthak.github.io/code-games-prototype/

## What's in it
Five tabs, following the product structure:

| Tab | Purpose | Features |
|---|---|---|
| **Home** | What's happening | Daily challenge (one match a day keeps the streak) · Continue learning · Skills in demand (what employers want, with your accuracy marked) · What's new (AI, tech, product explainers + upGrad YouTube) · Friends' activity and challenges waiting |
| **Learn** | Build the skill | Skill path that starts from your gaps · Practice: streaks and XP, AI recap of your last match, reels from upGrad and Unacademy educators, gamified activities (Spot the bug, Quick-fire round, Scenario puzzles) · Courses (in-app lecture player, readings, quizzes, assignments) |
| **Play** | Test the skill | 1v1 live and rated match · Play the bot (Glitch, Crash, Kernel) · Challenge friends (live, or beat my score within 24 h) · Tournaments (college vs college, company vs company, City Cup, India Championship, private knockouts) · Match result with rating change, XP, match report and a share card |
| **Profile** | Show the skill | Skill map (radar, strengths and gaps) · A rating per skill that moves with every answer · League per language · What to learn next · Leaderboards (friends, college, India) · Badges · Share to LinkedIn and Instagram |
| **Jobs** | Use the skill | Job search (roles shown as Internshala listings, matched to skills and rating) · Resume builder (from profile and badges; download as PDF via print) · AI mock interviews for the role you apply to · AI skill test · Go deeper with upGrad (matched programmes; counsellor request creates a OneCRM lead, simulated) |

Also: onboarding asks the coding language (Python, JavaScript, Java, C++) and everything follows it; learner stage (exploring, current learner, alumni) personalises Home and lifecycle notifications (push banner, inbox, optional browser push); mascot Bugsy and glitch-monster bots.

## Notes
- Static HTML, CSS and JS with no build step. Content lives in `content.js`.
- Progress is stored in the browser's localStorage. "Reset demo" is under Me.
- All names, ratings and leaderboards are sample data. There is no real matchmaking: every quick match opponent is a bot. If disguised bots ship in a real product, consider a general disclosure (e.g. "some opponents may be AI") in the terms or FAQ.
