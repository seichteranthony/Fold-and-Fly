// The page's own tests in headless Chrome on the software GPU (SwiftShader), driven from node. Their results count, and their times do not (spec 14.1).
// Usage: node test/browser.js build/fold-build-fly_bNNN.html [short | quick | full] [OUT FILE]
//   short: FBF.accept.short(), the GPU against the CPU step only. Claude's check before a build ships (Tony at build 125: "You need shorter tests").
//   quick: the whole accept test but the throws (about half an hour here). full: the whole test, as the phone runs it.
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

async function main() {
  const file = process.argv[2], mode = process.argv[3] || 'short', out = process.argv[4];
  if (!file) { console.log('usage: node test/browser.js PAGE [short | quick | full] [OUT FILE]'); process.exit(2); }
  const t0 = Date.now(), B = await open(file, {});
  const boot = ((Date.now() - t0) / 1000).toFixed(0);
  let r;
  try {
    if (mode === 'short') r = await B.page.evaluate(async () => { const x = await FBF.accept.short(); return { pass: x.pass, text: x.text }; });
    else r = await B.page.evaluate(async (quick) => { const x = await FBF.accept.run({ quick: quick }); return { pass: x.pass, text: x.text }; }, mode === 'quick');
  } catch (e) { r = { pass: false, text: 'ERROR in the page: ' + String(e && e.message || e) }; }
  const status = await B.page.evaluate(() => document.getElementById('status').textContent).catch(() => '');
  await B.browser.close();
  const text = r.text + '\n\npage errors: ' + (B.errors.length ? B.errors.join(' | ') : 'none') + '\nthe page took ' + boot + ' s to start, and the run ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s in all\nstatus line: ' + status;
  if (out) fs.writeFileSync(out, text);
  console.log(text);
  console.log(r.pass && B.errors.length === 0 ? 'PASS' : 'FAIL');
  process.exit(r.pass && B.errors.length === 0 ? 0 : 1);
}
if (require.main === module) main().catch((e) => { console.log('ERROR ' + (e && e.stack || e)); process.exit(1); });
module.exports = { open: open, ARGS: ARGS, CHROME: CHROME, PW: PW };
