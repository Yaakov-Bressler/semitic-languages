import { $, $$, esc, DB, L, rich, block, adv, crumbs, BRANCH } from '../core.js';

// Rival models, as nested [name, note, children | glottocodes]
const MODELS = {
  central: ['Semitic', '', [
    ['East Semitic', 'Keeps the old stative; never made *qatala* a past tense.', ['akka1240', 'ebla1238']],
    ['West Semitic', 'Innovation: the suffix conjugation *qatala* becomes an active past.', [
      ['Central Semitic', 'Innovation: a new present *yaqtulu* replaces the old *yaqattal*.', [
        ['Northwest Semitic', 'Innovation: *w- > y- at the start of words.', [['Ugaritic', '', ['ugar1238']], ['Canaanite', 'Innovation: *ā > ō.', ['anci1244', 'phoe1239']], ['Aramaic', 'Innovation: the article *-ā* at the end of the noun.', ['olda1245', 'clas1252', 'assy1241']]]],
        ['Arabic', 'With the Old Arabic of the desert inscriptions.', ['stan1318', 'egyp1253', 'malt1254']],
        ['Ancient South Arabian', 'Placed here by most scholars since the 1980s.', ['saba1279']]]],
      ['Ethiosemitic', 'Keeps the old present: Geʿez *yənaggər*.', ['geez1241', 'tigr1271', 'amha1245']],
      ['Modern South Arabian', 'Keeps the old present: Mehri *yəkūtəb*.', ['mehr1241', 'sheh1240', 'soqo1240']]]]]],
  trad: ['Semitic', '', [
    ['Northeast Semitic', '', ['akka1240']],
    ['Northwest Semitic', '', [['Canaanite', '', ['anci1244', 'phoe1239']], ['Ugaritic', 'Added after its discovery in 1929.', ['ugar1238']], ['Aramaic', '', ['olda1245', 'clas1252', 'assy1241']]]],
    ['Southwest (South) Semitic', 'United by broken plurals, the verb pattern *qātala* and *p > f*. These are now seen as retentions or easily repeated changes.', [
      ['Arabic', '', ['stan1318', 'egyp1253', 'malt1254']], ['South Arabian', 'Ancient and modern, treated together.', ['saba1279', 'mehr1241', 'sheh1240', 'soqo1240']], ['Ethiopic', '', ['geez1241', 'tigr1271', 'amha1245']]]]]],
};

function glottolog() {
  const root = { name: 'Semitic', kids: new Map(), langs: [] };
  for (const l of DB.languages) { let n = root; for (const [id, name] of l.path) { if (!n.kids.has(id)) n.kids.set(id, { name, kids: new Map(), langs: [] }); n = n.kids.get(id); } n.langs.push(l); }
  const count = n => n.langs.length + [...n.kids.values()].reduce((s, k) => s + count(k), 0);
  const draw = (n, d) => `<li><details${d < 2 ? ' open' : ''}><summary>${esc(n.name)} <span class="cnt">${count(n)}</span></summary><ul>${[...n.kids.values()].sort((a, b) => count(b) - count(a)).map(k => draw(k, d + 1)).join('')}${n.langs.map(leaf).join('')}</ul></details></li>`;
  return `<ul>${draw(root, 0)}</ul>`;
}
const leaf = l => `<li class="leaf" data-b="${l.branch}"><span class="dot"></span><a href="#lang-${l.id}" data-pop="l:${l.id}">${esc(l.short)}</a>${l.living ? '' : ' <span class="cnt">†</span>'}</li>`;
const model = ([name, note, kids]) => `<li><details open><summary>${esc(name)}</summary>${note ? `<p class="note" style="margin:0 0 4px 30px">${rich(note)}</p>` : ''}<ul>${kids.map(k => typeof k === 'string' ? leaf(L[k]) : model(k)).join('')}</ul></details></li>`;

export async function tree(el) {
  let which = 'glottolog';
  const ABOUT = {
    glottolog: 'The full classification of Glottolog 5.4, with all 96 languages. Numbers count the languages in each branch; † marks a language that is no longer spoken. Glottolog puts Ugaritic inside Canaanite, which many Semitists dispute.',
    central: 'The model most Semitists use today, after Robert Hetzron (1974, 1976) and John Huehnergard. Each branch is defined by an innovation, shown under its name. Only a few sample languages are listed.',
    trad: 'The older, geographical model found in handbooks up to the 1970s. Compare where Arabic sits. Only a few sample languages are listed.',
  };
  el.innerHTML = `<div class="band">${crumbs(['Family tree'])}<h1>The Semitic family tree</h1>
  <p class="lede">A family tree is a hypothesis about history. Here are three: the one this site’s data follows, and two that scholars have argued over.</p>
  <div class="toolbar" id="which"><button type="button" data-k="glottolog">Glottolog 5.4 (all languages)</button><button type="button" data-k="central">Central Semitic model</button><button type="button" data-k="trad">Traditional model</button>
    <span style="flex:1"></span><button type="button" class="small" id="open">Open all</button><button type="button" class="small" id="shut">Close all</button></div>
  <p id="about"></p><div class="tree" id="t"></div>
  ${adv(block(['Why do the trees differ? A branch needs a [[t:innovation|shared innovation]]. The traditional tree grouped Arabic with Ethiopic because both have [[t:broken-plural|broken plurals]], but Akkadian shows traces of them too, so they are a [[t:retention|retention]]. Hetzron’s tree groups Arabic with Hebrew and Aramaic because all three replaced the old present tense. Read the essay [[w:article-classification|Drawing the family tree]] and test the evidence in the [[w:subgroup|subgrouping lab]].']))}
  <p class="beg-only">Want to know why the trees differ? Read <a href="#article-classification">Drawing the family tree</a>, or switch to Advanced.</p></div>`;
  const draw = () => {
    $('#t', el).innerHTML = which === 'glottolog' ? glottolog() : `<ul>${model(MODELS[which])}</ul>`;
    $('#about', el).textContent = ABOUT[which];
    $$('#which button[data-k]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === which));
  };
  $('#which', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { which = b.dataset.k; draw(); } else $$('#t details', el).forEach(d => (d.open = b.id === 'open')); };
  draw();
}
