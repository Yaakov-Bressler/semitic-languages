import { $, $$, esc, rich, adv, crumbs, options, need, DB, L, BRANCH, BRANCH_ORDER, AES, MED, handoff, store, branchTag, spanText } from '../core.js';
import { PARADIGMS, PARA_NAMES } from '../../content/paradigms.js';
import { GRAMMARS } from '../../content/grammars.js';

export async function compare(el) {
  el.innerHTML = `<div class="band"><p class="loading">Loading the databases…</p></div>`;
  await need('wordlist', 'phonemes', 'typology');
  const langs = Object.values(L).sort((a, b) => a.name.localeCompare(b.name));
  // how much data each language has
  const wl = new Map(); DB.wordlist.languages.forEach((l, i) => { if (l.glottocode && !wl.has(l.glottocode)) wl.set(l.glottocode, i); });
  const ty = new Map(DB.typology.languages.map((l, i) => [l.id, i]));
  const ph = id => DB.phonemes.find(p => p.glottocode === id);
  const rich_ = l => (wl.has(l.id) ? 1 : 0) + (ty.has(l.id) ? 1 : 0) + (ph(l.id) ? 1 : 0) + (PARADIGMS.some(p => p.rows[l.id]) ? 1 : 0);
  let [a, b] = handoff.compare || store.get('compare', ['hebr1245', 'amha1245']); delete handoff.compare;
  if (!L[a]) a = 'hebr1245'; if (!L[b]) b = 'amha1245';
  const opts = sel => BRANCH_ORDER.map(br => { const ls = langs.filter(l => l.branch === br); return ls.length ? `<optgroup label="${esc(BRANCH[br])}">${ls.map(l => `<option value="${l.id}"${l.id === sel ? ' selected' : ''}>${esc(l.name)}${rich_(l) >= 3 ? ' ●' : ''}</option>`).join('')}</optgroup>` : ''; }).join('');
  el.innerHTML = `<div class="band">${crumbs(['Compare two languages'])}<h1>Compare two languages</h1>
  <p class="lede">Pick any two of the 96 languages. The page lines up everything the databases hold for both: where they sit in the family, their sounds, their basic words and their grammar.</p>
  <div class="toolbar"><label>First language<select id="a">${opts(a)}</select></label><button type="button" id="swap" aria-label="Swap the two languages" style="align-self:end">⇄</button><label>Second language<select id="b">${opts(b)}</select></label>
  <span class="meta" style="align-self:end;padding-bottom:10px">● marks languages with the most data</span></div>
  <div class="row" style="margin-bottom:8px"><span class="meta">Try:</span>${[['hebr1245', 'stan1318', 'Hebrew and Arabic'], ['amha1245', 'tigr1271', 'Amharic and Tigrinya'], ['akka1240', 'geez1241', 'Akkadian and Geʿez'], ['mehr1241', 'soqo1240', 'Mehri and Soqotri'], ['moro1292', 'malt1254', 'Moroccan Arabic and Maltese']].map(([x, y, t]) => `<button type="button" class="small" data-pair="${x},${y}">${t}</button>`).join('')}</div>
  <div id="out"></div></div>`;
  const draw = () => {
    store.set('compare', [a, b]);
    const A = L[a], B = L[b], out = [];
    // lineage
    let k = 0; while (A.path[k] && B.path[k] && A.path[k][0] === B.path[k][0]) k++;
    const common = A.path.slice(0, k), ra = A.path.slice(k), rb = B.path.slice(k);
    const chain = p => p.length ? p.map(x => esc(x[1])).join(' › ') + ' › ' : '';
    out.push(`<h2>Where they sit in the family</h2>${a === b ? '<p class="adv-box" style="display:block">You have chosen the same language twice.</p>' : ''}
      <p>${k === 0 ? 'Their last common ancestor is <b>Proto-Semitic</b> itself: they are as distantly related as two Semitic languages can be.' : `Their last common ancestor in Glottolog’s tree is <b>${esc(common.at(-1)[1])}</b>, ${k} step${k === 1 ? '' : 's'} below Proto-Semitic. The deeper the shared ancestor, the closer the relationship.`}</p>
      <div class="two"><div class="card"><h3><a href="#lang-${a}">${esc(A.name)}</a></h3>${branchTag(A)}<p style="margin-top:8px">${chain(ra)}<b>${esc(A.name)}</b></p><p>${esc(spanText(A))} · ${AES[A.aes] || 'status unknown'}</p></div>
      <div class="card"><h3><a href="#lang-${b}">${esc(B.name)}</a></h3>${branchTag(B)}<p style="margin-top:8px">${chain(rb)}<b>${esc(B.name)}</b></p><p>${esc(spanText(B))} · ${AES[B.aes] || 'status unknown'}</p></div></div>`);
    // words
    if (wl.has(a) && wl.has(b)) {
      const ia = wl.get(a), ib = wl.get(b), W = DB.wordlist, rows = [];
      W.concepts.forEach((c, ci) => { const fa = W.forms.filter(f => f[0] === ia && f[1] === ci), fb = W.forms.filter(f => f[0] === ib && f[1] === ci); if (fa.length && fb.length) rows.push([c.name, fa.map(f => f[2]).join(', '), fb.map(f => f[2]).join(', '), fa.some(x => x[3]) && fb.some(y => y[3]) ? fa.some(x => fb.some(y => x[3] && x[3] === y[3])) : null]); });
      const judged = rows.filter(r => r[3] != null), yes = judged.filter(r => r[3]).length, N = judged.length || 1;
      out.push(`<h2>Basic words</h2><p><b>${yes} of ${judged.length}</b> everyday meanings (${Math.round(yes / N * 100)}%) are expressed by cognate words.${rows.length > judged.length ? ` ${rows.length - judged.length} more pairs have no cognate judgement in the source and are not counted.` : ''}</p>
      <div class="bars" style="max-width:520px"><div class="r"><span>Cognate</span><span><span class="b" style="display:block;width:${yes / N * 100}%"></span></span><span>${yes}</span></div><div class="r"><span>Different words</span><span><span class="b" style="display:block;width:${(1 - yes / N) * 100}%;background:var(--muted)"></span></span><span>${judged.length - yes}</span></div></div>
      <details style="margin-top:10px"><summary><b>Show all ${rows.length} word pairs</b> <span class="meta">(cognate pairs are highlighted)</span></summary><div class="scroll" style="max-height:460px"><table><thead><tr><th>Meaning</th><th>${esc(A.short)}</th><th>${esc(B.short)}</th></tr></thead><tbody>${rows.map(r => `<tr${r[3] ? ' class="hl"' : ''}><td>${esc(r[0])}${r[3] == null ? ' <span class="badge">not judged</span>' : ''}</td><td class="f">${esc(r[1])}</td><td class="f">${esc(r[2])}</td></tr>`).join('')}</tbody></table></div></details>
      <p class="note">Word lists and cognate judgements: Kitchen et al. 2009 (see <a href="#wordlist">Basic word lists</a>). Forms are in that source’s phonetic notation.</p>`);
    } else out.push(`<h2>Basic words</h2><p class="empty">The word-list database covers 25 languages and does not include ${[!wl.has(a) && A.name, !wl.has(b) && B.name].filter(Boolean).map(esc).join(' or ')}.</p>`);
    // paradigms
    const ps = PARADIGMS.filter(p => p.rows[a] && p.rows[b]);
    if (ps.length) out.push(`<h2>Forms side by side</h2>${ps.map((p, i) => `<details${i ? '' : ' open'}><summary><b>${esc(p.name)}</b></summary><div class="scroll"><table><thead><tr><th></th><th>Proto-Semitic *</th><th>${esc(PARA_NAMES[a])}</th><th>${esc(PARA_NAMES[b])}</th></tr></thead><tbody>${p.slots.map((s, j) => `<tr><th>${esc(s)}</th><td class="f muted">${esc(p.rows.ps?.[j] ?? '')}</td><td class="f">${esc(p.rows[a][j])}</td><td class="f">${esc(p.rows[b][j])}</td></tr>`).join('')}</tbody></table></div></details>`).join('')}`);
    // phonemes
    const pa = ph(a), pb = ph(b);
    if (pa && pb) {
      const sa = new Set([...pa.c, ...pa.v]), sb = new Set([...pb.c, ...pb.v]);
      const both = [...sa].filter(x => sb.has(x)), oa = [...sa].filter(x => !sb.has(x)), ob = [...sb].filter(x => !sa.has(x));
      const seg = (xs, c) => xs.length ? `<div class="seg-list">${xs.map(x => `<span${c ? ` class="${c}"` : ''}>${esc(x)}</span>`).join('')}</div>` : '<p class="meta">none</p>';
      out.push(`<h2>Sounds</h2><p>${both.length} sounds are in both inventories; ${oa.length} only in ${esc(A.short)} and ${ob.length} only in ${esc(B.short)}.</p>
      <h4>In both</h4>${seg(both)}<h4>Only in ${esc(A.short)}</h4>${seg(oa, 'a')}<h4>Only in ${esc(B.short)}</h4>${seg(ob, 'b')}
      <p class="note">Inventories from PHOIBLE (${esc(pa.src)} for ${esc(A.short)}, ${esc(pb.src)} for ${esc(B.short)}). Different authors analyse length and doubling differently, so some “differences” are differences of description. <a href="#inventories">Open the inventories</a>.</p>`);
    } else out.push(`<h2>Sounds</h2><p class="empty">PHOIBLE has no inventory for ${[!pa && A.name, !pb && B.name].filter(Boolean).map(esc).join(' or ')}.</p>`);
    // typology
    if (ty.has(a) && ty.has(b)) {
      const ia = ty.get(a), ib = ty.get(b), F = DB.typology.features, both = F.filter(f => f.v[ia] !== '?' && f.v[ib] !== '?' && f.v[ia] != null && f.v[ib] != null), diff = both.filter(f => f.v[ia] !== f.v[ib]);
      const val = (f, i) => f.codes[f.v[i]] ?? f.v[i];
      out.push(`<h2>Grammar features</h2><p>Of ${both.length} Grambank features coded for both languages, they agree on <b>${both.length - diff.length}</b> (${Math.round((1 - diff.length / both.length) * 100)}%) and differ on ${diff.length}.</p>
      ${diff.length ? `<details open><summary><b>The ${diff.length} differences</b></summary><div class="scroll" style="max-height:520px"><table><thead><tr><th>Question</th><th>${esc(A.short)}</th><th>${esc(B.short)}</th></tr></thead><tbody>${diff.map(f => `<tr><td>${esc(f.q)} <span class="badge">${f.id}</span></td><td>${esc(val(f, ia))}</td><td>${esc(val(f, ib))}</td></tr>`).join('')}</tbody></table></div></details>` : ''}
      <p class="note">Source: Grambank 1.0. <a href="#typology">Open the full table</a>.</p>`);
    } else out.push(`<h2>Grammar features</h2><p class="empty">Grambank covers 33 Semitic languages and does not include ${[!ty.has(a) && A.name, !ty.has(b) && B.name].filter(Boolean).map(esc).join(' or ')}.</p>`);
    out.push(`<h2>Read more</h2><div class="row"><a class="btn" href="#lang-${a}">${esc(A.name)} ${GRAMMARS[a] ? '(grammar sketch)' : '(profile)'}</a><a class="btn" href="#lang-${b}">${esc(B.name)} ${GRAMMARS[b] ? '(grammar sketch)' : '(profile)'}</a></div>`);
    $('#out', el).innerHTML = out.join('');
  };
  $('#a', el).onchange = e => { a = e.target.value; draw(); };
  $('#b', el).onchange = e => { b = e.target.value; draw(); };
  $('#swap', el).onclick = () => { [a, b] = [b, a]; $('#a', el).value = a; $('#b', el).value = b; draw(); };
  el.addEventListener('click', e => { const p = e.target.closest('[data-pair]'); if (p) { [a, b] = p.dataset.pair.split(','); $('#a', el).value = a; $('#b', el).value = b; draw(); } });
  draw();
}
