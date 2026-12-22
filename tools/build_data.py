"""Rebuild the open-data JSON files from their published sources.

Usage: python3 tools/build_data.py <folder with the source files> [--fetch]
--fetch downloads the sources first. See DATA.md for what each file is and its licence.
"""
import csv, json, re, sys, collections, pathlib, urllib.request

csv.field_size_limit(10**9)
SRC = pathlib.Path(sys.argv[1])
OUT = pathlib.Path(__file__).resolve().parent.parent / 'data'
RAW = 'https://raw.githubusercontent.com/'
FILES = {
    'glottolog_languages.csv': 'glottolog/glottolog-cldf/master/cldf/languages.csv',
    'glottolog_values.csv': 'glottolog/glottolog-cldf/master/cldf/values.csv',
    'glottolog_hh.bib': 'glottolog/glottolog/master/references/bibtex/hh.bib',
    'kitchen_languages.csv': 'lexibank/kitchensemitic/master/cldf/languages.csv',
    'kitchen_forms.csv': 'lexibank/kitchensemitic/master/cldf/forms.csv',
    'kitchen_parameters.csv': 'lexibank/kitchensemitic/master/cldf/parameters.csv',
    'kitchen_cognates.csv': 'lexibank/kitchensemitic/master/cldf/cognates.csv',
    'phoible_values.csv': 'cldf-datasets/phoible/master/cldf/values.csv',
    'phoible_inventories.csv': 'cldf-datasets/phoible/master/cldf/inventories.csv',
    'phoible_parameters.csv': 'cldf-datasets/phoible/master/cldf/parameters.csv',
    'grambank_values.csv': 'grambank/grambank/master/cldf/values.csv',
    'grambank_parameters.csv': 'grambank/grambank/master/cldf/parameters.csv',
    'grambank_codes.csv': 'grambank/grambank/master/cldf/codes.csv',
}
if '--fetch' in sys.argv:
    SRC.mkdir(parents=True, exist_ok=True)
    for name, path in FILES.items():
        print('fetching', name)
        urllib.request.urlretrieve(RAW + path, SRC / name)

def rows(name):
    with open(SRC / name, encoding='utf-8', newline='') as f:
        yield from csv.DictReader(f)

