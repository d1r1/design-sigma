# Prior art: porting a design system between Figma and a shadcn/ui + Storybook library

## Question

Does a product, open-source tool or published team pipeline already do "the port" end to end, and what should a new open-source Claude Code plugin adopt, build on, or build itself?

- **A. Figma to code**: a Figma design system becomes a shadcn/ui + Tailwind component library with Storybook stories, component by component in dependency order, gated by a pixel comparison against the Figma frame, interaction tests, lint/type checks, a review by a different model, cheap workers with escalation, and resumable batch runs with progress and cost reporting.
- **B. Code to Figma**: a pixel-faithful Figma design system (components, variants, variables) built from an existing component library or Storybook.
- **C. Pre-port audit and renderer calibration**: lint the Figma file (unbound values, web-font differences, detached instances, effects outside bounds, variant names that do not map to props) and require near-zero difference on reference components before a batch starts.

Research date: **2026-12-14**. Every source below was read on 2026-12-14. Evidence stage for every entry is **documentation inspected** (vendor pages, READMEs, skill files). Nothing was installed or run, so no claim here is a test result.

## Short answer

1. Nothing found covers A end to end. Generators (Figma MCP, Builder, Anima, Locofy, v0, Kombai) produce code for a frame or an app; none documents a per-component library port in dependency order with a pixel gate against Figma, model escalation, or resumable batch reporting.
2. The pixel gate itself exists as small open-source pieces: [uiMatch][uimatch] (Figma node vs Storybook story, Playwright + pixelmatch, CI exit codes, experimental 0.x) and a Claude Code proof of concept for Angular ([psalkowski/figma-to-code][psal]).
3. B has one substantial first-party starting point: Figma's official [`figma-generate-library`][gen-lib] skill builds variables, components and variants from a codebase in dependency order with a state ledger. It validates by structure and screenshot review; no pixel-diff gate against the rendered story is described.
4. [story.to.design][s2d] covers much of B as a paid, interactive Figma plugin (args to variants, CSS custom properties to Figma variables); no API or CLI is documented. Figma's code-to-canvas capture produces [flat layers without library connection][c2c].
5. For C, linters exist but are split: plugins that need a person ([Check designs][check], [FigmaLint][figmalint], [Systemic Auditor][sysaud]) and small headless tools with partial rules ([figqa][figqa], [gooder-figma-loop][gooder], [figma-console-mcp][fcm]). None reports web-font differences, effects outside bounds, or variant-to-prop mapping together, and no renderer calibration step was found anywhere.
6. Reuse: Figma MCP + Code Connect, Storybook MCP and Vitest story tests, Playwright screenshots, pixelmatch or odiff, the Figma REST image endpoint, Style Dictionary. Build: orchestration, the audit rule set, calibration, and the gate policy.
7. No published engineering write-up of a team running LLM agents in batch to port a design system from Figma with visual regression as the gate was found in three searches.

## Entries

Legend: **A / B / C** are yes, partly or no with the specific limit. "Headless" means an agent can drive it without a person clicking in a UI.

