import { $, $$, esc, norm, rich, adv, crumbs, options, refList } from '../core.js';
import { COGNATES, COG_LANGS, FIELDS, SOUNDS } from '../../content/sounds.js';
import { consonants, trace } from './sounds.js';

export async function cognates(el, arg) {
  const f = { q: '', field: '', sound: '' }; let open = COGNATES.some(c => c.id === arg) ? arg : null;
  el.innerHTML = `<div class="band">${crumbs(['Cognate database'])}<h1>Cognates: words that share an ancestor</h1>
  <p class="lede">${COGNATES.length} word families, each with its reconstructed Proto-Semitic form and its descendants in seven languages. Click a row to see the sound changes at work.</p>
  <div class="toolbar"><label>Search<input type="search" id="q" placeholder="water, kalb, š-m-ʕ …"></label>
    <label>Topic<select id="field">${options([['', 'All topics'], ...Object.entries(FIELDS)])}</select></label>
    <label class="adv">Contains the sound<select id="sound">${options([['', 'Any'], ...SOUNDS.map(s => [s[0], '*' + s[0]])])}</select></label><span class="meta" id="n"></span>
    <span style="flex:1"></span><button type="button" class="small" id="copy">Copy table as text</button></div>
  <div id="open"></div>
  <div class="scroll"><table id="t"><thead><tr><th>Meaning</th><th>Proto-Semitic</th>${COG_LANGS.map(([, n, id]) => `<th><a href="#lang-${id}" data-pop="l:${id}">${n}</a></th>`).join('')}</tr></thead><tbody></tbody></table></div>
  <p class="note">A dash means no secure cognate is given here, not that the language lacks a word. Akkadian is cited in its dictionary form, verbs in the third person masculine singular past (Akkadian in the infinitive). Hebrew is Biblical, Arabic Classical, Mehri as spoken in Oman. Sources: the etymological dictionaries listed below; this table is a teaching selection, not a new etymological dictionary.</p>
  ${refList(['hvw:MilitarevKogan:Semitic', 'dv:Leslau:Comparative', 'hv:Kogan:Proto-Semitic', 'hvw:Kogan:Semitic:2015', 'd:Johnstone:Mehri', 'd:Black:Akkadian', 'd:delOlmo:Ugaritic'])}</div>`;
  const rows = () => { const s = norm(f.q); return COGNATES.filter(c => (!f.field || c.field === f.field) && (!f.sound || consonants(c.ps).includes(f.sound)) && (!s || norm([c.gloss, c.ps, ...Object.values(c.r)].join(' ')).includes(s))); };
  const draw = () => {
    const rs = rows();
    $('#n', el).textContent = `${rs.length} of ${COGNATES.length}`;
    $('#t tbody', el).innerHTML = rs.map(c => `<tr data-id="${c.id}" style="cursor:pointer"${c.id === open ? ' class="hl"' : ''}><td><b>${esc(c.gloss)}</b></td><td class="f">*${esc(c.ps)}</td>${COG_LANGS.map(([k]) => `<td class="f">${esc(c.r[k] || '–')}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="9" class="empty">No word family matches. Try an English meaning or part of a word.</td></tr>`;
    const c = COGNATES.find(x => x.id === open);
    $('#open', el).innerHTML = c ? `<div class="card" style="margin-bottom:16px"><div class="row"><h3 style="margin:0;flex:1"><i class="f">*${esc(c.ps)}</i> “${esc(c.gloss)}” <span class="tag">${FIELDS[c.field]}</span></h3><button type="button" class="small" id="shut">Close</button></div>
      ${c.note ? `<p style="color:inherit;margin:8px 0">${rich(c.note)}</p>` : ''}${trace(c)}<p class="meta" style="margin-top:8px">Link to this entry: <a href="#cog-${c.id}">#cog-${c.id}</a> · <a href="#sounds">Open the sound explorer</a></p></div>` : '';
  };
  el.addEventListener('click', e => {
    if (e.target.closest('a,[data-sound]') && !e.target.closest('#shut')) return;
    if (e.target.closest('#shut')) { open = null; draw(); return; }
    if (e.target.closest('#copy')) { const t = ['Meaning\tProto-Semitic\t' + COG_LANGS.map(x => x[1]).join('\t'), ...rows().map(c => [c.gloss, '*' + c.ps, ...COG_LANGS.map(([k]) => c.r[k] || '')].join('\t'))].join('\n'); navigator.clipboard?.writeText(t).then(() => (e.target.textContent = 'Copied'), () => (e.target.textContent = 'Copy not allowed here')); return; }
    const tr = e.target.closest('tr[data-id]'); if (tr) { open = tr.dataset.id; draw(); $('#open', el).scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  });
  for (const k of Object.keys(f)) $('#' + k, el).addEventListener('input', e => { f[k] = e.target.value; draw(); });
  draw(); if (open) setTimeout(() => $('#open', el).scrollIntoView({ block: 'start' }), 0);
  addEventListener('claude:export', e => e.detail?.setRows?.('#t', rows().map(c => ({ Meaning: c.gloss, 'Proto-Semitic': '*' + c.ps, ...Object.fromEntries(COG_LANGS.map(([k, n]) => [n, c.r[k] || ''])) }))), { once: true });
}
