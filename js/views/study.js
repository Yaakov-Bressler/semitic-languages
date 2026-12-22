// Study hub: everything the site offers for learning one language, as a plan with saved ticks.
import { $, $$, esc, rich, adv, crumbs, options, need, DB, L, store, handoff, langName, refHtml, refList, branchTag } from '../core.js';
import { GRAMMARS } from '../../content/grammars.js';
import { TEXTS } from '../../content/texts.js';
import { STEM_LANGS } from '../../content/stems.js';
import { COG_LANGS } from '../../content/sounds.js';
import { PARA_NAMES } from '../../content/paradigms.js';
import { PHRASE_LANGS } from '../../content/phrases.js';

// which trainer alphabet a language is read in: [alphabet id, remark]
const SCRIPT = {
  hebr1245: ['hebrew'], anci1244: ['hebrew'], jewi1240: ['hebrew', 'Jewish Babylonian Aramaic is written in the Hebrew letters.'], impe1235: ['hebrew', 'The square Hebrew letters are the Imperial Aramaic letters, taken over by Jewish scribes, so learning them lets you read printed Aramaic too.'],
  stan1318: ['arabic'], egyp1253: ['arabic'], moro1292: ['arabic'], mehr1241: ['arabic', 'Mehri has no long written tradition; when it is written, the Arabic script is used.'], sheh1240: ['arabic', 'When Shehri is written, the Arabic script is used.'], soqo1240: ['arabic', 'When Soqotri is written, the Arabic script is used.'],
  clas1252: ['syriac'], turo1239: ['syriac', 'Turoyo is written in the Syriac script, and also in a Latin alphabet.'], assy1241: ['syriac', 'Assyrian Neo-Aramaic uses the eastern style of the Syriac script; the letters are the same.'],
  geez1241: ['ethiopic', 'The trainer teaches the Amharic reading of the signs. Geʿez uses the same signs without the last six consonants.'], amha1245: ['ethiopic'], tigr1271: ['ethiopic', 'Tigrinya uses the same signs as Amharic, with a few extra ones for its throat sounds.'], tigr1270: ['ethiopic', 'Tigre is written with the same signs.'],
  phoe1239: ['phoenician'], olda1245: ['phoenician', 'Old Aramaic inscriptions use the Phoenician letters.'], ugar1238: ['ugaritic'], saba1279: ['sabaic'],
};
const NO_SCRIPT = { akka1240: 'Akkadian was written in cuneiform, with several hundred signs. This site does not teach cuneiform; learners begin with transliteration, as the sketch and texts here do.', ebla1238: 'Eblaite was written in cuneiform. Learners read it in transliteration.', malt1254: 'Maltese is written in the Latin alphabet with four extra letters (ċ, ġ, ħ, ż) and the digraph għ, so there is no new script to learn.' };
// the word trainer has seven languages; for others, the closest one it has
const VOCAB_VIA = { hebr1245: 'anci1244', egyp1253: 'stan1318', moro1292: 'stan1318', malt1254: 'stan1318', jewi1240: 'clas1252', impe1235: 'clas1252', olda1245: 'clas1252', turo1239: 'clas1252', assy1241: 'clas1252', amha1245: 'geez1241', tigr1271: 'geez1241', tigr1270: 'geez1241', phoe1239: 'anci1244', ebla1238: 'akka1240', saba1279: 'geez1241', sheh1240: 'mehr1241', soqo1240: 'mehr1241' };
const START = [['stan1318', 'The most widely spoken, with by far the most learning material.'], ['hebr1245', 'A living language with a three-thousand-year literature.'], ['amha1245', 'The largest Ethiopian language, with a script of its own.'], ['clas1252', 'The classical language of Aramaic Christianity.'], ['akka1240', 'The oldest written Semitic language.'], ['malt1254', 'An Arabic that became a European language.']];
const SC_NAME = { hebrew: 'Hebrew', arabic: 'Arabic', syriac: 'Syriac', ethiopic: 'Ethiopic', phoenician: 'Phoenician', ugaritic: 'Ugaritic', sabaic: 'Ancient South Arabian' };

