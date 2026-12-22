#!/usr/bin/env python3
"""Reduce a kaikki.org Wiktionary extract to headwords with their English glosses, one JSON array per line.

    curl https://kaikki.org/dictionary/Amharic/kaikki.org-dictionary-Amharic.jsonl | python3 -I tools/filter_wiktionary.py > <folder>/Amharic.lem

Inflected forms, spelling variants, names and affixes are left out. tools/build_dict.py reads the result.
"""
import json
import sys

for line in sys.stdin.buffer:
    if b'"senses"' not in line: continue
    d=json.loads(line)
    if d.get('pos') in ('name','character','symbol','suffix','prefix','affix','infix','root','punct','phrase','proverb','romanization','combining_form','abbrev'): continue
    gl=[]
    for s in d.get('senses',[]):
        if s.get('form_of') or s.get('alt_of') or {'form-of','alt-of','obsolete','no-gloss'}&set(s.get('tags',[])): continue
        g=(s.get('glosses') or [''])[-1]
        if g: gl.append(g)
    if not gl: continue
    rom=next((f['form'] for f in d.get('forms',[]) if 'romanization' in f.get('tags',[])),'')
    can=next((f['form'] for f in d.get('forms',[]) if 'canonical' in f.get('tags',[])),'')
    print(json.dumps([d['word'],can,rom,d['pos'],gl[:6]],ensure_ascii=False))
