// Run locally: node browser-oracle.cjs CHROME FONT_A FONT_B
const { execFileSync } = require('node:child_process');
const { mkdtempSync, readFileSync, writeFileSync, rmSync } = require('node:fs');
const { createHash } = require('node:crypto');
const { tmpdir } = require('node:os');
const { basename, join } = require('node:path');
const { pathToFileURL } = require('node:url');

const [chrome, ...paths] = process.argv.slice(2);
if (!chrome || paths.length !== 2) throw new Error('Supply Chrome and two local WOFF2 files.');
const fonts = paths.map(path => readFileSync(path));
const dir = mkdtempSync(join(tmpdir(), 'figma-audit-browser-'));
try {
  const sample = join(dir, 'sample.html');
  writeFileSync(sample, `<!doctype html>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:">
<pre id="result">Waiting</pre><style>
#focus { box-sizing: border-box; width: 200px; height: 36px; position: relative; border: none; }
#focus:focus-visible::after { position: absolute; content: ""; inset: -4px; border: 2px solid blue; border-radius: 14px; }
${fonts.map((font, index) => `@font-face { font-family: Probe${index}; src: url(data:font/woff2;base64,${font.toString('base64')}); }`).join('\n')}
</style><button id="focus">Search</button><script>
(async () => {
  const text = 'Search transactions, 1234567890';
  function render(family) {
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = 36;
    const ctx = canvas.getContext('2d');
    ctx.font = '13px "' + family + '"';
    ctx.fillText(text, 6, 23);
    return { width: ctx.measureText(text).width, ink: ctx.getImageData(0, 0, 300, 36).data };
  }
  const faces = await Promise.all(['Probe0', 'Probe1'].map(name => document.fonts.load('13px ' + name, text)));
  if (!faces.every(list => list.length === 1 && list[0].status === 'loaded')) throw Error('Font load failed');
  const a = render('Probe0');
  const b = render('Probe1');
  let changed = 0;
  for (let i = 3; i < a.ink.length; i += 4) if (a.ink[i] !== b.ink[i]) changed++;
  const focus = document.getElementById('focus');
  const before = focus.getBoundingClientRect();
  focus.focus();
  const after = focus.getBoundingClientRect();
  const ring = getComputedStyle(focus, '::after');
  document.getElementById('result').textContent = JSON.stringify({
    dpr: devicePixelRatio, sample: [300, 36], widths: [a.width, b.width], changedPixels: changed,
    focusVisible: focus.matches(':focus-visible'), before: [before.width, before.height],
    after: [after.width, after.height], inset: ring.top, border: ring.borderTopWidth, radius: ring.borderRadius
  });
})().catch(error => document.getElementById('result').textContent = String(error));
</script>`);
  const dom = execFileSync(chrome, ['--headless', '--disable-background-networking', '--disable-component-update',
    '--no-first-run', '--force-device-scale-factor=1', '--virtual-time-budget=5000',
    '--user-data-dir=' + join(dir, 'profile'), '--dump-dom', pathToFileURL(sample).href],
  { encoding: 'utf8', timeout: 30000, maxBuffer: 8 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  const result = JSON.parse(dom.match(/<pre id="result">([^<]+)<\/pre>/)[1]);
  if (result.dpr !== 1 || !result.focusVisible || result.inset !== '-4px' || result.border !== '2px' ||
      result.radius !== '14px' || JSON.stringify(result.before) !== JSON.stringify(result.after)) {
    throw new Error('Unexpected local browser focus or viewport result: ' + JSON.stringify(result));
  }
  console.log(JSON.stringify({
    browser: execFileSync(chrome, ['--version'], { encoding: 'utf8' }).trim(),
    fonts: fonts.map((font, index) => ({ file: basename(paths[index]),
      sha256: createHash('sha256').update(font).digest('hex') })),
    ...result,
  }, null, 2));
} finally {
  rmSync(dir, { force: true, recursive: true });
}
