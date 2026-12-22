// The two online helpers of the translator. Neither needs a key; both are called straight from the reader's browser,
// and only after the reader presses Translate.

// MyMemory's codes for the languages it can translate as whole sentences.
export const MT = { en: 'en-GB', stan1318: 'ar-SA', hebr1245: 'he-IL', amha1245: 'am-ET', tigr1271: 'ti-ET', malt1254: 'mt-MT' };
export const canTranslate = (from, to) => Boolean(MT[from] && MT[to] && from !== to);
const bytes = s => new TextEncoder().encode(s).length;
export const MT_LIMIT = 500;

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&#10;': '\n' };
export async function machine(text, from, to, signal) {
  if (bytes(text) > MT_LIMIT) throw new Error('This is too long for the free service, which takes about 500 letters at a time (fewer in Hebrew, Arabic or Ethiopic script). Please translate it in parts.');
  let r;
  try { r = await fetch(`https://api.mymemory.translated.net/get?${new URLSearchParams({ q: text, langpair: `${MT[from]}|${MT[to]}` })}`, { signal }); }
  catch (e) { if (e.name === 'AbortError') throw e; throw new Error('The translation service could not be reached. Check your connection, or use the dictionary results below.'); }
  const j = await r.json().catch(() => null);
  if (r.status === 429 || j?.quotaFinished || /MYMEMORY WARNING/i.test(j?.responseData?.translatedText || '')) throw new Error('The free daily allowance for your connection is used up. It resets within a day; the dictionary results below still work.');
  if (!r.ok || !j || String(j.responseStatus) !== '200' || !j.responseData?.translatedText) throw new Error('The translation service did not return a translation. The dictionary results below still work.');
  // below this the service is returning some other sentence from its memory, not a translation of this one
  if (Number(j.responseData.match) < 0.8) throw new Error('The service has no translation for this text. The dictionary results below still work.');
  const best = (j.matches || []).find(m => m.translation === j.responseData.translatedText);
  return { text: j.responseData.translatedText.replace(/&(amp|lt|gt|quot|#39|#10);/g, m => ENTITIES[m]), human: Boolean(best && best['created-by'] !== 'MT!' && Number(best.match) >= 0.99) };
}

// ---- Wiktionary -----------------------------------------------------------
const API = 'https://en.wiktionary.org/w/api.php';
// Codes Wiktionary uses for each language, where they differ from ISO 639-3 or cover several entries.
const WCODE = { amha1245: ['am'], stan1318: ['ar'], hebr1245: ['he'], anci1244: ['hbo', 'he'], malt1254: ['mt'], tigr1271: ['ti'], olda1245: ['arc', 'oar'], impe1235: ['arc'], jewi1240: ['arc', 'tmr'], midd1366: ['arc'], late1255: ['arc'], sama1313: ['sam', 'smp'], sheh1240: ['shv'], phoe1239: ['phn'], puni1241: ['xpu', 'phn'] };
export const wcodes = l => WCODE[l.id] || (l.iso ? [l.iso] : []);

async function wikitext(title, signal) {
  const r = await fetch(`${API}?${new URLSearchParams({ action: 'parse', page: title, prop: 'wikitext', format: 'json', formatversion: 2, redirects: 1, origin: '*' })}`, { signal });
  if (!r.ok) throw new Error('Wiktionary could not be reached.');
  return (await r.json()).parse?.wikitext || '';
}
const split = s => { const out = ['']; let d = 0; for (let i = 0; i < s.length; i++) { const t = s.slice(i, i + 2); if (t === '{{' || t === '[[') { d++; out[out.length - 1] += t; i++; } else if (t === '}}' || t === ']]') { d--; out[out.length - 1] += t; i++; } else if (s[i] === '|' && !d) out.push(''); else out[out.length - 1] += s[i]; } return out; };
export const unlink = s => s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'''?/g, '');

/** Translations of an English word into one language, from the translation tables of its Wiktionary entry. */
export function parseTranslations(src, codes) {
  const out = []; let sense = '';
  for (const line of src.split('\n')) {
    const top = line.match(/\{\{(?:trans-top|trans-top-also|checktrans-top)\|?(.*?)\}\}/); if (top) sense = unlink(split(top[1]).filter(x => !/^id=/.test(x))[0] || '');
    for (const m of line.matchAll(/\{\{(t\+?|tt\+?|t-check|t\+check)\|((?:[^{}]|\{\{[^{}]*\}\})*)\}\}/g)) {
      const p = split(m[2]); if (!codes.includes(p[0]) || !p[1]) continue;
      const named = Object.fromEntries(p.slice(2).filter(x => x.includes('=')).map(x => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)]));
      out.push({ sense, word: unlink(named.alt || p[1]), page: unlink(p[1]), tr: unlink(named.tr || ''), check: /check/.test(m[1]) });
    }
  }
  return out;
}
export async function wiktFromEnglish(word, lang, signal) {
  const codes = wcodes(lang); if (!codes.length) return [];
  let src = await wikitext(word, signal);
  if (/\{\{(see translation subpage|trans-see)/i.test(src) || /\/translations/.test(src)) src += '\n' + await wikitext(word + '/translations', signal).catch(() => '');
  return parseTranslations(src, codes);
}
/** English meanings of a word in one language, from Wiktionary's definitions service. */
export async function wiktToEnglish(word, lang, signal) {
  const codes = wcodes(lang), bare = word.normalize('NFD').replace(/[\u0591-\u05c7\u064b-\u0652\u0670]/g, '').normalize('NFC');
  const r = await fetch(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(bare.replace(/ /g, '_'))}`, { signal });
  if (r.status === 404) return []; if (!r.ok) throw new Error('Wiktionary could not be reached.');
  const j = await r.json(), out = [];
  for (const c of codes) for (const sec of j[c] || []) for (const d of sec.definitions || []) {
    const t = new DOMParser().parseFromString(d.definition || '', 'text/html').body.textContent.trim(); if (t) out.push({ pos: sec.partOfSpeech, text: t, page: bare });
  }
  return out;
}
