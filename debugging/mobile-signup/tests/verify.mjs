import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const practice = process.argv.includes('--practice');
const artifacts = fileURLToPath(new URL('../../../artifacts/', import.meta.url));
const recipe = new URL('../', import.meta.url);
const browser = await chromium.launch();
let failed = 0;

async function check(version, width) {
  const mobile = width <= 480;
  const blocked = mobile && version === 'starter';
  const context = await browser.newContext({
    viewport: { width, height: 800 },
    hasTouch: mobile,
    isMobile: mobile,
    offline: true,
  });
  const trace = width === 390;
  const page = await context.newPage();
  try {
    if (trace) await context.tracing.start({ screenshots: true, snapshots: true, sources: true });
    await page.goto(new URL(version + '/index.html', recipe).href);
    await page.evaluate(() => document.fonts.ready);
    const button = page.getByRole('button', { name: 'Start free trial' });
    await button.waitFor({ timeout: 2000 });
    const rect = await button.boundingBox();
    const x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2;
    const hit = await page.evaluate(
      ([x, y]) =>
        document.elementFromPoint(x, y).classList.contains('reflection')
          ? '.reflection'
          : document.elementFromPoint(x, y).tagName,
      [x, y],
    );
    // Exercise physical coordinates, including the broken case.
    if (mobile) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
    if (blocked) {
      assert.equal(hit, '.reflection');
      assert.equal(new URL(page.url()).hash, '');
      assert.equal(await page.getByRole('heading', { name: 'Sign up' }).isVisible(), false);
      assert.equal(await button.isVisible(), true);
    } else {
      assert.equal(hit, 'BUTTON', 'The trial button must receive the tap');
      await page.getByRole('heading', { name: 'Sign up' }).waitFor({ timeout: 1500 });
      assert.equal(new URL(page.url()).hash, '#signup');
    }
    // Keyboard control demonstrates why a keyboard-only check misses the bug.
    if (!blocked) await page.getByRole('button', { name: 'Back to trial' }).click();
    await button.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('heading', { name: 'Sign up' }).waitFor({ timeout: 1500 });
    assert.equal(new URL(page.url()).hash, '#signup');
    console.log(
      'PASS',
      version,
      width,
      mobile ? 'tap' : 'click',
      blocked ? 'blocked as expected' : 'opened Sign up',
      '· Enter opened Sign up',
    );
  } finally {
    if (trace) await context.tracing.stop({ path: artifacts + version + '-390.zip' });
    await context.close();
  }
}

try {
  await mkdir(artifacts, { recursive: true });
  for (const version of practice ? ['practice'] : ['starter', 'solution']) {
    for (const width of [360, 390, 430, 1280]) {
      try {
        await check(version, width);
      } catch (err) {
        failed++;
        console.error('FAIL', version, width, err.message);
      }
    }
  }
} finally {
  await browser.close();
}
if (failed > 0) process.exitCode = 1;
