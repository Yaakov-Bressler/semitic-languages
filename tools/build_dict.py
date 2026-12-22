#!/usr/bin/env python3
"""Build data/dictionary.json for the translator from open word lists.

Usage:  python3 -I tools/build_dict.py <folder of clones> <folder of Wiktionary .lem files>

The folder must hold shallow clones named <owner>/<repo>:
  lexibank/asjp  lexibank/northeuralex  lexibank/ratcliffearabic  lexibank/kitchensemitic
  intercontinental-dictionary-series/ids  intercontinental-dictionary-series/spagnolmaltese
  openscriptures/hebrewlexicon  fgaim/tigrinya-bilexicon

The second folder holds one <Language>.lem per entry in WIKT below, made with tools/filter_wiktionary.py.

Output: { sources, varieties, concepts: [[label, terms, pos]], entries: [[language, concept, form, script, source, variety]] }
"""
import csv, json, re, sys, unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

csv.field_size_limit(10 ** 9)
SRC, LEM = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
ROOT = Path(__file__).resolve().parent.parent
LANGS = {l['id'] for l in json.load(open(ROOT / 'data/languages.json', encoding='utf-8'))}

# key, name, licence, link, kind: "list" = compiled by specialists, "wiki" = written by volunteers, "asjp" = simplified spelling, "auto" = machine-made
SOURCES = [
    ['nel', 'NorthEuraLex 0.9 (Dellert et al. 2020)', 'CC BY 4.0', 'https://github.com/lexibank/northeuralex', 'list'],
    ['ids', 'Intercontinental Dictionary Series (Key & Comrie), Aramaic list by S. A. Kaufman from Comprehensive Aramaic Lexicon files', 'CC BY 4.0', 'https://github.com/intercontinental-dictionary-series/ids', 'list'],
    ['mlt', 'Maltese IDS word list (Spagnol & Comrie)', 'CC BY 4.0', 'https://github.com/intercontinental-dictionary-series/spagnolmaltese', 'list'],
    ['oshb', 'Open Scriptures Hebrew Lexicon (after Brown, Driver & Briggs)', 'CC BY 4.0', 'https://github.com/openscriptures/HebrewLexicon', 'list'],
    ['kit', 'Kitchen et al. 2009 word lists', 'CC BY-NC 4.0', 'https://github.com/lexibank/kitchensemitic', 'list'],
    ['cog', 'This site’s cognate database', '', '#cognates', 'list'],
    ['rat', 'Ratcliffe 2021, Glottometrics of Arabic', 'CC BY 4.0', 'https://github.com/lexibank/ratcliffearabic', 'list'],
    ['asjp', 'ASJP Database 21 (Wichmann et al. 2025)', 'CC BY 4.0', 'https://github.com/lexibank/asjp', 'asjp'],
    ['wik', 'Wiktionary, extracted by Wiktextract (Ylonen 2022), December 2026', 'CC BY-SA 4.0', 'https://kaikki.org/dictionary/', 'wiki'],
    ['tig', 'GeezLab Tigrinya BiLexicon', 'MIT', 'https://github.com/fgaim/Tigrinya-BiLexicon', 'auto'],
]
SI = {s[0]: i for i, s in enumerate(SOURCES)}

concepts, by_id, by_term, entries, varieties, seen = [], {}, {}, [], [], set()
gloss = {}  # concept index -> Concepticon gloss, for concepts that come from Concepticon


def rows(repo, name):
    with open(SRC / repo / 'cldf' / name, encoding='utf-8') as f:
        yield from csv.DictReader(f)


def terms(name):
    """English search words in a gloss such as "earth, land" or "carry (bear)"."""
    base = re.sub(r'\([^)]*\)|\[[^\]]*\]|[*?!]', ' ', name.lower())
    out = []
    for t in re.split(r'[,;/]| or ', base):
        t = re.sub(r'^((to|the|a|an|be|any) )+', '', re.sub(r'\s+', ' ', t).strip(' .'))
        if t and t not in out:
            out.append(t)
    # "be, grow dark" is not an entry for "be"
    return [t for t in out if t not in ('be', 'become', 'make', 'have', 'grow', 'cause')] or out


