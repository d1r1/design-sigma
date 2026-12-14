const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calibrate } = require('../scripts/calibrate.cjs');

function fixture() {
  const stylesheet = { revision: 'current', sha256: 'a'.repeat(64),
    probe: { selector: '#fixture', property: 'height', value: '24px' } };
  return {
    profile: { scale: 4, resolve: 'area', background: '#000000' },
    expected: [{ id: 'text', size: [20, 24], fontSha256: 'b'.repeat(64), stylesheet },
      { id: 'icon', size: [16, 16], stylesheet }],
    observed: [
      { id: 'text', capture: { dpr: 4, rawSize: [80, 96], resolvedSize: [20, 24],
        resolve: 'area', background: '#000000' }, font: { loaded: true, sha256: 'b'.repeat(64) },
      stylesheet: { ...structuredClone(stylesheet), status: 200 } },
      { id: 'icon', capture: { dpr: 4, rawSize: [64, 64], resolvedSize: [16, 16],
        resolve: 'area', background: '#000000' }, stylesheet: { ...structuredClone(stylesheet), status: 200 } },
    ],
  };
}

test('all fixtures must use the shared profile, including icons and unchanged controls', () => {
  const input = fixture();
  assert.deepEqual(calibrate(input), { verdict: 'PASS', fixtures: 2, failures: [] });
  const icon = input.observed[1];
  icon.capture.rawSize = [16, 16];
  assert.deepEqual(calibrate(input).failures, [{ id: 'icon', check: 'capture-profile-mismatch' }]);
  icon.capture.rawSize = [64, 64];
  icon.capture.resolve = 'native';
  assert.equal(calibrate(input).verdict, 'FAIL');
});

test('same revision and HTTP 200 cannot clear stale stylesheet bytes or a stale computed rule', () => {
  const input = fixture();
  const css = input.observed[0].stylesheet;
  css.sha256 = 'c'.repeat(64);
  assert.deepEqual(calibrate(input).failures, [{ id: 'text', check: 'stylesheet-stale-or-unverified' }]);
  css.sha256 = input.expected[0].stylesheet.sha256;
  css.probe.value = '16px';
  assert.equal(calibrate(input).verdict, 'FAIL');
  css.probe.value = '24px';
  css.status = 404;
  assert.equal(calibrate(input).verdict, 'FAIL');
});

test('font readiness cannot substitute for the matching served file or a missing fixture', () => {
  const input = fixture();
  input.observed[0].font.sha256 = 'c'.repeat(64);
  input.observed[0].font.loaded = true;
  input.observed[1].id = 'unplanned';
  assert.deepEqual(calibrate(input).failures, [
    { id: 'text', check: 'font-load-or-binary-mismatch' },
    { id: 'icon', check: 'missing-browser-evidence' },
    { id: 'unplanned', check: 'unexpected-browser-evidence' },
  ]);
  input.observed.push(input.observed[0]);
  assert.throws(() => calibrate(input), /unique/);
});
