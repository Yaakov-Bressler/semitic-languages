// Router, navigation, level switch and site search.
import { $, $$, esc, norm, store, state, init, initPops, DB, L, ROUTE_TITLES } from './core.js';
import { GLOSSARY } from '../content/glossary.js';
import { COGNATES } from '../content/sounds.js';
import { ARTICLES } from '../content/articles.js';
import { PARADIGMS } from '../content/paradigms.js';
import { TEXTS } from '../content/texts.js';

// route -> [title, one-line description, module, export]
const PAGES = {
  home: ['Home', 'Start here', 'home', 'home'],
  translate: ['Translator', 'English and every Semitic language, both ways', 'translate', 'translate'],
  learn: ['Learning path', 'Eight short lessons with quizzes', 'learn', 'learn'],
  flashcards: ['Flashcards', 'Letters, cognates and terms', 'learn', 'flashcards'],
  seminar: ['Seminar tasks', 'Research exercises for advanced readers', 'learn', 'seminar'],
  study: ['Study a language', 'A step-by-step path for each language, with your progress saved', 'study', 'study'],
  letters: ['Script trainer', 'Learn to read and write seven scripts: quizzes, spelling, tracing', 'practice', 'letters'],
  vocab: ['Vocabulary trainer', 'Core words in seven languages, repeated until they stick', 'practice', 'vocab'],
  drill: ['Grammar drill', 'Pronouns, verb endings and numbers in eighteen languages', 'practice', 'drill'],
  phrases: ['Phrasebook', 'Everyday phrases in five living languages, side by side', 'practice', 'phrases'],
  languages: ['Atlas of languages', 'All 96 languages on a map, with filters', 'languages', 'atlas'],
  tree: ['Family tree', 'Glottolog’s tree and two rival models', 'tree', 'tree'],
  timeline: ['Timeline', 'Who was written when, over 4,500 years', 'languages', 'timeline'],
  coverage: ['Coverage', 'How deep each language page goes', 'languages', 'coverage'],
  sounds: ['Sound explorer', 'Proto-Semitic consonants and what became of them', 'sounds', 'sounds'],
  roots: ['Root machine', 'Pour a root into the verb patterns of five languages', 'roots', 'roots'],
  paradigms: ['Paradigm comparer', 'Pronouns, verbs and numbers side by side', 'paradigms', 'paradigms'],
  reconstruct: ['Reconstruction lab', 'Quiz yourself on sound correspondences', 'reconstruct', 'reconstruct'],
  subgroup: ['Subgrouping lab', 'Build family trees from words and from innovations', 'subgroup', 'subgroup'],
  scripts: ['Script workshop', 'Compare alphabets and write in nine scripts', 'scripts', 'scripts'],
  compare: ['Compare two languages', 'Lineage, shared words, sounds and grammar', 'compare', 'compare'],
  cognates: ['Cognate database', '119 word families with their Proto-Semitic source', 'cognates', 'cognates'],
  wordlist: ['Basic word lists', '2,396 words in 25 languages, coded for cognacy', 'databases', 'wordlist'],
  typology: ['Grammar features', '195 Grambank features for 33 languages', 'databases', 'typology'],
  inventories: ['Sound inventories', '40 PHOIBLE phoneme inventories for 25 languages', 'databases', 'inventories'],
  bibliography: ['Bibliography', '1,615 grammars, dictionaries and studies', 'bibliography', 'bibliography'],
  glossary: ['Glossary', 'Every technical term, in plain words', 'reading', 'glossary'],
  history: ['History and method', 'Eight essays on how the family developed', 'reading', 'history'],
  texts: ['Text reader', 'Short texts with word-by-word notes', 'reading', 'texts'],
  about: ['About and sources', 'Data, licences and how to contribute', 'reading', 'about'],
};
const PREFIX = { lang: ['languages', 'language'], article: ['reading', 'article'], lesson: ['learn', 'lesson'], term: ['reading', 'glossary'], cog: ['cognates', 'cognates'], text: ['reading', 'texts'], study: ['study', 'study'] };
const NAV = [
  ['Start', ['home', 'translate', 'learn', 'flashcards', 'seminar']],
  ['Practise', ['study', 'letters', 'vocab', 'drill', 'phrases']],
  ['Languages', ['languages', 'tree', 'timeline', 'coverage']],
  ['Workshops', ['sounds', 'roots', 'paradigms', 'reconstruct', 'subgroup', 'scripts', 'compare']],
  ['Databases', ['cognates', 'wordlist', 'typology', 'inventories', 'bibliography', 'glossary']],
  ['Read', ['history', 'texts', 'about']],
];
for (const [k, v] of Object.entries(PAGES)) ROUTE_TITLES[k] = v[0].toLowerCase();
export { PAGES, NAV };