| Entry | A (Figma to code) | B (code to Figma) | C (audit, calibration) | Price or licence | Headless | Verdict |
|---|---|---|---|---|---|---|
| **Figma MCP server** (remote and desktop) | Partly. `get_design_context`, `get_variable_defs`, `get_screenshot`, `get_metadata` supply code and design context for a selection ([tools][fig-tools]); Figma's own skill calls the output a reference to adapt and the screenshot "the visual target" ([skill][d2c-skill]). No batch, no pixel diff. | Partly. `use_figma` creates frames, components, variants, variables and auto layout through the Plugin API ([write to canvas][w2c]); limits: 48,000 UTF-8 bytes returned per call, cannot add new images itself, fonts must be uploaded to the Figma account, components published manually before Code Connect ([write to canvas][w2c]). | Partly. `use_figma` can run read-only Plugin API scripts ([gen-lib skill][gen-lib]); no ready audit tool in the [tool list][fig-tools]. | Available on all plans, but Starter and View/Collab seats are capped at a few tool calls per month: "up to 20" per [help centre][fig-help], "up to 6" per the [guide repo README][fig-guide] (the two disagree). Write to canvas needs Professional or higher ([write to canvas][w2c]) and "will eventually be a usage-based paid feature" ([README][fig-guide]). | Yes, MCP at `https://mcp.figma.com/mcp` ([docs][fig-mcp]). | **Build on**: it is the only first-party read and write path on plans below Enterprise. |
| **Code Connect** | Partly. Maps Figma components to code components and props so agents get "direct references to your actual code" ([docs][cc]); generates no components. | No. It "doesn't create Figma components" in any documented flow ([docs][cc]). | No. | CLI is MIT ([repo][cc-repo]). Feature needs a Dev or Full seat on Professional, Organization or Enterprise; Professional gets one library and one framework ([docs][cc]). | Yes, CLI plus MCP tools `get_code_connect_map`, `add_code_connect_map` ([tools][fig-tools]). | **Adopt as is** for prop and variant mapping: it is the official mapping format and feeds MCP output. |
| **Figma code to canvas** (`generate_figma_design`, `html_to_figma`) | No. | Partly. Captures a running UI "as flat layers, without a connection to your libraries"; binds matching colour, number and string variables only if the target file already has the library ([docs][c2c]). No components, variants or properties. | No. | Starter and above; remote server only ([docs][c2c]). Does not count toward MCP rate limits ([tools][fig-tools]). | Yes, MCP; a live site needs Playwright to inject the capture script ([docs][c2c]). | **Build on** only as a pixel reference layer, not as the library builder. |
| **Official Figma skills** (`figma-generate-library`, `figma-generate-design`, `figma-design-to-code`, `figma-code-connect`, `figma-use`) | Partly. `figma-design-to-code` governs a single implementation; requires adapting to the project stack and matching the screenshot ([skill][d2c-skill]). | Mostly, for structure. `figma-generate-library` builds foundations, then "the agreed inventory in dependency order", with variable scopes, code syntax, variants, a state ledger on disk and Code Connect at the end ([skill][gen-lib]). Validation is structural evidence plus "one visual review per coherent composition phase"; no numeric pixel comparison against the rendered story is described ([skill][gen-lib]). `use_figma` calls must be strictly sequential ([skill][gen-lib]). | Partly. The full-library path audits "accessibility, naming, and bindings" of what it built ([skill][gen-lib]); not a pre-port audit of an existing file. | No licence stated on the repository ([repo metadata][fig-guide]); skills are described as beta ([README][fig-guide]). | Yes, skill files plus MCP. | **Build on**: closest existing workflow for B; add the pixel gate and calibration on top. |
| **Figma Make** | No for a library. Turns prompts and designs into apps; a Make kit can take npm packages and library variables as context ([help][make]). Storybook, GitHub export and an API are not mentioned on that page. | Partly. `send_code_to_figma` imports a local project as a Make file or code layer ([tools][fig-tools]). | No. | Starter and above ([help][make]); credit costs not verified. | Not documented ([help][make]). | **Not useful**: app prototyping, not a library port. |
| **Check designs** (Figma) | No. | No. | Partly. Flags hard-coded colours, text styles, radius, spacing/padding, wrong-library assets, "components detached from their source library", contrast ([help][check]). No font-file check, no API. | Education (K-12), Organization, Government, Enterprise ([help][check]). | No API or headless access mentioned ([help][check]). | **Not useful** for an agent; useful as the rule list to copy. |
| **Figma REST API** | Partly. `GET /v1/images/:key` renders nodes at scale 0.01 to 4 as PNG, JPG, SVG or PDF ([docs][rest-files]); this is the headless source of the reference frame. | No. No endpoint writes nodes; Variables write is Enterprise only ([docs][rest-vars]). | Partly. Node JSON exposes `componentProperties`, `componentPropertyDefinitions`, `absoluteRenderBounds`, `absoluteBoundingBox`, `effects`, `clipsContent`, `componentId`; no detached-instance flag is documented ([node types][rest-nodes]). Variables read requires "a Full seat in an Enterprise org" ([docs][rest-vars]). | Included with Figma; image endpoint is Tier 1 with `file_content:read` ([docs][rest-files]). | Yes. | **Build on** for reference renders and CI checks. |
| **Builder.io** (Figma plugin, Projects, CLI) | Partly. Imports a Figma design and generates code in a project or from the command line; the CLI flow is interactive with Accept, Refine, Undo ([plugin][bld-plugin], [CLI][bld-cli]). No documented visual check against Figma. | Partly. "Export to Figma" copies a selection to the clipboard for pasting into the plugin ([plugin][bld-plugin]); manual. | No. | Free $0 (60 agent credits/month), Pro $24/user/month, Team $40/user/month, Enterprise custom ([pricing][bld-price]). | Partly: CLI exists but is interactive ([CLI][bld-cli]); component mapping docs not verified. | **Not useful** as a base: closed, metered, no library-port or gate. |
| **Anima** | Partly. Figma link to code with Tailwind and shadcn integrations; API, CLI and MCP listed "for agents" ([docs][anima-docs]). Variants, variables, Storybook stories and a diff gate are not mentioned. | No current Storybook-to-Figma feature found ([docs][anima-docs]). | No. | Free tier (5 Figma imports/month); Enterprise from $500/month; API by sales contact ([pricing][anima-price]). | Yes, MCP, API, CLI ([docs][anima-docs], [MCP][anima-mcp]). | **Not useful**: app/playground output, closed, API by sales. |
| **Locofy** | Partly. Plugin, CLI and MCP convert a Figma URL to frontend code ([docs][locofy]). Library, Storybook and gate behaviour not verified. | No (not mentioned, [docs][locofy]). | No. | Not verified (pricing page returned no content). | Yes, CLI and MCP ([docs][locofy]). | **Not useful**: no evidence of a library port or gate. |
| **TeleportHQ** | Partly. Figma import and export to HTML, CSS, React, Next.js, Vue, Angular "for websites" ([pricing][teleport]). Tailwind not mentioned. | No. | No. | Pro $14/month, Premium $28/month ([pricing][teleport]); code generators are MIT ([repo][teleport-repo]). | Not documented. | **Not useful**: website builder. |
| **Supernova** | Partly. Imports Figma variables, runs automation pipelines and custom code exporters; has Storybook data sources and MCP ([pricing][supernova]). Token and documentation pipeline, not component generation with gates. | No. | No. | Starter free, Pro $199/month, Enterprise by sales ([pricing][supernova]). | Yes, MCP and SDK ([pricing][supernova]). | **Not useful** for the port; an alternative token pipeline. |
| **Tokens Studio** | Partly. Figma plugin for tokens with Git sync providers (GitHub, GitLab, Bitbucket, Azure DevOps) and import from Figma variables and styles ([docs][ts-docs]). Tokens only. | Partly. Exports tokens to Figma ([docs][ts-docs]). Tokens only. | No. | Plugin is MIT ([repo][ts-repo]); platform Free €0, Team €39/month, Organization €499/month, Git sync listed as paid ([pricing][ts-price]). | Partly: plugin UI; `sd-transforms` is a MIT library ([repo][sd-tr]). | **Not useful** unless the source file already uses it. |
| **Style Dictionary** | Partly. Token build system, CLI `style-dictionary build` and Node API, "forward-compatible" with the DTCG spec ([docs][sd]). Tokens only. | No. | No. | Apache-2.0 ([repo][sd-repo]). | Yes, CLI and Node. | **Adopt as is** if a token transform step is needed between Figma variables and CSS. |
| **story.to.design** | No. | Mostly. Generates Figma components from Storybook, Backlight or Histoire with auto layout "whenever possible", links nested components, maps story args to variant properties, simulates hover, focus and active as variants, turns CSS custom properties into Figma variables with modes and binds layers to them, and syncs on change ([product][s2d], [docs][s2d-docs]). Pixel fidelity is not measured or gated in the docs. | Partly. Has a missing-fonts mapping step ([docs][s2d-docs]). | Team $149 or $199 per month (page does not label which is annual), Agency custom ([product][s2d]). Closed source. | No API or CLI documented; a local agent app only connects the plugin to a private Storybook ([docs][s2d-docs]). | **Not useful** as a dependency (closed, interactive); it is the benchmark to beat for B. |
| **html.to.design** | No. | Partly. Website to editable layers with auto layout; "hover effects become component variants"; variables not mentioned; design-system extraction "coming soon" ([product][h2d]). | No. | Free 10 imports/month with account; Pro price not shown ([product][h2d]). | Yes, MCP `https://mcp.to.design` and an HTTP API ([product][h2d]). | **Not useful** for a library; alternative capture engine. |
| **Storybook MCP and skills** | Partly. Tools: `stories-preview`, `stories-changed`, `stories-find-by-component`, `docs-list`, `docs-show`, `test-run` (story tests with accessibility checks), `review-create` ([docs][sb-mcp]). No screenshot tool, no visual comparison, no Figma ([docs][sb-mcp], [AI overview][sb-ai]). | No. | No. | MIT ([repo][sb-repo]). Runs inside the dev server, which must be running; `test-run` needs the Vitest addon ([docs][sb-mcp]). Moved into the main repo as of v10.6.0 ([old repo][sb-mcp-repo]). | Yes, MCP or skills. | **Adopt as is** for the behaviour gate and story discovery. |
| **addon-designs** | No. Embeds Figma in the addon panel; no automatic comparison ([repo][addon-designs]). | No. | No. | MIT; Storybook >= 10 for v11 ([repo][addon-designs]). | n/a. | **Adopt as is** only as the place to store the story-to-Figma-node link. |
| **Chromatic** and Storybook visual tests | Partly. Compares story pixels against baselines from earlier builds, not Figma ([Storybook docs][sb-vt]). The Figma integration is linking and side-by-side viewing; "Figma can't trigger a build" ([docs][chr-figma]). | No. | No. | Free 5,000 snapshots/month (Chrome), Starter $179/month for 35,000, Pro $399/month for 85,000, $0.008 per extra snapshot on Starter ([pricing][chr-price]). Addon is MIT ([repo][chr-addon]). | Yes, CLI, API and MCP at `https://mcp.chromatic.com/mcp` ([docs][chr-mcp]). | **Not useful** for the Figma gate; optional for regression after the port. |
| **Percy** | No Figma comparison found. Regression against own baselines. | No. | No. | Free plan 5,000 screenshots/month ([docs][percy]); paid prices not verified. | CLI exists ([repo][percy-cli]); details not verified. | **Not useful** for the Figma gate. |
| **Playwright `toHaveScreenshot`** | Partly. Uses pixelmatch, `threshold` default 0.2, `maxDiffPixels`; baselines are generated on first run and must sit in the snapshots directory, so an external Figma PNG has to be placed there or compared with a library directly; docs warn rendering differs by OS, hardware and browser ([docs][pw]). | Partly: same engine can screenshot the story for a B-side comparison. | Partly: the same warning is the reason calibration is needed ([docs][pw]). | Apache-2.0 ([repo][pw-repo]). | Yes. | **Adopt as is** for rendering stories; use the diff library directly for the Figma comparison. |
| **pixelmatch, odiff** | Diff engines only. | Same. | Same. | pixelmatch ISC ([repo][pm]); odiff MIT, SIMD, Node API ([repo][odiff]). | Yes. | **Adopt as is**: do not write a pixel differ. |
| **Lost Pixel** | No Figma comparison. Has a "custom shots" mode that diffs a directory of images ([repo][lp]). | No. | No. | MIT; repository archived 2026-04-22, product being sunset ([repo][lp]). | Yes. | **Not useful**: archived. |
| **Argos** | No Figma comparison found. Regression service with CLI and REST API for agents ([pricing][argos]). | No. | No. | Hobby free 5,000 screenshots/month, Pro $100/month for 35,000, $0.0015 per extra Storybook screenshot ([pricing][argos]); platform is MIT ([repo][argos-repo]). | Yes. | **Not useful** for the Figma gate; optional regression host. |
| **Applitools Eyes Figma** | Partly. `setFigmaBaselines` resolves a Figma frame URL into the baseline, then compares the build with "Visual AI" that ignores anti-aliasing ([product][appli]). Not pixel by pixel; closed. | No. | No. | Not verified. | Yes, via test frameworks and CI ([product][appli]). | **Not useful** for an open-source plugin; proof the design-as-baseline idea ships commercially. |
| **uiMatch** | Partly. Compares a Figma node with a Storybook iframe or URL using Playwright; reports pixel diff ratio, colour delta E, style and layout diffs, a Design Fidelity Score; exit codes 0, 1, 2; a `suite` command for many components; writes `figma.png`, `impl.png`, `diff.png`, `report.json` ([repo][uimatch]). Uses pixelmatch and the Figma REST image; author reports 2 to 3% pixel difference from fonts and anti-aliasing even when correct ([article][uimatch-art], 2025-11-18). | No. | Partly. Its strict profiles expose the renderer gap but there is no calibration step ([article][uimatch-art]). | MIT, "Experimental / 0.x", 22 stars ([repo][uimatch]). | Yes, CLI. | **Build on** or copy the report shape: closest existing open-source pixel gate. |
| **psalkowski/figma-to-code** | Partly. Claude Code skill: Figma specs via MCP, Angular component, Storybook story, Playwright screenshot vs Figma with ImageMagick until under 0.5% ([README][psal]). Single component, Angular, proof of concept. Its skill notes that REST renders and Figma Desktop renders use different Inter versions and prescribes Chrome flags to reduce font differences ([skill][psal-skill]); this is the author's claim, not verified. | No. | Partly: font-rendering notes only. | README says MIT; no licence file detected by GitHub; 3 stars, last push 2026-03-01 ([repo][psal]). | Yes, but needs Figma Desktop ([README][psal]). | **Build on** as a reference for the loop and for known font pitfalls. |
| **design-system-skills (Figma-first fork)** | Partly. `/ds-audit-figma` screenshots each component in Storybook and Figma, diffs extracted properties per variant, scores drift, checks a story-to-node mapping file; `/ds-sync` applies token fixes ([README][dss], [skill][dss-audit]). Compares properties and screenshots by agent judgement; no numeric pixel gate found in the skill text. | No ("never writes to Figma", [README][dss]). | Partly. Mapping-health check (stale IDs, missing components) ([skill][dss-audit]). | MIT, 1 star ([repo][dss]). | Yes, Claude Code commands. | **Build on** for the mapping-file and drift-report ideas. |
| **figma-storybook-sync** | No. | Partly. Claude Code skill: writes variables to Figma, builds components "one at a time in Figma with the same names and props", each "checked against a screenshot", name-matching instead of Code Connect, drift check in CI through REST ([README][fss]). | Partly. Drift check for tokens and components ([README][fss]). | MIT, 0 stars ([repo][fss]). | Yes. | **Build on** as a small reference for naming conventions. |
| **figma-console-mcp** | Partly. `figma_check_library_parity` compares props, variants and states between a Figma library and code; "deterministic comparison" of a component with its code ([README][fcm]). | Partly. Creates component sets from a variant matrix, manages variables, captures web pages as layers bound to file tokens ([README][fcm]). | Partly. Scored design-system health audit and adherence audit for values not bound to variables ([README][fcm]). Detached-instance and web-font rules not verified. | MIT, about 3,600 stars ([repo][fcm]). | Partly. Write and full tools need Figma Desktop with its Desktop Bridge plugin; remote mode is read-only ([README][fcm]). | **Build on**: the richest open-source audit and parity tool set, at the cost of requiring Figma Desktop. |
| **figqa** | No. | No. | Partly. Lints a local `.fig` file offline: `color/unbound`, `font/allowlist`, `radius/max`, CI exit code ([README][figqa]). No detached-instance rule shown. | MIT, 1 star ([repo][figqa]). | Yes, fully offline. | **Build on** with caution: single-author parser of an undocumented file format. |
| **gooder-figma-loop** | Partly (Vue planning only). | No. | Partly. REST-based `lint` flags unbound fills, raw hex, default layer names ([README][gooder]). | Licence not recognised by GitHub ([repo][gooder]). | Yes, CLI. | **Not useful** to depend on; confirms REST lint is feasible. |
| **FigmaLint, Systemic Auditor, Design Lint** | No. | No. | Partly, as Figma plugins. FigmaLint: hard-coded colours, spacing, radii, strokes, missing states, variable code syntax ([README][figmalint]). Systemic Auditor: hard-coded fills and strokes, unstyled text, detached instances, relink ([README][sysaud]). Design Lint: last push 2024-01-12 ([repo][dlint]). | ISC, MIT, MIT ([repos][figmalint], [2][sysaud], [3][dlint]). | No, each needs a person to run the plugin. | **Not useful** headlessly; port their rules into a `use_figma` script. |
| **shadcn/ui Figma kits** | Partly: a kit is the Figma side of a known mapping, not a generator. The shadcn docs list 4 free and 8 paid community kits and state "The Figma files are contributed by the community"; no official file ([docs][shadcn-figma]). | Same kits are the obvious B-side reference. | Useful as calibration fixtures (inferred). | See the kit list below. | n/a (Figma files). | **Build on** one free kit as the calibration reference set. |
| **shadcn CLI and MCP** | Partly. Browse, search and install registry components; namespaced private registries via `components.json` ([docs][shadcn-mcp]). | No. | No. | MIT ([repo][shadcn-repo]). | Yes, `npx shadcn@latest mcp` ([docs][shadcn-mcp]). | **Adopt as is** to install base components instead of generating them. |
| **v0** | Partly. Paste a Figma link; v0 reads the file and builds screens as one app; "compares the app with each frame as it builds" ([docs][v0]). App output; comparison method not described. | No. | No. | Figma integration on paid plans ([docs][v0]); prices not verified. | Not documented on that page. | **Not useful**: app generator. |
| **Lovable** | Partly. Figma plugin, Figma Desktop MCP, or `.fig` upload feed the app builder; `.fig` upload "does not recreate your designs or components" ([docs][lovable]). | No. | No. | Not verified. | No headless API described ([docs][lovable]). | **Not useful**. |
| **Bolt** | Partly. Uses Anima; imports "a single frame, not an entire Figma project" ([docs][bolt]). | No. | No. | Design-system-aware import needs a paid Team account ([docs][bolt]). | No ([docs][bolt]). | **Not useful**. |
| **Kombai** | Partly. "Design engineering agent" as desktop app, IDE extension and a plugin for Claude Code and Codex; browser-based testing of the running UI ([docs][kombai-docs]); Figma integration listed under Design mode ([pricing][kombai-price]). No comparison against Figma documented. | No. | No. | Free 300 credits/month, Pro $20/month, Team $40/month ([pricing][kombai-price]). | Partly, plugin for coding agents ([docs][kombai-docs]). | **Not useful**: closed, credit-metered. |
| **UI Verify** (write-up) | Evidence against a naive gate. The author "prototyped a Figma comparison, measured it, and shelved it"; ships an opt-in mode where a story declares an exported mockup as baseline ([article][uiverify], 2026-09-30). | No. | No. | Not verified. | MCP page linked, not read. | **Not useful** as a dependency; read as a warning about stale frames and placeholder content. |

