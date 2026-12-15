# Figma audit workflow

## Capture and report

Run from this skill's directory. Node.js 18 or later is sufficient. The script accepts local JSON and makes no network requests.

**Two ways to read a file.** A `use_figma` call returns at most 64,000 bytes, and a raw captured node takes about 4,000, so a raw capture (steps 1 to 3) holds about 15 nodes per call. Use it only for the nodes of an approved repair. To audit a page or a large component set, run the audit inside Figma instead: save `audit-input.json` with `{"action":"audit","rootIds":["1:2"]}`, generate the code with `node scripts/audit.cjs emit audit-input.json policy.json > audit.js` (the policy is optional), and use the complete emitted script as the `use_figma` code. It returns `auditedNodes`, `coverage`, `fontInventory`, `counts` per check for the whole scope, and `rows`: as many findings as fit one return. When `next` is a number, emit again with `"offset": <next>`. A large scope has thousands of rows: read `counts` first, then emit with `"checks": ["binding","out-of-bounds-paint"]` to page through only the checks under review. Findings that differ only by node and position come as one row with `count` and up to 50 `nodeIds`; `counts` still counts every finding. Each row carries `list`: `designerDecisions`, `acceptedExceptions` or `fixCandidates`. State the covered roots, their node count and which checks were read row by row; `counts` alone does not show what each finding is. This script only reads. To repair a row from `fixCandidates`, capture that node with steps 1 to 3 and follow the repair section.

1. Save `capture-input.json` with `{"action":"capture","rootIds":["1:2"],"styleIds":["S:example"],"variableIds":["VariableID:1:2"]}`. Use explicit page or scene IDs from the official file metadata. Include only known style and variable IDs needed to verify target bindings. A page loads all descendants. Use component-sized roots for large documents. Boundary ancestors are included for clipping and ownership.
2. Generate the code with `node scripts/audit.cjs emit capture-input.json > capture.js`. Use the complete emitted script as the official `use_figma` code, targeted at that file and session. Save the returned object as `snapshot.json`. Check all requested roots and reconcile the audited count against Figma metadata. For a frozen source use `get_metadata`, `get_screenshot`, `get_variable_defs`, `get_code_connect_map`, and read-only browser inspection. These views give partial evidence. A missing editor value stays unknown.
3. Run `node scripts/audit.cjs audit snapshot.json policy.json > audit.json`. A run without policy inventories findings and cannot offer inferred repairs. Policy entries reference stable component, variable and style keys from the approved library or local system. Use the IDs resolved in the current file for preflight. Confirm intended asset semantics with the designer or system owner.
4. Review `coverage` and `designerDecisions`. Use the [frozen export contract](frozen-export.md) for metadata completeness and joins. Report the Figma node URL, observed field and expected value or missing evidence, proposed options, and design impact. Record accepted literals, purposeful overlays or intentional local icons with a reason. Export `acceptedExceptions` with decisions so repeated runs retain context. Treat capture and output as private project evidence.

Example policy (replace the example IDs and evidence, and omit unknown values):

```json
{
  "iconNamePattern": "^Icon /",
  "iconKeys": ["approved-library-component-key"],
  "nodes": {
    "1:2": {
      "layout": {"layoutMode": "HORIZONTAL", "paddingLeft": 8},
      "bindings": {"paddingLeft": {"variableKeys": ["space-small-key"]}}
    },
    "1:3": {"bindings": {"fills": {"styleKey": "surface-style-key"}}},
    "1:4": {"instance": true, "iconKeys": ["approved-library-component-key"]},
    "1:5": {"allowOverflow": true, "codeProps": true}
  },
  "paintStyles": {"surface-style-key": {"id": "S:example"}},
  "spacingVariables": {"space-small-key": {"id": "VariableID:1:2"}},
  "exceptions": {"1:6": {"library-icon": "Approved product-specific glyph"}},
  "codeProps": {
    "button-key": {
      "component": "Button",
      "source": "Reviewed Code Connect mapping and Button prop declaration at the same revision",
      "codeTypes": {"size": ["small", "large"], "disabled": "boolean", "children": "string"},
      "props": {
        "Size": {"type": "VARIANT", "code": "size", "values": {"S": "small", "L": "large"}},
        "Disabled#1:2": {"type": "BOOLEAN", "code": "disabled", "values": {"true": true, "false": false}},
        "Label#1:3": {"type": "TEXT", "code": "children"}
      },
      "designOnly": {"Internal state#1:4": "Demonstration-only visibility"}
    }
  }
}
```

