const categories = ['descendants', 'bindings', 'fonts', 'properties', 'geometry'];
const record = value => value && typeof value === 'object' && !Array.isArray(value);
const nonempty = value => typeof value === 'string' && Boolean(value.trim());
const bindingSurfaces = { fills: 'fillStyleId', strokes: 'strokeStyleId', effects: 'effectStyleId',
  layoutGrids: 'gridStyleId' };

function inspectCoverage(snapshot, childrenByParent, rows) {
  const { source, coverage, rootIds, nodes } = snapshot;
  const reachable = new Set();
  const pending = [...rootIds];
  while (pending.length) {
    const id = pending.pop();
    if (reachable.has(id) || !rows.has(id)) continue;
    reachable.add(id);
    for (const child of childrenByParent.get(id) ?? []) pending.push(child.id);
  }
  const scene = nodes.filter(node => node.type !== 'PAGE');
  const text = scene.filter(node => node.type === 'TEXT');
  const components = scene.filter(node => ['INSTANCE', 'COMPONENT', 'COMPONENT_SET'].includes(node.type));
  const populated = (node, field) => Object.hasOwn(node, field) && node[field] !== undefined;
  const styleKnown = id => id === '' || id === 'MIXED' ||
    (typeof id === 'string' && Object.hasOwn(snapshot.styles ?? {}, id));
  const stylesKnown = row => Object.entries(bindingSurfaces).every(([field, style]) =>
    !populated(row, field) || styleKnown(row[style]));

  const inspected = new Set();
  function variableLookupsKnown(value) {
    if (!value || typeof value !== 'object') return true;
    if (value.type !== 'VARIABLE_ALIAS') return Object.values(value).every(variableLookupsKnown);
    if (!value.id || !Object.hasOwn(snapshot.variables ?? {}, value.id)) return false;
    if (inspected.has(value.id)) return true;
    inspected.add(value.id);
    return variableLookupsKnown(snapshot.variables[value.id]?.valuesByMode);
  }
  const sceneIds = new Set(scene.map(node => node.id));
  function ancestryKnown(node) {
    const seen = new Set([node.id]);
    let parentId = node.parentId;
    while (parentId !== null) {
      if (seen.has(parentId) || !rows.has(parentId)) return false;
      seen.add(parentId);
      parentId = rows.get(parentId).parentId;
    }
    return true;
  }

  function rangesKnown(node) {
    if (!Array.isArray(node.text) || !Number.isSafeInteger(node.textLength) || node.textLength < 0) return false;
    let end = 0;
    for (const run of node.text) {
      if (run.start !== end || !Number.isSafeInteger(run.end) || run.end <= end) return false;
      end = run.end;
    }
    return end === node.textLength;
  }
  const rooted = new Set(nodes.map(node => node.id));

  const checks = {
    descendants: rootIds.every(id => rooted.has(id)) && reachable.size === nodes.length &&
      nodes.every(node => reachable.has(node.id) && Number.isSafeInteger(node.childCount) &&
        ancestryKnown(node) && node.childCount >= 0 && node.childCount === (childrenByParent.get(node.id)?.length ?? 0)),
    bindings: record(snapshot.styles) && record(snapshot.variables) &&
      scene.every(node => record(node.boundVariables) && stylesKnown(node) &&
        (!['RECTANGLE', 'ELLIPSE', 'POLYGON', 'STAR'].includes(node.type) || Array.isArray(node.fills)) &&
        variableLookupsKnown([node.boundVariables, node.componentProperties, ...Object.keys(bindingSurfaces).map(field => node[field])])) &&
      text.every(node => rangesKnown(node) && (node.text.length || record(node.fontName)) &&
        node.text.every(run => Array.isArray(run.fills) && styleKnown(run.textStyleId) &&
          styleKnown(run.fillStyleId) && record(run.boundVariables) &&
          variableLookupsKnown([run.fills, run.boundVariables]))),
    fonts: text.every(node => typeof node.hasMissingFont === 'boolean' && rangesKnown(node) &&
      (node.text.length ? node.text.every(run => run.fontName?.family && run.fontName?.style) :
        node.fontName?.family && node.fontName?.style)),
    properties: components.every(node => node.component?.key && record(node.component.definitions) &&
      (node.type !== 'INSTANCE' || record(node.componentProperties))) &&
      scene.every(node => node.type !== 'FRAME' || populated(node, 'detachedInfo')),
    geometry: [...scene, ...snapshot.boundaryAncestors ?? []].every(node => node.type === 'PAGE' ||
      (typeof node.visible === 'boolean' && typeof node.locked === 'boolean' &&
        ((node.visible === false && node.absoluteBoundingBox === null) || record(node.absoluteBoundingBox)) &&
        (node.type !== 'FRAME' || (typeof node.clipsContent === 'boolean' && typeof node.layoutMode === 'string')) &&
        (node.type === 'SECTION' || !sceneIds.has(node.id) || populated(node, 'absoluteRenderBounds')))),
  };
  const identified = source?.kind === 'live' ||
    (source?.kind === 'frozen' && nonempty(snapshot.fileKey) && nonempty(source.revision) && nonempty(source.reference));
  return Object.fromEntries(categories.map(category => {
    const claim = coverage?.[category];
    const status = ['complete', 'partial', 'unknown'].includes(claim?.status) && nonempty(claim.reference) && identified ?
      claim.status : 'unknown';
    const incomplete = status === 'complete' && (!checks.descendants || !checks[category]);
    return [category, { status: incomplete ? 'partial' : status, reference: claim?.reference,
      ...(incomplete ? { reason: 'Payload does not substantiate coverage.' } : {}) }];
  }));
}

module.exports = { inspectCoverage };
