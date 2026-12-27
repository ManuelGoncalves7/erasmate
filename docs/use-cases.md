# Use cases and user stories

## Use case diagram

```mermaid
flowchart LR
  student([Erasmus student])
  others([Other students - simulated])
  subgraph ERASMATE
    direction TB
    UC1(Set up profile)
    UC2(Discover activities)
    UC3(Join an activity)
    UC4(Create an activity)
    UC5(Plan a trip)
    UC6(Share a trip)
    UC7(Connect and chat)
    UC8(Check in on mood)
    UC9(Find support)
    UC10(Organise the week)
  end
  student --- UC1 & UC2 & UC4 & UC5 & UC7 & UC8 & UC9 & UC10
  UC3 -. extends .-> UC2
  UC6 -. extends .-> UC5
  UC7 --- others
```

## UC5: Plan a trip

| | |
| --- | --- |
| **Actor** | Erasmus student |
| **Goal** | Get a day-by-day plan that fits their interests and budget |
| **Before** | The student has finished the questionnaire |
| **After** | The itinerary is shown and can be saved, shared or used to start a group |

**Main flow**

1. The student opens the Travel Planner. The form is filled in from their profile, and a first plan is ready.
2. The student changes destination, date, duration, budget, comfort or interests.
3. The system calculates travel time and cost from the student's city.
4. The system picks activities that match the interests and builds each day.
5. The system shows the new itinerary, the costs and students who want to go too.
6. The student saves the trip, which appears in My Erasmus.

**Alternative flows**

- **2a. Other destination:** the student types a city. If the system knows it, it uses its data. If not, it uses general suggestions and says that travel time varies.
- **4a. Over budget:** the system switches to budget style, then swaps paid activities for free ones. If it still costs too much, it says so and suggests closer destinations.
- **4b. Long journey for a day trip:** the system warns the student and suggests a weekend.

## UC4: Create an activity

| | |
| --- | --- |
| **Actor** | Erasmus student |
| **Goal** | Organise something and find people to join |
| **After** | The activity is in the feed, in Discover and in the student's calendar |

**Main flow**

1. The student chooses *Create activity*.
2. The student fills in name, category, place, date, time, cost and maximum number of people.
3. The system publishes the activity and adds it to the student's plans.

**Alternative flow**

- **2a. Missing information:** the system marks the required fields and does not publish.

## UC8: Check in on mood

| | |
| --- | --- |
| **Actor** | Erasmus student |
| **Goal** | Notice how they have been feeling, in private |
| **After** | The mood is saved on the device only |

**Main flow**

1. The student chooses one of five moods.
2. The system saves it and shows a supportive message.
3. The system adds the mood to the last seven days.

**Alternative flows**

- **1a. Second check-in on the same day:** the new mood replaces the previous one.
- **2a. Okay, low or stressed:** the system also suggests an easy plan or, for low and stressed, someone to talk to.

## User stories

| ID | Story | Accepted when |
| --- | --- | --- |
| US1 | As a new student, I want to say what I like, so that I only see relevant plans | At least one interest is needed to continue; recommendations change with my answers |
| US2 | As a student on a budget, I want to know what a trip costs, so that I can decide if I can go | I see transport, stay, food and activities, and the total is their sum |
| US3 | As a student in any city, I want realistic travel times, so that my plan is possible | Time and cost depend on my city, and activities start after I arrive |
| US4 | As a sporty student, I want to find a team, so that I can play every week | I can filter by Sports, see free spots and join |
| US5 | As an organiser, I want to publish an activity, so that others can join | It appears in the feed, in Discover and in my calendar |
| US6 | As a student who feels homesick, I want a private check-in, so that I can notice my mood | Only I can see it, and I am shown where to find help |
| US7 | As a traveller, I want to send my plan to friends, so that we can go together | The link opens the planner with the same trip |
| US8 | As a busy student, I want all my plans in one calendar, so that I do not double-book | Activities, trips and personal plans appear in the same week |
