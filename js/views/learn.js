import { $, $$, esc, rich, block, adv, crumbs, refList, store, state, shuffle, PAGES_HINT } from '../core.js';
import { LESSONS, SEMINAR } from '../../content/lessons.js';
import { SOUNDS, COGNATES } from '../../content/sounds.js';
import { GLOSSARY } from '../../content/glossary.js';
import { SCRIPTS, LETTERS } from '../../content/scripts.js';

const progress = () => store.get('lessons', {});

export async function learn(el) {
  const p = progress(), done = LESSONS.filter((_, i) => p[i + 1] != null).length, next = LESSONS.findIndex((_, i) => p[i + 1] == null);
  el.innerHTML = `<div class="band">${crumbs(['Learning path'])}<h1>The learning path</h1>
  <p class="lede">Eight short lessons that take you from “what is a Semitic language?” to reading a family tree critically. Each one ends with something to try and three questions. No knowledge of any of the languages is needed.</p>
  <div class="bars" style="max-width:520px;margin-bottom:6px"><div class="r" style="grid-template-columns:1fr 90px"><span style="background:var(--surface);border-radius:4px"><span class="b" style="display:block;width:${done / LESSONS.length * 100}%;border-radius:4px"></span></span><span>${done} of ${LESSONS.length} done</span></div></div>
  <p>${done === LESSONS.length ? 'You have finished the path. Try the <a href="#reconstruct">reconstruction lab</a>, or switch to Advanced and open the <a href="#seminar">seminar tasks</a>.' : `<a class="btn primary" href="#lesson-${next + 1}">${done ? 'Continue with' : 'Start with'} lesson ${next + 1}</a>`}</p>
  <ol class="steps" style="max-width:820px">${LESSONS.map((l, i) => `<li${p[i + 1] != null ? ' class="done"' : ''}><div style="flex:1"><a href="#lesson-${i + 1}">${esc(l.title)}</a><p>${esc(l.sum)}</p></div><span class="meta" style="white-space:nowrap">${p[i + 1] != null ? `quiz ${p[i + 1]}/3` : `${l.time} min`}</span></li>`).join('')}</ol>
  <h2>Keep practising</h2><div class="grid"><a class="card" href="#flashcards"><h3>Flashcards</h3><p>Symbols, letters, cognates and terms, with the ones you miss coming back more often.</p></a>
  <a class="card" href="#reconstruct"><h3>Reconstruction lab</h3><p>Endless questions generated from the sound laws.</p></a><a class="card" href="#glossary"><h3>Glossary</h3><p>Every technical term on the site in plain words.</p></a>
  <a class="card" href="#seminar"><h3>Seminar tasks</h3><p>Eight research exercises for students who want to argue with the data.</p></a></div>
  <p class="note" style="margin-top:14px">Progress is stored only in this browser. <button type="button" class="small" id="reset">Reset my progress</button></p></div>`;
  $('#reset', el).onclick = () => { store.set('lessons', {}); learn(el); };
}

