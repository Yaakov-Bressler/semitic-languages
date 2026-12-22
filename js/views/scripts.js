import { $, $$, esc, rich, adv, crumbs, refList, store } from '../core.js';
import { SCRIPTS, LETTERS } from '../../content/scripts.js';

// Typing shortcuts: plain keys for the special letters.
const ASCII = [['sh', 'š'], ['th', 'ṯ'], ['dh', 'ḏ'], ['kh', 'ḫ'], ['gh', 'ġ'], ['ph', 'p'], ['ch', 'ḥ'], ["'", 'ʾ'], ['’', 'ʾ'], ['`', 'ʿ'], ['‘', 'ʿ'], ['3', 'ʿ'], ['H', 'ḥ'], ['T', 'ṭ'], ['S', 'ṣ'], ['D', 'ḍ'], ['Z', 'ẓ'], ['x', 'ḫ'], ['c', 'k'], ['f', 'p'], ['v', 'w'], ['j', 'g'], ['ǧ', 'g'], ['ʔ', 'ʾ'], ['ʕ', 'ʿ'], ['ḳ', 'q'], ['ẖ', 'ḫ']];
const VOW = { a: 0, ä: 0, u: 1, ū: 1, i: 2, ī: 2, ā: 3, â: 3, e: 4, ē: 4, ê: 4, ə: 5, o: 6, ō: 6, ô: 6 };
const DIV = { ugaritic: '\u{1039F}', sabaic: '\u{10A7D}' };
export function plain(text) {
  // A capital that only starts a name (David, Sara) is not a shortcut.
  let s = text.normalize('NFC').replace(/(^|[\s-])(\p{Lu})(?=\p{Ll}*(?:[\s-]|$))/gu, (m, a, b) => a + b.toLowerCase());
  for (const [a, b] of ASCII) s = s.split(a).join(b);
  return s.toLowerCase().replace(/(^|[\s-])([aeiouāēīōū])/g, '$1ʾ$2');
}
/** Transliteration -> script. Abjads drop the vowels; Ethiopic uses them to pick the right sign. */
export function toScript(text, sc, { divider = false } = {}) {
  const keys = Object.keys(sc.map).sort((a, b) => b.length - a.length);
  const words = plain(text).split(/\s+/).filter(Boolean).map(w => {
    const out = []; w = w.normalize('NFC');
    for (let i = 0; i < w.length;) {
      let k = keys.find(k => w.startsWith(k, i));
      if (!k && sc.long?.[w[i]]) { out.push(sc.long[w[i]]); i++; continue; }
      if (!k && sc.abugida && w[i] in VOW) k = 'ʾ', i--; // a vowel on its own is carried by alef
      else if (!k) { i++; continue; }
      i += k.length;
      if (k.length === 1 && w[i] === k && !sc.abugida) i++; // a doubled consonant is written once
      if (sc.abugida) {
        if (w[i] === k) { i++; } // doubling is not written
        let o = 5; const v = w[i]; if (v in VOW) { o = VOW[v]; i++; if (w[i] === v) { if (v === 'a') o = 3; i++; } }
        out.push(String.fromCodePoint(sc.map[k].codePointAt(0) + o));
      } else out.push(sc.map[k]);
    }
    if (sc.final && out.length > 1 && sc.final[out.at(-1)]) out[out.length - 1] = sc.final[out.at(-1)];
    return out.join('');
  }).filter(Boolean);
  return words.join(divider && DIV[sc.id] ? DIV[sc.id] : ' ');
}
const GREEK = { 'ʾ': 'Α', b: 'Β', g: 'Γ', d: 'Δ', h: 'Ε', w: 'Ϝ, Υ', z: 'Ζ', 'ḥ': 'Η', 'ṭ': 'Θ', y: 'Ι', k: 'Κ', l: 'Λ', m: 'Μ', n: 'Ν', s: 'Ξ', 'ʿ': 'Ο', p: 'Π', 'ṣ': 'Ϻ', q: 'Ϙ', r: 'Ρ', 'š': 'Σ', t: 'Τ' };
const EXTRA = ['ṯ', 'ḏ', 'ḫ', 'ġ', 'ẓ', 'ḍ', 'ś'];
const KEYS = ['ʾ', 'ʿ', 'ḥ', 'ḫ', 'ṭ', 'ṣ', 'š', 'ś', 'ṯ', 'ḏ', 'ḍ', 'ẓ', 'ġ', 'q', 'ā', 'ē', 'ī', 'ō', 'ū', 'ə'];
const S = Object.fromEntries(SCRIPTS.map(s => [s.id, s]));
S.arabic.long = { ā: 'ا', â: 'ا', ī: 'ي', ē: 'ي', ū: 'و', ō: 'و' };
const glyph = (sc, k) => sc.map[k] ? `<span class="glyph sc-${sc.cls}">${sc.map[k]}</span>` : '<span class="muted">–</span>';

