# Preflight

Run the checks the calling skill lists, in order, before its first step. Stop at the first failure
and give the user its message, filled in. When all pass, say so in one line.

| # | Check | How | Message when it fails |
| --- | --- | --- | --- |
| P1 | Figma MCP is connected | `whoami` answers | "Figma MCP is not connected. Run `claude plugin install figma@claude-plugins-official`, restart Claude Code, then `/mcp` → figma → Authenticate." |
| P2 | Write to canvas is available | the `use_figma` tool is in your tool list, and the `figma-use` skill can be loaded | "Your Figma MCP connection has no `use_figma`. It needs the remote server (`https://mcp.figma.com/mcp`), a Full seat on a Professional, Education, Organization or Enterprise plan, and edit access to the file." |
| P3 | Mobbin MCP is connected | one `search_screens` call with a one-word query returns results | "Mobbin MCP is not connected. Run `claude plugin marketplace add mobbin/skills`, `claude plugin install mobbin@mobbin`, then `/mcp` → mobbin → Authenticate. Search needs a Mobbin Pro, Team or Enterprise plan." |
| P4 | Edit access and clicks | in the file settled by "The file" of `figma-rules.md` (create it now when the brief says to create one), on your own page when you have one, else on a scratch page: add two empty frames, set one click from the first to the second with `setReactionsAsync`, read `reactions.length` back, remove what you added (a scratch page is removed in a second call, from another page: Figma refuses to remove the current one) | Permission error: "You need edit access to <file>. Ask its owner, or name another file." Missing property: see "Missing property" below. |
| P5 | Codex CLI, optional | `codex --version` | Not a failure. Say once: "Codex CLI not found: every reviewer runs in Claude." |

## Missing property

An error of the form `no such property 'setReactionsAsync' on FRAME node` means the Plugin API
sandbox did not expose that property in this call. It has been seen to come back within minutes.
Retry after a few minutes, then on a fresh frame on a new scratch page. Only when it still fails,
tell the user the error text with its Figma Debug UUID, and offer the fallback: frames laid out on
the canvas in journey order (a storyboard), with the click map written into `prototype.md` so the
clicks can be added later.

## Mobbin scope

Use the search tools only: `search_screens`, `search_flows`, `search_sections`. Saving content,
creating collections and commenting change the user's Mobbin account and need the user's explicit
request each time.

## Entry gate

Every skill that takes an input starts with its entry gate: the inputs its opening names (`ask`
takes none). Check them before anything else, the checks above included. When an input is missing
or not ready, do none of the skill's work. Reply in this form and stop:

```
Not ready, because:
- <what is missing or not ready, and where it was expected>
Next: <the command, or the answer from the owner, that makes it ready>
```

A gate never passes on a guess: an input you would have to invent is missing.
