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
- Design system: none: run visual-language.
- Figma file: create a new one.
- Data available: tools listed by neighbours (name, photo, distance, free days, pickup address and
  time, a short condition note); no reviews.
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
- **Main action:** open a tool.
- **States:** real (3 drills); empty ("No drills nearby yet", with "Try another tool");
  loading; error ("No connection. Your search is saved", with "Search again").
- **Key strings:** "Drills near you", "No drills nearby yet", "Try another tool", "Search again"

### Tool

- **Question it answers:** "Is this one good and free when I need it?"
- **The one thing:** the free days this week.
- **Main action:** "Borrow this drill".
- **States:** real, with the owner's condition note; not free this week ("Busy until 24 January",
  with "See other drills nearby").
- **Key strings:** "Borrow this drill", "Free this week", "Busy until 24 January", "See other drills nearby"

### Pick a day

- **Question it answers:** "Can I have it on Saturday?"
- **The one thing:** the free days.
- **Main action:** "Choose Saturday" (the label names the picked day).
- **States:** real; no free days ("No free days in the next two weeks", with "See other drills
  nearby").
- **Key strings:** "Pick a day", "Choose Saturday" (the day changes with the pick)

### Confirm

- **Question it answers:** "What exactly am I agreeing to?"
- **The one thing:** day, pickup place, give-back day.
- **Main action:** "Borrow for Saturday" (the label names the picked day); back returns to Pick a
  day.
- **States:** real; error ("This day was just taken. Pick another one").
- **Key strings:** "Borrow for Saturday", "Pick up at 12 Elm Street, Saturday 10:00", "Give back by
  Sunday 20:00"

### Booked

- **Question it answers:** "Is it done, and where do I go?"
- **The one thing:** pickup address and time, first on the screen.
- **Main action:** "Add to calendar" (so Maya remembers Saturday).
- **States:** real; Leo cancels ("Leo can't lend the drill on Saturday", with "See other drills
  nearby").
- **Key strings:** "Pick up at 12 Elm Street, Saturday 10:00", "You're borrowing Leo's drill",
  "Give back by Sunday 20:00", "Add to calendar"

## Data

| Value | Where it shows | Source | Real or Example |
| --- | --- | --- | --- |
| 3 drills: Bosch (Leo, 350 m), Makita (Ana, 600 m), Ryobi (Sam, 900 m) | Search results | fictional listings | Example |
| Pickup: 12 Elm Street, Saturday 10:00 | Confirm, Booked | Leo's listing | Example |
| Busy until 24 January; booking horizon two weeks | Tool, Pick a day | fictional calendar | Example |
| Saturday 17 January, 10:00 | Pick a day, Confirm, Booked | fictional calendar | Example |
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
