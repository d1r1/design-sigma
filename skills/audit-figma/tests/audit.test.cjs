const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, writeFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { execFileSync } = require('node:child_process');
const { audit } = require('../scripts/audit.cjs');
const run = require('../scripts/canvas.cjs');

const color = { r: 0.25, g: 0.5, b: 0.75 };
const paint = { type: 'SOLID', color };
const alias = id => ({ type: 'VARIABLE_ALIAS', id });
const style = { id: 'style', key: 'semantic-color', type: 'PAINT', remote: false, paints: [paint] };
const box = { x: 0, y: 0, width: 30, height: 15 };
const frozen = 'frozenOriginalKey';
const coverage = Object.fromEntries(['descendants', 'bindings', 'fonts', 'properties', 'geometry']
  .map(category => [category, { status: 'complete', reference: 'fixture evidence' }]));
const metadata = { boundVariables: {}, visible: true, locked: false, absoluteBoundingBox: box,
  absoluteRenderBounds: box, childCount: 0 };

function fixture() {
  const root = { id: 'root', type: 'FRAME', name: 'Card', layoutMode: 'NONE', clipsContent: true,
    childCount: 4, parentId: null, detachedInfo: null,
    absoluteBoundingBox: box };
  const label = { id: 'label', type: 'TEXT', name: 'Focus label', fontName: 'MIXED',
    textLength: 2, effectStyleId: '', hasMissingFont: true, parentId: 'root', absoluteBoundingBox: box,
    absoluteRenderBounds: { x: -4, y: -2, width: 38, height: 19 },
    effects: [{ type: 'DROP_SHADOW' }],
    text: [
      { start: 0, end: 1, fontName: { family: 'Test Sans', style: 'Regular' }, textStyleId: 'text', fillStyleId: '', boundVariables: {},
        fills: [{ ...paint, boundVariables: { color: alias('color') } }] },
      { start: 1, end: 2, fontName: { family: 'Test Sans', style: 'Bold' }, textStyleId: '', fillStyleId: '', boundVariables: {},
        fills: [{ ...paint, boundVariables: { color: alias('missing') } }] },
    ],
  };
  const icon = { id: 'icon', type: 'FRAME', name: 'Icon - Search', parentId: 'root', layoutMode: 'NONE', clipsContent: false,
    detachedInfo: { type: 'LIBRARY_COMPONENT', componentKey: 'approved-icon' } };
  const shape = { id: 'shape', type: 'RECTANGLE', name: 'Highlight', parentId: 'root',
    fills: [paint], fillStyleId: '' };
  const instance = { id: 'instance', type: 'INSTANCE', name: 'Button', parentId: 'root',
    component: { key: 'button', definitions: { Size: { type: 'VARIANT', variantOptions: ['S', 'M'] },
      'Label#1:2': { type: 'TEXT' } } }, componentProperties: { Size: { value: 'M' } } };
  return {
    schema: 1, source: { kind: 'live' }, coverage: structuredClone(coverage),
    fileKey: 'copy', rootIds: ['root'], nodes: [root, label, icon, shape, instance].map(node => ({ ...metadata, ...node })),
    styles: { style, text: { key: 'label', type: 'TEXT' } },
    variables: { color: { key: 'label-color' }, missing: null },
  };
}

const policy = {
  iconNamePattern: '^Icon -',
  iconKeys: ['approved-icon'],
  nodes: { shape: { bindings: { fills: { styleKey: 'semantic-color' } } },
    icon: { instance: true }, root: { layout: { layoutMode: 'HORIZONTAL' } } },
  paintStyles: { 'semantic-color': { id: 'style' } },
  codeProps: { button: { component: 'Button', source: 'button.tsx', codeTypes: { size: ['small'] },
    props: { Size: { type: 'VARIANT', code: 'size', values: { S: 'small', M: 'medium' } } } } },
};

