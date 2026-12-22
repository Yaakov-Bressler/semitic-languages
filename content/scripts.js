// Letters by Proto-Semitic / transliterated consonant. Order follows the old alphabet.
const seq = (start, keys) => Object.fromEntries(keys.split(' ').map((k, i) => [k, String.fromCodePoint(start + i)]));
const NW = 'ʾ b g d h w z ḥ ṭ y k l m n s ʿ p ṣ q r š t';
const alias = (m, a) => { for (const [k, v] of Object.entries(a)) m[k] = m[v]; return m; };
const AR = { 'ʾ': 'ا', b: 'ب', g: 'ج', d: 'د', h: 'ه', w: 'و', z: 'ز', 'ḥ': 'ح', 'ṭ': 'ط', y: 'ي', k: 'ك', l: 'ل', m: 'م', n: 'ن', s: 'س', 'ʿ': 'ع', p: 'ف', 'ṣ': 'ص', q: 'ق', r: 'ر', 'š': 'ش', t: 'ت', 'ṯ': 'ث', 'ḫ': 'خ', 'ḏ': 'ذ', 'ḍ': 'ض', 'ẓ': 'ظ', 'ġ': 'غ', 'ś': 'ش' };
const HE = { 'ʾ': 'א', b: 'ב', g: 'ג', d: 'ד', h: 'ה', w: 'ו', z: 'ז', 'ḥ': 'ח', 'ṭ': 'ט', y: 'י', k: 'כ', l: 'ל', m: 'מ', n: 'נ', s: 'ס', 'ʿ': 'ע', p: 'פ', 'ṣ': 'צ', q: 'ק', r: 'ר', 'š': 'ש', t: 'ת' };
const SY = { 'ʾ': 'ܐ', b: 'ܒ', g: 'ܓ', d: 'ܕ', h: 'ܗ', w: 'ܘ', z: 'ܙ', 'ḥ': 'ܚ', 'ṭ': 'ܛ', y: 'ܝ', k: 'ܟ', l: 'ܠ', m: 'ܡ', n: 'ܢ', s: 'ܣ', 'ʿ': 'ܥ', p: 'ܦ', 'ṣ': 'ܨ', q: 'ܩ', r: 'ܪ', 'š': 'ܫ', t: 'ܬ' };
const nwAlias = { 'ṯ': 'š', 'ḫ': 'ḥ', 'ḏ': 'z', 'ḍ': 'ṣ', 'ẓ': 'ṣ', 'ġ': 'ʿ', 'ś': 'š' };
const arAlias = { 'ṯ': 't', 'ḫ': 'ḥ', 'ḏ': 'd', 'ḍ': 'ʿ', 'ẓ': 'ṭ', 'ġ': 'ʿ', 'ś': 's' };
const SOUTH = 'h l ḥ m q w ś r b t š k n ḫ ṣ s p ʾ ʿ ḍ g d ġ ṭ z ḏ y ṯ ẓ';
export const SCRIPTS = [
  { id: 'ugaritic', name: 'Ugaritic', cls: 'ugar', map: alias(seq(0x10380, 'ʾ b g ḫ d h w z ḥ ṭ y k š l m ḏ n ẓ s ʿ p ṣ q r ṯ ġ t ʾi ʾu'), { 'ś': 'š', 'ḍ': 'ṣ' }), dir: 'ltr', note: 'Pressed into clay, about 1300 BCE. 30 signs.' },
  { id: 'phoenician', name: 'Phoenician', cls: 'phoe', map: alias(seq(0x10900, NW), nwAlias), dir: 'rtl', note: 'From about 1050 BCE. 22 letters. The parent of Greek and Latin.' },
  { id: 'aramaic', name: 'Imperial Aramaic', cls: 'iaram', map: alias(seq(0x10840, NW), arAlias), dir: 'rtl', note: 'The script of the Persian chancery.' },
  { id: 'hebrew', name: 'Hebrew', cls: 'heb', map: alias({ ...HE }, nwAlias), dir: 'rtl', final: { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' }, note: 'The square script, adopted from Aramaic.' },
  { id: 'syriac', name: 'Syriac', cls: 'syr', map: alias({ ...SY }, arAlias), dir: 'rtl', note: 'Letters join, as in Arabic.' },
  { id: 'arabic', name: 'Arabic', cls: 'arab', map: AR, dir: 'rtl', note: 'Grew out of Nabataean Aramaic. Dots separate letters that had become identical.' },
  { id: 'sabaic', name: 'Ancient South Arabian', cls: 'osa', map: seq(0x10A60, SOUTH), dir: 'rtl', note: '29 letters, one for each Proto-Semitic consonant.' },
  { id: 'ana', name: 'Ancient North Arabian', cls: 'ana', map: seq(0x10A80, SOUTH), dir: 'rtl', note: 'Shown with the Dadanitic forms that Unicode uses as reference.' },
  { id: 'ethiopic', name: 'Ethiopic', cls: 'eth', abugida: true, dir: 'ltr', note: 'Each sign is a consonant plus a vowel.',
    map: { h: 'ሀ', l: 'ለ', 'ḥ': 'ሐ', m: 'መ', 'ś': 'ሠ', r: 'ረ', s: 'ሰ', 'š': 'ሸ', q: 'ቀ', b: 'በ', t: 'ተ', 'ḫ': 'ኀ', n: 'ነ', 'ʾ': 'አ', k: 'ከ', w: 'ወ', 'ʿ': 'ዐ', z: 'ዘ', y: 'የ', d: 'ደ', g: 'ገ', 'ṭ': 'ጠ', 'ṣ': 'ጸ', 'ḍ': 'ፀ', p: 'ፈ', 'ṯ': 'ሰ', 'ḏ': 'ዘ', 'ẓ': 'ጸ', 'ġ': 'ዐ' } },
];
export const LETTERS = [
  ['ʾ', 'ʾalp', 'ox', 'A'], ['b', 'bayt', 'house', 'B'], ['g', 'gaml', 'throwing stick (?)', 'C, G'], ['d', 'dalt / dag', 'door or fish', 'D'], ['h', 'hē', 'person calling (?)', 'E'], ['w', 'waw', 'hook', 'F, U, V, W, Y'], ['z', 'zayn', 'weapon (?)', 'Z'], ['ḥ', 'ḥēt', 'fence (?)', 'H'], ['ṭ', 'ṭēt', 'unknown', '(Greek Θ)'], ['y', 'yad', 'hand', 'I, J'], ['k', 'kapp', 'palm of the hand', 'K'], ['l', 'lamd', 'ox-goad', 'L'], ['m', 'mēm', 'water', 'M'], ['n', 'nūn / naḥš', 'fish or snake', 'N'], ['s', 'samk', 'support, spine (?)', '(Greek Ξ)'], ['ʿ', 'ʿayn', 'eye', 'O'], ['p', 'pē', 'mouth or corner', 'P'], ['ṣ', 'ṣādē', 'plant (?)', ''], ['q', 'qōp', 'cord or monkey (?)', 'Q'], ['r', 'raʾš', 'head', 'R'], ['š', 'šin / ṯann', 'tooth or bow (?)', 'S'], ['t', 'taw', 'mark, cross', 'T'],
];
