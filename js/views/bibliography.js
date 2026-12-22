import { $, $$, esc, norm, rich, adv, crumbs, options, need, DB, L, handoff, refHtml, fullCite, store } from '../core.js';

const PER = 40;
export async function bibliography(el) {
  el.innerHTML = `<div class="band"><p class="loading">Loading 1,615 references…</p></div>`;
  await need('bibliography'); const B = DB.bibliography;
  const types = {}, langs = {}; for (const b of B) { b[6].forEach(t => (types[t] = (types[t] || 0) + 1)); b[7].forEach(g => (langs[g] = (langs[g] || 0) + 1)); }
  const lname = g => g === 'semi1276' ? 'The whole family (comparative)' : L[g]?.name || g;
  const f = { q: '', lang: handoff.bibLang || '', type: '', from: '', sort: 'new' }; delete handoff.bibLang; let page = 0;
  const idx = B.map(b => norm(b[1] + ' ' + b[3] + ' ' + b[2] + ' ' + b[4]));
  el.innerHTML = `<div class="band">${crumbs(['Bibliography'])}<h1>Bibliography</h1>
  <p class="lede">${B.length.toLocaleString('en')} grammars, dictionaries, text collections and studies of the Semitic languages, each linked to its record in Glottolog. Filter by language to find out what has been written about it.</p>
  <div class="toolbar"><label>Search author or title<input type="search" id="q" placeholder="Leslau, dictionary, verb …"></label>
    <label>Language<select id="lang">${options([['', 'All languages'], ...Object.keys(langs).sort((a, b) => (a === 'semi1276' ? -1 : b === 'semi1276' ? 1 : lname(a).localeCompare(lname(b)))).map(g => [g, `${lname(g)} (${langs[g]})`])], f.lang)}</select></label>
    <label>Kind of work<select id="type">${options([['', 'Any kind'], ...Object.keys(types).sort().map(t => [t, `${t.replace(/_/g, ' ')} (${types[t]})`])])}</select></label>
    <label>Published since<select id="from">${options([['', 'Any year'], ['2010', '2010'], ['2000', '2000'], ['1980', '1980'], ['1950', '1950']])}</select></label>
    <label>Order<select id="sort">${options([['new', 'Newest first'], ['old', 'Oldest first'], ['author', 'By author']])}</select></label></div>
  <div class="row" style="margin-bottom:10px"><span class="meta" id="n" aria-live="polite"></span><span style="flex:1"></span><button type="button" class="small" id="copyall">Copy these citations</button><button type="button" class="small" id="reset">Clear filters</button></div>
  <div id="decades" class="adv"></div>
  <div id="out"></div><div class="row" id="pager" style="margin-top:14px;justify-content:center"></div>
  ${adv(`<p>${rich('“Kind of work” follows Glottolog’s document types: *grammar* is a description of 150 pages or more, *grammar sketch* a shorter one, *minimal* a few pages of data. The list is the set of Glottolog references that are both tagged for a Semitic language and classified as a description of it, plus the handbooks and comparative works cited on this site. It is a finding aid, not a complete bibliography of Semitic studies.')}</p>`)}
  <p class="note">Source: Hammarström, Forkel, Haspelmath &amp; Bank, Glottolog 5.4 (CC BY 4.0). Entries keep Glottolog’s spelling of authors and titles, including its romanisation of Arabic, Hebrew and Amharic names.</p></div>`;
  const rows = () => {
    const s = norm(f.q).split(/\s+/).filter(Boolean), y = +f.from || 0;
    const r = B.map((b, i) => [b, i]).filter(([b, i]) => (!f.lang || b[7].includes(f.lang)) && (!f.type || b[6].includes(f.type)) && (!y || parseInt(b[2]) >= y) && s.every(w => idx[i].includes(w))).map(x => x[0]);
    const yr = b => parseInt(b[2]) || 0;
    return r.sort(f.sort === 'author' ? (a, b) => a[1].localeCompare(b[1]) || yr(a) - yr(b) : f.sort === 'old' ? (a, b) => yr(a) - yr(b) : (a, b) => yr(b) - yr(a));
  };
  const draw = () => {
    const rs = rows(), pages = Math.max(1, Math.ceil(rs.length / PER)); page = Math.min(page, pages - 1);
    $('#n', el).textContent = `${rs.length.toLocaleString('en')} reference${rs.length === 1 ? '' : 's'}${f.lang ? ' on ' + lname(f.lang) : ''}${pages > 1 ? ` · page ${page + 1} of ${pages}` : ''}`;
    $('#out', el).innerHTML = rs.slice(page * PER, page * PER + PER).map(b => refHtml(b)).join('') || `<p class="empty">Nothing matches. Try fewer words or clear the filters.</p>`;
    $('#pager', el).innerHTML = pages > 1 ? `<button type="button" data-p="${page - 1}"${page ? '' : ' disabled'}>Previous</button><span class="meta">Page ${page + 1} of ${pages}</span><button type="button" data-p="${page + 1}"${page < pages - 1 ? '' : ' disabled'}>Next</button>` : '';
    // decade histogram (advanced)
    const dec = {}; rs.forEach(b => { const y = parseInt(b[2]); if (y >= 1800) dec[Math.floor(y / 10) * 10] = (dec[Math.floor(y / 10) * 10] || 0) + 1; });
    const ks = Object.keys(dec).map(Number).sort((a, b) => a - b), mx = Math.max(1, ...Object.values(dec));
    $('#decades', el).innerHTML = ks.length > 2 ? `<details style="margin-bottom:12px"><summary><b>When these works were published</b></summary><div class="hist" role="img" aria-label="Publications per decade">${ks.map(k => `<div class="pop-link" style="text-decoration:none" tabindex="0" data-pop="x:" data-html="${esc(`<b>${k}s</b><br>${dec[k]} work${dec[k] === 1 ? '' : 's'}`)}"><span style="height:${Math.max(2, dec[k] / mx * 90)}px"></span><small>${k % 50 === 0 ? k : ''}</small></div>`).join('')}</div></details>` : '';
    return rs;
  };
  for (const k of Object.keys(f)) $('#' + k, el).addEventListener('input', e => { f[k] = e.target.value; page = 0; draw(); });
  $('#pager', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; page = +b.dataset.p; draw(); el.scrollIntoView({ block: 'start' }); };
  $('#reset', el).onclick = () => { Object.assign(f, { q: '', lang: '', type: '', from: '', sort: 'new' }); for (const k of Object.keys(f)) $('#' + k, el).value = f[k]; page = 0; draw(); };
  $('#copyall', el).onclick = e => { const rs = rows().slice(0, 500); navigator.clipboard?.writeText(rs.map(fullCite).join('\n')).then(() => (e.target.textContent = `Copied ${rs.length}`), () => (e.target.textContent = 'Copy not allowed here')); };
  draw();
}