export async function scripts(el) {
  let text = store.get('script-text', 'šalām');
  const cols = ['ugaritic', 'phoenician', 'aramaic', 'hebrew', 'syriac', 'arabic'].map(k => S[k]);
  el.innerHTML = `<div class="band">${crumbs(['Script workshop'])}<h1>Write it in nine scripts</h1>
  <p class="lede">Almost every alphabet in use today goes back to one invented by speakers of a Semitic language nearly four thousand years ago. Type a word or your name and see it in the scripts of the family. To learn to read one of them, use the <a href="#letters">script trainer</a>.</p>
  <div class="toolbar"><label style="flex:1;min-width:min(100%,320px)">Type in Latin letters<input type="text" id="txt" value="${esc(text)}" autocomplete="off" autocapitalize="off" spellcheck="false" style="font:italic 22px var(--serif)"></label></div>
  <div class="row kb" id="kb" aria-label="Special letters">${KEYS.map(k => `<button type="button" data-k="${k}">${k}</button>`).join('')}<button type="button" data-k="" id="clear" style="font:600 14px var(--sans)">Clear</button></div>
  <p class="note" style="margin-top:8px">Shortcuts: <kbd>sh</kbd> = š, <kbd>th</kbd> = ṯ, <kbd>kh</kbd> or <kbd>x</kbd> = ḫ, <kbd>H</kbd> = ḥ, <kbd>T</kbd> = ṭ, <kbd>S</kbd> = ṣ, <kbd>'</kbd> = ʾ, <kbd>3</kbd> = ʿ. Try: ${['šalām', 'malk', 'bayt', 'kalb', 'ʿayn', 'David', 'Sara', 'Miriam'].map(w => `<button type="button" class="small" data-w="${w}">${w}</button>`).join(' ')}</p>
  <div class="grid" id="out" style="margin-top:14px"></div>
  <p class="note">Most of these scripts write consonants only, so the vowels you type are left out, as a scribe would have left them out. Arabic does write long vowels (ā, ī, ū), so those are kept there. A word that begins with a vowel gets the letter ʾ (alef). Ethiopic is the exception: every sign is a consonant with its vowel. Where a script has no letter for a sound, the nearest letter that its scribes actually used is substituted (Phoenician wrote both *š and *ṯ with one sign).</p>

  <h2>Twenty-two letters, compared</h2><p>The order, names and shapes of the first alphabet survive in all its descendants. Read across a row to follow one letter through time.</p>
  <div class="scroll"><table><thead><tr><th>Sound</th><th>Old name</th><th>Picture</th>${cols.map(s => `<th>${esc(s.name)}</th>`).join('')}<th>Greek</th><th>Latin</th></tr></thead><tbody>
  ${LETTERS.map(([k, name, pic, latin]) => `<tr><td class="f"><b>${k}</b></td><td class="f">${esc(name)}</td><td>${esc(pic)}</td>${cols.map(s => `<td>${glyph(s, k)}</td>`).join('')}<td style="font-size:20px">${GREEK[k]}</td><td>${esc(latin)}</td></tr>`).join('')}</tbody></table></div>
  <p class="note">Names are the reconstructed early forms; pictures marked (?) are disputed. Ugaritic is a cuneiform alphabet: its signs imitate the letter order, not the letter shapes. Greek Ϝ (digamma), Ϻ (san) and Ϙ (qoppa) dropped out of the classical Greek alphabet but Ϝ and Ϙ live on as Latin F and Q.</p>

  <h2>The southern alphabet</h2><p>A second tradition, with its own letter order (h, l, ḥ, m …), was used in Arabia and crossed the Red Sea to Ethiopia. It kept a letter for every one of the 29 consonants.</p>
  <div class="scroll"><table><thead><tr><th>Sound</th>${Object.keys(S.sabaic.map).map(k => `<th class="f">${k}</th>`).join('')}</tr></thead><tbody>
  <tr><th>Ancient South Arabian</th>${Object.keys(S.sabaic.map).map(k => `<td>${glyph(S.sabaic, k)}</td>`).join('')}</tr>
  <tr><th>Ancient North Arabian</th>${Object.keys(S.sabaic.map).map(k => `<td>${glyph(S.ana, k)}</td>`).join('')}</tr>
  <tr><th>Ethiopic (Geʿez)</th>${Object.keys(S.sabaic.map).map(k => `<td>${['ṯ', 'ḏ', 'ẓ', 'ġ', 'š'].includes(k) ? '<span class="muted">–</span>' : glyph(S.ethiopic, k)}</td>`).join('')}</tr></tbody></table></div>
  <p class="note">Geʿez had lost five of the old consonants, so the Ethiopic script dropped their letters. It later added new ones for Amharic sounds such as š (ሸ).</p>

  <h2>Letters the 22 could not cover</h2><p>Proto-Semitic had 29 consonants. A language that kept more than 22 had to adapt.</p>
  <div class="scroll"><table><thead><tr><th>Sound</th><th>Ugaritic</th><th>Ancient South Arabian</th><th>Arabic</th><th>How Arabic made it</th></tr></thead><tbody>
  ${EXTRA.map(k => `<tr><td class="f"><b>${k}</b></td><td>${k === 'ś' || k === 'ḍ' ? '<span class="muted">merged</span>' : glyph(S.ugaritic, k)}</td><td>${glyph(S.sabaic, k)}</td><td>${k === 'ś' ? '<span class="muted">merged with š</span>' : glyph(S.arabic, k)}</td><td>${({ 'ṯ': 'ت t with three dots', 'ḏ': 'د d with a dot', 'ḫ': 'ح ḥ with a dot', 'ġ': 'ع ʿ with a dot', 'ẓ': 'ط ṭ with a dot', 'ḍ': 'ص ṣ with a dot', 'ś': 'س is the old š-letter without dots; ش has the dots' })[k]}</td></tr>`).join('')}</tbody></table></div>
  ${adv(`<p>${rich('Types of script: an **abjad** writes consonants only (Phoenician, Hebrew, Arabic, with optional vowel marks added later); an **abugida** writes consonant plus vowel as one modified sign (Ethiopic, vocalised in the fourth century CE); a full **alphabet** gives vowels their own letters (Greek, which reused the Phoenician letters for consonants it lacked: ʾ > Α, h > Ε, ʿ > Ο). Ugarit also yields tablets in the southern *halaḥam* order, so both letter orders existed by the thirteenth century BCE. See the essay [[w:article-writing|How writing spread]].')}</p>`)}
  <h2>References</h2>${refList(['hv:Huehnergard:Semitic', 'hv:Lipinski:Semitic', 'hv:HuehnergardRubin:Semitic'])}</div>`;
  const draw = () => {
    $('#out', el).innerHTML = SCRIPTS.map(s => { const t = toScript(text, s); return `<div class="card"><div class="row"><b style="flex:1;font-family:var(--sans);font-size:15px">${esc(s.name)}</b><button type="button" class="small" data-copy="${esc(t)}"${t ? '' : ' disabled'}>Copy</button></div>
      <div class="orig sc-${s.cls}" dir="${s.dir}" lang="und" style="min-height:1.7em;overflow-wrap:anywhere">${esc(t) || '<span class="muted" style="font-size:15px">no letters</span>'}</div><p>${esc(s.note)} ${s.dir === 'rtl' ? 'Right to left.' : 'Left to right.'}</p></div>`; }).join('');
  };
  const input = $('#txt', el);
  const set = v => { text = v; store.set('script-text', v); draw(); };
  input.addEventListener('input', () => set(input.value));
  $('#kb', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'clear') input.value = ''; else { const a = input.selectionStart ?? input.value.length, z = input.selectionEnd ?? a; input.value = input.value.slice(0, a) + b.dataset.k + input.value.slice(z); input.setSelectionRange(a + 1, a + 1); } input.focus(); set(input.value); };
  el.addEventListener('click', e => { const w = e.target.closest('[data-w]'); if (w) { input.value = w.dataset.w; set(input.value); } });
  draw();
}