export async function study(el, arg) {
  await need('bibliography');
  const ids = Object.keys(GRAMMARS);
  let id = ids.includes(L[arg]?.id) ? L[arg].id : store.get('study-lang', '');
  if (!ids.includes(id)) id = '';
  const steps = () => {
    const l = L[id], n = l.short, out = [], cogIds = COG_LANGS.map(x => x[2]), via = cogIds.includes(id) ? id : VOCAB_VIA[id];
    out.push(['sketch', 'Get the overview', `Read the grammar sketch of ${n}: where it is spoken, its sounds, how its words and sentences are built.`, `#lang-${id}`, 'Read the sketch']);
    if (SCRIPT[id]) { const [sc, why] = SCRIPT[id]; out.push(['script', `Learn the ${SC_NAME[sc]} script`, `Meet the letters, quiz yourself, then read and spell real words. ${why || ''}`, '#letters', 'Open the script trainer', `script:${sc}`]); }
    else if (NO_SCRIPT[id]) out.push(['script', 'The writing system', NO_SCRIPT[id], id === 'malt1254' ? '' : '#scripts', id === 'malt1254' ? '' : 'See the script workshop']);
    if (PHRASE_LANGS.some(p => p.lang === id)) out.push(['phrases', 'Say your first phrases', `Greetings, courtesies and the numbers one to ten in ${n}, beside the same phrases in its relatives.`, '#phrases', 'Open the phrasebook']);
    if (via) out.push(['vocab', 'Learn the core words', via === id ? `About a hundred of the oldest and commonest words of ${n}, with a trainer that brings back the ones you miss.` : `The word trainer does not have ${n} itself. It has ${langName(via)}, its nearest relative in the trainer; many of the words are recognisably the same.`, '#vocab', 'Open the word trainer', `vocabLang:${via}`]);
    if (PARA_NAMES[id]) out.push(['drill', 'Drill the grammar tables', `Pronouns, verb endings, possessives and numbers of ${n}, until they come without thinking.`, '#drill', 'Open the grammar drill', `drillLang:${id}`]);
    if (STEM_LANGS.some(s => s.id === id)) out.push(['roots', 'See how verbs are built', `Pour any three-consonant root into the verb patterns of ${n} and watch the stems appear.`, '#roots', 'Open the root machine']);
    for (const t of TEXTS.filter(t => t.lang === id)) out.push(['text-' + t.id, `Read a real text: ${t.title}`, 'A short passage taken apart word by word, with the grammar of each word and its relatives.', `#text-${t.id}`, 'Read the text']);
    out.push(['translate', 'Look up any word', `Use the translator between English and ${n}, in either direction, whenever you meet a word you do not know.`, '#translate', 'Open the translator', `translate:${id}`]);
    out.push(['compare', 'Set it beside a relative', `Compare ${n} with another language: shared words, sounds and grammar. This is how the family resemblance becomes visible.`, '#compare', 'Compare', `compare:${id}`]);
    return out;
  };
  const books = () => {
    const rs = DB.bibliography.filter(b => b[7].includes(id)), by = t => rs.filter(b => b[6].includes(t) && !/sign(e|es)?\b|gebärden/i.test(b[3])).sort((a, b) => (+b[2] || 0) - (+a[2] || 0));
    const gr = [...by('grammar'), ...by('grammar_sketch')].slice(0, 5), di = by('dictionary').slice(0, 4);
    return `<h2>Go further: books to learn from</h2><p>This site gives you a start. To learn ${esc(L[id].short)} properly you need a full grammar and a dictionary, and for a living language a teacher or a course is the faster road.</p>
      <h3>Start with these</h3><p class="meta">The works the grammar sketch on this site relies on and recommends.</p>${refList(GRAMMARS[id].refs)}
      ${gr.length ? `<h3>More grammars</h3><p class="meta">The most recent ones listed for this language in the bibliography. The site has not reviewed them.</p>${gr.map(b => refHtml(b)).join('')}` : ''}${di.length ? `<h3>Dictionaries in the bibliography</h3>${di.map(b => refHtml(b)).join('')}` : ''}
      <p style="margin-top:12px"><a class="btn" href="#bibliography" data-ho="bibLang:${id}">All ${rs.length} references for ${esc(L[id].short)}</a></p>`;
  };
  const draw = () => {
    const done = id ? store.get('study-' + id, {}) : {}, st = id ? steps() : [], n = st.filter(s => done[s[0]]).length;
    el.innerHTML = `<div class="band">${crumbs(['Study a language'])}<h1>${id ? 'Study ' + esc(L[id].short) : 'Study a language'}</h1>
    <p class="lede">Pick a language and the site lays out a path through everything it has for it: the script, first phrases, core words, grammar tables, real texts, and the books to continue with. Tick each step as you finish it.</p>
    <div class="toolbar"><label>Language<select id="lang">${options([['', 'Choose a language…'], ...ids.map(k => [k, L[k].short]).sort((a, b) => a[1].localeCompare(b[1]))], id)}</select></label>${id ? `<span>${branchTag(L[id])}</span><span class="meta" aria-live="polite">${n} of ${st.length} steps done</span>` : ''}</div>
    ${id ? `<ol class="plan">${st.map(([k, t, d, href, label, ho], i) => `<li class="${done[k] ? 'done' : ''}"><input type="checkbox" data-step="${k}" aria-label="Done: ${esc(t)}"${done[k] ? ' checked' : ''}><div><h3>${i + 1}. ${esc(t)}</h3><p>${esc(d)}</p></div>${href ? `<a class="btn" href="${href}"${ho ? ` data-ho="${ho}"` : ''}>${esc(label)}</a>` : '<span></span>'}</li>`).join('')}</ol>
      ${adv(`<p>${rich(`For the comparative background to ${L[id].short}, read [[w:history|History and method]], look up its consonants in the [[w:sounds|sound explorer]], and see where it sits in the [[w:tree|family tree]]. The [[w:typology|grammar features]] and [[w:inventories|sound inventories]] databases have structured data for many of the languages.`)}</p>`)}
      ${books()}`
      : `<h2>Where to begin</h2><div class="grid">${START.map(([k, why]) => `<a class="card" href="#study-${k}">${branchTag(L[k])}<h3 style="margin:.3em 0">${esc(L[k].short)}</h3><p>${esc(why)}</p></a>`).join('')}</div>
      <p class="note" style="margin-top:14px">The study path is available for the ${ids.length} languages that have a grammar sketch. Every other language has a profile with references on its page in the <a href="#languages">atlas</a>.</p>`}
    <h2>The practice tools</h2><div class="grid">${[['letters', 'Script trainer', 'Letters, reading, spelling and a tracing pad for seven scripts.'], ['vocab', 'Vocabulary trainer', 'Core words in seven languages, with boxes that track what you know.'], ['drill', 'Grammar drill', 'Pronouns, verbs and numbers in eighteen languages.'], ['phrases', 'Phrasebook', 'Everyday phrases in five living languages, side by side.'], ['translate', 'Translator', 'English and every Semitic language, both ways.'], ['learn', 'Learning path', 'Eight lessons on the family as a whole.']].map(([r, t, d]) => `<a class="card" href="#${r}"><h3 style="margin:0 0 .3em">${t}</h3><p>${d}</p></a>`).join('')}</div></div>`;
    $('#lang', el).onchange = e => { location.hash = e.target.value ? 'study-' + e.target.value : 'study'; if (!e.target.value) { store.set('study-lang', ''); id = ''; draw(); } };
  };
  if (id) store.set('study-lang', id);
  el.onclick = e => { const a = e.target.closest('[data-ho]'); if (a) { const [k, v] = a.dataset.ho.split(':'); if (k === 'translate') store.set('translate', ['en', v]); else handoff[k] = v; } };
  el.onchange = e => { const k = e.target.dataset?.step; if (!k) return; const d = store.get('study-' + id, {}); d[k] = e.target.checked; store.set('study-' + id, d); draw(); };
  el.onlevel = null; draw();
}