test('audit finds all seven categories and only offers an exact semantic paint fix', () => {
  const report = audit(fixture(), policy);
  const findings = report.designerDecisions;
  for (const check of ['font-version-unverified', 'missing-font', 'unresolved-binding', 'binding',
    'library-icon', 'out-of-bounds-paint', 'clip-boundary', 'detached-instance', 'auto-layout', 'code-props']) {
    assert(findings.some(row => row.check === check), check);
  }
  assert.deepEqual(report.fontInventory.map(row => row.face), ['Test Sans/Bold', 'Test Sans/Regular']);
  assert.deepEqual(findings.find(row => row.check === 'clip-boundary').evidence.clipped,
    { left: 4, top: 2, right: 4, bottom: 2 });
  assert(findings.some(row => row.check === 'unresolved-binding' && row.evidence.range?.[0] === 1));
  assert(!findings.some(row => row.check === 'binding' && row.nodeId === 'label' &&
    row.evidence.range?.[0] === 0));
  assert.deepEqual(report.fixCandidates, []);
  assert.deepEqual(audit(repairFixture(), policy).fixCandidates.map(row => row.nodeId), ['shape']);
  assert(findings.find(row => row.check === 'code-props').evidence.errors
    .some(error => error.reason === 'Option value incompatible with code prop'));
});

test('style mismatch, partly bound paints, explicit exceptions and in-scope ancestry are preserved', () => {
  const sample = fixture();
  sample.nodes[3].fills.push({ ...paint, boundVariables: { color: alias('color') } });
  sample.nodes[3].fillStyleId = 'style';
  const chosen = structuredClone(policy);
  chosen.nodes.shape.bindings.fills = { variableKeys: ['label-color'] };
  chosen.exceptions = { icon: { 'library-icon': 'Intentional one-off glyph.' } };
  const report = audit(sample, chosen);
  assert.equal(report.fixCandidates.length, 0);
  assert(report.designerDecisions.some(row => row.nodeId === 'shape' && row.check === 'binding'));
  assert.equal(report.acceptedExceptions[0].exception, 'Intentional one-off glyph.');
  assert(!report.designerDecisions.some(row => row.check === 'library-icon'));
});

test('verified font records distinguish matching binaries from version and axis differences', () => {
  const face = { version: '3.19', sha256: 'a'.repeat(64), axes: ['wght:100:400:900', 'slnt:-10:0:0'],
    source: 'verified file' };
  const report = audit(fixture(), { fonts: {
    'Test Sans/Bold': { figma: face, browser: { ...face, axes: [...face.axes].reverse() } },
    'Test Sans/Regular': { figma: face, browser: { ...face, version: '4.1', axes: ['opsz:14:14:32'] } },
  } });
  assert.deepEqual(report.fontInventory.map(row => row.status), ['matching evidence', 'different']);
});

function mock() {
  const root = { ...metadata, id: 'root', type: 'FRAME', name: 'Root', children: [],
    detachedInfo: null, layoutMode: 'NONE', clipsContent: false };
  let writes = 0;
  const shape = { ...metadata, id: 'shape', type: 'RECTANGLE', name: 'Highlight', parent: root,
    fills: [paint], fillStyleId: '', async setFillStyleIdAsync(id) { writes++; this.fillStyleId = id; } };
  root.children = [shape];
  const figma = { fileKey: 'copy', mixed: Symbol('mixed'), skipInvisibleInstanceChildren: false,
    getNodeByIdAsync: async id => [root, shape].find(node => node.id === id),
    getStyleByIdAsync: async id => id === 'style' ? style : null, variables: {},
  };
  return { figma, root, shape, writes: () => writes };
}

function repairFixture() {
  const sample = fixture();
  sample.variables.missing = { key: 'resolved-color' };
  return sample;
}

const copy = { approved: true, sourceKey: frozen, targetKey: 'copy', mechanism: 'official-duplicate',
  receipt: { sourceKey: frozen, targetKey: 'copy', reference: 'fixture receipt' } };
const apply = { action: 'apply', rootIds: ['root'], copy, fixes: audit(repairFixture(), policy).fixCandidates };

test('capture reads actual scope, style target and text segments without calling setters', async () => {
  const { figma, root, writes } = mock();
  root.children.push({ id: 'label', type: 'TEXT', name: 'Label', parent: root, characters: 'secret',
    getStyledTextSegments: () => [{ start: 0, end: 6, characters: 'secret', textStyleId: 'style' }] });
  const report = await run(figma, { action: 'capture', rootIds: ['root'], styleIds: ['style'] });
  assert.deepEqual(report.nodes.map(node => node.id), ['root', 'shape', 'label']);
  assert.equal(report.styles.style.key, 'semantic-color');
  assert.equal(report.nodes[2].text[0].characters, undefined);
  assert.equal(writes(), 0);
});

