# Demo script

About 6 minutes. Practise it once before the presentation.

## Before you start

- Open the app and go to **Profile & Settings → Reset demo** to start clean.
- Set the browser zoom to 100% and close other tabs.
- Have `npm run dev` ready in case the internet fails.

## Script

| Time | Show | Say |
| --- | --- | --- |
| 0:00 | Welcome screen | Erasmus students use many separate tools to travel, meet people and get help. ERASMATE joins them. |
| 0:30 | Questionnaire: search for **Prague**, then choose interests and a budget | The photo follows each answer. These answers drive everything that comes next. |
| 1:15 | Dashboard | One trip idea, the next days, a check-in, the budget and real events. The weather is live. Press *Another idea*. |
| 2:00 | Travel Planner: **Vienna**, weekend, €100 to €200 | The plan starts after arrival. *Price source* opens the official page. |
| 3:00 | Change the city to **Lisbon** and choose Vienna again | Now it is a flight, and time and cost change. |
| 3:30 | Community: create an activity | It appears in the feed, in Discover and in the calendar. |
| 4:15 | Well-being: check in as **Low** | The mood stays on the device, and the app points to real support. |
| 4:45 | GitHub: folders, pull requests, tests | We split one 2,909-line file into modules and added automated tests. |
| 5:30 | Architecture diagram | Logic does not depend on the interface, and a test protects that rule. |

## Questions you may get

**Is the data real?**
Places, events, weather and prices with a source link are real. Students and their activities are invented, and travel costs are estimates. See [Data sources](data-sources.md).

**Why no server?**
The goal was to test the idea. A server, accounts and moderation are the first steps of future work.

**How do recommendations work?**
Two points for each shared interest, one for related answers, and small bonuses for budget and group size. The details are in [Architecture](architecture.md#how-activities-are-recommended).

**Is it safe for mental health?**
It does not diagnose. It offers a private check-in, and shows support services and the 112 number.

**Did you use AI tools?**
Yes. [Design](design.md) explains two skills we used for the dashboard, what they suggested and what we rejected.

**What was the hardest part?**
Splitting the prototype without breaking it. We compared 96 screens and dialogs before and after.
