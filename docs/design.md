# Design

## Two skills we used

We redesigned the dashboard with two open-source skills. A skill is a set of written instructions, sometimes with scripts, that an AI coding assistant reads before working on a task.

| Skill | What it is | How we used it |
| --- | --- | --- |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) 2.15 (MIT) | A searchable library of interface styles, palettes and usability rules | To choose a direction and as a checklist for contrast, touch size and responsive layout |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) 2.6 (MIT) | Rules to avoid pages that look generic or made by AI | To decide what to remove and to rewrite the text |

They run on the developer's computer. They are not part of the app and it does not depend on them.

## What the skills suggested and what we decided

- **Minimalism with a lot of space:** accepted.
- **New orange palette and Fira Code font:** rejected. ERASMATE already has an identity, and changing it would not make the dashboard clearer.
- **Scroll animations:** rejected. A dashboard should answer quickly.
- **No decorative labels, badges or repeated information:** accepted.

## What changed on the dashboard

We did it in two rounds. First we removed too much, and the page felt empty. Then we added back only information that helps the student decide something.

| First version | Now |
| --- | --- |
| Large photo under a dark gradient, with figure boxes and a match percentage | Photo beside the text: price, travel time, what the plan includes and who wants to go |
| Fixed example weather | Real weather and a forecast for the next days |
| Seven day columns, many of them empty | A short list of the next 7 days |
| Budget shown as a total, three boxes and a sum | How much is left, and what it was used for |
| No real events or places | The next real events, and places with their price |
| Purple box asking to "tune" recommendations | One plain button: "Change my answers" |
| People to meet and "Picked for you" | Removed. They are in Community and Discover |

On phones, the bottom menu has five entries instead of six, so the text is readable. My Erasmus and Profile open from the top bar.

We also removed the long dashes from the text of the whole app and wrote shorter sentences.

## What changed on the other pages

| Skill | Advice | What we did |
| --- | --- | --- |
| UI/UX Pro Max | Text contrast of at least 4.5 to 1 | Darkened greys, greens and avatar colors |
| UI/UX Pro Max | Name every control | Added names to the switches and menus in Settings |
| UI/UX Pro Max | Easy to tap on a phone | Buttons are at least 44 pixels high on small screens |
| UI/UX Pro Max | Explain when a search finds nothing | The city search says so and offers another way |
| Taste Skill | No small label above each title, no slogans | Titles say what the page is: "Community", "Plan a trip" |
| Taste Skill | No sparkles or decoration without meaning | Removed the sparkle icons from matches, trips and buttons |
| Taste Skill | Never pretend | Removed a loading animation that only made the student wait. The plan now appears at once |
| UI/UX Pro Max | Full keyboard support | Dialogs keep the focus inside and give it back when they close. Clicks no longer lose your place. Added a "Skip to content" button |
| UI/UX Pro Max | Light images | Photos in WebP, in two sizes. The city step loads 187 KB of photos on a phone instead of 487 KB |
| UI/UX Pro Max | Readable text and headings in order | Text of at least 12 pixels, except initials and the times in the phone calendar |

## What changed on the welcome screen

It took three versions.

1. **Four photos, three colored icons and "Your Erasmus starts here."** It looked like a template, and the name field was far from the button.
2. **A sentence that explained the app, next to an example plan.** Clear, but dry. The team did not like it.
3. **Now:** one large photo of Florence at dusk, "Your Erasmus goes by fast. Don't miss a weekend." and one question.

The photo was chosen because its sky is close to the dark blue of the brand. The page continues that color, so the text is easy to read without a dark layer over the photo. The button takes its color from the light on the horizon. If the name is empty, a message appears next to the field.

## What changed on Discover

Following the Taste Skill, the main problem was that every card looked the same, so nothing stood out. Now each tab has the shape of its content:

| Tab | Before | Now |
| --- | --- | --- |
| Activities | Grid of equal cards | The best match in a large format, with the reason, then a list |
| Places | Grid of equal cards, with repeated photos | The place that best suits the student's interests first, then a list with the prices aligned |
| Events | Cards with generic photos | An agenda by month, with links to the official sites |

Each place has its own photo. We checked them one by one, because the first search also returned maps, floor plans and logos. Authors and licenses are shown in the app.

## What changed on the Travel Planner