### shadcn/ui Figma kits

Mapping claims below are each vendor's own words. No kit was opened and compared against the code, so one-to-one parity of components, variants and props is **not verified** for any of them.

| Kit | Stated mapping to code | Price or licence | Source |
|---|---|---|---|
| Obra shadcn/ui (Community and Pro) | "All shadcn/ui components, expertly built, with correct usage of Figma component properties and slots"; built with variables and auto layout. The vendor page says the Community edition has "30 shadcn/ui components in the Nova style, light mode", while the shadcn docs describe it as "the most complete free shadcn/ui kit ... with all components" (the two disagree). | Community free on Figma Community; Pro Figma + React bundle "from $349". Licence text not read. | [vendor][obra], [shadcn docs][shadcn-figma] |
| shadcn/ui kit (shadcndesign, Matt Wierzbicki) | "shadcn/ui compatible and optimized for smooth design-to-dev handoff"; vendor also ships an MCP server product (DS Manager). | Figma kit included in Pro ($199/seat/year or $399 once) and Ultimate ($399/seat/year or $599 once); standalone price not listed on the page read. | [vendor][shadcndesign], [shadcn docs][shadcn-figma] |
| shadcncraft | "Native Figma variables for all eight shadcn/ui styles"; "recreated to the pixel"; free starter includes 64 matched React blocks. | Free starter; full bundle "one-time", amount not shown on the page read. | [vendor][shadcncraft], [shadcn docs][shadcn-figma] |
| shadcn/ui design system (Pietro Schirano) | "Each component was painstakingly crafted to perfectly match the code implementation." | Free community file; licence and last update not verified (page returned 403). | [shadcn docs][shadcn-figma] |
| shadcn/ui components (Sitsiilia Bergmann) | "aligned with the shadcn component system, regularly maintained." | Free community file; licence not verified. | [shadcn docs][shadcn-figma] |
| shadcn/studio, Shadcnblocks, Shadcn Space, ShadcnStore, Shadcn UI Kit (Toby Belhome) | Block and template collections; Shadcnblocks mentions Figma MCP support. | Paid; prices not verified. | [shadcn docs][shadcn-figma] |

