import { $, $$, esc, rich, adv, crumbs, refList, store, state, L, handoff } from '../core.js';
import { PARADIGMS, PARA_NAMES } from '../../content/paradigms.js';

const BASIC = ['ps', 'akka1240', 'anci1244', 'clas1252', 'stan1318', 'geez1241', 'mehr1241'];

export async function paradigms(el) {
  let cur = PARADIGMS.find(p => p.id === handoff.paradigm) || PARADIGMS[0]; delete handoff.paradigm;
  let on = new Set(store.get('para-langs', BASIC)), flip = false, hide = false, focus = handoff.paraLang || null; delete handoff.paraLang;
  if (focus) on.add(focus);
  el.innerHTML = `<div class="band">${crumbs(['Paradigm comparer'])}<h1>Paradigms side by side</h1>
  <p class="lede">A paradigm is the full set of forms of a word: <i>I, you, he, she…</i> Put the same set from several languages next to each other and the family resemblance is hard to miss.</p>
  <div class="row" id="tabs" role="tablist" aria-label="Paradigm">${PARADIGMS.map(p => `<button type="button" role="tab" data-p="${p.id}">${esc(p.name)}</button>`).join('')}</div>
  <div id="say" style="margin-top:16px"></div>
  <details style="margin:10px 0 14px"><summary><b>Choose languages</b> <span class="meta" id="count"></span></summary><div class="row" id="langs" style="margin-top:10px"></div>
    <div class="row" style="margin-top:8px"><button type="button" class="small" id="all">All</button><button type="button" class="small" id="basic">Core seven</button><button type="button" class="small" id="anc">Ancient only</button><button type="button" class="small" id="mod">Living only</button></div></details>
  <div class="toolbar"><label class="in"><input type="checkbox" id="flip"> Languages as rows</label><label class="in"><input type="checkbox" id="hide"> Test me: hide the forms, click to reveal</label>
    <span style="flex:1"></span><button type="button" class="small" id="copy">Copy table as text</button></div>
  <div class="scroll" id="table"></div><p class="note">“–” means the language has no separate form. “?” means the form is not attested or not securely known. Forms of ancient languages written without vowels (Ugaritic, Phoenician, Sabaic) are given as written.</p>
  <div id="refs"></div></div>`;
  const avail = () => Object.keys(cur.rows);
  const shown = () => avail().filter(k => on.has(k));
  const matrix = () => { const ks = shown(); return flip ? [['', ...cur.slots], ...ks.map(k => [PARA_NAMES[k], ...cur.rows[k]])] : [['', ...ks.map(k => PARA_NAMES[k])], ...cur.slots.map((s, i) => [s, ...ks.map(k => cur.rows[k][i])])]; };
  const head = k => k === 'ps' ? '<span title="Reconstructed, not attested">Proto-Semitic *</span>' : `<a href="#lang-${k}" data-pop="l:${k}">${esc(PARA_NAMES[k])}</a>`;
  const cell = (v, k) => `<td class="f${k === focus ? ' hl' : ''}">${hide && k !== 'ps' ? `<button type="button" class="small reveal" data-v="${esc(v)}">show</button>` : esc(v)}</td>`;
  const draw = () => {
    $$('#tabs button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === cur.id));
    $('#say', el).innerHTML = `<p>${rich(cur.simple)}</p>${adv(`<p>${rich(cur.adv)}</p>`)}`;
    $('#langs', el).innerHTML = avail().map(k => `<button type="button" class="small" data-k="${k}" aria-pressed="${on.has(k)}">${esc(PARA_NAMES[k])}</button>`).join('');
    const ks = shown(); $('#count', el).textContent = `${ks.length} of ${avail().length} shown`;
    $('#table', el).innerHTML = !ks.length ? `<p class="empty">Choose at least one language above.</p>` : flip
      ? `<table><thead><tr><th></th>${cur.slots.map(s => `<th>${esc(s)}</th>`).join('')}</tr></thead><tbody>${ks.map(k => `<tr><th>${head(k)}</th>${cur.rows[k].map(v => cell(v, k)).join('')}</tr>`).join('')}</tbody></table>`
      : `<table><thead><tr><th></th>${ks.map(k => `<th>${head(k)}</th>`).join('')}</tr></thead><tbody>${cur.slots.map((s, i) => `<tr><th>${esc(s)}</th>${ks.map(k => cell(cur.rows[k][i], k)).join('')}</tr>`).join('')}</tbody></table>`;
    $('#refs', el).innerHTML = `<h2>References</h2>${refList(cur.refs)}`;
  };
  const set = a => { on = new Set(a); store.set('para-langs', [...on]); draw(); };
  el.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.p) { cur = PARADIGMS.find(p => p.id === t.dataset.p); draw(); }
    else if (t.dataset.k) { on.has(t.dataset.k) ? on.delete(t.dataset.k) : on.add(t.dataset.k); set([...on]); }
    else if (t.classList.contains('reveal')) t.outerHTML = esc(t.dataset.v);
    else if (t.id === 'all') set(Object.keys(PARA_NAMES));
    else if (t.id === 'basic') set(BASIC);
    else if (t.id === 'anc') set(['ps', ...Object.keys(PARA_NAMES).filter(k => L[k] && !L[k].living)]);
    else if (t.id === 'mod') set(['ps', ...Object.keys(PARA_NAMES).filter(k => L[k]?.living)]);
    else if (t.id === 'copy') navigator.clipboard?.writeText(matrix().map(r => r.join('\t')).join('\n')).then(() => (t.textContent = 'Copied'), () => (t.textContent = 'Copy not allowed here'));
  });
  $('#flip', el).onchange = e => { flip = e.target.checked; draw(); };
  $('#hide', el).onchange = e => { hide = e.target.checked; draw(); };
  draw();
}