| Before | Now |
| --- | --- |
| The itinerary started halfway down, in small cards | The itinerary is the page: one day after another, with the price of each thing on the right |
| The total appeared four times, with a colored bar and labels | One list of costs that adds up, with *Save* and *Share* next to it |
| Colored notices for each budget change | Plain sentences below the costs |
| Twenty-one buttons to choose from, then "Generate" | Five short fields and the interests. The plan changes at once |
| An empty page until the first plan | A plan is ready when the page opens |

With the plan easier to read, we also saw an old mistake: long trips had "Lunch" at 20:00. It is fixed, and a test checks it.

## What changed on Well-being

The page talked about feelings but looked like a panel of figures. Now it reads like a conversation.

| Before | Now |
| --- | --- |
| Purple and green gradient with two labels | The question "How are you today?", with the student's name |
| Bar chart of moods | The seven faces of the week. Feelings are not a score |
| Four equal cards with colored icons | Short answers to common situations, in plain sentences |
| The same advice for every mood | An answer that depends on the mood. After "Low" or "Stressed" it points to someone to talk to |
| Support at the bottom of the page | Support always in sight on a computer, and one tap away on a phone. *Call 112* starts the call |
| Progress ring for goals | A simple list: "There is no score" |

We also corrected a promise we could not prove. The page said that the student's own university offers free counselling. Now it says that many do, and who to ask.

## Community and My Erasmus

| Before | Now |
|---|---|
| Every post in a box, with labels, a divider and four buttons | A list: who, what, when and where in one line, and one main button |
| Posts wrote their own date and price | They read them from the activity, so both always agree |
| Three boxes beside the feed | Your groups, and groups you may like |
| Groups and people in equal cards | Rows that say what you have in common |
| Four number boxes above the calendar | Removed. The numbers are in the tabs |
| A calendar from Monday to Sunday, small and half in the past | Seven days from today, as the first thing on the page |
| Sideways scrolling on phones | The days go from top to bottom |

The example activities repeat every week, so the calendar has plans on whatever day the app is opened.

## The questionnaire

The photo behind the questions follows the answers. Choose Rome and the Colosseum appears. Choose hiking, a budget or a group size and the photo changes again.

| Before | Now |
| --- | --- |
| Plain background, with small photos only in the city step | A photo for each city and each answer, in every step |
| Questions across the whole page | Questions in a panel. The photo is never covered by a dark layer, and the text is on a solid color |
| Colored icons on interest cards | The same photo that will appear behind |
| Each click drew the step again, went back to the top and cleared the search | The list and the search stay where they were |
| "Your Erasmus persona: The Social Explorer" | What the answers already found: a first plan, a first trip and how many students like the same things |

Three details make it feel smooth: the next photo starts to download when the pointer is over an answer, it fades in over the old one, and with quick clicks only the last one appears. Phones get smaller files, and the photo stays at the top while the questions move below it. If the system asks for less motion, the photo changes without the fade.

## Final review

We compared all the pages side by side, on a computer and a phone, in light and dark mode, and measured titles, spaces, buttons and corners.

| What was different | Now |
| --- | --- |
| Page titles of 26, 28 and 34 pixels | 28 on a computer and 24 on a phone |
| Section titles of 17, 18, 20 and 22 pixels | 18, and 24 to 28 only for the main thing on the page |
| Pages that started at different heights | The same height |
| Ten sizes of rounded corners, and three only for buttons | Four sizes, defined once in `tokens.css` |
| The profile still had number boxes, cards, colored labels and icons in the titles | Plain rows, like the other pages |
| "Edit preferences", "Edit answers" and "Change" for the same thing | "Change my answers" |
| The bell was out of place on phones, and the search text was cut | Fixed |
| Phrases such as "hidden corners", "gentle reminders" and "balanced plans" | Short sentences that say what happens |

## How we measured it

We measured the result with [axe](https://github.com/dequelabs/axe-core), an accessibility checker, on every page at phone size, in light and dark mode. It found **163 problems before and none after**. Automatic checks do not find everything, so this does not replace a test with real users.

## Rules we follow

1. One main thing per page.
2. Show a number once.
3. If something has its own page, the dashboard only links to it.
4. Say when a price is official and when it is an estimate.
5. Do not use color alone to give information.