def dump(name, obj):
    p = OUT / name
    p.write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{name}: {p.stat().st_size // 1024} KB')

ROOT = 'semi1276'
lang = {r['ID']: r for r in rows('glottolog_languages.csv')}
cls, extra = {}, collections.defaultdict(dict)
for r in rows('glottolog_values.csv'):
    if r['Parameter_ID'] == 'classification':
        cls[r['Language_ID']] = r['Value'].split('/')
    elif r['Parameter_ID'] in ('level', 'aes', 'med'):
        extra[r['Language_ID']][r['Parameter_ID']] = r['Value']
semitic = [i for i, v in cls.items() if ROOT in v]
level = lambda i: extra[i].get('level')
path = lambda i: cls[i][cls[i].index(ROOT) + 1:]

def branch(p, i):
    chain = p + [i]
    for code, b in [('east2678', 'east'), ('uncl1507', 'uncl'), ('ugar1238', 'ugar'),
                    ('arab1394', 'arab'), ('sayh1236', 'say'), ('ethi1244', 'eth')]:
        if code in chain: return b
    names = [lang[x]['Name'] for x in chain]
    for n, b in [('Canaanite', 'can'), ('Aramaic', 'aram'), ('Arabian', 'arab'), ('Sayhadic', 'say'),
                 ('Ethiosemitic', 'eth'), ('Modern South Arabian', 'msa')]:
        if n in names: return b
    return 'uncl'

dialects = collections.defaultdict(list)
for i in semitic:
    if level(i) == 'dialect':
        for x in reversed(path(i)):
            if level(x) == 'language':
                dialects[x].append(lang[i]['Name']); break
num = lambda s: round(float(s), 3) if s else None
languages = [{
    'id': i, 'name': lang[i]['Name'], 'iso': lang[i]['ISO639P3code'] or None,
    'lat': num(lang[i]['Latitude']), 'lon': num(lang[i]['Longitude']),
    'countries': lang[i]['Countries'], 'branch': branch(path(i), i),
    'path': [[x, lang[x]['Name']] for x in path(i)],
    'aes': int(extra[i]['aes']) if extra[i].get('aes', '').isdigit() else None,
    'med': int(extra[i]['med']) if extra[i].get('med', '').isdigit() else None,
    'dialects': sorted(dialects[i]),
} for i in semitic if level(i) == 'language']
languages.sort(key=lambda l: l['name'])
dump('languages.json', languages)

# Some datasets describe a dialect (Chaha, Batha ...). File those under the language Glottolog assigns the dialect to,
# keeping the source's own name for the variety, so that every record links to one of the language pages.
langid = {l['id'] for l in languages}
def tolang(i):
    if i in langid or level(i) == 'family' or ROOT not in cls.get(i, []): return i
    return next((x for x in reversed(path(i)) if level(x) == 'language'), i)

# --- comparative wordlist -------------------------------------------------
cog = {r['Form_ID']: r['Cognateset_ID'].rsplit('-', 1)[1] for r in rows('kitchen_cognates.csv')}
klang = [{'id': r['ID'], 'name': r['Name'], 'glottocode': tolang(r['Glottocode'])} for r in rows('kitchen_languages.csv')]
for l in klang:  # the Lexibank edition gives "Ogaden Arabic" the code of a Somali dialect; Glottolog has no entry for it
    if l['glottocode'] not in langid: l['glottocode'] = None
concepts = [{'id': r['ID'], 'name': r['Name']} for r in rows('kitchen_parameters.csv')]
li = {l['id']: n for n, l in enumerate(klang)}
ci = {c['id']: n for n, c in enumerate(concepts)}
forms = [[li[r['Language_ID']], ci[r['Parameter_ID']], r['Form'], cog.get(r['ID'], '')] for r in rows('kitchen_forms.csv')]
dump('wordlist.json', {'languages': klang, 'concepts': concepts, 'forms': forms})

# --- phoneme inventories --------------------------------------------------
seg = {r['ID']: r['SegmentClass'] for r in rows('phoible_parameters.csv')}
semset = set(semitic)
inv = collections.OrderedDict()
meta = {r['ID']: r for r in rows('phoible_inventories.csv')}
for r in rows('phoible_values.csv'):
    if r['Language_ID'] in semset:
        k = r['Inventory_ID']
        d = inv.setdefault(k, {'id': k, 'glottocode': tolang(r['Language_ID']), 'language': lang[r['Language_ID']]['Name'],
                               'name': meta[k]['Name'], 'src': meta[k]['Inventory_source_ID'], 'url': meta[k]['URL'], 'c': [], 'v': []})
        (d['v'] if seg[r['Parameter_ID']] == 'vowel' else d['c']).append(r['Value'])
dump('phonemes.json', list(inv.values()))

# --- typology -------------------------------------------------------------
gl, gv = collections.OrderedDict(), collections.defaultdict(dict)
for r in rows('grambank_values.csv'):
    if r['Language_ID'] in semset:
        gl[r['Language_ID']] = lang[r['Language_ID']]['Name']
        gv[r['Parameter_ID']][r['Language_ID']] = r['Value']
gids = list(gl)
gout = [tolang(g) if tolang(g) not in gl or tolang(g) == g else g for g in gids]  # a dialect takes its language's id unless that language is coded too
codes = collections.defaultdict(dict)
for r in rows('grambank_codes.csv'):
    codes[r['Parameter_ID']][r['Name']] = r['Description']
feats = [{'id': r['ID'], 'q': r['Name'], 'codes': codes[r['ID']], 'v': [gv[r['ID']].get(g, '') for g in gids]}
         for r in rows('grambank_parameters.csv') if r['ID'] in gv]
dump('typology.json', {'languages': [{'id': o, 'name': gl[g]} for g, o in zip(gids, gout)], 'features': feats})
# dialects that keep their own id in a dataset are registered as aliases of their language
for o in gout:
    if o not in langid and tolang(o) in langid:
        next(l for l in languages if l['id'] == tolang(o)).setdefault('alias', []).append(o)
dump('languages.json', languages)

# --- bibliography ---------------------------------------------------------
iso2 = {l['iso']: l['id'] for l in languages if l['iso']}
for i in semitic:  # refs coded to a macro-language or dialect still count
    iso = lang[i]['ISO639P3code']
    if iso and iso not in iso2: iso2[iso] = i
codes2 = {**iso2, **{i: i for i in semitic}, 'ara': 'arab1395'}
def field(e, k):
    m = re.search(r'^\s*' + k + r'\s*=\s*\{(.*)\},?\s*$', e, re.M)
    return re.sub(r'[{}]', '', m.group(1)).strip() if m else ''
bib, seen = [], set()
for e in re.split(r'\n(?=@)', (SRC / 'glottolog_hh.bib').read_text(encoding='utf-8')):
    lg = field(e, 'lgcode')
    found = re.findall(r'\[([a-z0-9]{3,8})\]', lg) or re.findall(r'\b[a-z]{3}\b', lg)
    hit = sorted({tolang(codes2[c]) for c in found if c in codes2}) if len(found) <= 12 else []
    if re.search(r'(?<!anti-)s[eé]mit(ic|isch|ique|sk|ist)', field(e, 'title'), re.I): hit = [ROOT] + hit[:12]
    if not hit: continue
    m = re.match(r'@(\w+)\{([^,]+),', e)
    if not m: continue
    au, ti, yr = field(e, 'author') or field(e, 'editor'), field(e, 'title'), field(e, 'year')
    sig = (au.lower(), ti.lower(), yr)
    if not ti or sig in seen: continue
    seen.add(sig)
    where = field(e, 'journal') or field(e, 'booktitle') or field(e, 'publisher') or field(e, 'school') or field(e, 'series')
    vol = field(e, 'volume')
    if vol and field(e, 'journal'): where += ' ' + vol
    if field(e, 'pages') and m.group(1).lower() in ('article', 'incollection', 'inproceedings'): where += ': ' + field(e, 'pages')
    doc = [re.split(r'[(]', t)[0].strip() for t in re.split(r'[;,]', field(e, 'hhtype'))]
    bib.append([m.group(2), au, yr, ti, where, field(e, 'address'), [d for d in doc if d], hit, field(e, 'glottolog_ref_id')])
bib.sort(key=lambda b: (b[1].lower(), b[2]))
dump('bibliography.json', bib)
print(len(languages), 'languages;', len(forms), 'word forms;', len(inv), 'inventories;', len(gids), 'x', len(feats), 'typology;', len(bib), 'references')
print(collections.Counter(l['branch'] for l in languages))
