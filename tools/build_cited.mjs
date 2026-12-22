// Collects every reference key cited in content/ and js/views/ into data/cited.json, so pages can show citations
// without loading the whole bibliography. Fails if a cited key is not in data/bibliography.json.
import fs from 'node:fs';
const root = new URL('..', import.meta.url);
const bib = new Map(JSON.parse(fs.readFileSync(new URL('data/bibliography.json', root))).map(b => [b[0], b.slice(1)]));
const keys = new Set();
for (const dir of ['content/', 'js/views/']) for (const f of fs.readdirSync(new URL(dir, root))) {
  const src = fs.readFileSync(new URL(dir + f, root), 'utf8');
  for (const m of src.matchAll(/\[\[r:([^\]|]+:[^\]|$]+)/g)) keys.add(m[1]);
  for (const m of src.matchAll(/(?:refs: |refList\()\[([^\]]*)\]/g)) for (const k of m[1].matchAll(/'([^']+:[^']+)'/g)) keys.add(k[1]);
}
const out = {}, missing = [];
for (const k of [...keys].sort()) bib.has(k) ? (out[k] = bib.get(k)) : missing.push(k);
if (missing.length) { console.error('Cited but not in the bibliography:', missing); process.exit(1); }
fs.writeFileSync(new URL('data/cited.json', root), JSON.stringify(out));
console.log('cited.json:', Object.keys(out).length, 'references');
