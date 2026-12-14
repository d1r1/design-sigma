---
name: ask
description: Ask which Design Sigma skill fits your situation. A router over the kit's skills.
disable-model-invocation: true
argument-hint: "[your situation]"
---

# Ask

You don't remember every skill, so ask. Describe where you are; the answer is the next command to
type and why. Every skill ends by naming the next one, so after the first step you mostly follow
along. Each of the other skills starts with an entry gate: when its input is missing it does no
work, says "Not ready, because:" with what is missing, and names the command that fixes it.

## The main flow: idea → approved prototype

1. **`/design-sigma:define-task <idea or documents>`** turns the idea into `brief.md`: audience,
   journey, every screen with its states and key strings. It asks at most three decisions at a
   time and ends with one line per screen and the question "is this enough on each screen?".
   Answer that one carefully: adding content later costs a redraw.
2. **`/design-sigma:review journey`** checks the brief with parallel reviewers before anything is
   drawn. It may run before you approve the brief. You answer each finding: accept, reject or
   discuss. Accepted changes go back to `define-task`, and you approve the brief's new version.
3. **Branch: does the product already have a design system?**
   - **No** → **`/design-sigma:visual-language`**: two or three directions on one screen, you pick
     one, then foundations and core components on a `Design system` page.
   - **Yes** → skip it, or run it once to record the existing system for the next steps.
4. **`/design-sigma:make-prototype`** draws the approved brief as one clickable Figma page, with
   screenshots, the text of every frame, the click map and script checks as evidence.
5. **`/design-sigma:review prototype`** checks the drawing. Walk the prototype and leave Figma
   comments while the reviewers work. Accepted fixes go back to `make-prototype`; behaviour
   changes go back to `define-task` first. Two rounds at most.
6. **You approve the prototype** in your own words. Accepting fixes is not approving.

Keep one working folder per slice: `design/<slug>/`, or a folder you name. With several slices,
pass the slice name to each command.

## When something changes midway

- **You want more on a screen after seeing it** → `/design-sigma:define-task <slug>`: a new brief
  version, then the flow continues from there.
- **Only wording is off** → the skill that owns the work applies it: `define-task` before drawing,
  `make-prototype` after.

## Standalone

- **`/design-sigma:audit-figma`**: an audit of an existing Figma file for design system drift, with
  reviewed repairs on an approved copy. It is outside the flow above.
- **`/design-sigma:edit-copy`**: a full pass over every string against the kit's copy rules. Single
  wording fixes from a review do not need it.

## Before the first run

Install the Figma MCP and the Mobbin MCP as the README's Install section says; the Codex CLI is
optional and adds a second-opinion reviewer. Each skill checks its access first and, when
something is missing, stops with the command that fixes it.

Before saying more about a skill than this page does, open its
`${CLAUDE_PLUGIN_ROOT}/skills/<name>/SKILL.md`. Recommend and stop: the person types the command.
