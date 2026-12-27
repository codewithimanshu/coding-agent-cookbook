import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const file = new URL('../../../index.html', import.meta.url);
const url = process.env.COOKBOOK_URL || file.href;
const browser = await chromium.launch();
const refresh = process.argv.includes('--screenshots');
try {
  await mkdir('output/playwright', { recursive: true });
  for (const [width, height] of [
    [1366, 824],
    [1024, 768],
    [820, 960],
    [390, 844],
    [360, 740],
    [320, 680],
  ]) {
    const mobile = width < 700;
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('requestfailed', (request) => errors.push(request.url()));
    p.setDefaultTimeout(3500);
    await p.goto(url);
    await Promise.all(p.frames().map((f) => f.evaluate(() => document.fonts.ready)));
    const inApp = p.frameLocator('#app');
    const button = inApp.getByRole('button', { name: 'Start free trial' });
    const status = p.getByRole('status');
    async function tapTrial() {
      const rect = await button.boundingBox();
      const coords = [rect.x + rect.width / 2, rect.y + rect.height / 2];
      if (mobile) await p.touchscreen.tap(...coords);
      else await p.mouse.click(...coords);
    }
    await p.waitForFunction(() => document.querySelector('#app').style.transform);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.screenshot({ path: 'output/playwright/' + width + '.png' });
    if (refresh && width === 1366) await p.screenshot({ path: 'assets/recipe.png' });
    await p.locator('#app').scrollIntoViewIfNeeded();
    await tapTrial();
    await status.filter({ hasText: 'Tap blocked' }).waitFor();
    await p.locator('#inspect').click();
    await inApp.locator('.app.inspect').waitFor();
    if (refresh && width === 1366) await p.locator('.lab').screenshot({ path: 'assets/inspect.png' });
    await p.locator('#patch').click();
    await p.waitForFunction(() => document.querySelector('iframe').src.includes('/solution/'));
    await inApp.locator('.app.inspect').waitFor();
    await p.locator('#app').scrollIntoViewIfNeeded();
    await tapTrial();
    await status.filter({ hasText: 'Sign up opened' }).waitFor();
    await inApp.getByRole('button', { name: 'Back to trial' }).click();
    await p.locator('[data-size="430"]').click();
    assert.equal(await p.locator('#app').getAttribute('width'), '430');
    await p.locator('#reset').click();
    assert.equal(await p.locator('#app').getAttribute('width'), '390');
    await inApp.locator('.app:not(.inspect)').waitFor();
    assert.deepEqual(errors, []);
    console.log('PASS', width, 'px · blocked, inspected, fixed, resized, reset');
    await p.close();
  }
} finally {
  await browser.close();
}
