// Browser smoke test: opens every page at desktop and phone widths, in both levels, and reports
// console errors, sideways overflow and tell-tale text such as "undefined".
// Needs playwright-core and a Chromium build:  node tools/smoke.mjs [baseUrl] [--shots dir]
// Environment: PLAYWRIGHT_MODULES (folder holding node_modules/playwright-core), CHROME (path to the browser).
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire((process.env.PLAYWRIGHT_MODULES || process.cwd()) + '/x.js');
const { chromium } = require('playwright-core');
const base = process.argv[2]?.startsWith('http') ? process.argv[2] : 'http://127.0.0.1:8765/index.html';
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const langs = JSON.parse(fs.readFileSync(new URL('../data/languages.json', import.meta.url))).map(l => 'lang-' + l.id);
const pages = ['home', 'translate', 'learn', 'flashcards', 'seminar', 'study', 'letters', 'vocab', 'drill', 'phrases', 'languages', 'tree', 'timeline', 'coverage', 'sounds', 'roots', 'paradigms', 'reconstruct', 'subgroup', 'scripts', 'compare', 'cognates', 'wordlist', 'typology', 'inventories', 'bibliography', 'glossary', 'history', 'texts', 'about'];
const extra = ['study-stan1318', 'study-hebr1245', 'study-amha1245', 'study-akka1240', 'study-malt1254', 'article-what-is-semitic', 'article-comparative-method', 'article-sound-changes', 'article-classification', 'article-verb', 'article-writing', 'article-contact', 'article-scholars',
  ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => 'lesson-' + n), 'term-root', 'cog-three', ...['gilgamesh', 'hammurabi', 'baal', 'ahiram', 'genesis', 'jeremiah', 'peshitta', 'fatiha', 'dedication', 'john', 'udhr-mt'].map(t => 'text-' + t)];
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let failures = 0;
for (const [width, level, routes] of [[1280, 'b', [...pages, ...extra, ...langs]], [1280, 'a', [...pages, ...extra, ...langs.slice(0, 30)]], [390, 'b', [...pages, ...extra, ...langs.slice(0, 30)]], [390, 'a', pages]]) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 } }), page = await ctx.newPage();
  let errs = []; page.on('console', m => m.type() === 'error' && errs.push(m.text())); page.on('pageerror', e => errs.push(e.message));
  await page.goto(base); await page.evaluate(l => localStorage.setItem('semitic:level', JSON.stringify(l)), level);
  for (const r of routes) {
    errs = []; await page.goto(base + '#' + r); await page.reload(); await page.waitForSelector('#view h1', { timeout: 8000 }).catch(() => errs.push('no <h1> appeared'));
    await page.waitForTimeout(250);
    const info = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, text: document.querySelector('#view').innerText, loading: !!document.querySelector('#view .loading') }));
    if (info.loading) { await page.waitForTimeout(1500); }
    const flags = ['undefined', 'NaN', '[object', 'null '].map(w => w.trim()).filter(w => new RegExp('(^|[^\\w])' + w.replace('[', '\\[') + '([^\\w]|$)').test(info.text.replace(/null anaphora/g, '')));
    if (info.over > 1) errs.push(`page is ${info.over}px wider than the screen`);
    if (flags.length) errs.push('suspicious text: ' + flags.join(', '));
    if (info.text.length < 200) errs.push('page is nearly empty');
    if (errs.length) { failures++; console.log(`FAIL ${width}px ${level} #${r}\n   ` + [...new Set(errs)].join('\n   ')); }
    if (shots && (pages.includes(r) || r === 'lang-akka1240' || r === 'lang-mehr1241')) await page.screenshot({ path: `${shots}/${r}-${width}-${level}.png`, fullPage: true });
  }
  await ctx.close(); console.log(`${width}px, level ${level}: ${routes.length} pages checked`);
}
await browser.close();
console.log(failures ? `${failures} page(s) with problems` : 'All pages passed');
process.exit(failures ? 1 : 0);
