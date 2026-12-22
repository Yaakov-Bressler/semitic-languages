// Shared helpers: DOM, storage, data loading, the small markup language used in content/, and pop-ups.
import { GLOSSARY } from '../content/glossary.js';
import { GRAMMARS } from '../content/grammars.js';
import { PROFILES } from '../content/profiles.js';
import { COGNATES, COG_LANGS } from '../content/sounds.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ʾʿʔʕ’'`*-]/g, '').toLowerCase();
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const YEAR = new Date().getFullYear();
export const year = y => y < 0 ? `${-y} BCE` : `${y} CE`;
export const spanText = l => !l.span ? '' : l.span[1] >= YEAR - 1 ? `since about ${year(l.span[0])}` : `${year(l.span[0])} to ${year(l.span[1])}`;

export const store = {
  get(k, d) { try { const v = localStorage.getItem('semitic:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('semitic:' + k, JSON.stringify(v)); } catch { /* storage may be unavailable */ } },
};
export const state = { level: store.get('level', 'b') };

// ---- data ---------------------------------------------------------------
export const DB = {};
export const handoff = {}; // lets one page pre-set a filter on the next
const pending = {};
export function need(...names) {
  return Promise.all(names.map(n => DB[n] ? DB[n] : (pending[n] ??= fetch(`data/${n}.json`).then(r => {
    if (!r.ok) throw new Error(`Could not load data/${n}.json (${r.status})`);
    return r.json();
  }).then(j => (DB[n] = j)))));
}
export const L = {}; // glottocode -> language
export const BRANCH = {
  east: 'East Semitic', can: 'Canaanite', ugar: 'Ugaritic', aram: 'Aramaic', arab: 'Arabic and North Arabian',
  say: 'Ancient South Arabian', eth: 'Ethiosemitic', msa: 'Modern South Arabian', uncl: 'Unclassified',
};
export const BRANCH_ORDER = ['east', 'ugar', 'can', 'aram', 'arab', 'say', 'eth', 'msa', 'uncl'];
export const AES = [, 'not endangered', 'threatened', 'shifting', 'moribund', 'nearly extinct', 'extinct'];
export const MED = ['long grammar (300+ pages)', 'grammar', 'grammar sketch', 'phonology or texts only', 'wordlist or less'];
export async function init() {
  await need('languages', 'cited');
  for (const l of DB.languages) {
    const g = GRAMMARS[l.id], p = PROFILES[l.id];
    l.short = l.name.replace(/ \(.*\)$/, '');
    l.span = g ? g.span : p ? [p[0], p[1]] : null;
    l.living = l.aes !== 6;
    l.blurb = g ? g.intro : p ? p[2] : '';
    l.depth = g ? 'sketch' : 'profile';
    L[l.id] = l;
    for (const a of l.alias || []) Object.defineProperty(L, a, { value: l }); // dialect codes used by a dataset
  }
}
export const langName = id => L[id]?.short ?? id;

// ---- citations ----------------------------------------------------------
const surname = a => (a.includes(',') ? a.split(',')[0] : a.trim().split(' ').pop()).trim();
export function shortCite(b) {
  const au = b[1].split(' and ').map(surname).filter(Boolean);
  const who = au.length > 2 ? `${au[0]} et al.` : au.join(' & ');
  return `${who || 'Anonymous'} ${b[2]}`.trim();
}
export function fullCite(b) {
  const where = [b[5], b[4]].filter(Boolean).join(': ');
  return `${b[1] || 'Anonymous'}. ${b[2]}. ${b[3]}.${where ? ' ' + where + '.' : ''}`;
}
export const refUrl = b => b[8] ? `https://glottolog.org/resource/reference/id/${b[8]}` : null;
export function refHtml(b, { copy = true } = {}) {
  const where = [b[5], b[4]].filter(Boolean).join(': ');
  return `<div class="ref"><span>${esc(b[1] || 'Anonymous')}. ${esc(b[2])}. </span><span class="t">${esc(b[3])}.</span> <span>${esc(where)}${where ? '.' : ''}</span>
    <div class="row">${(b[6] || []).map(t => `<span class="badge">${esc(t.replace(/_/g, ' '))}</span>`).join('')}
    ${refUrl(b) ? `<a class="meta" href="${refUrl(b)}" target="_blank" rel="noopener">Glottolog record</a>` : ''}
    ${copy ? `<button class="small" data-copy="${esc(fullCite(b))}">Copy citation</button>` : ''}</div></div>`;
}
export const refList = keys => keys.map(k => DB.cited[k] ? refHtml([k, ...DB.cited[k]]) : '').join('');

