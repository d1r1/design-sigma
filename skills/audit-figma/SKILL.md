---
name: audit-figma
description: Use when asked to audit existing Figma frames or components for design system drift or to apply reviewed Figma repairs on an approved copy.
---

# Audit Figma

Use this for Figma-to-Figma cleanup. Entry gate: without a Figma file key and a page or node scope, or when repairs are asked for and no approved copy is named, stop and reply `Not ready, because:` with each missing item and `Next:` with what to supply. Default to audit. Keep captures, policy, decisions, and render comparisons in the task's evidence folder.

1. **Establish the scope.** Record the source file key, frozen files, page or node IDs, asset and component authorities, and accepted exceptions. Read [capture and report](references/workflow.md#capture-and-report). Create an official Figma session and load the official `figma-use` skill before each `use_figma` call. On a frozen original use the dedicated read tools only. For an existing frozen export follow the [metadata and coverage contract](references/frozen-export.md). Use the read-only evidence available and report gaps as unverified.
2. **Audit.** Run the read-only capture on the working file, then run the local audit with the verified policy. Deliver node links, facts, specific decisions for the designer, and any eligible fix rows. Explicitly report missing sources, fields and coverage. Repeat on an explicit node batch if the connector truncates a response.
3. **Apply only with approval.** Follow [verify a writable copy](references/workflow.md#verify-a-writable-copy). Generate apply code only from complete live evidence for the reviewed rows, approved copy and node scope. The live file key must match at runtime. Stop on a failed write or read-back and preserve its result. Capture the same scope again and record each fixed or remaining finding.
4. **Calibrate.** Follow [render calibration](references/workflow.md#render-calibration). Record actual Figma and browser results with their sample, environment and tolerances. If blocked, report the exact operational dependency and which evidence was obtained.

Done when the report covers every requested category, the designer has specific decisions for ambiguous findings, and each approved repair has a verified read-back and render result or a named blocker.
