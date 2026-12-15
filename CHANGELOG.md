# Release notes

## 0.1.6

- **`audit-figma` audits a whole page.** `emit` accepts `{"action":"audit"}`: the audit runs
  inside Figma and returns totals per check for the whole scope plus as many finding rows as fit
  one return, with `offset` for the next part and `checks` to return only the named checks. On a
  real file one call covered a page of 4,379 nodes. The raw capture stays for the repair path
  and still holds about 15 nodes per call.
- **`audit-figma`: quieter rules after the first real run.** A fixed size inside auto layout is
  reported only where the policy states a layout expectation for that node. Icons are judged only
  against approved component keys; without keys the report has one `icon-keys-unverified` row
  with the icon count. Paint outside a node is reported from 1 px, so sub-pixel stroke bleed is
  not a finding. In the in-Figma report, rows that differ only by node and position collapse
  into one row with `count` and `nodeIds`.

## 0.1.5

- **`audit-figma`: a stated limit.** A first run on a real file showed that one capture call
  holds about 15 nodes, because the Figma MCP returns at most 64,000 bytes. The skill and the
  README now say that it audits a named handful of nodes and must not call a page audited.

## 0.1.4

- **Entry gates.** Every skill except `ask` starts by checking its input. When something is missing it does no
  work and answers `Not ready, because:` with each missing item and the command that fixes it.
- **`define-task` asks why first.** A request must name a problem with evidence, a person and
  their moment, the decision made on the screens, and an outcome with a measure. Until it does,
  no brief is written: the skill asks for what is missing, at most three questions at a time.
  The brief has a new "Why" section, and the `scope` lens checks it (C8).
- **`make-prototype` wires every action the brief names** or lists it with the reason, the actions inside states included,
  and saves the click map as `evidence/clicks.json`. An action that leaves the product is listed
  under "Handoffs". The `states-consistency` lens reads that file: S7 now checks that a click
  leads to the frame the brief names.
- **`audit-figma`** no longer carries a built-in file key. The files that must never be written
  come from the run's own input (`copy.sourceKey`, `copy.frozenKeys`).
- **`make-prototype` after a full run on the example.** A state that waits gets a timed
  transition and no back click. Actions that cannot be a click go under "Not wired", frames no
  click reaches go under "Opened directly", and the `states-consistency` lens reads both. One
  flow per way into the journey. A condition on every state of a screen is drawn on its journey
  states only.
- **The example brief** is rewritten against the kit's own lenses: loading and error states on every screen that loads, cancelling a borrow, the way back to a borrowed tool. Each lens left one finding
  in the last pass; those are fixed and not checked again.
- **Research.** `docs/research/figma-storybook-prior-art.md` reviews existing tools for moving a
  design system between Figma and a Storybook library.

## 0.1.3

Feedback from a dashboard port and from a mobile redesign that followed a similar
process. No new skill or tool for it: the changes are in `define-task`, `review` and its lenses.

- **Before design (`define-task`, brief form, `scope` lens C6 and C7).** The brief names the
  reference of record with its version or date, and the screens and widths in scope. Every screen
  and block answers: which decision of the person gets worse if it is removed?
- **In review (`states-consistency` S7 to S9).** Every enabled action leads to a real next screen
  or state. A form is checked from its empty draft to sending: required fields, bounds, when
  sending becomes available, the sent values. The reviewer says when no run exercised it. A screen explains success, refusal and where to go next.
- **In the walk (`user-walk` U8 and its evidence rules, a `Walk:` line in the reviewer's reply).** A save or a payment is checked while
  waiting for the answer, on refusal, after leaving and coming back, and on a second press. A
  walk is labelled "static frames viewed" or "behavior verified", and passes only with an
  observable result.
- **Also new.** `audit-figma`, a standalone audit of an existing Figma file with reviewed
  repairs on an approved copy, its calibration check and tests; first-viewport and completed-walk
  evidence in `user-walk`; an optional use-case form in the brief.
- The example brief carries the new fields. `.DS_Store` is ignored.

Not in this release: the transfer between Figma and Storybook.