- `fonts` maps each exact `family/style` to `figma` and `browser` evidence records. Each record needs `version` from OpenType name ID 5, `sha256` of the actual file, `axes` as an array of strings such as `wght:100:400:900` (empty for static), and `source` documenting how that file was confirmed for the runtime. The Figma font name and current CSS declaration alone leave the version unverified. Separate legitimately different subsets from unknown files through the designer decision. Run `ttx -t name -t fvar -o - FILE` with WOFF2 support or an equivalent binary inspector.
- `bindings` covers `fills`, `strokes`, `effects`, `layoutGrids`, `text` and the captured scalar auto layout fields. Check text per styled run. For a mode dispute inspect collection modes and the resolved variable with the consumer node. Match semantics by key and inspect nested aliases. A value with no applicable semantic role can remain literal after review.
- An icon selector marks candidates. Verify the actual icon name, glyph, variant, library origin and component key, including intended local exceptions. Detached metadata is positive evidence of a detached instance. A plain frame with an expected instance is a candidate requiring inspection.
- Visible paint outside its own geometry is measured from axis-aligned render bounds. The clipping pass compares it with ancestor bounds. Rotations, masks, strokes and special effects can require an export to decide what is visible. `allowOverflow` records intent for the node itself. It leaves clipping at ancestors observable.
- Auto layout reports policy mismatches, absolute and fixed children, and manual frames with multiple visible children. Compare fill, hug, fixed values and content behavior at different widths. A manually drawn graphic or intentional overlay can be valid.
- Check code props against the actual Code Connect mapping or a verified repository contract. Use the Figma property IDs including suffixes, exact variant options, boolean/instance conversions and any design-only rationale. Use `codeTypes` for scalar types or enumerated code values. Complex objects, JSX, nested instances and unsupported slot conversions require manual verification. The audit uses the supplied contract and does not publish a mapping. React is the default framework. Set `framework` in policy or on an individual mapping when the target uses another framework. React data mappings cannot target `key`, `ref`, `__self` or `__source`. An unmapped Figma property with one of those labels also enters the designer list. Preserve the full Figma ID and review a unique ordinary code prop, for example `Key#240:11` → `keyLabel`. Treat a deliberate React ref as its own API and review it separately. [React special props](https://react.dev/warnings/special-props).

## Verify a writable copy

Use an authorized official duplicate mechanism into an approved location with acceptable inherited sharing. Record the source key, returned distinct target key, account or project context, destination and the official creation evidence. For an approved existing copy, require an official creation record tying the two keys together. A name, pasted URL or visually similar layout alone cannot establish ancestry. Verify the target via its own session. Keep the original frozen. Figma's branch operation records a checkpoint in the main file, so use branching only for a source whose owner permits that change. A missing or uncertain permission, scope, ancestry or key requires audit-only mode. [Figma branching](https://help.figma.com/hc/en-us/articles/360063144053-Guide-to-branching), [Figma REST duplicate file](https://developers.figma.com/docs/rest-api/file-endpoints/#post-duplicate-file), [Figma copy and duplicate](https://help.figma.com/hc/en-us/articles/360038511533-Duplicate-or-copy-files).

Capture the verified copy before planning changes. Ask for approval of the distinct target, node scope and individual `fixCandidates` rows. Copy approval is required even when the operator can edit the source. Use an exclusive write window on the copy. Generate the apply code using `node scripts/audit.cjs emit apply-input.json snapshot.json policy.json > apply.js`, with these fields:

```json
{
  "action": "apply",
  "rootIds": ["1:2"],
  "copy": {
    "approved": true,
    "sourceKey": "verified-source-key",
    "targetKey": "verified-distinct-copy-key",
    "mechanism": "official-duplicate",
    "frozenKeys": ["key-of-any-other-file-that-must-never-be-written"],
    "receipt": {
      "reference": "Path or URL of the reviewed official evidence",
      "sourceKey": "verified-source-key",
      "targetKey": "verified-distinct-copy-key"
    }
  },
  "fixes": []
}
```

The receipt fields transport the operator's ancestry verification. Verify the official evidence before filling them. Set `fixes` to the reviewed rows for this capture. Use the same root IDs on the approved copy. The emitter rederives eligible rows from this policy and the complete live snapshot. An archive, missing coverage, or a changed scope cannot supply repairs. The setter script requires the sandbox's live `figma.fileKey` and rejects every key listed in `copy.frozenKeys`, keys that are not bare file keys (a URL is refused), equal source and target keys, mismatched identities, and missing approval. Some Figma plugin environments do not expose `figma.fileKey`. In those environments keep apply disabled. [Figma fileKey](https://developers.figma.com/docs/plugins/api/figma/#filekey).

The two automatic repairs attach an approved local style to an eligible shape with an identical literal solid paint, or attach an approved local float variable to an auto layout spacing value that matches in all of the variable's modes. Batches preflight every candidate. The script checks live scope, ownership, bindings and value again before each setter, checks what Figma stored afterwards and stops at the first failure. Completed rows remain applied. Capture again and confirm before resuming. Inherited component internals, locked layers, imports, structural changes and semantic alternatives go to the designer's list.

## Render calibration

1. Use known references for text at matching font axes and screen scale, focused controls including visible overflow and clipped counterparts, and library icons including variants. Cover an unchanged control. Record frame, state, browser, font file identity, DPR, capture rectangle, sampling method, visual background, accepted threshold and baseline.
2. Capture actual PNGs via Figma's screenshot tool or an approved export. Collect browser geometry and screenshots after font and state readiness. Match logical bounds and explicitly include paint overflow. Compare the same crop and background using the project's visual oracle and published thresholds. Report pixel delta, dimensions, ink bounds and clipping. Pair this with keyboard focus and state checks.
3. Change only one of font, sampling or layout per diagnostic run. Rerun affected fixtures and unchanged controls. The product owner defines an acceptable near-zero threshold. Without a same-state paired render, approved tolerance and regression coverage, report partial calibration. Preserve the first result from the copy and subsequent retries.
4. The optional local browser probe in `tests/browser-oracle.cjs` controls a Chrome sample using two local WOFF2 binaries. It confirms loaded faces and compares the native text raster and a focus box. It supports isolating font effects and uses no product component or Figma screenshot. Use `node tests/browser-oracle.cjs CHROME FONT_A FONT_B` from the skill directory.

### Validate browser evidence

Run `node scripts/calibrate.cjs EVIDENCE.json` before interpreting pixel diffs. It exits 1 on missing or mismatched measurements. Declare one capture profile per calibration run and enumerate every required fixture, including icons and unchanged controls. Use `native` at 1× and `area` at larger integer scales. This check verifies measured evidence against the manifest. The browser runner performs all resource captures, downsampling and image comparison.

- `profile`: `scale`, `resolve`, and six-digit lowercase hex `background`.
- `expected[]`: unique `id`, logical `size` as `[width,height]`, and `fontSha256` for the pinned face if the fixture exercises it. When generated styles affect the fixture, include `stylesheet` with the expected source `revision`, SHA-256 of the current served asset built from that revision, and a `probe` of `{selector, property, value}` for a meaningful computed rule. Establish expectations from the current source and an independent rebuild or a trusted build manifest.
- `observed[]`: same `id`, `capture` containing the browser's actual `dpr`, raw PNG `rawSize`, post-resolve PNG `resolvedSize`, actual `resolve` and `background`. For a configured font, include `font` with `loaded` from the named `FontFace` and `sha256` from the response body. For a configured stylesheet, include the applied response's `status`, `revision`, `sha256`, and the same `probe` with the browser's computed `value`. Omitted font or stylesheet requirements leave those checks outside the run.
- After a source change, invalidate the generated stylesheet once per source revision before comparison. Check both the response and its applied rule. HTTP 200 or a fresh URL alone can hide an omitted utility.
- For exterior paint, check a visible focus state and clipped counterpart with a PNG crop that includes the gutter. Verify keyboard focus and unchanged layout geometry in the browser. The Figma audit can find possible clipping but cannot establish keyboard behavior or pixels in the browser.
- The optional integration probe runs four local Chrome scenarios. Run `node tests/browser-preflight.cjs CHROME NODE_MODULES_DIR FONT.woff2` with existing `playwright` and `pngjs` modules. It verifies font loading, checks raw and resolved captures, reproduces a stale HTTP 200 stylesheet and checks that clipping changes an exterior focus pixel.
