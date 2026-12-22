import { $, $$, esc, adv, crumbs, need, DB, L, BRANCH, BRANCH_ORDER, store, langName, popSpan } from '../core.js';
import { Dictionary, relatives, isNative } from '../dict.js';
import { MT, canTranslate, machine, wiktFromEnglish, wiktToEnglish, wcodes } from '../online.js';
import { SCRIPTS } from '../../content/scripts.js';

let dict;
const SCRIPT_OF = { hebr1245: 'hebrew', anci1244: 'hebrew', jewi1240: 'hebrew', impe1235: 'aramaic', clas1252: 'syriac', assy1241: 'syriac', chal1275: 'syriac', turo1239: 'syriac', ugar1238: 'ugaritic', phoe1239: 'phoenician', puni1241: 'phoenician', geez1241: 'ethiopic', amha1245: 'ethiopic', tigr1271: 'ethiopic', tigr1270: 'ethiopic', saba1279: 'sabaic', mina1279: 'sabaic', qata1238: 'sabaic', hadr1235: 'sabaic', anci1245: 'ana' };
const scriptOf = id => SCRIPTS.find(s => s.id === (SCRIPT_OF[id] || (L[id]?.branch === 'arab' && !['malt1254', 'nubi1253', 'suda1237', 'cypr1248'].includes(id) ? 'arabic' : '')));
const KEYS = ['ʾ', 'ʿ', 'ḥ', 'ḫ', 'ṭ', 'ṣ', 'š', 'ś', 'ṯ', 'ḏ', 'ḍ', 'ẓ', 'ġ', 'ā', 'ē', 'ī', 'ō', 'ū', 'ə'];
const rtl = s => /[\u0590-\u08ff]/.test(s) ? ' dir="rtl"' : '';
const nameOf = id => id === 'en' ? 'English' : langName(id);
const EXAMPLES = [['en', 'geez1241', 'water'], ['hebr1245', 'stan1318', 'בית'], ['malt1254', 'amha1245', 'ilma'], ['en', 'akka1240', 'the dog drank water'], ['en', 'tigr1271', 'Where is the market?'], ['en', 'puni1241', 'name']];
const KIND = { list: ['word list', 'Compiled by specialists.'], wiki: ['Wiktionary', 'Written by volunteers. Usually sound for common words, but not checked by an editor.'], asjp: ['simplified spelling', 'ASJP writes every language with one simple keyboard alphabet: S is sh, C is ch, 7 is a glottal stop, 3 is a neutral vowel, 8 is th, x is kh, and X stands for ḥ, ʿ or a similar throat sound. Treat it as a rough guide to the pronunciation.'], auto: ['machine-made, unchecked', 'Paired by a computer from parallel texts, with no human check. Some pairs are wrong.'] };

const word = e => {
  const main = e.script || e.form, sub = e.script && e.form ? e.form : '';
  const info = `<h4>${esc(main)}</h4><p>${esc(langName(e.lang))}${e.variety ? ` (${esc(e.variety)})` : ''}</p><p class="meta">${esc(KIND[e.kind][1])} Source: ${esc(e.source)}</p>`;
  return `<span class="tr-w">${popSpan(`<bdi${e.script ? '' : ' class="f"'}${rtl(main)}>${esc(main)}</bdi>`, info)}${sub ? ` <span class="f muted">${esc(sub)}</span>` : ''}${e.kind === 'list' ? '' : ` <span class="badge">${KIND[e.kind][0]}</span>`}</span>`;
};
const how = r => [r.how === 'loose' ? '<span class="badge">matched by consonants only: may be a different word</span>' : '', r.how === 'prefix' ? `<span class="badge">without the prefix <bdi>${esc(r.as)}</bdi></span>` : '', r.how === 'stem' && r.as ? `<span class="badge">listed as “${esc(r.as)}”</span>` : '', r.via ? `<span class="badge">matched through the English word “${esc(r.via)}”: check the sense</span>` : ''].join(' ');

