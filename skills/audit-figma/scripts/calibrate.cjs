const { readFileSync } = require('node:fs');

const positiveInteger = value => Number.isSafeInteger(value) && value > 0;
const validSize = value => Array.isArray(value) && value.length === 2 && value.every(positiveInteger);
const sameSize = (a, b) => validSize(a) && a[0] === b[0] && a[1] === b[1];
const sha256 = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);

function calibrate({ profile, expected, observed }) {
  if (!positiveInteger(profile?.scale) ||
      profile.resolve !== (profile.scale === 1 ? 'native' : 'area') ||
      !/^#[a-f0-9]{6}$/.test(profile.background ?? '') ||
      !Array.isArray(expected) || expected.length === 0 || !Array.isArray(observed)) {
    throw new Error('Expected a shared capture profile, fixture requirements and browser observations.');
  }

  function byId(rows) {
    const indexed = new Map();
    for (const row of rows) {
      if (typeof row?.id !== 'string' || !row.id || indexed.has(row.id)) {
        throw new Error('Fixture IDs must be nonempty and unique.');
      }
      indexed.set(row.id, row);
    }
    return indexed;
  }

  const required = byId(expected);
  const evidence = byId(observed);
  const failures = [];
  const flag = (id, check) => failures.push({ id, check });
  for (const [id, fixture] of required) {
    if (!validSize(fixture.size) || (fixture.fontSha256 !== undefined && !sha256(fixture.fontSha256))) {
      throw new Error('Invalid fixture requirement for ' + id);
    }
    const css = fixture.stylesheet;
    if (css && (!css.revision || !sha256(css.sha256) || !css.probe?.selector ||
        !css.probe.property || typeof css.probe.value !== 'string' || !css.probe.value)) {
      throw new Error('Invalid stylesheet requirement for ' + id);
    }

    const row = evidence.get(id);
    if (!row) {
      flag(id, 'missing-browser-evidence');
      continue;
    }

    const capture = row.capture;
    if (capture?.dpr !== profile.scale || capture.resolve !== profile.resolve ||
        capture.background !== profile.background ||
        !sameSize(capture.rawSize, fixture.size.map(value => value * profile.scale)) ||
        !sameSize(capture.resolvedSize, fixture.size)) {
      flag(id, 'capture-profile-mismatch');
    }
    if (fixture.fontSha256 && (row.font?.loaded !== true || row.font.sha256 !== fixture.fontSha256)) {
      flag(id, 'font-load-or-binary-mismatch');
    }
    const served = row.stylesheet;
    if (css && (!Number.isInteger(served?.status) || served.status < 200 || served.status >= 300 ||
        served.revision !== css.revision || served.sha256 !== css.sha256 ||
        served.probe?.selector !== css.probe.selector || served.probe.property !== css.probe.property ||
        served.probe.value !== css.probe.value)) {
      flag(id, 'stylesheet-stale-or-unverified');
    }
  }
  for (const id of evidence.keys()) {
    if (!required.has(id)) flag(id, 'unexpected-browser-evidence');
  }
  return { verdict: failures.length ? 'FAIL' : 'PASS', fixtures: required.size, failures };
}

if (require.main === module) {
  const path = process.argv[2];
  if (!path) throw new Error('Usage: node calibrate.cjs EVIDENCE.json');
  const result = calibrate(JSON.parse(readFileSync(path, 'utf8')));
  console.log(JSON.stringify(result, null, 2));
  if (result.verdict === 'FAIL') process.exitCode = 1;
}

module.exports = { calibrate };
