// The translator's dictionary: matching words across scripts and spellings, and looking them up. No DOM here.
import { SCRIPTS } from '../content/scripts.js';

const COMB = /[\u0300-\u036f\u0591-\u05c7\u064b-\u065f\u0670\u0711\u0730-\u074a\u0640]/g; // accents, Hebrew points, Arabic and Syriac vowel signs, tatweel
const PAIRS = [
  ['t͡s', 'ts'], ['ʦ', 'ts'], ['d͡ʒ', 'J'], ['dʒ', 'J'], ['ʤ', 'J'], ['ǧ', 'J'], ['t͡ʃ', 'ch'], ['tʃ', 'ch'], ['ʧ', 'ch'], ['č', 'ch'], ['ċ', 'ch'], ['ġ', 'g'],
  ['š', 'sh'], ['ʃ', 'sh'], ['ʒ', 'zh'], ['θ', 'th'], ['ð', 'dh'], ['ħ', 'h'], ['χ', 'kh'], ['ḫ', 'kh'], ['x', 'kh'], ['ɣ', 'g'], ['ʁ', 'r'], ['ɡ', 'g'], ['ɸ', 'f'], ['ḇ', 'v'], ['ḳ', 'q'],
  ['ˤ', ''], ['ʼ', ''], ['ʔ', ''], ['ʕ', ''], ['ʾ', ''], ['ʿ', ''], ['ː', ''], [':', ''], ['ˈ', ''], ['ˌ', ''], ['ʷ', 'w'],
  ['ə', 'e'], ['ɨ', 'i'], ['ɛ', 'e'], ['ɔ', 'o'], ['ɐ', 'a'], ['ɑ', 'a'], ['æ', 'a'], ['ɪ', 'i'], ['ʊ', 'u'], ['ɒ', 'a'], ['j', 'y'], ['J', 'j'],
];
/** A spelling-insensitive key: "šālōm", "shalom" and "ʃalom" agree, as do pointed and unpointed Hebrew. */
export function fold(s) {
  s = String(s).normalize('NFC').toLowerCase();
  for (const [a, b] of PAIRS) if (s.includes(a)) s = s.split(a).join(b);
  s = s.normalize('NFD').replace(COMB, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي');
  return s.replace(/[\s'’‘`´.,;:!?؟،؛״׳"“”()[\]*~־-]+/g, ' ').trim();
}

// Native script -> consonants, by reversing the script workshop's letter tables
const LETTER = {};
for (const sc of SCRIPTS) if (!sc.abugida) for (const [k, ch] of Object.entries(sc.map)) LETTER[ch] ??= k;
Object.assign(LETTER, { 'ك': 'k', 'ך': 'k', 'ם': 'm', 'ן': 'n', 'ף': 'p', 'ץ': 'ṣ', 'ة': 't', 'ء': 'ʾ', 'ؤ': 'ʾ', 'ئ': 'ʾ' });
function letters(s) {
  let out = '';
  for (const ch of s) {
    const c = ch.codePointAt(0);
    if (c >= 0x1200 && c < 0x1358) out += ethiopic(c); else out += LETTER[ch] ?? ch;
  }
  return out;
}
function ethiopic(c) {
  const row = c - (c % 8), k = ETH_ROW[row];
  return k ? k + ('äuiaeəo'[c % 8] ?? 'a') : '';
}
const ETH_ROW = { 0x1200: 'h', 0x1208: 'l', 0x1210: 'ḥ', 0x1218: 'm', 0x1220: 'ś', 0x1228: 'r', 0x1230: 's', 0x1238: 'š', 0x1240: 'q', 0x1250: 'q', 0x1260: 'b', 0x1268: 'v', 0x1270: 't', 0x1278: 'č', 0x1280: 'ḫ', 0x1290: 'n', 0x1298: 'ñ', 0x12A0: 'ʾ', 0x12A8: 'k', 0x12B8: 'k', 0x12C8: 'w', 0x12D0: 'ʿ', 0x12D8: 'z', 0x12E0: 'ž', 0x12E8: 'y', 0x12F0: 'd', 0x1300: 'ǧ', 0x1308: 'g', 0x1320: 'ṭ', 0x1328: 'č', 0x1330: 'p', 0x1338: 'ṣ', 0x1340: 'ḍ', 0x1348: 'f', 0x1350: 'p' };
export const isNative = s => /[\u0590-\u08ff\u1200-\u137f]|[\ud800-\udbff]/.test(s);

/** Consonants only, in broad classes. Used for the looser match between scripts and transcriptions. */
export function skeleton(s) {
  s = letters(String(s).normalize('NFC').toLowerCase().normalize('NFD').replace(/[\u0591-\u05c7\u064b-\u065f\u0670\u0730-\u074a]/g, '').normalize('NFC'));
  const cls = { ḥ: 'H', ḫ: 'H', ħ: 'H', χ: 'H', x: 'H', š: 'S', ʃ: 'S', ś: 'S', ṭ: 'T', ṣ: 'C', ḍ: 'D', ẓ: 'Z', ṯ: 't', θ: 't', ḏ: 'd', ð: 'd', ḵ: 'k', ḇ: 'b', v: 'b', ḡ: 'g', ġ: 'g', ɡ: 'g', ǧ: 'g', q: 'K', ḳ: 'K', j: 'y', f: 'p', ɸ: 'p', ʿ: '3', ʕ: '3' };
  s = s.replace(/d͡ʒ|dʒ|ʤ/g, 'g').replace(/t͡ʃ|tʃ|ʧ|č/g, 'c').replace(/tˤ|tʼ/g, 'ṭ').replace(/sˤ|sʼ|t͡s|ʦ|cˤ|cʼ/g, 'ṣ').replace(/dˤ/g, 'ḍ').replace(/ðˤ|zˤ/g, 'ẓ').replace(/kʼ|kˤ/g, 'q');
  let out = '';
  for (const ch of s) { const k = cls[ch] ?? (/[bcdghklmnprstwyz]/.test(ch) ? ch : ''); if (k && k !== out.at(-1)) out += k; }
  return out;
}

const IRREG = { men: 'man', women: 'woman', children: 'child', feet: 'foot', teeth: 'tooth', mice: 'mouse', geese: 'goose', people: 'person', went: 'go', gone: 'go', came: 'come', gave: 'give', given: 'give', saw: 'see', seen: 'see', ate: 'eat', eaten: 'eat', drank: 'drink', drunk: 'drink', said: 'say', knew: 'know', known: 'know', sat: 'sit', stood: 'stand', slept: 'sleep', died: 'die', heard: 'hear', took: 'take', taken: 'take', wrote: 'write', written: 'write', made: 'make', did: 'do', done: 'do', bought: 'buy', brought: 'bring', killed: 'kill', me: 'I', my: 'I', him: 'he', her: 'she', us: 'we', them: 'they', is: 'be', are: 'be', am: 'be', was: 'be', were: 'be', has: 'have', had: 'have', you: 'thou', lives: 'life', wives: 'wife', leaves: 'leaf', knives: 'knife', better: 'good', best: 'good' };
/** Dictionary forms an English word may be listed under, the word itself first. */
export function stems(w) {
  w = w.toLowerCase().replace(/^(to|the|a|an) (?=\S)/, '').replace(/[’']s$/, '');
  const out = [w]; if (IRREG[w]) out.push(IRREG[w].toLowerCase());
  const add = x => x.length > 1 && !out.includes(x) && out.push(x);
  if (/ies$/.test(w)) add(w.slice(0, -3) + 'y'); if (/(s|x|z|ch|sh)es$/.test(w)) add(w.slice(0, -2)); if (/[^s]s$/.test(w)) add(w.slice(0, -1));
  for (const e of ['ing', 'ed']) if (w.endsWith(e) && w.length > e.length + 2) { const b = w.slice(0, -e.length); add(b); add(b + 'e'); if (b.at(-1) === b.at(-2)) add(b.slice(0, -1)); if (b.endsWith('i')) add(b.slice(0, -1) + 'y'); }
  return out;
}

// small words glossed only when looked up on their own
const PREFIX = { hebr1245: ['ו', 'ה', 'ב', 'ל', 'כ', 'מ', 'ש'], anci1244: ['ו', 'ה', 'ב', 'ל', 'כ', 'מ', 'ש'], stan1318: ['وال', 'بال', 'ال', 'و', 'ب', 'ل', 'ف'] };

export class Dictionary {
  constructor(data) {
    this.d = data; this.lang = new Map(data.languages.map((l, i) => [l, i]));
    this.byLang = data.languages.map(() => []); this.byConcept = new Map(); this.byTerm = new Map(); this.idx = [];
    // best source first: curated lists, then Wiktionary, then simplified ASJP spellings, then machine-made pairs
    const rank = data.sources.map(s => ({ list: 0, wiki: 1, asjp: 2, auto: 3 }[s[4]]));
    for (const e of [...data.entries].sort((a, b) => rank[a[4]] - rank[b[4]])) {
      this.byLang[e[0]].push(e); let m = this.byConcept.get(e[1]); if (!m) this.byConcept.set(e[1], m = new Map());
      if (!m.has(e[0])) m.set(e[0], []); m.get(e[0]).push(e);
    }
    data.concepts.forEach((c, i) => c[1].forEach(t => { if (!this.byTerm.has(t)) this.byTerm.set(t, []); this.byTerm.get(t).push(i); }));
  }
  has(lang) { return this.lang.has(lang); }
  count(lang) { return this.has(lang) ? new Set(this.byLang[this.lang.get(lang)].map(e => e[1])).size : 0; }
  entry(e) { const s = this.d.sources[e[4]]; return { lang: this.d.languages[e[0]], concept: e[1], form: e[2], script: e[3], source: s[1], url: s[3], kind: s[4], key: s[0], variety: this.d.varieties[e[5]] }; }
  label(c) { return this.d.concepts[c][0]; }
  in(concept, lang) { const m = this.byConcept.get(concept), i = this.lang.get(lang); return (m?.get(i) || []).map(e => this.entry(e)); }
  english(text) {
    const q = text.trim().toLowerCase().replace(/[?!.,;:“”"]/g, '').replace(/\s+/g, ' ');
    const seen = new Set(), out = [];
    for (const s of stems(q)) for (const c of this.byTerm.get(s) || []) if (!seen.has(c)) { seen.add(c); out.push({ concept: c, how: s === q ? 'exact' : 'stem', as: s }); }
    return out;
  }
  index(lang) {
    const i = this.lang.get(lang); if (i == null) return null;
    if (!this.idx[i]) {
      const full = new Map(), skel = new Map(), put = (m, k, e) => { if (k) { if (!m.has(k)) m.set(k, []); m.get(k).push(e); } };
      for (const e of this.byLang[i]) { put(full, fold(e[2]), e); if (e[3]) put(full, fold(e[3]), e); const a = skeleton(e[2] || e[3]); if (a.length > 1) put(skel, a, e); }
      this.idx[i] = { full, skel };
    }
    return this.idx[i];
  }
  /** Meanings of a word in a Semitic language. `how` says how sure the match is: exact, prefix or loose. */
  word(text, lang) {
    const ix = this.index(lang); if (!ix) return [];
    const f = fold(text), out = (es, how, as) => { const seen = new Map(); for (const e of es) if (!seen.has(e[1])) seen.set(e[1], { concept: e[1], how, as, match: this.entry(e) }); return [...seen.values()]; };
    if (!f) return [];
    if (ix.full.has(f)) { // a word found in its own script also counts where a source gives only the transcription
      const all = ix.full.get(f), raw = text.trim().toLowerCase(), own = all.filter(e => e[2].toLowerCase() === raw || e[3].toLowerCase() === raw);
      const es = own.length ? own : all; // Maltese hu “he” before ħu “his brother”
      return out([...es, ...es.flatMap(e => e[3] && fold(e[3]) === f ? ix.full.get(fold(e[2])) || [] : [])], 'exact');
    }
    for (const p of PREFIX[lang] || []) if (f.startsWith(p) && f.length > p.length + 1 && ix.full.has(f.slice(p.length))) return out(ix.full.get(f.slice(p.length)), 'prefix', p);
    const s = skeleton(text);
    return s.length > (isNative(text) ? 1 : 2) && ix.skel.has(s) ? out(ix.skel.get(s), 'loose').slice(0, 6) : [];
  }
  /** Words for a concept in `to`: the same meaning first, then other senses listed under the same English word. */
  targets(concept, to) {
    const own = this.in(concept, to); if (own.length) return { via: null, entries: own };
    const pos = this.d.concepts[concept][2];
    for (const t of this.d.concepts[concept][1]) for (const c of this.byTerm.get(t) || []) {
      const p = this.d.concepts[c][2]; if (c === concept || (pos && p && (pos === 'v') !== (p === 'v'))) continue;
      const es = this.in(c, to); if (es.length) return { via: t, entries: es };
    }
    return { via: null, entries: [] };
  }
  /** Dictionary results for one word or listed phrase, best first. */
  lookup(text, from, to) {
    const hits = from === 'en' ? this.english(text) : this.word(text, from), groups = new Map();
    for (const h of hits) {
      const t = to === 'en' ? { via: null, entries: [] } : this.targets(h.concept, to), label = this.label(h.concept);
      if (to !== 'en' && !t.entries.length) continue;
      const g = groups.get(label); // sources that gloss a word alike are shown as one meaning
      if (!g) groups.set(label, { ...h, label, via: t.via, entries: [...t.entries] }); else { g.entries.push(...t.entries); if (!t.via) g.via = null; }
    }
    const out = [...groups.values()], score = r => ({ exact: 0, prefix: 1, stem: 1, loose: 4 }[r.how]) + (r.via ? 2 : 0) + (r.entries[0]?.kind === 'auto' ? 1 : 0);
    out.sort((a, b) => score(a) - score(b));
    for (const g of out) { const seen = new Set(); g.entries = agree(g.entries).filter(e => { const k = fold(e.script || e.form); // pointed and unpointed spellings count once
      if (seen.has(k)) return false; seen.add(k); return true; }); }
    const labels = new Set(), meanings = hits.map(h => ({ ...h, label: this.label(h.concept) })).filter(m => !labels.has(m.label) && labels.add(m.label));
    return { found: hits.length > 0, hits, meanings, results: out.filter(g => to === 'en' || g.entries.length) };
  }
}
/** Put words that several sources agree on first, and drop bare transcriptions of a word already shown in its script. */
function agree(es) {
  const by = new Map(); for (const e of es) { const k = skeleton(e.form || e.script); e.k = k; if (!by.has(k)) by.set(k, []); by.get(k).push(e); }
  const votes = e => new Set(by.get(e.k).map(x => x.key)).size;
  return es.filter(e => e.script || e.k.length < 2 || !by.get(e.k).some(x => x.script)).map((e, i) => [votes(e), i, e]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[2]);
}

/** Languages ordered by how much of the family tree they share with `lang`; at least one branch must be shared. */
export function relatives(lang, L) {
  const p = L[lang].path;
  return Object.values(L).filter(l => l.id !== lang).map(l => { let k = 0; while (p[k] && l.path[k] && p[k][0] === l.path[k][0]) k++; return [k, l.id]; }).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
