# Design Sigma

Six skills and one standalone Figma audit for Claude Code that take a rough product idea to a clickable Figma prototype the owner
has approved. Before anything is drawn, independent reviewers check the journey. The prototype
counts as ready only when the owner says so.

The product is the sequence of skills. It needs no tracker, no pull requests and no workflow
engine. You call each stage yourself, in order, and any stage works on its own once its input
exists.

## Principles

- **Ask only what the owner alone can decide.** Agents look up the facts they can find. Questions
  come in short waves, each with a recommendation and its trade-off.
- **Audience first.** Changing the audience late means redrawing everything.
- **One source per truth.** The brief decides what is shown, the visual language decides how it
  looks, and Figma holds the layout. A conflict is resolved upstream first.
- **Reviewers did not write the work and change nothing.** Several reviewers read the same work
  in parallel, each through its own lens, and one summary brings their findings together. Fixes
  go back to the skill that made the work.
- **A behavior change returns to the owner. A visual fix does not reopen the brief.**
- **Nothing is ready until the owner approves it.** A clean review does not count as approval.

## The skills

| Skill | Takes | Returns | Stops for you |
| --- | --- | --- | --- |
| `/design-sigma:define-task` | An idea and whatever is already known. It first checks that the request names a problem with evidence, a person, a decision and an outcome with a measure, and asks for what is missing before it writes anything | `brief.md`: why, audience, outcome, non-goals, constraints (with the Figma file to draw in), journey, screens with their states and key strings, data, decisions, acceptance criteria | Waves of at most three decisions; approval of the brief |
| `/design-sigma:review journey` or `/design-sigma:review prototype` | The brief, or the prototype's evidence and your Figma comments | `review.md`: merged findings, each with evidence, the lenses that raised it, and a behavior, visual or copy tag | Your answer on each finding (a short form such as "accept all but 4 and 12" counts); explicit approval of the prototype |
| `/design-sigma:visual-language` | The approved brief | Two or three directions on one sample screen, then foundations and core components on a `Design system` page; `visual-language.md`. Run where a design system already exists, it records that one and does not stop | Choosing a direction; approving the look |
| `/design-sigma:make-prototype` | The approved brief and the visual language | One Figma page with every screen and state, clicks wired; every action the brief names wired or listed with the reason; `evidence/` (a PNG per frame, `text.json` with every frame's text, `clicks.json` with every click and where it leads, one file of script checks); `prototype.md` | One message with the questions the brief cannot answer, if any |
| `/design-sigma:edit-copy` | A brief, a prototype's text, accepted copy findings, or any list of strings | A table of rewrites, each with its reason, with generic AI phrasing removed; `copy-edits.md` | Approving changes to key strings |
| `/design-sigma:ask` | Your situation | Which skill to type next and why: the main flow, its branches, and what to do when something changes midway | Nothing: it only answers |

For an existing Figma file, [`/design-sigma:audit-figma`](skills/audit-figma/SKILL.md)
is a standalone audit for design system bindings, render behavior, and handoff metadata. It
produces a designer decision list and can apply reviewed deterministic repairs to an approved copy.
A whole page is audited in one call; the repair path covers about 15 nodes per call: see Status.

Every skill except `ask` starts with an entry gate. When its input is missing or not ready it does no work and
answers `Not ready, because:` with what is missing and the command that fixes it.

The usual order is `define-task`, `review journey`, `visual-language` (skipped when a design
system exists), `make-prototype` and `review prototype`: the journey is fixed before a system is
built for it. Each skill ends by naming the next command. A review sends accepted findings back to
the skill that made the work: behavior changes go through `define-task` and you approve the brief's
new version; visual and wording fixes go to the skill that owns the work (`define-task` for the
journey, `make-prototype` for the prototype). `edit-copy` is a full pass over every string, when
you want one.

Working files go to `design/<slug>/` in your project, or to a folder you name. With several
slices, pass the slice name or folder: `/design-sigma:review journey shedshare`.
Not sure what comes next? Type `/design-sigma:ask`.
[`examples/shedshare/brief.md`](examples/shedshare/brief.md) is a filled brief for a fictional
product.

## Install and setup

### What you need

| Need | For | Without it |
| --- | --- | --- |
| [Claude Code](https://code.claude.com/docs/en/setup) | every skill | nothing runs |
| A Figma account with a Full seat on a Professional, Education, Organization or Enterprise plan, and edit access to the file you draw in | `visual-language`, `make-prototype`, `review prototype` | you can still write and review the brief |
| A Mobbin Pro, Team or Enterprise plan | references from shipped products in `visual-language` and `make-prototype` | those two skills stop at their preflight and ask you to connect it |
| Optional: Codex CLI, signed in | one reviewer from a different model family | every reviewer runs in Claude |

`define-task` and `review journey` need only Claude Code, so you can start there and connect Figma
and Mobbin when the brief is approved.

### Steps

1. **Design Sigma:**

   ```sh
   claude plugin marketplace add d1r1/design-sigma
   claude plugin install design-sigma@design-sigma
   ```

   To try a local checkout without installing it, run `claude --plugin-dir ./design-sigma`.
   Source: [Claude Code plugins](https://code.claude.com/docs/en/plugins/publish).

2. **Figma MCP and its skills:**

   ```sh
   claude plugin install figma@claude-plugins-official
   ```

   Restart Claude Code, run `/mcp`, choose `figma`, then **Authenticate**, and allow access in the
   browser. Source: [Figma remote server
   installation](https://developers.figma.com/docs/figma-mcp-server/remote-server-installation),
   [write to canvas](https://developers.figma.com/docs/figma-mcp-server/write-to-canvas).

3. **Mobbin MCP:**

   ```sh
   claude plugin marketplace add mobbin/skills
   claude plugin install mobbin@mobbin
   ```

   Run `/mcp`, choose `mobbin`, then **Authenticate**, and sign in to Mobbin in the browser. The
   kit only searches Mobbin and never saves, collects or comments. Source: [Mobbin MCP for Claude
   Code](https://docs.mobbin.com/mcp/clients/claude-code-cli).

4. **Optional: Codex CLI.**

   ```sh
   npm install -g @openai/codex
   ```

   Run `codex` once and sign in. When `codex` is on your PATH, `review` adds it as one more
   reviewer, running in Codex's read-only sandbox. Source: [Codex
   CLI](https://github.com/openai/codex).

### Check it works

Restart Claude Code, then:

- `/mcp` lists `figma` and `mobbin` as connected;
- `/design-sigma:ask` answers with the main flow;
- `/design-sigma:define-task <your idea>` starts the first brief.

Each skill that uses Figma, Mobbin or Codex runs a short preflight first
([`shared/preflight.md`](shared/preflight.md)). When access is missing, it stops with the exact
command or setting that fixes it.

## Recommended setup

A recommendation, not a requirement; the trials below did not compare models:

| Stage | Model |
| --- | --- |
| `define-task` | Claude Fable 5.2, high effort |
| `visual-language`, `make-prototype` | Claude Opus 5.5, high effort |
| `review` | Claude reviewers plus one Codex reviewer (tested with Codex CLI 0.170) |

What matters most is that the reviewers are independent: a fresh context and, when available, a
different model family. The exact model names matter less.

## Status

Version 0.1.6 ([release notes](CHANGELOG.md)). Two trials on a real product dashboard, each about one hour, ran `define-task`,
`review journey`, `visual-language` on an existing design system, `make-prototype` with clickable
frames, `review prototype` and the fix mode. Both briefs were approved; the first prototype was
approved after its fixes.

- Verified: briefs that cite their sources instead of restating them; the "is this enough on each
  screen?" question catching scope wishes before drawing; reviewers given the sources (noise fell
  from about 70% of findings to 16 to 24%); clicks set through Figma MCP; local components when
  the design-system page belongs to someone else.
- Added in 0.1.3 from a dashboard port and a mobile redesign that used a similar process: the
  brief pins its reference and scope, reviewers check that actions, forms, saves and payments
  really continue, and a walk says whether it viewed static frames or verified behavior.
- Checked in 0.1.4 on the example product, from the first request to a reviewed prototype:
  `define-task` refused a request with no problem, person, decision or outcome and accepted it
  once they were given; three passes of `review journey` over the example brief; `visual-language`
  and `make-prototype` drew 34 frames in a new Figma file with a click map of 64 rows; `review
  prototype` ran five lenses and a Codex reviewer over that evidence. What the run showed is
  fixed in the skills. Its limits: no owner took part (the look and the prototype are not
  approved), the prototype's own findings were not fixed in Figma, the prototype links were not
  opened in a browser, and the run's files are not in this repository.
- `audit-figma` was run on a copy of a real product file. The audit runs inside Figma and
  returns only findings, so one call covered the whole design-system page: 4,379 nodes, complete
  coverage. The first run gave 2,914 findings, most of them noise, and the rules were made
  quieter. The second run gave 1,067: 854 are instances with no code mapping supplied, 73 are
  `auto-layout` rows nobody has read yet, and the other 140 collapse into 72 rows that were read
  one by one (focus rings drawn outside their component, one unbound button, one property named
  like a reserved JSX prop). No designer has judged these rows yet. It offered no repairs, and
  repairs on a copy were not run. The repair path still needs a raw capture, which holds about
  15 nodes per call.
- Not yet tried on real work: `visual-language` building a system from scratch (tried only on the example product), `ask`, `edit-copy` on its
  own, and the reference search in `shared/references.md`.

## Safety

The kit writes only to the Figma file the brief names (it asks when the brief names none), only on
pages it creates and on the design-system page, and it never changes sharing or members. It reads Mobbin and never writes to your account.
Reviewers have read-only file tools. `audit-figma` is the exception: it has no brief, reads a
frozen original with read-only tools, and repairs existing nodes only on a copy you approved.
