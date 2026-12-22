// Everyday phrases in five living languages. Each entry: [spelling, transliteration, note].
// "m" in the English marks a phrase said to a man; the note gives the form for a woman where it differs.
export const PHRASE_LANGS = [
  { id: 'ar', name: 'Arabic (Modern Standard)', lang: 'stan1318', cls: 'arab', dir: 'rtl', voice: 'ar' },
  { id: 'he', name: 'Hebrew (Modern)', lang: 'hebr1245', cls: 'heb', dir: 'rtl', voice: 'he' },
  { id: 'am', name: 'Amharic', lang: 'amha1245', cls: 'eth', dir: 'ltr', voice: 'am' },
  { id: 'ti', name: 'Tigrinya', lang: 'tigr1271', cls: 'eth', dir: 'ltr', voice: 'ti' },
  { id: 'mt', name: 'Maltese', lang: 'malt1254', cls: '', dir: 'ltr', voice: 'mt' },
];
export const PHRASES = [
  { id: 'hello', en: 'Hello', topic: 'Greetings', ar: ['مرحبا', 'marḥaban', ''], he: ['שלום', 'šalom', 'Literally “peace”.'], am: ['ሰላም', 'sälam', 'Literally “peace”.'], ti: ['ሰላም', 'sälam', ''], mt: ['Bonġu', 'bonju', 'From French *bonjour*; used in the daytime.'],
    note: 'Hebrew *šalom*, Arabic *salām* and Ethiopian *sälam* are one word, from the root š-l-m “be whole”. See [[c:peace]].' },
  { id: 'how-m', en: 'How are you? (to a man)', topic: 'Greetings', ar: ['كيف حالك؟', 'kayfa ḥāluka', 'To a woman: *kayfa ḥāluki*.'], he: ['מה שלומך?', 'ma šlomkha', 'To a woman: *ma šlomekh*. Literally “what is your peace?”'], am: ['እንደምን ነህ?', 'əndämən näh', 'To a woman: *əndämən näš* (እንደምን ነሽ).'], ti: ['ከመይ ኣለኻ?', 'kämäy ʾalläḵa', 'To a woman: *kämäy ʾalläḵi* (ከመይ ኣለኺ).'], mt: ['Kif int?', 'kif int', 'Arabic *kayfa ʾanta*.'],
    note: 'The endings *-ka* (to a man) and *-ki* (to a woman) are the same in Arabic and Tigrinya and go back to Proto-Semitic.' },
  { id: 'fine', en: 'I am well', topic: 'Greetings', ar: ['أنا بخير', 'ʾanā bi-ḫayr', ''], he: ['אני בסדר', 'ani beseder', 'Literally “I am in order”.'], am: ['ደህና ነኝ', 'dähna näññ', ''], ti: ['ጽቡቕ ኣለኹ', 'ṣəbbuq̱ ʾalläḵu', ''], mt: ['Jien tajjeb', 'yīn tayyeb', 'A woman says *tajba*. Arabic *ṭayyib* “good”.'] },
  { id: 'thanks', en: 'Thank you', topic: 'Courtesy', ar: ['شكرا', 'šukran', ''], he: ['תודה', 'toda', ''], am: ['አመሰግናለሁ', 'amäsäggənallähu', 'Literally “I praise, I thank”.'], ti: ['የቐንየለይ', 'yäq̱änyäläy', ''], mt: ['Grazzi', 'gratsi', 'From Italian *grazie*.'] },
  { id: 'please', en: 'Please (to a man)', topic: 'Courtesy', ar: ['من فضلك', 'min faḍlika', 'To a woman: *min faḍliki*.'], he: ['בבקשה', 'bevakaša', 'Literally “in request”. Also means “you are welcome”.'], am: ['እባክህ', 'əbakkəh', 'To a woman: *əbakkəš* (እባክሽ).'], ti: ['በጃኻ', 'bäǧaḵa', 'To a woman: *bäǧaḵi* (በጃኺ).'], mt: ['Jekk jogħġbok', 'yekk yōjbok', 'Literally “if it pleases you”.'] },
  { id: 'yes', en: 'Yes', topic: 'Courtesy', ar: ['نعم', 'naʿam', ''], he: ['כן', 'ken', ''], am: ['አዎ', 'awo', ''], ti: ['እወ', 'ʾəwwä', ''], mt: ['Iva', 'īva', ''] },
  { id: 'no', en: 'No', topic: 'Courtesy', ar: ['لا', 'lā', ''], he: ['לא', 'lo', ''], am: ['አይ', 'ay', 'Also *aydälläm* (አይደለም) “it is not”.'], ti: ['ኣይፋልን', 'ʾayfalən', ''], mt: ['Le', 'le', ''],
    note: 'Arabic *lā*, Hebrew *lo* and Maltese *le* continue Proto-Semitic *lā “not”. Ethiopian languages negate with a prefix *ʾay-* / *al-* instead.' },
  { id: 'morning', en: 'Good morning', topic: 'Greetings', ar: ['صباح الخير', 'ṣabāḥ al-ḫayr', 'The reply is *ṣabāḥ an-nūr* “morning of light”.'], he: ['בוקר טוב', 'boker tov', ''], am: ['እንደምን አደርክ?', 'əndämən addärk', 'To a man; literally “how did you spend the night?” To a woman: *addärš*.'], ti: ['ከመይ ሓዲርካ?', 'kämäy ḥadirka', 'To a man. To a woman: *ḥadirki*.'], mt: ['L-għodwa t-tajba', 'l-ōdwa t-tayba', 'In practice most people say *Bonġu*.'] },
  { id: 'night', en: 'Good night', topic: 'Greetings', ar: ['تصبح على خير', 'tuṣbiḥ ʿalā ḫayr', 'To a man; literally “may you wake to good”.'], he: ['לילה טוב', 'layla tov', ''], am: ['ደህና እደር', 'dähna ədär', 'To a man. To a woman: *dähna ədäri*.'], ti: ['ደሓን ሕደር', 'däḥan ḥədär', 'To a man.'], mt: ['Il-lejl it-tajjeb', 'il-leyl it-tayyeb', ''],
    note: 'Arabic *layl*, Hebrew *layla*, Amharic *lelit* and Maltese *lejl* are cognates: see [[c:night]].' },
  { id: 'name-q', en: 'What is your name? (to a man)', topic: 'Meeting people', ar: ['ما اسمك؟', 'mā smuka', ''], he: ['מה שמך?', 'ma šimkha', 'More colloquial: *ekh korʾim lekha?*'], am: ['ስምህ ማን ነው?', 'səməh man näw', ''], ti: ['መን ስምካ?', 'män səmka', ''], mt: ['X’jismek?', 'šyismek', ''],
    note: 'Every one of these contains the old word for “name”, Proto-Semitic *šim-: see [[c:name]].' },
  { id: 'name-a', en: 'My name is …', topic: 'Meeting people', ar: ['اسمي …', 'ismī …', ''], he: ['שמי …', 'šmi …', ''], am: ['ስሜ … ነው', 'səme … näw', ''], ti: ['ስመይ … እዩ', 'səmäy … ʾəyyu', ''], mt: ['Jisimni …', 'yisimni …', ''] },
  { id: 'bye', en: 'Goodbye', topic: 'Greetings', ar: ['مع السلامة', 'maʿa s-salāma', 'Literally “with safety”.'], he: ['להתראות', 'lehitraʾot', 'Literally “to see each other”.'], am: ['ደህና ሁን', 'dähna hun', 'To a man; literally “be well”. To a woman: *dähna huñi*.'], ti: ['ደሓን ኩን', 'däḥan kun', 'To a man.'], mt: ['Saħħa', 'saḥḥa', 'Literally “health”. Arabic *ṣiḥḥa*.'] },
  { id: 'understand', en: 'I do not understand', topic: 'Getting by', ar: ['لا أفهم', 'lā ʾafham', ''], he: ['אני לא מבין', 'ani lo mevin', 'A woman says *mevina*.'], am: ['አልገባኝም', 'algäbbaññəm', ''], ti: ['ኣይተረድኣንን', 'ʾaytärädəʾannən', ''], mt: ['Ma nifhimx', 'ma nifimš', 'Arabic *mā nafham-š*, with the two-part negation of North African Arabic.'] },
  { id: 'where', en: 'Where is …?', topic: 'Getting by', ar: ['أين …؟', 'ʾayna …', ''], he: ['איפה …?', 'eyfo …', ''], am: ['… የት ነው?', '… yät näw', 'The verb comes last.'], ti: ['… ኣበይ ኣሎ?', '… ʾabäy ʾallo', ''], mt: ['Fejn hu …?', 'feyn ū …', ''] },
  { id: 'howmuch', en: 'How much is it?', topic: 'Getting by', ar: ['بكم هذا؟', 'bi-kam hāḏā', ''], he: ['כמה זה עולה?', 'kama ze ole', ''], am: ['ስንት ነው?', 'sənt näw', ''], ti: ['ክንደይ እዩ?', 'kəndäy ʾəyyu', ''], mt: ['Kemm jiswa?', 'kemm yiswa', ''],
    note: 'Arabic *kam*, Hebrew *kama* and Maltese *kemm* are the same question word.' },
  { id: 'i', en: 'I', topic: 'Words', ar: ['أنا', 'ʾanā', ''], he: ['אני', 'ani', ''], am: ['እኔ', 'əne', ''], ti: ['ኣነ', 'ʾanä', ''], mt: ['jien', 'yīn', ''],
    note: 'All five continue Proto-Semitic *ʔanā. Compare them in the [[w:paradigms|paradigm comparer]].' },
  { id: 'water', en: 'Water', topic: 'Words', ar: ['ماء', 'māʾ', ''], he: ['מים', 'mayim', ''], am: ['ውሃ', 'wəha', 'A Cushitic loanword. The old word survives in Geʿez *māy*.'], ti: ['ማይ', 'may', ''], mt: ['ilma', 'ilma', 'Arabic *al-māʾ* “the water”, with the article grown on to the word.'],
    note: 'See [[c:water]].' },
  { id: 'bread', en: 'Bread', topic: 'Words', ar: ['خبز', 'ḫubz', ''], he: ['לחם', 'leḥem', ''], am: ['ዳቦ', 'dabbo', ''], ti: ['ባኒ', 'bani', 'From Italian *pane*.'], mt: ['ħobż', 'ḥobz', ''],
    note: 'Hebrew *leḥem* “bread” is the same word as Arabic *laḥm*, which means “meat”: each language kept it for its staple food.' },
  { id: 'house', en: 'House', topic: 'Words', ar: ['بيت', 'bayt', ''], he: ['בית', 'bayit', ''], am: ['ቤት', 'bet', ''], ti: ['ገዛ', 'gäza', 'The old word survives as *bet* in compounds.'], mt: ['dar', 'dār', 'Arabic *dār*.'],
    note: 'See [[c:house]].' },
  { id: 'friend', en: 'Friend', topic: 'Words', ar: ['صديق', 'ṣadīq', ''], he: ['חבר', 'ḥaver', ''], am: ['ጓደኛ', 'gʷaddäñña', ''], ti: ['ዓርኪ', 'ʿarki', ''], mt: ['ħabib', 'ḥabīb', 'Arabic *ḥabīb* “beloved”.'] },
];
// Numbers one to ten, as used in counting.
export const NUMBERS = {
  ar: [['واحد', 'wāḥid'], ['اثنان', 'iṯnān'], ['ثلاثة', 'ṯalāṯa'], ['أربعة', 'ʾarbaʿa'], ['خمسة', 'ḫamsa'], ['ستة', 'sitta'], ['سبعة', 'sabʿa'], ['ثمانية', 'ṯamāniya'], ['تسعة', 'tisʿa'], ['عشرة', 'ʿašara']],
  he: [['אחת', 'aḥat'], ['שתיים', 'štayim'], ['שלוש', 'šaloš'], ['ארבע', 'arba'], ['חמש', 'ḥameš'], ['שש', 'šeš'], ['שבע', 'ševa'], ['שמונה', 'šmone'], ['תשע', 'teša'], ['עשר', 'eser']],
  am: [['አንድ', 'and'], ['ሁለት', 'hulätt'], ['ሦስት', 'sost'], ['አራት', 'aratt'], ['አምስት', 'amməst'], ['ስድስት', 'səddəst'], ['ሰባት', 'säbatt'], ['ስምንት', 'səmmənt'], ['ዘጠኝ', 'zäṭäññ'], ['አሥር', 'assər']],
  ti: [['ሓደ', 'ḥadä'], ['ክልተ', 'kələttä'], ['ሰለስተ', 'sälästä'], ['ኣርባዕተ', 'ʾarbaʿtä'], ['ሓሙሽተ', 'ḥamuštä'], ['ሽዱሽተ', 'šəduštä'], ['ሸውዓተ', 'šäwʿatä'], ['ሸሞንተ', 'šämontä'], ['ትሽዓተ', 'təšʿatä'], ['ዓሰርተ', 'ʿasärtä']],
  mt: [['wieħed', 'wīḥed'], ['tnejn', 'tneyn'], ['tlieta', 'tlīta'], ['erbgħa', 'erba'], ['ħamsa', 'ḥamsa'], ['sitta', 'sitta'], ['sebgħa', 'seba'], ['tmienja', 'tmīnya'], ['disgħa', 'disa'], ['għaxra', 'āšra']],
};