test('apply refuses original, missing live key, missing receipt, unapproved copy and mismatched target', async () => {
  const { figma, writes } = mock();
  for (const [key, changes] of [[frozen, { sourceKey: 'other', targetKey: frozen, frozenKeys: [frozen] }],
    ['copy', { frozenKeys: ['copy'] }],
    ['copy', { frozenKeys: 'copy' }], ['copy', { sourceKey: 'https://figma.com/design/copy' }],
    [undefined, {}], ['wrong', {}], ['copy', { receipt: null }], ['copy', { approved: false }],
    ['copy', { receipt: { ...copy.receipt, sourceKey: 'other' } }]]) {
    figma.fileKey = key;
    await assert.rejects(run(figma, { ...apply, copy: { ...copy, ...changes } }), /Write refused/);
  }
  assert.equal(writes(), 0);
});

test('apply refuses stale paints, remote targets, instance interiors and out-of-scope nodes', async () => {
  const { figma, root, shape, writes } = mock();
  shape.fills = [{ ...paint, opacity: 0.5 }];
  await assert.rejects(run(figma, apply), /Stale or unsafe/);
  shape.fills = [paint];
  figma.getStyleByIdAsync = async () => ({ ...style, remote: true });
  await assert.rejects(run(figma, apply), /Stale or unsafe/);
  figma.getStyleByIdAsync = async () => style;
  root.type = 'INSTANCE';
  await assert.rejects(run(figma, apply), /Stale or unsafe/);
  root.type = 'FRAME';
  shape.parent = undefined;
  await assert.rejects(run(figma, apply), /Stale or unsafe/);
  assert.equal(writes(), 0);
});

test('approved exact fill is idempotent and preflights the full batch', async () => {
  const { figma, writes } = mock();
  await assert.rejects(run(figma, { ...apply, fixes: [...apply.fixes, { ...apply.fixes[0], nodeId: 'missing' }] }),
    /Stale or unsafe/);
  assert.equal(writes(), 0);
  assert.deepEqual(await run(figma, apply), { fileKey: 'copy', applied: ['shape'], unchanged: [] });
  assert.deepEqual(await run(figma, apply), { fileKey: 'copy', applied: [], unchanged: ['shape'] });
  assert.equal(writes(), 1);
});

test('generated Plugin API payload executes through the CLI entry point', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'figma-audit-'));
  try {
    const input = join(dir, 'input.json');
    const snapshot = join(dir, 'snapshot.json');
    writeFileSync(input, JSON.stringify({ action: 'capture', rootIds: ['root'] }));
    const cli = join(__dirname, '../scripts/audit.cjs');
    const emitted = execFileSync(process.execPath, [cli, 'emit', input], { encoding: 'utf8' });
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
    writeFileSync(snapshot, JSON.stringify(await new AsyncFunction('figma', emitted)(mock().figma)));
    const result = execFileSync(process.execPath, [cli, 'audit', snapshot], { encoding: 'utf8' });
    assert.equal(JSON.parse(result).auditedNodes, 2);
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
});

test('spacing fix requires an explicit local variable with the same literal value in all modes', async () => {
  const { figma, root } = mock();
  const variable = { id: 'gap-id', key: 'space-small', remote: false, resolvedType: 'FLOAT',
    valuesByMode: { light: 8, dark: 8 } };
  root.layoutMode = 'HORIZONTAL';
  root.itemSpacing = 8;
  root.setBoundVariable = function (field, target) {
    this.boundVariables = { [field]: target ? alias(target.id) : undefined };
  };
  figma.variables.getVariableByIdAsync = async () => variable;
  const capture = await run(figma, { action: 'capture', rootIds: ['root'], variableIds: [variable.id] });
  const report = audit(capture, { nodes: { root: { bindings: { itemSpacing: { variableKeys: [variable.key] } } } },
    spacingVariables: { [variable.key]: { id: variable.id } } });
  assert.equal(report.fixCandidates.length, 1);
  const input = { ...apply, fixes: report.fixCandidates };
  variable.valuesByMode.dark = 10;
  await assert.rejects(run(figma, input), /Stale or unsafe/);
  variable.valuesByMode.dark = 8;
  assert.deepEqual((await run(figma, input)).applied, ['root']);
  assert.deepEqual((await run(figma, input)).unchanged, ['root']);
  assert.equal(root.itemSpacing, 8);
});

