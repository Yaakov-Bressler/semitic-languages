// Atlas, language pages, timeline and coverage table.
import { $, $$, esc, norm, need, DB, L, rich, block, adv, crumbs, branchTag, BRANCH, BRANCH_ORDER, AES, MED, YEAR, year, refList, refHtml, options, handoff, popSpan, spanText } from '../core.js';
import { mapSvg, xy } from '../map.js';
import { GRAMMARS } from '../../content/grammars.js';
import { PROFILES } from '../../content/profiles.js';
import { PARADIGMS } from '../../content/paradigms.js';
import { TEXTS } from '../../content/texts.js';
import { EVENTS } from '../../content/articles.js';

let regions; try { regions = new Intl.DisplayNames(['en'], { type: 'region' }); } catch { /* older browsers */ }
const countries = l => l.countries.split(';').filter(Boolean).map(c => { try { return regions?.of(c) || c; } catch { return c; } }).join(', ');
const status = l => l.aes ? AES[l.aes] : 'unknown';
const dots = (ls, sel) => ls.filter(l => l.lat != null).map(l => { const [x, y] = xy(l.lon, l.lat); return `<a href="#lang-${l.id}" data-pop="l:${l.id}" aria-label="${esc(l.short)}"><circle class="pt${l.id === sel ? ' on' : ''}" data-b="${l.branch}" cx="${x}" cy="${y}" r="${l.id === sel ? 9 : 6}"/></a>`; }).join('');
const legend = () => `<div class="row meta" style="margin:10px 0">${BRANCH_ORDER.filter(b => b !== 'ugar').map(b => `<span data-b="${b}"><span class="dot"></span> ${b === 'can' ? 'Canaanite and Ugaritic' : BRANCH[b]}</span>`).join('')}</div>`;

export async function atlas(el) {
  await need('map');
  const f = { q: '', branch: '', status: '', depth: '' };
  el.innerHTML = `<div class="band">${crumbs(['Atlas of languages'])}<h1>Atlas of the Semitic languages</h1>
  <p class="lede">Every language that Glottolog 5.4 classifies as Semitic, placed where it is or was spoken. Hover or tap a dot for a summary; click a name for its page.</p>
  <div class="toolbar"><label>Search<input type="search" id="q" placeholder="Name, dialect or ISO code"></label>
    <label>Branch<select id="branch">${options([['', 'All branches'], ...BRANCH_ORDER.map(b => [b, BRANCH[b]])])}</select></label>
    <label>Status<select id="status">${options([['', 'Any'], ['living', 'Spoken today'], ['endangered', 'Endangered'], ['extinct', 'No longer spoken']])}</select></label>
    <label>Coverage here<select id="depth">${options([['', 'Any'], ['sketch', 'Grammar sketch'], ['profile', 'Profile only']])}</select></label></div>
  <div id="map"></div>${legend()}<p class="meta" id="count"></p>
  <div class="scroll"><table class="stack" id="list"><thead><tr><th>Language</th><th>Branch</th><th>Where</th><th>When</th><th>Status</th><th>Here</th></tr></thead><tbody></tbody></table></div>
  <p class="note">Positions, names, codes, endangerment and classification come from Glottolog 5.4 (CC BY 4.0). A point marks a centre, not the whole area. Jewish Neo-Aramaic languages are placed in Israel, where most speakers now live.</p></div>`;
  const draw = () => {
    const s = norm(f.q);
    const ls = DB.languages.filter(l => (!s || norm(l.name + ' ' + (l.iso || '') + ' ' + l.dialects.join(' ')).includes(s)) && (!f.branch || l.branch === f.branch) && (!f.depth || l.depth === f.depth)
      && (!f.status || (f.status === 'living' ? l.living : f.status === 'extinct' ? !l.living : l.aes > 1 && l.aes < 6)));
    $('#map', el).innerHTML = mapSvg(dots(ls));
    $('#count', el).textContent = `${ls.length} of ${DB.languages.length} languages`;
    $('#list tbody', el).innerHTML = ls.map(l => `<tr><td><a href="#lang-${l.id}"><b>${esc(l.short)}</b></a>${l.iso ? ` <span class="meta">${l.iso}</span>` : ''}</td><td data-l="Branch">${branchTag(l)}</td><td data-l="Where">${esc(countries(l))}</td><td data-l="When">${esc(spanText(l))}</td><td data-l="Status">${esc(status(l))}</td><td data-l="Here">${l.depth === 'sketch' ? 'Grammar sketch' : 'Profile'}</td></tr>`).join('') || `<tr><td colspan="6" class="empty">No language matches these filters.</td></tr>`;
  };
  for (const k of Object.keys(f)) $('#' + k, el).addEventListener('input', e => { f[k] = e.target.value; draw(); });
  draw();
}

