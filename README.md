# ERASMATE

A web app that helps Erasmus students plan trips, meet people and look after their well-being, all in one place.

Software Engineering course project, by a team of 6 Erasmus students.

**[Open the app](https://manuelgoncalves7.github.io/erasmate/)**

![Dashboard with the forecast, a trip idea, the next days, the budget and real events](docs/images/dashboard.jpg)

## What it does

| Area | Features |
| --- | --- |
| **Personalised planner** | 22 host cities, onboarding questionnaire, recommendations with a match percentage, day-by-day itineraries for 22 destinations |
| **Social community** | Activities to join or create, groups, feed, student profiles and chat |
| **Well-being** | Private mood check-ins, weekly goals, gentle suggestions and where to find support |
| **My Erasmus** | Calendar of the next seven days, saved plans and export to a calendar app |

| Travel planner | Well-being |
| --- | --- |
| ![Trip to a city with costs and itinerary](docs/images/planner.jpg) | ![Mood check-in and the last seven days](docs/images/wellbeing.jpg) |

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run dev
```

Open the address shown in the terminal. Opening `index.html` directly does not work, because the app is made of modules that need a server.

| Command | What it does |
| --- | --- |
| `npm test` | Runs the automated tests |
| `npm run lint` | Looks for mistakes in the code |
| `npm run format` | Formats the code |
| `npm run build` | Creates the final version in `dist/` |
| `npm run preview` | Opens the final version locally |

## How the code is organised

```
src/
  data/        cities, students, activities, destinations
  state/       what the student has done, saved in the browser
  services/    recommendations, trips, budget, calendar, search
  components/  cards, avatars, dialogs, notifications
  modals/      content of each dialog
  pages/       one file per page
  actions/     what happens on each click or form
  app/         routes, events and theme
  styles/      one file per part of the interface
  utils/       dates, HTML and small helpers
public/images/ photos
tests/         automated tests
docs/          project documentation
```

## Documentation

- [Requirements](docs/requirements.md): what the system must do, and which code and tests cover it
- [Use cases and user stories](docs/use-cases.md)
- [Architecture](docs/architecture.md): layers, data model and main flows, with diagrams
- [Technical decisions](docs/decisions.md): what we chose and why
- [Design](docs/design.md): how we simplified the dashboard and the two skills we used
- [Data sources](docs/data-sources.md): where prices, dates, distances and photos come from
- [Testing](docs/testing.md)
- [Demo script](docs/demo-script.md)

## This is a prototype

There is no server and no login. Cities, places, events and weather are real. Students, their activities and chat replies are invented, and travel costs are estimates. [Data sources](docs/data-sources.md) lists what is what. Everything you do is saved only in your browser. [Future work](docs/decisions.md#future-work) explains what a real product would need.

## How to contribute

1. Update `main` with `git pull`, then create a branch: `git checkout -b feature/short-description`.
2. Make your changes. Run `npm run format`, `npm run lint` and `npm test`.
3. Commit, push the branch and open a pull request. The same checks run on GitHub.
4. Merge into `main` after a teammate reviews it.

## Photos

Authors and licenses are in [Data sources](docs/data-sources.md#photo-credits).