test('failed paint read-back restores the original visible paint and reports the stopped batch', async () => {
  const { figma, shape } = mock();
  shape.setFillStyleIdAsync = async function (id) {
    this.fillStyleId = id;
    if (id) this.fills = [{ ...paint, opacity: 0.5 }];
  };
  const result = await run(figma, apply);
  assert.match(result.failed.error, /original value was restored/);
  assert.deepEqual(result.applied, []);
  assert.equal(shape.fillStyleId, '');
  assert.deepEqual(shape.fills, [paint]);
});

test('deeper unresolved aliases and mode cycles are reported', () => {
  const sample = fixture();
  sample.variables.color.valuesByMode = { light: alias('nested') };
  sample.variables.nested = { key: 'nested', valuesByMode: { light: alias('color') } };
  const report = audit(sample, policy);
  assert(report.designerDecisions.some(row => row.check === 'unresolved-binding' &&
    row.evidence.range?.[0] === 0));
});

test('React audit preserves full Figma IDs and catches reserved JSX mappings and unmapped labels', () => {
  const sample = fixture();
  const button = sample.nodes.at(-1);
  button.component.definitions = {
    'Key#240:11': { type: 'TEXT' }, 'Ref#1:5': { type: 'TEXT' },
    '__Source#1:6': { type: 'TEXT' }, 'Label#1:2': { type: 'TEXT' },
  };
  button.componentProperties = {};
  const chosen = { codeProps: { button: { component: 'Button', source: 'Button',
    codeTypes: { key: 'string', __self: 'string' }, props: {
      'Key#240:11': { type: 'TEXT', code: 'key' }, 'Label#1:2': { type: 'TEXT', code: '__self' },
    },
  } } };
  const findings = policy => audit(sample, policy).designerDecisions
    .filter(row => row.check === 'reserved-jsx-prop').map(row => row.evidence);
  assert.deepEqual(findings(chosen).map(({ figmaPropertyId, reserved }) => [figmaPropertyId, reserved]), [
    ['Key#240:11', 'key'], ['Ref#1:5', 'ref'], ['__Source#1:6', '__source'], ['Label#1:2', '__self'],
  ]);
  const mapping = chosen.codeProps.button;
  mapping.props['Key#240:11'].code = 'keyLabel';
  mapping.props['Label#1:2'].code = 'label';
  mapping.codeTypes = { keyLabel: 'string', label: 'string' };
  mapping.designOnly = { 'Ref#1:5': 'Deliberate React ref, no data alias', '__Source#1:6': 'Design only' };
  assert.deepEqual(findings(chosen), []);
  assert.equal(findings({}).length, 3);
  assert.deepEqual(findings({ framework: 'vue' }), []);
});

test('an intentional exterior paint still reports an ancestor that can clip it', () => {
  const report = audit(fixture(), { nodes: { label: { allowOverflow: true } } });
  const checks = report.designerDecisions.filter(row => row.nodeId === 'label').map(row => row.check);
  assert(checks.includes('clip-boundary'));
  assert(!checks.includes('out-of-bounds-paint'));
});

test('a complete frozen export keeps observed metadata audit-only', () => {
  const sample = fixture();
  sample.source = { kind: 'frozen', revision: 'v7', reference: 'owner export' };
  const report = audit(sample, policy);
  assert(Object.values(report.coverage).every(item => item.status === 'complete'));
  assert(report.designerDecisions.some(row => row.check === 'binding'));
  assert.deepEqual(report.fixCandidates, []);
});

test('partial descendants and missing binding or font fields cannot establish absence or authorize fixes', () => {
  for (const change of [
    sample => { sample.nodes[0].childCount++; },
    sample => { delete sample.nodes[3].boundVariables; },
    sample => { delete sample.variables.color; },
    sample => { sample.nodes[1].text.pop(); },
    sample => { delete sample.nodes[4].component.definitions; },
  ]) {
    const sample = repairFixture();
    change(sample);
    const report = audit(sample, policy);
    assert(report.designerDecisions.some(row => row.check === 'coverage-unverified'));
    assert.deepEqual(report.fixCandidates, []);
  }
  const sample = fixture();
  delete sample.coverage;
  delete sample.source;
  const report = audit(sample, policy);
  assert(Object.values(report.coverage).every(item => item.status === 'unknown'));
  assert(!report.designerDecisions.some(row => ['binding', 'unresolved-binding', 'code-props'].includes(row.check)));
  assert.deepEqual(report.fixCandidates, []);
});

