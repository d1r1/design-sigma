const { readFileSync } = require('node:fs');
const canvas = require('./canvas.cjs');
const { inspectCoverage } = require('./coverage.cjs');

const surfaces = {
  fills: 'fillStyleId', strokes: 'strokeStyleId', effects: 'effectStyleId',
  layoutGrids: 'gridStyleId', text: 'textStyleId',
};
const scalarFields = [
  'itemSpacing', 'counterAxisSpacing', 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom',
  'minWidth', 'maxWidth', 'minHeight', 'maxHeight',
];
const fixableTypes = ['RECTANGLE', 'ELLIPSE', 'POLYGON', 'STAR'];
const reservedReactProps = new Set(['key', 'ref', '__self', '__source']);

function reservedReactName(figmaProperty) {
  const label = figmaProperty.split('#', 1)[0].trim().toLowerCase();
  return reservedReactProps.has(label) ? label : null;
}

const own = (object, key) => Object.hasOwn(object ?? {}, key);
const sort = (a, b) => a < b ? -1 : a > b ? 1 : 0;

function aliases(value) {
  if (!value || typeof value !== 'object') return [];
  if (value.type === 'VARIABLE_ALIAS' && typeof value.id === 'string') return [value.id];
  return [...new Set(Object.values(value).flatMap(aliases))];
}

function signature(paints) {
  if (!Array.isArray(paints) || paints.length !== 1) return null;
  const p = paints[0];
  if (p.type !== 'SOLID' || !['r', 'g', 'b'].every(key => Number.isFinite(p.color?.[key])) ||
      p.visible === false || p.boundVariables) return null;
  return JSON.stringify([p.color.r, p.color.g, p.color.b, p.opacity ?? 1, p.blendMode ?? 'NORMAL']);
}

function outside(inner, outer) {
  if (!inner || !outer) return null;
  const distances = {
    left: outer.x - inner.x,
    top: outer.y - inner.y,
    right: inner.x + inner.width - outer.x - outer.width,
    bottom: inner.y + inner.height - outer.y - outer.height,
  };
  return Object.fromEntries(Object.entries(distances)
    .filter(([, value]) => value > 0.0001)
    .map(([side, value]) => [side, Math.round(value * 10000) / 10000]));
}

