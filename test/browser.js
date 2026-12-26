// The page's own tests in headless Chrome on the software GPU (SwiftShader), driven from node. Their results count, and their times do not (spec 14.1).
// Usage: node test/browser.js build/fold-build-fly_bNNN.html [step | phone | all | NAME,NAME...] [OUT FILE]
//   step: the GPU against the CPU step, some 5 minutes here. phone: the test as the phone's button runs it, some 15 minutes here, for a build that changes test/accept.js. all: every row. Names: those rows of test/accept.js's ROWS (build 269).
// Written again at build 156 (the first form was lost with build 155's source archive). A new workspace may keep Chrome or Playwright elsewhere: change only CHROME and PW.
'use strict';
const path = require('path'), fs = require('fs');
const CHROME = process.env.CHROME_BIN || '/usr/bin/google-chrome', PW = '/opt/npm-tools/node_modules/playwright-core';
const ARGS = ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=swiftshader', '--use-webgpu-adapter=swiftshader', '--disable-vulkan-surface', '--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'];

async function open(page, opt) { // a page with the build, in test mode, once its frame loop runs. opt: width, height (the view's size) and log (print the page's console)
  const { chromium } = require(PW);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ARGS });
  const ctx = await browser.newContext({ viewport: { width: (opt && opt.width) || 412, height: (opt && opt.height) || 915 }, deviceScaleFactor: 1 }); // the phone's shape (9 to 20)
  const p = await ctx.newPage(), errors = [];
  p.on('pageerror', (e) => { errors.push(String(e && e.message || e)); });
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); if (opt && opt.log) console.log('  page: ' + m.text().slice(0, 300)); });
  await p.goto('file://' + path.resolve(page) + '#test');
  await p.waitForFunction(() => window.__fbf && window.__fbf.G && window.__fbf.G.run === true, null, { timeout: 600000, polling: 500 });
  return { browser: browser, page: p, errors: errors };
}

async function main() { // the accept test here: a small canvas, and a picture only at every 12th refresh, so that the software GPU keeps its time for the steps. The status line each time that it changes, then the report
  const file = process.argv[2], mode = process.argv[3] || 'step', out = process.argv[4]; if (!file) { console.log('usage: node test/browser.js PAGE [step | phone | all | NAME,NAME...] [OUT FILE]'); process.exit(2); }
  const t0 = Date.now(), say = (s) => fs.writeSync(1, ((Date.now() - t0) / 1000).toFixed(0) + ' s ' + s + '\n'), B = await open(file, { width: 60, height: 90 }), p = B.page; p.setDefaultTimeout(0); say('the page runs');
  await p.evaluate((o) => { const F = FBF, tk = F.pacer.tick; let nd = 0; F.pacer.tick = function (a, b) { return tk(a, b) && ++nd % 12 === 0; }; window.__out = null; F.accept.run(o).then((r) => { window.__out = { pass: r.pass, text: r.text }; }, (e) => { window.__out = { pass: false, text: 'ERROR in the page: ' + (e && e.stack || e) }; }); }, Object.assign({ limit: 3e6, secs: [2, 2, 4] }, mode === 'phone' ? { step: true } : { rows: mode === 'all' || mode === 'step' || mode === 'why' || mode === 'lab' ? mode : mode.split(',') })); // limit: the ms that a flight may take here. secs: shorter flights than the phone's
  let was = '', r = null; while (!r) { await new Promise((q) => setTimeout(q, 500)); const [t, o] = await p.evaluate(() => [document.getElementById('status').textContent, window.__out]); if (t !== was) { was = t; say(t.replace(/\s+/g, ' ').slice(0, 160)); } r = o; }
  await B.browser.close(); const text = r.text + '\n\npage errors: ' + (B.errors.length ? B.errors.join(' | ') : 'none'); if (out) fs.writeFileSync(out, text); console.log(out ? text.split('\n').slice(0, 14).map((l) => l.slice(0, 700)).join('\n') : text); const ok = r.pass && B.errors.length === 0; console.log(ok ? 'PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
}
if (require.main === module) main().catch((e) => { console.log('ERROR ' + (e && e.stack || e)); process.exit(1); });
module.exports = { open: open, ARGS: ARGS, CHROME: CHROME, PW: PW };
