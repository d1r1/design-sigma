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
"Revise"; an approved brief has passed the gate of step 0.

## 0. Gate: why this must exist

Before anything else, check that the owner's input and the documents it points to name all four:

1. **The problem, with evidence**: what goes wrong today and how you know (a quote, a support
   record, a number, an observed workaround).
2. **The person and the moment**: who meets the problem, and when.
3. **The decision**: what this person decides or does on the screens asked for.
4. **The outcome, with a measure**: what is different for them afterwards, and how anyone will
   tell that it helped.

When any is missing, write no brief, create no folder and plan no screen. Reply in the entry-gate
form of `${CLAUDE_PLUGIN_ROOT}/shared/preflight.md`, one line per missing item, with `Next:`
saying that the questions below make it ready. Then grill in the same message: one question per
missing item, at most three at a time in the order above, each with what a good answer looks like
and one example taken from another kind of product, so it shows the shape of an answer and
suggests none. What does not fit goes into the next wave. Take the answers in the owner's words.
An owner who has no evidence may say so: record the problem as **assumption** on their explicit
word that the work goes on without it; never supply the evidence, the person or the measure
yourself.

Once the four are named, ask yourself whether the decision needs a screen at all. When a default,
a notification or a fix to an existing flow would serve it, say so and ask whether to stop here.

The appetite (how much work this is worth) and the non-goals are asked in step 2; unanswered,
they take your default, marked **assumption**.

Done when all four are answered in the owner's words or found in a document with its source. The
problem and the measure go into the brief's "Why", the person into "Audience and moment", the
outcome into "Outcome", and the decision into each screen's "Decision it serves".

## 1. Read what is known

Read the owner's input, every file or link it points to, and the project's own product documents
(README, product or design docs, an existing design system, the code's tokens when it has a UI).
Write each fact you will use into the brief with its source.

When approved documents already describe the slice (a spec, screen cards, a decision log), list
them under Sources and cite them instead of restating them: per screen, the brief then carries the
summary lines, "Decision it serves", the states with their actions, the Form and "While saving or
paying" lines when they apply, and the key strings; the Decisions table points to their decisions
and holds only new ones.

Done when every section of the form has the facts you could find, with sources, and the open
decisions are listed.

## 2. Ask in short waves

Ask only what the owner alone can decide, or an ambiguity that would change the design. Order:

1. **Audience first**: one concrete person, their device, where they come from, what they want at
   this moment. A late change of audience redraws everything.
2. Desired outcome, then non-goals and the appetite.
3. Constraints and resources: platform, existing design system, the Figma file to draw in, data
   available, deadline. Also the screens and widths this slice may add or change, and the ones
   it must leave alone.
4. The reference of record, when the slice restyles, ports or extends something that exists:
   which source is current (the live product, a build, a Figma file) and its version or date. A
   reference that is months old gives the whole slice the wrong style. Then other references,
   when the owner has some in mind.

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
- Every screen, and every block on it beyond its one thing and its main action (a list, a card, a
  note, a field), answers one question: which decision of this person gets worse if it is removed?
  The answer goes on the screen's "Decision it serves" line. A screen or block without an answer
  moves to "Cut on purpose" or to Non-goals.
- Every enabled action names the screen or state it leads to, the actions inside states too. A
  screen with a form fills the Form line: its required fields with their bounds, when the form's
  send action becomes available, and what is sent. Its states say what the person sees after
  sending, on success and on refusal, with where to go next.
- A screen with an action that saves or pays fills "While saving or paying": what the person sees
  while the answer is awaited, after a refusal, after leaving and coming back before the answer,
  and on a second press. These are moments of one action, not states to draw one by one: a moment
  that needs its own frame is also listed under States, and only strings of States go under Key
  strings.
- When the owner has an agreed use case, write it as lines under the Journey table, as the form
  says.
- Each acceptance criterion names what a person sees and where, so two reviewers read it the same
  way.
- The Summary names every decision marked **assumption**.

Done when every section is filled or says "None", and every screen in the journey has its decision,
states with the destination of each action, and key strings.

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
does not yet reflect, apply them (a copy finding by its accepted rewrite): change the brief, raise
its version, list each change under Decisions with the finding's number, and set the header to
"not yet". Show the owner the changes only, then record their approval as in step 4.

Done when the owner approves the new version. Next: `/design-sigma:review journey <slug>` when the
owner wants the changed journey checked again; otherwise `/design-sigma:visual-language <slug>`
when neither `visual-language.md` nor a named design system exists, else
`/design-sigma:make-prototype <slug>` (it draws the changes).
