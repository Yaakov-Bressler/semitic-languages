// Material for the script trainer. letters: [sign, name, sound, tip]; words: [spelling, transliteration, meaning].
// Words are given in their normal modern spelling without vowel marks.
const W = s => s.trim().split('\n').map(l => l.trim().split(/\s*\|\s*/));
export const ALPHABETS = [
  { id: 'hebrew', name: 'Hebrew', cls: 'heb', dir: 'rtl', lang: 'hebr1245', voice: 'he',
    note: 'Twenty-two letters, all consonants, written right to left. Five letters take a different shape at the end of a word. The letters ו and י also stand for the vowels o/u and i/e.',
    finals: { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' },
    letters: W(`א | alef | ʾ | Silent today, or a catch in the throat. It carries a vowel.
      ב | bet | b, v | b at the start of a word, often v elsewhere.
      ג | gimel | g | Always hard, as in “go”.
      ד | dalet | d |
      ה | he | h | At the end of a word it usually marks the vowel a.
      ו | vav | v, o, u | A consonant v, or the vowels o and u.
      ז | zayin | z |
      ח | ḥet | ḥ | A throat h; most Israelis say it like ch in “loch”.
      ט | ṭet | ṭ | Today an ordinary t.
      י | yod | y, i | The smallest letter. Also the vowel i.
      כ | kaf | k, kh | Final form ך.
      ל | lamed | l | The tallest letter.
      מ | mem | m | Final form ם.
      נ | nun | n | Final form ן.
      ס | samekh | s |
      ע | ʿayin | ʿ | A throat sound; silent for many speakers.
      פ | pe | p, f | Final form ף.
      צ | ṣade | ṣ | Today ts as in “cats”. Final form ץ.
      ק | qof | q | Today an ordinary k.
      ר | resh | r |
      ש | shin | š, s | sh, and in some words s.
      ת | tav | t |`),
    words: W(`שלום | šalom | peace, hello
      מלך | melekh | king
      בית | bayit | house
      כלב | kelev | dog
      אב | av | father
      אם | em | mother
      יד | yad | hand
      עין | ʿayin | eye
      מים | mayim | water
      שמש | šemeš | sun
      לב | lev | heart
      ראש | roš | head
      ספר | sefer | book
      יום | yom | day
      לילה | layla | night
      ארץ | ʾereṣ | land, earth
      שם | šem | name
      בן | ben | son
      בת | bat | daughter
      אח | aḥ | brother
      שנה | šana | year
      דבר | davar | word, thing
      עיר | ʿir | city
      דרך | derekh | way, road
      טוב | ṭov | good
      גדול | gadol | big
      קטן | qaṭan | small
      אחד | eḥad | one
      שלוש | šaloš | three
      לחם | leḥem | bread
      זהב | zahav | gold
      כסף | kesef | silver, money
      נפש | nefeš | soul
      עץ | ʿeṣ | tree
      גן | gan | garden`) },
  { id: 'arabic', name: 'Arabic', cls: 'arab', dir: 'rtl', lang: 'stan1318', voice: 'ar', joins: true, nonjoin: 'اأإآدذرزو',
    note: 'Twenty-eight letters, written right to left and joined up, so most letters change shape with their position in the word. Dots tell apart letters that share a body. Short vowels are normally not written.',
    letters: W(`ا | ʾalif | ā, ʾ | A tall stroke. Long ā, or a seat for the glottal stop.
      ب | bāʾ | b | One dot below.
      ت | tāʾ | t | Two dots above.
      ث | ṯāʾ | ṯ | Three dots above. The th of “think”.
      ج | jīm | j | Dot inside the belly.
      ح | ḥāʾ | ḥ | No dot. A strong breathy h.
      خ | ḫāʾ | ḫ | Dot above. The ch of “loch”.
      د | dāl | d |
      ذ | ḏāl | ḏ | d with a dot. The th of “this”.
      ر | rāʾ | r |
      ز | zāy | z | r with a dot.
      س | sīn | s | Three teeth.
      ش | šīn | š | Three teeth and three dots.
      ص | ṣād | ṣ | Emphatic s.
      ض | ḍād | ḍ | Emphatic d.
      ط | ṭāʾ | ṭ | Emphatic t.
      ظ | ẓāʾ | ẓ | Emphatic th of “this”.
      ع | ʿayn | ʿ | The squeezed throat sound.
      غ | ġayn | ġ | A gargled g, like French r.
      ف | fāʾ | f | One dot above.
      ق | qāf | q | Two dots above. A k made far back.
      ك | kāf | k |
      ل | lām | l |
      م | mīm | m |
      ن | nūn | n | One dot above.
      ه | hāʾ | h |
      و | wāw | w, ū | A consonant w or the long vowel ū.
      ي | yāʾ | y, ī | A consonant y or the long vowel ī.`),
    words: W(`سلام | salām | peace
      ملك | malik | king
      بيت | bayt | house
      كلب | kalb | dog
      أب | ʾab | father
      أم | ʾumm | mother
      يد | yad | hand
      عين | ʿayn | eye
      ماء | māʾ | water
      شمس | šams | sun
      قلب | qalb | heart
      رأس | raʾs | head
      كتاب | kitāb | book
      يوم | yawm | day
      ليل | layl | night
      أرض | ʾarḍ | land, earth
      اسم | ism | name
      ابن | ibn | son
      بنت | bint | daughter, girl
      أخ | ʾaḫ | brother
      سنة | sana | year
      مدينة | madīna | city
      طريق | ṭarīq | road
      كبير | kabīr | big
      صغير | ṣaġīr | small
      واحد | wāḥid | one
      ثلاثة | ṯalāṯa | three
      خبز | ḫubz | bread
      قمر | qamar | moon
      نهر | nahr | river
      باب | bāb | door
      نور | nūr | light
      ذهب | ḏahab | gold
      ظل | ẓill | shadow
      ضوء | ḍawʾ | light, glow`) },
  { id: 'syriac', name: 'Syriac', cls: 'syr', dir: 'rtl', lang: 'clas1252', joins: true, nonjoin: 'ܐܕܗܘܙܨܪܬ',
    note: 'The Aramaic alphabet of the Syriac churches: twenty-two letters, right to left, joined like Arabic. Shown here in the old Estrangela style. Most nouns end in -ā, written with the letter ālap.',
    letters: W(`ܐ | ālap | ʾ | Also marks the final -ā of nouns.
      ܒ | bēt | b | Soft v after a vowel.
      ܓ | gāmal | g |
      ܕ | dālat | d | One dot below. Compare rēš.
      ܗ | hē | h |
      ܘ | waw | w, o, u |
      ܙ | zayn | z |
      ܚ | ḥēt | ḥ |
      ܛ | ṭēt | ṭ |
      ܝ | yōd | y, i |
      ܟ | kāp | k |
      ܠ | lāmad | l |
      ܡ | mīm | m |
      ܢ | nūn | n |
      ܣ | semkat | s |
      ܥ | ʿē | ʿ |
      ܦ | pē | p, f |
      ܨ | ṣādē | ṣ |
      ܩ | qōp | q |
      ܪ | rēš | r | One dot above. Compare dālat.
      ܫ | šīn | š |
      ܬ | taw | t |`),
    words: W(`ܫܠܡܐ | šlāmā | peace
      ܡܠܟܐ | malkā | king
      ܒܝܬܐ | baytā | house
      ܟܠܒܐ | kalbā | dog
      ܐܒܐ | ʾabbā | father
      ܐܡܐ | ʾemmā | mother
      ܐܝܕܐ | ʾīdā | hand
      ܥܝܢܐ | ʿaynā | eye
      ܡܝܐ | mayyā | water
      ܫܡܫܐ | šemšā | sun
      ܠܒܐ | lebbā | heart
      ܪܝܫܐ | rēšā | head
      ܟܬܒܐ | ktābā | book
      ܝܘܡܐ | yawmā | day
      ܠܠܝܐ | lelyā | night
      ܐܪܥܐ | ʾarʿā | land, earth
      ܫܡܐ | šmā | name
      ܒܪܐ | brā | son
      ܒܪܬܐ | bartā | daughter
      ܐܚܐ | ʾaḥā | brother
      ܡܠܬܐ | meltā | word
      ܐܘܪܚܐ | ʾurḥā | road
      ܛܒܐ | ṭābā | good
      ܪܒܐ | rabbā | great
      ܚܕ | ḥad | one
      ܬܠܬܐ | tlātā | three
      ܠܚܡܐ | laḥmā | bread
      ܕܗܒܐ | dahbā | gold
      ܢܦܫܐ | napšā | soul
      ܢܘܗܪܐ | nuhrā | light
      ܢܗܪܐ | nahrā | river`) },
  { id: 'ethiopic', name: 'Ethiopic (Amharic)', cls: 'eth', dir: 'ltr', lang: 'amha1245', voice: 'am', orders: ['ä', 'u', 'i', 'a', 'e', 'ə', 'o'],
    note: 'Each sign is a consonant with its vowel. A consonant has seven shapes, one for each vowel; the sixth also serves for a consonant with no vowel. Written left to right. The letters in the second group were added for Amharic.',
    letters: W(`ሀ | hoy | h | In Amharic the first shape of this letter is read ha.
      ለ | läwe | l |
      ሐ | ḥawt | ḥ | Read as h in Amharic.
      መ | may | m |
      ሠ | śäwt | ś | Read as s in Amharic.
      ረ | rəʾs | r |
      ሰ | sat | s |
      ቀ | qaf | q | An ejective k, with a pop.
      በ | bet | b |
      ተ | täwe | t |
      ኀ | ḫarm | ḫ | Read as h in Amharic.
      ነ | nähas | n |
      አ | ʾalf | ʾ | Carries a vowel on its own. In Amharic the first shape is read a.
      ከ | kaf | k |
      ወ | wäwe | w |
      ዐ | ʿayn | ʿ | Silent in Amharic.
      ዘ | zäy | z |
      የ | yämän | y |
      ደ | dänt | d |
      ገ | gäml | g |
      ጠ | ṭäyt | ṭ | An ejective t.
      ጰ | p̣äyt | p̣ | An ejective p, in loanwords.
      ጸ | ṣäday | ṣ | An ejective s.
      ፀ | ṣ́äppa | ṣ́ | Read like ጸ in Amharic.
      ፈ | äf | f |
      ፐ | psa | p | In loanwords.
      ሸ | šä | š | Amharic addition.
      ቸ | čä | č | Amharic addition: ch.
      ኘ | ñä | ñ | Amharic addition: ny.
      ዠ | žä | ž | Amharic addition.
      ጀ | ǧä | ǧ | Amharic addition: j.
      ጨ | č̣ä | č̣ | Amharic addition: ejective ch.`),
    words: W(`ሰላም | sälam | peace, hello
      ቤት | bet | house
      ውሻ | wəšša | dog
      አባት | abbat | father
      እናት | ənnat | mother
      እጅ | əǧǧ | hand
      ዓይን | ayn | eye
      ውሃ | wəha | water
      ፀሐይ | ṣähay | sun
      ልብ | ləbb | heart
      ራስ | ras | head
      መጽሐፍ | mäṣḥaf | book
      ቀን | qän | day
      ሌሊት | lelit | night
      ምድር | mədər | earth
      ስም | səm | name
      ልጅ | ləǧ | child
      ወንድም | wändəmm | brother
      ዓመት | amät | year
      ከተማ | kätäma | city
      መንገድ | mängäd | road
      ጥሩ | ṭəru | good
      ትልቅ | tələq | big
      ትንሽ | tənnəš | small
      አንድ | and | one
      ሦስት | sost | three
      ዳቦ | dabbo | bread
      ቡና | bunna | coffee
      ንጉሥ | nəgus | king
      ወርቅ | wärq | gold
      ነፍስ | näfs | soul
      ቃል | qal | word`) },
];
// Vowel signs, shown on a carrier letter.
export const VOWEL_SIGNS = {
  hebrew: { intro: 'Hebrew vowels are dots and dashes placed around the letter. They were added by the Masoretes about 900 CE and are used today in Bibles, poetry and books for learners. Shown here on the letter ב.',
    rows: [['בַ', 'pataḥ', 'a'], ['בָ', 'qamaṣ', 'a (older ā)'], ['בֶ', 'segol', 'e'], ['בֵ', 'ṣere', 'e (older ē)'], ['בִ', 'ḥiriq', 'i'], ['בֹ', 'ḥolam', 'o'], ['בוֹ', 'ḥolam with vav', 'o'], ['בֻ', 'qubbuṣ', 'u'], ['בוּ', 'šuruq', 'u'], ['בְ', 'šva', 'no vowel, or a very short e'], ['בּ', 'dageš', 'a dot inside: b, not v; or a doubled consonant']] },
  arabic: { intro: 'Arabic marks short vowels with small strokes above or below the letter. They are written in the Qurʾan, in poetry and in books for learners, and left out elsewhere. Shown here on the letter ب.',
    rows: [['بَ', 'fatḥa', 'a'], ['بِ', 'kasra', 'i'], ['بُ', 'ḍamma', 'u'], ['بْ', 'sukūn', 'no vowel'], ['بّ', 'šadda', 'doubled consonant'], ['بَا', 'fatḥa + ʾalif', 'ā'], ['بِي', 'kasra + yāʾ', 'ī'], ['بُو', 'ḍamma + wāw', 'ū'], ['بً', 'tanwīn', '-an (indefinite)'], ['بٍ', 'tanwīn', '-in'], ['بٌ', 'tanwīn', '-un']] },
};
