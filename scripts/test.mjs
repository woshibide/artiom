import assert from 'node:assert/strict';
import { existsSync, mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const base = process.env.SITE_URL || 'http://127.0.0.1:8093';
const systemChromium = '/Applications/Chromium.app/Contents/MacOS/Chromium';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || (existsSync(systemChromium) ? systemChromium : undefined),
});
const errors = [];
mkdirSync('.local', { recursive: true });
try {
  for (const [width, height, cols] of [[1440, 900, 7], [768, 1024, 3], [390, 844, 2]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    assert.equal((await page.goto(base)).status(), 200);
    await page.evaluate(() => document.fonts.ready);
    const sheet = page.locator('.sheet');
    assert.equal(await sheet.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), cols);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType), 'none');
    for (const series of await sheet.locator('.series').all()) {
      const urls = await series.locator('img').evaluateAll(images => images.map(image => image.src));
      assert.equal(new Set(urls).size, urls.length);
      assert.ok(urls.length >= 10);
    }
    const tiles = sheet.locator('.tile');
    await tiles.nth(1).hover();
    const visibleCaptions = () => sheet.locator('.overlay').evaluateAll(overlays =>
      overlays.filter(el => getComputedStyle(el).opacity === '1').map(el => Array.from(el.children, span => span.textContent))
    );
    assert.deepEqual(await visibleCaptions(), [['Fold Study', '2026']]);
    const groups = sheet.locator('.series');
    const backing = group => group.locator('.tile').evaluateAll(tiles => [...new Set(
      tiles.map(tile => getComputedStyle(tile, '::before').opacity)
    )]);
    assert.deepEqual(await backing(groups.first()), ['1']);
    assert.deepEqual(await backing(groups.nth(1)), ['0']);
    assert.ok(await tiles.nth(1).evaluate(tile => parseFloat(getComputedStyle(tile, '::before').borderTopLeftRadius) > 0));
    await groups.nth(1).locator('.tile').first().hover();
    assert.deepEqual(await visibleCaptions(), [['Red Editions', '2025']]);
    assert.deepEqual(await backing(groups.first()), ['0']);
    assert.deepEqual(await backing(groups.nth(1)), ['1']);
    await page.mouse.move(0, 0);
    await page.keyboard.press('Tab');
    const focusedTile = sheet.locator('.tile').first();
    await focusedTile.focus();
    assert.deepEqual(await visibleCaptions(), [['Fold Study', '2026']]);
    const bar = page.locator('.info-bar summary');
    const before = await bar.boundingBox();
    assert.equal(before.y + before.height, height - 16);
    await bar.click();
    assert.ok(await page.locator('.info-scroll').isVisible());
    const introLinks = page.getByRole('navigation', { name: 'Artist links' });
    assert.ok(await introLinks.isVisible());
    for (const link of await introLinks.getByRole('link').all()) {
      assert.ok((await link.innerText()).trim());
      assert.match(await link.getAttribute('href'), /^https?:\/\//);
    }
    assert.equal((await bar.boundingBox()).y, before.y);
    await page.keyboard.press('Escape');
    await page.mouse.move(0,0);
    await sheet.locator('img').evaluateAll(images => Promise.all(images.filter(img => img.getBoundingClientRect().top < innerHeight).map(img => img.decode())));
    await page.screenshot({path: '.local/home-' + width + '.png'});
    await page.evaluate(() => { window.portfolioTest = true; });
    await page.locator('.tile').first().click();
    const canvas = page.locator('.project-canvas');
    const rows = canvas.locator('.layout');
    await rows.first().waitFor();
    assert.equal(await page.evaluate(() => window.portfolioTest), true);
    assert.equal(await page.locator('main').count(), 1);
    assert.ok(await canvas.locator('img').count() > 0);
    assert.ok(await canvas.getByRole('heading').count() > 0);
    assert.equal(await page.locator('.info-bar').getAttribute('open'), null);
    const columns = rows.first().locator('.column');
    const first = await columns.nth(0).boundingBox();
    const second = await columns.nth(1).boundingBox();
    if (width <= 550) assert.ok(second.y >= first.y + first.height);
    else assert.equal(first.y, second.y);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType), 'y mandatory');
    const [backBox, infoBox, counterBox] = await Promise.all([
      page.locator('.back').boundingBox(), bar.boundingBox(), page.locator('.counter summary').boundingBox(),
    ]);
    assert.equal(backBox.y + backBox.height, infoBox.y + infoBox.height);
    assert.equal(counterBox.y + counterBox.height, infoBox.y + infoBox.height);
    assert.ok(backBox.x + backBox.width < infoBox.x && infoBox.x + infoBox.width < counterBox.x);
    await page.mouse.move(width / 2, height / 3);
    await page.mouse.wheel(0, 240);
    await page.waitForFunction(() => {
      const media = document.querySelector('.project-canvas .layout:has(figure)').getBoundingClientRect();
      return Math.abs(media.top + media.height / 2 - innerHeight / 2) < 3;
    });
    const photos = canvas.locator('[data-gallery-photo] img');
    const sources = await photos.evaluateAll(images => images.map(image => image.src));
    await photos.first().click();
    const gallery = page.getByRole('dialog', { name: /photo gallery/ });
    assert.deepEqual(await gallery.boundingBox(), { x: 0, y: 0, width, height });
    assert.ok(await gallery.evaluate(dialog => document.activeElement === dialog));
    const closeIcon = gallery.getByRole('button', { name: 'Close gallery' }).locator('svg[aria-hidden="true"]');
    assert.ok(await closeIcon.isVisible());
    const activePhoto = gallery.locator('.gallery-image img');
    assert.equal(await activePhoto.evaluate(image => image.src), sources[0]);
    const scrollBefore = await page.evaluate(() => scrollY);
    await page.mouse.click(width * .8, height / 2);
    assert.equal(await activePhoto.evaluate(image => image.src), sources[1]);
    const cursor = gallery.locator('[data-step="1"] span');
    assert.match(await cursor.evaluate(el => getComputedStyle(el).fontFamily), /Areal Mono/);
    const arrow = await cursor.boundingBox();
    assert.ok(Math.abs(arrow.x + arrow.width / 2 - width * .8) < 2);
    await page.mouse.click(width * .2, height / 2);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await activePhoto.evaluate(image => image.src), sources.at(-1));
    await page.keyboard.press('ArrowRight');
    assert.equal(await activePhoto.evaluate(image => image.src), sources[0]);
    await page.keyboard.press('Escape');
    assert.equal(await gallery.count(), 0);
    assert.equal(await page.evaluate(() => scrollY), scrollBefore);
    assert.equal(await page.locator(':focus').getAttribute('data-gallery-photo'), '0');
    await bar.click();
    assert.equal(await page.locator('.info-scroll img, .info-scroll .layout').count(), 0);
    assert.ok(await page.locator('.info-scroll .facts dd').first().isVisible());
    await page.keyboard.press('Escape');
    await page.locator('.counter summary').click();
    const numerals = await page.locator('.counter nav a').evaluateAll(links => links.map(link => {
      const rect = link.getBoundingClientRect();
      return [rect.x, rect.y];
    }));
    assert.ok(numerals.every(([x, y], i) => x === numerals[0][0] && (!i || y < numerals[i - 1][1])));
    assert.equal(await page.locator('.counter [aria-current] span').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)');
    await page.getByRole('link', {name:'Section 2', exact:true}).click();
    await page.waitForURL('**#section-2');
    assert.equal(await page.locator('[data-count]').textContent(), '2 / ' + await rows.count());
    await page.reload();
    await rows.nth(1).waitFor();
    await page.screenshot({path: '.local/project-' + width + '.png'});
    await page.getByRole('link', {name:'back',exact:true}).click();
    await sheet.waitFor();
    const tile = page.locator('.tile').nth(1);
    const target = new URL(await tile.getAttribute('href')).hash;
    await tile.click();
    assert.equal(target, '#2');
    await page.locator('.project-canvas [id="2"]').waitFor({ state: 'attached' });
    await page.waitForFunction(() => {
      const rect = document.getElementById(location.hash.slice(1))?.getBoundingClientRect();
      return rect && rect.top < innerHeight && rect.bottom > 0;
    });
    await page.goBack();
    await sheet.waitFor();
    await page.goForward();
    await canvas.waitFor();
    assert.equal(new URL(page.url()).hash, target);
    await page.goto(base + '/projects/fold-study#frame-3');
    assert.ok(await canvas.locator('[id="frame-3"]').count());
    assert.equal((await page.goto(base + '/missing-page')).status(), 404);
    await page.close();
  }
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  mobile.on('pageerror', error => errors.push(error.message));
  await mobile.goto(base);
  const tile = mobile.locator('.series').nth(1).locator('.tile').first();
  await tile.scrollIntoViewIfNeeded();
  await mobile.evaluate(() => {
    const bar = document.querySelector('.info-bar');
    const initial = bar.getBoundingClientRect();
    const result = window.motionCheck = { stable: true, pageBlur: false, textBlur: false, sidesEnter: false, sidesLeave: false, active: true };
    function fading(element) {
      const style = getComputedStyle(element);
      return style.opacity > 0 && style.opacity < 1 && style.filter.startsWith('blur(');
    }
    function sample() {
      const rect = bar.getBoundingClientRect();
      result.stable &&= bar === document.querySelector('.info-bar')
        && rect.x === initial.x && rect.y === initial.y && rect.width === initial.width;
      result.pageBlur ||= fading(document.querySelector('main'));
      result.textBlur ||= fading(bar) && fading(bar.querySelector('.sign')) && fading(bar.querySelector('summary > span'));
      const sides = document.querySelectorAll('.project-controls > :is(.back, .counter)');
      if (sides.length === 2 && Array.from(sides).every(fading) && parseFloat(getComputedStyle(sides[0]).translate) > 0 && parseFloat(getComputedStyle(sides[1]).translate) < 0) {
        if (bar.parentElement.classList.contains('changing')) result.sidesLeave = true;
        else result.sidesEnter = true;
      }
      if (result.active) requestAnimationFrame(sample);
    }
    sample();
  });
  await tile.tap();
  await mobile.locator('.project-canvas').waitFor();
  await mobile.waitForFunction(() => document.querySelector('main').className === '');
  assert.ok(await mobile.evaluate(() => motionCheck.pageBlur && motionCheck.textBlur && motionCheck.sidesEnter));
  const total = await mobile.locator('.project-canvas > .layout').count();
  const session = await mobile.context().newCDPSession(mobile);
  async function swipe(fromY, toY) {
    const touch = (type, points) => session.send('Input.dispatchTouchEvent', { type, touchPoints: points });
    await touch('touchStart', [{x: 170, y: fromY}]);
    for (let step = 1; step <= 12; step++) {
      await touch('touchMove', [{x: 170, y: fromY + (toY - fromY) * step / 12}]);
      await mobile.waitForTimeout(24);
    }
    await touch('touchEnd', []);
  }
  async function expectSection(index) {
    await mobile.waitForFunction(n => {
      const row = document.querySelector('.project-canvas').children[n - 1];
      return Math.abs(row.getBoundingClientRect().top) < 2 &&
        document.querySelector('[data-count]').textContent.split(' / ')[0] === String(n);
    }, index, { timeout: 7000 });
  }
  await expectSection(1);
  await swipe(180, 680);
  await expectSection(total);
  await swipe(680, 180);
  await expectSection(1);
  await mobile.locator('.project-canvas [data-gallery-photo]').first().tap();
  const mobileGallery = mobile.getByRole('dialog');
  await mobile.touchscreen.tap(360, 420);
  assert.match(await mobileGallery.getByRole('status').textContent(), /^Photo 2 of /);
  await mobile.touchscreen.tap(30, 420);
  assert.match(await mobileGallery.getByRole('status').textContent(), /^Photo 1 of /);
  await mobileGallery.getByRole('button', { name: 'Close gallery' }).tap();
  await expectSection(1);
  await mobile.locator('.back').tap();
  await mobile.locator('.sheet').waitFor();
  await mobile.waitForFunction(() => document.querySelector('main').className === '');
  assert.ok(await mobile.evaluate(() => { motionCheck.active = false; return motionCheck.stable && motionCheck.sidesLeave; }));
  await mobile.close();

  const plain = await browser.newPage({ javaScriptEnabled:false });
  await plain.goto(base);
  await plain.locator('.tile').nth(1).click();
  assert.ok(await plain.locator('.project-canvas .layout').first().isVisible());
  await plain.locator('.info-bar summary').click();
  assert.equal(await plain.locator('.info-scroll img, .info-scroll .layout').count(), 0);
  assert.deepEqual(errors, []);
  console.log('Archive, responsive project layouts, persistent navbar, blur transitions, bidirectional touch loop, section navigation, deep links, history, no-JS and 404 passed.');
} finally {
  await browser.close();
}
