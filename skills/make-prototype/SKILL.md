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

Output: one Figma page with clicks, `design/<slug>/evidence/`, and `design/<slug>/prototype.md`.
When `prototype.md` already exists, work in "Fix mode".

## 0. Preflight

Read `${CLAUDE_PLUGIN_ROOT}/shared/figma-rules.md`; every write follows it. Then run checks P1 to
P4 of `${CLAUDE_PLUGIN_ROOT}/shared/preflight.md`.

## 1. Plan the frames

Your page is a new one named `<slice> v<brief version>` (or the name the owner gives), and you are
its only writer. List every
frame: screen × state × width, from the brief's Journey and Screens and its widths. Collect what
the brief cannot fill (a missing value, an unclear state) and ask the owner all of it in one
message before drawing.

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

Done when every frame of the list exists, and the script of `checks.md` (`figma-rules.md`,
Evidence) lists no fill, stroke or text outside a variable or style.

## 4. Wire the clicks

Wire every step of the journey: the main action and the back or cancel path of each screen, one
flow per width, with its starting point. Run the reachability walk from `figma-rules.md`.

Done when every journey frame is reached and every frame has a way on (an off-journey state, such
as loading or failed, needs only the way on), or the storyboard fallback is reported with its
error text.

## 5. Evidence and record

Save the evidence as `figma-rules.md` says. Write `prototype.md`:

- the header line `Approved by the owner: not yet`, the file link, the page id and the brief
  version drawn;
- the prototype link per flow
  (`https://www.figma.com/proto/<fileKey>?node-id=<start>&starting-point-node-id=<start>`);
- a table: screen, state, width, frame id, evidence file;
- references used per screen;
- proposals: strings, blocks or states you would change, each with its reason;
- what could not be drawn as the brief says, and why;
- components added to the design system.

Done when every frame has its PNG and its entry in `text.json`, and a search finds every key
string of the brief verbatim in the text of its screen. Next: `/design-sigma:review prototype <slug>`.

## Fix mode

After step 0, you change your own page instead of starting one. Collect the changes:

- the visual and copy findings the owner accepted in the latest
  `reviews/prototype-r<N>/review.md` (a copy finding takes its row in `copy-edits.md` when
  `edit-copy` wrote one);
- the brief's changes since the version `prototype.md` records.

- the behavior findings the owner accepted together with a concrete fix: draw them and add each to
  the brief's Decisions with its finding number.

Any other accepted behavior finding the brief does not yet reflect waits: point the owner to
`/design-sigma:define-task <slug>`.

Apply the changes and list in `prototype.md` what changed for each finding. Then redo the evidence
by kind: a text-only change needs `text.json` again (one call for all frames); a layout change
needs the clicks walk and new screenshots of the changed frames.

Done when every collected change is applied or has a written reason, and the checks of steps 3 to
5 pass again. Show the owner the changed frames. Next: `/design-sigma:review prototype <slug>` for
the second round, or the owner's explicit approval of this version, which you write into the
`prototype.md` header with their words and the date.
