# Shedshare: borrow a tool (brief v1)

Fictional product, for illustration only.

Approved by the owner: 2026-01-12, "Good, go ahead with the phone flow."

## Summary

A phone flow in which a neighbour finds a drill nearby, books it for Saturday and knows where to
pick it up. Five screens, each with the states that can happen to it. Decisions: phone only (D1);
a fixed pickup time from the listing, no chat (D2, **assumption**); a free day is booked at once
and the owner can cancel (D3, **assumption**). Left out: lending your own tool, ratings, payments.

## Audience and moment

Maya, 34, rents a flat, wants to hang shelves this Saturday and does not want to buy a drill she
will use twice a year. On her phone, on the sofa, Thursday evening, a few minutes. Fears: the tool
is broken, the owner will not show up. Source: three neighbour interviews, notes of 2026-01-08.

## Outcome

Maya has a confirmed booking for a drill on Saturday and sees the pickup address and time.

## Non-goals

- Payments and deposits.
- Lending your own tools.
- Ratings and reviews.

## Constraints and resources

- Platform and widths: phone, 375 px.
- Screens and widths in scope: the five screens below at 375 px; tablet and desktop: out.
- Reference of record: None: nothing exists yet.
- Design system: none: run visual-language.
- Figma file: create a new one.
- Data available: tools listed by neighbours (name, photo, distance, free days, pickup address and
  time, give-back time, the owner's first name, a short condition note); no reviews.
- Other: none.

## References

- A local rental or booking app: a list sorted by distance with a free-day badge.
- A calendar picker that shows only free days.

## Voice

Plain, friendly, neighbour to neighbour. Say "borrow", "pick up", "give back". Never "rent",
"order" or "rental". Sentence case.

## Journey

| Step | The person does | Screen | State |
| --- | --- | --- | --- |
| 1 | Searches "drill" | Search results | real |
| 2 | Opens the nearest drill | Tool | real |
| 3 | Picks Saturday | Pick a day | real |
| 4 | Confirms | Confirm | real |
| 5 | Sees the booking | Booked | real |

## Screens

### Search results

- **Question it answers:** "Is there a drill near me?" (the search field stays on top)
- **The one thing:** the nearest tool with its distance.
- **Decision it serves:** which drill to look at; without it Maya cannot tell what is near. The
  search field: which tool to look for; without it she cannot change her mind.
- **Main action:** open a tool (leads to Tool).
- **States:** real (3 drills); empty ("No drills nearby yet", with "Try another tool", which puts
  the cursor in the search field); loading ("Looking for drills near you…"); error ("No connection. Your
  search is saved", with "Search again", which runs the same search on this screen).
- **Form:** the search field, at least one character; Enter does nothing while it is empty;
  Enter runs the search on this screen and sends the typed text.
- **Key strings:** "Drills near you", "Looking for drills near you…", "No drills nearby yet", "Try another tool", "Search again"

### Tool

- **Question it answers:** "Is this one good and free when I need it?"
- **The one thing:** the free days this week.
- **Decision it serves:** whether this drill is worth borrowing; without it she picks by distance
  alone. The condition note: whether it will do the job; without it she fears a broken tool.
- **Main action:** "Borrow this drill" (leads to Pick a day); back returns to Search results.
- **States:** real, with the owner's condition note; not free this week ("Busy until 24 January",
  with "See other drills nearby", which leads to Search results for drills).
- **Key strings:** "Borrow this drill", "Free this week", "Busy until 24 January", "See other drills nearby"

### Pick a day

- **Question it answers:** "Can I have it on Saturday?"
- **The one thing:** the free days.
- **Decision it serves:** which day to take; without it she cannot match the drill to her Saturday.
- **Main action:** "Choose Saturday" (the label names the picked day; leads to Confirm); back
  returns to Tool.
- **States:** real; no free days ("No free days in the next two weeks", with "See other drills
  nearby", which leads to Search results for drills).
- **Form:** one required pick, a free day within two weeks; busy days cannot be picked; the
  button is off and reads "Choose a day" until a day is picked; sends the picked day.
- **Key strings:** "Pick a day", "Choose Saturday" (the day changes with the pick)

### Confirm

- **Question it answers:** "What exactly am I agreeing to?"
- **The one thing:** day, pickup place, give-back day.
- **Decision it serves:** whether to commit; without it she agrees to a pickup she has not seen.
- **Main action:** "Borrow for Saturday" (the label names the picked day; leads to Booked); back
  returns to Pick a day.
- **States:** real; waiting ("Borrowing for Saturday…", the button is off until the answer);
  refused ("This day was just taken. Pick another one", with "Pick another day", which leads to
  Pick a day); error ("No connection. Nothing is borrowed yet", with "Try again", which sends
  the same day from this screen).
- **While saving or paying:** waiting for the answer: the waiting state; refused: the refused
  state; left and came back before the answer: Booked when it went through, otherwise the
  waiting state until the answer; pressed a second time: the button is off while waiting, so one
  borrow.
- **Key strings:** "Borrow for Saturday", "Borrowing for Saturday…", "This day was just taken.
  Pick another one", "Pick another day", "No connection. Nothing is borrowed yet", "Try again",
  "Pick up at 12 Elm Street, Saturday 10:00", "Give back by
  Sunday 20:00"

### Booked

- **Question it answers:** "Is it done, and where do I go?"
- **The one thing:** pickup address and time, first on the screen.
- **Decision it serves:** when to leave home and where to go; without it she has to ask Leo. The
  give-back line: when to plan the return; without it she keeps the drill too long.
- **Main action:** "Add to calendar" (so Maya remembers Saturday; opens the phone's calendar).
- **States:** real; Leo cancels ("Leo can't lend the drill on Saturday", with "See other drills
  nearby", which leads to Search results for drills).
- **Key strings:** "Pick up at 12 Elm Street, Saturday 10:00", "You're borrowing Leo's drill",
  "Give back by Sunday 20:00", "Add to calendar"

## Data

| Value | Where it shows | Source | Real or Example |
| --- | --- | --- | --- |
| 3 drills: Bosch (Leo, 350 m), Makita (Ana, 600 m), Ryobi (Sam, 900 m) | Search results | fictional listings | Example |
| Pickup: 12 Elm Street, Saturday 10:00 | Confirm, Booked | Leo's listing | Example |
| Busy until 24 January; booking horizon two weeks | Tool, Pick a day | fictional calendar | Example |
| Saturday 17 January, 10:00 | Pick a day, Confirm, Booked | fictional calendar | Example |
| Free this week: Saturday 17 and Sunday 18 January | Tool, Pick a day | fictional calendar | Example |
| Give back Sunday 18 January, 20:00 | Confirm, Booked | fictional calendar | Example |

## Decisions

| # | Question | Answer or default | Status |
| --- | --- | --- | --- |
| D1 | Phone only, or desktop too? | Phone only | answered 2026-01-10 |
| D2 | Arrange pickup in a chat? | Fixed pickup time from the listing; no chat | **assumption** |
| D3 | Does the owner confirm each booking? | No: free days are bookable at once; the owner can cancel | **assumption** |

## Acceptance criteria

- Search results: the nearest drill is first, with its distance in metres.
- Tool: the free days of this week are visible without scrolling.
- Confirm: the day, the pickup address and the give-back time are on one screen before booking.
- Booked: the pickup address and time are the first thing on the screen.
