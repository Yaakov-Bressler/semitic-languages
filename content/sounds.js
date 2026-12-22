// Proto-Semitic consonants and their regular reflexes. Edit here; tools/validate.mjs checks the shape.
export const SOUND_LANGS = [
  ['akk', 'Akkadian', 'akka1240'], ['ug', 'Ugaritic', 'ugar1238'], ['ph', 'Phoenician', 'phoe1239'], ['heb', 'Biblical Hebrew', 'anci1244'],
  ['oa', 'Old Aramaic (spelling)', 'olda1245'], ['syr', 'Syriac', 'clas1252'], ['ar', 'Classical Arabic', 'stan1318'],
  ['sab', 'Sabaic', 'saba1279'], ['gz', 'Geʿez', 'geez1241'], ['am', 'Amharic', 'amha1245'], ['mh', 'Mehri', 'mehr1241'],
];
// [symbol, place, manner, reflexes in SOUND_LANGS order, plain description, note, example cognate ids]
export const SOUNDS = [
  ['ʔ', 'glottal', 'voiceless stop', ['Ø', 'ʾ', 'ʾ', 'ʾ', 'ʾ', 'ʾ', 'ʾ', 'ʾ', 'ʾ', 'Ø (ʾ)', 'ʾ, Ø'], 'The catch in the middle of “uh-oh”.', 'Akkadian drops it, usually lengthening a neighbouring vowel (*raʔš- > rēšu). Ugaritic has three alif signs, one for each following vowel, which is precious evidence for Ugaritic vowels.', ['head', 'father', 'nose']],
  ['h', 'glottal', 'voiceless fricative', ['Ø', 'h', 'h', 'h', 'h', 'h', 'h', 'h', 'h', 'Ø', 'h'], 'Plain h.', 'Lost in Akkadian; merged with the other gutturals and mostly lost in Amharic.', ['go', 'river']],
  ['ʕ', 'pharyngeal', 'voiced fricative', ['Ø (a > e)', 'ʿ', 'ʿ', 'ʿ', 'ʿ', 'ʿ', 'ʿ', 'ʿ', 'ʿ', 'Ø (ʾ)', 'ʾ, Ø'], 'A squeezed sound made deep in the throat (Arabic ʿayn).', 'Akkadian lost it but it coloured a neighbouring *a* to *e*: *baʕl- > bēlu.', ['eye', 'lord', 'dust']],
  ['ḥ', 'pharyngeal', 'voiceless fricative', ['Ø (a > e)', 'ḥ', 'ḥ', 'ḥ', 'ḥ', 'ḥ', 'ḥ', 'ḥ', 'ḥ', 'h, Ø', 'ḥ'], 'A strong breathy h made in the throat, as in *Muḥammad*.', 'Behaves like ʕ in Akkadian: *ptḥ > petû “open”.', ['open', 'new', 'dream']],
  ['ġ', 'velar/uvular', 'voiced fricative', ['ḫ, Ø', 'ġ', 'ʿ', 'ʿ', 'ʿ', 'ʿ', 'ġ', 'ġ', 'ʿ', 'Ø (ʾ)', 'ġ'], 'A gargled g, like a French r.', 'Merged with ʕ in the Hebrew and Aramaic scripts. Greek spellings such as *Gaza* for ʿAzzâ show the old sound survived in speech into the Hellenistic period. The Akkadian outcome is disputed.', ['small', 'grape']],
  ['ḫ', 'velar/uvular', 'voiceless fricative', ['ḫ', 'ḫ', 'ḥ', 'ḥ', 'ḥ', 'ḥ', 'ḫ', 'ḫ', 'ḫ', 'h, Ø', 'x'], 'The ch of *Loch* or *Bach*.', 'Merged with ḥ in Canaanite and Aramaic.', ['brother', 'five', 'moon']],
  ['k', 'velar', 'voiceless stop', ['k', 'k', 'k', 'k', 'k', 'k', 'k', 'k', 'k', 'k', 'k'], 'Plain k.', 'Becomes ḵ [x] after a vowel in Hebrew and Aramaic (begadkefat). Palatalised in Mehri *šəbdīt* “liver”.', ['dog', 'liver', 'star']],
  ['g', 'velar', 'voiced stop', ['g', 'g', 'g', 'g', 'g', 'g', 'ǧ', 'g', 'g', 'g', 'g'], 'Plain g.', 'Fronted to ǧ [ɟ~dʒ] in Classical Arabic; Cairene Arabic and parts of Yemen have [g].', ['garden', 'camel']],
  ['ḳ', 'velar', 'emphatic stop', ['q', 'q', 'q', 'q', 'q', 'q', 'q', 'q', 'q', 'q', 'ḳ'], 'An emphatic k: originally k with a pop of the glottis (ejective), as Ethiopia still says it.', 'Ejective [kʼ] in Ethiosemitic and Modern South Arabian; backed to uvular [q] in Arabic.', ['horn', 'grave', 'near']],
  ['y', 'palatal', 'glide', ['Ø, y', 'y', 'y', 'y', 'y', 'y', 'y', 'y', 'y', 'y', 'y'], 'The y of *yes*.', 'Lost at the start of Akkadian words: *yad- > idu.', ['hand', 'right', 'day']],
  ['š', 'alveolar/palatal', 'voiceless fricative (s₁)', ['š', 'š', 'š', 'š', 'š', 'š', 's', 's¹', 's', 's (š)', 'h, š'], 'Written š, but probably pronounced [s].', 'Epigraphers write it s¹. Akkadian, Canaanite and Aramaic shifted it to [ʃ]; Arabic and Geʿez merged it with *s. In Mehri it often became h: *šim- > ham “name”.', ['name', 'hear', 'peace']],
  ['s', 'alveolar', 'voiceless affricate/fricative (s₃)', ['s', 's', 's', 's', 's', 's', 's', 's³', 's', 's', 's'], 'Written s, but probably pronounced [ts].', 'Epigraphers write it s³. Early Akkadian and Egyptian transcriptions support an affricate [ts].', ['bind', 'throne']],
  ['ś', 'lateral', 'voiceless fricative (s₂)', ['š', 'š', 'š', 'ś', 'š', 's', 'š', 's²', 'ś (> s)', 's', 'ś'], 'A hissed l, like Welsh ll.', 'Still a lateral [ɬ] in Modern South Arabian. Hebrew wrote it with the letter šin (שׂ) and later merged it with s. Greek *balsamon*, from the word behind Hebrew bōśem, keeps an echo of the l.', ['belly', 'hair', 'three']],
  ['ṣ́', 'lateral', 'emphatic (ḍ)', ['ṣ', 'ṣ', 'ṣ', 'ṣ', 'q', 'ʿ', 'ḍ', 'ḍ', 'ḍ (> ṣ)', 'ṣ, ṭ', 'ź'], 'The emphatic partner of ś.', 'The great shibboleth of Semitic. Old Aramaic spells it q, later Aramaic ʿ: “earth” is *ʾrqʾ* and then *ʾarʿā*. Arabic is *luġat aḍ-ḍād*, “the language of the ḍād”.', ['earth', 'rib', 'sheep']],
  ['ṯ', 'interdental', 'voiceless fricative', ['š', 'ṯ', 'š', 'š', 'š', 't', 'ṯ', 'ṯ', 's', 's', 'ṯ'], 'The th of *think*.', 'Hebrew š, Aramaic t, Arabic ṯ is the most useful set to memorise: šālōš, tlāṯā, ṯalāṯ “three”.', ['bull', 'two', 'eight']],
  ['ḏ', 'interdental', 'voiced fricative', ['z', 'd (ḏ)', 'z', 'z', 'z', 'd', 'ḏ', 'ḏ', 'z', 'z', 'ḏ'], 'The th of *this*.', 'Hebrew z, Aramaic d, Arabic ḏ: zāhāḇ, dahḇā, ḏahab “gold”.', ['tail', 'fly', 'gold', 'arm']],
  ['ṯ̣', 'interdental', 'emphatic (ẓ)', ['ṣ', 'ẓ', 'ṣ', 'ṣ', 'ṣ', 'ṭ', 'ẓ', 'ẓ', 'ṣ', 'ṣ, ṭ', 'ṯ̣'], 'An emphatic th.', 'Hebrew ṣ, Aramaic ṭ, Arabic ẓ: ṣēl, ṭellālā, ẓill “shade”.', ['shadow', 'bone', 'nail']],
  ['t', 'dental', 'voiceless stop', ['t', 't', 't', 't', 't', 't', 't', 't', 't', 't', 't'], 'Plain t.', 'Becomes ṯ after a vowel in Hebrew and Aramaic.', ['house', 'die', 'daughter']],
  ['d', 'dental', 'voiced stop', ['d', 'd', 'd', 'd', 'd', 'd', 'd', 'd', 'd', 'd', 'd'], 'Plain d.', 'Becomes ḏ after a vowel in Hebrew and Aramaic.', ['blood', 'hand']],
  ['ṭ', 'dental', 'emphatic stop', ['ṭ', 'ṭ', 'ṭ', 'ṭ', 'ṭ', 'ṭ', 'ṭ', 'ṭ', 'ṭ', 'ṭ', 'ṭ'], 'An emphatic t.', 'Ejective [tʼ] in Ethiosemitic, pharyngealised [tˤ] in Arabic.', ['good', 'taste']],
  ['z', 'alveolar', 'voiced fricative/affricate', ['z', 'z', 'z', 'z', 'z', 'z', 'z', 'z', 'z', 'z', 'z'], 'Plain z (perhaps [dz]).', '', ['seed', 'strong']],
  ['ṣ', 'alveolar', 'emphatic fricative/affricate', ['ṣ', 'ṣ', 'ṣ', 'ṣ', 'ṣ', 'ṣ', 'ṣ', 'ṣ', 'ṣ', 'ṣ, ṭ', 'ṣ'], 'An emphatic s, originally close to [tsʼ].', 'Affricate [tsʼ] survives in Tigrinya and in traditional readings of Geʿez.', ['image']],
  ['p', 'labial', 'voiceless stop', ['p', 'p', 'p', 'p', 'p', 'p', 'f', 'f', 'f', 'f', 'f'], 'Plain p.', 'Became f in Arabic, Ancient South Arabian, Ethiosemitic and Modern South Arabian.', ['open', 'mouth', 'soul', 'dust']],
  ['b', 'labial', 'voiced stop', ['b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b'], 'Plain b.', 'Becomes ḇ [v] after a vowel in Hebrew and Aramaic.', ['father', 'son', 'house']],
  ['m', 'labial', 'nasal', ['m', 'm', 'm', 'm', 'm', 'm', 'm', 'm', 'm', 'm', 'm'], 'Plain m.', 'Word-final m of the case endings (mimation) became n (nunation) in Arabic and Aramaic.', ['water', 'king', 'die']],
  ['n', 'dental', 'nasal', ['n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n'], 'Plain n.', 'Assimilates to a following consonant in Akkadian and Northwest Semitic: *ʔanp- > appu, ʾap̄ “nose”.', ['nose', 'soul', 'eye']],
  ['r', 'alveolar', 'liquid', ['r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r'], 'Rolled r.', '', ['head', 'horn']],
  ['l', 'alveolar', 'liquid', ['l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l (w)'], 'Plain l.', 'Mehri turns some l into w: *kalb- > kawb “dog”.', ['dog', 'heart', 'night']],
  ['w', 'labial', 'glide', ['w > Ø', 'y- / w', 'y- / w', 'y- / w', 'y- / w', 'y- / w', 'w', 'w', 'w', 'w', 'w'], 'Plain w.', 'At the start of a word *w became y in Northwest Semitic: *warḫ- > yārēaḥ “moon”. This is a defining innovation of that branch.', ['moon', 'bear', 'sit']],
];
export const VOWELS = [
  ['a', ['a', 'a', 'ā / e / a', 'a', 'a', 'a', 'ä']], ['i', ['i', 'i', 'ē / i / e', 'e', 'i', 'ə', 'ə']], ['u', ['u', 'u', 'ō / o / u', 'o / u', 'u', 'ə', 'ə']],
  ['ā', ['ā', 'ā', 'ō', 'ā', 'ā', 'ā', 'a']], ['ī', ['ī', 'ī', 'î', 'ī', 'ī', 'i', 'i']], ['ū', ['ū', 'ū', 'û', 'ū', 'ū', 'u', 'u']],
  ['ay', ['ī / ē', 'ê', 'ayi / ê', 'ay', 'ay', 'e', 'e']], ['aw', ['ū', 'ô', 'āwe / ô', 'aw', 'aw', 'o', 'o']],
];
export const VOWEL_LANGS = ['Akkadian', 'Ugaritic', 'Hebrew (Tiberian)', 'Syriac', 'Arabic', 'Geʿez', 'Amharic'];

