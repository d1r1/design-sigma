# Release notes

## 0.1.3

Feedback from the Public Dashboard port and from a mobile redesign that followed a similar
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
- **From the task.** `audit-figma`, a standalone audit of an existing Figma file with reviewed
  repairs on an approved copy, its calibration check and tests; first-viewport and completed-walk
  evidence in `user-walk`; an optional use-case form in the brief.
- The example brief carries the new fields. `.DS_Store` is ignored.

Not in this release: the transfer between Figma and Storybook (the task). See
[the handoff](docs/the task-runner-handoff.md).
