import { $, $$, esc, rich, adv, crumbs, refList, store, state, shuffle, pick } from '../core.js';
import { SOUNDS, SOUND_LANGS, COGNATES, COG_LANGS } from '../../content/sounds.js';
import { consonants, trace } from './sounds.js';

const first = r => r.split(/[ ,(]/)[0];
const LN = Object.fromEntries(COG_LANGS.map(([k, n]) => [k, n]));
const full = c => COG_LANGS.every(([k]) => k === 'ug' || k === 'mh' || c.r[k]);
const uniq = a => [...new Set(a)];

// Each maker returns {prompt (html), options, answer, why (html), plain?}
const MAKERS = {
  // Which word is the cognate?
  match(lv) {
    const pairs = lv === 'b' ? [['heb', 'ar'], ['ar', 'heb'], ['syr', 'ar']] : [['akk', 'gz'], ['gz', 'akk'], ['mh', 'heb'], ['ug', 'gz'], ['akk', 'mh']];
    const [a, b] = pick(pairs), pool = COGNATES.filter(c => c.r[a] && c.r[b]);
    const c = pick(pool), opts = uniq(shuffle(pool.filter(x => x !== c)).slice(0, 3).map(x => x.r[b]).concat(c.r[b]));
    return { prompt: `${LN[a]} <i class="f big">${esc(c.r[a])}</i> means “${esc(c.gloss)}”. Which ${LN[b]} word is its cognate?`, options: shuffle(opts), answer: c.r[b], why: `Both come from Proto-Semitic <i class="f">*${esc(c.ps)}</i>.${trace(c)}`, id: c.id };
  },
  // Which reflex is regular?
  reflex(lv) {
    const langs = lv === 'b' ? [3, 5, 6] : [0, 1, 5, 7, 8, 9, 10];
    for (let n = 0; n < 50; n++) {
      const s = pick(SOUNDS), i = pick(langs), ans = first(s[3][i]);
      const others = uniq(SOUNDS.map(x => first(x[3][i])).filter(x => x !== ans));
      if (others.length < 3) continue;
      return { prompt: `Proto-Semitic <i class="f big">*${s[0]}</i> (${esc(s[1])} ${esc(s[2])}). What does it regularly become in <b>${esc(SOUND_LANGS[i][1])}</b>?`, options: shuffle(shuffle(others).slice(0, 3).concat(ans)), answer: ans, why: `${rich(s[4])} ${rich(s[5] || '')}<br>Full reflex: <i class="f">${esc(s[3][i])}</i>. Examples: ${s[6].map(k => rich(`[[c:${k}]]`)).join(', ')}.` };
    }
  },
  // Three languages disagree: which proto-sound explains them?
  triple(lv) {
    const set = lv === 'b' ? [3, 5, 6] : pick([[0, 3, 6], [3, 5, 6], [1, 6, 8], [0, 5, 10], [5, 6, 8]]);
    const key = s => set.map(i => first(s[3][i])).join('|');
    const groups = {}; for (const s of SOUNDS) (groups[key(s)] ??= []).push(s);
    const cand = SOUNDS.filter(s => groups[key(s)].length === 1 && new Set(set.map(i => first(s[3][i]))).size > 1);
    const s = pick(cand), opts = shuffle(SOUNDS.filter(x => x !== s && (x[1] === s[1] || x[2] === s[2]))).slice(0, 3).map(x => '*' + x[0]);
    return { prompt: `In word after word, ${set.map(i => `${esc(SOUND_LANGS[i][1])} has <i class="f big">${esc(first(s[3][i]))}</i>`).join(', ')}. Which Proto-Semitic consonant explains all three?`, options: shuffle(opts.concat('*' + s[0])), answer: '*' + s[0], why: `Only <i class="f">*${s[0]}</i> gives exactly this set. ${rich(s[4])} Examples: ${s[6].map(k => rich(`[[c:${k}]]`)).join(', ')}.` };
  },
  // Predict a form
  predict(lv) {
    const [a, b] = lv === 'b' ? pick([['ar', 'heb'], ['heb', 'ar'], ['ar', 'syr']]) : pick([['ar', 'akk'], ['heb', 'gz'], ['akk', 'ar'], ['gz', 'syr'], ['ar', 'mh']]);
    const pool = COGNATES.filter(c => c.r[a] && c.r[b] && c.field !== 'verbs');
    const c = pick(pool), cs = consonants(c.ps).join('');
    // distractors: other words of the target language with the same number of consonants
    const opts = uniq(shuffle(pool.filter(x => x !== c && Math.abs(x.r[b].length - c.r[b].length) < 3)).slice(0, 3).map(x => x.r[b]).concat(c.r[b]));
    return { prompt: `“${esc(c.gloss)}” is <i class="f big">${esc(c.r[a])}</i> in ${LN[a]}. Using the sound laws, which of these is the ${LN[b]} word?`, options: shuffle(opts), answer: c.r[b], why: `Proto-Semitic <i class="f">*${esc(c.ps)}</i>.${trace(c)}`, id: c.id };
  },
  // Which proto-form?
  proto() {
    const pool = COGNATES.filter(full), c = pick(pool);
    const opts = shuffle(pool.filter(x => x !== c && x.field === c.field)).slice(0, 3).map(x => '*' + x.ps).concat('*' + c.ps);
    return { prompt: `Akkadian <i class="f">${esc(c.r.akk)}</i>, Hebrew <i class="f">${esc(c.r.heb)}</i>, Arabic <i class="f">${esc(c.r.ar)}</i>, Geʿez <i class="f">${esc(c.r.gz)}</i>. Which reconstruction accounts for them?`, options: shuffle(opts), answer: '*' + c.ps, why: `“${esc(c.gloss)}”.${trace(c)}`, id: c.id };
  },
};
const MIX = { b: ['match', 'match', 'reflex', 'triple', 'predict'], a: ['reflex', 'triple', 'triple', 'predict', 'proto', 'match'] };

const WORKED = [
  ['Collect words with the same meaning', 'Take “three”: Akkadian *šalāš*, Hebrew *šālōš*, Syriac *tlāṯā*, Arabic *ṯalāṯ*, Geʿez *śalās*. They look alike, but looking alike proves nothing. English *much* and Spanish *mucho* look alike and are unrelated.'],
  ['Line up the sounds', 'Write the words under each other, consonant by consonant. First consonant: š, š, t, ṯ, ś. Second: l everywhere. Third: š, š, ṯ, ṯ, s.'],
  ['Check that the pattern repeats', 'Now look at “eight”, “bull” and “two”. Wherever Arabic has *ṯ*, Hebrew and Akkadian have *š*, Aramaic has *t* and Geʿez has *s*. A match that repeats across many words is a **sound correspondence**. Chance and borrowing do not produce that.'],
  ['Reconstruct one sound for each correspondence', 'Each correspondence continues one sound of the parent language. The set ṯ : š : t : s is written *ṯ. The parent form of the last consonant of “three” is therefore *ṯ.'],
  ['Watch for neighbours that interfere', 'The first consonant does not fit: Hebrew *š*, Arabic *ṯ*, but Geʿez *ś*, and Sabaic writes *s₂lṯ*, with the letter for *ś. The parent word was *śalāṯ-. Arabic and Hebrew changed the first consonant to match the last one (assimilation at a distance). A reconstruction has to explain the exceptions as well as the rule.'],
  ['Test the result', 'A reconstruction is a prediction. The *ṯ inferred from Hebrew *š* and Aramaic *t* was confirmed when Ugaritic was deciphered in 1930: its alphabet has a separate letter *ṯ* in just the words where the method expected one (*ṯlṯ* “three”, *ṯr* “bull”, *ṯmn* “eight”).'],
];

export async function reconstruct(el) {
  let sc = store.get('quiz', { right: 0, total: 0, best: 0 }), streak = 0, q = null, kind = '';
  el.innerHTML = `<div class="band">${crumbs(['Reconstruction lab'])}<h1>The reconstruction lab</h1>
  <p class="lede">Nobody ever wrote Proto-Semitic down. Linguists rebuild it by comparing its descendants, sound by sound. Here you can learn the method in six steps, then test yourself with questions drawn from the site’s own data.</p>
  <div class="two"><div><h2 style="margin-top:0">Test yourself</h2>
    <div class="toolbar"><label>Kind of question<select id="kind"><option value="">Mixed</option><option value="match">Find the cognate</option><option value="reflex">What does the sound become?</option><option value="triple">Name the proto-sound</option><option value="predict">Predict the word</option><option value="proto">Choose the reconstruction</option></select></label>
      <span class="meta" id="score" aria-live="polite"></span></div>
    <div class="q" id="q"></div><p class="note" style="margin-top:8px">Questions follow your level: switch between Beginner and Advanced at the top of the page. <button type="button" class="small" id="reset">Reset score</button></p></div>
  <div><h2 style="margin-top:0">The method in six steps</h2><ol class="steps" id="worked" style="align-items:start">${WORKED.map(([t, x], i) => `<li style="align-items:start"><div><details${i ? '' : ' open'}><summary><b>${esc(t)}</b></summary><p style="margin-top:6px;color:var(--ink);font-size:16.5px">${rich(x)}</p></details></div></li>`).join('')}</ol>
    ${adv(`<p>${rich('The method assumes that sound change is regular (the Neogrammarian hypothesis; see [[t:sound-law]]). Apparent exceptions are then data: they point to conditioning environments, analogy, or borrowing. See [[w:article-comparative-method|The comparative method]] and [[r:hv:Kogan:Semitic]].')}</p>`)}</div></div>
  <h2>References</h2>${refList(['hv:Kogan:Semitic', 'hv:Huehnergard:Semitic', 'hv:Kogan:Proto-Semitic'])}</div>`;
  const score = () => { $('#score', el).textContent = sc.total ? `${sc.right} of ${sc.total} right · streak ${streak} · best streak ${sc.best}` : 'No answers yet'; };
  const ask = () => {
    const k = kind || pick(MIX[state.level]);
    q = MAKERS[k](state.level); q.done = false;
    $('#q', el).innerHTML = `<p style="font-size:19px;max-width:none">${q.prompt}</p><div class="opts">${q.options.map(o => `<button type="button" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div class="fb" aria-live="polite"></div>`;
  };
  $('#q', el).addEventListener('click', e => {
    const b = e.target.closest('.opts button'); if (e.target.closest('#next')) { ask(); return; } if (!b || q.done) return;
    q.done = true; const ok = b.dataset.o === q.answer;
    $$('.opts button', el).forEach(x => { if (x.dataset.o === q.answer) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); x.disabled = true; });
    sc.total++; if (ok) { sc.right++; streak++; sc.best = Math.max(sc.best, streak); } else streak = 0; store.set('quiz', sc); score();
    $('.fb', el).innerHTML = `<p style="max-width:none"><b>${ok ? 'Right.' : `Not this time. The answer is <i class="f">${esc(q.answer)}</i>.`}</b> ${q.why}</p><button type="button" class="primary" id="next">Next question</button>`;
    $('#next', el).focus({ preventScroll: true });
  });
  $('#kind', el).onchange = e => { kind = e.target.value; ask(); };
  $('#reset', el).onclick = () => { sc = { right: 0, total: 0, best: 0 }; streak = 0; store.set('quiz', sc); score(); };
  el.onlevel = ask;
  score(); ask();
}
