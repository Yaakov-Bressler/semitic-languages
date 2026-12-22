// Checks that the hand-written content is internally consistent. Run: node tools/validate.mjs
// Exits with status 1 and a list of problems if anything is wrong.
import fs from 'node:fs';
const root = new URL('..', import.meta.url);
const read = p => fs.readFileSync(new URL(p, root), 'utf8');
const json = p => JSON.parse(read(p));
const imp = p => import(new URL(p, root));
const problems = [], bad = (...a) => problems.push(a.join(' '));

const langs = json('data/languages.json'), ids = new Set(langs.map(l => l.id));
const cited = json('data/cited.json'), bib = new Set(json('data/bibliography.json').map(b => b[0]));
const { GLOSSARY } = await imp('content/glossary.js');
const { SOUNDS, SOUND_LANGS, COGNATES, COG_LANGS, FIELDS } = await imp('content/sounds.js');
const { PARADIGMS, PARA_NAMES } = await imp('content/paradigms.js');
const { GRAMMARS } = await imp('content/grammars.js');
const { PROFILES } = await imp('content/profiles.js');
const { ARTICLES } = await imp('content/articles.js');
const { TEXTS } = await imp('content/texts.js');
const { SCRIPTS, LETTERS } = await imp('content/scripts.js');
const { LESSONS, SEMINAR } = await imp('content/lessons.js');
const { STEM_LANGS, STEM_TAGS } = await imp('content/stems.js');
const { ISO_LANGS, ISOGLOSSES, ISO_PRESETS } = await imp('content/isoglosses.js');