/** Look a word up, falling back to the closest relatives when the language itself has no entry. */
function find(text, from, to) {
  let src = from, r = dict.lookup(text, from, to);
  if (from !== 'en' && !r.found) for (const id of relatives(from, L).filter(i => dict.has(i) && L[i].branch === L[from].branch).slice(0, 4)) { const x = dict.lookup(text, id, to); if (x.found && x.meanings[0].how === 'exact') { r = x; src = id; break; } }
  let kin = null;
  if (to !== 'en' && !r.results.length && r.found) for (const id of relatives(to, L)) { if (id === src || !dict.has(id) || L[id].branch !== L[to].branch) continue; const es = r.hits.filter(m => m.how !== 'loose').flatMap(m => dict.in(m.concept, id)); if (es.length) { kin = { id, entries: es.slice(0, 4) }; break; } }
  return { ...r, src, kin };
}

export async function translate(el) {
  el.innerHTML = '<div class="band"><p class="loading">Loading the dictionary…</p></div>';
  await need('dictionary'); dict ??= new Dictionary(DB.dictionary);
  let [from, to] = store.get('translate', ['en', 'stan1318']), text = '', ctl;
  const ok = id => id === 'en' || L[id]; if (!ok(from)) from = 'en'; if (!ok(to) || to === from) to = from === 'en' ? 'stan1318' : 'en';
  const langs = Object.values(L).sort((a, b) => a.name.localeCompare(b.name));
  const mark = id => MT[id] ? ' ●' : dict.has(id) ? '' : ' ○';
  const opts = sel => `<option value="en"${sel === 'en' ? ' selected' : ''}>English</option>` + BRANCH_ORDER.map(b => { const ls = langs.filter(l => l.branch === b); return ls.length ? `<optgroup label="${esc(BRANCH[b])}">${ls.map(l => `<option value="${l.id}"${l.id === sel ? ' selected' : ''}>${esc(l.short)}${mark(l.id)}</option>`).join('')}</optgroup>` : ''; }).join('');
  const n = DB.dictionary;
  el.innerHTML = `<div class="band">${crumbs(['Translator'])}<h1>Translator</h1>
  <p class="lede">Translate between English and any Semitic language, or from one Semitic language straight to another. Each result says where it comes from and how far to trust it.</p>
  <form id="tf"><div class="toolbar"><label>From<select id="from">${opts(from)}</select></label><button type="button" id="swap" aria-label="Swap the two languages" style="align-self:end">⇄</button><label>To<select id="to">${opts(to)}</select></label></div>
  <p class="meta">● whole sentences &nbsp; no mark: words &nbsp; ○ no open word list, so closest relatives are shown</p>
  <label for="txt" class="meta">Text to translate</label><textarea id="txt" rows="3" maxlength="600" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
  <details id="kbd"><summary>Letters to click</summary><div class="row kb" id="keys"></div></details>
  <div class="row" style="margin-top:10px"><button class="primary" type="submit">Translate</button><button type="button" id="clear">Clear</button><span class="meta" id="priv"></span></div></form>
  <div id="out" aria-live="polite"></div>
  <div class="row" style="margin-top:12px"><span class="meta">Try:</span>${EXAMPLES.map((x, i) => `<button type="button" class="small" data-ex="${i}">${esc(x[2])} (${esc(nameOf(x[0]))} to ${esc(nameOf(x[1]))})</button>`).join('')}</div>
  <h2>What to expect from each language</h2>
  <p>Good automatic translation exists for only a handful of Semitic languages. For the rest, this page looks words up. It never makes up a form: if no source has the word, it says so.</p>
  <div class="scroll"><table><thead><tr><th>You get</th><th>Languages</th><th>How far to trust it</th></tr></thead><tbody>
  <tr><td><b>Whole sentences</b></td><td>${Object.keys(MT).filter(k => k !== 'en').map(nameOf).map(esc).join(', ')}, and English</td><td>Machine translation. Useful for the gist; check anything that matters. Tigrinya, Amharic and Maltese are weaker than Arabic and Hebrew.</td></tr>
  <tr><td><b>Words</b></td><td>${langs.filter(l => dict.count(l.id) >= 300 && !MT[l.id]).map(l => `${esc(l.short)} (${dict.count(l.id).toLocaleString('en')} meanings)`).join(', ')}. Another ${langs.filter(l => dict.has(l.id) && dict.count(l.id) < 300 && !MT[l.id]).length} languages have between ${Math.min(...langs.filter(l => dict.has(l.id)).map(l => dict.count(l.id)))} and ${Math.max(...langs.filter(l => dict.count(l.id) < 300).map(l => dict.count(l.id)))} basic meanings each.</td><td>From published word lists and Wiktionary. Sentences come out word by word, with no grammar.</td></tr>
  <tr><td><b>Relatives only</b></td><td>${langs.filter(l => !dict.has(l.id)).map(l => esc(l.short)).join(', ')}</td><td>No open word list exists. You see the word in the closest related language of the same branch, named as such, or nothing if there is none (Amorite).</td></tr></tbody></table></div>
  ${adv(`<p>The dictionary holds ${n.entries.length.toLocaleString('en')} forms for ${n.concepts.length.toLocaleString('en')} meanings in ${n.languages.length} languages. Semitic-to-Semitic lookups go through a shared meaning (Concepticon concept sets where the source has them, otherwise the English gloss), so they pair words of like meaning, not cognates. For cognates use the <a href="#cognates">cognate database</a>. Transcriptions are kept as each source writes them.</p>`)}
  <h3>Sources</h3><ul>${n.sources.map(s => `<li><a href="${esc(s[3])}"${s[3].startsWith('#') ? '' : ' target="_blank" rel="noopener"'}>${esc(s[1])}</a>${s[2] ? `, ${esc(s[2])}` : ''}</li>`).join('')}<li>Online, only when you press Translate: <a href="https://mymemory.translated.net" target="_blank" rel="noopener">MyMemory</a> for sentences, and <a href="https://en.wiktionary.org" target="_blank" rel="noopener">Wiktionary</a> (CC BY-SA 4.0) for words</li></ul></div>`;
  const txt = $('#txt', el), out = $('#out', el);

  const setup = () => {
    store.set('translate', [from, to]); $('#from', el).value = from; $('#to', el).value = to;
    const sc = from === 'en' ? null : scriptOf(from), ks = sc ? [...new Set(Object.values(sc.map)), ...Object.values(sc.final || {})] : [];
    $('#kbd', el).hidden = from === 'en';
    $('#keys', el).innerHTML = from === 'en' ? '' : `${ks.map(k => `<button type="button" data-k="${k}" class="sc-${sc.cls}" style="font-style:normal">${k}</button>`).join('')}${KEYS.map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}`;
    $('#priv', el).textContent = canTranslate(from, to) ? 'Translate sends your text to MyMemory, a free public service, and single words to Wiktionary.' : 'Translate looks single words up on Wiktionary too. Everything else stays on this page.';
  };
  const tokens = t => t.match(/[\p{L}\p{M}\p{N}ʾʿʔʕ’'׳״-]+/gu) || [];

  function local() {
    const parts = [], toks = tokens(text); if (!toks.length) return '';
    const whole = find(text.trim(), from, to);
    if (toks.length === 1 || whole.found) parts.push(single(whole, text.trim()));
    if (toks.length > 1) parts.push(wordByWord(toks));
    return parts.join('');
  }
  function single(r, t) {
    const T = esc(nameOf(to)), src = r.src !== from ? `<p class="note">No ${esc(nameOf(from))} entry was found. This matches the same spelling in ${esc(nameOf(r.src))}, its close relative.</p>` : '';
    let body;
    if (!r.found) body = `<p>“<bdi>${esc(t)}</bdi>” is not in the dictionary for ${esc(nameOf(from))}.${from === 'en' ? ' Try a simpler word with the same meaning.' : ''}</p>`;
    else if (to === 'en') body = `<ul class="tr-list">${r.meanings.slice(0, 12).map(m => `<li><b>${esc(m.label)}</b> <span class="meta">from</span> ${word(m.match)} ${how(m)}</li>`).join('')}</ul>`;
    else if (r.results.length) body = `<ul class="tr-list">${r.results.slice(0, 8).map(x => `<li><div class="tr-ws">${x.entries.slice(0, 6).map(word).join('')}</div><span class="meta">meaning: ${esc(x.label)}</span> ${how(x)}</li>`).join('')}</ul>`;
    else body = `<p>No source here has a ${T} word for ${[...new Set(r.meanings.map(m => m.label))].slice(0, 3).map(m => `“${esc(m)}”`).join(' or ')}.</p>${r.kin ? `<p class="tr-kin">The closest relative with this word is <a href="#lang-${r.kin.id}">${esc(nameOf(r.kin.id))}</a>: ${r.kin.entries.map(word).join(' ')}. This is <b>not</b> a ${T} form.</p>` : ''}`;
    return `<section class="card tr-card"><h3>Dictionary</h3>${src}${body}</section>`;
  }
  function wordByWord(toks) {
    const cells = []; let hit = 0, total = 0;
    for (let i = 0; i < toks.length;) {
      if (from === 'en' && /^(the|an?)$/i.test(toks[i])) { cells.push(`<div class="tr-cell none"><small>${esc(toks[i++])}</small><span class="muted">article, not looked up</span></div>`); continue; }
      total++;
      let r, k = Math.min(3, toks.length - i);
      for (; k > 0; k--) { const t = toks.slice(i, i + k).join(' '); r = find(t, from, to); if (k === 1 || r.meanings[0]?.how === 'exact') break; }
      const t = toks.slice(i, i + Math.max(k, 1)).join(' '), x = r.results[0]; i += Math.max(k, 1);
      const main = to === 'en' ? r.meanings[0] && `<span>${esc(r.meanings[0].label)}</span>` : x && word(x.entries[0]);
      if (main) hit++;
      const loose = (to === 'en' ? r.meanings[0] : x)?.how === 'loose' || r.src !== from || x?.via;
      cells.push(`<div class="tr-cell${main ? '' : ' none'}"><small><bdi>${esc(t)}</bdi></small>${main || (r.kin ? `<span class="muted">none; ${esc(nameOf(r.kin.id))} has ${word(r.kin.entries[0])}</span>` : '<span class="muted">not found</span>')}${main && loose ? '<span class="badge">uncertain</span>' : ''}</div>`);
    }
    const dir = isNative(text) && rtl(text) ? ' dir="rtl"' : '';
    return `<section class="card tr-card"><h3>Word by word</h3><p class="note">Not a translation of the sentence. Each word is looked up alone, in its dictionary form and in the original order: no endings, no agreement, no grammar. ${hit} of ${total} found.</p><div class="tr-line"${dir}>${cells.join('')}</div></section>`;
  }
  const draw = (online = '') => { out.innerHTML = online + local(); };

  async function online() {
    ctl?.abort(); ctl = new AbortController(); const me = ctl, q = text.trim(); if (!q) { txt.focus(); return; }
    const mt = canTranslate(from, to), single1 = tokens(q).length <= 2 && q.length < 40;
    const wl = single1 && L[from === 'en' ? to : from], showW = Boolean(wl) && (from === 'en' || to === 'en' || !mt) && wcodes(L[from === 'en' ? to : from]).length > 0;
    const box = { m: mt ? '<section class="card tr-card"><h3>Machine translation</h3><p class="meta">Translating…</p></section>' : '', w: showW ? '<section class="card tr-card"><h3>Wiktionary</h3><p class="meta">Looking it up…</p></section>' : '' };
    const show = () => { if (me === ctl && !me.signal.aborted) out.innerHTML = box.m + local() + box.w; };
    show();
    const jobs = [];
    if (mt) jobs.push(machine(q, from, to, me.signal).then(r => { box.m = `<section class="card tr-card"><h3>${r.human ? 'Stored translation' : 'Machine translation'}</h3><p class="tr-main"${rtl(r.text)} lang="${MT[to].slice(0, 2)}">${esc(r.text)}</p><p class="note">${r.human ? 'Someone entered this translation of the same text earlier. It is not checked.' : 'Made by a computer through MyMemory. Good for the gist, not for anything that must be exact.'}</p><button type="button" class="small" data-copy="${esc(r.text)}">Copy</button></section>`; }, e => { if (e.name !== 'AbortError') box.m = `<section class="card tr-card"><h3>Machine translation</h3><p>${esc(e.message)}</p></section>`; }).then(show));
    if (showW) jobs.push(wikt(q, me.signal).then(h => { box.w = h; }, e => { if (e.name !== 'AbortError') box.w = '<section class="card tr-card"><h3>Wiktionary</h3><p>Wiktionary could not be reached.</p></section>'; }).then(show));
    await Promise.all(jobs);
  }
  async function wikt(q, signal) {
    const page = p => `https://en.wiktionary.org/wiki/${encodeURIComponent(p)}`, wrap = b => `<section class="card tr-card"><h3>Wiktionary</h3>${b}<p class="note">Written by volunteers, CC BY-SA 4.0. Follow the link to see the full entry and its sources.</p></section>`;
    if (from === 'en') {
      const w = q.toLowerCase().replace(/^(to|the|an?) /, ''), r = await wiktFromEnglish(w, L[to], signal);
      if (!r.length) return wrap(`<p>The entry for <a href="${page(w)}" target="_blank" rel="noopener">${esc(w)}</a> lists no ${esc(nameOf(to))} translation.</p>`);
      return wrap(`<ul class="tr-list">${r.slice(0, 14).map(x => `<li><a href="${page(x.page)}" target="_blank" rel="noopener"><bdi${rtl(x.word)}>${esc(x.word)}</bdi></a>${x.tr ? ` <span class="f muted">${esc(x.tr)}</span>` : ''} <span class="meta">${esc(x.sense)}</span>${x.check ? ' <span class="badge">marked as needing a check</span>' : ''}</li>`).join('')}</ul>`);
    }
    const r = await wiktToEnglish(q, L[from], signal);
    if (!r.length) return wrap(`<p>No ${esc(nameOf(from))} entry was found for “<bdi>${esc(q)}</bdi>”. Wiktionary files most words under their native script.</p>`);
    return wrap(`<p><a href="${page(r[0].page)}" target="_blank" rel="noopener"><bdi>${esc(r[0].page)}</bdi></a> in English:</p><ul class="tr-list">${r.slice(0, 10).map(x => `<li>${esc(x.text)} <span class="meta">${esc((x.pos || '').toLowerCase())}</span></li>`).join('')}</ul>`);
  }

  const changed = () => { ctl?.abort(); setup(); draw(); };
  $('#from', el).onchange = e => { const v = e.target.value; if (v === to) to = from; from = v; changed(); };
  $('#to', el).onchange = e => { const v = e.target.value; if (v === from) from = to; to = v; changed(); };
  $('#swap', el).onclick = () => { [from, to] = [to, from]; changed(); };
  $('#clear', el).onclick = () => { txt.value = text = ''; changed(); txt.focus(); };
  let timer; txt.oninput = () => { text = txt.value; ctl?.abort(); clearTimeout(timer); timer = setTimeout(() => draw(), 150); };
  txt.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); online(); } };
  $('#tf', el).onsubmit = e => { e.preventDefault(); clearTimeout(timer); online(); };
  $('#keys', el).onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const [a, z] = [txt.selectionStart, txt.selectionEnd]; txt.setRangeText(b.dataset.k, a, z, 'end'); txt.focus(); txt.oninput(); };
  $$('[data-ex]', el).forEach(b => (b.onclick = () => { [from, to, text] = EXAMPLES[b.dataset.ex]; txt.value = text; changed(); }));
  el.onlevel = null; setup();
}
