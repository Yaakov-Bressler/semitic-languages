# Data sources

Everything under `data/` is derived from the open datasets below by `tools/build_data.py`, without editing values. If you reuse the data, cite the original source rather than this site.

| File | Source | Licence | What is taken |
|---|---|---|---|
| `languages.json` | Hammarström, H., Forkel, R., Haspelmath, M. & Bank, S. *Glottolog 5.4*. Leipzig: Max Planck Institute for Evolutionary Anthropology. https://glottolog.org (CLDF: `glottolog/glottolog-cldf`) | CC BY 4.0 | The 96 language-level entries under Semitic (`semi1276`), their classification, coordinates, countries, endangerment status (AES), level of description (MED) and dialect names |
| `bibliography.json`, `cited.json` | Glottolog 5.4 reference list (`hh.bib`) | CC BY 4.0 | 1,615 references tagged for a Semitic language, or with “Semitic” in the title. `cited.json` is the subset cited in the site’s own text |
| `wordlist.json` | Kitchen, A., Ehret, C., Assefa, S. & Mulligan, C. J. 2009. Bayesian phylogenetic analysis of Semitic languages identifies an Early Bronze Age origin of Semitic in the Near East. *Proceedings of the Royal Society B* 276: 2703–2710. doi:10.1098/rspb.2009.0408 (CLDF: `lexibank/kitchensemitic`) | CC BY-NC 4.0 | 2,396 forms for 97 meanings in 25 varieties, with the source’s cognate classes |
| `phonemes.json` | Moran, S. & McCloy, D. (eds.) 2019. *PHOIBLE 2.0*. Jena: Max Planck Institute for the Science of Human History. https://phoible.org (CLDF: `cldf-datasets/phoible`) | CC BY 4.0 | 40 inventories for 25 Semitic languages (29 varieties before dialects are filed under their language) |
| `typology.json` | Skirgård, H. et al. 2023. Grambank reveals the importance of genealogical constraints on linguistic diversity and highlights the impact of language loss. *Science Advances* 9(16): eadg6175. https://grambank.clld.org (CLDF: `grambank/grambank`, v1.0) | CC BY 4.0 | 195 features for 33 Semitic languages |
| `map.json` | Natural Earth 1:50m land and country boundaries, via the `world-atlas` package | Public domain | Coastlines and borders, pre-projected by `tools/build_map.mjs` |

## Notes on how the data were joined

- **Dialects.** A few records describe a dialect (Chaha, Ezha, Gumer, Soddo in PHOIBLE; Chaha, Geto, Soddo in the word lists; Batha in Grambank). They are filed under the language to which Glottolog assigns the dialect, and keep the source’s name for the variety.
- **Ogaden Arabic.** The Lexibank edition of the word lists gives this variety the Glottolog code of a Somali dialect. Glottolog has no entry for it, so it appears in the word lists and the subgrouping lab but has no language page.
- **Cognate classes.** About one form in ten has no cognate class in the Lexibank edition. Those forms are shown but are left out of every count of shared cognates.
- **Bibliography.** References tagged for a dialect or for the Arabic macrolanguage are attached to the corresponding language-level entry. Author names and titles keep Glottolog’s spelling.

## Content written for this site

The files under `content/` (grammar sketches, profiles, sound correspondences, cognate sets, paradigms, verb-stem tables, classification features, texts, essays, glossary, lessons) were compiled for this site from the handbooks cited on each page, chiefly Huehnergard & Pat-El (eds.) 2019, Lipiński 1997, Kogan 2011 and 2015, Militarev & Kogan 2000–2005 and Leslau 1987. They are summaries of published scholarship, not new research, and have not been peer reviewed.

## Fonts

Gentium Book Plus (SIL International), IBM Plex Sans (IBM) and the Noto fonts for Ugaritic, Phoenician, Imperial Aramaic, Old South Arabian, Old North Arabian, Syriac, Ethiopic, Hebrew and Arabic (Google). All are licensed under the SIL Open Font Licence 1.1; see `fonts/NOTICE.md`.