export async function lesson(el, arg) {
  const n = Math.min(LESSONS.length, Math.max(1, parseInt(arg) || 1)), l = LESSONS[n - 1];
  const answers = l.quiz.map(() => null);
  el.innerHTML = `<div class="band">${crumbs(['Learning path', 'learn'], [`Lesson ${n}`])}<p class="meta" style="margin:0">Lesson ${n} of ${LESSONS.length} · about ${l.time} minutes</p><h1>${esc(l.title)}</h1>
  <div class="prose">${block(l.body)}</div>
  <div class="card" style="max-width:760px;margin:20px 0;border-inline-start:5px solid var(--accent)"><h3>Try it</h3><p style="color:var(--ink);font-size:17px">${esc(l.tryIt[1])}</p><p style="margin-top:10px"><a class="btn primary" href="#${l.tryIt[0]}">Open the ${esc(PAGES_HINT[l.tryIt[0]] || l.tryIt[0])}</a></p></div>
  <h2>Check yourself</h2><div id="quiz" style="display:grid;gap:14px">${l.quiz.map(([q, opts], i) => `<div class="q" data-i="${i}"><p style="max-width:none"><b>${i + 1}.</b> ${rich(q)}</p><div class="opts">${opts.map((o, j) => `<button type="button" class="plain" data-j="${j}">${rich(o)}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>`).join('')}</div>
  <div id="result" style="margin-top:16px" aria-live="polite"></div>
  <div class="row" style="margin-top:22px">${n > 1 ? `<a class="btn" href="#lesson-${n - 1}">← Lesson ${n - 1}</a>` : ''}<a class="btn" href="#learn">All lessons</a>${n < LESSONS.length ? `<a class="btn" href="#lesson-${n + 1}">Lesson ${n + 1}: ${esc(LESSONS[n].title)} →</a>` : ''}</div></div>`;
  $('#quiz', el).onclick = e => {
    const b = e.target.closest('.opts button'); if (!b) return; const box = b.closest('.q'), i = +box.dataset.i; if (answers[i] != null) return;
    const [, , right, why] = l.quiz[i], j = +b.dataset.j; answers[i] = j === right;
    $$('.opts button', box).forEach((x, k) => { x.disabled = true; if (k === right) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
    $('.fb', box).innerHTML = `<b>${j === right ? 'Right.' : 'Not quite.'}</b> ${rich(why)}`;
    if (answers.every(a => a != null)) {
      const score = answers.filter(Boolean).length, p = progress(); p[n] = Math.max(p[n] ?? 0, score); store.set('lessons', p);
      $('#result', el).innerHTML = `<div class="card" style="max-width:760px"><h3>${score} of 3. ${score === 3 ? 'Well done.' : score === 2 ? 'Nearly there.' : 'Worth another read.'}</h3><p style="color:var(--ink)">Lesson ${n} is marked as done.${n < LESSONS.length ? ` Next: <a href="#lesson-${n + 1}">${esc(LESSONS[n].title)}</a>.` : ' That was the last lesson. <a href="#learn">See your progress</a>.'}</p></div>`;
    }
  };
}

// ---------------------------------------------------------------- flashcards
const S = Object.fromEntries(SCRIPTS.map(s => [s.id, s]));
const DECKS = {
  symbols: ['Sound symbols', 'What does this symbol stand for?', () => SOUNDS.map(s => ({ id: s[0], front: `<span class="f">*${s[0]}</span>`, back: `${rich(s[4])}<small>${esc(s[1])} ${esc(s[2])}</small>` }))],
  heb_ar: ['Hebrew to Arabic cognates', 'What is the Arabic cognate?', () => COGNATES.filter(c => c.r.heb && c.r.ar).map(c => ({ id: c.id, front: `<span class="f">${esc(c.r.heb)}</span><small>Hebrew “${esc(c.gloss)}”</small>`, back: `<span class="f">${esc(c.r.ar)}</span><small>Arabic · Proto-Semitic *${esc(c.ps)}</small>` }))],
  akk_gz: ['Akkadian to Geʿez cognates', 'What is the Geʿez cognate?', () => COGNATES.filter(c => c.r.akk && c.r.gz).map(c => ({ id: c.id, front: `<span class="f">${esc(c.r.akk)}</span><small>Akkadian “${esc(c.gloss)}”</small>`, back: `<span class="f">${esc(c.r.gz)}</span><small>Geʿez · Proto-Semitic *${esc(c.ps)}</small>` }))],
  proto: ['Proto-Semitic vocabulary', 'What does it mean?', () => COGNATES.map(c => ({ id: c.id, front: `<span class="f">*${esc(c.ps)}</span>`, back: `<span style="font-style:normal">${esc(c.gloss)}</span><small>${esc(Object.values(c.r).filter(Boolean).slice(0, 3).join(' · '))}</small>` }))],
  phoenician: ['Phoenician letters', 'Which letter is this?', () => LETTERS.map(([k, name, pic, latin]) => ({ id: k, front: `<span class="sc-phoe" style="font-style:normal">${S.phoenician.map[k]}</span>`, back: `<span class="f">${k}</span><small>${esc(name)} · ${esc(pic)}${latin ? ' · Latin ' + esc(latin) : ''}</small>` }))],
  hebrew: ['Hebrew letters', 'Which sound?', () => LETTERS.map(([k, name]) => ({ id: k, front: `<span class="sc-heb" style="font-style:normal">${S.hebrew.map[k]}</span>`, back: `<span class="f">${k}</span><small>${esc(name)}</small>` }))],
  arabic: ['Arabic letters', 'Which sound?', () => Object.entries(S.arabic.map).filter(([k]) => k !== 'ś').map(([k, g]) => ({ id: k, front: `<span class="sc-arab" style="font-style:normal">${g}</span>`, back: `<span class="f">${k === 'g' ? 'j (from *g)' : k === 'p' ? 'f (from *p)' : k}</span>` }))],
  ugaritic: ['Ugaritic cuneiform', 'Which sound?', () => Object.entries(S.ugaritic.map).filter(([k]) => !['ś', 'ḍ'].includes(k)).map(([k, g]) => ({ id: k, front: `<span class="sc-ugar" style="font-style:normal">${g}</span>`, back: `<span class="f">${k}</span>` }))],
  terms: ['Technical terms', 'What does it mean?', () => Object.entries(GLOSSARY).map(([id, t]) => ({ id, front: `<span style="font:600 28px var(--sans)">${esc(t[0])}</span>`, back: `<span style="font:17px/1.5 var(--serif);font-style:normal">${rich(t[1])}</span>` }))],
};
export async function flashcards(el) {
  let deck = store.get('deck', 'symbols'); if (!DECKS[deck]) deck = 'symbols';
  let cards = [], i = 0, flipped = false, known = {};
  el.innerHTML = `<div class="band">${crumbs(['Learning path', 'learn'], ['Flashcards'])}<h1>Flashcards</h1>
  <p class="lede">Pick a deck, look at the card, say the answer to yourself, then turn it over. Cards you miss come back; cards you know are set aside.</p>
  <div class="toolbar"><label>Deck<select id="deck">${Object.entries(DECKS).map(([k, d]) => `<option value="${k}"${k === deck ? ' selected' : ''}>${esc(d[0])}</option>`).join('')}</select></label><span class="meta" id="count" aria-live="polite"></span></div>
  <div class="flash"><p class="meta" id="ask" style="margin-bottom:6px"></p><button type="button" class="cardface" id="card" aria-live="polite"></button>
    <div class="row" style="margin-top:10px;justify-content:center" id="ctl"></div></div>
  <p class="note" style="margin-top:14px">Keys: space turns the card, → “knew it”, ← “not yet”. Progress is kept in this browser for each deck. <button type="button" class="small" id="again">Start this deck again</button></p></div>`;
  const load = () => { known = store.get('flash-' + deck, {}); const all = DECKS[deck][2](); cards = shuffle(all.filter(c => !known[c.id])); i = 0; flipped = false; total = all.length; draw(); };
  let total = 0;
  const draw = () => {
    $('#ask', el).textContent = DECKS[deck][1];
    $('#count', el).textContent = `${total - cards.length} of ${total} known`;
    const c = cards[i];
    if (!c) { $('#card', el).innerHTML = `<span style="font:600 22px var(--sans)">Deck finished.<small>You know all ${total} cards.</small></span>`; $('#ctl', el).innerHTML = ''; return; }
    $('#card', el).innerHTML = `<span>${flipped ? c.back : c.front}</span>`;
    $('#ctl', el).innerHTML = flipped ? `<button type="button" id="no">Not yet</button><button type="button" class="primary" id="yes">Knew it</button>` : `<button type="button" class="primary" id="flip">Turn over</button>`;
  };
  const answer = ok => { const c = cards[i]; if (!c || !flipped) return; if (ok) { known[c.id] = 1; store.set('flash-' + deck, known); cards.splice(i, 1); } else { cards.splice(i, 1); cards.splice(Math.min(cards.length, i + 3), 0, c); } if (i >= cards.length) i = 0; flipped = false; draw(); };
  el.addEventListener('click', e => { if (e.target.closest('#card, #flip')) { if (cards[i]) { flipped = !flipped; draw(); } } else if (e.target.closest('#yes')) answer(true); else if (e.target.closest('#no')) answer(false); });
  const key = e => { if (!el.isConnected || !$('#card', el)) { removeEventListener('keydown', key); return; } if (e.target.matches('select,input,textarea')) return; if (e.key === ' ') { e.preventDefault(); if (cards[i]) { flipped = !flipped; draw(); } } else if (e.key === 'ArrowRight') answer(true); else if (e.key === 'ArrowLeft') answer(false); };
  addEventListener('keydown', key);
  $('#deck', el).onchange = e => { deck = e.target.value; store.set('deck', deck); load(); };
  $('#again', el).onclick = () => { store.set('flash-' + deck, {}); load(); };
  load();
}

// ---------------------------------------------------------------- seminar
export async function seminar(el) {
  const notes = store.get('seminar', {});
  el.innerHTML = `<div class="band">${crumbs(['Seminar tasks'])}<h1>Seminar tasks</h1>
  <p class="lede">Eight open questions for a class or for self-study. Each can be worked with the tools and data on this site and has no single right answer. Write your notes under each task; they stay in this browser.</p>
  ${state.level === 'b' ? `<p class="adv-box" style="display:block">These tasks assume the material of the <a href="#learn">learning path</a>. They read best with the level set to <b>Advanced</b> at the top of the page.</p>` : ''}
  ${SEMINAR.map((t, i) => `<section class="card" style="margin-bottom:16px;max-width:900px" id="task-${t.id}"><h3 style="font-size:23px">${i + 1}. ${esc(t.title)}</h3><p style="color:var(--ink);font-size:17.5px;margin:8px 0">${rich(t.q)}</p>
    <ol style="margin-top:8px">${t.steps.map(s => `<li>${rich(s)}</li>`).join('')}</ol><p class="meta" style="font-size:14.5px">Start reading: ${t.refs.map(r => rich(`[[r:${r}]]`)).join('; ')}</p>
    <label class="meta" style="display:block;margin-top:8px">Your notes<textarea data-t="${t.id}" rows="3" style="display:block;width:100%;margin-top:4px;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:16px/1.5 var(--serif)">${esc(notes[t.id] || '')}</textarea></label></section>`).join('')}
  <div class="row"><button type="button" id="export">Copy all my notes</button><span class="meta" id="saved" aria-live="polite"></span></div></div>`;
  el.addEventListener('input', e => { const t = e.target.dataset?.t; if (!t) return; notes[t] = e.target.value; store.set('seminar', notes); $('#saved', el).textContent = 'Saved in this browser'; });
  $('#export', el).onclick = e => navigator.clipboard?.writeText(SEMINAR.map((t, i) => `${i + 1}. ${t.title}\n${notes[t.id] || '(no notes)'}`).join('\n\n')).then(() => (e.target.textContent = 'Copied'), () => (e.target.textContent = 'Copy not allowed here'));
}