## The five answers

### 1. Does anything cover most of A end to end?

No. Known from sources:

- Figma's own design-to-code path is a per-selection reference that the agent must adapt, with the screenshot as a visual target judged by the agent, not a numeric gate ([skill][d2c-skill]).
- Commercial generators document frame-to-app or frame-to-code output and credit metering, not a component library with stories, dependency ordering, or a gate against Figma ([Builder][bld-plugin], [Anima][anima-docs], [Locofy][locofy], [v0][v0], [Bolt][bolt], [Lovable][lovable], [Kombai][kombai-docs]).
- Regression services compare against their own previous baselines, not Figma ([Storybook visual tests][sb-vt], [Chromatic Figma docs][chr-figma]).
- The closest pieces are [uiMatch][uimatch] (the pixel gate as a CLI with a `suite` mode) and [psalkowski/figma-to-code][psal] (the generate-and-compare loop for one Angular component).

Still missing even if those are combined (inferred from the absence of these features in every source read): dependency-ordered batch orchestration, a behaviour gate wired to the same run, review by a different model, cheap-worker escalation, resumable runs with progress and cost, the pre-port audit, and renderer calibration.

### 2. Does anything cover most of B? What do the three named tools leave undone?

Two things come close, neither with a pixel gate:

- **`figma-generate-library`** (official skill): covers discovery, variables with scopes and code syntax, components and variants in dependency order, a resumable state ledger, and Code Connect ([skill][gen-lib]). Undone: no numeric comparison of the Figma component against the rendered story, no calibration, sequential-only writes, 48,000-byte return limit per call, fonts must already be uploaded to Figma, images need separate upload tools ([skill][gen-lib], [write to canvas][w2c]).
- **story.to.design**: covers args to variants, pseudo-states as variants, CSS custom properties to variables, nested component linking, sync ([product][s2d], [docs][s2d-docs]). Undone: no documented API or CLI, so an agent cannot drive it; closed source and paid; fidelity is not measured.

