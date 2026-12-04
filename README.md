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

**Job Agent (Plus).** In Jobs, a 5-step setup collects details about you (experience, city, work mode, notice period, salary), target roles and locations, a LinkedIn connection (simulated import), your resume (Code Games resume or upload), and rules (applications per day, minimum match, ask-before-applying) plus explicit consent. The agent dashboard shows status, stats, a waiting-for-your-OK queue, applications with live status (Applied → Viewed → Shortlisted → Interview), an activity log, and a shortcut to an AI mock interview when you land one. Prototype: LinkedIn and applications are simulated and nothing leaves the device.

**AI mock interviews hub.** Technical round (Free: 1 try; Plus: unlimited) plus Plus-only rounds: **Stress interview** (45-second timer per answer, interruptions and push-back, Composure score), **Culture-fit round** (teamwork, conflict and feedback stories, STAR-structure score) and **Persona interviewer** (choose Priya the friendly HR partner, Arjun the strict tech lead, Meera the startup founder or Vikram the big-tech bar raiser, each with their own questions and tone). Each ends with an overall score, dimension scores, per-question feedback and a focus area. Opens from Jobs, from each job card (tailored to that role) and from Job Agent interview invites.

**Exclusive networking events (Plus).** Hiring mixers, meetups, workshops, tech talks and hackathons across India (and online), your city first, with city filters. Event pages show date, venue, spots left, agenda, speakers and who's going. RSVP is Plus-only and gives a ticket with a QR code, an .ics Add to calendar file and cancel. Entry points: Home (Exclusive events + Events story) and Jobs (Networking events).

**Invite friends with contact sync.** Sync phone contacts (uses the browser Contact Picker where supported, otherwise sample contacts), Instagram and Facebook (simulated), each behind a permission step. Friends already on the app show Challenge; others have one-tap Invite and Invite all. Share your invite link and code via WhatsApp, Instagram, Facebook or copy. Rewards: +5 gems per invite (up to 50 a day) and milestones as friends join: 1 → 100 gems, 3 → 7 days of Plus, 5 → 1 month of Plus, 10 → Connector badge + event pass. Entry points: Home, Profile and Friend challenges. Contacts stay on the device; joins are simulated.

**Free and Plus tiers.** Plus (proposal: ₹199/month or ₹1,499/year, 7-day free trial) unlocks unlimited hearts and rated matches (Free: 3 a day), the full AI recap, unlimited AI mock interviews (Free: 1 to try), the AI skill test, scenario puzzles, per-skill ratings and the learning plan, resume PDF download, bespoke job applications, and creating private and playing team tournaments. Locked features show a PLUS tag or an unlock card; tapping opens an upgrade sheet, and there's a full Free vs Plus comparison and a membership card in Profile. The split and prices live in `PLUS` and `PLUS_FEATURES` in `content.js` (delete an entry to make it free). Demo: the trial just switches the prototype to Plus; no payment is taken.

Also: onboarding asks the coding language (Python, JavaScript, Java, C++) and everything follows it; learner stage (exploring, current learner, alumni) personalises Home and lifecycle notifications (push banner, inbox, optional browser push); mascot Bugsy and glitch-monster bots.

## Notes
- Static HTML, CSS and JS with no build step. Content lives in `content.js`.
- Progress is stored in the browser's localStorage. "Reset demo" is under Me.
- All names, ratings and leaderboards are sample data. There is no real matchmaking: every quick match opponent is a bot. If disguised bots ship in a real product, consider a general disclosure (e.g. "some opponents may be AI") in the terms or FAQ.
