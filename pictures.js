// WORD PICTURES (3 Dec 2026). Andrew had a picture made for every taught
// verb and adjective (Gemini, his prompts; the full-size originals are in
// the git-ignored images/ folder beside the apps). Here at 400 px, WebP, in
// ja/images/ (published as images/). Keyed by the word, or word|meaning
// where two words share their kana (あつい, かります); a list is two
// pictures for one word's two meanings (たかい: tall, expensive) - one is
// picked each time. しろい's backdrop is grey so the white T-shirt shows.
// Used: the picture after each answer (APP.answerPicture), in the bubble
// (jaPeekFill), and See it, say it (flashcards with the picture as the
// front - startPictureCards). A new word's picture: drop the WebP in
// ja/images/ and add a line here (HANDOVER: images for new verbs and
// adjectives).
// やさしい has none on purpose (easy / kind - it overlaps かんたん and しんせつ).
const WORD_PICTURES = {
  "あたらしい": "atarashii",
  "ふるい": "furui",
  "ながい": "nagai",
  "みじかい": "mijikai",
  "おおきい": "ookii",
  "ちいさい": "chiisai",
  "たかい": ["takai-tall", "takai-expensive"],
  "ひくい": "hikui",
  "やすい": "yasui",
  "むずかしい": "muzukashii",
  "かんたん": "kantan",
  "いい": "ii",
  "わるい": "warui",
  "おもしろい": "omoshiroi",
  "つまらない": "tsumaranai",
  "きれい": "kirei",
  "きたない": "kitanai",
  "しずか": "shizuka",
  "にぎやか": "nigiyaka",
  "いそがしい": "isogashii",
  "ひま": "hima",
  "べんり": "benri",
  "ふべん": "fuben",
  "おいしい": "oishii",
  "まずい": "mazui",
  "あつい|hot (to the touch)": "atsui-touch",
  "あつい|hot (weather)": "atsui-weather",
  "つめたい": "tsumetai",
  "さむい": "samui",
  "くろい": "kuroi",
  "しろい": "shiroi",
  "あおい": "aoi",
  "あかい": "akai",
  "きいろい": "kiiroi",
  "ちゃいろい": "chairoi",
  "すき": "suki",
  "だいすき": "daisuki",
  "きらい": "kirai",
  "だいきらい": "daikirai",
  "うれしい": "ureshii",
  "かなしい": "kanashii",
  "かわいい": "kawaii",
  "かっこいい": "kakkoii",
  "すてき": "suteki",
  "すごい": "sugoi",
  "ハンサム": "hansamu",
  "ゆうめい": "yuumei",
  "しんせつ": "shinsetsu",
  "げんき": "genki",
  "たのしい": "tanoshii",
  "たいへん": "taihen",
  "あいます": "aimasu",
  "あげます": "agemasu",
  "はいります": "hairimasu",
  "はたらきます": "hatarakimasu",
  "かえします": "kaeshimasu",
  "かります|to borrow": "karimasu",
  "かります|to hunt / to pick (もみじがり, いちごがり)": "karimasu-pick",
  "かします": "kashimasu",
  "もらいます": "moraimasu",
  "おくります": "okurimasu",
  "おわります": "owarimasu",
  "します": "shimasu",
  "わすれます": "wasuremasu",
  "やすみます": "yasumimasu",
  "べんきょうします": "benkyoushimasu",
  "ほんやくします": "honyakushimasu",
  "いきます": "ikimasu",
  "かえります": "kaerimasu",
  "かいます": "kaimasu",
  "かけます": "kakemasu",
  "かきます": "kakimasu",
  "けします": "keshimasu",
  "ききます": "kikimasu",
  "きます": "kimasu",
  "きります": "kirimasu",
  "みます": "mimasu",
  "ならいます": "naraimasu",
  "ねます": "nemasu",
  "のみます": "nomimasu",
  "おきます": "okimasu",
  "おしえます": "oshiemasu",
  "およぎます": "oyogimasu",
  "すいます": "suimasu",
  "たべます": "tabemasu",
  "とります": "torimasu",
  "つうやくします": "tsuuyakushimasu",
  "うんどうします": "undoushimasu",
  "うたいます": "utaimasu",
  "よみます": "yomimasu",
};

function wordPictureName(jp, en) {
  const v = WORD_PICTURES[jp + '|' + en] || WORD_PICTURES[jp];
  if (!v) return null;
  return Array.isArray(v) ? v[Math.floor(Math.random() * v.length)] : v;
}
function wordPictureHtml(jp, en, cls) {
  const n = wordPictureName(jp, en);
  return n ? `<span class="word-pic${cls ? ' ' + cls : ''}"><img src="images/${n}.webp" alt="" loading="lazy"></span>` : '';
}

// The picture after an answer: word questions only (not a picture card,
// whose front already was it).
APP.answerPicture = q => (q && (q.disp === 'word' || !q.disp) && !q.picFront) ? wordPictureHtml(q.char, q.answerEn || q.hint || '') : '';

// SEE IT, SAY IT - flashcards whose front is the picture: say the Japanese
// out loud, Show answer, rate yourself (the core's Flashcards: scored as
// they are). scope: 'verbs', 'adjectives' or 'all'.
function pictureCardItems(scope) {
  const seen = new Set(), out = [];
  Object.values(VOCAB).forEach(cat => (cat.items || []).forEach(i => {
    const t = i.tags || [], key = i.jp + '|' + i.en;
    if (seen.has(key) || !(t.includes('taught') || t.includes('extra'))) return;
    const verb = t.some(x => /^verbs-l\d$/.test(x)), adj = t.includes('adjectives');
    if (scope === 'verbs' && !verb) return;
    if (scope === 'adjectives' && !adj) return;
    if (!verb && !adj) return;
    if (!wordPictureName(i.jp, i.en)) return;
    seen.add(key); out.push(i);
  }));
  return out;
}
function buildPictureCards(scope) {
  const items = pictureCardItems(scope);
  const picks = weightedSampleWithoutReplacement(items, Math.min(20, items.length),
    it => selectionWeight(decayedScore(kanaScores[it.jp + '|' + it.en])));
  return picks.map(item => {
    const q = buildWordQuestion(item, items, scope === 'verbs' ? 'theme-verbs' : scope === 'adjectives' ? 'theme-adjectives' : 'pictures');
    q.cardMode = 'cards'; q.picFront = true;
    q.frontHtml = wordPictureHtml(item.jp, item.en, 'big');
    q.cardPrompt = tx('pics.prompt');
    return q;
  });
}
function startPictureCards(scope, back) {
  if (pictureCardItems(scope).length < 4) return;
  sayMode = false; typeAnswerMode = false; listenMode = false; vocabReversed = false;
  lastSettingsScreen = back || 'match-settings';
  startDrill(buildPictureCards(scope), () => buildPictureCards(scope));
}
function pictureCardScoreItems() {
  return pictureCardItems('all').map(i => ({ jp: i.jp, en: i.en }));
}
