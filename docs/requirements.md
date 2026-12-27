# Requirements

## Purpose

Erasmus students use separate tools to plan trips, find people and get support. ERASMATE brings these together and adapts them to each student's city, interests and budget.

**Main user:** a student on, or about to start, an Erasmus exchange.

**Scope of this version:** a working prototype that runs in the browser. Cities, places and events are real; other students are simulated.

Priorities follow MoSCoW: **Must**, **Should**, **Could**.

## Functional requirements

| ID | The system must let the student... | Priority | Status | Code |
| --- | --- | --- | --- | --- |
| FR1 | Answer a questionnaire about city, interests, budget, social style and well-being | Must | Done | `pages/onboarding.js` |
| FR2 | See activities recommended by interests, with a match percentage | Must | Done | `services/recommendations.js` |
| FR3 | Search and filter activities, events and places | Must | Done | `pages/discover.js`, `services/search.js` |
| FR4 | Join, leave and save activities | Must | Done | `actions/activities.js` |
| FR5 | Generate a trip itinerary from destination, duration, budget, interests and style | Must | Done | `services/travel.js` |
| FR6 | See the estimated cost of a trip, split by category | Must | Done | `services/travel.js`, `services/transport.js` |
| FR7 | Create an activity and publish it in the feed | Must | Done | `actions/forms.js` |
| FR8 | See students with shared interests and connect with them | Must | Simulated | `actions/connections.js` |
| FR9 | Exchange messages with students and groups | Should | Simulated | `actions/chat.js` |
| FR10 | Record a daily mood and see the last seven days | Must | Done | `components/mood.js`, `pages/wellbeing.js` |
| FR11 | Set and complete weekly well-being goals | Should | Done | `pages/wellbeing.js` |
| FR12 | Find professional support and emergency contacts | Must | Done | `pages/wellbeing.js` |
| FR13 | See joined activities, trips and personal plans in a weekly calendar | Should | Done | `services/calendar.js` |
| FR14 | Compare planned spending with the monthly budget | Should | Done | `services/budget.js` |
| FR15 | Share a trip with a link that opens the same plan | Could | Done | `services/trip-link.js` |
| FR16 | Export activities and trips to a calendar app (.ics) | Could | Done | `services/calendar.js` |
| FR17 | Export or delete all personal data | Should | Done | `actions/profile-handlers.js` |
| FR18 | See the current weather in their city | Could | Done | `services/weather.js` |

*Simulated* means the student can use the feature, but the other side is automatic because there is no server.

## Non-functional requirements

| ID | Requirement | How it is met |
| --- | --- | --- |
| NFR1 | **Privacy:** mood data never leaves the device | State is stored only in `localStorage`. The app has no server; its only data request sends the coordinates of the city to a weather service |
| NFR2 | **Safety:** the app does not replace professional help | The well-being page shows a disclaimer, support services and the 112 number |
| NFR3 | **Security:** text typed by users cannot run as code | Text is escaped before it is shown; shared links are validated |
| NFR4 | **Responsive:** usable on phone, tablet and computer | Layouts checked at 390, 820 and 1440 pixels wide |
| NFR5 | **Accessibility:** usable with a keyboard and reduced motion | Native buttons and labels, focus kept in dialogs and after clicks, and support for the reduced motion setting. Checked with axe in light and dark mode, but not with real users |
| NFR6 | **Maintainability:** logic does not depend on the interface | Layer rules checked by an automated test |
| NFR7 | **Reliability:** damaged saved data does not stop the app | The app starts with a clean state |
| NFR8 | **Honest data:** the student knows what is real | Official prices link to their source, estimates say "About", and example activities are labelled |

## Which tests cover which requirements

| Requirements | Tests |
| --- | --- |
| FR1, FR3 (page only), FR7, NFR3 | `tests/app.test.js` |
| FR2, FR8 (ranking), FR14 | `tests/recommendations.test.js` |
| FR5, FR6 | `tests/travel.test.js`, `tests/transport.test.js` |
| FR13, FR16, NFR3, NFR7 | `tests/state.test.js` |
| FR15, NFR3 | `tests/trip-link.test.js` |
| NFR6 | `tests/architecture.test.js` |
| NFR8 | `tests/data.test.js` |

The remaining requirements were checked by using the app.