The three tools named in the question:

- **Code Connect** creates nothing in Figma. It links existing Figma components to existing code and supplies snippets ([docs][cc]). Everything about building the Figma side is left undone.
- **Code to canvas** (`generate_figma_design`) produces flat layers with no library connection; it binds matching variables only when the library is already in the file ([docs][c2c]). Components, variants, component properties and new variables are left undone. A community feature request from February 2026 reports the same gap ([forum][c2c-forum], user report).
- **story.to.design** leaves automation and verification undone, as above.

### 3. For C, is there an existing headless Figma linter?

Partly, and not one tool:

- Unbound or hard-coded values, headless: [figqa][figqa] (offline `.fig`, colours, fonts allowlist, radius), [gooder-figma-loop][gooder] (REST, unbound fills), [figma-console-mcp][fcm] (audit tools, but needs Figma Desktop for most modes).
- Detached instances: found only in plugins ([Systemic Auditor][sysaud], [Check designs][check]). The REST node types document no detached flag ([node types][rest-nodes]), so a headless check has to run in the Plugin API (for example through `use_figma`) or infer it.
- Variables over REST are Enterprise only ([docs][rest-vars]), which pushes any binding audit on lower plans to MCP or the Plugin API.
- Fonts whose web version differs, effects outside bounds, and variant names that do not map to code props: no existing linter rule found. The raw data is available (`absoluteRenderBounds` vs `absoluteBoundingBox`, `effects`, `componentPropertyDefinitions`, [node types][rest-nodes]); the font-version problem is described only in a community skill ([psalkowski skill][psal-skill]).
- Renderer calibration (render reference components on both sides, require near-zero difference before a batch): not found in any source.