function dataPanels(l) {
  const out = [];
  const paras = PARADIGMS.filter(p => p.rows[l.id]);
  if (paras.length) out.push(`<h2>Paradigms</h2><p>Forms for ${esc(l.short)} from the <a href="#paradigms">paradigm comparer</a>.</p>` + paras.map(p => `<h4>${esc(p.name)}</h4><div class="scroll"><table><tbody>${p.slots.map((s, i) => `<tr><th>${esc(s)}</th><td class="f">${esc(p.rows[l.id][i])}</td></tr>`).join('')}</tbody></table></div>`).join(''));
  const texts = TEXTS.filter(t => t.lang === l.id);
  if (texts.length) out.push(`<h2>Texts</h2><ul>${texts.map(t => `<li><a href="#text-${t.id}">${esc(t.title)}</a> <span class="meta">${esc(t.date)}</span></li>`).join('')}</ul>`);
  const inv = DB.phonemes.filter(p => p.glottocode === l.id);
  if (inv.length) out.push(`<h2>Sound inventory</h2>${inv.slice(0, 2).map(p => `<p class="meta">${p.c.length} consonants, ${p.v.length} vowels. Source: PHOIBLE inventory ${p.id} (${esc(p.src)})${/^https:/.test(p.url) ? `, <a href="${esc(p.url)}" target="_blank" rel="noopener">original</a>` : ''}.</p><div class="seg-list">${p.c.concat(p.v).map(s => `<span>${esc(s)}</span>`).join('')}</div>`).join('')}<p><a href="#inventories">Compare inventories</a></p>`);
  const wi = DB.wordlist.languages.findIndex(x => x.glottocode === l.id);
  if (wi >= 0) { const fs = DB.wordlist.forms.filter(x => x[0] === wi).slice(0, 24); out.push(`<h2>Basic words</h2><p class="meta">From Kitchen et al. 2009, in the source’s broad phonetic notation.</p><p>${fs.map(x => `${esc(DB.wordlist.concepts[x[1]].name.toLowerCase())} <i class="f">${esc(x[2])}</i>`).join(' · ')} … <a href="#wordlist">full word list</a></p>`); }
  const ti = DB.typology.languages.findIndex(x => x.id === l.id);
  if (ti >= 0) { const n = DB.typology.features.filter(x => x.v[ti] && x.v[ti] !== '?').length; out.push(`<h2>Grammar features</h2><p>Grambank codes ${n} structural features for ${esc(l.short)}. <a href="#typology">Open the feature table</a>.</p>`); }
  return out.join('');
}