def add_concept(label, pos, cid=None, extra=()):
    c = [label.strip(' *'), [], pos]
    concepts.append(c)
    i = len(concepts) - 1
    if cid:
        by_id[cid] = i
    for t in [*terms(label), *extra]:
        add_term(i, t)
    return i


def add_term(i, t):
    if t not in concepts[i][1]:
        concepts[i][1].append(t)
        by_term.setdefault(t, []).append(i)


def concept(p, pos=None):
    """The concept of a CLDF parameter row, shared across datasets through its Concepticon id."""
    cid, name = p.get('Concepticon_ID'), p['Name'].strip(' *').lower()
    if not cid:
        return free(name, pos)
    if cid not in by_id:
        g = p['Concepticon_Gloss'].lower()
        label = g if '(' in g else name
        i = add_concept(label, pos, cid)
        gloss[i] = g
    i = by_id[cid]
    for t in terms(name):
        add_term(i, t)
    if pos and not concepts[i][2]:
        concepts[i][2] = pos
    return i


def free(text, pos=None):
    """The concept of a bare English gloss: an existing one if exactly one fits, otherwise a new one."""
    ts = terms(text)
    if not ts:
        return None
    for t in ts:
        fit = [i for i in by_term.get(t, []) if not pos or not concepts[i][2] or (concepts[i][2] == 'v') == (pos == 'v')]
        if len(fit) == 1:
            return fit[0]
        # an ambiguous word such as "nail" keeps its own entry, never a guess at which sense was meant
        same = [i for i in fit if i not in gloss and concepts[i][0] == text]
        if same:
            return same[0]
    return add_concept(text, pos)


def add(lang, con, form, script, src, variety=''):
    form = re.sub(r'\s+', ' ', unicodedata.normalize('NFC', form)).strip()
    script = unicodedata.normalize('NFC', script).strip()
    if con is None or not (form or script) or lang not in LANGS:
        return
    k = (lang, con, form, script)
    if k in seen:
        return
    seen.add(k)
    if variety not in varieties:
        varieties.append(variety)
    entries.append([lang, con, form, script, SI[src], varieties.index(variety)])


# --- NorthEuraLex: Standard Arabic and Modern Hebrew, in script and IPA
POS = {'V': 'v', 'N': 'n', 'A': 'a'}
par = {p['ID']: concept(p, POS.get(p['NorthEuralex_Gloss'].split('::')[-1])) for p in rows('lexibank/northeuralex', 'parameters.csv')}
for r in rows('lexibank/northeuralex', 'forms.csv'):
    lang = {'arb': 'stan1318', 'heb': 'hebr1245'}.get(r['Language_ID'])
    if lang:
        add(lang, par[r['Parameter_ID']], r['Form'].replace('_', ' '), r['Value'], 'nel')

# --- IDS: ancient Aramaic and Maltese
par = {p['ID']: concept(p) for p in rows('intercontinental-dictionary-series/ids', 'parameters.csv')}
for r in rows('intercontinental-dictionary-series/ids', 'forms.csv'):
    if r['Language_ID'] == '215':  # this list writes ʿayin as ʁ and ḥet as χ
        for f in re.split(r'\s*\u0303\s*|\s*~\s*', r['Form'].replace(' ̃ ', '~')):
            add('olda1245', par[r['Parameter_ID']], f.replace('ʁ', 'ʿ').replace('χ', 'ḥ').replace('ʔ', 'ʾ'), '', 'ids', 'Ancient Aramaic, several dialects')
par = {p['ID']: concept(p) for p in rows('intercontinental-dictionary-series/spagnolmaltese', 'parameters.csv')}
for r in rows('intercontinental-dictionary-series/spagnolmaltese', 'forms.csv'):
    add('malt1254', par[r['Parameter_ID']], r['Form'].replace('_', ' '), r['Value'], 'mlt')

