# Shedshare: borrow a tool (brief v2)

Fictional product, for illustration only.

Approved by the owner: 2026-01-14, "Yes, with cancelling added."

## Sources

None in this repository. The neighbour interview notes of 2026-01-08 are fictional.

## Summary

A phone flow in which a neighbour finds a drill nearby, borrows it for Saturday and knows where to
pick it up. Five screens, each with the states that can happen to it. Decisions: phone only (D1);
a fixed pickup time from the listing, no chat (D2, **assumption**); a free day is taken at once
and the owner can cancel (D3, **assumption**); the drill goes back the same day by 20:00 (D4,
**assumption**); the borrower can cancel until the give-back time (D5, **assumption**); search
covers 1 km (D6, **assumption**) and days up to two weeks ahead (D7, **assumption**); the app
opens on what Maya has borrowed (D8, **assumption**); the owner is told of each borrow (D9,
**assumption**). Left out: lending your
own tool, ratings, payments, sign-up, the text of notifications. The last screen hands the pickup
over to the phone's calendar.

## Why

- Problem and evidence: people buy a tool for one job and never use it again. In three neighbour
  interviews (notes of 2026-01-08), all three had bought a drill they used once, and two had
  wanted to ask a neighbour and did not know whom.
- Measure: of the people who search for a tool, the share who end with a borrowed tool that nobody
  cancels; no baseline yet, the first month sets it.
- Appetite: one phone flow, two weeks of design.

## Audience and moment

Maya, 34, rents a flat, wants to hang shelves this Saturday and does not want to buy a drill she
will use twice a year. On her phone, on the sofa, Thursday evening, a few minutes. Fears: the tool
is broken, the owner will not show up. Source: three neighbour interviews, notes of 2026-01-08.

## Outcome

Maya has Leo's drill for Saturday 17 January: the Borrowed screen says so and shows the pickup
address and time.

## Non-goals

- Payments and deposits.
- Lending your own tools.
- Ratings and reviews.
- Sign-up and the home address it asks for: Maya is signed in.
- The text of the phone notification sent when an owner cancels: the product sends one; its
  wording is another slice.
- Borrowing a second tool while one is borrowed: Tool says so and offers no day.
- What happens when nobody opens the door, beyond Maya's own cancel.

## Constraints and resources

- Platform and widths: phone, 375 px. Every state is drawn at 375 px.
- Screens and widths in scope: the five screens below at 375 px; tablet and desktop: out.
- Reference of record: None: nothing exists yet.
- Design system: none: run visual-language.
- Figma file: create a new one.
- Data available: Maya's home address from sign-up; tools listed by neighbours (name, tool type in
  singular and plural, photo, distance from her address, free days, pickup address and time, the
  owner's first name, a short condition note); what Maya has borrowed. No reviews.
- Other: none.

## References

- Airbnb, the phone search results: one card per listing with its dates on the card. Take what a
  card carries: the thing, the owner, the distance, the next free day.
- Calendly, the phone day picker: only free days can be tapped, and the button names the picked
  day. Take the picker and its button.

## Voice

Plain, friendly, neighbour to neighbour. Say "borrow", "pick up", "give back". Never "rent",
"order", "rental" or "booking". Sentence case. Dates as "Sat 17 Jan".

## Journey

| Step | The person does | Screen | State |
| --- | --- | --- | --- |
| 1 | Types "drill" and taps the keyboard's search key | Search results | before a search, then real |
| 2 | Opens the nearest drill | Tool | real |
| 3 | Picks Saturday 17 January | Pick a day | real |
| 4 | Reads the pickup and confirms | Confirm | real, then waiting |
| 5 | Sees what she borrowed | Borrowed | real |
| 5a | Side path: changes her mind and cancels | Borrowed | cancel asked, cancelling, cancelled by Maya |
| 5b | Side path: Leo cancels; she taps the notification | Borrowed | cancelled by Leo |

## Screens

### Search results

- **Question it answers:** "Is there a drill near me?"
- **The one thing:** the nearest tool with its distance, first under the search field.
- **Decision it serves:** which drill to look at; without it Maya cannot tell what is near. The
  search field: which tool to look for; without it she cannot change her mind. The free day on
  each card: which drill to open first; without it she opens three to find one free on Saturday.
  The borrowed row: whether she already has a drill; without it she cannot get back to it.
