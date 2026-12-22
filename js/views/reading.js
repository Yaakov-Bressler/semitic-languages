import { $, $$, esc, norm, rich, block, adv, crumbs, refList, need, DB, L, state, store, handoff, langName } from '../core.js';
import { GLOSSARY } from '../../content/glossary.js';
import { ARTICLES } from '../../content/articles.js';
import { TEXTS } from '../../content/texts.js';
import { SCRIPTS } from '../../content/scripts.js';
import { GRAMMARS } from '../../content/grammars.js';
import { PROFILES } from '../../content/profiles.js';
import { COGNATES } from '../../content/sounds.js';
import { toScript } from './scripts.js';

// ------------------------------------------------------------------ glossary
export async function glossary(el, arg) {
  const terms = Object.entries(GLOSSARY).sort((a, b) => a[1][0].localeCompare(b[1][0]));
  let q = '';
  el.innerHTML = `<div class="band">${crumbs(['Glossary'])}<h1>Glossary</h1>
  <p class="lede">${terms.length} technical terms, each in plain words first. Anywhere on the site, a word with a dotted underline opens its entry here.</p>
  <div class="toolbar"><label>Find a term<input type="search" id="q" placeholder="root, emphatic, abjad …"></label><span class="meta" id="n"></span></div>
  <div class="row" id="az" style="margin-bottom:14px"></div><dl id="out" class="gloss"></dl></div>`;
  const draw = () => {
    const s = norm(q), rs = terms.filter(([id, t]) => !s || norm(t[0] + ' ' + t[1]).includes(s));
    $('#n', el).textContent = `${rs.length} of ${terms.length}`;
    const letters = [...new Set(rs.map(([, t]) => t[0][0].toUpperCase()))];
    $('#az', el).innerHTML = letters.map(c => `<a class="chip" href="#glossary" data-jump="${c}">${c}</a>`).join('');
    let last = '';
    $('#out', el).innerHTML = rs.map(([id, t]) => { const c = t[0][0].toUpperCase(), h = c !== last ? `<h2 id="az-${c}" style="margin-top:28px">${c}</h2>` : ''; last = c;
      return `${h}<div class="term${id === arg ? ' hl' : ''}" id="term-${id}"><dt>${esc(t[0])} <a class="meta" href="#term-${id}" aria-label="Link to ${esc(t[0])}">#</a></dt><dd>${rich(t[1])}${t[2] ? adv(`<p>${rich(t[2])}</p>`) : ''}</dd></div>`; }).join('') || `<p class="empty">No term matches.</p>`;
  };
  $('#q', el).oninput = e => { q = e.target.value; draw(); };
  el.addEventListener('click', e => { const j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); $('#az-' + j.dataset.jump, el)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  draw();
  if (arg) setTimeout(() => document.getElementById('term-' + arg)?.scrollIntoView({ block: 'center' }), 30);
}

// ------------------------------------------------------------------ essays
const minutes = a => Math.max(2, Math.round(a.body.join(' ').split(/\s+/).length / 200));
export async function history(el) {
  const card = a => `<a class="card" href="#article-${a.id}"><h3>${esc(a.title)}</h3><p>${esc(a.body[0].replace(/\[\[\w:[^\]|]+\|([^\]]+)\]\]/g, '$1').replace(/\[\[\w:([^\]|]+)\]\]/g, '$1').replace(/\*/g, '').slice(0, 150))}…</p><p class="meta" style="margin-top:8px">${minutes(a)} min read</p></a>`;
  el.innerHTML = `<div class="band">${crumbs(['History and method'])}<h1>History and method</h1>
  <p class="lede">Eight essays on how the Semitic languages developed and how we know. The first two assume nothing. The rest are written for students and name the scholars and arguments involved.</p>
  <h2>Start here</h2><div class="grid">${ARTICLES.filter(a => a.level === 'b').map(card).join('')}</div>
  <h2>In depth</h2><div class="grid">${ARTICLES.filter(a => a.level !== 'b').map(card).join('')}</div>
  <h2>See also</h2><div class="row"><a class="btn" href="#timeline">Timeline</a><a class="btn" href="#tree">Family tree</a><a class="btn" href="#subgroup">Subgrouping lab</a><a class="btn" href="#bibliography">Bibliography</a></div></div>`;
}
export async function article(el, id) {
  const i = Math.max(0, ARTICLES.findIndex(a => a.id === id)), a = ARTICLES[i], prev = ARTICLES[i - 1], next = ARTICLES[i + 1];
  const heads = a.body.filter(b => b.startsWith('## ')).map(b => b.slice(3));
  let n = 0; const html = block(a.body).replace(/<h3>/g, () => `<h3 id="sec-${n++}">`);
  el.innerHTML = `<div class="band">${crumbs(['History and method', 'history'], [a.title])}<p class="meta" style="margin:0">${a.level === 'b' ? 'Introductory' : 'In depth'} · ${minutes(a)} min read</p><h1>${esc(a.title)}</h1>
  ${heads.length > 2 ? `<nav class="row" aria-label="Sections" style="margin-bottom:18px">${heads.map((h, k) => `<a class="chip" href="#article-${a.id}" data-sec="${k}">${rich(h)}</a>`).join('')}</nav>` : ''}
  <div class="prose">${html}</div>
  <h2>References</h2>${refList(a.refs)}
  <div class="row" style="margin-top:22px">${prev ? `<a class="btn" href="#article-${prev.id}">← ${esc(prev.title)}</a>` : ''}<a class="btn" href="#history">All essays</a>${next ? `<a class="btn" href="#article-${next.id}">${esc(next.title)} →</a>` : ''}</div></div>`;
  el.addEventListener('click', e => { const s = e.target.closest('[data-sec]'); if (s) { e.preventDefault(); $('#sec-' + s.dataset.sec, el)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
}

// ------------------------------------------------------------------ texts
const SC = Object.fromEntries(SCRIPTS.map(s => [s.id, s]));
const SCRIPT_OF = { anci1244: 'heb', impe1235: 'heb', clas1252: 'syr', stan1318: 'arab', geez1241: 'eth', akka1240: '' };
export async function texts(el, arg) {
  let cur = TEXTS.find(t => t.id === arg) || null, sel = -1, hide = false;
  const list = () => `<div class="band">${crumbs(['Text reader'])}<h1>Text reader</h1>
    <p class="lede">Eleven short texts from four thousand years, each taken apart word by word. Click any word for its grammar and its relatives in other languages.</p>
    <div class="grid">${TEXTS.map(t => `<a class="card" href="#text-${t.id}"><span class="tag" data-b="${L[t.lang]?.branch}"><span class="dot"></span> ${esc(langName(t.lang))}</span><h3 style="margin-top:8px">${esc(t.title)}</h3><p>${esc(t.free)}</p><p class="meta" style="margin-top:6px">${esc(t.date)} · ${t.words.length} words</p></a>`).join('')}</div>
    <p class="note" style="margin-top:16px">Transliterations follow the standard editions; translations are literal on purpose. The Sabaic text is a model sentence built from the standard formulas of dedicatory inscriptions, not a quotation of one inscription.</p></div>`;
  const one = () => {
    const t = cur, gen = t.gen && SC[t.gen], orig = t.script || (gen ? toScript(t.words.map(w => w[0]).join(' '), gen, { divider: true }) : ''), cls = gen ? gen.cls : SCRIPT_OF[t.lang] || '', dir = t.rtl || gen?.dir === 'rtl' ? 'rtl' : 'ltr';
    const i = TEXTS.indexOf(t), w = t.words[sel];
    return `<div class="band">${crumbs(['Text reader', 'texts'], [langName(t.lang)])}<p class="meta" style="margin:0"><a href="#lang-${t.lang}" data-pop="l:${t.lang}">${esc(langName(t.lang))}</a> · ${esc(t.date)}</p><h1>${esc(t.title)}</h1>
    ${orig ? `<div class="orig sc-${cls}" dir="${dir}" lang="und">${esc(orig)}</div>${gen ? `<p class="note">The ${esc(gen.name)} script is generated here from the transliteration, letter for letter.</p>` : ''}` : `<p class="note">The original is in cuneiform, which mixes syllable signs and word signs; it is given here in transcription only.</p>`}
    <div class="toolbar" style="margin-top:12px"><label class="in"><input type="checkbox" id="hide"${hide ? ' checked' : ''}> Hide the English, let me try first</label></div>
    <div class="inter" id="inter">${t.words.map((x, k) => `<button type="button" data-k="${k}"${k === sel ? ' class="on"' : ''}><b>${esc(x[0])}</b><span>${hide && k !== sel ? '…' : esc(x[1])}</span></button>`).join('')}</div>
    <div id="note" class="card" style="max-width:760px;min-height:84px" aria-live="polite">${w ? `<h3><i class="f">${esc(w[0])}</i> <span style="font-weight:400">“${esc(w[1])}”</span></h3><p style="color:var(--ink);font-size:17px">${w[2] ? rich(w[2]) : 'No further note on this word.'}</p>` : '<p>Click a word above to see its note.</p>'}</div>
    <h3>Translation</h3><p style="font-size:20px">${hide ? '<button type="button" class="small" id="show">Show the translation</button>' : esc(t.free)}</p>
    <div class="row" style="margin-top:22px">${TEXTS[i - 1] ? `<a class="btn" href="#text-${TEXTS[i - 1].id}">← Previous text</a>` : ''}<a class="btn" href="#texts">All texts</a>${TEXTS[i + 1] ? `<a class="btn" href="#text-${TEXTS[i + 1].id}">Next text →</a>` : ''}<a class="btn" href="#lang-${t.lang}">About ${esc(langName(t.lang))}</a></div></div>`;
  };
  const draw = () => { el.innerHTML = cur ? one() : list(); };
  el.addEventListener('click', e => { const b = e.target.closest('#inter button'); if (b) { sel = +b.dataset.k; draw(); } if (e.target.closest('#show')) { hide = false; draw(); } });
  el.addEventListener('change', e => { if (e.target.id === 'hide') { hide = e.target.checked; draw(); } });
  draw();
}

// ------------------------------------------------------------------ about
export async function about(el) {
  const n = Object.keys(L).length, sk = Object.keys(GRAMMARS).length;
  el.innerHTML = `<div class="band">${crumbs(['About and sources'])}<h1>About this site</h1>
  <p class="lede">The Semitic Workshop is an open reference and teaching site for the Semitic language family. It is a first edition: broad, checked against the standard handbooks, and built to grow.</p>
  <div class="prose">
  <h2>What is here, and how deep it goes</h2>
  <ul><li><b>${n} languages</b>, the full list of Semitic languages in Glottolog 5.4, each with its place in the family, location, status and references.</li>
  <li><b>${sk} grammar sketches</b> written for this site, for the best-documented and historically most important languages. A sketch is an orientation of five or so sections, not a reference grammar.</li>
  <li><b>${n - sk} shorter profiles</b>. For many small languages this is all the site can responsibly say; the page then points to the published descriptions. The <a href="#coverage">coverage page</a> shows the level for every language.</li>
  <li><b>${COGNATES.length} cognate sets</b>, sound correspondences for 29 consonants, six comparative paradigms, eleven annotated texts, eight essays and a glossary.</li>
  <li><b>Four open databases</b> joined to the language pages: word lists, sound inventories, grammar features and a bibliography.</li></ul>
  <h2>How reliable is it?</h2>
  <p>Language names, classification, coordinates, endangerment status and the bibliography come straight from Glottolog and are not edited. The word lists, inventories and grammar features are reproduced from their sources without change.</p>
  <p>The sketches, sound laws, cognate sets and paradigms were written for this site from the handbooks listed under each page. They aim to state the consensus and to say so where scholars disagree. They have not been peer reviewed. Forms of ancient languages are cited in the standard scholarly transliteration; reconstructed forms carry an asterisk. If you need a form for publication, verify it in the dictionary or grammar cited.</p>
  <p>The <a href="#roots">root machine</a> generates forms mechanically and says so on the page. Scripts shown for Ugaritic, Phoenician and Sabaic texts are generated from the transliteration.</p>
  <h2>Reading the symbols</h2>
  ${block(['| Symbol | Sound |\n| ʾ | glottal stop, the catch in *uh-oh* (also written ʔ in reconstructions) |\n| ʿ | voiced pharyngeal, Arabic ʿayn (ʕ in reconstructions) |\n| ḥ, ḫ | strong throat h; ch of *loch* |\n| š, ś | sh; a hissing l-like sound (in Hebrew read as s) |\n| ṯ, ḏ | th of *think*; th of *this* |\n| ṭ, ṣ, q or ḳ, ḍ, ẓ | emphatic consonants |\n| ġ | a gargled g, French r |\n| ā ī ū, ē ō | long vowels |\n| ə | the a of *about* |\n| * | reconstructed, not attested |\n| C₁, s¹ s² s³ | first root consonant; the three Ancient South Arabian sibilants |'])}
  <h2>Data sources and licences</h2>
  <ul>
  <li><b>Glottolog 5.4</b>. Hammarström, H., Forkel, R., Haspelmath, M. &amp; Bank, S. Leipzig: Max Planck Institute for Evolutionary Anthropology. <a href="https://glottolog.org" target="_blank" rel="noopener">glottolog.org</a>. CC BY 4.0. Languages, classification, coordinates, status, level of description, bibliography.</li>
  <li><b>Kitchen et al. 2009</b>. Kitchen, A., Ehret, C., Assefa, S. &amp; Mulligan, C. J. Bayesian phylogenetic analysis of Semitic languages identifies an Early Bronze Age origin of Semitic in the Near East. <i>Proceedings of the Royal Society B</i> 276: 2703–2710. Lexibank dataset <i>kitchensemitic</i>. CC BY-NC 4.0: non-commercial use only. Basic word lists and cognate classes.</li>
  <li><b>PHOIBLE 2.0</b>. Moran, S. &amp; McCloy, D. (eds.) 2019. Jena: Max Planck Institute for the Science of Human History. <a href="https://phoible.org" target="_blank" rel="noopener">phoible.org</a>. CC BY 4.0 (CLDF dataset). Sound inventories.</li>
  <li><b>Grambank 1.0</b>. Skirgård, H. et al. 2023. Grambank reveals the importance of genealogical constraints on linguistic diversity and highlights the impact of language loss. <i>Science Advances</i> 9(16). <a href="https://grambank.clld.org" target="_blank" rel="noopener">grambank.clld.org</a>. CC BY 4.0. Grammar features.</li>
  <li><b>Natural Earth</b>, public domain, via the <i>world-atlas</i> package. Base map.</li>
  <li><b>Fonts</b>: Gentium Book Plus (SIL), IBM Plex Sans (IBM) and the Noto fonts for Ugaritic, Phoenician, Imperial Aramaic, Old South Arabian, Old North Arabian, Syriac, Ethiopic, Hebrew and Arabic (Google). All under the SIL Open Font Licence.</li></ul>
  <p>If you reuse data from this site, cite the original source, not this site. Because the word lists are licensed for non-commercial use, the site as a whole should not be used commercially without removing them.</p>
  <h2>How the site is built</h2>
  <p>Plain HTML, CSS and JavaScript with no build step and no tracking. Content lives in readable files under <code>content/</code>; the databases are JSON files under <code>data/</code>, rebuilt from the sources by the scripts in <code>tools/</code>. Your level, quiz scores and notes are stored only in your own browser.</p>
  <h2>Corrections and contributions</h2>
  <p>Corrections are welcome, above all from specialists in the smaller languages. Open an issue or a pull request in the <a href="https://github.com/Yaakov-Bressler/semitic-languages" target="_blank" rel="noopener">GitHub repository</a>. Each sketch is a short block of text in <code>content/grammars.js</code>, so a profile can be turned into a sketch without touching any code.</p>
  <h2>Main handbooks used</h2></div>${refList(['hv:Huehnergard:Semitic', 'hv:Lipinski:Semitic', 'h:Rubin:Semitic', 'h:Goldenberg:Semitic', 'hv:Kogan:Semitic', 'hvw:Kogan:Semitic:2015', 'hvw:MilitarevKogan:Semitic', 'dv:Leslau:Comparative', 'hv:Bergstrasser:Semitic'])}</div>`;
}
