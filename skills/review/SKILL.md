---
name: review
description: Review the journey before drawing, or the prototype after it, with parallel independent reviewers and one consolidated summary.
disable-model-invocation: true
argument-hint: "journey|prototype [slice]"
---

# Review

Reviewers who did not write the work read it in parallel, each through one **lens**. You gather
their findings into one summary the owner answers item by item. You and the reviewers only read
the work; fixes go back to the skill that made it.

Arguments: `$ARGUMENTS`. The first word is the target: `journey` (the brief, before drawing) or
`prototype` (the Figma work, after it); ask when it is neither. The second is the slice: a name
under `design/`, or the path of the slice folder; without it, the only folder under `design/`, or
ask which. `journey` runs on an approved brief or on a draft; on a draft, the brief's approval is
asked as its own question after the reactions are applied.

The round folder is `design/<slug>/reviews/<target>-r<N>/`, where `<N>` is one more than the
number of earlier rounds of this target.

## 1. Gather the input

Check the entry gate by the table below, then run the preflight checks
(`${CLAUDE_PLUGIN_ROOT}/shared/preflight.md`), then copy the files into
`<round folder>/input/`:

| Target | Preflight | Files | Entry gate: when one is missing, stop in the entry-gate form and point to |
| --- | --- | --- | --- |
| `journey` | P5 | `brief.md`; from each document under its Sources, only the sections the brief cites (the whole document when it cites no section); `visual-language.md` when it exists | `/design-sigma:define-task` |
| `prototype` | P1, P5 | the same, plus `prototype.md` and the `evidence/` folder | `/design-sigma:make-prototype` |

If the slice folder already holds browser walks, copy them into `input/walks/` with their run
IDs, viewport captures, completion events, assertion and page error traces, and final outcome
captures, and name those files to the `user-walk` and `states-consistency` reviewers.
Keep guided completion and first-viewport discoverability separate in the consolidated verdict.
The verdict line also says, per walk, "static frames viewed" or "behavior verified"; a walk
without an observable result is listed as not verified and never counted as passed. The labels
"static frames viewed", "drawn, not verified" and "form completion: not exercised" are notes in
the verdict: step 3 neither drops them nor counts them as findings.

For `prototype`, give the owner the prototype links from `prototype.md` now, so they walk it and
leave Figma comments while the reviewers work.

## 2. Run the reviewers in parallel

| Target | Lenses, in `${CLAUDE_SKILL_DIR}/lenses/` |
| --- | --- |
| `journey` | `user-walk`, `states-consistency`, `scope`, `copy` |
| `prototype` | the same four, and `design-system` |

In one message, start one `design-sigma:reviewer` agent per lens. Its prompt is absolute paths and
the target, nothing more, which keeps it independent: the lens file, every file of the input
folder by name, and "target: journey" or "target: prototype". The `copy` reviewer also gets
`${CLAUDE_PLUGIN_ROOT}/shared/copy-rules.md`. When that agent type is not available (the kit is
read rather than installed), use a general agent and put the text of
`${CLAUDE_PLUGIN_ROOT}/agents/reviewer.md` at the top of its prompt.

When Codex CLI is present (P5), start one more reviewer in the same message, with Bash in the
background: a different model family, through the two lenses that find the most. The images come
last, because `-i` takes every argument after it:

```sh
codex exec --sandbox read-only --skip-git-repo-check -C <input folder> -o <round folder>/codex.md \
  "You are a reviewer. Follow ${CLAUDE_PLUGIN_ROOT}/agents/reviewer.md. Apply two lenses to the \
   files in this folder, one reply block per lens: ${CLAUDE_SKILL_DIR}/lenses/user-walk.md and \
   ${CLAUDE_SKILL_DIR}/lenses/states-consistency.md. Target: <target>." \
  [-i <up to 6 key PNGs, for prototype>]
```

Save each reviewer's reply as `<round folder>/<lens>.md`. Done when every reviewer has a saved
reply, or its failure is written into `review.md` with the error.

## 3. Consolidate

Write `<round folder>/review.md`:

- Merge findings about the same place and the same problem. Keep the strongest evidence, list
  every lens and check that raised it, and say where reviewers disagree.
- Drop, with the reason, a finding that has no evidence or that asks for the output of a later
  stage.
- Tag each: **behavior** (what is shown or what happens changes), **visual** (form only), **copy**
  (wording only). A `journey` finding is behavior or copy, since nothing has a form yet.
- Rank: blocks the outcome, then confuses, then polish.
- `prototype`: read the owner's Figma comments on the prototype page (`get_comments`) and add each
  as a finding raised by the owner, already accepted.

Show the owner in chat: one verdict line, then the top findings (at most 15) as a table with
number, where, finding, raised by, tag, recommendation. The rest stay in the file, open.

Done when every reviewer finding is merged, dropped with a reason, or listed.

## 4. The owner reacts

Ask for an answer per number: accept, reject or discuss. A short form counts ("accept all but 4
and 12"); a number the answer does not cover stays open. Figma comments the owner adds now become
findings the same way. Write each reaction into `review.md`.

Done when every finding shown has the owner's reaction.

## 5. Route

Give the owner the next command for what they accepted. Each skill reads the accepted findings
from this `review.md`. `/design-sigma:edit-copy` is for a full pass over every string, when the
owner wants one; single copy findings do not need it. Behavior goes first: a new brief version can retire visual and copy
findings.

| Accepted | Next |
| --- | --- |
| behavior, accepted with its concrete fix (`prototype`) | `/design-sigma:make-prototype <slug>`: fix mode draws it and records it in the brief's Decisions |
| behavior, any other | `/design-sigma:define-task <slug>`: the brief changes and the owner approves its new version before anything is drawn |
| the owner asks for new content after seeing the work | `/design-sigma:define-task <slug>`: a new brief version; say whether the slice should split. A prototype that stops here gets the header "Ended without approval: scope grew, <date>" |
| visual | `/design-sigma:make-prototype <slug>`, which works in fix mode |
| copy | the skill that owns the work, which applies the accepted rewrites itself: `journey` → `/design-sigma:define-task <slug>`, `prototype` → `/design-sigma:make-prototype <slug>` |
| nothing | `journey`, on the owner's word that drawing starts: `/design-sigma:visual-language <slug>` when the brief names no design system, otherwise `/design-sigma:make-prototype <slug>`. `prototype`: ask the owner whether they approve this version |

The prototype is ready for implementation only when the owner says they approve this version:
write their words and the date into the `prototype.md` header. A clean review is the moment to
ask, and only their answer is the approval. Ask it as its own question, apart from the reactions:
"accept the fixes" is not "approve the prototype".

Two rounds per target at most. What still fails in round 2 is listed for the owner to decide as it
is; a third round runs only when they ask for one.
