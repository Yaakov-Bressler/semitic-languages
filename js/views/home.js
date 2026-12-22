import { $, esc, need, DB, L, rich, pick, state } from '../core.js';
import { mapSvg, xy } from '../map.js';
import { COGNATES, COG_LANGS } from '../../content/sounds.js';
import { GRAMMARS } from '../../content/grammars.js';
import { GLOSSARY } from '../../content/glossary.js';

// where each hero label sits: [lon, lat, dx, dy, anchor]
const SPOT = { akk: [44.4, 32.5, 16, 4, 'start'], ug: [35.8, 35.6, -14, -30, 'end'], syr: [38.8, 37.1, 14, -22, 'start'], heb: [35.2, 31.8, -16, 10, 'end'], ar: [41.5, 25, 18, 8, 'start'], gz: [38.7, 14.1, -16, 6, 'end'], mh: [52, 17, 6, 30, 'start'] };
const WORDS = ['dog', 'father', 'eye', 'name', 'house', 'water', 'three', 'heart', 'hear', 'peace'];

export async function home(el) {
  await need('map');
  let word = WORDS[0];
  const full = COGNATES.filter(c => Object.keys(c.r).length === 7);
  const hero = () => {
    const c = COGNATES.find(x => x.id === word);
    return mapSvg(COG_LANGS.map(([k, name]) => {
      const [lon, lat, dx, dy, a] = SPOT[k], [x, y] = xy(lon, lat);
      return c.r[k] ? `<line x1="${x}" y1="${y}" x2="${x + dx * .8}" y2="${y + dy * .8}"/><circle cx="${x}" cy="${y}" r="4.5"/><text class="w" x="${x + dx}" y="${y + dy}" text-anchor="${a}">${esc(c.r[k].replace(/ “.*/, ''))}</text><text class="l" x="${x + dx}" y="${y + dy + 14}" text-anchor="${a}">${esc(name)}</text>` : '';
    }).join('') + `<text class="l" x="610" y="388" style="font-size:13px">Proto-Semitic</text><text class="w" x="700" y="389" style="font-size:22px">*${esc(c.ps)}</text>`, [21, 43, 63, 6], `The word for ${c.gloss} in seven Semitic languages`);
  };
  const w = pick(full), nSk = Object.keys(GRAMMARS).length;
  el.innerHTML = `
<section class="band brand"><div class="hero">
  <div><h1>One family, ${DB.languages.length} languages, 4,500 years in writing</h1>
    <p class="lede">Arabic, Hebrew, Amharic, Aramaic, Akkadian and their relatives, in one place. Read their grammars, see how they are related, and test the evidence yourself.</p>
    <div class="row"><a class="btn solid" href="#learn">Start the learning path</a><a class="btn" href="#translate" style="background:transparent;color:#fff;border-color:#ffffff88">Translate</a><a class="btn" href="#languages" style="background:transparent;color:#fff;border-color:#ffffff88">Open the atlas</a></div>
    <div class="stats"><div><b>${DB.languages.length}</b><span>languages</span></div><div><b>${nSk}</b><span>grammar sketches</span></div><div><b>${COGNATES.length}</b><span>word families</span></div><div><b>1,615</b><span>references</span></div></div></div>
  <figure style="margin:0"><div id="hero-map">${hero()}</div>
    <figcaption class="row" style="margin-top:10px;font-size:14px" id="hero-words"><span>One word across the family:</span>${WORDS.map(k => `<button class="small" type="button" data-w="${k}" aria-pressed="${k === word}">${esc(COGNATES.find(c => c.id === k).gloss.split(',')[0])}</button>`).join('')}</figcaption></figure>
</div></section>

<section class="band"><div class="two">
  <div><h2 style="margin-top:0">New to this? Start here</h2>
    <p>You do not need to know any of these languages. The <a href="#learn">learning path</a> takes eight short steps, each with something to try. Hover or tap any dotted word, like ${rich('[[t:root]]')} or ${rich('[[t:cognate]]')}, for a plain explanation.</p>
    <ol class="steps"><li><div><a href="#lesson-1">Meet the family</a><p>Who speaks a Semitic language, and how we know they are related.</p></div></li>
    <li><div><a href="#roots">Play with the root machine</a><p>See how three consonants become twenty words.</p></div></li>
    <li><div><a href="#scripts">Write your name in Phoenician</a><p>And in Ugaritic, Sabaic, Syriac or Ethiopic.</p></div></li></ol></div>
  <div><h2 style="margin-top:0">For students and researchers</h2>
    <p>Switch to <b>Advanced</b> at the top of the page. Every page then adds the technical account, with references you can follow up.</p>
    <ol class="steps"><li><div><a href="#subgroup">Subgrouping lab</a><p>Weigh shared innovations and watch the tree change.</p></div></li>
    <li><div><a href="#sounds">Sound explorer</a><p>All 29 consonants with their reflexes in eleven languages.</p></div></li>
    <li><div><a href="#bibliography">Bibliography</a><p>1,615 grammars, dictionaries and studies, filtered by language.</p></div></li></ol></div>
</div></section>

<section class="band soft"><h2 style="margin-top:0">Learn a language or a script</h2>
  <p>Practice tools for learners, with your progress kept in this browser.</p>
  <div class="grid">${[['study', 'Study a language', 'Pick a language and follow a path: script, phrases, words, grammar, texts, books.'], ['letters', 'Script trainer', 'Learn Hebrew, Arabic, Syriac or Ethiopic letters. Quiz, read, spell, and trace with your finger.'], ['vocab', 'Vocabulary trainer', 'A hundred core words per language, repeated until they stick.'], ['drill', 'Grammar drill', 'Pronouns, verb endings and numbers in eighteen languages.'], ['phrases', 'Phrasebook', 'Hello, thank you and one to ten in Arabic, Hebrew, Amharic, Tigrinya and Maltese.']].map(([r, t, d]) => `<a class="card" href="#${r}"><h3 style="margin:0 0 .3em">${t}</h3><p>${d}</p></a>`).join('')}</div>
</section>

<section class="band"><div class="two">
  <div><h2 style="margin-top:0">A sound law in three rows</h2>
    <p>Where Hebrew has <i class="f">š</i>, Aramaic has <i class="f">t</i> and Arabic has <i class="f">ṯ</i> (the <i>th</i> of “think”). It happens in word after word, so it cannot be chance: all three come from one older sound.</p>
    <div class="scroll"><table><thead><tr><th></th><th>Hebrew</th><th>Syriac (Aramaic)</th><th>Arabic</th></tr></thead><tbody>
    ${['three', 'bull', 'eight'].map(k => { const c = COGNATES.find(x => x.id === k); return `<tr><td>${rich(`[[c:${k}|${c.gloss.split(',')[0]}]]`)}</td><td class="f">${c.r.heb.replace(/^(š)/, '<mark>$1</mark>')}</td><td class="f">${c.r.syr.replace(/^(t)/, '<mark>$1</mark>')}</td><td class="f">${c.r.ar.replace(/^(ṯ)/, '<mark>$1</mark>')}</td></tr>`; }).join('')}</tbody></table></div>
    <p style="margin-top:12px"><a class="btn primary" href="#reconstruct">Try it in the reconstruction lab</a></p></div>
  <div><h2 style="margin-top:0">A word family to explore</h2>
    <p class="big">*${esc(w.ps)}</p><p>“${esc(w.gloss)}” in Proto-Semitic. ${COG_LANGS.map(([k, n]) => `${n} <i class="f">${esc(w.r[k])}</i>`).join(', ')}.</p>
    ${w.note ? `<p class="muted">${rich(w.note)}</p>` : ''}<p><a class="btn" href="#cog-${w.id}">See it in the database</a></p></div>
</div></section>

<section class="band soft"><h2 style="margin-top:0">Everything in the workshop</h2><div class="grid" id="all"></div>
  <p class="note" style="margin-top:18px">How deep does it go? ${nSk} languages have a written grammar sketch, and the other ${DB.languages.length - nSk} have a short profile with pointers to the published grammars. The <a href="#coverage">coverage page</a> lists exactly what exists for each language.</p></section>`;
  const { PAGES, NAV } = await import('../app.js');
  $('#all', el).innerHTML = NAV.slice(1).map(([g, items]) => `<div><h3 style="margin-top:0">${g}</h3>${items.map(k => `<p style="margin:0 0 8px"><a href="#${k}"><b>${esc(PAGES[k][0])}</b></a><br><span class="meta">${esc(PAGES[k][1])}</span></p>`).join('')}</div>`).join('');
  $('#hero-words', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; word = b.dataset.w; $('#hero-map', el).innerHTML = hero(); el.querySelectorAll('#hero-words button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
}