### 4. What to reuse rather than rebuild

| Need | Reuse | Why (source) |
|---|---|---|
| Read Figma, write Figma | Figma remote MCP (`get_design_context`, `get_variable_defs`, `get_screenshot`, `use_figma`) | Only first-party path that works below Enterprise ([tools][fig-tools], [REST variables][rest-vars]) |
| Headless reference render | Figma REST `GET /v1/images/:key` | Scale 0.01 to 4, PNG, Tier 1 ([docs][rest-files]) |
| Prop and variant mapping | Code Connect files | Official, MIT CLI, feeds MCP output ([docs][cc], [repo][cc-repo]) |
| B-side build procedure | `figma-generate-library` and `figma-use` skills | Dependency order, state ledger, Plugin API gotchas ([skill][gen-lib]) |
| Base components | shadcn CLI and MCP | Install instead of generate ([docs][shadcn-mcp]) |
| Calibration fixtures | One free shadcn Figma kit plus the stock shadcn components | Known pairs on both sides ([docs][shadcn-figma]); parity must be measured first, see Not verified |
| Story rendering | Playwright | Apache-2.0, documented rendering caveats ([docs][pw]) |
| Pixel diff | pixelmatch or odiff | ISC and MIT ([pixelmatch][pm], [odiff][odiff]) |
| Gate report shape | uiMatch (`report.json`, exit codes, suite) | Existing open-source design ([repo][uimatch]) |
| Behaviour gate | Storybook MCP `test-run` with the Vitest addon | First-party, includes accessibility checks ([docs][sb-mcp]) |
| Story-to-node link | `@storybook/addon-designs` parameters | MIT, standard location ([repo][addon-designs]) |
| Token transform | Style Dictionary | Apache-2.0, CLI ([docs][sd], [repo][sd-repo]) |
| Audit rules | Rule lists from Check designs, FigmaLint, Systemic Auditor, figqa | Proven rule set; implement in a Plugin API script ([1][check], [2][figmalint], [3][sysaud], [4][figqa]) |