# --- Kitchen et al. (forms already in data/wordlist.json)
par = [concept(p, 'v' if '(v' in p['Name'] or 'tr. v' in p['Name'] else None) for p in rows('lexibank/kitchensemitic', 'parameters.csv')]
wl = json.load(open(ROOT / 'data/wordlist.json', encoding='utf-8'))
ids = [p['ID'] for p in rows('lexibank/kitchensemitic', 'parameters.csv')]
for li, ci, form, _ in wl['forms']:
    l = wl['languages'][li]
    if l['glottocode']:
        add(l['glottocode'], par[ids.index(wl['concepts'][ci]['id'])], form, '', 'kit', l['name'])

# --- ASJP. Four lists are filed under a different language than the one they document; see DATA.md.
MOVE = {'ACHAEMENID_ARAMAIC': 'impe1235', 'ARAMAIC_ANCIENT': 'olda1245', 'CHRISTIAN_PALESTINIAN': 'late1255', 'JUDEO_TUNISIAN_ARABIC': 'tuni1259', 'PALESTINIAN_ARABIC': 'nort3139'}
glot = {l['ID']: MOVE.get(l['ID'], l['Glottocode']) for l in rows('lexibank/asjp', 'languages.csv')}
VERBS = {'drink', 'eat', 'bite', 'see', 'hear', 'know', 'sleep', 'die', 'kill', 'swim', 'fly', 'walk', 'come', 'lie', 'sit', 'stand', 'give', 'say', 'burn'}
par = {p['ID']: concept(p, 'v' if p['Name'].strip('*') in VERBS else None) for p in rows('lexibank/asjp', 'parameters.csv')}
for r in rows('lexibank/asjp', 'forms.csv'):
    g = glot.get(r['Language_ID'])
    if g in LANGS and re.fullmatch(r'[A-Za-z0-9~$"*!% ]+', r['Form']) and 'XXX' not in r['Form']:
        add(g, par[r['Parameter_ID']], r['Form'].replace('%', '').strip(), '', 'asjp', r['Language_ID'].replace('_', ' ').title())

# --- Ratcliffe: only forms recorded without editorial marks or alignment gaps
glot = {'MoroccanArabic': 'moro1292', 'Cairene': 'egyp1253', 'Damascene': 'nort3139', 'GulfArabic': 'gulf1241', 'NigerianArabic': 'chad1249', 'Buxari': 'uzbe1248', 'Kinubi': 'nubi1253'}
par = {p['ID']: concept({**p, 'Name': re.sub(r' \(.*', '', p['Concepticon_Gloss'])}) for p in rows('lexibank/ratcliffearabic', 'parameters.csv')}
for r in rows('lexibank/ratcliffearabic', 'forms.csv'):
    if r['Language_ID'] in glot and re.fullmatch(r"[^\s*(),/?_\-‘’A-Z]+", r['Value']):
        add(glot[r['Language_ID']], par[r['Parameter_ID']], r['Value'], '', 'rat', re.sub(r'(?<=[a-z])(?=[A-Z])', ' ', r['Language_ID']))

# --- Open Scriptures: Biblical Hebrew and Biblical Aramaic, without proper names
NS = '{http://openscriptures.github.com/morphhb/namespace}'
for part in ET.parse(SRC / 'openscriptures/hebrewlexicon/LexicalIndex.xml').getroot().iter(NS + 'part'):
    arc = part.get('{http://www.w3.org/XML/1998/namespace}lang') == 'arc'
    for e in part.iter(NS + 'entry'):
        w, d, pos = e.find(NS + 'w'), e.find(NS + 'def'), (e.findtext(NS + 'pos') or '').strip()
        if d is None or not d.text or not w.text or pos in ('Np', 'Ag', 'Ng', 'Tm') or not d.text[0].islower() or len(d.text) > 40:
            continue
        p = {'V': 'v', 'N': 'n', 'A': 'a'}.get(pos)
        add('impe1235' if arc else 'anci1244', free(d.text.strip(' .,;:').lower(), p), w.get('xlit', ''), w.text, 'oshb', 'Biblical Aramaic' if arc else 'Biblical Hebrew')