- **Main action:** open a tool (tap its card; leads to Tool). Back leaves the app.
- **States:** before a search ("What do you need?", the cursor is in the search field); typed (the
  word is in the field and the keyboard's search key is on); real (a tap on the field leads to
  typed; the heading "Drills within 1 km", then 3 cards, nearest first, each with the tool, the
  owner, the distance and the next free day); empty ("Nothing for "drill" within 1 km", with
  "Search for another tool", which puts the cursor in the search field); loading ("Looking for
  "drill" within 1 km…", then real); error ("No connection. Check it and search again", with
  "Search again", which runs the same search on this screen). While Maya has a borrowed tool,
  every state starts with the row "You have Leo's drill for Sat 17 Jan", which leads to Borrowed.
- **Form:** the search field, 1 to 40 characters, typing stops at 40; the keyboard's search key
  does nothing while the field is empty; otherwise it runs the search on this screen (loading,
  then real) and sends the typed text.
- **Key strings:** "What do you need?", "Drills within 1 km", "Bosch drill · Leo · 350 m · Free
  Sat 17 Jan", "Looking for "drill" within 1 km…", "Nothing for "drill" within 1 km", "Search for
  another tool", "No connection. Check it and search again", "Search again", "You have Leo's drill
  for Sat 17 Jan" (the heading uses the plural of the found tool type; the loading and empty
  strings quote the typed text; the card and the row carry the tool's own values)
- **Cut on purpose:** a map and filters: three results fit one screen, and distance sorts them.

### Tool

- **Question it answers:** "Is this one good and free when I need it?"
- **The one thing:** the next free days, first under the heading "Leo's Bosch drill".
- **Decision it serves:** whether this drill is worth borrowing; without it she picks by distance
  alone. The condition note: whether it will do the job; without it she fears a broken tool.