Left to build: orchestration (ordering, resume, progress, cost, escalation, cross-model review), the audit rules with no prior art (web fonts, effects outside bounds, variant-to-prop names), calibration, and the gate thresholds.

### 5. Which direction has less prior art and more remaining gap?

- **Count of prior art**: B has less. A has many commercial generators and several community skills; B has one official skill, one commercial plugin, one capture feature and a few small skills (table above).
- **Remaining gap** (inferred from the table): A is larger. For B, a first-party skill already describes an ordered, resumable build of components, variants and variables ([skill][gen-lib]); the missing parts are the pixel gate and calibration. For A, no source describes the ordered, resumable library build at all; generation, gate, tests and orchestration exist only as separate pieces.
- The pixel gate against the other side, calibration and the audit are missing in both directions and are the part no one has published.

## Not verified

- No tool was installed or run. Every capability above is from documentation or README text.
- One-to-one parity of any shadcn Figma kit with the shadcn/ui code components, variants and props. Only vendor statements were read.
- Licence and last-update date of the Pietro Schirano and Sitsiilia Bergmann community files (Figma Community returned 403). Licence terms of the Obra, shadcndesign and shadcncraft kits. Standalone prices of the shadcndesign and shadcncraft kits and of the other paid kits.
- Figma MCP monthly tool-call cap for Starter and View/Collab seats: the help centre says 20, the guide repository README says 6. Per-minute limits for paid seats were not read from the rate-limit table.
- Whether write to canvas is still free; the README says it will become usage-based.
- Figma Make credit costs, GitHub export and API.
- Locofy pricing, output frameworks and design-system mapping. Builder.io component-mapping documentation (the URL tried returned 404) and whether the CLI can run non-interactively.
- Percy paid prices and CLI licence. Applitools pricing. v0, Lovable and UI Verify pricing.
- Anima Growth, Pro and Business prices; whether Anima still offers a Storybook-to-Figma product.
- Kombai's Figma input details and supported libraries.
- Whether figma-console-mcp has rules for detached instances or web-font differences; its audit categories were read, not its rule list.
- The claim in a community skill that Figma REST renders and Figma Desktop renders use different Inter versions.
- story.to.design API: a navigation link to "APIs" exists but its content was not retrieved.
- Published team write-ups: three searches found none describing an LLM-agent batch port of a design system from Figma with a visual-regression gate. An Evil Martians post on a design system "specced for engineers and agents" appeared in results but was not read. Absence from search results is not proof that no such write-up exists.
- A second question surfaced and was not answered: how large the irreducible renderer difference between Figma and Chromium is for text, which decides whether a pixel-by-pixel gate can be strict. Sources only give anecdotes (2 to 3% in [uiMatch][uimatch-art], under 0.5% target in [psalkowski][psal]).

