import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from '@playwright/test';

const baseURL = process.env['HACKNSUT_PREVIEW_URL'] ?? 'http://localhost:3200';
const output = 'screenshots';
const scenes = ['observation', 'review-deck', 'corridor'];
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => {
    if (response.status() >= 400 && response.url().startsWith(baseURL)) errors.push(response.url() + ' ' + response.status());
  });
  for (const [width, height] of [[320, 680], [390, 844], [768, 900], [1024, 650], [1440, 900], [1920, 1080]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await page.getByRole('heading', { level: 1, name: 'HackNSUT ’27' }).isVisible());
    assert.equal(await page.locator('.hero a.button-primary').getAttribute('href'), '#schedule');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `Overflow at ${width}`);
    assert.equal(await page.locator('.intro-cover').isVisible(), false);
    assert.equal(await page.locator('.hero-film').getAttribute('src'), null);
    if (width === 390) {
      assert.equal(await page.locator('#about').getByRole('figure').count(), 1);
      for (const artwork of await page.locator('img[loading="lazy"]').all()) {
        await artwork.scrollIntoViewIfNeeded();
        await artwork.evaluate(image => (image as HTMLImageElement).decode());
      }
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: `${output}/mobile-homepage.png`, fullPage: true });
    }
    if (width === 1440) {
      await page.screenshot({ path: `${output}/desktop-hero.png` });
      for (const artwork of await page.locator('#schedule img').all()) {
        await artwork.scrollIntoViewIfNeeded();
        await artwork.evaluate(image => (image as HTMLImageElement).decode());
      }
      await page.locator('#schedule').screenshot({ path: `${output}/two-day-schedule.png` });
      assert.equal(await page.locator('.timeline-day').count(), 2);
      const audit = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      assert.deepEqual(audit.violations.map(violation => [violation.id, violation.nodes.map(node => node.target)]), []);
    }
    console.log(`Homepage layout ${width}x${height} verified`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByText('Menu', { exact: true });
  await menu.click();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.mobile-nav').getAttribute('open'), null);
  assert.equal(await menu.evaluate(element => document.activeElement === element), true);
  await menu.click();
  await page.getByRole('navigation', { name: 'Mobile navigation' }).getByText('Schedule').click();
  await page.waitForURL('**/#schedule');
  assert.equal(await page.locator('.mobile-nav').getAttribute('open'), null);
  await page.getByText('Is there a registration fee?', { exact: true }).click();
  assert.ok(await page.getByText('Fee details will be announced with the registration information.').isVisible());
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('link', { name: 'Registration', exact: true }).click();
  await page.waitForURL('**/register');
  assert.ok(await page.getByRole('heading', { name: 'Registration closed.' }).isVisible());
  assert.equal(await page.locator('form').count(), 0);
  assert.equal(await page.locator('script[src*="devfolio"]').count(), 0);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${output}/registration.png` });
  const audit = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  assert.deepEqual(audit.violations.map(violation => violation.id), []);
  for (const route of ['/team', '/rules', '/privacy']) {
    const response = await page.goto(route);
    assert.equal(response?.status(), 200);
    assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1);
  }
  assert.deepEqual(errors, []);

  const opening = await browser.newPage({ baseURL, reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } });
  await opening.goto('/', { waitUntil: 'domcontentloaded' });
  await opening.waitForFunction(() => sessionStorage.getItem('hacknsut-intro-27') === 'seen');
  await opening.keyboard.press('Tab');
  await opening.waitForFunction(() => !document.documentElement.classList.contains('orbital-intro'));
  await opening.reload();
  assert.equal(await opening.locator('.intro-cover').isVisible(), false);
  assert.equal(await opening.locator('.mission-visual').count(), scenes.length + 1);
  assert.equal(await opening.locator('#tracks [data-scene="review-deck"] video[preload="none"]').count(), 1);
  assert.equal(await opening.locator('.mission-visual video[src]').count(), 0);
  const film = opening.locator('video.hero-film');
  await opening.waitForFunction(() => Number.isFinite(document.querySelector<HTMLVideoElement>('.hero-film')?.duration));
  for (const progress of [0.25, 0.62, 1, 0.38, 0]) {
    await opening.evaluate(fraction => {
      const flight = document.querySelector<HTMLElement>('.hero-flight')!;
      const stage = document.querySelector<HTMLElement>('.hero')!;
      window.scrollTo(0, (flight.offsetHeight - stage.offsetHeight) * fraction);
    }, progress);
    await opening.waitForFunction(fraction => {
      const video = document.querySelector<HTMLVideoElement>('.hero-film');
      return video?.hasAttribute('data-ready') && video.paused && !video.seeking &&
        Math.abs(video.currentTime / video.duration - fraction) < 0.03;
    }, progress);
    assert.ok(await opening.locator('.hero').getByRole('link', { name: 'Explore schedule', exact: true }).isVisible());
    if (progress === 0.62) await opening.screenshot({ path: `${output}/desktop-hero-orbit.png` });
  }
  const journey = opening.locator('.journey-path');
  const steps = [[0.18, 'assemble'], [0.52, 'build'], [0.85, 'test'], [0.18, 'assemble']] as const;
  for (const [progress, step] of steps) {
    await journey.evaluate((path, fraction) => {
      const { top, height } = path.getBoundingClientRect();
      scrollTo(0, scrollY + top - innerHeight * 0.53 + height * fraction);
    }, progress);
    await opening.waitForFunction(({ progress, step }) => {
      const path = document.querySelector<HTMLElement>('.journey-path');
      const video = path?.querySelector('video');
      return path?.dataset.current === step && video?.hasAttribute('data-ready') && video.paused && !video.seeking &&
        Math.abs(video.currentTime / video.duration - progress) < 0.04;
    }, { progress, step });
    if (progress === 0.52 || progress === 0.85) await opening.screenshot({ path: `${output}/journey-${step}.png` });
  }
  for (const scene of scenes) {
    for (const progress of [0.66, 1, 0.28]) {
      await opening.locator(`[data-scene="${scene}"]`).evaluate((element, fraction) => {
        const top = scrollY + element.getBoundingClientRect().top;
        const start = Math.max(0, top - innerHeight * 0.92);
        const end = Math.min(document.documentElement.scrollHeight - innerHeight, top - innerHeight * 0.15);
        scrollTo(0, start + (end - start) * fraction);
      }, progress);
      await opening.waitForFunction(({ scene, progress }) => {
        const video = document.querySelector<HTMLVideoElement>(`[data-scene="${scene}"] video`);
        return video?.hasAttribute('data-ready') && video.paused && !video.seeking &&
          Math.abs(video.currentTime / video.duration - progress) < 0.04;
      }, { scene, progress });
      if (progress === 0.66) await opening.screenshot({ path: `${output}/film-${scene}.png` });
    }
  }
  await opening.emulateMedia({ reducedMotion: 'reduce' });
  await opening.waitForFunction(() => !document.querySelector('.scroll-film[src]'));
  assert.equal(await film.getAttribute('data-ready'), null);
  assert.equal(await journey.getAttribute('data-current'), null);
  await opening.getByRole('link', { name: 'Follow the mission journey' }).click();
  await opening.waitForURL('**/#journey');
  await opening.getByRole('link', { name: 'See the full mission timeline' }).click();
  await opening.waitForURL('**/#schedule');
  await opening.getByRole('navigation', { name: 'Jump to a mission day' }).getByRole('link', { name: 'Day 5 Zenith' }).click();
  await opening.waitForURL('**/#zenith');
  await opening.getByRole('link', { name: 'Explore tracks and prizes' }).click();
  await opening.waitForURL('**/#tracks');
  assert.ok(await opening.getByRole('link', { name: 'Read rules and eligibility' }).isVisible());
  const mobile = await browser.newPage({ baseURL, reducedMotion: 'no-preference', viewport: { width: 390, height: 844 } });
  const mobileVideoRequests: string[] = [];
  mobile.on('request', request => {
    if (request.url().endsWith('.mp4')) mobileVideoRequests.push(request.url());
  });
  await mobile.goto('/');
  await mobile.waitForFunction(() => sessionStorage.getItem('hacknsut-intro-27') === 'seen');
  await mobile.locator('.hero-poster').evaluate(image => (image as HTMLImageElement).decode());
  assert.ok((await mobile.locator('.hero-poster').evaluate(image => (image as HTMLImageElement).currentSrc)).endsWith('/aurora-orbit-mobile.webp'));
  for (const poster of await mobile.locator('.mission-visual img').all()) {
    await poster.scrollIntoViewIfNeeded();
    await poster.evaluate(image => (image as HTMLImageElement).decode());
  }
  const reviewPoster = await mobile.locator('[data-scene="review-deck"] img').evaluate(image => (image as HTMLImageElement).currentSrc);
  assert.ok(reviewPoster.endsWith('/mission/films/review-deck.v2.webp'));
  assert.equal(await mobile.locator('.scroll-film[src]').count(), 0);
  assert.deepEqual(mobileVideoRequests, []);
  const failedFilm = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 } });
  await failedFilm.route('**/mission/aurora-orbit.mp4', route => route.abort());
  const failedRequest = failedFilm.waitForEvent('requestfailed', request => request.url().endsWith('/mission/aurora-orbit.mp4'));
  await failedFilm.goto('/');
  await failedRequest;
  await failedFilm.locator('.hero-poster').evaluate(image => (image as HTMLImageElement).decode());
  assert.equal(await failedFilm.locator('.hero-film').getAttribute('src'), null);
  assert.ok(await failedFilm.getByRole('heading', { level: 1, name: 'HackNSUT ’27' }).isVisible());
  await failedFilm.close();
  const staticPage = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await staticPage.goto('/#schedule');
  assert.equal(await staticPage.locator('.timeline-day').count(), 2);
  await staticPage.goto('/register');
  assert.ok(await staticPage.getByRole('heading', { name: 'Registration closed.' }).isVisible());
  await Promise.all([opening.close(), mobile.close(), staticPage.close(), context.close()]);
  console.log('Registration, agenda, section links, no-JS, intro, bidirectional clips, journey chapters, static posters, keyboard and axe checks passed');
} finally {
  await browser.close();
}
