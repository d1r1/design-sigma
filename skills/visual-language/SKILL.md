---
name: visual-language
description: Agree the product's look with the owner and build its foundations and core components on a Figma design-system page.
disable-model-invocation: true
argument-hint: "[slice]"
---

# Visual language

You give the product one approved look before any journey is drawn, so screens are composed from
a system instead of values invented per screen. Visual only: colour, type, spacing, shape and core
components. Logo and brand identity belong to other work.

Slice: `$ARGUMENTS`: a name under `design/`, or the path of the slice folder; without it, the only
folder under `design/`, or ask which. Input: the approved brief `design/<slug>/brief.md`. Entry
gate: when it is missing or its header says "not yet", stop in the entry-gate form of
`preflight.md` and point to `/design-sigma:define-task`. Output: a design-system page in the Figma
file and `design/<slug>/visual-language.md`.

The shared files are `${CLAUDE_PLUGIN_ROOT}/shared/preflight.md` and
`${CLAUDE_PLUGIN_ROOT}/shared/figma-rules.md`.

## 1. An existing system

When the brief or the project names a design system (a Figma library, a file with variables and
components, tokens in code), record it instead of making one. When the project already documents
it with node ids, read that document and open Figma only for what it lacks. Otherwise run check P1
of `preflight.md` when it lives in Figma, and read it: `get_libraries`, `search_design_system`,
`get_variable_defs`.
Write `visual-language.md` from it: where tokens, text styles and components live, and what the
brief's screens need that it lacks (`make-prototype` adds those when a screen first needs them).

Done when `visual-language.md` is written. Report the gaps and point the owner to
`/design-sigma:make-prototype <slug>`. Steps 2 to 5 are for a product with no system.

## 2. Preflight

Read `figma-rules.md`, then run checks P1 to P4 of `preflight.md`.

## 3. Directions

Find references for the brief's audience and its most important screen as
`${CLAUDE_PLUGIN_ROOT}/shared/references.md` says. Pick six to nine screens that fit the audience
and the moment. Group them into two or three **directions**, each one line of idea plus what it
takes from which reference: a pattern, a density, a type contrast (structure, not a product's
look).

Draw the brief's most important screen once per direction, at the main width, with the brief's key
strings, side by side on a page `Visual language: directions`. Show the owner, with one line per
direction and your recommendation.

Done when the owner has picked a direction, or a mix stated in their words.

## 4. Foundations and core components

On a page `Design system`, build from the chosen direction:

- **Variables**: a primitive palette and semantic tokens aliased to it (background, surface, text,
  border, accent, success, warning, danger), spacing steps, radii, the minimum touch target.
- **Text styles**: a short scale; body at least 16 px.
- **Core components** the brief's screens obviously need (button, input, list row, card, top bar
  or navigation, tag), each with the variants its states need. Further components are added later,
  when `make-prototype` first needs them.

Then rebuild the direction screen from these components and styles only, as the check.

Done when a script over the rebuilt screen finds every fill, stroke and text bound to a variable
or a style, and every core component has its variants.

## 5. Record and approve

Write `visual-language.md`: the file link and page ids; the direction and the owner's words; the
token table; the text styles; the components with node ids; rules in one line each (one accent per
screen, one main action, the minimum text and target size). Show the owner the rebuilt screen and
the page link.

Done when the owner approves the look. Next: `/design-sigma:make-prototype <slug>`.
