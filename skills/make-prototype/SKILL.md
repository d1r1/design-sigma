---
name: make-prototype
description: Draw the approved journey as a clickable Figma prototype from the visual language, with evidence for review.
disable-model-invocation: true
argument-hint: "[slice]"
---

# Make the prototype

You draw one approved brief in Figma. What is shown was decided in the brief: every screen, state
and key string. You decide the form, inside the visual language.

Slice: `$ARGUMENTS`: a name under `design/`, or the path of the slice folder; without it, the
only folder under `design/`, or ask which. Input:

- `design/<slug>/brief.md`, approved. When it is missing or its header says "not yet", stop and
  point to `/design-sigma:define-task`.
- `design/<slug>/visual-language.md`, or the design system the brief names. With neither, stop and
  point to `/design-sigma:visual-language`.

These two are the entry gate: stop in the entry-gate form of
`${CLAUDE_PLUGIN_ROOT}/shared/preflight.md`.

Output: one Figma page with clicks, `design/<slug>/evidence/`, and `design/<slug>/prototype.md`.
When `prototype.md` already exists, work in "Fix mode".

## 0. Preflight

Read `${CLAUDE_PLUGIN_ROOT}/shared/figma-rules.md`; every write follows it. Then run checks P1 to
P4 of `${CLAUDE_PLUGIN_ROOT}/shared/preflight.md`.

## 1. Plan the frames

Your page is a new one named `<slice> v<brief version>` (or the name the owner gives), and you are
its only writer. List every frame: screen × state × width, from the brief's Journey and Screens
and its widths. Name each frame `<Screen> <state>`, with the width added when there are several,
in letters, digits and spaces only. A condition the brief puts on every state of a screen (a row
shown while something holds) is drawn as one extra copy of each journey state of that screen, not
of every state; these copies count as states the brief lists. Collect what the brief cannot fill
(a missing value, an unclear state) and ask the owner all of it in one message before drawing.

Done when the frame list covers every state of every screen at every width the brief names, and
no frame waits on an answer.

## 2. References

For each screen the brief's References do not cover, find references as
`${CLAUDE_PLUGIN_ROOT}/shared/references.md` says. Take the pattern, and note per screen which
reference gave what.

## 3. Draw

Draw the main width first, the real state first, then the other states, from the visual
language's components and styles. A component the system lacks follows "Values from the system"
in `figma-rules.md`.

Done when every frame of the list exists, and the binding script of `checks.md` (`figma-rules.md`,
Evidence) lists no fill, stroke or text outside a variable or style.

## 4. Wire the clicks

Wire every action the brief names: each screen's main action, its back or cancel path, and the
action each state offers. The destination is the frame of the screen and state the brief gives for
that action. An action that saves or loads lands first on its waiting or loading frame, and that
frame's timed transition leads to the frame the brief names. Set one flow per way into the journey
and per width, each with its starting point: a side path that begins outside the app (a tap on a
notification) is its own flow.

A click needs a different frame to land on, so some actions get none. List each in
`prototype.md` with its screen, its state and the reason:

- under "Handoffs", an action that leaves the product (the phone's calendar, a wallet, back out of
  the app), with where it goes;
- under "Not wired", an action that stays on its frame (typing, a key that does nothing), the
  further outcomes of an action the brief gives several (wire the first one it names), and an
  action whose destination the brief does not draw (the second card of a list).

A state that ends by itself (loading, waiting for an answer) gets an `AFTER_TIMEOUT` reaction
of about 1.5 s to the state the brief says follows, and nothing else: no back and no other
click, so a walk cannot leave a save half done and start it again. When a state says that
something changed (a day was taken, a tool is gone), its exits lead to frames that agree with
it; when no such frame is drawn, list the exit under "Not wired".

A prototype cannot branch, so the other outcomes of a load or a save (error, refused, empty) are
reached by no click. List those frames in `prototype.md` under "Opened directly", each with the
action that leads to it in the product. Run the reachability walk from
`figma-rules.md` and save the click map it returns.

Done when every action the brief names has a row in `clicks.json` or a line under "Handoffs" or
"Not wired", every journey frame is reached and every frame has a way on. A journey frame is a
screen and state of the brief's Journey table; any other state is off-journey and needs only the
way on. When clicks cannot be set at all, done is the storyboard fallback of `preflight.md`,
reported with its error text.

## 5. Evidence and record

Save the evidence as `figma-rules.md` says. Write `prototype.md`:

- the header line `Approved by the owner: not yet`, the file link, the page id and the brief
  version drawn;
- the prototype link per flow
  (`https://www.figma.com/proto/<fileKey>?node-id=<start>&starting-point-node-id=<start>`);
- a table: screen, state, width, frame id, evidence file;
- handoffs: each action that leaves the product, with its screen, its state and where it goes;
- not wired: each action that got no click, with its screen, its state and the reason;
- opened directly: each frame no click reaches, with the action that leads to it in the product;
- states you drew that the brief does not list (a filled form before it is sent), each as a
  proposal;
- references used per screen;
- proposals: strings, blocks or states you would change, each with its reason;
- what could not be drawn as the brief says, and why;
- components added to the design system.

Done when every frame has its PNG and its entry in `text.json`, and a search finds every key
string of the brief verbatim in the text of its screen: the frames of that screen taken
together. Next: `/design-sigma:review prototype <slug>`.

## Fix mode

After step 0, you change your own page instead of starting one. Collect the changes:

- the visual and copy findings the owner accepted in the latest `reviews/prototype-r<N>/review.md`
  (a copy finding takes its row in `copy-edits.md` when `edit-copy` wrote one);
- the brief's changes since the version `prototype.md` records.

- the behavior findings the owner accepted together with a concrete fix: draw them and add each to
  the brief's Decisions with its finding number.

Any other accepted behavior finding the brief does not yet reflect waits: point the owner to
`/design-sigma:define-task <slug>`.

Apply the changes and list in `prototype.md` what changed for each finding. Then redo the evidence
by kind: a text-only change needs `text.json` again (one call for all frames); a layout change
needs the clicks walk, `clicks.json` again and new screenshots of the changed frames. A changed
or added action needs its click and `clicks.json` again.

Done when every collected change is applied or has a written reason, and the checks of steps 3 to
5 pass again. Show the owner the changed frames. Next: `/design-sigma:review prototype <slug>` for
the second round, or the owner's explicit approval of this version, which you write into the
`prototype.md` header with their words and the date.