test('apply emitter requires matching complete live evidence and re-derives the approved repair rows', () => {
  const dir = mkdtempSync(join(tmpdir(), 'figma-apply-evidence-'));
  try {
    const input = join(dir, 'input.json');
    const snapshot = join(dir, 'snapshot.json');
    const policyPath = join(dir, 'policy.json');
    const cli = join(__dirname, '../scripts/audit.cjs');
    writeFileSync(input, JSON.stringify(apply));
    writeFileSync(policyPath, JSON.stringify(policy));
    const emit = (...paths) => execFileSync(process.execPath, [cli, 'emit', input, ...paths],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    assert.throws(() => emit(), /requires a live copy snapshot/);
    const sample = repairFixture();
    writeFileSync(snapshot, JSON.stringify(sample));
    assert.match(emit(snapshot, policyPath), /return await/);
    sample.source = { kind: 'frozen', revision: 'v7', reference: 'owner export' };
    writeFileSync(snapshot, JSON.stringify(sample));
    assert.throws(() => emit(snapshot, policyPath), /complete live evidence/);
    sample.source = { kind: 'live' };
    delete sample.nodes[3].boundVariables;
    writeFileSync(snapshot, JSON.stringify(sample));
    assert.throws(() => emit(snapshot, policyPath), /complete live evidence/);
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
});

test('in-sandbox audit returns totals and pages rows instead of the raw capture', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'figma-audit-'));
  try {
    const input = join(dir, 'audit.json');
    const cli = join(__dirname, '../scripts/audit.cjs');
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
    const emit = extra => {
      writeFileSync(input, JSON.stringify({ action: 'audit', rootIds: ['root'], ...extra }));
      return new AsyncFunction('figma', execFileSync(process.execPath, [cli, 'emit', input], { encoding: 'utf8' }))(mock().figma);
    };
    const all = await emit({});
    assert.equal(all.next, null);
    assert.equal(all.rows.length, all.total);
    assert.ok(all.total > 1 && all.auditedNodes > 0 && !('nodes' in all));
    assert.equal(Object.values(all.counts).reduce((a, b) => a + b, 0), all.total);
    const first = await emit({ maxBytes: 1 });
    assert.deepEqual([first.rows.length, first.next], [1, 1]);
    const second = await emit({ maxBytes: 1, offset: 1 });
    assert.deepEqual(second.rows[0], all.rows[1]);
    const check = all.rows[0].check;
    const only = await emit({ checks: [check] });
    assert.ok(only.rows.length && only.rows.every(row => row.check === check));
    assert.deepEqual([only.total, only.counts], [only.rows.length, all.counts]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('rules stay quiet without a stated expectation, approved icon keys or a full pixel of overflow', () => {
  const { page } = require('../scripts/audit.cjs');
  const snapshot = fixture();
  const row = (id, extra) => ({ ...metadata, id, parentId: 'root', type: 'RECTANGLE', name: 'Bar', ...extra });
  snapshot.nodes.find(node => node.id === 'root').layoutMode = 'HORIZONTAL';
  const bleed = { strokes: [paint], absoluteRenderBounds: { x: -0.6, y: 0, width: 31.2, height: 15 } };
  snapshot.nodes.push(row('fixed', { layoutSizingHorizontal: 'FIXED', layoutPositioning: 'AUTO' }), row('thin', bleed),
    row('wide-a', { strokes: [paint], absoluteRenderBounds: { x: -2, y: 0, width: 34, height: 15 } }),
    row('wide-b', { strokes: [paint], absoluteBoundingBox: { ...box, x: 50 }, absoluteRenderBounds: { x: 48, y: 0, width: 34, height: 15 } }));
  snapshot.nodes.find(node => node.id === 'root').childCount += 4;
  const report = audit(snapshot, { iconNamePattern: '^Icon -' });
  const found = (check, id) => report.designerDecisions.filter(item => item.check === check && (!id || item.nodeId === id));
  assert.equal(found('auto-layout', 'fixed').length, 0);
  assert.equal(found('out-of-bounds-paint', 'thin').length, 0);
  assert.equal(found('library-icon').length, 0);
  assert.deepEqual(found('icon-keys-unverified').map(item => item.evidence), [{ nodes: 1 }]);
  const wide = page(report, 0, 1e6, ['out-of-bounds-paint']).rows.find(item => item.nodeIds.includes('wide-a'));
  assert.deepEqual([wide.count, wide.nodeIds], [2, ['wide-a', 'wide-b']]);
});
