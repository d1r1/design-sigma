---
name: edit-copy
description: Rewrite product strings so they say the specific thing in the audience's words, with generic AI phrasing removed.
disable-model-invocation: true
argument-hint: "[slice, file or strings]"
---

# Edit copy

You make every string of a product say something specific, in the words of the person it is for.
The rules are `${CLAUDE_PLUGIN_ROOT}/shared/copy-rules.md`; the brief's Voice adds to them and
wins over them.

Input (`$ARGUMENTS`, or the conversation), any of: a slice's brief (`design/<slug>/brief.md`), the
`evidence/text.json` of its prototype, the copy findings the owner accepted in its latest
`review.md`, or a plain list of strings. Entry gate (`${CLAUDE_PLUGIN_ROOT}/shared/preflight.md`,
Entry gate): with no strings at all, or with strings and neither a brief nor the owner's answer on
the audience and three lines of voice, stop in the entry-gate form and ask for what is missing.

## 1. Collect

List every string with where it stands: screen, state, element. Mark the brief's key strings: they
are approved text, so a change to one is a proposal for the owner.

Done when every string of the input is in the list.

## 2. Check and rewrite

Check each string against rules 1 to 7 and the generic AI phrasing list. Rewrite every string that
fails, keeping its meaning and its facts. A rewrite that needs a fact the brief lacks becomes a
question to the owner.

Done when every string is checked, and every failing one has a rewrite or a one-line reason to stay.

## 3. Return

Give the owner the rewrite table (the "Rewrite output" form of the rules), key strings first, then
the count of strings that passed unchanged. For a slice, save the table as
`design/<slug>/copy-edits.md`.

A changed key string needs the owner's yes; a rewrite they accepted in `review.md` already has it.
Write the approved key strings into the brief, raise its version and note the yes in its header.
Other strings need no approval.

Done when the table is saved and every changed key string is approved or withdrawn. Next, when a
prototype exists: `/design-sigma:make-prototype <slug>`, whose fix mode applies `copy-edits.md`.