// ---- markup -------------------------------------------------------------
export const ROUTE_TITLES = {};
export const PAGES_HINT = ROUTE_TITLES; // route -> lower-case page title, filled in by app.js
function linkFor(kind, id, label) {
  const e = esc;
  if (kind === 'l') return `<a class="pop-link k" href="#lang-${e(id)}" data-pop="l:${e(id)}">${label || e(langName(id))}</a>`;
  if (kind === 't') return `<a class="pop-link" href="#term-${e(id)}" data-pop="t:${e(id)}">${label || e(GLOSSARY[id]?.[0].toLowerCase() ?? id)}</a>`;
  if (kind === 'c') { const c = COGNATES.find(x => x.id === id); return `<a class="pop-link k" href="#cog-${e(id)}" data-pop="c:${e(id)}">${label || '“' + e(c?.gloss ?? id) + '”'}</a>`; }
  if (kind === 'r') { const b = DB.cited?.[id]; return `<a class="pop-link k" href="#bibliography" data-pop="r:${e(id)}">${label || e(b ? shortCite([id, ...b]) : id)}</a>`; }
  if (kind === 'w') return `<a href="#${e(id)}">${label || e(ROUTE_TITLES[id] ?? id)}</a>`;
  return label;
}
/** Inline markup: *form*, **bold**, [[kind:id|label]]. Input is escaped first. */
export function rich(s) {
  const links = [];
  s = String(s ?? '').replace(/\[\[(\w):([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, k, id, lab) => { links.push([k, id, lab]); return `\u0001${links.length - 1}\u0001`; });
  s = esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*([^*\s](?:[^*]*?[^*\s])?)\*(?![\p{L}\p{M}])/gu, '<i class="f">$1</i>');
  return s.replace(/\u0001(\d+)\u0001/g, (m, i) => { const [k, id, lab] = links[i]; return linkFor(k, id, lab ? rich(lab) : ''); });
}
/** Block markup: paragraphs, "## headings", "- lists" and "| tables |". Accepts a string or an array of blocks. */
export function block(src) {
  const out = [];
  for (const part of [].concat(src)) {
    const lines = String(part).split('\n');
    if (lines[0].startsWith('## ')) { out.push(`<h3>${rich(lines[0].slice(3))}</h3>`); continue; }
    if (lines.every(l => l.startsWith('- '))) { out.push(`<ul>${lines.map(l => `<li>${rich(l.slice(2))}</li>`).join('')}</ul>`); continue; }
    const t0 = lines.findIndex(l => l.startsWith('|'));
    if (t0 >= 0) {
      if (t0 > 0) out.push(`<p>${lines.slice(0, t0).map(rich).join('<br>')}</p>`);
      const rows = lines.slice(t0).filter(l => !/^\|[-| ]+\|$/.test(l)).map(l => l.replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
      out.push(`<div class="scroll"><table><thead><tr>${rows[0].map(c => `<th>${rich(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="f"' : ''}>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    out.push(`<p>${lines.map(rich).join('<br>')}</p>`);
  }
  return out.join('');
}
export const adv = html => html ? `<div class="adv adv-box">${html}</div>` : '';
export const crumbs = (...c) => `<div class="crumbs"><a href="#home">Home</a>${c.map(([t, h]) => ` › ${h ? `<a href="#${h}">${esc(t)}</a>` : esc(t)}`).join('')}</div>`;
export const branchTag = l => `<span class="tag" data-b="${l.branch}"><span class="dot"></span> ${esc(BRANCH[l.branch])}</span>`;
export const options = (list, sel) => list.map(([v, t]) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(t)}</option>`).join('');

// ---- pop-ups ------------------------------------------------------------
const POPS = {
  t: id => { const g = GLOSSARY[id]; return g && `<h4>${esc(g[0])}</h4><p>${rich(g[1])}</p>${state.level === 'a' && g[2] ? `<p class="meta">${rich(g[2])}</p>` : ''}<a class="more" href="#term-${id}">Open in the glossary</a>`; },
  l: id => { const l = L[id]; return l && `<h4>${esc(l.short)}</h4><div class="meta" data-b="${l.branch}"><span class="dot"></span> ${esc(BRANCH[l.branch])} · ${l.living ? 'spoken today' : 'no longer spoken'}</div><p>${rich(l.blurb)}</p><a class="more" href="#lang-${id}">Open the language page</a>`; },
  c: id => { const c = COGNATES.find(x => x.id === id); return c && `<h4><i class="f">*${esc(c.ps)}</i> “${esc(c.gloss)}”</h4><p>${COG_LANGS.filter(([k]) => c.r[k]).map(([k, n]) => `${esc(n)} <i class="f">${esc(c.r[k])}</i>`).join(' · ')}</p>${c.note ? `<p class="meta">${rich(c.note)}</p>` : ''}<a class="more" href="#cog-${id}">Open in the cognate database</a>`; },
  r: id => { const b = DB.cited?.[id]; return b && `<p>${esc(fullCite([id, ...b]))}</p>${b[7] ? `<a class="more" href="https://glottolog.org/resource/reference/id/${b[7]}" target="_blank" rel="noopener">Glottolog record</a>` : ''}`; },
  x: (id, el) => el.dataset.html, // free-form pop-up supplied by a view (already escaped there)
};
let popEl, popFor, timer;
function showPop(el) {
  const [k, ...rest] = el.dataset.pop.split(':'); const html = POPS[k]?.(rest.join(':'), el);
  if (!html) return;
  popEl.innerHTML = html; popEl.hidden = false; popFor = el;
  const r = el.getBoundingClientRect(), w = popEl.offsetWidth, h = popEl.offsetHeight;
  let x = r.left + scrollX + r.width / 2 - w / 2; x = Math.max(scrollX + 12, Math.min(x, scrollX + document.documentElement.clientWidth - w - 12));
  let y = r.bottom + scrollY + 8; if (r.bottom + h + 16 > innerHeight && r.top - h - 8 > 0) y = r.top + scrollY - h - 8;
  popEl.style.left = x + 'px'; popEl.style.top = y + 'px';
}
export function hidePop() { if (popEl) { popEl.hidden = true; popFor = null; } }
export function initPops() {
  popEl = $('#pop');
  const hover = matchMedia('(hover:hover)').matches;
  document.addEventListener('mouseover', e => { if (!hover) return; const el = e.target.closest?.('[data-pop]'); clearTimeout(timer); if (el) timer = setTimeout(() => showPop(el), 180); else if (!e.target.closest?.('#pop')) timer = setTimeout(hidePop, 250); });
  document.addEventListener('focusin', e => { const el = e.target.closest?.('[data-pop]'); if (el && hover) showPop(el); });
  document.addEventListener('click', e => {
    const el = e.target.closest?.('[data-pop]');
    if (el && popFor !== el && !(hover && el.tagName.toUpperCase() === 'A')) { e.preventDefault(); showPop(el); return; }
    if (!e.target.closest?.('#pop') || e.target.closest?.('a')) hidePop();
    const c = e.target.closest?.('[data-copy]');
    if (c) navigator.clipboard?.writeText(c.dataset.copy).then(() => { const t = c.textContent; c.textContent = 'Copied'; setTimeout(() => (c.textContent = t), 1200); }).catch(() => { c.textContent = 'Copy not allowed here'; });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hidePop(); });
  addEventListener('hashchange', hidePop);
}
/** A span with a custom pop-up; `html` must already be safe. */
export const popSpan = (inner, html, cls = '') => `<span class="pop-link ${cls}" tabindex="0" data-pop="x:" data-html="${esc(html)}">${inner}</span>`;