function audit(snapshot, policy = {}) {
  if (snapshot.schema !== 1 || !Array.isArray(snapshot.nodes) || !Array.isArray(snapshot.rootIds) || !snapshot.rootIds.length) {
    throw new Error('Expected a schema 1 Figma capture.');
  }
  const rows = new Map([...snapshot.boundaryAncestors ?? [], ...snapshot.nodes].map(node => [node.id, node]));
  if (rows.size !== snapshot.nodes.length + (snapshot.boundaryAncestors?.length ?? 0)) {
    throw new Error('Duplicate captured node ID.');
  }
  const childrenByParent = new Map();
  for (const node of snapshot.nodes) {
    if (!childrenByParent.has(node.parentId)) childrenByParent.set(node.parentId, []);
    childrenByParent.get(node.parentId).push(node);
  }
  const iconPattern = policy.iconNamePattern ? new RegExp(policy.iconNamePattern, 'i') : null;
  const coverage = inspectCoverage(snapshot, childrenByParent, rows);
  const complete = field => coverage[field].status === 'complete';
  const repairable = snapshot.source?.kind === 'live' && Boolean(snapshot.fileKey) &&
    !snapshot.unavailable?.length && Object.keys(coverage).every(complete) &&
    Object.values(snapshot.styles ?? {}).every(style => style?.key) &&
    Object.keys(snapshot.variables ?? {}).every(id => resolvedVariable(id));
  const findings = [];
  const candidates = [];
  const reviewed = new Set();
  const fonts = new Map();
  let unkeyedIcons = 0;
  function resolvedVariable(id, visited = new Set()) {
    const variable = snapshot.variables?.[id];
    if (!variable || visited.has(id)) return false;
    const path = new Set([...visited, id]);
    return aliases(variable.valuesByMode).every(alias => resolvedVariable(alias, path));
  }
  const exceptions = policy.exceptions ?? {};
  const global = (check, evidence, decision) => findings.push({ check, nodeId: null, evidence, decision });

  for (const [category, evidence] of Object.entries(coverage)) {
    if (!complete(category)) global('coverage-unverified', { category, ...evidence },
      'Collect the missing metadata for the same scope and revision.');
  }
  for (const field of snapshot.unavailable ?? []) {
    global('capture-unavailable', { field }, 'Collect this field through a supported Figma API or inspect it manually.');
  }
  if (!policy.iconNamePattern && !Object.values(policy.nodes ?? {}).some(node => node.iconKeys)) {
    global('icon-scope-unverified', {}, 'Supply icon node selectors and approved component keys for this system.');
  }
  if (!snapshot.fileKey) global('read-file-identity', {}, 'Record the identity from the official session. Apply requires live fileKey.');

  for (const node of snapshot.nodes) {
    if (node.type === 'PAGE') continue;
    const expected = policy.nodes?.[node.id] ?? {};
    reviewed.add(node.id);
    const ancestors = [];
    for (let parent = rows.get(node.parentId); parent; parent = rows.get(parent.parentId)) {
      if (parent === node || ancestors.includes(parent)) throw new Error('Invalid capture ancestry.');
      ancestors.push(parent);
    }
    const hidden = node.visible === false || ancestors.some(parent => parent.visible === false);
    const emit = (check, evidence, decision) => {
      const exception = exceptions[node.id]?.[check];
      findings.push({ check, nodeId: node.id, name: node.name, hidden, evidence,
        ...(typeof exception === 'string' && exception.trim() ? { exception } : { decision }) });
    };

    if (node.type === 'TEXT') {
      const segments = node.text?.length ? node.text : [node];
      if (node.hasMissingFont === true) emit('missing-font', {}, 'Select an available face from the approved font source.');
      for (const segment of segments) {
        const face = segment.fontName;
        if (!face || face === 'MIXED') {
          emit('unknown-text-face', {}, 'Inspect unavailable or mixed text runs in Figma.');
          continue;
        }
        const key = face.family + '/' + face.style;
        if (!fonts.has(key)) fonts.set(key, new Set());
        fonts.get(key).add(node.id);
      }
    }

    function checkBinding(layer, surface, field, values, bindingExpectation, range) {
      const styleId = field ? layer[field] : '';
      const style = snapshot.styles?.[styleId];
      const variableIds = aliases([values, layer.boundVariables?.[surface],
        surface === 'text' ? layer.boundVariables : undefined]);
      if (surface === 'text' && layer === node) {
        variableIds.splice(0, variableIds.length, ...aliases(['fontFamily', 'fontStyle', 'fontWeight', 'fontSize', 'lineHeight',
          'letterSpacing', 'paragraphSpacing', 'paragraphIndent'].map(name => node.boundVariables?.[name])));
      }
      const variableKeys = variableIds.filter(id => resolvedVariable(id)).map(id => snapshot.variables?.[id]?.key).filter(Boolean);
      const allItemsBound = !Array.isArray(values) ||
        Boolean(layer.boundVariables?.[surface] && !Array.isArray(layer.boundVariables[surface])) ||
        values.every((value, index) => value.visible === false || aliases(value).length ||
          aliases(layer.boundVariables?.[surface]?.[index]).length);
      const styleMatch = style && (!bindingExpectation?.styleKey || style.key === bindingExpectation.styleKey);
      const variableMatch = variableKeys.length > 0 && variableIds.length === variableKeys.length &&
        allItemsBound && (!bindingExpectation?.variableKeys ||
          JSON.stringify([...new Set(variableKeys)].sort()) === JSON.stringify([...new Set(bindingExpectation.variableKeys)].sort()));
      const evidence = { surface, styleId, styleKey: style?.key, variableIds, variableKeys, range,
        expected: bindingExpectation };
      const missing = (styleId && styleId !== 'MIXED' && !style) || variableIds.length !== variableKeys.length;
      if (missing && complete('bindings')) emit('unresolved-binding', evidence, 'Resolve the library reference or restore access to its existing key.');
      const populated = Array.isArray(values) ? values.some(value => value.visible !== false) : values !== undefined;
      const specified = bindingExpectation?.styleKey || bindingExpectation?.variableKeys;
      const satisfied = specified ?
        (!bindingExpectation.styleKey || styleMatch) && (!bindingExpectation.variableKeys || variableMatch) :
        styleMatch || variableMatch;
      if (complete('bindings') && (populated || bindingExpectation) && !satisfied) {
        emit('binding', evidence, 'Choose the semantic token or style, or approve the literal for this use.');
      }
    }

    // Styled text runs carry range bindings independently of the node-level mixed sentinel.
    for (const [surface, field] of Object.entries(surfaces)) {
      if (node.type === 'TEXT' && node.text?.length && ['fills', 'text'].includes(surface)) {
        for (const segment of node.text) {
          checkBinding(segment, surface, field, surface === 'text' ? segment.fontName : segment.fills,
            expected.bindings?.[surface], [segment.start, segment.end]);
        }
      } else if (surface !== 'text' || node.type === 'TEXT') {
        checkBinding(node, surface, field, surface === 'text' ? node.fontName : node[surface], expected.bindings?.[surface]);
      }
    }
    for (const field of scalarFields) {
      if (expected.bindings?.[field] || aliases(node.boundVariables?.[field]).length) {
        checkBinding(node, field, undefined, node[field], expected.bindings?.[field]);
      }
    }

    const ownerEditable = ![node, ...ancestors].some(parent =>
      parent.locked || ['INSTANCE', 'COMPONENT', 'COMPONENT_SET'].includes(parent.type));
    const fillKey = expected.bindings?.fills?.styleKey;
    const fillTarget = policy.paintStyles?.[fillKey];
    const paint = signature(node.fills);
    if (repairable && fillTarget && !expected.bindings.fills.variableKeys && paint && node.fillStyleId === '' &&
        !aliases(node.boundVariables?.fills).length && fixableTypes.includes(node.type) &&
        ownerEditable &&
        snapshot.styles?.[fillTarget.id]?.key === fillKey &&
        snapshot.styles[fillTarget.id].type === 'PAINT' && snapshot.styles[fillTarget.id].remote === false &&
        paint === signature(snapshot.styles[fillTarget.id].paints) && !exceptions[node.id]?.binding) {
      candidates.push({ kind: 'bind-identical-local-fill', nodeId: node.id, styleId: fillTarget.id, styleKey: fillKey, paint });
    }

    if (repairable && ownerEditable && node.type === 'FRAME' && ['HORIZONTAL', 'VERTICAL'].includes(node.layoutMode) &&
        !exceptions[node.id]?.binding) {
      for (const field of ['itemSpacing', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight']) {
        const expectedKeys = expected.bindings?.[field]?.variableKeys;
        if (expectedKeys?.length !== 1 || aliases(node.boundVariables?.[field]).length) continue;
        const [variableKey] = expectedKeys;
        const variableId = policy.spacingVariables?.[variableKey]?.id;
        const variable = snapshot.variables?.[variableId];
        const value = node[field];
        if (variable?.key === variableKey && variable.remote === false && variable.type === 'FLOAT' &&
            Number.isFinite(value) && Object.keys(variable.valuesByMode ?? {}).length > 0 &&
            Object.values(variable.valuesByMode).every(modeValue => modeValue === value)) {
          candidates.push({ kind: 'bind-identical-local-spacing', nodeId: node.id, field, variableId, variableKey, value });
        }
      }
    }

    if (node.detachedInfo) {
      emit('detached-instance', node.detachedInfo, 'Review original component, overrides and interactions before replacing the frame.');
    } else if (expected.instance && node.type !== 'INSTANCE') {
      emit('expected-instance', { type: node.type }, 'Identify the intended component and confirm whether this was detached.');
    }
    if (complete('properties') && node.type === 'INSTANCE' && !node.component?.key) {
      emit('unresolved-component', {}, 'Inspect the instance source in Figma.');
    }
    const iconKeys = expected.iconKeys ?? policy.iconKeys;
    const iconCandidate = expected.iconKeys || iconPattern?.test(node.name);
    if (iconCandidate && (node.type !== 'INSTANCE' || node.component?.key || complete('properties')) && !(node.type === 'INSTANCE' && node.component?.remote === true &&
        iconKeys?.includes(node.component.key))) {
      if (iconKeys) emit('library-icon', { type: node.type, component: node.component, approvedKeys: iconKeys },
        'Confirm the intended glyph and choose its approved library component and variant.');
      else unkeyedIcons++;
    }

    const box = node.absoluteBoundingBox;
    const render = node.absoluteRenderBounds;
    const extra = outside(render, box);
    const visibleEffect = Array.isArray(node.effects) && node.effects.some(effect => effect.visible !== false);
    const visibleStroke = Array.isArray(node.strokes) && node.strokes.some(stroke => stroke.visible !== false);
    const focusLike = /focus/i.test(node.name) || Object.entries(node.variantProperties ?? {})
      .some(([key, value]) => /focus/i.test(key + ' ' + value));
    if (!hidden && (visibleEffect || visibleStroke || focusLike || expected.allowOverflow !== undefined)) {
      if (!extra) {
        emit('render-bounds-unavailable', { box, render }, 'Inspect actual paint in a Figma export at a recorded scale.');
      } else {
        if (Object.values(extra).some(value => value >= 1) && expected.allowOverflow !== true) {
          emit('out-of-bounds-paint', { extra, visibleEffect, visibleStroke },
            'Decide whether this paint needs intentional overflow and verify the export boundary.');
        }
        for (const ancestor of ancestors.filter(parent => parent.clipsContent)) {
          const clipped = outside(render, ancestor.absoluteBoundingBox);
          if (!clipped || Object.keys(clipped).length) {
            emit('clip-boundary', { ancestorId: ancestor.id, clipped },
              'Compare a Figma export and verify focus, shadow or stroke clearance before changing clipping or geometry.');
          }
        }
      }
    }

    if (node.layoutMode !== undefined || node.layoutPositioning !== undefined || expected.layout !== undefined) {
      const values = Object.fromEntries(['layoutMode', 'layoutWrap', 'layoutPositioning', 'layoutSizingHorizontal',
        'layoutSizingVertical', 'layoutGrow', 'clipsContent', 'primaryAxisAlignItems', 'counterAxisAlignItems',
        'strokesIncludedInLayout', 'itemReverseZIndex', ...scalarFields].map(key => [key, node[key]]));
      const mismatches = Object.entries(expected.layout ?? {})
        .filter(([key, value]) => values[key] !== undefined && values[key] !== value)
        .map(([key, value]) => ({ field: key, expected: value, actual: values[key] }));
      const children = (childrenByParent.get(node.id) ?? []).filter(child => child.visible !== false);
      const activeChildren = children.filter(child => child.layoutPositioning !== 'ABSOLUTE');
      const parent = ancestors[0];
      const parentAuto = parent?.layoutMode && parent.layoutMode !== 'NONE';
      const signals = [];
      if (parentAuto && node.layoutPositioning === 'ABSOLUTE') signals.push('absolute child');
      if (parentAuto && node.layoutPositioning !== 'ABSOLUTE' &&
          expected.layout !== undefined &&
          [node.layoutSizingHorizontal, node.layoutSizingVertical].includes('FIXED')) signals.push('fixed size on at least one axis');
      if (complete('descendants') && node.type === 'FRAME' && node.layoutMode === 'NONE' && children.length > 1) signals.push('manual frame with multiple visible children');
      if (complete('descendants') && node.layoutMode && node.layoutMode !== 'NONE' && children.length && !activeChildren.length) signals.push('all visible children are absolute');
      if (mismatches.length || signals.length) {
        emit('auto-layout', { values, mismatches, signals },
          'Confirm responsive behavior, overlay intent and fixed sizes at narrow and wide widths.');
      }
    }

    if (node.component?.key) {
      const mapping = policy.codeProps?.[node.component.key];
      const requiresMapping = node.type === 'INSTANCE' || expected.codeProps === true || mapping;
      const definitions = node.component.definitions ?? {};
      const active = node.componentProperties ?? {};
      const figmaKeys = new Set([...Object.keys(definitions), ...Object.keys(active)]);
      if ((mapping?.framework ?? policy.framework ?? 'react') === 'react') {
        for (const key of new Set([...figmaKeys, ...Object.keys(mapping?.props ?? {})])) {
          const code = mapping?.props?.[key]?.code;
          const reserved = code ? (reservedReactProps.has(code) ? code : null) : reservedReactName(key);
          if (reserved && (code || !mapping?.designOnly?.[key])) {
            emit('reserved-jsx-prop', { figmaPropertyId: key, code, reserved },
              'Keep the Figma property ID and map component data to a unique ordinary React prop.');
          }
        }
      }

      if (!requiresMapping) continue;
      if (!mapping?.component || !mapping.source || !mapping.props) {
        emit('code-props-unverified', { key: node.component.key }, 'Provide a verified Code Connect or repository mapping.');
      } else {
        const errors = [];
        if (!complete('properties')) {
          emit('code-props-unverified', { key: node.component.key }, 'Collect Figma property definitions and active instance values.');
          continue;
        }
        const mappedProps = new Set();
        for (const [key, prop] of Object.entries(mapping.props)) {
          const definition = definitions[key];
          if (!definition || definition.type !== prop.type) errors.push({ key, reason: 'Figma property ID or type differs' });
          if (!prop.code || !own(mapping.codeTypes, prop.code) || mappedProps.has(prop.code)) {
            errors.push({ key, reason: 'Missing or duplicate verified code prop' });
          }
          mappedProps.add(prop.code);
          const options = [...definition?.variantOptions ?? []];
          const current = active[key]?.value ?? node.variantProperties?.[key];
          if (prop.type === 'BOOLEAN') options.push(true, false);
          if (prop.type === 'INSTANCE_SWAP' && current !== undefined) options.push(current);
          if (prop.type === 'VARIANT' && current !== undefined && !options.includes(current)) {
            errors.push({ key, reason: 'Current variant absent from definition' });
          }
          const codeType = mapping.codeTypes?.[prop.code];
          const compatible = value => Array.isArray(codeType) ? codeType.includes(value) : typeof value === codeType;
          if (prop.type === 'TEXT' && codeType !== 'string') errors.push({ key, reason: 'Text target must accept strings' });
          if (options.some(value => own(prop.values, value) && !compatible(prop.values[value]))) {
            errors.push({ key, reason: 'Option value incompatible with code prop' });
          }
          if (['VARIANT', 'BOOLEAN', 'INSTANCE_SWAP'].includes(prop.type) &&
              (!options.length || options.some(value => !own(prop.values, value)))) {
            errors.push({ key, reason: 'Option mapping incomplete', options });
          }
        }
        for (const key of figmaKeys) {
          if (!own(mapping.props, key) && !mapping.designOnly?.[key]) errors.push({ key, reason: 'Unmapped Figma property' });
        }
        if (errors.length) emit('code-props', { component: mapping.component, source: mapping.source, errors },
          'Verify Figma property IDs, value conversions and supported code props with the component owner.');
      }
    }
  }

  if (unkeyedIcons) global('icon-keys-unverified', { nodes: unkeyedIcons },
    'Supply the approved icon component keys. Without them no icon can be judged.');
  for (const id of Object.keys(policy.nodes ?? {}).sort(sort)) {
    if (!reviewed.has(id)) global('policy-node-outside-capture', { id }, 'Correct the policy selector or audit scope.');
  }
  const fontInventory = [...fonts.entries()].sort(([a], [b]) => sort(a, b)).map(([face, ids]) => {
    const f = policy.fonts?.[face] ?? {};
    const keys = ['version', 'sha256', 'axes'];
    const hasBinary = value => Boolean(value?.version && /^[a-f0-9]{64}$/i.test(value.sha256 ?? '') &&
      Array.isArray(value.axes) && value.source);
    const verified = hasBinary(f.figma) && hasBinary(f.browser);
    const differs = verified && keys.some(key => JSON.stringify(key === 'axes' ? [...f.figma.axes].sort() : f.figma[key]) !==
      JSON.stringify(key === 'axes' ? [...f.browser.axes].sort() : f.browser[key]));
    const nodeIds = [...ids].sort(sort);
    if (!verified || differs) global(verified ? 'font-binary-difference' : 'font-version-unverified',
      { face, nodeIds, figma: f.figma, browser: f.browser },
      'Verify the exact served and Figma font binaries, face metadata, axis ranges and rendering. Approve intentional differences.');
    return { face, nodeIds, status: verified ? (differs ? 'different' : 'matching evidence') : 'unverified' };
  });
  findings.sort((a, b) => sort(a.nodeId ?? '', b.nodeId ?? '') || sort(a.check, b.check));
  return { schema: 1, fileKey: snapshot.fileKey, rootIds: snapshot.rootIds, auditedNodes: reviewed.size, coverage, fontInventory,
    designerDecisions: findings.filter(finding => !finding.exception),
    acceptedExceptions: findings.filter(finding => finding.exception),
    fixCandidates: candidates.sort((a, b) => sort(a.nodeId, b.nodeId)) };
}

// Runs in the sandbox after `audit`: totals for the whole scope, then as many rows as fit one return.
function page(report, offset, maxBytes, checks) {
  const all = [...report.designerDecisions.map(row => ({ list: 'designerDecisions', ...row })),
    ...report.acceptedExceptions.map(row => ({ list: 'acceptedExceptions', ...row })),
    ...report.fixCandidates.map(row => ({ list: 'fixCandidates', ...row }))];
  const counts = {};
  for (const row of all) {
    const key = row.list === 'fixCandidates' ? 'fix:' + row.kind : row.check;
    counts[key] = (counts[key] ?? 0) + 1;
    if (Array.isArray(row.evidence?.nodeIds)) row.evidence = { ...row.evidence, nodeIds: row.evidence.nodeIds.length };
  }
  // `counts` always covers the whole scope; `checks` narrows only the rows returned.
  // Rows that differ only by node and position collapse into one with `count` and up to 50 `nodeIds`. Fix rows stay single.
  const groups = new Map();
  for (const row of checks ? all.filter(row => checks.includes(row.check ?? 'fix:' + row.kind)) : all) {
    const { nodeId, ...rest } = row;
    const key = row.check ? JSON.stringify(rest, (name, value) => name === 'x' || name === 'y' ? undefined : value) : nodeId + row.kind + row.field;
    const group = groups.get(key);
    if (!group) groups.set(key, row.check ? { ...row, count: 1, nodeIds: [nodeId] } : row);
    else if (group.count++ < 50) group.nodeIds.push(nodeId);
  }
  const rows = [...groups.values()];
  const out = { schema: 1, fileKey: report.fileKey, rootIds: report.rootIds, auditedNodes: report.auditedNodes,
    coverage: report.coverage, counts, total: rows.length, offset, rows: [],
    fontInventory: report.fontInventory.map(({ nodeIds, ...font }) => ({ ...font, nodes: nodeIds.length })) };
  let size = JSON.stringify(out).length;
  for (let i = offset; i < rows.length; i++) {
    size += JSON.stringify(rows[i]).length + 1;
    if (size > maxBytes && out.rows.length) break;
    out.rows.push(rows[i]);
  }
  out.next = offset + out.rows.length < rows.length ? offset + out.rows.length : null;
  return out;
}

if (require.main === module) {
  const [command, path, policyPath, applyPolicyPath] = process.argv.slice(2);
  const read = path => JSON.parse(readFileSync(path, 'utf8'));
  if (command === 'emit') {
    const input = read(path);
    if (input.action === 'apply') {
      if (!policyPath || !applyPolicyPath) throw new Error('Apply requires a live copy snapshot and its audit policy.');
      const snapshot = read(policyPath);
      const candidates = audit(snapshot, read(applyPolicyPath)).fixCandidates;
      if (snapshot.fileKey !== input.copy?.targetKey || !Array.isArray(input.rootIds) ||
          JSON.stringify([...snapshot.rootIds].sort()) !== JSON.stringify([...input.rootIds].sort()) ||
          !Array.isArray(input.fixes) || !input.fixes.length || input.fixes.some(fix =>
            !candidates.some(candidate => Object.keys(candidate).length === Object.keys(fix).length &&
              Object.entries(candidate).every(([key, value]) => fix[key] === value)))) {
        throw new Error('Apply requires audited fix rows from complete live evidence for this copy and scope.');
      }
    }
    if (input.action === 'audit') {
      // The audit itself runs in the sandbox: a raw capture of a real page does not fit one use_figma return.
      const body = file => readFileSync(require.resolve(file), 'utf8')
        .split(/^if \(require\.main === module\)/m)[0].replace(/^.*\b(require\(|module\.exports).*$/gm, '');
      const { offset = 0, maxBytes = 40000, checks = null, ...capture } = input;
      if (checks !== null && !(Array.isArray(checks) && checks.every(check => typeof check === 'string'))) {
        throw new Error('checks must be a list of check names.');
      }
      process.stdout.write('const { inspectCoverage } = (() => {' + body('./coverage.cjs') + 'return { inspectCoverage }; })();\n' +
        body('./audit.cjs') + 'const report = audit(await (' + canvas.toString() + ')(figma, ' +
        JSON.stringify({ ...capture, action: 'capture' }) + '), ' + JSON.stringify(policyPath ? read(policyPath) : {}) + ');\n' +
        'return (' + page.toString() + ')(report, ' + Number(offset) + ', ' + Number(maxBytes) + ', ' + JSON.stringify(checks) + ');\n');
    } else process.stdout.write('return await (' + canvas.toString() + ')(figma, ' + JSON.stringify(input) + ');\n');
  } else if (command === 'audit') {
    process.stdout.write(JSON.stringify(audit(read(path), policyPath ? read(policyPath) : {}), null, 2) + '\n');
  } else {
    throw new Error('Usage: node audit.cjs emit CAPTURE.json | emit AUDIT.json [POLICY.json] | emit APPLY.json SNAPSHOT.json POLICY.json | audit SNAPSHOT.json [POLICY.json]');
  }
}

module.exports = { audit, page };
