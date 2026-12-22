// Practice tools: script trainer, vocabulary trainer, grammar drill and phrasebook.
import { $, $$, esc, norm, rich, adv, crumbs, options, store, state, shuffle, pick, L, handoff, langName } from '../core.js';
import { ALPHABETS, VOWEL_SIGNS } from '../../content/practice.js';
import { PHRASES, PHRASE_LANGS, NUMBERS } from '../../content/phrases.js';
import { SCRIPTS, LETTERS } from '../../content/scripts.js';
import { COGNATES, COG_LANGS, FIELDS } from '../../content/sounds.js';
import { PARADIGMS, PARA_NAMES } from '../../content/paradigms.js';

const uniq = a => [...new Set(a)];
const sample = (pool, n, not) => shuffle(uniq(pool).filter(x => x !== not)).slice(0, n);

// ---- speech: uses a voice installed on the reader's device, if there is one
const synth = typeof speechSynthesis !== 'undefined' ? speechSynthesis : null;
const voiceFor = code => synth?.getVoices().find(v => v.lang.toLowerCase().startsWith(code));
export const canSpeak = code => !!(code && voiceFor(code));
export function speak(text, code) { const v = voiceFor(code); if (!v) return; synth.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/[…?؟]/g, ' ')); u.voice = v; u.lang = v.lang; u.rate = .85; synth.speak(u); }
const listenBtn = (text, code) => canSpeak(code) ? `<button type="button" class="small" data-say="${esc(text)}" data-voice="${code}" aria-label="Listen">▶ Listen</button>` : '';
function wireSpeech(el, redraw) {
  el.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say, b.dataset.voice); });
  if (synth && !synth.getVoices().length) synth.addEventListener?.('voiceschanged', () => el.isConnected && redraw(), { once: true });
}

// ---- scripts that have no modern word list are built from the letter tables
const S = Object.fromEntries(SCRIPTS.map(s => [s.id, s]));
const ancient = (id, name, note, keys, names = {}) => ({ id, name, cls: S[id].cls, dir: S[id].dir, note, words: [],
  letters: keys.map(k => [S[id].map[k], names[k] || '', k, '']) });
const OLD = Object.fromEntries(LETTERS.map(([k, n, pic]) => [k, `${n} (${pic})`]));
const ALL = [...ALPHABETS,
  ancient('phoenician', 'Phoenician', 'The alphabet of the Phoenician cities, in use from about 1050 BCE: twenty-two consonants, written right to left. Greek, Latin, Hebrew and Arabic letters all descend from it. The names are the reconstructed old ones, with the picture each letter began as.', LETTERS.map(l => l[0]), OLD),
  ancient('ugaritic', 'Ugaritic', 'A cuneiform alphabet of thirty signs pressed into clay at Ugarit about 1300 BCE, written left to right. Three signs write the glottal stop with a following a, i or u.', ['ʾ', 'b', 'g', 'ḫ', 'd', 'h', 'w', 'z', 'ḥ', 'ṭ', 'y', 'k', 'š', 'l', 'm', 'ḏ', 'n', 'ẓ', 's', 'ʿ', 'p', 'ṣ', 'q', 'r', 'ṯ', 'ġ', 't', 'ʾi', 'ʾu'], { 'ʾ': 'ʾa' }),
  ancient('sabaic', 'Ancient South Arabian', 'The monumental script of the kingdoms of ancient Yemen: twenty-nine consonants, one for every consonant of Proto-Semitic. The Ethiopic script grew out of it.', Object.keys(S.sabaic.map)),
];
const A = Object.fromEntries(ALL.map(a => [a.id, a]));
const ZWJ = '\u200d';