- **Main action:** "Pick a day" (leads to Pick a day). Back returns to Search results.
- **States:** real ("Free Sat 17 and Sun 18 Jan", the next two free days, then the owner's
  condition note); no free days ("No free days in the next 2 weeks", with "See other drills
  nearby", which leads to Search results for this tool's type; "Pick a day" is not shown); loading
  ("Loading Leo's drill…", then real); error ("No connection. Check it and load again", with "Load
  the drill again", which loads this screen again); while Maya has a borrowed tool ("You have
  Leo's drill for Sat 17 Jan. One tool at a time", with "See your drill", which leads to Borrowed;
  "Pick a day" is not shown).
- **Key strings:** "Leo's Bosch drill", "Pick a day", "Free Sat 17 and Sun 18 Jan", "Works well.
  Bring your own drill bits.", "No free days in the next 2 weeks", "See other drills nearby",
  "Loading Leo's drill…", "No connection. Check it and load again", "Load the drill again", "You
  have Leo's drill for Sat 17 Jan. One tool at a time", "See your drill"
- **Cut on purpose:** the pickup address: it is shown on Confirm, before she commits, and not to
  everyone who opens the listing.

### Pick a day

- **Question it answers:** "Can I have it on Saturday?"
- **The one thing:** the free days of the next two weeks, first under the heading.
- **Decision it serves:** which day to take; without it she cannot match the drill to her
  Saturday.
- **Main action:** "Pick Sat 17 Jan" (the label names the picked day; leads to Confirm at once:
  nothing is sent to the product until Confirm). Back returns to Tool.
- **States:** real (the days from Thu 15 to Thu 29 Jan; free days can be tapped, busy days are
  grey and cannot; the button is off and reads "Tap a free day" until a day is picked); empty,
  when the last free day was taken meanwhile ("The last free day was just taken. No free days in
  the next 2 weeks", with "See other drills nearby", which leads to Search results for this tool's
  type); loading ("Loading free days…", then real); error ("No connection. Check it and load
  again", with "Load free days again", which loads this screen again).
- **Form:** one required pick, a free day from 15 to 29 January; a busy day cannot be picked; the
  button turns on when a day is picked; the picked date goes to Confirm and is sent from there.
  The free days arrive with the pickup place and time, so Confirm needs no loading.
- **Key strings:** "When do you need it?", "January 2026", "Tap a free day", "Pick Sat 17 Jan"
  (the day changes with the pick), "The last free day was just taken. No free days in the next 2
  weeks", "See other drills nearby", "Loading free days…", "No connection. Check it and load
  again", "Load free days again"
- **Cut on purpose:** a time picker: the pickup time is fixed by the listing (D2).

### Confirm

- **Question it answers:** "What exactly am I agreeing to?"
- **The one thing:** the day, the pickup place and time, and the give-back place and time, first
  on the screen.
- **Decision it serves:** whether to commit; without it she agrees to a pickup she has not seen.
  The two lines about Leo: whether to trust the owner; without them her fear that he will not show
  up has no answer.
- **Main action:** "Borrow Leo's drill for Sat 17 Jan" (the label names the picked day; leads to
  Borrowed). Back returns to Pick a day.
- **States:** real; waiting ("Borrowing Leo's drill for Sat 17 Jan…", the button is off until the
  answer); refused ("Sat 17 Jan was just taken", with "See other drills nearby" first, which leads
  to Search results for this tool's type, and "Pick another day", which leads to Pick a day);
  error ("No connection. We couldn't check if you got the drill for Sat 17 Jan", with "Check if I
  got the drill", which asks whether the borrow went through and leads to Borrowed when it did, to
  the real state when it did not, and stays here while there is no connection). The screen has no
  loading state: its data came with the free days.
- **While saving or paying:** waiting for the answer: the waiting state; refused: the refused
  state; left and came back before the answer: Borrowed when it went through, the refused state
  when the day was taken, otherwise the waiting state until the answer; pressed a second time: the
  button is off while waiting, so one borrow.
- **Key strings:** "Borrow Leo's drill for Sat 17 Jan", "Borrowing Leo's drill for Sat 17 Jan…",
  "Pick up at 12 Elm Street, Sat 17 Jan, 10:00", "Give back at 12 Elm Street by Sat 17 Jan,
  20:00", "We'll tell Leo you're coming on Sat 17 Jan at 10:00", "If Leo cancels, we'll tell you",
  "Sat 17 Jan was just taken", "See other drills nearby", "Pick another day", "No connection. We
  couldn't check if you got the drill for Sat 17 Jan", "Check if I got the drill"
- **Cut on purpose:** a message to the owner: no chat (D2).

### Borrowed

- **Question it answers:** "Is it done, and where do I go?"
- **The one thing:** the pickup address and time, first on the screen.
- **Decision it serves:** when to leave home and where to go; without it she has to ask Leo. The
  give-back line: when to plan the return; without it she keeps the drill too long. The line about
  Leo: whether she can count on him being home; without it she wonders if he knows.
- **Main action:** "Add to calendar" (hands over to the phone's calendar with the pickup as an
  event). Other actions: "Cancel the drill for Sat 17 Jan" (leads to the cancel asked state). Back
  returns to Search results, whose first row leads here again.
- **States:** real, until the give-back time ("You have Leo's drill for Sat 17 Jan"); cancel asked
  ("Cancel Leo's drill for Sat 17 Jan?", with "Yes, cancel", which leads to cancelled by Maya, and
  "Keep the drill", which leads to real); cancelling ("Cancelling…", both buttons are off until
  the answer); cancel not known ("No connection. We couldn't check if the drill is cancelled",
  with "Check if it's cancelled", which leads to cancelled by Maya when it went through, to real
  when it did not, and stays here while there is no connection); cancelled by Maya ("You
  cancelled. Leo's drill is free again for Sat 17 Jan", with "Search for another tool", which
  leads to Search results, before a search); cancelled by Leo ("Leo cancelled. You have no drill
  for Sat 17 Jan", with "See other drills nearby", which leads to Search results for this tool's
  type); loading ("Loading your drill…", then real); error ("No connection. Check it and load
  again", with "Load your drill again", which loads this screen again).
- **While saving or paying:** for "Yes, cancel". Waiting for the answer: the cancelling state;
  refused: only when Leo cancelled first, so the cancelled by Leo state; left and came back before
  the answer: the cancelling state until the answer; pressed a second time: the button is off
  while cancelling, so one cancel.
- **Key strings:** "Pick up at 12 Elm Street, Sat 17 Jan, 10:00", "You have Leo's drill for Sat 17
  Jan", "Give back at 12 Elm Street by Sat 17 Jan, 20:00", "We told Leo you're coming on Sat 17
  Jan at 10:00", "Add to calendar", "Cancel the drill for Sat 17 Jan", "Cancel Leo's drill for Sat
  17 Jan?", "Yes, cancel", "Keep the drill", "Cancelling…", "No connection. We couldn't check if
  the drill is cancelled", "Check if it's cancelled", "You cancelled. Leo's drill is free again
  for Sat 17 Jan", "Search for another tool", "Leo cancelled. You have no drill for Sat 17 Jan",
  "See other drills nearby", "Loading your drill…", "No connection. Check it and load again",
  "Load your drill again"
- **Shell:** the app opens on this screen from the borrow until the give-back time, and once after
  Leo cancels, in the cancelled by Leo state (D8). A tap on the cancel notification lands in that
  state too. After the give-back time the borrow is over: the app opens on Search results and the
  borrowed row is gone.
- **Cut on purpose:** the owner's phone number: no chat and no calls (D2). When nobody opens the
  door Maya can still cancel; anything more is a non-goal.

## Data

| Value | Where it shows | Source | Real or Example |
| --- | --- | --- | --- |
| Today: Thursday 15 January 2026 | Pick a day (first day shown) | fictional calendar | Example |
| Search radius: 1 km | Search results | D6 | Example |
| 3 drills: Bosch (Leo, 350 m, free Sat 17 Jan), Makita (Ana, 600 m, free Sun 18 Jan), Ryobi (Sam, 900 m, free Sat 17 Jan). Once Maya has Leo's drill for Sat 17, his card reads free Sun 18 Jan | Search results | fictional listings | Example |
| Tool type: drill, drills | Search results, Tool, Pick a day, Confirm, Borrowed | Leo's listing | Example |
| The search field takes 1 to 40 characters | Search results | product rule | Example |
| Tool heading: "Leo's Bosch drill" | Tool | Leo's listing | Example |
| Leo's drill is free on Sat 17, Sun 18, Tue 20 and Sat 24 January | Tool (the next two: Sat 17, Sun 18), Pick a day (all four) | fictional calendar | Example |
| Days can be picked up to Thursday 29 January | Pick a day | D7 | Example |
| Condition note: "Works well. Bring your own drill bits." | Tool | Leo's listing | Example |
| Pickup: 12 Elm Street, Sat 17 Jan, 10:00 | Confirm, Borrowed | Leo's listing | Example |
| Give back at 12 Elm Street by Sat 17 Jan, 20:00 | Confirm, Borrowed | D4 and Leo's listing | Example |
| Owner's first name: Leo | Search results, Tool, Confirm, Borrowed | Leo's listing | Example |

## Decisions

Upstream decisions: None. This brief reopens none of them.

| # | Question | Answer or default | Status |
| --- | --- | --- | --- |
| D1 | Phone only, or desktop too? | Phone only | answered 2026-01-10 |
| D2 | Arrange pickup in a chat? | Fixed pickup time from the listing; no chat | **assumption** |
| D3 | Does the owner confirm each borrow? | No: a free day is taken at once; the owner can cancel | **assumption** |
| D4 | When and where does the tool go back? | The same day by 20:00, at the pickup address | **assumption** |
| D5 | Can the borrower cancel? | Yes, until the give-back time, after one confirmation | **assumption** |
| D6 | How far does search look? | 1 km from the home address | **assumption** |
| D7 | How far ahead can a day be picked? | Two weeks | **assumption** |
| D8 | Where does the app open? | On Borrowed from the borrow until the give-back time and once after an owner's cancel; otherwise on Search results | **assumption** |
| D9 | Is the owner told of a borrow? | Yes, by a notification at once, with the day and the pickup time | **assumption** |

## Acceptance criteria

- Search results, real: the nearest drill, Bosch at 350 m, is the first card under the search
  field, and each card shows its next free day.
- Tool, real: "Free Sat 17 and Sun 18 Jan" stands directly under "Leo's Bosch drill".
- Pick a day, real: of the days from 15 to 29 January only Sat 17, Sun 18, Tue 20 and Sat 24 can
  be tapped, and the button reads "Pick Sat 17 Jan" once that day is picked.
- Confirm, real: "Pick up at 12 Elm Street, Sat 17 Jan, 10:00" and "Give back at 12 Elm Street by
  Sat 17 Jan, 20:00" stand above "Borrow Leo's drill for Sat 17 Jan".
- Confirm, refused: the screen says "Sat 17 Jan was just taken" and offers "See other drills
  nearby" and "Pick another day".
- Borrowed, real: "Pick up at 12 Elm Street, Sat 17 Jan, 10:00" is the first line on the screen,
  and "Add to calendar" is the main action.
- Borrowed, cancel asked: the drill is cancelled only by "Yes, cancel", after the question "Cancel
  Leo's drill for Sat 17 Jan?".
- Borrowed, cancelled by Maya: the screen says "You cancelled. Leo's drill is free again for Sat
  17 Jan" and offers "Search for another tool".
- Borrowed, cancelled by Leo: the screen says "Leo cancelled. You have no drill for Sat 17 Jan"
  and offers "See other drills nearby".
- Search results, while a tool is borrowed: the row "You have Leo's drill for Sat 17 Jan" is first
  and leads to Borrowed.
