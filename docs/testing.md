# Testing

Run the tests with `npm test`. There are 77 tests in 11 files and they take a few seconds.

| File | What it checks |
| --- | --- |
| `dates.test.js` | Weeks, months, clock changes and labels such as "Tomorrow" |
| `transport.test.js` | Road data, and time and price from each city |
| `travel.test.js` | Every combination of destination, duration, budget and style, plus special cases |
| `recommendations.test.js` | Points, order and monthly budget |
| `data.test.js` | Every city, place, destination, photo, price source and event is complete |
| `backgrounds.test.js` | Every city and answer of the questionnaire has its own photo, in the sizes it needs |
| `weather.test.js` | One request for each city, and nothing breaks without a connection |
| `trip-link.test.js` | Shared links, including changed or invalid ones |
| `state.test.js` | Saving, damaged data, the calendar, .ics export and escaping of user text |
| `architecture.test.js` | Logic never depends on the interface |
| `app.test.js` | One student from the first screen to creating an activity and planning a trip, including keyboard focus |

The tests use a fixed date (6 October 2026), so they give the same result on any day.

## Checks on GitHub

Every pull request runs the linter, the format check, the tests and the build.

## Checks in a real browser

Before this version we also opened the app in Microsoft Edge:

- all pages at 390 and 820 pixels wide, with no content wider than the screen;
- more than 390 buttons and links clicked automatically, with no errors;
- all 22 host cities, one by one, to confirm that each has places and events;
- an accessibility check with axe, with no problems left (see [Design](design.md));
- a shared link opened by a new student, who lands on the right trip after the questionnaire;
- a link with malicious code, which was shown as text and did not run.

These checks were done once and are not part of `npm test`.

## Problems found and fixed

| Problem | Fix |
| --- | --- |
| Transport cost and time did not change with the city | Estimate from the distance |
| Activities started at 12:00 even after a 7-hour journey | The day starts after arrival |
| Changing the date of a group trip kept the old days in the itinerary | The itinerary moves with the date |
| Leaving the planner right after asking for a trip caused an error | The app checks that the page is still open |
| On phones, the post box was wider than the screen and the profile name was over the photo | Layout corrected |

## Not covered

- Other browsers, such as Firefox and Safari
- An accessibility review with real users
- Tests with real students
