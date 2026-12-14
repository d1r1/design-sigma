// This function is serialized and run inside the Figma Plugin API sandbox.
async function run(figma, input) {
  const { action, rootIds } = input;
  if (!Array.isArray(rootIds) || !rootIds.length || rootIds.some(id => typeof id !== 'string')) {
    throw new Error('Supply explicit page or scene node IDs.');
  }
  const frozenKeys = input.copy?.frozenKeys ?? [];
  const isKey = key => typeof key === 'string' && /^[A-Za-z0-9]+$/.test(key);
  const activeKey = figma.fileKey ?? null;

  function assertCopy() {
    const { copy } = input;
    if (!copy?.approved || !Array.isArray(frozenKeys) ||
        ![copy.sourceKey, copy.targetKey, ...frozenKeys].every(isKey) ||
        copy.sourceKey === copy.targetKey || activeKey !== copy.targetKey ||
        !activeKey || frozenKeys.includes(activeKey) || figma.fileKey !== activeKey ||
        !copy.sourceKey || copy.receipt?.sourceKey !== copy.sourceKey ||
        copy.receipt?.targetKey !== copy.targetKey || !copy.receipt?.reference ||
        !['official-duplicate', 'official-branch'].includes(copy.mechanism)) {
      throw new Error('Write refused: an approved copy, verified ancestry receipt and matching live file key are required.');
    }
  }

  if (!['capture', 'apply'].includes(action)) throw new Error('Unknown Figma action.');
  if (action === 'apply') assertCopy();
  const roots = await Promise.all(rootIds.map(id => figma.getNodeByIdAsync(id)));
  if (roots.some(node => !node || node.type === 'DOCUMENT')) throw new Error('Audit root not found or unsupported.');

  const fields = [
    'fills', 'strokes', 'effects', 'layoutGrids', 'fontName', 'fontSize', 'hasMissingFont',
    'visible', 'locked', 'isMask', 'absoluteBoundingBox', 'absoluteRenderBounds', 'clipsContent',
    'layoutMode', 'layoutWrap', 'layoutPositioning', 'layoutSizingHorizontal', 'layoutSizingVertical',
    'layoutGrow', 'itemSpacing', 'counterAxisSpacing', 'paddingLeft', 'paddingRight', 'paddingTop',
    'paddingBottom', 'minWidth', 'maxWidth', 'minHeight', 'maxHeight', 'primaryAxisAlignItems',
    'counterAxisAlignItems', 'strokesIncludedInLayout', 'itemReverseZIndex',
    'componentProperties', 'componentPropertyReferences', 'variantProperties', 'detachedInfo', 'boundVariables', 'resolvedVariableModes',
  ];
  const styleFields = ['fillStyleId', 'strokeStyleId', 'effectStyleId', 'gridStyleId', 'textStyleId'];
  const nodes = new Map();
  const boundaryAncestors = new Map();
  const styles = {};
  const variables = {};
  const unavailable = new Set();

  function get(node, field) {
    try {
      const value = node[field];
      return typeof value === 'symbol' && value === figma.mixed ? 'MIXED' : value;
    } catch {
      unavailable.add(field);
      return undefined;
    }
  }

  async function lookupStyle(id) {
    if (!id || id === 'MIXED' || Object.hasOwn(styles, id)) return;
    try {
      const style = await figma.getStyleByIdAsync(id);
      styles[id] = style ? { key: style.key, type: style.type, remote: style.remote, paints: style.paints } : null;
    } catch {
      styles[id] = null;
      unavailable.add('style lookup');
    }
  }

  async function lookupVariables(value) {
    if (!value || typeof value !== 'object') return;
    if (value.type === 'VARIABLE_ALIAS' && typeof value.id === 'string') {
      if (Object.hasOwn(variables, value.id)) return;
      variables[value.id] = null;
      try {
        const variable = await figma.variables.getVariableByIdAsync(value.id);
        if (variable) {
          variables[value.id] = {
            key: variable.key, remote: variable.remote, collectionId: variable.variableCollectionId, type: variable.resolvedType,
            valuesByMode: variable.valuesByMode,
          };
          await lookupVariables(variable.valuesByMode);
        }
      } catch {
        unavailable.add('variable lookup');
      }
      return;
    }
    for (const entry of Object.values(value)) await lookupVariables(entry);
  }

  function componentDefinitions(node) {
    if (!node) return undefined;
    return get(node.parent?.type === 'COMPONENT_SET' ? node.parent : node, 'componentPropertyDefinitions');
  }

  async function capture(node) {
    if (nodes.has(node.id)) return;
    if (node.type === 'PAGE') await node.loadAsync();
    if (node.type === 'FRAME' && get(node, 'detachedInfo') === undefined) unavailable.add('detachedInfo');
    const childRows = get(node, 'children');
    if (['PAGE', 'FRAME', 'SECTION', 'GROUP', 'INSTANCE', 'COMPONENT', 'COMPONENT_SET',
      'BOOLEAN_OPERATION', 'TRANSFORM_GROUP', 'SLOT'].includes(node.type) && !Array.isArray(childRows)) {
      unavailable.add('descendant records');
    }
    const children = childRows ?? [];
    const row = { id: node.id, name: node.name, type: node.type,
      parentId: node.parent?.type === 'DOCUMENT' ? null : node.parent?.id ?? null, childCount: children.length };
    nodes.set(node.id, row);
    for (const field of fields) row[field] = get(node, field);
    if (row.boundVariables === undefined && 'boundVariables' in node && !unavailable.has('boundVariables')) {
      row.boundVariables = {};
    }
    for (const field of styleFields) {
      row[field] = get(node, field);
      await lookupStyle(row[field]);
    }
    if (node.type === 'TEXT') {
      try {
        row.textLength = node.characters.length;
        row.text = node.getStyledTextSegments(['fontName', 'fontSize', 'lineHeight', 'letterSpacing',
          'textStyleId', 'fillStyleId', 'fills', 'boundVariables'])
          .map(({ characters, boundVariables, ...segment }) => ({ ...segment, boundVariables: boundVariables ?? {} }));
        for (const segment of row.text) {
          await lookupStyle(segment.textStyleId);
          await lookupStyle(segment.fillStyleId);
          await lookupVariables([segment.boundVariables, segment.fills]);
        }
      } catch {
        unavailable.add('styled text segments');
      }
    }
    if (node.type === 'INSTANCE') {
      try {
        const main = await node.getMainComponentAsync();
        row.component = main ? { key: main.key, remote: main.remote, name: main.name,
          definitions: componentDefinitions(main) } : null;
      } catch {
        row.component = null;
        unavailable.add('main component lookup');
      }
    }
    if (node.type === 'COMPONENT' || node.type === 'COMPONENT_SET') {
      row.component = { key: node.key, remote: node.remote, name: node.name,
        definitions: componentDefinitions(node) };
    }
    await lookupVariables([row.boundVariables, row.fills, row.strokes, row.effects, row.componentProperties]);
    for (const child of children) await capture(child);
  }

  if (action === 'capture') {
    try {
      if (figma.skipInvisibleInstanceChildren === true) figma.skipInvisibleInstanceChildren = false;
    } catch {
      unavailable.add('hidden instance descendants');
    }
    if (figma.skipInvisibleInstanceChildren !== false) unavailable.add('hidden instance descendants');
    for (const root of roots) {
      for (let parent = root.parent; parent && parent.type !== 'DOCUMENT'; parent = parent.parent) {
        boundaryAncestors.set(parent.id, {
          id: parent.id, type: parent.type, parentId: parent.parent?.type === 'DOCUMENT' ? null : parent.parent?.id ?? null,
          visible: get(parent, 'visible'), locked: get(parent, 'locked'),
          clipsContent: get(parent, 'clipsContent'), absoluteBoundingBox: get(parent, 'absoluteBoundingBox'),
          layoutMode: get(parent, 'layoutMode'),
        });
      }
      await capture(root);
    }
    for (const id of input.styleIds ?? []) await lookupStyle(id);
    for (const id of input.variableIds ?? []) await lookupVariables({ type: 'VARIABLE_ALIAS', id });
    const coverage = Object.fromEntries(['descendants', 'bindings', 'fonts', 'properties', 'geometry'].map(category =>
      [category, { status: unavailable.size ? 'partial' : 'complete', reference: 'Plugin API capture' }]));
    return { schema: 1, source: { kind: 'live' }, coverage, fileKey: activeKey, rootIds, nodes: [...nodes.values()],
      boundaryAncestors: [...boundaryAncestors.values()].filter(node => !nodes.has(node.id)),
      styles, variables, unavailable: [...unavailable].sort() };
  }

  // All candidates must pass preflight before any setter is invoked.
  const allowedTypes = ['RECTANGLE', 'ELLIPSE', 'POLYGON', 'STAR'];
  const plainSolid = paints => Array.isArray(paints) && paints.length === 1 &&
    paints[0].type === 'SOLID' && !paints[0].boundVariables && paints[0].visible !== false;
  const paintSignature = paints => {
    const { color: { r, g, b }, opacity = 1, blendMode = 'NORMAL' } = paints[0];
    return JSON.stringify([r, g, b, opacity, blendMode]);
  };
  function inScope(node) {
    let covered = false;
    for (let parent = node; parent; parent = parent.parent) {
      if (parent.locked || ['INSTANCE', 'COMPONENT', 'COMPONENT_SET'].includes(parent.type)) return false;
      if (rootIds.includes(parent.id)) covered = true;
    }
    return covered;
  }

  const numericFields = ['itemSpacing', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight'];
  const seen = new Set();
  const operations = [];
  function knownBindings(node) {
    return node && 'boundVariables' in node && (node.boundVariables === undefined ||
      (node.boundVariables && typeof node.boundVariables === 'object' && !Array.isArray(node.boundVariables)));
  }
  if (!Array.isArray(input.fixes) || !input.fixes.length) throw new Error('Supply reviewed fix rows.');
  for (const fix of input.fixes) {
    const node = await figma.getNodeByIdAsync(fix.nodeId);
    let operation;
    if (fix.kind === 'bind-identical-local-fill') {
      const style = await figma.getStyleByIdAsync(fix.styleId);
      const valid = () => inScope(node) && knownBindings(node) && allowedTypes.includes(node.type) &&
        style?.remote === false && style.type === 'PAINT' && fix.styleKey && style.key === fix.styleKey &&
        plainSolid(style.paints) && plainSolid(node.fills) && !node.boundVariables?.fills?.length &&
        paintSignature(style.paints) === fix.paint && paintSignature(node.fills) === fix.paint &&
        (node.fillStyleId === '' || node.fillStyleId === style.id);
      operation = { valid, done: () => node.fillStyleId === style.id,
        apply: () => node.setFillStyleIdAsync(style.id) };
      if (valid() && node.fillStyleId === '') {
        const previousPaint = JSON.parse(JSON.stringify(node.fills));
        operation.restore = async () => {
          await node.setFillStyleIdAsync('');
          node.fills = previousPaint;
        };
      }
    } else if (fix.kind === 'bind-identical-local-spacing' && numericFields.includes(fix.field)) {
      const variable = await figma.variables.getVariableByIdAsync(fix.variableId);
      const numericBinding = () => node.boundVariables?.[fix.field]?.id;
      const valid = () => inScope(node) && knownBindings(node) && node.type === 'FRAME' &&
        ['HORIZONTAL', 'VERTICAL'].includes(node.layoutMode) &&
        variable?.remote === false && variable.resolvedType === 'FLOAT' && fix.variableKey &&
        variable.key === fix.variableKey && Number.isFinite(fix.value) && node[fix.field] === fix.value &&
        Object.keys(variable.valuesByMode ?? {}).length > 0 &&
        Object.values(variable.valuesByMode).every(value => value === fix.value) &&
        (!numericBinding() || numericBinding() === variable.id);
      operation = { valid, done: () => numericBinding() === variable.id,
        apply: () => node.setBoundVariable(fix.field, variable), restore: () => {
          node.setBoundVariable(fix.field, null);
          node[fix.field] = fix.value;
        } };
    }
    const identity = JSON.stringify([fix.nodeId, fix.field ?? 'fills']);
    if (!operation?.valid() || seen.has(identity)) throw new Error('Stale or unsafe fix for ' + fix.nodeId);
    seen.add(identity);
    operations.push({ ...operation, nodeId: node.id });
  }

  const applied = [];
  const unchanged = [];
  for (const operation of operations) {
    try {
      assertCopy();
      if (!operation.valid()) throw new Error('Live state changed after preflight.');
      if (operation.done()) {
        unchanged.push(operation.nodeId);
        continue;
      }
      await operation.apply();
      if (!operation.done() || !operation.valid()) {
        await operation.restore();
        throw new Error('Read-back differed. The original value was restored.');
      }
      applied.push(operation.nodeId);
    } catch (error) {
      return { fileKey: activeKey, applied, unchanged, failed: { nodeId: operation.nodeId, error: String(error) } };
    }
  }
  return { fileKey: activeKey, applied, unchanged };
}

module.exports = run;
