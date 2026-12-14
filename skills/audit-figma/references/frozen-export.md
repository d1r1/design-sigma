# Frozen export contract

Use a version-pinned export provided by the owner or collected through approved read-only access.
Keep the Figma file key, revision and source reference with the scope and metadata. Keep PNG and
exact-text files separate and join them by original node ID and authored state or width. A PNG,
text listing or paint summary cannot establish a complete inventory. Preserve missing fields as
missing. Use `{}`, `[]`, an empty style ID or an explicit null only when the source actually
establishes an empty or inapplicable value.

## Compact snapshot

Use the same schema 1 envelope accepted by `node scripts/audit.cjs audit SNAPSHOT.json [POLICY.json]`.
Keep one row per node, shared style and variable dictionaries keyed by document ID, and exact
component keys and property IDs. The read-only audit works with partial and older inputs. Older
inputs lack a coverage declaration and report all categories as unknown.

| Field | Required evidence |
| --- | --- |
| `source` | `{ "kind": "frozen", "revision": "<pinned Figma revision>", "reference": "<official export receipt or owner evidence>" }`. Live Plugin API capture labels itself `live`. Keep the original file key in `fileKey`. |
| `rootIds`, `nodes`, `boundaryAncestors` | Explicit root IDs. Include every scoped descendant with `id`, `parentId`, `type`, `name` and `childCount` from the source tree, including hidden instance descendants. Record a real leaf as zero. Take counts before filtering or batching and reconcile after joining. Include ancestor rows outside scope up to the page with clipping, visibility, lock and layout fields. Use `parentId: null` at the top of the captured ancestry. |
| `styles`, `variables`, binding fields | Record fills, strokes, effects, grids, relevant styles, variable aliases and resolved modes, including each styled text run's paint and typography bindings. Use original IDs on the nodes and stable keys, type, and variable values by mode in the dictionaries. Record an attempted unresolved lookup as an explicit null dictionary entry. Preserve provenance of separately collected libraries. |
| Text and fonts | Record `textLength` and contiguous `text` runs with `start`, `end`, `fontName` family/style, font size, tracking and line height when available, style IDs and per-run bindings. Keep exact characters in the separately approved text export. Record the node's missing-font flag if observed. Store axes/version/digest evidence separately under policy fonts. Family/style visibility cannot establish the loaded Figma or browser binary. |
| Components and properties | Record component or instance key, remote status, original definitions and options, active instance properties and values, variant values, property references, and frame `detachedInfo`. Record Code Connect or a reviewed code contract in policy with its own source and revision. Missing Code Connect evidence leaves design-to-code mapping unverified. |
| Geometry and state | Keep observed layout, visibility, lock, clipping, layout bounds and render bounds. Record authored initial scroll position or clipping intent in the reviewed fixture/brief when known, with the reason. Figma geometry and intent do not establish keyboard behavior or the browser's initial viewport. |

## Coverage manifest

For each of `descendants`, `bindings`, `fonts`, `properties`, and `geometry`, declare an entry
such as `"fonts": {"status": "partial", "reference": "Text export T3 omits font faces"}`.
Use `complete` only when the referenced source provides the category throughout the requested
scope. Use `partial` for known omissions and `unknown` when the source makes no claim. Record
connector failures under `unavailable`. References identify how completeness was established.
In the report, unsupported complete claims are downgraded. Missing descendants leave coverage
partial even if the visible roots contain good metadata.

A partial export can support positive observations, such as a known named face or a measured
rectangle. Missing bindings and Figma property data cannot establish a literal value, unused
property, or design-to-code mismatch. Frozen and incomplete exports always yield zero repair
candidates. A repair needs a new complete live capture on the verified, approved copy. Compare
pixel and browser behavior evidence in their own fixtures and record gaps independently.

[Figma node properties](https://developers.figma.com/docs/plugins/api/node-properties/) ·
[Figma styled text segment](https://developers.figma.com/docs/plugins/api/StyledTextSegment/) ·
[Figma invisible instance descendants](https://developers.figma.com/docs/plugins/api/figma/#skipinvisibleinstancechildren)
