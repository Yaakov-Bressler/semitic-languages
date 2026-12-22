import { $, $$, esc, rich, adv, crumbs, refList, need, DB, L, BRANCH, state } from '../core.js';
import { upgma, dendro, clades, cladeKey } from '../cluster.js';
import { ISO_LANGS, ISOGLOSSES, ISO_PRESETS } from '../../content/isoglosses.js';

const css = v => `var(${v})`;
const KIND = { morph: 'innovation in grammar', sound: 'sound change', disputed: 'may be inherited', single: 'one language only' };

export async function subgroup(el) {
  el.innerHTML = `<div class="band"><p class="loading">Loading the word lists…</p></div>`;
  await need('wordlist'); const W = DB.wordlist, n = W.languages.length, m = W.concepts.length;
  // sets[lang][concept] = Set of cognate classes
  const sets = W.languages.map(() => W.concepts.map(() => null));
  for (const [l, c, , k] of W.forms) if (k) (sets[l][c] ??= new Set()).add(k);
  const share = (a, b, c) => { const x = sets[a][c], y = sets[b][c]; if (!x || !y) return null; for (const k of x) if (y.has(k)) return 1; return 0; };
  const matrix = cs => W.languages.map((_, a) => W.languages.map((_, b) => { let s = 0, t = 0; for (const c of cs) { const v = share(a, b, c); if (v != null) { s += v; t++; } } return t ? s / t : 0; }));
  const all = W.concepts.map((_, i) => i);
  const sim = matrix(all), tree = upgma(sim.map(r => r.map(v => 1 - v)));
  const labels = () => W.languages.map(l => ({ name: l.name.replace(/ɛ/g, 'e').replace('ʷalani', 'Walani').replace('Gibbali', 'Jibbali'), color: css('--' + (L[l.glottocode]?.branch || (/Arabic/.test(l.name) ? 'arab' : 'uncl'))), href: L[l.glottocode] ? '#lang-' + l.glottocode : '#wordlist' }));
  const order = tree.leaves; let sel = null, support = null;

  // --- innovations lab ---
  let on = new Set(ISO_PRESETS[0][1]);
  const isoTree = () => {
    const fs = ISOGLOSSES.filter(f => on.has(f[0]));
    const d = ISO_LANGS.map((_, a) => ISO_LANGS.map((_, b) => { let s = 0, t = 0; for (const f of fs) { const x = f[2][a], y = f[2][b]; if (x != null && y != null) { t++; s += x && y ? 0 : 1; } } return a === b || !t ? 0 : s / t; }));
    return fs.length ? upgma(d) : null;
  };

  el.innerHTML = `<div class="band">${crumbs(['Subgrouping lab'])}<h1>The subgrouping lab</h1>
  <p class="lede">Which Semitic languages are closest relatives? There are two ways to find out, and they do not always agree. Try both.</p>
  <div class="row" style="margin-bottom:8px"><a class="btn" href="#lab-words">1. Count shared words</a><a class="btn" href="#lab-innov">2. Weigh shared innovations</a></div>

  <h2 id="lab-innov">Weigh shared innovations</h2>
  <p>Languages belong together if they share a change that their common ancestor made. A feature simply kept from the parent language (a ${rich('[[t:retention]]')}) proves nothing, because any descendant may keep it. Tick the features you think count and watch the tree redraw.</p>
  <div class="row" style="margin-bottom:12px" id="presets">${ISO_PRESETS.map((p, i) => `<button type="button" class="small" data-i="${i}">${esc(p[0])}</button>`).join('')}</div>
  <div class="two"><div class="feat" id="feat"></div>
    <div class="first-sm sticky-sm"><div style="position:sticky;top:8px"><div class="scroll" id="isotree"></div><p id="isosay" class="note" aria-live="polite"></p>
    <p class="note"><span class="cells w"><span class="yes">+</span> has it <span class="no">–</span> lacks it <span class="unk">?</span> unknown or disputed</span></p></div></div></div>
  ${adv(`<p>${rich('The principle that only shared innovations establish a subgroup goes back to Leskien and Brugmann and was applied to Semitic by Hetzron in the 1970s; see [[w:article-classification|Drawing the family tree]], [[r:hv:Huehnergard:Semitic]] and [[r:hv:Faber:Semitic:1997]]. The tree drawn here clusters the languages by the ticked features they both have; a shared absence is not counted. It takes for granted that “has it” is the newer state. That judgement is the linguist’s, and it is where the real arguments are.')}</p>`)}

  <h2 id="lab-words" style="margin-top:48px">Count shared words</h2>
  <p>Take ${m} everyday meanings such as “water”, “eye” and “two”. For each pair of languages, count how often the two words are ${rich('[[t:cognate|cognates]]')}. Languages that share more are, roughly, closer. The data are the word lists of Kitchen and colleagues (2009) for ${n} languages.</p>
  <div class="toolbar"><button type="button" id="boot">Test how stable the tree is</button><span class="meta" id="bootsay" aria-live="polite"></span></div>
  <div class="scroll" id="wtree"></div>
  <p class="note">The scale shows the share of cognate words at which two groups join. Dot colours are the branches of the standard classification: if the method works, each colour should sit together.</p>
  ${adv(`<p>${rich('Clustering is [[t:upgma]] on the proportion of non-cognate meanings. Counting shared words (lexicostatistics) cannot tell innovations from retentions and is easily misled by borrowing: Ethiopian languages have borrowed heavily from each other and from Cushitic. Kitchen et al. used Bayesian phylogenetics on these data, which models the process of word replacement instead of counting similarity. The stability test resamples the meanings 200 times with replacement and shows how often each group reappears.')}</p>`)}
  <h3>Every pair compared</h3><p>Each cell gives the percentage of meanings for which two languages have cognate words. Darker means more. Click a cell to see the words.</p>
  <div class="scroll"><table class="heat" id="heat"></table></div><div id="pair" style="margin-top:16px" aria-live="polite"></div>
  <h2>References</h2>${refList(['hv:Hetzron:Ethiopian-Semitic', 'hv:Huehnergard:Semitic', 'hv:Faber:Semitic:1997', 'hv:HuehnergardRubin:Semitic', 'hv:HasselbachHuehnergard:NWSemitic'])}
  <p class="note">Word-list data: Kitchen, A., Ehret, C., Assefa, S. &amp; Mulligan, C. J. 2009. Bayesian phylogenetic analysis of Semitic languages identifies an Early Bronze Age origin of Semitic in the Near East. <i>Proceedings of the Royal Society B</i> 276: 2703–2710. Lexibank edition, CC BY-NC 4.0. <a href="#wordlist">Browse the word lists</a>.</p></div>`;

  const drawIso = () => {
    $('#feat', el).innerHTML = ISOGLOSSES.map(f => `<label><input type="checkbox" data-f="${f[0]}"${on.has(f[0]) ? ' checked' : ''}><span><b>${rich(f[1])}</b> <span class="badge">${KIND[f[3]]}</span></span>
      <span class="cells w">${f[2].map((v, i) => `<span class="${v == null ? 'unk' : v ? 'yes' : 'no'}" title="${ISO_LANGS[i][0]}: ${v == null ? 'unknown' : v ? 'yes' : 'no'}">${ISO_LANGS[i][0].slice(0, 3)}</span>`).join('')}</span>
      <small>${rich(f[4])}</small><small class="adv">${rich(f[5])}</small></label>`).join('');
    const t = isoTree();
    $('#isotree', el).innerHTML = t ? dendro(t, ISO_LANGS.map(([name, id, b]) => ({ name, color: css('--' + b), href: '#lang-' + id })), { max: Math.max(t.h, .01), W: 440, lab: 120, row: innerWidth < 860 ? 22 : 30, axis: false }) : `<p class="empty">Tick at least one feature.</p>`;
    const p = ISO_PRESETS.find(p => (p[1] ? p[1].length === on.size && p[1].every(x => on.has(x)) : on.size === ISOGLOSSES.length));
    $('#isosay', el).textContent = p ? p[2] : `${on.size} feature${on.size === 1 ? '' : 's'} counted. Languages that share every counted feature join at the right edge; the further left two branches meet, the less they share.`;
    $$('#presets button', el).forEach((b, i) => b.setAttribute('aria-pressed', ISO_PRESETS[i] === p));
  };
  $('#feat', el).addEventListener('change', e => { const f = e.target.dataset.f; if (!f) return; e.target.checked ? on.add(f) : on.delete(f); const y = scrollY; drawIso(); scrollTo(0, y); });
  $('#presets', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = ISO_PRESETS[+b.dataset.i]; on = new Set(p[1] || ISOGLOSSES.map(f => f[0])); drawIso(); };

  const drawTree = () => { $('#wtree', el).innerHTML = dendro(tree, labels(), { support, unit: '%', max: tree.h }); };
  const drawHeat = () => {
    const nm = labels().map(l => l.name);
    $('#heat', el).innerHTML = `<thead><tr><th></th>${order.map(i => `<th class="v">${esc(nm[i])}</th>`).join('')}</tr></thead><tbody>${order.map(a => `<tr><th class="rh">${esc(nm[a])}</th>${order.map(b => {
      if (a === b) return '<td class="me"></td>'; const v = sim[a][b], p = Math.round(v * 100), t = Math.max(0, Math.min(1, (v - .2) / .8));
      return `<td data-a="${a}" data-b="${b}"${sel && sel[0] === a && sel[1] === b ? ' class="sel"' : ''} style="background:color-mix(in oklab,var(--brand) ${Math.round(t * 100)}%,var(--bg));color:${t > .5 ? '#fff' : 'var(--ink)'}" title="${esc(nm[a])} and ${esc(nm[b])}: ${p}% cognate">${p}</td>`; }).join('')}</tr>`).join('')}</tbody>`;
  };
  const drawPair = () => {
    if (!sel) { $('#pair', el).innerHTML = ''; return; }
    const [a, b] = sel, nm = labels().map(l => l.name), f = (l, c) => W.forms.filter(x => x[0] === l && x[1] === c).map(x => x[2]).join(', ');
    const rows = all.map(c => [W.concepts[c].name, f(a, c), f(b, c), share(a, b, c)]).filter(r => r[3] != null);
    const yes = rows.filter(r => r[3]).length;
    $('#pair', el).innerHTML = `<div class="card"><div class="row"><h3 style="flex:1;margin:0">${esc(nm[a])} and ${esc(nm[b])}: ${yes} of ${rows.length} meanings cognate (${Math.round(yes / rows.length * 100)}%)</h3><a class="btn" href="#compare" id="tocompare">Compare these two in full</a></div>
      <div class="scroll" style="max-height:420px;margin-top:10px"><table><thead><tr><th>Meaning</th><th>${esc(nm[a])}</th><th>${esc(nm[b])}</th><th>Cognate?</th></tr></thead><tbody>${rows.sort((x, y) => y[3] - x[3]).map(r => `<tr><td>${esc(r[0])}</td><td class="f">${esc(r[1])}</td><td class="f">${esc(r[2])}</td><td>${r[3] ? '<span class="badge" style="background:var(--brand);color:#fff;border-color:var(--brand)">yes</span>' : '<span class="badge">no</span>'}</td></tr>`).join('')}</tbody></table></div></div>`;
  };
  $('#heat', el).onclick = e => { const td = e.target.closest('td[data-a]'); if (!td) return; sel = [+td.dataset.a, +td.dataset.b]; drawHeat(); drawPair(); $('#pair', el).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  $('#boot', el).onclick = () => {
    const keys = new Map(clades(tree).map(c => [cladeKey(c), 0])), R = 200;
    for (let r = 0; r < R; r++) { const cs = all.map(() => all[Math.floor(Math.random() * m)]); const s = matrix(cs); for (const c of clades(upgma(s.map(x => x.map(v => 1 - v))))) { const k = cladeKey(c); if (keys.has(k)) keys.set(k, keys.get(k) + 1); } }
    support = new Map([...keys].map(([k, v]) => [k, Math.round(v / R * 100)])); drawTree();
    const weak = [...support.values()].filter(v => v < 70).length;
    $('#bootsay', el).textContent = `Numbers on the branches show in how many of 200 reshuffled word lists the group came out the same. ${weak} of ${support.size} groups appear in fewer than 70%: treat those as unresolved.`;
  };
  el.addEventListener('click', e => { if (e.target.closest('#tocompare') && sel) import('../core.js').then(c => { c.handoff.compare = sel.map(i => W.languages[i].glottocode || 'stan1318'); }); });
  drawIso(); drawTree(); drawHeat();
}
