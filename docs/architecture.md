# Architecture

ERASMATE is a single-page web app written in JavaScript modules and built with Vite. It runs entirely in the browser.

## Layers

```mermaid
flowchart TB
  subgraph interface [Interface]
    app[app: routes, events, theme]
    pages[pages]
    modals[modals]
    components[components]
    actions[actions: clicks and forms]
  end
  subgraph logic [Logic, no interface code]
    services[services: recommendations, trips, budget, calendar]
    state[state: saved data and temporary data]
  end
  subgraph base [Base]
    data[data: example content]
    utils[utils: dates, HTML, helpers]
  end
  storage[(Browser localStorage)]

  interface --> logic
  interface --> base
  services --> state
  logic --> base
  state <--> storage
```

The rule is that **arrows only point down**. Services never import a page or a component, so the logic can be tested without a browser window. `tests/architecture.test.js` fails if someone breaks this rule for `utils`, `data`, `state` or `services`.

## What happens on a click

HTML elements say what they do with a `data-a` attribute, for example `data-a="join"`. One listener for the whole page finds the matching function in `actions/`.

```mermaid
sequenceDiagram
  actor Student
  participant Events as app/events.js
  participant Actions as actions/activities.js
  participant State as state/store.js
  participant Router as app/router.js
  participant Page as pages/discover.js

  Student->>Events: clicks "Join activity"
  Events->>Actions: toggleJoin(id)
  Actions->>State: add the activity
  Actions->>State: save()
  State->>State: write to localStorage
  Actions->>Router: refresh()
  Router->>Page: discoverPage()
  Page-->>Router: HTML with the new state
  Router-->>Student: updated page and message
```

Data always moves in the same direction: **action, state, new page**. Pages never change the saved data; they only show it.

## How a trip is built

```mermaid
flowchart TD
  A[Destination, days, budget, interests, style, date] --> B{Known destination?}
  B -- yes --> C[Use its activities]
  B -- no --> D[Use general activities]
  C --> E[Travel time and price from the student's city]
  D --> E
  E --> F[Give each activity points for shared interests]
  F --> G[Fill each day, starting after arrival]
  G --> H[Add up transport, stay, food and activities]
  H --> I{Over budget?}
  I -- no --> N[Show the trip]
  I -- yes --> J[Use budget style]
  J --> K{Still over?}
  K -- no --> N
  K -- yes --> L[Swap paid activities for free ones]
  L --> M{Still over?}
  M -- no --> N
  M -- yes --> O[Warn and suggest closer destinations]
  O --> N
```

**Travel time and price.** From Ljubljana, the app uses the values stored with each destination. From other cities it calculates the straight-line distance (haversine formula) and estimates:

| Distance | Transport | Return price | One-way time |
| --- | --- | --- | --- |
| Up to 700 km | Bus or train | €10 + €0.07 per km | 0.4 h + 1 h per 75 km |
| Over 700 km | Plane | €40 + €0.04 per km | 3.5 h + 1 h per 750 km |

The formula was adjusted to stay within €12 of the stored Ljubljana prices, and a test checks this. These are estimates, not real fares.

## How activities are recommended

Each activity has tags such as `padel` or `culture`. It gets:

- 2 points for each tag that is one of the student's interests;
- 1 point for each tag suggested by their social or well-being answers;
- 1 extra point each for being free (low budgets) and for matching the preferred group size.

The points become the percentage shown on the card: 52 + 9 per point, kept between 55% and 98%. Activities with no points show no percentage. The rules are simple on purpose, so that we can explain every recommendation.

## Data model

```mermaid
classDiagram
  class AppState {
    boolean onboarded
    string[] joined
    string[] saved
    string[] groups
    Map moods
    Map connections
  }
  class Profile {
    string name
    string city
    string[] interests
    string budget
    string[] social
    string[] wellbeing
  }
  class Activity {
    string id
    string kind
    string title
    string[] tags
    string date
    number cost
    number max
  }
  class Trip {
    string dest
    string date
    number days
    string style
    number match
  }
  class TripDay {
    string label
    string date
  }
  class Costs {
    number transport
    number stay
    number food
    number activities
    number total
  }
  class Student {
    string id
    string name
    string[] interests
    string[] wants
  }
  class Conversation {
    string id
    boolean unread
  }
  class Message {
    string text
    number ts
  }
  class Goal {
    string text
    boolean done
  }
  AppState "1" *-- "1" Profile
  AppState "1" *-- "*" Trip
  AppState "1" *-- "*" Conversation
  AppState "1" *-- "*" Goal
  AppState "1" --> "*" Activity : joined and saved
  AppState "1" --> "*" Student : connections
  Trip "1" *-- "1..*" TripDay
  Trip "1" *-- "1" Costs
  Trip "*" --> "*" Student : want to go
  Conversation "1" *-- "*" Message
  Conversation "*" --> "1..*" Student
```

The app uses plain objects, not classes. The diagram shows their main fields.

## Publishing

`npm run build` creates static files in `dist/`. On every change to `main`, GitHub Actions runs the tests and publishes those files to GitHub Pages.