# --- this site's cognate table: forms whose meaning is the headword's
js = (ROOT / 'content/sounds.js').read_text(encoding='utf-8')
raw = js[js.index('const RAW = `') + 13:]
for line in raw[:raw.index('`')].strip().split('\n'):
    c = line.split('|')
    if len(c) < 11:
        continue
    con = free(c[3].lower(), {'verbs': 'v', 'numbers': None}.get(c[1], 'n'))
    for g, cell in zip(['akka1240', 'ugar1238', 'anci1244', 'clas1252', 'stan1318', 'geez1241', 'mehr1241'], c[4:11]):
        if cell.strip() in ('', '-') or '“' in cell:
            continue
        for f in re.split(r'[,/]\s*', re.sub(r'\([^)]*\)', '', cell)):
            add(g, con, f.strip(), '', 'cog')

# --- Tigrinya: the most probable 3,000 pairs of a machine-made list
with open(SRC / 'fgaim/tigrinya-bilexicon/Tigrinya-English.dic', encoding='utf-8') as f:
    for n, line in enumerate(f):
        if n >= 3000:
            break
        ti, _, en = line.rstrip('\n').partition('\t')
        if en and en[0].islower():
            add('tigr1271', free(en), '', ti, 'tig')

# --- Wiktionary. Small languages may add meanings; for the four large ones only meanings already in the table are kept,
# since they exist to connect the languages with each other and the file has to stay small enough to load.
WIKT = [('Amharic', 'amha1245', ''), ('Tigrinya', 'tigr1271', ''), ('Geez', 'geez1241', ''), ('Akkadian', 'akka1240', ''), ('Ugaritic', 'ugar1238', ''), ('Sabaean', 'saba1279', ''),
        ('ClassicalSyriac', 'clas1252', ''), ('Aramaic', 'jewi1240', 'Aramaic in Hebrew script, all periods'), ('EgyptianArabic', 'egyp1253', ''), ('MoroccanArabic', 'moro1292', ''),
        ('HijaziArabic', 'hija1235', ''), ('GulfArabic', 'gulf1241', ''), ('TunisianArabic', 'tuni1259', ''), ('CypriotArabic', 'cypr1248', ''), ('NorthLevantineArabic', 'nort3139', 'North Levantine'), ('SouthLevantineArabic', 'nort3139', 'South Levantine'),
        ('AssyrianNeoAramaic', 'assy1241', '*'), ('Hebrew', 'hebr1245', '*'), ('Maltese', 'malt1254', '*'), ('Arabic', 'stan1318', '*')]
SKIP = {'sod', 'bastard', 'asshole', 'bitch', 'etc', 'that', 'which', 'who', 'one'}
for name, lang, variety in WIKT:
    closed = variety == '*'
    for line in open(LEM / f'{name}.lem', encoding='utf-8'):
        w, canon, rom, pos, glosses = json.loads(line)
        p = {'verb': 'v', 'noun': 'n', 'adj': 'a'}.get(pos)
        canon = re.sub(r'\s+(I|II|III|IV|V|VI|VII|VIII|IX|X)[a-z]*$', '', canon.split(' or ')[0]) if canon else ''
        same = canon and re.sub(r'[\u0300-\u036f\u0591-\u05c7\u064b-\u0652\u0670\u0730-\u074a]', '', canon) == w
        for g in glosses[:3]:
            for t in terms(g.split(':')[0])[:2]:
                if len(t.split()) > 3 or not re.fullmatch(r"[a-z][a-z' -]*", t) or t in SKIP or len(t) > 30 or (closed and t not in by_term):
                    continue
                add(lang, free(t, p), rom, canon if same else w, 'wik', '' if closed else variety)

# where two senses share an English word, label each with its Concepticon gloss
for i, g in gloss.items():
    if any(len(by_term[t]) > 1 for t in concepts[i][1][:1]) and g != concepts[i][0]:
        concepts[i][0] = g

# drop unused concepts and renumber
used = sorted({e[1] for e in entries})
new = {o: n for n, o in enumerate(used)}
langs = sorted({e[0] for e in entries})
out = {
    'sources': SOURCES, 'varieties': varieties, 'languages': langs,
    'concepts': [[concepts[o][0], concepts[o][1], concepts[o][2] or ''] for o in used],
    'entries': [[langs.index(l), new[c], f, s, src, v] for l, c, f, s, src, v in entries],
}
(ROOT / 'data/dictionary.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(out['concepts']), 'meanings,', len(entries), 'entries,', len(langs), 'languages')