const view = $('#view');
let current = '';
async function route() {
  const hash = decodeURIComponent(location.hash.slice(1)) || 'home';
  let name = hash, arg = null;
  if (!PAGES[name]) { const m = hash.match(/^([a-z]+)-(.+)$/); if (m && PREFIX[m[1]]) { name = m[1]; arg = m[2]; } else name = 'home'; }
  const [mod, fn] = PAGES[name] ? PAGES[name].slice(2) : PREFIX[name];
  closeMenu();
  const token = (current = hash);
  try {
    const m = await import(`./views/${mod}.js`);
    if (token !== current) return;
    view.className = 'fade'; view.innerHTML = ''; view.onlevel = null;
    await m[fn](view, arg);
    document.title = (view.querySelector('h1')?.textContent || PAGES[name]?.[0] || 'Home') + ' · The Semitic Workshop';
  } catch (err) {
    console.error(err);
    view.innerHTML = `<div class="band"><h1>Something went wrong</h1><p>This page could not be shown: ${esc(err.message)}</p><p><a class="btn" href="#home">Back to the start</a></p></div>`;
  }
  const group = NAV.find(([, items]) => items.includes(name) || items.includes(PREFIX[name] && { lang: 'languages', article: 'history', lesson: 'learn', term: 'glossary', cog: 'cognates', text: 'texts', study: 'study' }[name]));
  $$('#nav button').forEach(b => b.classList.toggle('on', b.textContent === group?.[0]));
  if (!arg || name !== 'term') scrollTo(0, 0);
}

// ---- navigation -----------------------------------------------------------
const nav = $('#nav'), menu = $('#menu');
nav.innerHTML = NAV.map(([t], i) => `<button type="button" aria-expanded="false" data-i="${i}">${t}</button>`).join('');
function closeMenu() { menu.classList.remove('open'); $$('#nav button').forEach(b => b.setAttribute('aria-expanded', 'false')); }
nav.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const open = b.getAttribute('aria-expanded') === 'true'; closeMenu(); if (open) return;
  b.setAttribute('aria-expanded', 'true');
  menu.innerHTML = `<div class="in">${NAV[b.dataset.i][1].map(k => `<a href="#${k}">${esc(PAGES[k][0])}<span>${esc(PAGES[k][1])}</span></a>`).join('')}</div>`;
  menu.classList.add('open');
});
document.addEventListener('click', e => { if (!e.target.closest('nav.main')) closeMenu(); });

// ---- level ----------------------------------------------------------------
function setLevel(l, rerender) {
  state.level = l; store.set('level', l); document.body.dataset.level = l;
  $('#lvl-b').setAttribute('aria-pressed', l === 'b'); $('#lvl-a').setAttribute('aria-pressed', l === 'a');
  if (rerender) document.dispatchEvent(new CustomEvent('level'));
}
$('#lvl-b').onclick = () => setLevel('b', true); $('#lvl-a').onclick = () => setLevel('a', true);

// ---- search ---------------------------------------------------------------
const dlg = $('#search'), q = $('#search-q'), res = $('#search-r');
let index;
function buildIndex() {
  index = [];
  for (const [k, p] of Object.entries(PAGES)) index.push(['Page', p[0], p[1], k]);
  for (const l of DB.languages) { index.push(['Language', l.short, l.path.map(p => p[1]).slice(-1)[0] || '', 'lang-' + l.id, l.iso || '']); for (const d of l.dialects) index.push(['Dialect', d, 'variety of ' + l.short, 'lang-' + l.id]); }
  for (const [k, g] of Object.entries(GLOSSARY)) index.push(['Term', g[0], g[1].replace(/[*[\]]|\w:[\w-]+\|/g, ''), 'term-' + k]);
  for (const c of COGNATES) index.push(['Word', `${c.gloss}`, `*${c.ps} · ${Object.values(c.r).join(', ')}`, 'cog-' + c.id, Object.values(c.r).join(' ')]);
  for (const a of ARTICLES) index.push(['Essay', a.title, '', 'article-' + a.id]);
  for (const p of PARADIGMS) index.push(['Paradigm', p.name, p.cat, 'paradigms']);
  for (const t of TEXTS) index.push(['Text', t.title, L[t.lang]?.short || '', 'text-' + t.id]);
  index.forEach(r => (r.n = norm(r[1] + ' ' + (r[4] || '')), r.n2 = norm(r[2])));
}
function search() {
  const s = norm(q.value.trim());
  const hits = !s ? index.filter(r => r[0] === 'Page').slice(0, 12) : index.map(r => [r.n.startsWith(s) ? 0 : r.n.includes(' ' + s) ? 1 : r.n.includes(s) ? 2 : r.n2.includes(s) ? 3 : 9, r]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 40).map(x => x[1]);
  res.innerHTML = hits.length ? hits.map((r, i) => `<a href="#${r[3]}"${i ? '' : ' class="sel"'}><span class="tag">${r[0]}</span><span><b>${esc(r[1])}</b> <span class="meta">${esc(r[2].slice(0, 90))}</span></span></a>`).join('') : `<p class="empty">Nothing found for “${esc(q.value)}”. Try a language name, an English word such as “water”, or a term such as “construct”.</p>`;
}
function openSearch() { if (!index) buildIndex(); dlg.showModal(); q.value = ''; search(); q.focus(); }
$('#search-open').onclick = openSearch; $('#search-close').onclick = () => dlg.close();
q.addEventListener('input', search);
q.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('a', res); if (a) { location.hash = a.getAttribute('href'); dlg.close(); } } });
res.addEventListener('click', e => { if (e.target.closest('a')) dlg.close(); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); } });

// ---- start ----------------------------------------------------------------
setLevel(state.level);
initPops();
init().then(() => { addEventListener('hashchange', route); document.addEventListener('level', () => view.onlevel?.()); route(); })
  .catch(err => { view.innerHTML = `<div class="band"><h1>The data could not be loaded</h1><p>${esc(err.message)}</p><p>If you opened this file directly from disk, serve the folder instead: <code>python3 -m http.server</code>, then open <code>http://localhost:8000</code>.</p></div>`; });
