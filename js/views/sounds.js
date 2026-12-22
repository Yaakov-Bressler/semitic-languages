import { $, $$, esc, rich, adv, crumbs, options, refList, handoff, langName } from '../core.js';
import { SOUNDS, SOUND_LANGS, VOWELS, VOWEL_LANGS, COGNATES, COG_LANGS } from '../../content/sounds.js';

const CHART = [ // rows × places
  ['Voiceless', ['p'], ['ṯ'], ['t', 's', 'š'], ['ś'], [], ['k', 'ḫ'], ['ḥ'], ['ʔ', 'h']],
  ['Voiced', ['b'], ['ḏ'], ['d', 'z'], [], [], ['g', 'ġ'], ['ʕ'], []],
  ['Emphatic', [], ['ṯ̣'], ['ṭ', 'ṣ'], ['ṣ́'], [], ['ḳ'], [], []],
  ['Nasals, liquids, glides', ['m', 'w'], [], ['n', 'r'], ['l'], ['y'], [], [], []],
];
const PLACES = ['Lips', 'Between the teeth', 'Behind the teeth', 'Side of the tongue', 'Palate', 'Back of the mouth', 'Throat', 'Glottis'];
const S = Object.fromEntries(SOUNDS.map(s => [s[0], s]));
const SYMS = SOUNDS.map(s => s[0]).sort((a, b) => b.length - a.length);
/** Split a Proto-Semitic form into its consonants. */
export function consonants(ps) {
  const out = []; let s = ps.normalize('NFC').split(/ [~/] /)[0];
  for (let i = 0; i < s.length;) { const m = SYMS.find(x => s.startsWith(x.normalize('NFC'), i)); if (m) { out.push(m); i += m.normalize('NFC').length; } else i++; }
  return out;
}
const COL = { akk: 0, ug: 1, heb: 3, syr: 5, ar: 6, gz: 8, mh: 10 };
const changed = (sym, r) => !r.split(/[ ,(]/)[0].includes(sym === 'ʔ' ? 'ʾ' : sym === 'ʕ' ? 'ʿ' : sym === 'ḳ' ? 'q' : sym) && !(sym === 'ḳ' && r.startsWith('ḳ'));

export function trace(c) {
  const cs = consonants(c.ps);
  return `<div class="scroll"><table><thead><tr><th>Proto-Semitic <i class="f">*${esc(c.ps)}</i></th>${COG_LANGS.map(([, n]) => `<th>${n}</th>`).join('')}</tr></thead><tbody>
  ${cs.map(x => `<tr><td><button class="small f" type="button" data-sound="${x}">*${x}</button> regularly gives</td>${COG_LANGS.map(([k]) => { const r = S[x][3][COL[k]]; return `<td class="f">${changed(x, r) ? `<mark>${esc(r)}</mark>` : esc(r)}</td>`; }).join('')}</tr>`).join('')}
  <tr><th>The word as attested</th>${COG_LANGS.map(([k]) => `<td class="f"><b>${esc(c.r[k] || '–')}</b></td>`).join('')}</tr></tbody></table></div>`;
}

export async function sounds(el) {
  let cur = handoff.sound || 'ṯ', word = 'three'; delete handoff.sound;
  el.innerHTML = `<div class="band">${crumbs(['Sound explorer'])}<h1>The sounds of Proto-Semitic</h1>
  <p class="lede">The parent language had 29 consonants. No daughter language kept all of them apart. Pick a sound to see what became of it.</p>
  <div class="scroll"><table class="ipa"><thead><tr><th></th>${PLACES.map(p => `<th>${p}</th>`).join('')}</tr></thead><tbody>
  ${CHART.map(([name, ...cells]) => `<tr><th class="rh">${name}</th>${cells.map(c => `<td>${c.map(x => `<button type="button" data-sound="${x}" aria-label="Proto-Semitic ${x}">${x}</button>`).join(' ')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="note">“Emphatic” consonants were probably ${rich('[[t:ejective|ejectives]]')}. The symbols are the traditional ones; several stand for sounds that were pronounced differently from what the letter suggests.</p>
  ${adv(`<p>${rich('Traditional *š, *s, *ś are also written s₁, s₃, s₂. On their phonetic values see the essay [[w:article-sound-changes|The great sound changes]] and [[r:hv:Kogan:Semitic]].')}</p>`)}
  <div id="detail" class="card" style="margin-top:16px" aria-live="polite"></div>

  <h2>Trace a word</h2><p>Choose a word. Each row takes one of its consonants and shows the regular outcome in seven languages, so you can check the real words against the rules. Highlighted cells are sounds that changed.</p>
  <div class="toolbar"><label>Word<select id="word">${options(COGNATES.filter(c => consonants(c.ps).length > 1).map(c => [c.id, `${c.gloss} (*${c.ps})`]), word)}</select></label></div><div id="trace"></div>

  <h2>All correspondences</h2><div class="scroll"><table id="all"><thead><tr><th>Proto-Semitic</th>${SOUND_LANGS.map(([, n, id]) => `<th><a href="#lang-${id}" data-pop="l:${id}">${n}</a></th>`).join('')}</tr></thead><tbody>
  ${SOUNDS.map(s => `<tr><td><button class="small f" type="button" data-sound="${s[0]}">*${s[0]}</button></td>${s[3].map(r => `<td class="f">${changed(s[0], r) ? `<mark>${esc(r)}</mark>` : esc(r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="note">Old Aramaic is given by its spelling, which lags behind pronunciation. Reflexes are the regular ones; conditioned changes are mentioned under each sound.</p>

  <h2>Vowels</h2><p>Proto-Semitic had three vowels, each short or long, and two diphthongs. Arabic kept them. Most other languages reshaped them.</p>
  <div class="scroll"><table><thead><tr><th>Proto-Semitic</th>${VOWEL_LANGS.map(n => `<th>${n}</th>`).join('')}</tr></thead><tbody>${VOWELS.map(([v, r]) => `<tr><td class="f">*${v}</td>${r.map(x => `<td class="f">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  ${adv(`<p>${rich('Hebrew outcomes depend on stress and syllable type, hence the three values. The Geʿez merger of *i and *u in *ə* is shared by all of Ethiosemitic.')}</p>`)}
  <h2>References</h2>${refList(['hv:Kogan:Semitic', 'hv:Huehnergard:Semitic:2002', 'hv:Faber:Semitic:1997', 'hv:Lipinski:Semitic'])}</div>`;
  const detail = () => {
    const s = S[cur];
    $('#detail', el).innerHTML = `<div class="row" style="gap:16px"><span class="big" style="font-size:44px">*${s[0]}</span><div><div class="meta">${esc(s[1])} ${esc(s[2])}</div><div style="color:var(--ink)">${rich(s[4])}</div></div></div>${s[5] ? adv(`<p>${rich(s[5])}</p>`) : ''}
    <div class="reflex">${SOUND_LANGS.map(([, n], i) => `<div${changed(s[0], s[3][i]) ? ' class="ch"' : ''}><small>${n}</small><b>${esc(s[3][i])}</b></div>`).join('')}</div><p class="meta">An orange outline marks a language where the sound changed.</p>
    <p style="margin-top:10px">Words with this sound: ${s[6].map(k => rich(`[[c:${k}]]`)).join(', ')}.</p>`;
    $$('[data-sound]', el).forEach(b => b.classList.toggle('on', b.dataset.sound === cur && b.closest('.ipa')));
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-sound]'); if (b) { cur = b.dataset.sound; detail(); if (!b.closest('.ipa')) $('#detail', el).scrollIntoView({ block: 'center', behavior: 'smooth' }); } });
  const tr = () => ($('#trace', el).innerHTML = trace(COGNATES.find(c => c.id === word)));
  $('#word', el).onchange = e => { word = e.target.value; tr(); };
  detail(); tr();
}
