# <Product>: <slice> (brief v<N>)

Approved by the owner: <date>, "<their words>" | not yet

## Sources

<Approved documents this brief cites instead of restating (spec, screen cards, decision log), one
path each. Reviewers read them with the brief. Or "None".>

## Summary

<One screen the owner reads in a minute: what will be drawn and for whom, the decisions with their
defaults, what is left out.>

## Why

- Problem and evidence: <what goes wrong today, and how we know: a quote, a record, a number, an
  observed workaround; or **assumption** on the owner's word>
- Measure: <how anyone will tell that it helped; the baseline when known>
- Appetite: <how much work this is worth>

## Audience and moment

<One person: who they are, their device, where they come from, what they want right now, what they
fear. Source, or **assumption**.>

## Outcome

<What the person achieves by the end of the journey, and what on screen shows they did.>

## Non-goals

- <What this slice does not draw or solve.>

## Constraints and resources

- Platform and widths: <e.g. phone 375 first, desktop 1280; which states are drawn at which width>
- Screens and widths in scope: <the screens this slice may add or change and the widths it draws;
  what it must leave alone, e.g. "tablet 641 to 1099 px: out">
- Reference of record: <the source the design follows and its version: the live URL with the date
  read, a build or commit, a Figma file with its version; the older source it replaces. Or "None:
  nothing exists yet">
- Design system: <where it lives, or "none: run visual-language">
- Figma file: <link to the file to draw in, or "create a new one">
- Data available: <what the product really knows; what it does not>
- Other: <deadline, legal, brand>

## References

- <A product, screen or flow>: <the pattern to learn from: structure, not look>

## Voice

<Three to five lines: how the product speaks, words it uses, words it avoids.>

## Journey

| Step | The person does | Screen | State |
| --- | --- | --- | --- |

<Optional for a slice with an agreed use case: link an existing case or express it in this
Journey and Outcome. Record the user's problem, each control and next approved visible state,
the date for each sitting when time matters, and the observable solved condition. Keep pending
scenario choices and missing states explicit. This form does not add a separate approval step.>

## Screens

### <Screen name>

- **Question it answers:** <one sentence the person would say>
- **The one thing:** <the element read first>
- **Decision it serves:** <the decision of this person that gets worse if this screen is removed;
  one more line for each block beyond its one thing and its main action: a list, a card, a note,
  a field>
- **Main action:** <the one primary action, and the screen or state it leads to>
- **States:** <real, empty, loading, error, not set up: each that can happen, one line each, with
  the action it offers and where that leads>
- **Form:** <required fields with their bounds; when the form's send action becomes available;
  what is sent> (only for a screen with a form)
- **While saving or paying:** <waiting for the answer; refused; left and came back before the
  answer; pressed a second time: what the person sees in each. A moment that needs its own frame
  is also a state above> (only for an action that saves or pays)
- **Key strings:** "<heading>", "<button>", "<empty state>", "<error>" (final text with the Data
  values; note any part that changes with the data)
- **Shell:** <navigation and header around the content, when they matter> (optional)
- **Cut on purpose:** <what this screen deliberately does not show, with the reason>

## Data

| Value | Where it shows | Source | Real or Example |
| --- | --- | --- | --- |

## Decisions

Upstream decisions: <where they live, or "None">. This brief reopens none of them.

| # | Question | Answer or default | Status |
| --- | --- | --- | --- |
| D1 | <...> | <...> | answered <date> / **assumption** |

## Acceptance criteria

- <What a person sees, on which screen, in which state.>