export async function letters(el) {
  let a = A[handoff.script] || A[store.get('trainer-script', 'hebrew')] || ALL[0]; delete handoff.script;
  let tab = 'chart', q = null, dir = 'see', seen = {}, spell = null, li = 0, hideModel = false, stats = { right: 0, total: 0 };
  const tabs = () => [['chart', 'Letters'], ['quiz', 'Letter quiz'], ...(a.words.length ? [['read', 'Read words'], ['spell', 'Spell words']] : []), ['trace', 'Tracing pad'],
    ...(a.orders ? [['grid', 'Syllable grid']] : []), ...(a.joins ? [['forms', 'Letter shapes']] : []), ...(VOWEL_SIGNS[a.id] ? [['vowels', 'Vowel signs']] : [])];
  // every askable sign: for Ethiopic each consonant in each of its seven shapes
  const signs = () => a.orders ? a.letters.flatMap(l => a.orders.map((v, i) => [String.fromCodePoint(l[0].codePointAt(0) + i), l[2] + v])) : a.letters.map(l => [l[0], l[2]]);
  const mastery = () => store.get('letters-' + a.id, {});
  const G = (g, size = 34) => `<span class="sc-${a.cls}" dir="${a.dir}" style="font-size:${size}px;font-style:normal;line-height:1.5">${esc(g)}</span>`;
  el.innerHTML = `<div class="band">${crumbs(['Script trainer'])}<h1>Script trainer</h1>
  <p class="lede">Learn to read and write a Semitic script step by step: meet the letters, quiz yourself, read real words, spell them, and trace the shapes with your finger or mouse.</p>
  <div class="toolbar"><label>Script<select id="script">${options(ALL.map(x => [x.id, x.name]), a.id)}</select></label><span class="meta" id="prog" aria-live="polite"></span></div>
  <p class="note" id="about"></p><div class="row" id="tabs" role="tablist" style="margin:12px 0 16px"></div><div id="out"></div></div>`;
  const out = $('#out', el);
  const newQuiz = () => {
    const all = signs(), m = mastery(), weak = all.filter(s => (m[s[0]] || 0) < 3), s = pick(weak.length && Math.random() < .8 ? weak : all);
    q = dir === 'see' ? { show: G(s[0], 84), opts: shuffle([s[1], ...sample(all.map(x => x[1]), 3, s[1])]), ans: s[1], sign: s[0], glyphs: false }
      : { show: `<span class="f" style="font-size:54px">${esc(s[1])}</span>`, opts: shuffle([s[0], ...sample(all.filter(x => x[1] !== s[1]).map(x => x[0]), 3, s[0])]), ans: s[0], sign: s[0], glyphs: true };
  };
  const newRead = () => { const w = pick(a.words.filter(x => x !== q?.w)); q = { w, show: G(w[0], 64), opts: shuffle([w[1], ...sample(a.words.map(x => x[1]), 3, w[1])]), ans: w[1], glyphs: false }; };
  const newSpell = () => { const w = pick(a.words.filter(x => x !== spell?.w)), chars = [...w[0]], extra = sample(a.words.flatMap(x => [...x[0]]).filter(c => !chars.includes(c)), 2); spell = { w, chars, tiles: shuffle([...chars, ...extra]).map((c, i) => ({ c, i, used: false })), got: [], wrong: 0, done: false }; };
  const quizHtml = (title, sub) => `<div class="q"><p class="meta" style="margin:0">${title}</p><div style="text-align:center;margin:8px 0 4px">${q.show}</div>
    <div class="opts">${q.opts.map(o => `<button type="button" class="${q.glyphs ? '' : 'plain'}" data-o="${esc(o)}" ${q.glyphs ? 'style="font-style:normal"' : ''}>${q.glyphs ? G(o, 40) : `<span class="f" style="font-size:22px">${esc(o)}</span>`}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>
    <p class="note" style="margin-top:8px">${sub} <span id="sc">${stats.total ? `${stats.right} of ${stats.total} right this session.` : ''}</span></p>`;
  const prog = () => { const all = signs(), m = mastery(), n = all.filter(s => (m[s[0]] || 0) >= 3).length; $('#prog', el).textContent = `${n} of ${all.length} signs learned (three right answers each)`; };
  const draw = () => {
    $('#about', el).innerHTML = esc(a.note) + (a.lang ? ` <a href="#lang-${a.lang}">About ${esc(langName(a.lang))}</a>.` : '');
    if (!tabs().some(t => t[0] === tab)) tab = 'chart';
    $('#tabs', el).innerHTML = tabs().map(([k, t]) => `<button type="button" role="tab" data-tab="${k}" aria-pressed="${k === tab}">${t}</button>`).join('');
    prog();
    if (tab === 'chart') {
      const m = mastery(), l = a.letters[li] || a.letters[0], ex = a.words.filter(w => [...w[0]].some(c => (a.finals?.[c] || (a.orders ? String.fromCodePoint(c.codePointAt(0) - c.codePointAt(0) % 8) : c)) === l[0])).slice(0, 3);
      out.innerHTML = `<div class="two"><div class="lgrid">${a.letters.map((x, i) => `<button type="button" data-li="${i}" aria-pressed="${i === li}" class="${(m[x[0]] || 0) >= 3 ? 'known' : ''}">${G(x[0], 30)}<small>${esc(x[2])}</small></button>`).join('')}</div>
      <div class="card" style="align-self:start;position:sticky;top:8px"><div class="row" style="gap:18px">${G(l[0], 96)}<div><h3 style="margin:0">${esc(l[1] || 'Sign for ' + l[2])}</h3><p style="color:var(--ink);font-size:18px">Sound: <i class="f">${esc(l[2])}</i></p></div></div>
        ${l[3] ? `<p style="color:var(--ink);margin-top:8px">${esc(l[3])}</p>` : ''}
        ${a.orders ? `<p style="margin-top:8px">Seven shapes: ${a.orders.map((v, i) => `${G(String.fromCodePoint(l[0].codePointAt(0) + i), 26)} <i class="f">${esc(l[2] + v)}</i>`).join(' · ')}</p>` : ''}
        ${a.joins && !a.nonjoin.includes(l[0]) ? `<p style="margin-top:8px">Alone ${G(l[0], 28)} · start ${G(l[0] + ZWJ, 28)} · middle ${G(ZWJ + l[0] + ZWJ, 28)} · end ${G(ZWJ + l[0], 28)}</p>` : a.joins ? `<p style="margin-top:8px">This letter never joins to the letter after it.</p>` : ''}
        ${ex.length ? `<p style="margin-top:8px">In words: ${ex.map(w => `${G(w[0], 26)} <i class="f">${esc(w[1])}</i> “${esc(w[2])}”`).join(' · ')}</p>` : ''}
        <p style="margin-top:12px"><button type="button" data-tab="trace">Trace this letter</button></p></div></div>
      <p class="note" style="margin-top:10px">A green edge marks a letter you have answered correctly three times in the quiz.</p>`;
    } else if (tab === 'quiz') {
      if (!q || q.w) newQuiz();
      out.innerHTML = `<div class="toolbar"><div class="seg" role="group" aria-label="Direction"><button type="button" data-dir="see" aria-pressed="${dir === 'see'}">See the sign, choose the sound</button><button type="button" data-dir="hear" aria-pressed="${dir === 'hear'}">See the sound, choose the sign</button></div></div>` + quizHtml(dir === 'see' ? 'Which sound does this sign write?' : 'Which sign writes this sound?', 'Signs you have not yet learned come up more often.');
    } else if (tab === 'read') {
      if (!q || !q.w) newRead();
      out.innerHTML = quizHtml('How is this word read?', a.dir === 'rtl' ? 'Read from right to left. Vowels are mostly not written, so use the consonants to decide.' : 'Read from left to right.');
    } else if (tab === 'spell') {
      if (!spell) newSpell(); const s = spell;
      out.innerHTML = `<div class="q"><p class="meta" style="margin:0">Tap the letters in the order they are written${a.dir === 'rtl' ? ' (the first letter is the one on the right)' : ''}.</p>
        <p style="font-size:22px;max-width:none;margin:8px 0"><i class="f">${esc(s.w[1])}</i> “${esc(s.w[2])}”</p>
        <div class="orig sc-${a.cls}" dir="${a.dir}" style="min-height:1.8em;border-bottom:2px dashed var(--line);font-size:44px">${esc(s.got.join(''))}${s.done ? '' : '<span style="opacity:.25">▯</span>'}</div>
        <div class="row" style="margin-top:14px;justify-content:center" dir="${a.dir}">${s.tiles.map(t => `<button type="button" data-tile="${t.i}"${t.used ? ' disabled' : ''} style="min-width:56px;min-height:56px;justify-content:center;font-style:normal">${G(t.c, 32)}</button>`).join('')}</div>
        <div class="fb" aria-live="polite">${s.done ? `<p style="max-width:none"><b>${s.wrong ? 'Done.' : 'Perfect.'}</b> ${G(s.w[0], 30)} is <i class="f">${esc(s.w[1])}</i>, “${esc(s.w[2])}”. ${listenBtn(s.w[0], a.voice)}</p><button type="button" class="primary" id="nextspell">Next word</button>` : s.msg || ''}</div></div>
        <p class="note" style="margin-top:8px">Two of the tiles do not belong to the word.${a.finals ? ' Hebrew uses a special shape for k, m, n, p and ṣ at the end of a word.' : ''}</p>`;
    } else if (tab === 'trace') {
      const l = a.letters[li] || a.letters[0];
      out.innerHTML = `<div class="row" style="align-items:flex-start;gap:24px"><div><canvas id="pad" width="640" height="640" style="width:min(320px,82vw);height:min(320px,82vw);border:1px solid var(--line);border-radius:12px;background:var(--raise);touch-action:none;cursor:crosshair" aria-label="Drawing area for the letter ${esc(l[1] || l[2])}"></canvas>
        <div class="row" style="margin-top:10px"><button type="button" id="tprev" aria-label="Previous letter">←</button><button type="button" id="tclear">Clear</button><button type="button" id="tnext" aria-label="Next letter">→</button><label class="in" style="font:14px var(--sans)"><input type="checkbox" id="thide"${hideModel ? ' checked' : ''}> Hide the model</label></div></div>
        <div style="flex:1;min-width:220px"><h3 style="margin-top:0">${esc(l[1] || 'Sign for ' + l[2])} <span style="font-weight:400">· <i class="f">${esc(l[2])}</i></span></h3><p>${esc(l[3] || '')}</p>
        <p>Draw over the grey model. When it feels natural, hide the model and write the letter from memory.</p>
        <p class="note">${a.dir === 'rtl' ? 'This script runs from right to left, and most strokes are drawn in that direction too.' : 'This script runs from left to right.'} The pad does not judge your writing; it is for your hand to learn the shape.</p></div></div>`;
      pad(l[0]);
    } else if (tab === 'grid') {
      out.innerHTML = `<p>Read across a row to see how one consonant changes with its vowel. The changes follow patterns: the second shape usually adds a stroke at the right, the fourth lengthens a leg.</p>
      <div class="scroll"><table class="fidel"><thead><tr><th></th>${a.orders.map((v, i) => `<th><i class="f">${v}</i><br><small class="meta">${i + 1}</small></th>`).join('')}</tr></thead><tbody>
      ${a.letters.map(l => `<tr><th><i class="f">${esc(l[2])}</i></th>${a.orders.map((v, i) => `<td title="${esc(l[2] + v)}">${G(String.fromCodePoint(l[0].codePointAt(0) + i), 28)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="note">The vowel ä is the a of “about” said clearly; ə is a very short, neutral vowel, and the sixth shape also writes a consonant with no vowel at all.</p>`;
    } else if (tab === 'forms') {
      out.innerHTML = `<p>Joined scripts give each letter up to four shapes. Learn the alone shape first: the others are the same letter with its tail cut off or a joining stroke added.</p>
      <div class="scroll"><table><thead><tr><th>Letter</th><th>Sound</th><th>Alone</th><th>End</th><th>Middle</th><th>Start</th></tr></thead><tbody>
      ${a.letters.map(l => { const nj = a.nonjoin.includes(l[0]); return `<tr><th>${esc(l[1])}</th><td class="f">${esc(l[2])}</td><td>${G(l[0], 30)}</td><td>${G(ZWJ + l[0], 30)}</td><td>${nj ? '<span class="muted">–</span>' : G(ZWJ + l[0] + ZWJ, 30)}</td><td>${nj ? '<span class="muted">–</span>' : G(l[0] + ZWJ, 30)}</td></tr>`; }).join('')}</tbody></table></div>
      <p class="note">A dash means the letter does not join to the one after it, so it has no start or middle shape and the next letter begins afresh.</p>`;
    } else if (tab === 'vowels') {
      const v = VOWEL_SIGNS[a.id];
      out.innerHTML = `<p>${esc(v.intro)}</p><div class="scroll"><table style="max-width:640px"><thead><tr><th>Written</th><th>Name</th><th>Sound</th></tr></thead><tbody>${v.rows.map(r => `<tr><td>${G(r[0], 40)}</td><td class="f">${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></div>`;
    }
  };
  // tracing pad
  function pad(glyph) {
    const c = $('#pad', el), x = c.getContext('2d'), fam = getComputedStyle(c).color;
    const model = () => { x.clearRect(0, 0, 640, 640); x.strokeStyle = 'rgba(128,128,128,.25)'; x.lineWidth = 2; x.setLineDash([8, 8]); x.beginPath(); x.moveTo(0, 320); x.lineTo(640, 320); x.moveTo(320, 0); x.lineTo(320, 640); x.stroke(); x.setLineDash([]);
      if (!hideModel) { const f = getComputedStyle($('.sc-' + a.cls, el) || document.body).fontFamily; x.font = `400px ${f}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = 'rgba(128,128,128,.28)'; const m = x.measureText(glyph); x.fillText(glyph, 320, 320 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); } };
    const span = Object.assign(document.createElement('span'), { className: 'sc-' + a.cls, textContent: glyph, hidden: true }); c.after(span);
    document.fonts.load(`40px ${getComputedStyle(span).fontFamily}`, glyph).then(model, model); model();
    let down = false; const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 640 / r.width, (e.clientY - r.top) * 640 / r.height]; };
    c.onpointerdown = e => { down = true; c.setPointerCapture(e.pointerId); x.strokeStyle = fam || '#222'; x.lineWidth = 16; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(...pos(e)); x.lineTo(...pos(e)); x.stroke(); };
    c.onpointermove = e => { if (down) { x.lineTo(...pos(e)); x.stroke(); } };
    c.onpointerup = c.onpointercancel = () => (down = false);
    $('#tclear', el).onclick = model;
  }
  el.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.tab) { tab = t.dataset.tab; q = null; draw(); }
    else if (t.dataset.li) { li = +t.dataset.li; draw(); }
    else if (t.dataset.dir) { dir = t.dataset.dir; newQuiz(); draw(); }
    else if (t.id === 'tprev' || t.id === 'tnext') { li = (li + (t.id === 'tnext' ? 1 : a.letters.length - 1)) % a.letters.length; draw(); }
    else if (t.id === 'next') { tab === 'read' ? newRead() : newQuiz(); draw(); }
    else if (t.id === 'nextspell') { newSpell(); draw(); }
    else if (t.dataset.tile && spell && !spell.done) {
      const tile = spell.tiles[spell.tiles.findIndex(x => x.i === +t.dataset.tile)], want = spell.chars[spell.got.length];
      if (tile.c === want) { tile.used = true; spell.got.push(tile.c); spell.msg = ''; spell.done = spell.got.length === spell.chars.length; }
      else { spell.wrong++; spell.msg = `<p style="max-width:none">Not that one. ${spell.wrong > 1 ? `The next letter writes the sound after <i class="f">${esc(spell.got.length ? 'what you have so far' : 'the start')}</i>; look at the transliteration again.` : 'Try another.'}</p>`; }
      draw();
    } else if (t.dataset.o != null && q && !q.done && t.closest('.opts')) {
      q.done = true; const ok = t.dataset.o === q.ans; stats.total++; if (ok) stats.right++;
      if (tab === 'quiz') { const m = mastery(); m[q.sign] = ok ? (m[q.sign] || 0) + 1 : 0; store.set('letters-' + a.id, m); prog(); }
      $$('.opts button', el).forEach(b => { b.disabled = true; if (b.dataset.o === q.ans) b.classList.add('right'); else if (b === t) b.classList.add('wrong'); });
      $('.fb', el).innerHTML = `<p style="max-width:none"><b>${ok ? 'Right.' : 'Not this time.'}</b> ${q.w ? `${G(q.w[0], 28)} is <i class="f">${esc(q.w[1])}</i>, “${esc(q.w[2])}”. ${listenBtn(q.w[0], a.voice)}` : `${G(q.sign, 28)} writes <i class="f">${esc(signs().find(s => s[0] === q.sign)[1])}</i>.`}</p><button type="button" class="primary" id="next">Next</button>`;
      $('#sc', el).textContent = `${stats.right} of ${stats.total} right this session.`; $('#next', el).focus({ preventScroll: true });
    }
  });
  el.addEventListener('change', e => { if (e.target.id === 'thide') { hideModel = e.target.checked; draw(); } });
  $('#script', el).onchange = e => { a = A[e.target.value]; store.set('trainer-script', a.id); li = 0; q = null; spell = null; stats = { right: 0, total: 0 }; draw(); };
  wireSpeech(el, draw); draw();
}

// ------------------------------------------------------------------ vocabulary trainer
const WEIGHT = [8, 5, 3, 2, 1], BOXES = ['New', 'Learning', 'Familiar', 'Solid', 'Mastered'];
export async function vocab(el) {
  let lang = COG_LANGS.find(l => l[2] === handoff.vocabLang || l[0] === store.get('vocab-lang', 'ar')) || COG_LANGS[4]; delete handoff.vocabLang;
  let mode = store.get('vocab-mode', 'choose'), field = '', card = null, last = null, dirn = 'to';
  el.innerHTML = `<div class="band">${crumbs(['Vocabulary trainer'])}<h1>Vocabulary trainer</h1>
  <p class="lede">Learn the core vocabulary of one language: about a hundred of the oldest and commonest words. Words you miss return sooner; words you know move up through five boxes until they are mastered.</p>
  <div class="toolbar"><label>Language<select id="lang">${options(COG_LANGS.map(l => [l[0], l[1] === 'Hebrew' ? 'Biblical Hebrew' : l[1] === 'Arabic' ? 'Classical Arabic' : l[1]]), lang[0])}</select></label>
    <label>Topic<select id="field">${options([['', 'All topics'], ...Object.entries(FIELDS)])}</select></label>
    <label>Exercise<select id="mode">${options([['choose', 'Choose the answer'], ['type', 'Type the word'], ['browse', 'Browse the list']], mode)}</select></label></div>
  <div class="boxes" id="boxes" aria-live="polite"></div><div id="out" style="margin-top:14px"></div>
  <p class="note" style="margin-top:14px">Words are cited as in the <a href="#cognates">cognate database</a>: Akkadian in its dictionary form, verbs in the “he did” form (Akkadian in the infinitive). Progress is kept in this browser. <button type="button" class="small" id="reset">Start this language again</button></p></div>`;
  const key = () => 'vocab-' + lang[0], boxes = () => store.get(key(), {});
  const pool = () => COGNATES.filter(c => c.r[lang[0]] && (!field || c.field === field));
  const others = c => COG_LANGS.filter(l => l[0] !== lang[0] && c.r[l[0]]).slice(0, 4).map(l => `${l[1]} <i class="f">${esc(c.r[l[0]])}</i>`).join(' · ');
  const next = () => { const b = boxes(), p = pool().filter(c => c !== last); if (!p.length) { card = null; return; } let t = p.reduce((s, c) => s + WEIGHT[b[c.id] || 0], 0) * Math.random(); card = p.find(c => (t -= WEIGHT[b[c.id] || 0]) <= 0) || p[0]; last = card; dirn = Math.random() < .5 ? 'to' : 'from'; card.done = false; };
  const drawBoxes = () => { const b = boxes(), p = pool(), n = [0, 0, 0, 0, 0]; p.forEach(c => n[b[c.id] || 0]++);
    $('#boxes', el).innerHTML = BOXES.map((t, i) => `<div><b>${n[i]}</b><span>${t}</span><i style="height:${p.length ? n[i] / p.length * 100 : 0}%"></i></div>`).join(''); };
  const draw = () => {
    drawBoxes(); const out = $('#out', el), W = c => c.r[lang[0]];
    if (mode === 'browse') { const b = boxes(); out.innerHTML = `<div class="scroll"><table><thead><tr><th>Meaning</th><th>${esc(lang[1])}</th><th>Proto-Semitic</th><th>Box</th></tr></thead><tbody>${pool().map(c => `<tr><td>${esc(c.gloss)}</td><td class="f" style="font-size:19px">${esc(W(c))}</td><td class="f muted"><a href="#cog-${c.id}" data-pop="c:${c.id}">*${esc(c.ps)}</a></td><td><span class="badge">${BOXES[b[c.id] || 0]}</span></td></tr>`).join('')}</tbody></table></div>`; return; }
    if (!card) next(); if (!card) { out.innerHTML = `<p class="empty">No words in this topic for ${esc(lang[1])}.</p>`; return; }
    const c = card, p = pool();
    if (mode === 'type') out.innerHTML = `<div class="q"><p class="meta" style="margin:0">Type the ${esc(lang[1])} word</p><p style="font-size:26px;max-width:none;margin:8px 0">“${esc(c.gloss)}”</p>
      <form id="f" class="row"><input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" style="font:italic 22px var(--serif);flex:1;min-width:180px" aria-label="Your answer"><button class="primary">Check</button><button type="button" id="skip">Show me</button></form>
      <p class="meta" style="margin-top:6px">Accents and special letters are not required: “salam” is accepted for <i class="f">šalām</i>.</p><div class="fb" aria-live="polite"></div></div>`;
    else { const to = dirn === 'to', ans = to ? c.gloss : W(c), opts = shuffle([ans, ...sample(p.map(x => to ? x.gloss : W(x)), 3, ans)]);
      out.innerHTML = `<div class="q"><p class="meta" style="margin:0">${to ? `What does this ${esc(lang[1])} word mean?` : `Which is the ${esc(lang[1])} word?`}</p><p style="max-width:none;margin:8px 0;text-align:center">${to ? `<i class="f" style="font-size:44px">${esc(W(c))}</i>` : `<span style="font-size:28px">“${esc(c.gloss)}”</span>`}</p>
      <div class="opts">${opts.map(o => `<button type="button" class="${to ? 'plain' : ''}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>`; card.ans = ans; }
    $('#ans', el)?.focus({ preventScroll: true });
  };
  const settle = ok => { const c = card, b = boxes(); c.done = true; b[c.id] = ok ? Math.min(4, (b[c.id] || 0) + 1) : 0; store.set(key(), b); drawBoxes();
    $('.fb', el).innerHTML = `<p style="max-width:none;margin-top:10px"><b>${ok ? 'Right.' : 'Not yet.'}</b> <i class="f" style="font-size:22px">${esc(c.r[lang[0]])}</i> “${esc(c.gloss)}”, from Proto-Semitic <a href="#cog-${c.id}" data-pop="c:${c.id}"><i class="f">*${esc(c.ps)}</i></a>.<br><span class="meta">Its relatives: ${others(c)}</span></p><button type="button" class="primary" id="next">Next word</button>`;
    $('#next', el).focus({ preventScroll: true }); };
  el.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return;
    if (t.id === 'next') { next(); draw(); } else if (t.id === 'skip' && !card.done) settle(false);
    else if (t.id === 'reset') { store.set(key(), {}); next(); draw(); }
    else if (t.dataset.o != null && card && !card.done && t.closest('.opts')) { const ok = t.dataset.o === card.ans; $$('.opts button', el).forEach(b => { b.disabled = true; if (b.dataset.o === card.ans) b.classList.add('right'); else if (b === t) b.classList.add('wrong'); }); settle(ok); } });
  el.addEventListener('submit', e => { e.preventDefault(); if (!card || card.done) return; const v = norm($('#ans', el).value.trim()); if (!v) return; const ok = card.r[lang[0]].split(/[,/]/).some(x => norm(x.trim()) === v); $('#ans', el).disabled = true; settle(ok); });
  $('#lang', el).onchange = e => { lang = COG_LANGS.find(l => l[0] === e.target.value); store.set('vocab-lang', lang[0]); next(); draw(); };
  $('#field', el).onchange = e => { field = e.target.value; next(); draw(); };
  $('#mode', el).onchange = e => { mode = e.target.value; store.set('vocab-mode', mode); next(); draw(); };
  next(); draw();
}

// ------------------------------------------------------------------ grammar drill
const blank = v => !v || v === '–' || v === '?' || v === '-';
export async function drill(el) {
  const langs = Object.keys(PARA_NAMES).filter(k => k !== 'ps');
  let lang = langs.includes(handoff.drillLang) ? handoff.drillLang : store.get('drill-lang', 'stan1318'); delete handoff.drillLang; if (!langs.includes(lang)) lang = 'stan1318';
  let pid = '', q = null, stats = { right: 0, total: 0, streak: 0 }, miss = {};
  el.innerHTML = `<div class="band">${crumbs(['Grammar drill'])}<h1>Grammar drill</h1>
  <p class="lede">Pronouns, verb endings, possessives and numbers are the skeleton of a language. Pick a language and drill them until they come without thinking. Forms you get wrong come back.</p>
  <div class="toolbar"><label>Language<select id="lang">${options(langs.map(k => [k, PARA_NAMES[k]]), lang)}</select></label><label>What to practise<select id="p"></select></label><span class="meta" id="sc" aria-live="polite"></span></div>
  <div id="out"></div><details style="margin-top:16px" id="tablebox"><summary><b>Show the full table for this language</b></summary><div id="table"></div></details>
  <p class="note" style="margin-top:12px">Forms come from the <a href="#paradigms">paradigm comparer</a>, where you can see them beside their relatives. Verb tables use the model root each grammar tradition prefers.</p></div>`;
  const ps = () => PARADIGMS.filter(p => p.rows[lang] && p.rows[lang].filter(v => !blank(v)).length >= 4);
  const make = () => {
    const list = ps().filter(p => !pid || p.id === pid); if (!list.length) { q = null; return; }
    const cells = list.flatMap(p => p.rows[lang].map((v, i) => ({ p, i, v })).filter(c => !blank(c.v)));
    const weighted = cells.flatMap(c => Array(1 + 3 * (miss[c.p.id + c.i] || 0)).fill(c));
    let c; do c = pick(weighted); while (q && cells.length > 1 && c.p === q.p && c.i === q.i);
    const rev = Math.random() < .35, row = c.p.rows[lang];
    q = rev ? { ...c, rev, ans: c.p.slots[c.i], opts: shuffle([c.p.slots[c.i], ...sample(c.p.slots.filter((s, j) => row[j] !== c.v), 3, c.p.slots[c.i])]) }
      : { ...c, rev, ans: c.v, opts: shuffle([c.v, ...sample(row.filter(v => !blank(v)), 3, c.v)]) };
  };
  const draw = () => {
    $('#p', el).innerHTML = options([['', 'Everything'], ...ps().map(p => [p.id, p.name])], pid);
    $('#sc', el).textContent = stats.total ? `${stats.right} of ${stats.total} right · streak ${stats.streak}` : '';
    $('#table', el).innerHTML = ps().filter(p => !pid || p.id === pid).map(p => `<h4>${esc(p.name)}</h4><div class="scroll"><table style="max-width:560px"><tbody>${p.slots.map((s, i) => `<tr><th>${esc(s)}</th><td class="f" style="font-size:19px">${esc(p.rows[lang][i])}</td><td class="f muted">${p.rows.ps ? '*' + esc(p.rows.ps[i]) : ''}</td></tr>`).join('')}</tbody></table></div>`).join('');
    if (!q) { $('#out', el).innerHTML = `<p class="empty">No table of this kind for ${esc(PARA_NAMES[lang])}.</p>`; return; }
    $('#out', el).innerHTML = `<div class="q"><p class="meta" style="margin:0">${esc(PARA_NAMES[lang])} · ${esc(q.p.name)}</p>
      <p style="max-width:none;margin:10px 0;text-align:center">${q.rev ? `<i class="f" style="font-size:40px">${esc(q.v)}</i><br><span class="meta">Which form is this?</span>` : `<span style="font-size:26px">${esc(q.p.slots[q.i])}</span><br><span class="meta">Choose the ${esc(PARA_NAMES[lang])} form</span>`}</p>
      <div class="opts">${q.opts.map(o => `<button type="button" class="${q.rev ? 'plain' : ''}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>`;
  };
  el.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return;
    if (t.id === 'next') { make(); draw(); return; }
    if (t.dataset.o == null || !q || q.done || !t.closest('.opts')) return;
    q.done = true; const ok = t.dataset.o === q.ans, k = q.p.id + q.i; stats.total++; if (ok) { stats.right++; stats.streak++; miss[k] = Math.max(0, (miss[k] || 0) - 1); } else { stats.streak = 0; miss[k] = (miss[k] || 0) + 1; }
    $$('.opts button', el).forEach(b => { b.disabled = true; if (b.dataset.o === q.ans) b.classList.add('right'); else if (b === t) b.classList.add('wrong'); });
    $('.fb', el).innerHTML = `<p style="max-width:none"><b>${ok ? 'Right.' : 'Not this time.'}</b> ${esc(q.p.slots[q.i])}: <i class="f" style="font-size:21px">${esc(q.v)}</i>${q.p.rows.ps && !blank(q.p.rows.ps[q.i]) ? `, from Proto-Semitic <i class="f">*${esc(q.p.rows.ps[q.i])}</i>` : ''}.</p><button type="button" class="primary" id="next">Next</button>`;
    $('#sc', el).textContent = `${stats.right} of ${stats.total} right · streak ${stats.streak}`; $('#next', el).focus({ preventScroll: true }); });
  $('#lang', el).onchange = e => { lang = e.target.value; store.set('drill-lang', lang); pid = ''; make(); draw(); };
  $('#p', el).onchange = e => { pid = e.target.value; make(); draw(); };
  make(); draw();
}

// ------------------------------------------------------------------ phrasebook
export async function phrases(el) {
  let on = new Set(store.get('phrase-langs', ['ar', 'he', 'am'])), topic = '', quiz = null, mode = 'list', ql = [...on][0] || 'ar';
  const topics = uniq(PHRASES.map(p => p.topic)), PL = Object.fromEntries(PHRASE_LANGS.map(l => [l.id, l]));
  const native = (l, t, size = 24) => `<span class="${l.cls ? 'sc-' + l.cls : 'f'}" dir="${l.dir}" lang="${l.voice}" style="font-size:${size}px;font-style:normal">${esc(t)}</span>`;
  el.innerHTML = `<div class="band">${crumbs(['Phrasebook'])}<h1>Phrasebook</h1>
  <p class="lede">Twenty everyday phrases and the numbers one to ten in five living Semitic languages, side by side. Seeing them together is the quickest way to feel how close the languages are, and where each has gone its own way.</p>
  <div class="toolbar"><div><span class="meta" style="display:block;font-size:14px">Languages</span><div class="row" id="langs"></div></div>
    <label>Topic<select id="topic">${options([['', 'All topics'], ...topics.map(t => [t, t]), ['Numbers', 'Numbers 1 to 10']])}</select></label>
    <div class="seg" role="group" aria-label="View" style="align-self:end"><button type="button" data-mode="list">Read</button><button type="button" data-mode="quiz">Quiz me</button></div></div>
  <div id="out"></div>
  <p class="note" style="margin-top:14px">“Listen” appears when your device has a voice for the language; it is a computer voice and not a model of good pronunciation. The second line of each phrase is a guide to pronunciation. Greetings differ by region and by who is speaking to whom: forms marked “to a man” change for a woman as the notes say. The Amharic and Tigrinya phrases follow standard phrasebooks and have not been checked by a native speaker. To look up other words, use the <a href="#translate">translator</a>; for real conversation you need a course or a teacher.</p></div>`;
  const shown = () => PHRASE_LANGS.filter(l => on.has(l.id));
  const newQuiz = () => { const l = PL[ql] || shown()[0]; if (!l) { quiz = null; return; } const p = pick(PHRASES.filter(x => x !== quiz?.p)); quiz = { p, l, opts: shuffle([p.en, ...sample(PHRASES.map(x => x.en), 3, p.en)]), done: false }; };
  const draw = () => {
    $('#langs', el).innerHTML = PHRASE_LANGS.map(l => `<button type="button" class="small" data-l="${l.id}" aria-pressed="${on.has(l.id)}">${esc(l.name.replace(/ \(.*/, ''))}</button>`).join('');
    $$('[data-mode]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    const out = $('#out', el), ls = shown();
    if (!ls.length) { out.innerHTML = `<p class="empty">Choose at least one language.</p>`; return; }
    if (mode === 'quiz') {
      if (!quiz || !on.has(quiz.l.id)) { ql = ls[0].id; newQuiz(); }
      const { p, l } = quiz;
      out.innerHTML = `<div class="toolbar"><label>Quiz me in<select id="ql">${options(ls.map(x => [x.id, x.name]), l.id)}</select></label></div>
      <div class="q"><p class="meta" style="margin:0">${esc(l.name)}: what does this mean?</p><p style="text-align:center;max-width:none;margin:10px 0">${native(l, p[l.id][0], 40)}<br><i class="f" style="font-size:20px">${esc(p[l.id][1])}</i> ${listenBtn(p[l.id][0], l.voice)}</p>
      <div class="opts">${quiz.opts.map(o => `<button type="button" class="plain" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>`;
      return;
    }
    if (topic === 'Numbers') { out.innerHTML = `<div class="scroll"><table><thead><tr><th></th>${ls.map(l => `<th><a href="#lang-${l.lang}" data-pop="l:${l.lang}">${esc(l.name)}</a></th>`).join('')}</tr></thead><tbody>
      ${NUMBERS.ar.map((_, i) => `<tr><th style="font-size:18px">${i + 1}</th>${ls.map(l => `<td>${native(l, NUMBERS[l.id][i][0], 22)}<br><i class="f">${esc(NUMBERS[l.id][i][1])}</i> ${listenBtn(NUMBERS[l.id][i][0], l.voice)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      ${adv(`<p>${rich('The numerals are among the most stable words in the family; only “one” and “two” vary much. Hebrew counts with the short forms shown, Arabic with the forms in *-a*. For the older languages see the numerals in the [[w:paradigms|paradigm comparer]], and try [[w:seminar|seminar task 5]] on the word for “six”.')}</p>`)}`; return; }
    out.innerHTML = PHRASES.filter(p => !topic || p.topic === topic).map(p => `<section class="card" style="margin-bottom:12px"><div class="row"><h3 style="margin:0;flex:1">${esc(p.en)}</h3><span class="badge">${esc(p.topic)}</span></div>
      <div class="phr">${ls.map(l => `<div><small class="meta">${esc(l.name.replace(/ \(.*/, ''))}</small>${native(l, p[l.id][0], 26)}<i class="f">${esc(p[l.id][1])}</i>${listenBtn(p[l.id][0], l.voice)}${p[l.id][2] ? `<small>${rich(p[l.id][2])}</small>` : ''}</div>`).join('')}</div>
      ${p.note ? `<p style="margin-top:10px;color:var(--ink);font-size:16px">${rich(p.note)}</p>` : ''}</section>`).join('');
  };
  el.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.l) { on.has(t.dataset.l) ? on.delete(t.dataset.l) : on.add(t.dataset.l); store.set('phrase-langs', [...on]); draw(); }
    else if (t.dataset.mode) { mode = t.dataset.mode; if (mode === 'quiz') newQuiz(); draw(); }
    else if (t.id === 'next') { newQuiz(); draw(); }
    else if (t.dataset.o != null && quiz && !quiz.done && t.closest('.opts')) { quiz.done = true; const ok = t.dataset.o === quiz.p.en; $$('.opts button', el).forEach(b => { b.disabled = true; if (b.dataset.o === quiz.p.en) b.classList.add('right'); else if (b === t) b.classList.add('wrong'); });
      $('.fb', el).innerHTML = `<p style="max-width:none"><b>${ok ? 'Right.' : 'Not this time.'}</b> “${esc(quiz.p.en)}”. ${rich(quiz.p[quiz.l.id][2] || '')}</p><button type="button" class="primary" id="next">Next phrase</button>`; $('#next', el).focus({ preventScroll: true }); } });
  el.addEventListener('change', e => { if (e.target.id === 'ql') { ql = e.target.value; newQuiz(); draw(); } });
  $('#topic', el).onchange = e => { topic = e.target.value; mode = 'list'; draw(); };
  wireSpeech(el, draw); draw();
}