export async function language(el, id) {
  const l = L[id]; id = l?.id;
  if (!l) { el.innerHTML = `<div class="band"><h1>Language not found</h1><p><a href="#languages">Back to the atlas</a></p></div>`; return; }
  await need('map', 'phonemes', 'wordlist', 'typology');
  const g = GRAMMARS[id], p = PROFILES[id];
  const facts = [['Branch', branchTag(l)], ['Classification', 'Semitic › ' + l.path.map(x => esc(x[1])).join(' › ')], g?.endonym && g.endonym !== 'unknown' ? ['Own name', `<i class="f">${esc(g.endonym)}</i>`] : null,
    ['Where', esc(g?.where || countries(l) || 'unknown')], l.span ? ['When', esc(spanText(l)) + (l.living ? '' : ' (dates of the written record)')] : null, g ? ['Written in', esc(g.scripts.join(', '))] : null,
    ['Status', esc(status(l)) + ' <span class="meta">(Glottolog AES)</span>'], l.med != null ? ['Best description', esc(MED[l.med])] : null,
    ['Codes', `${l.iso ? `ISO 639-3 <a href="https://iso639-3.sil.org/code/${l.iso}" target="_blank" rel="noopener">${l.iso}</a> · ` : ''}Glottolog <a href="https://glottolog.org/resource/languoid/id/${l.id}" target="_blank" rel="noopener">${l.id}</a>`]].filter(Boolean);
  const sibs = DB.languages.filter(x => x.id !== id && x.path.length && x.path.at(-1)?.[0] === l.path.at(-1)?.[0]).slice(0, 12);
  el.innerHTML = `<div class="band">${crumbs(['Atlas', 'languages'], [l.short])}
  <div class="two"><div><h1>${esc(l.short)}</h1><p class="lede">${rich(l.blurb)}</p>
    <p><span class="badge">${g ? 'Grammar sketch' : 'Profile'}</span> <span class="meta">${g ? 'This page has a written sketch in five or so sections. It is an introduction, not a full grammar: follow the references for depth.' : 'This language has a short profile so far. The references below lead to full descriptions.'}</span></p>
    <div class="row">${g ? `<a class="btn primary" href="#study-${id}">Study this language</a>` : ''}<a class="btn" href="#compare" id="cmp">Compare with another language</a></div></div>
  <div>${l.lat != null ? mapSvg(dots(DB.languages.filter(x => x.branch === l.branch), id), [l.lon - 22, Math.min(l.lat + 14, 46), l.lon + 22, Math.max(l.lat - 14, -4)], `Where ${l.short} is spoken`) : ''}
    <div class="scroll"><table><tbody>${facts.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</tbody></table></div></div></div>
  ${g ? g.s.map(([t, b, a]) => `<h2>${esc(t)}</h2><p>${rich(b)}</p>${adv(`<p>${rich(a)}</p>`)}`).join('') : `<h2>Profile</h2>${adv(`<p>${rich(p[3])}</p>`)}<p class="beg-only note">Switch to Advanced at the top for the technical notes.</p>`}
  ${l.dialects.length ? `<h2>Varieties</h2><p>${l.dialects.length} named varieties in Glottolog: ${l.dialects.map(esc).join(', ')}.</p>` : ''}
  ${sibs.length ? `<h2>Closest relatives</h2><p>${sibs.map(x => rich(`[[l:${x.id}]]`)).join(', ')}. <a href="#tree">See the tree</a>.</p>` : ''}
  ${dataPanels(l)}
  <h2>References</h2>${g ? `<p>Works this sketch relies on and recommends:</p>${refList(g.refs)}` : ''}<div id="refs"><p class="loading">Loading the bibliography…</p></div></div>`;
  $('#cmp', el).onclick = () => { handoff.compare = id; };
  need('bibliography').then(() => {
    if (!el.isConnected) return;
    const rs = DB.bibliography.filter(b => b[7].includes(id)), rank = b => Math.min(...b[6].map(t => ({ grammar: 0, grammar_sketch: 1, dictionary: 2 }[t] ?? 5)), 9);
    const top = rs.filter(b => !g || !g.refs.includes(b[0])).sort((a, b) => rank(a) - rank(b) || String(b[2]).localeCompare(String(a[2]))).slice(0, g ? 5 : 8);
    $('#refs', el).innerHTML = rs.length ? `<p>${g ? 'More from the' : 'From the'} bibliography (${rs.length} entries for this language):</p>${top.map(b => refHtml(b)).join('')}<p style="margin-top:12px"><a class="btn" href="#bibliography" id="allrefs">All ${rs.length} references</a></p>` : '<p class="note">Glottolog’s reference list has no entry coded for this language.</p>';
    const a = $('#allrefs', el); if (a) a.onclick = () => { handoff.bibLang = id; };
  });
}

