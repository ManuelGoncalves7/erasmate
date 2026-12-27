# Technical decisions

## 1. Split one file into modules

**Before:** the first prototype was one `index.html` with 2,909 lines of styles, data, logic and pages.
**Decision:** split it into modules grouped by responsibility.
**Why:** several people can work at the same time, files are easier to find, and the logic can be tested.
**How we kept it safe:** we opened the old and new versions side by side with the same date and compared the HTML of 96 screens and dialogs. The split changed none of them.

## 2. No framework

**Decision:** plain JavaScript, with functions that return HTML.
**Alternatives:** React or Vue.
**Why:** the prototype already worked this way. A framework would have meant rewriting every page without adding a feature.
**Cost:** each change redraws the whole page, and we must remember to escape user text. This is fine at this size. For a larger product we would choose a framework.

## 3. Vite

**Decision:** use Vite to run and build the app, with Vitest for the tests.
**Why:** it needs almost no configuration, and both tools share the same setup.
**Cost:** the app no longer opens by double-clicking `index.html`.

## 4. No server

**Decision:** save everything in the browser and simulate the other students.
**Why:** the goal is to show and test the idea. It also means mood data never leaves the device.
**Cost:** two real people cannot interact, and clearing the browser deletes the data.

## 5. Rules instead of AI

**Decision:** recommendations and trips follow fixed rules.
**Why:** results are free, instant and the same every time, so we can test and explain them.
**Cost:** quality depends on the activities and tags we wrote.

## 6. Estimate travel from distance

**Before:** each destination had one fixed time and price, measured from Ljubljana, even for students in Lisbon.
**Decision:** calculate an estimate from the distance between the two cities.
**Alternative:** a transport API, which would need a server, a key and possibly payment.
**Cost:** estimates ignore real routes, dates and demand.

## Future work

1. **Accounts and a server:** login with a university email, a database, and real activities shared between students.
2. **Real messages** between students, with ways to block and report.
3. **Moderation and safety** before meeting strangers through the app.
4. **Data protection:** consent and GDPR rules, above all for mood data, which is health-related.
5. **Real data** for transport, events and weather.
6. **Research with students:** interviews and usability tests to check that the features solve the right problems.
