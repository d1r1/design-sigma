// Local integration probe: node browser-preflight.cjs CHROME MODULES_DIR FONT.woff2
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { once } = require('node:events');
const { readFileSync } = require('node:fs');
const { createServer } = require('node:http');
const { resolve } = require('node:path');
const { calibrate } = require('../scripts/calibrate.cjs');

const [executablePath, modules, fontPath] = process.argv.slice(2);
if (!executablePath || !modules || !fontPath) throw new Error('Supply Chrome, modules containing playwright and pngjs, and a WOFF2 file.');
const { chromium } = require(resolve(modules, 'playwright'));
const { PNG } = require(resolve(modules, 'pngjs'));
const font = readFileSync(fontPath);
const hash = data => createHash('sha256').update(data).digest('hex');
const css = height => `@font-face{font-family:Probe;src:url("/font")}body{margin:0;background:#000}
#focus{appearance:none;position:absolute;left:8px;top:8px;width:32px;height:${height}px;border:0;background:white;font:13px Probe}
#focus:focus-visible{outline:2px solid blue;outline-offset:2px}
.clipped{position:absolute;left:8px;top:8px;width:32px;height:${height}px;overflow:hidden}
.clipped #focus{left:0;top:0}`;
const server = createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/theme.css') {
    response.setHeader('Content-Type', 'text/css');
    response.end(css(url.searchParams.get('revision') === 'current' ? 24 : 16));
  } else if (url.pathname === '/font') {
    response.setHeader('Content-Type', 'font/woff2');
    response.end(font);
  } else if (url.pathname === '/') {
    const revision = url.searchParams.get('stale') ? 'old' : 'current';
    response.setHeader('Content-Type', 'text/html');
    response.end(`<!doctype html><link rel="stylesheet" href="/theme.css?revision=${revision}">
<div class="${url.searchParams.get('clip') ? 'clipped' : ''}"><button id="focus">Key</button></div>`);
  } else {
    response.writeHead(404).end();
  }
});

function areaResolve(raw, scale) {
  assert.equal(raw.width % scale, 0);
  assert.equal(raw.height % scale, 0);
  const out = new PNG({ width: raw.width / scale, height: raw.height / scale });
  for (let y = 0; y < out.height; y++) {
    for (let x = 0; x < out.width; x++) {
      const target = (y * out.width + x) * 4;
      out.data[target + 3] = 255;
      for (let channel = 0; channel < 3; channel++) {
        let sum = 0;
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            const source = ((y * scale + dy) * raw.width + x * scale + dx) * 4;
            sum += raw.data[source + channel] * raw.data[source + 3] / 255;
          }
        }
        out.data[target + channel] = Math.round(sum / (scale * scale));
      }
    }
  }
  return PNG.sync.read(PNG.sync.write(out));
}

async function main() {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const root = 'http://127.0.0.1:' + server.address().port;
  const profile = { scale: 4, resolve: 'area', background: '#000000' };
  const size = [48, 40];
  const [width, height] = size;
  const probe = { selector: '#focus', property: 'height', value: '24px' };
  const requirement = { size, fontSha256: hash(font),
    stylesheet: { revision: 'current', sha256: hash(css(24)), probe } };
  let browser;
  try {
    browser = await chromium.launch({ executablePath, headless: true });
    async function measure(id, scale, query = '') {
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
      try {
        const theme = page.waitForResponse(response => new URL(response.url()).pathname === '/theme.css');
        const servedFont = page.waitForResponse(response => new URL(response.url()).pathname === '/font');
        await page.goto(root + '/' + query);
        const before = await page.locator('#focus').boundingBox();
        await page.keyboard.press('Tab');
        const visible = await page.locator('#focus').evaluate(button => button.matches(':focus-visible'));
        assert.equal(visible, true);
        assert.deepEqual(await page.locator('#focus').boundingBox(), before);
        const loaded = await page.evaluate(async () =>
          (await document.fonts.load('13px Probe', 'Key')).some(face => face.status === 'loaded'));
        const response = await theme;
        const cssValue = await page.locator(probe.selector).evaluate(
          (node, property) => getComputedStyle(node).getPropertyValue(property), probe.property);
        const dpr = await page.evaluate(() => devicePixelRatio);
        const raw = PNG.sync.read(await page.screenshot({ scale: 'device' }));
        const resolved = scale === 1 ? raw : areaResolve(raw, scale);
        const index = (20 * resolved.width + 5) * 4;
        return {
          id, capture: { dpr, rawSize: [raw.width, raw.height], resolvedSize: [resolved.width, resolved.height],
            resolve: scale === 1 ? 'native' : 'area', background: '#000000' },
          stylesheet: { status: response.status(), revision: new URL(response.url()).searchParams.get('revision'),
            sha256: hash(await response.body()), probe: { ...probe, value: cssValue } },
          font: { loaded, sha256: hash(await (await servedFont).body()) },
          exteriorPixel: [...resolved.data.subarray(index, index + 3)],
        };
      } finally {
        await page.close();
      }
    }

    const current = await measure('focus', 4);
    const clipped = await measure('clipped', 4, '?clip=1');
    const stale = await measure('stale', 4, '?stale=1');
    const missedScale = await measure('missed-scale', 1);
    const check = observed => calibrate({ profile, observed,
      expected: observed.map(({ id }) => ({ id, ...requirement })) });
    assert.equal(check([current, clipped]).verdict, 'PASS');
    assert.deepEqual(check([stale]).failures, [{ id: 'stale', check: 'stylesheet-stale-or-unverified' }]);
    assert.deepEqual(check([missedScale]).failures, [{ id: 'missed-scale', check: 'capture-profile-mismatch' }]);
    assert.equal(stale.stylesheet.status, 200);
    assert.deepEqual(current.exteriorPixel, [0, 0, 255]);
    assert.deepEqual(clipped.exteriorPixel, [0, 0, 0]);
    console.log(JSON.stringify({ browser: browser.version(), accepted: check([current, clipped]), capture: current.capture,
      staleHttpStatus: stale.stylesheet.status, staleHeight: stale.stylesheet.probe.value, currentHeight: current.stylesheet.probe.value,
      stale: check([stale]), missedScale: check([missedScale]), fontLoaded: current.font.loaded,
      focusPixels: { unclipped: current.exteriorPixel, clipped: clipped.exteriorPixel } }, null, 2));
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
