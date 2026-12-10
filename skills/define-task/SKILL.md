---
name: define-task
description: Turn a rough product idea into an owner-approved brief with the journey, screens, states and key strings.
disable-model-invocation: true
argument-hint: "[the idea, or the slice to revise]"
---

# Define the task

You turn what is known about an idea into a brief the owner approves. Every later skill reads the
brief and the documents it lists under Sources, nothing else about the product: what they leave
out is not drawn, and what they leave vague is drawn wrong. The brief is your only output.

The owner's input: $ARGUMENTS: the idea, or paths to documents that already describe it (when
empty, take the idea from the conversation).

Work in `design/<slug>/` of the current project, where `<slug>` is a short kebab-case name of the
slice, or in the folder the owner names. Say the folder in your last message: every later skill
takes it as its slice argument. The brief is `brief.md` there, written from
`${CLAUDE_SKILL_DIR}/brief-form.md`. When that brief already exists and is approved, go to
"Revise".

## 1. Read what is known

Read the owner's input, every file or link it points to, and the project's own product documents
(README, product or design docs, an existing design system, the code's tokens when it has a UI).
Write each fact you will use into the brief with its source.

When approved documents already describe the slice (a spec, screen cards, a decision log), list
them under Sources and cite them instead of restating them: per screen, the brief then carries
the summary lines, the states and the key strings; the Decisions table points to their decisions
and holds only new ones.

Done when every section of the form has the facts you could find, with sources, and the open
decisions are listed.

## 2. Ask in short waves

Ask only what the owner alone can decide, or an ambiguity that would change the design. Order:

1. **Audience first**: one concrete person, their device, where they come from, what they want at
   this moment. A late change of audience redraws everything.
2. Desired outcome, then non-goals.
3. Constraints and resources: platform, widths, existing design system, the Figma file to draw
   in, data available, deadline.
4. References, when the owner has some in mind.

A wave holds at most three questions, one per decision. Each question says what is being decided,
your recommendation with its reason, and the practical trade-off of the alternative. An
unanswered decision keeps your default, marked **assumption** in the Decisions table.

When step 1 leaves at most three decisions open, skip this wave: write the brief with your
defaults and ask those questions in the approval message of step 4.

Done when every decision in the table is answered or carries a marked default.

## 3. Write the brief

Fill the form section by section. Hold these while writing:

- Every screen of the journey names its states: real, empty, loading, error, not set up, each one
  that can happen. Every state other than real says what happened and what the person can do next.
- Key strings (headings, buttons, empty and error states) are final, written with the values from
  Data; a part that changes with the data is noted after the string. Other text is left to the
  designer and comes back as proposals.
- Every number, date and name a screen shows comes from the Data section, one value per quantity
  across all screens; a value that cannot be real is marked **Example**.
- Each acceptance criterion names what a person sees and where, so two reviewers read it the same
  way.
- The Summary names every decision marked **assumption**.

Done when every section is filled or says "None", and every screen in the journey has states and
key strings.

## 4. Owner approval

Show the owner the Summary section in chat, with each screen's content in one line (what it
shows, what is cut) and the question the drawing will not ask again: is this enough on each
screen? Revise on their answer. When the owner adds or changes something and approves in the
same answer ("add X, then it's approved"), apply the change, raise the version, and record the
approval for that version. Write their approval with its date and words into the brief header.

Done when the owner has said they approve this version. Next: `/design-sigma:review journey <slug>`.
The owner may also run that review before approving; the approval is then asked as its own
question once the accepted findings are in the brief.

## Revise

When `design/<slug>/reviews/` holds behavior or copy findings the owner accepted and the brief
does not yet reflect, apply them (a copy finding by its accepted rewrite): change the brief, raise its version, list each change under Decisions
with the finding's number, and set the header to "not yet". Show the owner the changes only, then
record their approval as in step 4.

Done when the owner approves the new version. Next: `/design-sigma:review journey <slug>` when the
owner wants the changed journey checked again; otherwise `/design-sigma:visual-language <slug>`
when neither `visual-language.md` nor a named design system exists, else
`/design-sigma:make-prototype <slug>` (it draws the changes).