[fig-mcp]: https://developers.figma.com/docs/figma-mcp-server/
[fig-tools]: https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/
[fig-help]: https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Figma-MCP-server
[fig-guide]: https://github.com/figma/mcp-server-guide
[gen-lib]: https://github.com/figma/mcp-server-guide/blob/main/skills/figma-generate-library/SKILL.md
[d2c-skill]: https://github.com/figma/mcp-server-guide/blob/main/skills/figma-design-to-code/SKILL.md
[w2c]: https://developers.figma.com/docs/figma-mcp-server/write-to-canvas
[c2c]: https://developers.figma.com/docs/figma-mcp-server/code-to-canvas/
[c2c-forum]: https://forum.figma.com/suggest-a-feature-11/figma-mcp-generate-figma-design-should-resolve-html-elements-to-existing-library-components-instead-of-raw-frames-51286
[cc]: https://developers.figma.com/docs/code-connect/
[cc-repo]: https://github.com/figma/code-connect
[make]: https://help.figma.com/hc/en-us/articles/31304412302231-Explore-Figma-Make
[check]: https://help.figma.com/hc/en-us/articles/39592284074263-Check-designs-in-Figma
[rest-files]: https://developers.figma.com/docs/rest-api/file-endpoints/
[rest-vars]: https://developers.figma.com/docs/rest-api/variables/
[rest-nodes]: https://developers.figma.com/docs/rest-api/file-node-types/
[bld-plugin]: https://www.builder.io/c/docs/builder-figma-plugin
[bld-cli]: https://www.builder.io/c/docs/cli-code-generation
[bld-price]: https://www.builder.io/pricing
[anima-docs]: https://docs.animaapp.com/
[anima-mcp]: https://docs.animaapp.com/docs/anima-mcp
[anima-price]: https://www.animaapp.com/pricing
[locofy]: http://www.locofy.ai/docs/
[teleport]: https://teleporthq.io/pricing
[teleport-repo]: https://github.com/teleporthq/teleport-code-generators
[supernova]: https://www.supernova.io/pricing
[ts-docs]: https://docs.tokens.studio/
[ts-repo]: https://github.com/tokens-studio/figma-plugin
[ts-price]: https://tokens.studio/pricing
[sd-tr]: https://github.com/tokens-studio/sd-transforms
[sd]: https://styledictionary.com/getting-started/installation/
[sd-repo]: https://github.com/style-dictionary/style-dictionary
[s2d]: https://divriots.com/story.to.design/
[s2d-docs]: https://divriots.com/story.to.design/docs/
[h2d]: https://html.to.design/home
[sb-mcp]: https://storybook.js.org/docs/ai/mcp/overview
[sb-ai]: https://storybook.js.org/docs/ai
[sb-repo]: https://github.com/storybookjs/storybook
[sb-mcp-repo]: https://github.com/storybookjs/mcp
[sb-vt]: https://storybook.js.org/docs/writing-tests/visual-testing
[addon-designs]: https://github.com/storybookjs/addon-designs
[chr-figma]: https://www.chromatic.com/docs/figma-plugin/
[chr-price]: https://www.chromatic.com/pricing
[chr-mcp]: https://www.chromatic.com/docs/mcp/
[chr-addon]: https://github.com/chromaui/addon-visual-tests
[percy]: https://www.browserstack.com/docs/percy/overview/plans-and-billing
[percy-cli]: https://github.com/percy/cli
[pw]: https://playwright.dev/docs/test-snapshots
[pw-repo]: https://github.com/microsoft/playwright
[pm]: https://github.com/mapbox/pixelmatch
[odiff]: https://github.com/dmtrKovalenko/odiff
[lp]: https://github.com/lost-pixel/lost-pixel
[argos]: https://argos-ci.com/pricing
[argos-repo]: https://github.com/argos-ci/argos
[appli]: https://applitools.com/solutions/figma/
[uimatch]: https://github.com/kosaki08/uimatch
[uimatch-art]: https://dev.to/kosaki08/uimatch-figma-to-implementation-visual-diff-with-playwright-and-ci-1819
[psal]: https://github.com/psalkowski/figma-to-code
[psal-skill]: https://github.com/psalkowski/figma-to-code/blob/main/.claude/skills/implement-figma-design/SKILL.md
[dss]: https://github.com/MUZEEBURRAHAMAN/design-system-skills
[dss-audit]: https://github.com/MUZEEBURRAHAMAN/design-system-skills/blob/main/skills/ds-audit-figma.md
[fss]: https://github.com/VladPolyakov-art/figma-storybook-sync
[fcm]: https://github.com/southleft/figma-console-mcp
[figqa]: https://github.com/Beltran12138/figqa
[gooder]: https://github.com/jurijsk/gooder-figma-loop
[figmalint]: https://github.com/southleft/figmalint
[sysaud]: https://github.com/alfremiranda/systemic-auditor
[dlint]: https://github.com/destefanis/design-lint
[shadcn-figma]: https://ui.shadcn.com/docs/figma
[shadcn-mcp]: https://ui.shadcn.com/docs/mcp
[shadcn-repo]: https://github.com/shadcn-ui/ui
[obra]: https://shadcn.obra.studio/
[shadcndesign]: https://shadcndesign.com/pricing
[shadcncraft]: https://shadcncraft.com/figma
[v0]: https://v0.app/docs/figma
[lovable]: https://docs.lovable.dev/integrations/figma
[bolt]: https://support.bolt.new/integrations/figma
[kombai-docs]: https://docs.kombai.com/
[kombai-price]: https://kombai.com/pricing
[uiverify]: https://uiverify.ai/blog/visual-regression-vs-design-fidelity