export async function timeline(el) {
  const T0 = -2600, T1 = YEAR, pct = y => ((Math.max(y, T0) - T0) / (T1 - T0) * 100).toFixed(2);
  const ticks = [-2500, -2000, -1500, -1000, -500, 1, 500, 1000, 1500, 2000];
  el.innerHTML = `<div class="band">${crumbs(['Timeline'])}<h1>4,500 years of written Semitic</h1>
  <p class="lede">Each bar runs from the first to the last written record of a language, or to today if it is still spoken. The spoken history is always longer than the written one.</p>
  <div class="scroll"><div class="tl" style="min-width:720px;--tick:${(500 / (T1 - T0) * 100).toFixed(3)}%">
  <div class="axis">${ticks.map(t => `<span style="left:${pct(t)}%">${t < 0 ? -t + ' BCE' : t === 1 ? '1 CE' : t}</span>`).join('')}</div>
  <h4>Events</h4><div class="r"><a>Milestones</a><div class="track">${EVENTS.map(([y, t]) => `<span class="pop-link" tabindex="0" data-pop="x:" data-html="${esc(`<b>${esc(year(y))}</b><br>${esc(t)}`)}" style="position:absolute;left:${pct(y)}%;top:-3px;margin-left:-6px;border:0;line-height:0"><svg viewBox="0 0 12 20" width="12" height="20"><path d="M6 1l5 9-5 9-5-9z" fill="var(--accent)"/></svg></span>`).join('')}</div></div>
  ${BRANCH_ORDER.map(b => { const ls = DB.languages.filter(l => l.branch === b && l.span).sort((x, y) => x.span[0] - y.span[0]); return ls.length ? `<h4 data-b="${b}"><span class="dot"></span>${BRANCH[b]}</h4>` + ls.map(l => `<div class="r" data-b="${b}"><a href="#lang-${l.id}" data-pop="l:${l.id}">${esc(l.short)}</a><div class="track"><div class="bar" style="left:${pct(l.span[0])}%;width:${(pct(Math.min(l.span[1], T1)) - pct(l.span[0])).toFixed(2)}%" title="${esc(spanText(l))}"></div></div></div>`).join('') : ''; }).join('')}
  </div></div>
  <p class="note">Dates are rounded and, for spoken languages without an old literature, mark the first substantial records by outsiders. Diamonds are milestones: hover or tap them.</p></div>`;
}

export async function coverage(el) {
  await need('phonemes', 'wordlist', 'typology', 'bibliography');
  const has = { inv: new Set(DB.phonemes.map(p => p.glottocode)), wl: new Set(DB.wordlist.languages.map(x => x.glottocode)), ty: new Set(DB.typology.languages.map(x => x.id)), tx: new Set(TEXTS.map(t => t.lang)) };
  const refs = {}; for (const b of DB.bibliography) for (const i of b[7]) refs[i] = (refs[i] || 0) + 1;
  const y = v => v ? '●' : '';
  el.innerHTML = `<div class="band">${crumbs(['Coverage'])}<h1>What exists for each language</h1>
  <p class="lede">A first version cannot hold a full grammar of 96 languages. This table shows what each page contains today, so you know where the site is thin.</p>
  <ul><li><b>Sketch</b>: an introduction written for this site, in beginner and advanced layers, with references.</li><li><b>Profile</b>: two short paragraphs and a reading list.</li><li>The other columns show which open datasets include the language.</li></ul>
  <div class="scroll"><table><thead><tr><th>Language</th><th>Branch</th><th>Text here</th><th>Paradigms</th><th>Texts</th><th>Word list</th><th>Sounds</th><th>Features</th><th>References</th></tr></thead><tbody>
  ${[...DB.languages].sort((a, b) => BRANCH_ORDER.indexOf(a.branch) - BRANCH_ORDER.indexOf(b.branch) || a.name.localeCompare(b.name)).map(l => `<tr><td><a href="#lang-${l.id}">${esc(l.short)}</a></td><td>${branchTag(l)}</td><td>${l.depth === 'sketch' ? '<b>Sketch</b>' : 'Profile'}</td><td>${PARADIGMS.filter(p => p.rows[l.id]).length || ''}</td><td>${y(has.tx.has(l.id))}</td><td>${y(has.wl.has(l.id))}</td><td>${y(has.inv.has(l.id))}</td><td>${y(has.ty.has(l.id))}</td><td>${refs[l.id] || 0}</td></tr>`).join('')}
  </tbody></table></div></div>`;
}