export const COG_LANGS = [['akk', 'Akkadian', 'akka1240'], ['ug', 'Ugaritic', 'ugar1238'], ['heb', 'Hebrew', 'anci1244'], ['syr', 'Syriac', 'clas1252'], ['ar', 'Arabic', 'stan1318'], ['gz', 'Geʿez', 'geez1241'], ['mh', 'Mehri', 'mehr1241']];
// id | field | Proto-Semitic | gloss | akk | ug | heb | syr | ar | gz | mh | note     ("-" = no secure cognate given)
const RAW = `
head|body|raʔš-|head|rēšu|rỉš|rōš|rēšā|raʾs|rəʾs|ḥərōh|
eye|body|ʕayn-|eye|īnu|ʿn|ʿayin|ʿaynā|ʿayn|ʿayn|ʾāyn|
ear|body|ʔuḏn-|ear|uznu|ủdn|ʾōzen|ʾeḏnā|ʾuḏn|ʾəzn|ḥəyḏēn|
nose|body|ʔanp-|nose|appu|ảp|ʾap̄|ʾappē “face”|ʾanf|ʾanf|-|Watch *n* assimilate to *p* in Akkadian and Northwest Semitic.
mouth|body|pay- / pi-|mouth|pû|p|peh|pummā|fam, fū|ʾaf|-|A very short word that most languages later enlarged.
tongue|body|lišān-|tongue|lišānu|lšn|lāšôn|leššānā|lisān|ləssān|əwšēn|Hebrew *ô* from *ā* shows the Canaanite shift.
tooth|body|šinn-|tooth|šinnu|šn|šēn|šennā|sinn|sənn|-|
hair|body|śaʕr-|hair|šārtu|šʿrt|śēʿār|saʿrā|šaʿr|śəʿərt|-|
heart|body|libb-|heart|libbu|lb|lēḇ|lebbā|lubb “core”|ləbb|ḥəwbēb|
hand|body|yad-|hand|idu “arm, side”|yd|yāḏ|ʾīḏā|yad|ʾəd|ḥayd|
palm|body|kapp-|palm of the hand|kappu|kp|kap̄|kappā|kaff|-|kaf|
knee|body|birk-|knee|birku|brk|bereḵ|burkā|rukba|bərk|bark|Arabic *rukba* has swapped the consonants (metathesis).
liver|body|kabid-|liver|kabattu “mood”|kbd|kāḇēḏ|kaḇdā|kabid|kabd|šəbdīt|The liver was the seat of emotion, hence the Akkadian meaning. Same root as “heavy”.
kidney|body|kuly-at-|kidney|kalītu|klyt|kəlāyôṯ (pl.)|kulyāṯā (pl.)|kulya|kʷəlit|kəlyīt|
blood|body|dam-|blood|damu|dm|dām|dmā|dam|dam|-|
bone|body|ʕaṯ̣m-|bone|eṣemtu|ʿẓm|ʿeṣem|ʿaṭmā “thigh”|ʿaẓm|ʿaḍm|-|A textbook case of *ṯ̣. Geʿez spells it with ḍ, because ṣ and ḍ had merged in pronunciation.
belly|body|kariś-|belly|karšu|-|kārēś|karsā|kariš|karś|-|
horn|body|ḳarn-|horn|qarnu|qrn|qeren|qarnā|qarn|qarn|ḳōn|
nail|body|ṯ̣ipr-|fingernail, claw|ṣupru|-|ṣippōren|ṭep̄rā|ẓufr|ṣəfr|-|
arm|body|ḏirāʕ-|arm|-|ḏrʿ|zərôaʿ|drāʿā|ḏirāʿ|mazrāʿt|-|
tail|body|ḏanab-|tail|zibbatu|ḏnb|zānāḇ|dunbā|ḏanab|zanab|ḏənūb|
heel|body|ʕaḳib-|heel|eqbu|ʿqb|ʿāqēḇ|ʿeqbā|ʿaqib|-|-|The name Jacob (*yaʿăqōḇ*) puns on this word in Genesis 25:26.
rib|body|ṣ́ilaʕ-|rib|ṣēlu|ṣlʿ|ṣēlāʿ|ʾelʿā|ḍilaʿ|-|-|Syriac shows *ṣ́ > ʿ, then the first of two ʿ becoming ʾ.
breast|body|ṯady-|breast|-|ṯd|šaḏ|tḏā|ṯady|-|ṯōdi|
father|kin|ʔab-|father|abu|ảb|ʾāḇ|ʾaḇā|ʾab|ʾab|ḥayb|
mother|kin|ʔimm-|mother|ummu|ủm|ʾēm|ʾemmā|ʾumm|ʾəmm|ḥām|
brother|kin|ʔaḫ-|brother|aḫu|ảḫ|ʾāḥ|ʾaḥā|ʾaḫ|ʾəḫʷ|ġā|
sister|kin|ʔaḫ-āt-|sister|aḫātu|ảḫt|ʾāḥôṯ|ḥāṯā|ʾuḫt|ʾəḫt|ġayt|
son|kin|bin-|son|bīnu (rare)|bn|bēn|brā|ibn|-|bər|Aramaic and Mehri have *r* where the rest have *n*. Geʿez uses *wald*.
daughter|kin|bin-t-|daughter|bintu (rare)|bt|baṯ|bartā|bint|-|bərt|
lord|kin|baʕl-|owner, lord, husband|bēlu|bʿl|baʿal|baʿlā|baʿl|bāʿl|bāl|Name of the storm god Baal.
king|kin|mal(i)k-|king, ruler|malku|mlk|meleḵ|malkā|malik|-|-|Akkadian normally says *šarru*. In Hebrew *śar* is a “prince”.
woman|kin|ʔanṯ-at-|woman, wife|aššatu|ảṯt|ʾiššâ|ʾattṯā|ʾunṯā “female”|ʾanəst|-|
widow|kin|ʔalman-at-|widow|almattu|ảlmnt|ʾalmānâ|ʾarmaltā|ʾarmala|-|-|
name|kin|šim-|name|šumu|šm|šēm|šmā|ism|səm|ham|
soul|kin|nap(i)š-|breath, life, self|napištu|npš|nep̄eš|nap̄šā|nafs|nafs|-|Also the ordinary word for “oneself” in many of the languages.
god|kin|ʔil-|god|ilu|ỉl|ʾēl|-|ʾilāh|-|-|Arabic *Allāh* and Syriac *ʾalāhā* go back to the longer form *ʔilāh-.
dog|animals|kalb-|dog|kalbu|klb|keleḇ|kalbā|kalb|kalb|kawb|
bull|animals|ṯawr-|bull, ox|šūru|ṯr|šôr|tawrā|ṯawr|sor|-|Compare Greek *taûros* and Latin *taurus*: an ancient travelling word.
goat|animals|ʕinz-|goat|enzu|ʿz|ʿēz|ʿezzā|ʿanz|-|wōz|
sheep|animals|ṣ́aʔn-|sheep and goats|ṣēnu|ṣỉn|ṣōn|ʿānā|ḍaʾn|-|-|
donkey|animals|ḥimār-|donkey|imēru|ḥmr|ḥămôr|ḥmārā|ḥimār|-|-|
camel|animals|gamal-|camel|gammalu (loan)|-|gāmāl|gamlā|ǧamal|gamal|-|English *camel* comes from this word through Greek. The late Akkadian form is borrowed.
leopard|animals|namir-|leopard|nimru|-|nāmēr|nemrā|namir|namr|-|
wolf|animals|ḏiʔb-|wolf, jackal|zību|-|zəʾēḇ|dēḇā|ḏiʾb|zəʾb|-|In Geʿez the word means “hyena”.
fly|animals|ḏubb-|fly|zubbu|-|zəḇûḇ|debbāḇā|ḏubāb|zənb|ḏəbbēt|Beelzebub: *baʿal zəḇûḇ*, “lord of flies”.
scorpion|animals|ʕaḳrab-|scorpion|aqrabu|ʿqrb|ʿaqrāḇ|ʿeqqarḇā|ʿaqrab|ʿaqrab|-|
bear-animal|animals|dubb-|bear|dabû|-|dōḇ|debbā|dubb|dəbb|-|
eagle|animals|našr-|eagle, vulture|našru|nšr|nešer|nešrā|nasr|nəsr|-|
lamb|animals|ʔimmar-|lamb|immeru|ỉmr|-|ʾemmrā|ʾimmar|-|-|
sun|nature|šamš-|sun|šamšu|špš|šemeš|šemšā|šams|-|-|Ugaritic *p* is a sporadic change.
sky|nature|šamāy-|sky, heaven|šamû|šmm|šāmayim|šmayyā|samāʾ|samāy|-|
earth|nature|ʔarṣ́-|earth, land|erṣetu|ảrṣ|ʾereṣ|ʾarʿā|ʾarḍ|-|-|Old Aramaic spells it *ʾrq*. Geʿez replaced it with *mədr*.
water|nature|māy- / may-|water|mû|my|mayim|mayyā|māʾ|māy|ḥəmōh|
star|nature|kabkab-|star|kakkabu|kbkb|kôḵāḇ|kawkḇā|kawkab|kokab|kəbkēb|A doubled two-consonant root. *kabkab* became *kawkab* in most of the west.
moon|nature|warḫ-|moon, month|warḫu|yrḫ|yārēaḥ|yarḥā|taʾrīḫ “dating”|warḫ|wōrəx|
day|nature|yawm-|day|ūmu|ym|yôm|yawmā|yawm|yom|ḥəyawm “sun”|
night|nature|layl-|night|līliātu “evening”|ll|laylâ|lelyā|layl|lelit|-|
fire|nature|ʔiš-|fire|išātu|ỉšt|ʾēš|ʾeššāṯā|-|ʾəsāt|-|Arabic replaced it with *nār*, related to *nūr* “light”.
stone|nature|ʔabn-|stone|abnu|ảbn|ʾeḇen|-|-|ʾəbn|-|
tree|nature|ʕiṣ́-|tree, wood|iṣu|ʿṣ|ʿēṣ|-|ʿiḍāh “thorn trees”|ʿəḍ|-|Biblical Aramaic *ʾāʿ* “wood” shows the regular Aramaic treatment of *ṣ́.
shadow|nature|ṯ̣ill-|shade|ṣillu|ẓl|ṣēl|ṭellālā|ẓill|ṣəlālot|-|
wind|nature|rūḥ-|wind, spirit|-|rḥ|rûaḥ|rūḥā|rūḥ, rīḥ|-|-|
dust|nature|ʕapar-|dust, soil|eperu|ʿpr|ʿāp̄ār|ʿap̄rā|ʿafar|ʿafar|-|
lightning|nature|barḳ-|lightning|berqu|brq|bārāq|barqā|barq|mabraq|-|Hannibal Barca carries this word in his surname.
river|nature|nahar-|river|nāru|nhr|nāhār|nahrā|nahr|-|-|Aram-Naharaim, “Aram of the two rivers”.
gold|nature|ḏahab-|gold|-|-|zāhāḇ|dahḇā|ḏahab|-|-|
seed|nature|zarʕ-|seed|zēru|drʿ|zeraʿ|zarʿā|zarʿ|zarʾ|-|
grape|nature|ʕinab-|grape|inbu “fruit”|ġnb|ʿēnāḇ|ʿenbṯā|ʿinab|-|-|Ugaritic *ġ* here is irregular, a well-known puzzle.
noon|nature|ṯ̣uhr-|midday|-|-|ṣohŏrayim|ṭahrā|ẓuhr|-|ṯ̣ōhər|
house|culture|bayt-|house|bītu|bt|bayiṯ|baytā|bayt|bet|bayt|The letter B is a picture of this word.
bread|culture|laḥm-|staple food|-|lḥm|leḥem|laḥmā|laḥm “meat”|-|-|Bread in the north, meat in Arabia; Soqotri has “fish”. The original meaning was something like “solid food”.
salt|culture|milḥ-|salt|-|mlḥt|melaḥ|melḥā|milḥ|-|məlḥāt|
honey|culture|dibš-|honey, syrup|dišpu|-|dəḇaš|deḇšā|dibs|-|dabh|Akkadian swapped the last two consonants.
oil|culture|šamn-|oil, fat|šamnu|šmn|šemen|šumnā|samn|-|-|
milk|culture|ḥalab-|milk|-|ḥlb|ḥālāḇ|ḥalḇā|ḥalīb|ḥalib|-|
wine|culture|wayn-|wine|-|yn|yayin|-|wayn “grapes”|wayn|-|A culture word shared with Indo-European (*wine*, Greek *oînos*) and Kartvelian; the direction of borrowing is debated.
garden|culture|gann-|garden|-|gn|gan|gannṯā|ǧanna|gannat|-|
bow|culture|ḳawš-t-|bow|qaštu|qšt|qešeṯ|qeštā|qaws|qast|-|
grave|culture|ḳabr-|grave|qabru|qbr|qeḇer|qaḇrā|qabr|maqbart|ḳōbər|
image|culture|ṣalm-|image, statue|ṣalmu|ṣlm|ṣelem|ṣalmā|ṣanam (loan)|-|-|
brick|culture|labin-at-|brick|libittu|lbnt|ləḇēnâ|lḇettā|labina|-|-|
throne|culture|kussiʔ-|throne, chair|kussû|ksủ|kissēʾ|kursyā|kursī (loan)|-|-|Ultimately Sumerian *gu-za*. Aramaic has a dissimilated *-rs-*, and Arabic took the word from Aramaic.
peace|culture|šalām-|wholeness, peace|šalāmu|šlm|šālôm|šlāmā|salām|salām|səlōm|From the root *š-l-m* “be whole”.
all|culture|kull-|all|kalu|kl|kōl|kul|kull|kʷəll|kāl|
place|culture|ʔaṯr-|trace, place|ašru|ảṯr|ʾăšer “which”|ʾaṯrā|ʾaṯar|ʾasar|-|Hebrew turned “place where” into its relative word, a classic case of grammaticalisation.
two|numbers|ṯin-|two|šina|ṯn|šənayim|trēn|iṯnān|-|ṯərōh|Again *r* in Aramaic and Mehri, as in “son”. Geʿez uses *kəlʾe*, cognate with “both”.
three|numbers|śalāṯ-|three|šalāš|ṯlṯ|šālōš|tlāṯā|ṯalāṯ|śalās|śāṯayt|Only Geʿez and the South Arabian languages keep *ś; elsewhere it assimilated to *ṯ.
five|numbers|ḫamš-|five|ḫamiš|ḫmš|ḥāmēš|ḥammeš|ḫams|ḫams|xəmmōh|
seven|numbers|šabʕ-|seven|sebe|šbʿ|šeḇaʿ|šḇaʿ|sabʿ|sabʿ|yəbayt|
eight|numbers|ṯamāniy-|eight|samāne|ṯmn|šəmōneh|tmānē|ṯamānin|samāni|ṯəmənyīt|
eat|verbs|ʔ-k-l|eat|akālu|ảkl|ʾāḵal|ʾeḵal|ʾakala|ʾəkl “food”|-|
drink|verbs|š-t-y|drink|šatû|šty|šāṯâ|ʾeštī|-|satya|-|
hear|verbs|š-m-ʕ|hear|šemû|šmʿ|šāmaʿ|šmaʿ|samiʿa|samʿa|hūma|
die|verbs|m-w-t|die|mâtu|mt|mēṯ|mīṯ|māta|mota|mōt|
bear|verbs|w-l-d|give birth|walādu|yld|yālaḏ|īleḏ|walada|walada|-|
sit|verbs|w-ṯ-b|sit, dwell|wašābu|yṯb|yāšaḇ|īṯeḇ|waṯaba “jump”|ʾawsaba “marry”|-|A famous false friend: an old Arabic anecdote has a Himyarite king say *ṯib!* “sit!” to a visitor, who jumps off a wall.
build|verbs|b-n-y|build|banû|bny|bānâ|bnā|banā|-|-|
take|verbs|l-ḳ-ḥ|take|leqû|lqḥ|lāqaḥ|-|laqiḥa “conceive”|-|-|
give|verbs|n-t-n ~ n-d-n|give|nadānu|ytn|nāṯan|nettel (fut.)|-|-|-|No single root can be reconstructed; Phoenician also has *ytn*.
know|verbs|w-d-ʕ ~ y-d-ʕ|know|edû|ydʿ|yāḏaʿ|īḏaʿ|-|ʾaydəʿa “inform”|wīda|
weep|verbs|b-k-y|weep|bakû|bky|bāḵâ|bḵā|bakā|bakaya|bəkōh|
near|verbs|ḳ-r-b|be near|qerēbu|qrb|qāraḇ|qreḇ|qaruba|qarba|ḳərūb|
open|verbs|p-t-ḥ|open|petû|ptḥ|pāṯaḥ|pṯaḥ|fataḥa|fatḥa|fətūḥ|
heavy|verbs|k-b-d|be heavy|kabātu|kbd|kāḇēḏ|-|-|kabda|-|Akkadian has *t* for *d*.
new|verbs|ḥ-d-ṯ|be new|eššu|ḥdṯ|ḥāḏāš|ḥaḏtā|ḥadīṯ|ḥaddis|-|
good|verbs|ṭayb- / ṭāb-|good|ṭābu|ṭb|ṭôḇ|ṭāḇ|ṭayyib|-|-|
dream|verbs|ḥ-l-m|dream|-|ḥlm|ḥălôm|ḥelmā|ḥulm|ḥəlm|-|
be|verbs|k-w-n|be firm, be|kânu|kn|kûn|kān|kāna|kona|-|
go-up|verbs|ʕ-l-y|go up|elû|ʿly|ʿālâ|ʿallī|ʿalā|-|-|The preposition *ʕalay* “on” belongs here.
small|verbs|ṣ-ġ-r|be small|ṣeḫēru|ṣġr|ṣāʿîr|zʿōrā|ṣaġīr|-|-|Shows *ġ. The Aramaic initial z is irregular.
bind|verbs|ʔ-s-r|bind|esēru|ảsr|ʾāsar|ʾesar|ʾasara|ʾasara|-|
strong|verbs|ʕ-z-z|be strong|ezzu “fierce”|ʿz|ʿaz|ʿazzīz|ʿazīz|ʿazaza|-|
taste|verbs|ṭ-ʕ-m|taste|ṭēmu “reason”|ṭʿm|ṭāʿam|ṭʿem|ṭaʿima|ṭəʿma|-|
right|verbs|yamīn-|right hand|imittu|ymn|yāmîn|yammīnā|yamīn|yamān|ḥaymǝl|South was “the right side” when you faced east, hence *Yemen* and *Benjamin*.
go|verbs|h-l-k|go, walk|alāku|hlk|hālaḵ|hallek|halaka “perish”|-|-|
holy|verbs|ḳ-d-š|be holy|qadāšu|qdš|qāḏôš|qaddīš|quddūs|qəddus|-|
write|verbs|k-t-b|write|-|-|kāṯaḇ|kṯaḇ|kataba|-|kətūb (loan)|Central Semitic only. Akkadian says *šaṭāru*, Geʿez *ṣaḥafa*.
kill|verbs|ḳ-t-l|kill|-|-|qāṭal|qṭal|qatala|qatala|-|Hebrew and Aramaic *ṭ* is assimilated to the emphatic *q*. This root is the model verb of many grammars.
`;
const FIX = { 'bear-animal': 'bear (animal)' };
export const COGNATES = RAW.trim().split('\n').map(l => {
  const [id, field, ps, gloss, akk, ug, heb, syr, ar, gz, mh, note] = l.split('|');
  const r = {}; Object.entries({ akk, ug, heb, syr, ar, gz, mh }).forEach(([k, v]) => { if (v && v !== '-') r[k] = v; });
  return { id, field, ps, gloss: FIX[id] || gloss, r, note: note || '' };
});
export const FIELDS = { body: 'Body', kin: 'People and kinship', animals: 'Animals', nature: 'Nature', culture: 'Home and culture', numbers: 'Numbers', verbs: 'Verbs and qualities' };
