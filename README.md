# The Semitic Workshop

An open reference and teaching site for the Semitic language family: all 96 languages in Glottolog, grammar sketches, sound laws, cognates, interactive workshops and four linked databases. It is written for two audiences at once. A switch at the top of every page changes between **Beginner** (plain explanations) and **Advanced** (the technical account, with references).

The site is plain HTML, CSS and JavaScript. There is no build step, no server and no tracking.

## What is in it

| Area | Pages |
|---|---|
| Start | Home, a translator (English and every Semitic language), an eight-lesson learning path with quizzes, flashcards, seminar tasks |
| Practise | Study path per language with saved progress; script trainer (letter charts, quizzes, reading, spelling, tracing pad, letter shapes, vowel signs) for seven scripts; vocabulary trainer; grammar drill; phrasebook for five living languages |
| Languages | Atlas with map and filters, a page for each of the 96 languages, family tree (three models), timeline, coverage table |
| Workshops | Sound explorer, root machine, paradigm comparer, reconstruction lab, subgrouping lab, script workshop, compare two languages |
| Databases | Cognates (119 sets), basic word lists (2,396 forms), grammar features (195 × 33), sound inventories (40), bibliography (1,615 works), glossary |
| Read | Eight essays on history and method, an interlinear text reader, about and sources |

**How deep the coverage goes.** 24 languages have a grammar sketch written for this site. The other 72 have a short profile plus whatever the databases hold for them. Every language page states which of the two it is, and the Coverage page lists them all. The sketches are introductions drawn from the standard handbooks; they are not peer reviewed.

## Run it locally

Any static file server works:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` straight from disk does not work, because browsers block module scripts on `file:` URLs.

## Publish on GitHub Pages

Repository **Settings → Pages → Build and deployment → Deploy from a branch**, branch `main`, folder `/ (root)`. The empty `.nojekyll` file tells Pages to serve the files as they are.

## Layout

```
index.html        page shell
css/              design system and font declarations
js/app.js         router, navigation, level switch, site search
js/core.js        data loading, markup, citations, pop-ups
js/views/         one module per page or group of pages
content/          everything written for the site, as readable JavaScript modules
data/             JSON built from the open datasets
fonts/            bundled web fonts (SIL Open Font Licence)
tools/            scripts that rebuild data/ and check the content
```

## Editing content

All prose lives in `content/`. A grammar sketch is one entry in `content/grammars.js`; a profile is one line in `content/profiles.js`. To turn a profile into a sketch, delete the line in `profiles.js` and add an entry to `grammars.js` under the same Glottolog code.

Inline markup: `*form*` for a cited form, `**bold**`, and links in double square brackets written as `kind:id` with an optional `|label`. The kinds are `l` (language, by Glottolog code), `t` (glossary term), `r` (reference key from the bibliography), `c` (cognate set) and `w` (a page of the site). Do not wrap a starred reconstruction in asterisks; write `*kalb-` as it is.

After editing, run:

```
node tools/build_cited.mjs   # refresh data/cited.json from the reference keys used
node tools/validate.mjs      # check every link, reference, paradigm and data shape
```

## Rebuilding the data

```
python3 tools/build_data.py <folder for source files> --fetch   # downloads the CLDF sources and writes data/*.json
node tools/build_map.mjs <folder with node_modules>             # base map; needs world-atlas, topojson-client, d3-geo
node tools/build_cited.mjs
```

## The translator

`js/dict.js` matches words across scripts and spellings and looks them up in `data/dictionary.json`; `js/online.js` calls two free public services that need no key, only when the reader presses Translate: MyMemory (whole sentences in the languages listed in `MT`) and Wiktionary (single words). Rebuild the dictionary with `python3 -I tools/build_dict.py <folder of clones> <folder of Wiktionary extracts>`; the script lists what it needs, and `tools/filter_wiktionary.py` prepares the extracts.

## Testing

`tools/smoke.mjs` opens every page at desktop and phone widths in both levels and fails on console errors, sideways overflow or tell-tale text such as “undefined”. It needs `playwright-core` and a Chromium build:

```
python3 -m http.server 8765 &
PLAYWRIGHT_MODULES=<folder holding node_modules> CHROME=<path to chromium> node tools/smoke.mjs
```

## Data and licences

See [DATA.md](DATA.md). In short: Glottolog, PHOIBLE and Grambank are CC BY 4.0; the word lists (Kitchen et al. 2009, Lexibank) are CC BY-NC 4.0, so the site as it stands is for non-commercial use. The fonts are under the SIL Open Font Licence.

No licence has been chosen yet for the site’s own text and code. Until one is added, the usual default applies: all rights reserved by the repository owner.

## Corrections

Corrections are welcome, above all from specialists in the smaller languages. Please open an issue or a pull request and cite a source.
