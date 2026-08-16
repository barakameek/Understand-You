// Headless first-session smoke test. Run: node tests/first-session.mjs
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.APP_URL || 'http://127.0.0.1:4173/';
const CHROME = process.env.CHROME_PATH || '/usr/local/bin/google-chrome';
const OUT = process.env.SCREENSHOT_DIR || '/opt/cursor/artifacts/screenshots';

fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--window-size=1280,900']
});

const page = await browser.newPage();
page.setDefaultTimeout(20000);
await page.setViewport({ width: 1280, height: 900 });

const failures = [];
const assert = (cond, msg) => {
  if (!cond) {
    failures.push(msg);
    console.error('FAIL:', msg);
  } else {
    console.log('OK:', msg);
  }
};

await page.goto(BASE, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle0' });

const welcome = await page.$eval('#welcomeScreen', el => ({
  hidden: el.classList.contains('hidden'),
  text: el.innerText
}));
assert(!welcome.hidden, 'Welcome screen is visible on first run');
assert(welcome.text.includes('Discover'), 'Welcome teaches Discover');
assert(welcome.text.includes('Focus'), 'Welcome teaches Focus');
assert(welcome.text.includes('tapestry') || welcome.text.includes('Tapestry'), 'Welcome mentions tapestry');
assert(!welcome.text.includes('Loading essence'), 'No leftover Loading essence on welcome');
assert(!welcome.text.includes('flavour text'), 'No leftover flavour placeholder on welcome');
assert(welcome.text.includes('stays in this browser') || welcome.text.includes('local'), 'Privacy note present');

await page.screenshot({ path: path.join(OUT, 'welcome.png'), fullPage: true });

page.on('pageerror', err => console.error('PAGEERROR', err.message));
page.on('console', msg => {
  if (msg.type() === 'error') console.error('CONSOLE', msg.text());
});

await page.click('#startGuidedButton');
await page.waitForSelector('#questionnaireScreen.current');
assert(true, 'Begin opens the questionnaire');

// Answer every element: leave sliders, pick first radio / first two checkboxes, Next.
for (let i = 0; i < 7; i++) {
  const radios = await page.$$('#questionContent input[type="radio"]');
  if (radios[0]) await radios[0].evaluate(el => el.click());
  const checks = await page.$$('#questionContent input[type="checkbox"]');
  for (const box of checks.slice(0, 2)) {
    const checked = await page.evaluate(el => el.checked, box);
    if (!checked) await box.evaluate(el => el.click());
  }
  const before = await page.evaluate(() => ({
    screen: document.querySelector('.screen.current')?.id,
    nextLabel: document.getElementById('nextElementButton')?.textContent
  }));
  console.log(`Element ${i + 1}`, before);
  await page.$eval('#nextElementButton', el => el.click());
  await new Promise(r => setTimeout(r, 400));
}

await page.waitForSelector('#workshopScreen.current', { timeout: 15000 });
const guideText = await page.$eval('#sessionGuideText', el => el.textContent);
assert(guideText.toLowerCase().includes('star') || guideText.toLowerCase().includes('focus'), `Guide after experiment: ${guideText}`);

const cardCount = await page.$$eval('#grimoire-grid-workshop .concept-card', els => els.length);
assert(cardCount >= 3, `Starter grimoire has cards (got ${cardCount})`);

await page.screenshot({ path: path.join(OUT, 'workshop-after-experiment.png'), fullPage: true });

const focusCount = await page.$$eval('#grimoire-grid-workshop .card-focus-button', els => els.length);
assert(focusCount >= 2, 'Focus buttons exist on starter cards');
for (let i = 0; i < 3; i++) {
  const clicked = await page.evaluate(() => {
    const btn = document.querySelector('#grimoire-grid-workshop .card-focus-button:not(.marked)');
    if (!btn) return false;
    btn.click();
    return true;
  });
  assert(clicked, `Focused starter card ${i + 1}`);
  await new Promise(r => setTimeout(r, 350));
}

const names = await page.$$eval('#grimoire-grid-workshop .concept-card.focused .card-name, #grimoire-grid-workshop .concept-card .card-name', els =>
  els.slice(0, 8).map(e => e.textContent.trim())
);
console.log('Visible card names:', names);

await page.click('#sessionGuideAction').catch(() => {});
const personaVisible = await page.evaluate(() => document.getElementById('personaScreen')?.classList.contains('current'));
if (!personaVisible) {
  await page.click('#drawerToggle');
  await page.waitForSelector('#sideDrawer.open');
  await page.click('.drawer-link[data-target="personaScreen"]');
}
await page.waitForSelector('#personaScreen.current', { timeout: 10000 });

const tapestry = await page.$eval('#tapestryNarrative', el => el.innerText);
console.log('Tapestry:\n', tapestry);
assert(tapestry.length > 40, 'Tapestry has real copy');
assert(!tapestry.includes('Loading'), 'Tapestry has no Loading placeholder');
assert(!tapestry.toLowerCase().includes('flavour text'), 'Tapestry has no flavour placeholder');

const focusedNames = await page.$$eval('#focusedConceptsDisplay .focus-concept-item, #focusedConceptsDisplay .card-name', els =>
  els.map(e => e.textContent.trim()).filter(Boolean)
);
console.log('Focused on persona:', focusedNames);
const named = focusedNames.some(n => tapestry.includes(n.split('\n')[0].slice(0, 12))) || names.some(n => tapestry.includes(n));
assert(named, 'Tapestry names at least one focused concept');

await page.screenshot({ path: path.join(OUT, 'tapestry-after-focus.png'), fullPage: true });

await page.evaluate(() => document.getElementById('drawerToggle')?.click());
await page.waitForSelector('#sideDrawer.open');
await page.evaluate(() => document.getElementById('drawerSettings')?.click());
await page.waitForSelector('#settingsPopup:not(.hidden)');
const settingsInfo = await page.evaluate(() => ({
  text: document.getElementById('settingsPopup')?.innerText?.toLowerCase() || '',
  importExists: !!document.getElementById('importSaveButton')
}));
assert(settingsInfo.text.includes('export'), 'Settings has Export');
assert(settingsInfo.importExists, 'Settings has Import');
assert(settingsInfo.text.includes('reset'), 'Settings has Reset');
assert(settingsInfo.text.includes('last saved'), 'Settings shows last saved');

await page.screenshot({ path: path.join(OUT, 'settings.png') });

await browser.close();

if (failures.length) {
  console.error(`\n${failures.length} failure(s)`);
  process.exit(1);
}
console.log('\nFirst-session smoke test passed.');
