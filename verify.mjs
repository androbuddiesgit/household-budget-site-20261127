// Exercise the site's controls in a real browser and report what
// happened: add a transaction, delete it, flip a bill to paid, add
// funds to a goal, change a budget figure, switch months, search.
// Usage: node verify.mjs
import { chromium } from '/home/hatch/.npm-global/lib/node_modules/playwright/index.mjs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('app/', import.meta.url));
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
  try { const b = await readFile(join(root, p)); res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(b); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(8134, '127.0.0.1', r));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

// Overview: KPI cards + donut drawn?
await page.goto('http://127.0.0.1:8134/#/overview', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
console.log('overview h1:', await page.textContent('h1'));
console.log('kpi values:', JSON.stringify(await page.locator('.kpi-value').allTextContents()));
console.log('donut legend items:', await page.locator('#donutLegend li').count());

// Transactions: add one, see the count rise, then delete it again.
await page.goto('http://127.0.0.1:8134/#/transactions', { waitUntil: 'networkidle' });
const countBefore = await page.locator('.tx-list li').count();
await page.fill('#addTx [name="desc"]', 'Test weekly shop');
await page.fill('#addTx [name="amount"]', '42.50');
await page.click('#addTx button[type="submit"]');
await page.waitForTimeout(300);
const countAfterAdd = await page.locator('.tx-list li').count();
console.log('tx count before add:', countBefore, 'after add:', countAfterAdd);
console.log('add message:', await page.textContent('#addTxMsg'));
// search for it
await page.fill('#txSearch', 'Test weekly');
await page.waitForTimeout(300);
console.log('tx count after search "Test weekly":', await page.locator('.tx-list li').count());
await page.fill('#txSearch', '');
await page.waitForTimeout(300);
// delete the test row (first delete button on the newest row)
await page.locator('[data-delete]').first().click();
await page.waitForTimeout(300);
console.log('tx count after delete:', await page.locator('.tx-list li').count());

// Budget: change groceries budget, check it sticks after reload.
await page.goto('http://127.0.0.1:8134/#/budget', { waitUntil: 'networkidle' });
await page.fill('[data-budget="groceries"]', '750');
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
await page.reload({ waitUntil: 'networkidle' });
console.log('groceries budget after reload:', await page.inputValue('[data-budget="groceries"]'));

// Goals: add funds to the emergency fund.
await page.goto('http://127.0.0.1:8134/#/goals', { waitUntil: 'networkidle' });
const before = await page.locator('.goal-card').first().locator('.goal-figures').textContent();
await page.locator('.goal-card').first().locator('input[name="amount"]').fill('100');
await page.locator('.goal-card').first().locator('button[type="submit"]').click();
await page.waitForTimeout(300);
const after = await page.locator('.goal-card').first().locator('.goal-figures').textContent();
console.log('emergency fund before:', before.trim(), '| after +100:', after.trim());

// Bills: mark the internet bill paid, then unmark it.
await page.goto('http://127.0.0.1:8134/#/bills', { waitUntil: 'networkidle' });
await page.locator('[data-bill="b-net"]').click();
await page.waitForTimeout(300);
console.log('internet bill button after click:', await page.locator('[data-bill="b-net"]').textContent());
await page.locator('[data-bill="b-net"]').click();
await page.waitForTimeout(200);

// Reports: chart canvas has non-blank pixels; month switch works.
await page.goto('http://127.0.0.1:8134/#/reports', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
const trendNonBlank = await page.evaluate(() => {
  const c = document.getElementById('trendChart');
  const ctx = c.getContext('2d');
  const d = ctx.getImageData(0, 0, c.width, c.height).data;
  let n = 0;
  for (let i = 3; i < d.length; i += 400) if (d[i] > 0) n++;
  return n;
});
console.log('trend chart non-blank samples:', trendNonBlank);
await page.selectOption('#monthSelect', '2026-10');
await page.waitForTimeout(300);
console.log('reports h1 after switching to Oct:', await page.textContent('h1'));

// Phone size: no horizontal overflow on the overview.
const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
await phone.goto('http://127.0.0.1:8134/#/overview', { waitUntil: 'networkidle' });
await phone.waitForTimeout(400);
console.log('phone horizontal overflow:', await phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));

console.log('console/page errors:', JSON.stringify(errors));
await browser.close();
server.close();