// routes known to the router
const app = read('js/app.js');
const routes = new Set([...app.slice(app.indexOf('const PAGES'), app.indexOf('const PREFIX')).matchAll(/^\s+(\w+): \[/gm)].map(m => m[1]));
const cogIds = new Set(COGNATES.map(c => c.id));
const okRoute = r => routes.has(r) || (/^lang-/.test(r) && ids.has(r.slice(5))) || (/^article-/.test(r) && ARTICLES.some(a => a.id === r.slice(8))) || (/^lesson-\d$/.test(r) && +r.slice(7) <= LESSONS.length) || (/^term-/.test(r) && GLOSSARY[r.slice(5)]) || (/^cog-/.test(r) && cogIds.has(r.slice(4))) || (/^text-/.test(r) && TEXTS.some(t => t.id === r.slice(5)));

// 1. every [[link]] and every #route in content and views
for (const dir of ['content/', 'js/views/', 'js/']) for (const f of fs.readdirSync(new URL(dir, root))) {
  if (!f.endsWith('.js')) continue; const src = read(dir + f), at = dir + f;
  for (const [, k, id] of src.matchAll(/\[\[(\w):([^\]|$]+)/g)) {
    if (k === 'l' && !ids.has(id)) bad(at, 'unknown language', id);
    if (k === 't' && !GLOSSARY[id]) bad(at, 'unknown glossary term', id);
    if (k === 'c' && !cogIds.has(id)) bad(at, 'unknown cognate set', id);
    if (k === 'r' && !cited[id]) bad(at, 'reference not in data/cited.json (run tools/build_cited.mjs)', id);
    if (k === 'w' && !okRoute(id)) bad(at, 'unknown page', id);
  }
  for (const [, r] of src.matchAll(/href="#([a-z][\w-]*)"/g)) if (!okRoute(r) && !/^(lab|az|sec|task)-/.test(r)) bad(at, 'link to unknown page', '#' + r);
  for (const m of src.matchAll(/(?:refs: |refList\()\[([^\]]*)\]/g)) for (const [, k] of m[1].matchAll(/'([^']+:[^']+)'/g)) if (!cited[k]) bad(at, 'reference not in data/cited.json', k);
}
for (const k of Object.keys(cited)) if (!bib.has(k)) bad('data/cited.json', 'key missing from bibliography', k);

// 2. languages: each has exactly one of sketch / profile
for (const l of langs) { const g = !!GRAMMARS[l.id], p = !!PROFILES[l.id]; if (g === p) bad('language', l.id, l.name, g ? 'has both a sketch and a profile' : 'has neither sketch nor profile'); }
for (const id of [...Object.keys(GRAMMARS), ...Object.keys(PROFILES)]) if (!ids.has(id)) bad('content', 'sketch or profile for unknown language', id);
for (const [id, g] of Object.entries(GRAMMARS)) { if (!(g.span?.length === 2 && g.span[0] <= g.span[1])) bad('grammars', id, 'bad span'); for (const s of g.s) if (s.length < 2 || !s[1]) bad('grammars', id, 'empty section', s[0]); }

// 3. sounds and cognates
if (SOUNDS.length !== 29) bad('sounds', 'expected 29 consonants, found', SOUNDS.length);
for (const s of SOUNDS) { if (s[3].length !== SOUND_LANGS.length) bad('sounds', s[0], 'needs', SOUND_LANGS.length, 'reflexes'); for (const c of s[6]) if (!cogIds.has(c)) bad('sounds', s[0], 'example not found', c); }
if (cogIds.size !== COGNATES.length) bad('cognates', 'duplicate ids');
for (const c of COGNATES) { if (!FIELDS[c.field]) bad('cognates', c.id, 'unknown field', c.field); if (Object.values(c.r).filter(Boolean).length < 3) bad('cognates', c.id, 'fewer than three reflexes'); }
for (const [k, , g] of [...SOUND_LANGS, ...COG_LANGS]) if (!ids.has(g)) bad('sounds', 'unknown language', k, g);

// 4. paradigms
for (const p of PARADIGMS) for (const [k, row] of Object.entries(p.rows)) { if (row.length !== p.slots.length) bad('paradigms', p.id, k, 'has', row.length, 'forms for', p.slots.length, 'slots'); if (!PARA_NAMES[k]) bad('paradigms', p.id, 'no display name for', k); if (k !== 'ps' && !ids.has(k)) bad('paradigms', 'unknown language', k); }

// 5. texts, scripts, stems, isoglosses, lessons
for (const t of TEXTS) { if (!ids.has(t.lang)) bad('texts', t.id, 'unknown language', t.lang); if (t.gen && !SCRIPTS.some(s => s.id === t.gen)) bad('texts', t.id, 'unknown script', t.gen); for (const w of t.words) if (w.length !== 3) bad('texts', t.id, 'word needs [form, gloss, note]', w[0]); }
for (const [k] of LETTERS) for (const s of SCRIPTS.filter(s => ['phoenician', 'aramaic', 'hebrew', 'syriac', 'arabic', 'ugaritic'].includes(s.id))) if (!s.map[k]) bad('scripts', s.id, 'has no letter for', k);
for (const l of STEM_LANGS) { if (!ids.has(l.id)) bad('stems', 'unknown language', l.id); const cons = l.cons.split(' '); for (const p of l.presets) { for (const c of p.slice(0, 3)) if (!cons.includes(c)) bad('stems', l.id, 'preset uses a consonant not in the list', c); if (l.themes && !l.themes[p[3]]) bad('stems', l.id, 'preset has no theme', p.join('-')); } for (const s of l.stems) if (s[3].length !== l.cols.length) bad('stems', l.id, s[0], 'needs', l.cols.length, 'forms'); }
for (const f of ISOGLOSSES) if (f[2].length !== ISO_LANGS.length) bad('isoglosses', f[0], 'needs', ISO_LANGS.length, 'values');
for (const p of ISO_PRESETS) for (const k of p[1] || []) if (!ISOGLOSSES.some(f => f[0] === k)) bad('isoglosses', 'preset uses unknown feature', k);
for (const [i, l] of LESSONS.entries()) { if (!routes.has(l.tryIt[0])) bad('lessons', i + 1, 'unknown page', l.tryIt[0]); for (const q of l.quiz) if (!(q[2] >= 0 && q[2] < q[1].length)) bad('lessons', i + 1, 'answer index out of range'); }

// 6. practice material: every word is spelled with letters the trainer teaches; every phrase exists in every language
{
  const { ALPHABETS } = await import('../content/practice.js'), { PHRASES, PHRASE_LANGS, NUMBERS } = await import('../content/phrases.js');
  for (const a of ALPHABETS) {
    const set = new Set(a.letters.map(l => l[0])); if (a.lang && !ids.has(a.lang)) bad('practice', a.id, 'unknown language', a.lang);
    for (const l of a.letters) if (l.length < 3 || !l[2]) bad('practice', a.id, 'letter without a sound', l[0]);
    for (const w of a.words) { if (w.length !== 3) bad('practice', a.id, 'word needs spelling, reading and meaning', w[0]);
      for (const ch of w[0]) { const cp = ch.codePointAt(0), base = a.orders ? String.fromCodePoint(cp - cp % 8) : a.finals?.[ch] || ch; if (!set.has(base) && !'أإآءةىؤئ'.includes(ch)) bad('practice', a.id, w[0], 'uses a sign that is not in the letter list:', ch); } }
  }
  for (const l of PHRASE_LANGS) { if (!ids.has(l.lang)) bad('phrases', 'unknown language', l.lang); if (NUMBERS[l.id]?.length !== 10) bad('phrases', l.id, 'needs ten numbers'); }
  for (const p of PHRASES) for (const l of PHRASE_LANGS) if (p[l.id]?.length !== 3 || !p[l.id][0] || !p[l.id][1]) bad('phrases', p.id, 'incomplete for', l.id);
}

if (problems.length) { console.error(problems.join('\n')); console.error(`\n${problems.length} problem(s)`); process.exit(1); }
console.log(`OK: ${langs.length} languages (${Object.keys(GRAMMARS).length} sketches, ${Object.keys(PROFILES).length} profiles), ${COGNATES.length} cognate sets, ${PARADIGMS.length} paradigms, ${TEXTS.length} texts, ${ARTICLES.length} essays, ${Object.keys(GLOSSARY).length} terms, ${LESSONS.length} lessons, ${Object.keys(cited).length} cited references, ${routes.size} pages.`);
