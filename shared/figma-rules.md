# Figma rules

Read before the first write to Figma. They hold for every skill that writes there.

## Before writing

- **Session.** Call `create_session` with the file key before any other file tool, and reuse its
  session id for the rest of the task.
- **The `figma-use` skill** (from the official Figma plugin) is loaded before every `use_figma`
  call. Follow it; it carries the Plugin API details these rules leave out.
- **The file.** Draw in the Figma file the brief names under Constraints. When the brief says to
  create one, use the file `visual-language.md` or `prototype.md` already records, or create it.
  When the brief names none, ask the owner which file to edit. Record the link in your output
  note, and say the file and your page in one line before the first write.

## While writing

- **One writer per page.** Create your own page, record its id, and reach every node from that id
  with `figma.getNodeByIdAsync`. Treat `figma.currentPage` and whatever page is open as unknown.
- **Your nodes only.** Change and delete only nodes you created in this task. The design-system
  page is the one shared place, and only the skills that say so add to it. Sharing, members and
  comments stay read-only.
- **Values from the system.** Every colour, text style, spacing step, radius and component comes
  from the visual language (`visual-language.md`) or the project's existing system. When a screen
  needs something new, add it to the design-system page once and use it everywhere: one value for
  all screens. When that page has another owner, build the piece once as a local component on your
  own page and list it in your output note under "Components to add to the system".
- **Text verbatim.** Key strings are copied from the brief character for character. A string you
  would change, and any string you write yourself, goes into the proposals list.

- **Binding a radius** goes corner by corner (`topLeftRadius` and the other three): `cornerRadius`
  takes no variable.
- **Frames you create for layout** get `fills = []` and `clipsContent = false`, so they add no
  colour and cut nothing. To change the layout of an instance, wrap it in your own frame; the
  inside of an instance keeps the component's structure.
- **Look before you shoot.** After a change, screenshot one changed frame per kind and look at it
  before taking screenshots of all of them.
- **Reuse the project's drawing helpers** (a builder script, helper functions) when it has them.

## Clicks

- Set clicks with `setReactionsAsync` on the layer the user would tap: `ON_CLICK` with a `NODE`
  action and `navigation: 'NAVIGATE'` to the destination frame. A state that ends by itself takes
  the same action on an `AFTER_TIMEOUT` trigger, set on the frame. Prefer a plain layer or a frame
  child: on an instance, `setReactionsAsync` replaces the component's own reactions.
- A click area you add on top of a control (a hotspot) has `opacity = 0`, so the control under it
  stays visible.
- A frame never links to itself (Figma rejects it). Set `flowStartingPoints` on the page, one per
  flow: one for each way into the journey at each width.
- After wiring, walk the reactions from each starting point in a script and list the frames nobody
  reaches and the frames with no way on. The target: no frame without a way on, and every
  unreached frame listed under "Opened directly" in `prototype.md`. The same script returns the
  click map: per frame name, one row for every layer that carries a reaction, with the trigger,
  the layer's name, the text on it or under it (the layer's name again when it has no text, so
  name an icon-only control for what it does), and the name of the destination frame. Read the
  destination from `reactions[i].actions[j].destinationId`.
- On `no such property ... on FRAME node`, follow "Missing property" in `preflight.md`.

## Evidence

Reviewers judge from these files alone. Save into the task's `evidence/` folder:

- `<frame>.png` per frame: a screenshot (`get_screenshot`). When it returns an asset URL, download
  it in the same turn: the URL expires;
- `text.json` for the page: one `use_figma` call returns, per frame name, the characters of every
  text node in reading order. Save the returned JSON unchanged; the text is read from Figma, never
  typed;
- `clicks.json` for the page: the click map of the reachability walk (see Clicks), saved as
  returned. A click that is not in this file does not exist for the reviewers;
- `checks.md` for the page: the output of the checking scripts, pasted as returned, one section
  per script: every node whose fill, stroke or text is bound to no variable or style; the smallest
  text size; the smallest node that carries a click; every node that carries a click and shows a
  visible fill (opacity above 0 and a visible paint), which may cover a control; the frames nobody
  reaches and the frames with no way on.

`<frame>` is the frame name in lowercase with spaces as hyphens.

A tool result is not a file. To save one "as returned", have the script also return the length
and a hash of its output, write the file, and compute both again on the file: they must match.
