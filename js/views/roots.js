import { $, $$, esc, rich, adv, crumbs, options, refList, state } from '../core.js';
import { STEM_LANGS, STEM_TAGS } from '../../content/stems.js';
import { SCRIPTS } from '../../content/scripts.js';
import { toScript } from './scripts.js';

const fill = (tpl, r, th, html) => tpl.replace(/[123VW]/g, c => c === 'V' ? th[0] : c === 'W' ? th[1] : html ? `<b class="rc">${esc(r[c - 1])}</b>` : r[c - 1]);
const TAG_ALIAS = { tG: 'Gt' };

export async function roots(el) {
  let lang = STEM_LANGS[0], root = lang.presets[0].slice(0, 3), theme = 0;
  el.innerHTML = `<div class="band">${crumbs(['Root machine'])}<h1>The root machine</h1>
  <p class="lede">A Semitic word is built from two parts: a ${rich('[[t:root]]')} of consonants that carries the meaning, and a ${rich('[[t:pattern|pattern]]')} of vowels and affixes that says what kind of word it is. Choose three consonants and watch them run through the verb patterns.</p>
  <div class="toolbar"><label>Language<select id="lang">${options(STEM_LANGS.map(l => [l.id, l.name]))}</select></label>
    <label>1st consonant<select id="c0" class="f"></select></label><label>2nd<select id="c1" class="f"></select></label><label>3rd<select id="c2" class="f"></select></label>
    <label id="thl">Vowels of the basic stem<select id="theme"></select></label></div>
  <div class="row" id="presets" style="margin-bottom:14px"></div>
  <div id="warn" aria-live="polite"></div>
  <div class="scroll" id="out"></div><div id="note"></div>
  <p class="note"><b>Read this before you quote a form.</b> The machine fills the regular pattern for any three consonants. It does not know which stems a given verb actually uses, so many of its outputs are possible words rather than real ones. The preset roots are real verbs in their basic stem. Check a dictionary before citing anything.</p>

  <h2>The same stems across the family</h2><p>The stems were inherited from Proto-Semitic, so they line up. Each row is one inherited stem, shown with the model root that grammars of each language use.</p>
  <div class="scroll"><table id="cross"><thead><tr><th>Stem</th>${STEM_LANGS.map(l => `<th><a href="#lang-${l.id}" data-pop="l:${l.id}">${esc(l.name.replace(/ \(.*/, ''))}</a></th>`).join('')}</tr></thead><tbody>
  ${STEM_TAGS.map(([t, name, why]) => `<tr><th>${esc(name)}<div class="meta adv" style="font-weight:400">${rich(why)}</div></th>${STEM_LANGS.map(l => { const s = l.stems.find(s => (TAG_ALIAS[s[1]] || s[1]) === t); return s ? `<td><span class="meta">${esc(s[0])}</span><br><i class="f">${fill(s[3][0], l.model, l.themes?.[0] || ['a', 'a'], true)}</i></td>` : '<td class="muted">–</td>'; }).join('')}</tr>`).join('')}</tbody></table></div>
  ${adv(`<p>${rich('The agreement of these stems in form and function across all branches is one of the strongest arguments for the family. Notice what is missing: Aramaic and Ethiopic have no N stem, and only Arabic and Ethiopic use the L stem freely. Whether such gaps are losses or never-made innovations matters for [[w:subgroup|subgrouping]].')}</p>`)}
  <h2>References</h2>${refList(['hv:Huehnergard:Semitic', 'hv:Lipinski:Semitic', 'g:Huehnergard:Akkadian:2011', 'h:Rubin:Semitic'])}</div>`;
  const draw = () => {
    const th = lang.themes?.[theme] || ['a', 'a'];
    [0, 1, 2].forEach(i => { $('#c' + i, el).innerHTML = options(lang.cons.split(' ').map(c => [c, c]), root[i]); });
    $('#thl', el).hidden = !lang.themes; if (lang.themes) $('#theme', el).innerHTML = options(lang.themes.map((t, i) => [String(i), `${t[0]} / ${t[1]}`]), String(theme));
    $('#presets', el).innerHTML = `<span class="meta">Real verbs to try:</span>` + lang.presets.map((p, i) => `<button type="button" class="small" data-i="${i}"><i class="f">${p.slice(0, 3).join('-')}</i>&nbsp;“${esc(p[4])}”</button>`).join('');
    const weak = root.filter((c, i) => lang.weak[i].includes(c)), same = root[1] === root[2];
    $('#warn', el).innerHTML = weak.length || same ? `<p class="adv-box" style="display:block"><b>Weak root.</b> ${same ? 'The second and third consonants are the same. ' : ''}${weak.length ? `The consonant${weak.length > 1 ? 's' : ''} <i class="f">${weak.join(', ')}</i> ${weak.length > 1 ? 'are' : 'is'} “weak” in ${esc(lang.name)}: ${weak.length > 1 ? 'they change or drop' : 'it changes or drops'} in many forms. ` : ''}Real forms of this root differ from the regular pattern shown below.</p>` : '';
    const sc = lang.script && SCRIPTS.find(s => s.id === lang.script);
    $('#out', el).innerHTML = `<table><caption style="text-align:start;padding-bottom:8px">Root <b class="f" style="font-size:22px">${root.map(esc).join('-')}</b>${sc ? ` <span class="sc-${sc.cls}" dir="${sc.dir}" style="font-size:24px;margin-inline:10px">${esc(toScript(root.join(''), sc))}</span>` : ''} in ${esc(lang.name)}</caption>
      <thead><tr><th>Stem</th><th class="beg-only">What it does</th>${lang.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
      ${lang.stems.map(s => `<tr><th>${esc(s[0])}${s[1] ? ` <span class="badge adv" title="Comparative label">${esc(s[1])}</span>` : ''}</th><td class="beg-only" style="font-size:15px">${esc(s[2])}</td>${s[3].map(t => `<td class="f" style="font-size:19px">${t.startsWith('(') ? `<span class="meta">${t}</span>` : fill(t, root, th, true)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    $('#note', el).innerHTML = `<p class="note">${rich(lang.note)}</p>`;
  };
  $('#lang', el).onchange = e => { lang = STEM_LANGS.find(l => l.id === e.target.value); const p = lang.presets[0]; root = p.slice(0, 3); theme = p[3]; draw(); };
  [0, 1, 2].forEach(i => $('#c' + i, el).onchange = e => { root[i] = e.target.value; draw(); });
  $('#theme', el).onchange = e => { theme = +e.target.value; draw(); };
  $('#presets', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = lang.presets[+b.dataset.i]; root = p.slice(0, 3); theme = p[3]; draw(); };
  draw();
}
