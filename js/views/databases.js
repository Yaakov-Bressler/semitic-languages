import { $, $$, esc, norm, rich, adv, crumbs, options, need, DB, L, BRANCH, BRANCH_ORDER, handoff, store } from '../core.js';
import { xy, mapSvg } from '../map.js';

const download = (name, rows) => {
  const csv = rows.map(r => r.map(v => /[",\n]/.test(String(v ?? '')) ? `"${String(v).replace(/"/g, '""')}"` : v ?? '').join(',')).join('\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })), download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
const clean = n => n.replace(/ɛ/g, 'e').replace('ʷalani', 'Walani').replace('Gibbali', 'Jibbali');
const SLOT = ['east', 'can', 'aram'];

// ------------------------------------------------------------------ word lists
export async function wordlist(el) {
  el.innerHTML = `<div class="band"><p class="loading">Loading 2,396 words…</p></div>`;
  await need('wordlist', 'map'); const W = DB.wordlist;
  let zoom = false, mode = 'meaning', ci = W.concepts.findIndex(c => /water/i.test(c.name)), li = Math.max(0, W.languages.findIndex(l => l.glottocode === handoff.wordLang)); if (handoff.wordLang) mode = 'language'; delete handoff.wordLang;
  const forms = (l, c) => W.forms.filter(f => f[0] === l && f[1] === c);
  el.innerHTML = `<div class="band">${crumbs(['Basic word lists'])}<h1>Basic word lists</h1>
  <p class="lede">${W.concepts.length} everyday meanings in ${W.languages.length} Semitic languages. Words judged to share an ancestor are put in the same cognate class (A, B, C …), so you can see at a glance which languages kept the old word and which replaced it.</p>
  <div class="toolbar"><div class="seg" role="group" aria-label="View"><button type="button" data-m="meaning">By meaning</button><button type="button" data-m="language">By language</button><button type="button" data-m="table">Whole table</button></div>
    <label id="lc">Meaning<select id="c">${options(W.concepts.map((c, i) => [String(i), c.name]).sort((a, b) => a[1].localeCompare(b[1])), String(ci))}</select></label>
    <label id="ll">Language<select id="l">${options(W.languages.map((l, i) => [String(i), clean(l.name)]), String(li))}</select></label>
    <span style="flex:1"></span><button type="button" class="small" id="csv">Download all as CSV</button></div>
  <div id="out"></div>
  <p class="note">Source: Kitchen, Ehret, Assefa &amp; Mulligan 2009, <i>Proceedings of the Royal Society B</i> 276: 2703–2710, in the Lexibank edition (CC BY-NC 4.0). Forms are in the source’s phonetic notation, which differs from the transliteration used elsewhere on this site. “Aramaic” is the source’s label for its Aramaic list and “Gibbali” is Jibbali (Shehri). Cognate judgements are the source’s own, and some are debatable; about one word in ten has no judgement recorded and is left out of the counts. Use them in the <a href="#subgroup">subgrouping lab</a>.</p></div>`;
  const draw = () => {
    $$('[data-m]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
    $('#lc', el).hidden = mode !== 'meaning'; $('#ll', el).hidden = mode !== 'language';
    const out = $('#out', el);
    if (mode === 'meaning') {
      const by = {}; W.languages.forEach((l, i) => forms(i, ci).forEach(f => (by[f[3] || '?'] ??= []).push([i, f[2]])));
      const classes = Object.entries(by).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
      const colour = k => { const r = classes.findIndex(c => c[0] === k); return r >= 0 && r < 3 && k !== '?' ? `var(--${SLOT[r]})` : 'var(--muted)'; };
      const pts = W.languages.map((l, i) => { const g = L[l.glottocode], fs = forms(i, ci); if (!g || !fs.length) return ''; const [x, y] = xy(g.lon, g.lat), k = fs[0][3] || '?', R = zoom ? 3.2 : 9;
        return `<g class="pop-link" tabindex="0" data-pop="x:" data-html="${esc(`<b>${esc(clean(l.name))}</b><br><i class="f">${esc(fs.map(f => f[2]).join(', '))}</i><br>class ${esc(fs.map(f => f[3] || '?').join(', '))}`)}"><circle cx="${x}" cy="${y}" r="${R}" style="fill:${colour(k)}" stroke="var(--bg)" stroke-width="${R / 5}"/><text x="${x}" y="${y + R * .39}" text-anchor="middle" style="font:700 ${R * 1.1}px var(--sans);fill:#fff">${esc(k)}</text></g>`; }).join('');
      const real = classes.filter(c => c[0] !== '?').length;
      out.innerHTML = `<h2>“${esc(W.concepts[ci].name)}”: ${real} word famil${real === 1 ? 'y' : 'ies'}${by['?'] ? `, and ${by['?'].length} word${by['?'].length === 1 ? '' : 's'} left unclassified` : ''}</h2>
      <div class="two"><div>${classes.map(([k, fs]) => `<div class="card" style="margin-bottom:10px;border-inline-start:5px solid ${colour(k)}"><h3 style="font-family:var(--sans);font-size:15px">${k === '?' ? 'No class recorded' : 'Class ' + esc(k)} <span class="meta">· ${fs.length} language${fs.length === 1 ? '' : 's'}${k === '?' ? ' · the dataset gives no cognate judgement for these words; some are clearly related to each other' : ''}</span></h3>
        <div class="row" style="gap:4px 14px;margin-top:6px">${fs.map(([i, f]) => `<span>${L[W.languages[i].glottocode] ? `<a href="#lang-${W.languages[i].glottocode}" data-pop="l:${W.languages[i].glottocode}" style="font:14px var(--sans)">${esc(clean(W.languages[i].name))}</a>` : `<span style="font:14px var(--sans)">${esc(clean(W.languages[i].name))}</span>`} <i class="f">${esc(f)}</i></span>`).join('')}</div></div>`).join('')}</div>
      <figure style="margin:0"><div class="seg" role="group" aria-label="Map area" style="margin-bottom:8px"><button type="button" class="small" data-z="0" aria-pressed="${!zoom}">Whole region</button><button type="button" class="small" data-z="1" aria-pressed="${zoom}">Ethiopia and Eritrea</button></div>${mapSvg(pts, zoom ? [34, 17.5, 48, 5] : [-14, 41, 62, 3], `Map of the words for ${W.concepts[ci].name}`)}<figcaption class="note">Each dot is a language, labelled with its cognate class. The three largest classes are coloured; the rest are grey. Hover or tap a dot for the word.</figcaption></figure></div>`;
    } else if (mode === 'language') {
      const l = W.languages[li], rows = W.concepts.map((c, i) => { const fs = forms(li, i); const n = fs.length ? new Set(W.forms.filter(f => f[1] === i && fs.some(x => x[3] && x[3] === f[3])).map(f => f[0])).size - 1 : 0; return [c.name, fs, n]; }).filter(r => r[1].length);
      out.innerHTML = `<h2>${esc(clean(l.name))}: ${rows.length} words</h2><p>${L[l.glottocode] ? `<a href="#lang-${l.glottocode}">Open the page for ${esc(L[l.glottocode].name)}</a>. ` : ''}The last column counts how many of the other ${W.languages.length - 1} languages have a cognate word.</p>
      <div class="scroll"><table><thead><tr><th>Meaning</th><th>Word</th><th>Class</th><th>Shared with</th></tr></thead><tbody>${rows.map(([c, fs, n]) => `<tr><td>${esc(c)}</td><td class="f">${esc(fs.map(f => f[2]).join(', '))}</td><td>${esc(fs.map(f => f[3] || '–').join(', '))}</td><td><div class="bars"><div class="r" style="grid-template-columns:1fr 40px"><span><span class="b" style="display:block;width:${n / (W.languages.length - 1) * 100}%"></span></span><span>${n}</span></div></div></td></tr>`).join('')}</tbody></table></div>`;
    } else {
      out.innerHTML = `<p>Cells with the same letter in a row are cognate. Scroll sideways to see all ${W.languages.length} languages.</p><div class="scroll" style="max-height:75vh"><table style="font-size:14px"><thead><tr><th style="position:sticky;left:0;background:var(--bg)">Meaning</th>${W.languages.map(l => `<th>${esc(clean(l.name))}</th>`).join('')}</tr></thead><tbody>
      ${W.concepts.map((c, i) => `<tr><th style="position:sticky;left:0;background:var(--bg)">${esc(c.name)}</th>${W.languages.map((_, l) => `<td>${forms(l, i).map(f => `<span class="cog"><i class="f">${esc(f[2])}</i><sup>${esc(f[3] || '')}</sup></span>`).join(' ')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
  };
  el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { mode = b.dataset.m; draw(); } const z = e.target.closest('[data-z]'); if (z) { zoom = z.dataset.z === '1'; draw(); } });
  $('#c', el).onchange = e => { ci = +e.target.value; draw(); };
  $('#l', el).onchange = e => { li = +e.target.value; draw(); };
  $('#csv', el).onclick = () => download('semitic-wordlist-kitchen2009.csv', [['language', 'glottocode', 'meaning', 'form', 'cognate_class'], ...W.forms.map(f => [W.languages[f[0]].name, W.languages[f[0]].glottocode, W.concepts[f[1]].name, f[2], f[3]])]);
  draw();
}

// ------------------------------------------------------------------ Grambank
export async function typology(el) {
  el.innerHTML = `<div class="band"><p class="loading">Loading Grambank…</p></div>`;
  await need('typology'); const T = DB.typology;
  // language order: by branch
  const ord = T.languages.map((l, i) => i).sort((a, b) => BRANCH_ORDER.indexOf(L[T.languages[a].id]?.branch) - BRANCH_ORDER.indexOf(L[T.languages[b].id]?.branch) || T.languages[a].name.localeCompare(T.languages[b].name));
  const known = v => v !== '' && v !== '?' && v != null;
  const varies = f => new Set(f.v.filter(known)).size > 1;
  let q = '', only = true, open = null, lang = handoff.typLang && T.languages.findIndex(l => l.id === handoff.typLang) >= 0 ? T.languages.findIndex(l => l.id === handoff.typLang) : -1; delete handoff.typLang;
  el.innerHTML = `<div class="band">${crumbs(['Grammar features'])}<h1>Grammar features</h1>
  <p class="lede">Grambank asks the same ${T.features.length} yes-or-no questions of every language: is there a dual? does the verb agree with its object? Here are the answers for ${T.languages.length} Semitic languages. Each square is one language.</p>
  <div class="toolbar"><label>Search the questions<input type="search" id="q" placeholder="article, dual, order, gender …"></label>
    <label>Highlight one language<select id="lang">${options([['-1', 'None'], ...ord.map(i => [String(i), T.languages[i].name])], String(lang))}</select></label>
    <label class="in"><input type="checkbox" id="only" checked> Only questions where the languages differ</label><span class="meta" id="n"></span>
    <span style="flex:1"></span><button type="button" class="small" id="csv">Download as CSV</button></div>
  <p class="note"><span class="cells"><span class="v1"></span> yes / option 1 <span class="v0"></span> no <span class="v2"></span> option 2 <span class="v3"></span> both or option 3 <span class="vq"></span> not known</span>. Squares are grouped by branch: ${[...new Set(ord.map(i => BRANCH[L[T.languages[i].id]?.branch]))].filter(Boolean).join(', ')}. Click a question for the names.</p>
  <div id="out"></div>
  <p class="note">Source: Skirgård et al. 2023, Grambank 1.0 (CC BY 4.0). Values are the coders’ reading of published grammars. A blank square means the question was not coded for that language.</p></div>`;
  const cell = (f, i) => { const v = f.v[i]; return `<span class="${known(v) ? 'v' + v : 'vq'}${i === lang ? ' me' : ''}" title="${esc(T.languages[i].name)}: ${esc(known(v) ? f.codes[v] ?? v : 'not known')}"></span>`; };
  const rows = () => { const s = norm(q); return T.features.filter(f => (!only || varies(f)) && (!s || norm(f.q + ' ' + f.id).includes(s))); };
  const draw = () => {
    const rs = rows(); $('#n', el).textContent = `${rs.length} of ${T.features.length} questions`;
    $('#out', el).innerHTML = rs.map(f => {
      let h = `<div class="frow" data-id="${f.id}"><button type="button" class="fq" aria-expanded="${open === f.id}"><span class="badge">${f.id}</span> ${esc(f.q)}${lang >= 0 ? ` <b style="color:var(--accent)">${esc(known(f.v[lang]) ? f.codes[f.v[lang]] ?? f.v[lang] : 'not known')}</b>` : ''}</button><span class="cells">${ord.map(i => cell(f, i)).join('')}</span>`;
      if (open === f.id) { const g = {}; ord.forEach(i => (g[known(f.v[i]) ? f.v[i] : '?'] ??= []).push(T.languages[i]));
        h += `<div class="fopen">${Object.entries(g).map(([v, ls]) => `<p style="max-width:none"><span class="cells"><span class="${v === '?' ? 'vq' : 'v' + v}"></span></span> <b>${esc(v === '?' ? 'Not known or not coded' : f.codes[v] ?? v)}</b> (${ls.length}): ${ls.map(l => `<a href="#lang-${l.id}" data-pop="l:${l.id}">${esc(l.name)}</a>`).join(', ')}</p>`).join('')}<p class="meta"><a href="https://grambank.clld.org/parameters/${f.id}" target="_blank" rel="noopener">Definition and worldwide map at Grambank</a></p></div>`; }
      return h + '</div>';
    }).join('') || `<p class="empty">No question matches.</p>`;
  };
  $('#out', el).onclick = e => { const b = e.target.closest('.fq'); if (!b) return; const id = b.parentElement.dataset.id; open = open === id ? null : id; draw(); };
  $('#q', el).oninput = e => { q = e.target.value; draw(); };
  $('#only', el).onchange = e => { only = e.target.checked; draw(); };
  $('#lang', el).onchange = e => { lang = +e.target.value; draw(); };
  $('#csv', el).onclick = () => download('semitic-grambank.csv', [['feature', 'question', ...T.languages.map(l => l.name)], ...T.features.map(f => [f.id, f.q, ...f.v])]);
  draw();
}

// ------------------------------------------------------------------ PHOIBLE
export async function inventories(el) {
  el.innerHTML = `<div class="band"><p class="loading">Loading PHOIBLE…</p></div>`;
  await need('phonemes'); const P = DB.phonemes;
  const byLang = {}; for (const p of P) (byLang[p.glottocode] ??= []).push(p);
  const nl = Object.keys(byLang).length;
  const freq = {}; for (const [g, ps] of Object.entries(byLang)) for (const s of new Set(ps.flatMap(p => [...p.c, ...p.v]))) (freq[s] ??= []).push(g);
  const isC = new Set(P.flatMap(p => p.c));
  let cur = Math.max(0, P.findIndex(p => p.glottocode === (handoff.invLang || 'stan1318'))), seg = null; delete handoff.invLang;
  const nm = p => L[p.glottocode]?.short || p.language;
  const sizes = Object.entries(byLang).map(([g, ps]) => [g, Math.round(ps.reduce((s, p) => s + p.c.length, 0) / ps.length), Math.round(ps.reduce((s, p) => s + p.v.length, 0) / ps.length)]).sort((a, b) => b[1] - a[1]);
  const max = Math.max(...sizes.map(s => s[1]));
  el.innerHTML = `<div class="band">${crumbs(['Sound inventories'])}<h1>Sound inventories</h1>
  <p class="lede">The set of distinct sounds that each language uses, in the International Phonetic Alphabet. ${P.length} published inventories for ${nl} Semitic languages, from the PHOIBLE database.</p>
  <div class="toolbar"><label>Inventory<select id="inv">${options(P.map((p, i) => [String(i), `${nm(p)} (${p.src} ${p.id})`]).sort((a, b) => a[1].localeCompare(b[1])), String(cur))}</select></label></div>
  <div id="one"></div><div id="seg" aria-live="polite" style="margin-top:14px"></div>
  <h2>How many consonants?</h2><p>Proto-Semitic had 29. A language listed with many more usually has a description that counts doubled consonants as separate sounds, or has gained sounds through contact. A language with fewer has merged some. The count is the average where a language has several inventories.</p>
  <div class="bars" id="sizes" style="max-width:720px">${sizes.map(([g, c, v]) => `<div class="r pop-link" style="text-decoration:none" tabindex="0" data-pop="x:" data-html="${esc(`<b>${esc(L[g]?.short || g)}</b><br>${c} consonants, ${v} vowels${byLang[g].length > 1 ? ` (average of ${byLang[g].length} inventories)` : ''}`)}"><a href="#lang-${g}">${esc(L[g]?.short || g)}</a><span><span class="b" style="display:block;width:${c / max * 100}%"></span></span><span>${c}</span></div>`).join('')}</div>
  <h2>The sounds most Semitic languages share</h2><p>Each sound with the number of the ${nl} languages that have it. Click one to see which.</p>
  <div class="seg-list" id="freq">${Object.entries(freq).sort((a, b) => b[1].length - a[1].length).slice(0, 70).map(([s, gs]) => `<span role="button" tabindex="0" data-s="${esc(s)}" style="cursor:pointer">${esc(s)} <small class="meta">${gs.length}</small></span>`).join('')}</div>
  ${adv(`<p>${rich('PHOIBLE records what each source grammar lists, so inventories of the same language can differ: one author counts geminates or pharyngealised consonants as phonemes, another does not. Emphatics appear as ejectives (tʼ, kʼ) in Ethiopic and Modern South Arabian and as pharyngealised consonants (tˤ, sˤ) in Arabic; see [[t:emphatic]] and the [[w:sounds|sound explorer]].')}</p>`)}
  <p class="note">Source: Moran &amp; McCloy (eds.) 2019, PHOIBLE 2.0 (CLDF dataset, CC BY 4.0). Each inventory links to its PHOIBLE page, which names the original description.</p></div>`;
  const list = xs => `<div class="seg-list">${xs.map(s => `<span role="button" tabindex="0" data-s="${esc(s)}" style="cursor:pointer" title="in ${freq[s].length} of ${nl} languages">${esc(s)}</span>`).join('')}</div>`;
  const drawOne = () => { const p = P[cur];
    const rare = [...p.c, ...p.v].filter(s => freq[s].length <= 3);
    $('#one', el).innerHTML = `<h2><a href="#lang-${p.glottocode}">${esc(nm(p))}</a>: ${p.c.length} consonants, ${p.v.length} vowels</h2><h4>Consonants</h4>${list(p.c)}<h4>Vowels</h4>${list(p.v)}
    ${rare.length ? `<p style="margin-top:10px">Unusual in the family (found in three languages or fewer): ${rare.map(s => `<i class="f">${esc(s)}</i>`).join(', ')}.</p>` : ''}
    <p class="meta">Source inventory: <a href="https://phoible.org/inventories/view/${esc(p.id)}" target="_blank" rel="noopener">PHOIBLE ${esc(p.id)}</a> (${esc(p.src)})${byLang[p.glottocode].length > 1 ? `. ${byLang[p.glottocode].length} inventories exist for this language; choose another above to compare` : ''}.</p>`; };
  const drawSeg = () => { $('#seg', el).innerHTML = seg ? `<div class="card"><h3><span class="big">${esc(seg)}</span> ${isC.has(seg) ? 'consonant' : 'vowel'} in ${freq[seg].length} of ${nl} languages</h3><p style="color:var(--ink)">${freq[seg].map(g => `<a href="#lang-${g}" data-pop="l:${g}">${esc(L[g]?.short || g)}</a>`).join(', ')}</p></div>` : ''; };
  el.addEventListener('click', e => { const s = e.target.closest('[data-s]'); if (s) { seg = s.dataset.s; drawSeg(); $('#seg', el).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.s) e.target.click(); });
  $('#inv', el).onchange = e => { cur = +e.target.value; drawOne(); };
  drawOne();
}
