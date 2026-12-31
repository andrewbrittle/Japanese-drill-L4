// Japanese - the sentence engine (2026-11-08, step 8 of the move onto the
// core): sentences made from the taught words (times, places, verbs, family,
// gifts, invitations...), their questions and answers, and Being (X is Y).
// The daily card, reading passages, desk sheets and the builder all draw
// on it. Loaded before ja/legacy.js.
//
// SENTENCE OF THE DAY (2026-10-06) - builds a short sentence or a
// question-and-answer pair from TAUGHT vocab only, using fixed patterns
// whose slots each carry their own rules (tense, particles, which places
// and times make sense together). Words are looked up by kana among taught
// items (l3TaughtItem) so romaji always matches the drills; any word that
// isn't found simply drops out of its pool. English is written per pattern
// rather than derived from glosses, which aren't sentence-ready.
//
// Grammar used = what the course has covered: は topic, を object, に
// destination / time / person met, で place of action / transport, と "with"
// and "and", や "things like", の possession, から/まで with times,
// frequency words (negative verb after あまり/ぜんぜん), ます / ません /
// ました / ませんでした, です, and question words なに/どこ/だれ/いつ/なんじ.
// Lesson 2 (2026-10-06) added どんな ("what kind of"), place で + verb
// questions (どこ で…か / PLACE で なに を しますか), and my-family vs
// someone-else's-family words (see SG_FAMILY / SG_MY_FAMILY).
//
// Kana is written with a space between every word AND before each particle
// (ともだち は がっこう に いきます) so it lines up word-for-word with the
// romaji - Andrew's request while continuous kana is still hard to parse.
//
// GROWING IT: each lesson, add the new taught words to the lists below
// (verb objects/places, SG_DEST, SG_TIMES, SG_JOBS...) with any rule they
// need, then generate a few thousand sentences in a headless browser
// (sgRand can be swapped for a seeded generator) and read/scan them
// before release - see the handover note. Untaught words are skipped
// automatically, so adding ahead of the course is harmless.

const SG_TIMES = {
  // tenses: which verb tenses the word can go with. span: 'day' (ordinary
  // outings and activities), 'long' (trips abroad only).
  まいにち: { en: 'every day', tenses: ['hab'] },
  まいあさ: { en: 'every morning', tenses: ['hab'], morning: true },
  あさ: { en: 'in the morning', tenses: ['hab'], morning: true, freqOk: true },
  ひる: { en: 'at lunchtime', tenses: ['hab'], freqOk: true },
  よる: { en: 'in the evening', tenses: ['hab'], evening: true, freqOk: true },
  しゅうまつ: { en: { hab: 'at weekends', fut: 'at the weekend', past: 'at the weekend' }, tenses: ['hab', 'fut', 'past'], weekend: true, freqOk: true },
  きょう: { en: 'today', tenses: ['fut'] },
  あした: { en: 'tomorrow', tenses: ['fut'] },
  あさって: { en: 'the day after tomorrow', tenses: ['fut'] },
  こんばん: { en: 'tonight', tenses: ['fut'], evening: true },
  らいしゅう: { en: 'next week', tenses: ['fut'], outing: true },
  きのう: { en: 'yesterday', tenses: ['past'] },
  おととい: { en: 'the day before yesterday', tenses: ['past'] },
  けさ: { en: 'this morning', tenses: ['past'], morning: true },
  せんしゅう: { en: 'last week', tenses: ['past'], outing: true },
  らいげつ: { en: 'next month', tenses: ['fut'], long: true },
  らいねん: { en: 'next year', tenses: ['fut'], long: true },
  せんげつ: { en: 'last month', tenses: ['past'], long: true },
  きょねん: { en: 'last year', tenses: ['past'], long: true },
  // Lesson 6 (2026-11-03). Opt-in (l6): only the generators that check
  // sgActTimeOk / sgDestTimeOk / l3cGiveTime ask for them, so routines and
  // the older patterns never say "gets up every month". weekly: not with
  // routines; rare: only occasional things; soon: not with day trips.
  こんしゅう: { en: 'this week', tenses: ['past', 'fut'], l6: true },
  まいしゅう: { en: 'every week', tenses: ['hab'], l6: true, weekly: true },
  まいつき: { en: 'every month', tenses: ['hab'], l6: true, rare: true },
  まいとし: { en: 'every year', tenses: ['hab'], l6: true, rare: true },
  これから: { en: 'now', tenses: ['fut'], l6: true, soon: true },
  あとで: { en: 'later', tenses: ['fut'], l6: true, soon: true },
  こんげつ: { en: 'this month', tenses: ['past', 'fut'], long: true },
  ことし: { en: 'this year', tenses: ['past', 'fut'], long: true },
};

const SG_DAYS = [['げつようび', 'Monday'], ['かようび', 'Tuesday'], ['すいようび', 'Wednesday'], ['もくようび', 'Thursday'], ['きんようび', 'Friday'], ['どようび', 'Saturday', true], ['にちようび', 'Sunday', true]];

// (2026-10-07) The same five words as the Frequency card / Sentence order card
// (L3_FREQ_WORDS) - one list. Only positive words' .en reaches the English.
const SG_FREQ = L3_FREQ_WORDS;

// English verb forms, keyed by the first word of a phrase.
const SG_VERB_EN = {
  eat: ['eats', 'ate'], drink: ['drinks', 'drank'], have: ['has', 'had'], watch: ['watches', 'watched'], listen: ['listens', 'listened'],
  read: ['reads', 'read'], write: ['writes', 'wrote'], buy: ['buys', 'bought'], take: ['takes', 'took'], play: ['plays', 'played'],
  do: ['does', 'did'], go: ['goes', 'went'], cook: ['cooks', 'cooked'], study: ['studies', 'studied'], dance: ['dances', 'danced'],
  get: ['gets', 'got'], work: ['works', 'worked'], rest: ['rests', 'rested'], meet: ['meets', 'met'], come: ['comes', 'came'],
  swim: ['swims', 'swam'], exercise: ['exercises', 'exercised'], sing: ['sings', 'sang'],
  // Lesson 4 (2026-10-20): giving & receiving
  give: ['gives', 'gave'], lend: ['lends', 'lent'], borrow: ['borrows', 'borrowed'], teach: ['teaches', 'taught'],
  learn: ['learns', 'learned'], send: ['sends', 'sent'], phone: ['phones', 'phoned'],
  // Lesson 5 (2026-10-27)
  cut: ['cuts', 'cut'], draw: ['draws', 'drew'],
  // The Because mode (25 Dec 2026)
  close: ['closes', 'closed'], make: ['makes', 'made'],
};

function sgVerbEn(phrase, form) { // form: base | third | past
  if (form === 'base') return phrase;
  const [first, ...rest] = phrase.split(' ');
  const f = SG_VERB_EN[first];
  const w = f ? f[form === 'third' ? 0 : 1] : (form === 'third' ? first + 's' : first + 'ed');
  return [w, ...rest].join(' ');
}

// Verbs with their own object lists. Each obj = [kana, English (habitual),
// English (one-off, optional)]. list = objects can be joined with と/や.
// places = where the activity can happen (で) - only places that genuinely
// fit every object in that entry, which is why some verbs are split into
// several entries (sushi isn't eaten at a café, golf isn't played in the
// park, beer isn't drunk at a coffee shop). Flags:
//   intrans  - no object (およぎます, うんどうします, うたいます)
//   outing   - not an everyday thing: never with まいにち/まいあさ/morning words
//   dayOnly  - not in the evening either (skiing, picnics)
//   noLunch  - takes longer than a lunch hour (golf, skiing, a play...)
//   routine  - a daily routine (medicine): every day / morning / evening, not weekly
//   adult    - never with a subject or companion who might be a child
//   noMorning - not with morning or lunchtime words (alcohol)
//   workObj  - しごと: subjects who work only
// Lesson 2 (2026-10-06): place で + verb is the lesson's grammar, so the
// place lists grew (rooms, the sea, mountains, the zoo...). Homework that
// week used にわ で サッカー / ビール and うち で しゅくだい with それから -
// deliberately not generated (see scan-sentences.py).
const SG_OBJECT_VERBS = [
  // (2026-10-07) This is now the ONE activity list: the Level 3 Sentence
  // order card draws from it too (it used to have its own), so anything
  // added here reaches both.
  { v: 'たべます', en: 'eat', list: true, objs: [['パン', 'bread'], ['たまご', 'eggs'], ['サラダ', 'salad'], ['サンドイッチ', 'sandwiches'], ['くだもの', 'fruit'], ['パンケーキ', 'pancakes'], ['オムレツ', 'omelettes']], places: ['うち', 'カフェ', 'きっさてん', 'しょくどう', 'レストラン'], futHave: true },
  { v: 'たべます', en: 'eat', list: true, objs: [['ごはん', 'rice'], ['さかな', 'fish'], ['にく', 'meat'], ['やさい', 'vegetables'], ['ラーメン', 'ramen'], ['パスタ', 'pasta'], ['すし', 'sushi'], ['カレー', 'curry'], ['てんぷら', 'tempura'], ['ピザ', 'pizza'],
    ['ステーキ', 'steak'], ['ぎょうざ', 'gyoza'], ['ぶたにく', 'pork'], ['ぎゅうにく', 'beef'], ['とりにく', 'chicken'], ['えび', 'prawns'], ['たこ', 'octopus'], ['いか', 'squid']], places: ['うち', 'レストラン', 'しょくどう'], futHave: true },
  { v: 'たべます', en: 'eat', list: true, objs: [['りんご', 'apples'], ['バナナ', 'bananas'], ['シリアル', 'cereal'], ['ヨーグルト', 'yoghurt'], ['なっとう', 'natto']], places: ['うち'], futHave: true },
  { v: 'たべます', en: 'eat', list: true, objs: [['チョコレート', 'chocolate'], ['ドーナッツ', 'doughnuts'], ['マカロン', 'macarons'], ['ビスケット', 'biscuits']], places: ['うち', 'カフェ', 'きっさてん'] },
  { v: 'のみます', en: 'drink', list: true, objs: [['コーヒー', 'coffee'], ['アイスコーヒー', 'iced coffee'], ['おちゃ', 'green tea'], ['にほんちゃ', 'Japanese tea'], ['こうちゃ', 'black tea'], ['まっちゃ', 'matcha'], ['ハーブティー', 'herbal tea'], ['ジュース', 'juice'], ['ぎゅうにゅう', 'milk'], ['みず', 'water']], places: ['うち', 'カフェ', 'きっさてん', 'レストラン'], futHave: true },
  { v: 'のみます', en: 'drink', objs: [['スポーツドリンク', 'sports drinks', 'a sports drink']], places: ['ジム', 'うち'], futHave: true },
  { v: 'のみます', en: 'drink', list: true, objs: [['ビール', 'beer'], ['ワイン', 'wine']], places: ['うち', 'レストラン', 'バー', 'パブ'], futHave: true, adult: true, noMorning: true },
  { v: 'のみます', en: 'drink', objs: [['おさけ', 'alcohol']], places: ['うち', 'レストラン', 'バー', 'パブ'], adult: true, noMorning: true },
  { v: 'のみます', phrase: true, objs: [['スープ', 'have soup']], places: ['うち', 'レストラン'] },
  { v: 'のみます', phrase: true, objs: [['くすり', 'take medicine']], places: ['うち'], routine: true },
  { v: 'かいます', en: 'buy', list: true, objs: [['パン', 'bread'], ['たまご', 'eggs'], ['ぎゅうにゅう', 'milk'], ['ジュース', 'juice']], places: ['スーパー', 'コンビニ'] },
  { v: 'かいます', en: 'buy', list: true, objs: [['たべもの', 'food'], ['のみもの', 'drinks']], places: ['スーパー', 'コンビニ'] },
  { v: 'かいます', en: 'buy', list: true, objs: [['やさい', 'vegetables'], ['くだもの', 'fruit'], ['にく', 'meat'], ['さかな', 'fish']], places: ['スーパー'] }, // fresh food: not a konbini thing
  { v: 'かいます', en: 'buy', list: true, objs: [['くつ', 'shoes', 'shoes'], ['ふく', 'clothes', 'clothes']], places: ['デパート'], outing: true }, // not an everyday/"always" purchase
  { v: 'かいます', en: 'buy', objs: [['ほん', 'books', 'a book'], ['ざっし', 'magazines', 'a magazine']], places: ['ほんや', 'コンビニ'] },
  { v: 'かいます', en: 'buy', objs: [['カメラ', 'cameras', 'a camera']], places: ['カメラや', 'デパート'], once: true },
  { v: 'みます', en: 'watch', objs: [['テレビ', 'TV', 'TV'], ['ニュース', 'the news', 'the news'], ['ドラマ', 'dramas', 'a drama'], ['スポーツ', 'sport', 'sport'], ['ビデオ', 'videos', 'a video']], places: ['うち', 'いま'] },
  { v: 'みます', en: 'watch', objs: [['えいが', 'films', 'a film']], places: ['うち', 'えいがかん'] },
  // L4 Lesson 4 (1 Dec 2026): the things the class asked どんな about.
  { v: 'みます', en: 'watch', objs: [['アニメ', 'anime', 'an anime'], ['すもう', 'sumo', 'sumo']], places: ['うち', 'いま'] },
  { v: 'みます', en: 'watch', objs: [['おしばい', 'plays', 'a play']], places: [], outing: true, noLunch: true },
  { v: 'ききます', en: 'listen to', objs: [['おんがく', 'music', 'music'], ['ラジオ', 'the radio', 'the radio'], ['ポップス', 'pop music', 'pop music'], ['Jポップ', 'J-pop', 'J-pop'], ['オペラ', 'opera', 'opera']], places: ['うち', 'へや', 'いま'] },
  { v: 'よみます', en: 'read', objs: [['ほん', 'books', 'a book'], ['しんぶん', 'the newspaper', 'the newspaper'], ['ざっし', 'magazines', 'a magazine']], places: ['うち', 'へや', 'しんしつ', 'カフェ', 'きっさてん', 'としょかん', 'こうえん'] },
  { v: 'かきます', en: 'write', objs: [['メール', 'emails', 'an email'], ['てがみ', 'letters', 'a letter'], ['レポート', 'reports', 'a report']], places: ['うち', 'かいしゃ', 'じむしょ'] },
  { v: 'とります', en: 'take', objs: [['しゃしん', 'photos', 'photos'], ['セルフィー', 'selfies', 'selfies']], places: ['こうえん', 'うみ', 'やま', 'いなか', 'どうぶつえん'] },
  // Lesson 5 (2026-10-27): tool で - things to cut, write and draw, so the
  // tools (はさみで, ペンで, ふでで) have something to do.
  { v: 'きります', en: 'cut', objs: [['かみ', 'paper', 'the paper'], ['パン', 'bread', 'the bread'], ['にく', 'meat', 'the meat'], ['ピザ', 'pizza', 'the pizza'], ['りんご', 'apples', 'an apple'], ['はな', 'flowers', 'the flowers']], places: ['うち', 'だいどころ'] },
  { v: 'かきます', en: 'write', objs: [['カード', 'cards', 'a card'], ['メモ', 'notes', 'a note'], ['でんごん', 'messages', 'a message']], places: ['うち', 'かいしゃ', 'じむしょ'] },
  { v: 'かきます', phrase: true, objs: [['え', 'draw pictures']], places: ['うち', 'へや', 'こうえん'] },
  // します: English phrase is whole (play tennis, go swimming).
  { v: 'します', phrase: true, objs: [['テニス', 'play tennis'], ['サッカー', 'play football'], ['ジョギング', 'go jogging']], places: ['こうえん'] },
  { v: 'します', phrase: true, objs: [['ゴルフ', 'play golf']], places: [], outing: true, noLunch: true },
  { v: 'します', phrase: true, objs: [['スポーツ', 'do sport']], places: ['ジム', 'こうえん'] },
  { v: 'します', phrase: true, objs: [['じゅうどう', 'do judo']], places: [], noLunch: true },
  { v: 'します', phrase: true, objs: [['ウォーキング', 'go walking']], places: ['こうえん', 'いなか'] },
  { v: 'します', phrase: true, objs: [['パーティー', 'have a party']], places: ['うち'], outing: true, noLunch: true },
  { v: 'します', phrase: true, objs: [['すいえい', 'go swimming']], places: ['プール'] },
  { v: 'します', phrase: true, objs: [['ピクニック', 'have a picnic']], places: ['こうえん', 'うみ'], outing: true, dayOnly: true },
  { v: 'します', phrase: true, objs: [['バーベキュー', 'have a barbecue']], places: ['こうえん', 'うみ', 'にわ'], outing: true },
  { v: 'します', phrase: true, objs: [['スキー', 'go skiing']], places: ['やま'], outing: true, dayOnly: true, noLunch: true },
  { v: 'します', phrase: true, objs: [['ドライブ', 'go for a drive']], places: ['いなか'], outing: true, noLunch: true },
  { v: 'します', phrase: true, objs: [['サイクリング', 'go cycling']], places: ['いなか', 'こうえん'], outing: true },
  { v: 'します', phrase: true, objs: [['ゲーム', 'play games'], ['ガーデニング', 'do some gardening']], places: ['うち'] },
  { v: 'します', phrase: true, objs: [['りょうり', 'cook']], places: ['うち', 'だいどころ'] },
  { v: 'します', phrase: true, objs: [['べんきょう', 'study']], places: ['うち', 'へや', 'としょかん', 'だいがく', 'きょうしつ'] },
  // Lesson 6 (2026-11-03): from the もう practice
  { v: 'します', phrase: true, objs: [['しゅくだい', 'do the homework']], places: ['うち', 'へや', 'としょかん'] },
  { v: 'します', phrase: true, objs: [['さんぽ', 'go for a walk']], places: ['こうえん', 'いなか'] },
  { v: 'します', phrase: true, objs: [['かいもの', 'go shopping']], places: ['デパート', 'スーパー'] },
  { v: 'します', phrase: true, objs: [['ウインドーショッピング', 'go window shopping']], places: ['デパート'], outing: true },
  { v: 'します', phrase: true, objs: [['つり', 'go fishing']], places: ['うみ'], outing: true, dayOnly: true, noLunch: true },
  { v: 'します', phrase: true, objs: [['しごと', 'work']], places: ['うち', 'かいしゃ', 'じむしょ'], workObj: true },
  { v: 'します', phrase: true, objs: [['カラオケ', 'do karaoke']], places: [], outing: true, noLunch: true },
  { v: 'します', phrase: true, objs: [['ダンス', 'dance']], places: [] },
  { v: 'およぎます', en: 'swim', intrans: true, objs: [], places: ['うみ', 'プール'] },
  { v: 'うんどうします', en: 'exercise', intrans: true, objs: [], places: ['ジム', 'こうえん'] },
  { v: 'うたいます', en: 'sing', intrans: true, objs: [], places: ['カラオケ', 'きょうかい'] },
];

// [English, me-only]. へや is "my room", so only with わたし as the subject.
const SG_PLACE_EN = {
  うち: ['at home'], レストラン: ['at a restaurant'], カフェ: ['at a café'], きっさてん: ['at a coffee shop'], しょくどう: ['in the canteen'],
  スーパー: ['at the supermarket'], コンビニ: ['at the convenience store'], デパート: ['at the department store'], ほんや: ['at the bookshop'],
  カメラや: ['at the camera shop'], えいがかん: ['at the cinema'], としょかん: ['at the library'], だいがく: ['at university'],
  かいしゃ: ['at the office'], じむしょ: ['at the office'], きょうしつ: ['in the classroom'], こうえん: ['in the park'], プール: ['at the pool'],
  へや: ['in my room', true], いま: ['in the living room'], しんしつ: ['in the bedroom'], だいどころ: ['in the kitchen'], にわ: ['in the garden'],
  うみ: ['at the seaside'], やま: ['in the mountains'], いなか: ['in the countryside'], どうぶつえん: ['at the zoo'], ジム: ['at the gym'],
  バー: ['at a bar'], パブ: ['at the pub'], カラオケ: ['at karaoke'], きょうかい: ['at church'],
};

// TOOL で (L3 Lesson 5, 2026-10-27): "with what" - はしで たべます, ペンで
// かきます, えいごで かきます (a language is a tool too). The Doing sentences
// put a tool where the place goes (slot 5), never both: the lesson's point is
// that both are で. [English]. SG_TOOL_USE says which tools suit which verb
// and object (no chopsticks for soup, no pizza cutter for paper).
const SG_TOOLS = {
  はし: 'with chopsticks', フォーク: 'with a fork', スプーン: 'with a spoon', ナイフ: 'with a knife', ほうちょう: 'with a kitchen knife',
  はさみ: 'with scissors', ピザカッター: 'with a pizza cutter', ペン: 'with a pen', えんぴつ: 'with a pencil', ふで: 'with a brush',
  シャーペン: 'with a mechanical pencil', パソコン: 'on the computer', タブレット: 'on a tablet', スマホ: 'on a smartphone', カメラ: 'with a camera',
  えいご: 'in English', にほんご: 'in Japanese',
  メール: 'by email', けいたい: 'on a mobile', // Lesson 6: Giving's means で
};

const SG_TOOL_USE = [
  { v: 'たべます', objs: ['すし', 'ラーメン', 'ごはん', 'てんぷら', 'ぎょうざ', 'さかな', 'やさい', 'なっとう'], tools: ['はし'] },
  { v: 'たべます', objs: ['パスタ', 'サラダ', 'オムレツ', 'パンケーキ'], tools: ['フォーク'] },
  { v: 'たべます', objs: ['ステーキ', 'ぶたにく', 'ぎゅうにく', 'とりにく'], tools: ['ナイフ', 'フォーク'] },
  { v: 'たべます', objs: ['カレー', 'シリアル', 'ヨーグルト'], tools: ['スプーン'] },
  { v: 'のみます', objs: ['スープ'], tools: ['スプーン'] },
  { v: 'きります', objs: ['かみ', 'はな'], tools: ['はさみ'] },
  { v: 'きります', objs: ['パン', 'にく', 'りんご'], tools: ['ほうちょう', 'ナイフ'] },
  { v: 'きります', objs: ['ピザ'], tools: ['ピザカッター', 'ナイフ'] },
  { v: 'かきます', objs: ['メール'], tools: ['パソコン', 'スマホ', 'タブレット', 'えいご', 'にほんご'] },
  { v: 'かきます', objs: ['レポート'], tools: ['パソコン', 'えいご', 'にほんご'] },
  { v: 'かきます', objs: ['てがみ', 'カード'], tools: ['ペン', 'ふで', 'えいご', 'にほんご'] },
  { v: 'かきます', objs: ['メモ', 'でんごん'], tools: ['ペン', 'えんぴつ', 'シャーペン', 'えいご', 'にほんご'] },
  { v: 'かきます', objs: ['え'], tools: ['えんぴつ', 'ふで', 'ペン'] },
  { v: 'よみます', objs: ['ほん', 'しんぶん', 'ざっし'], tools: ['タブレット', 'スマホ', 'えいご', 'にほんご'] },
  { v: 'みます', objs: ['えいが', 'ドラマ', 'ニュース', 'ビデオ'], tools: ['タブレット', 'パソコン', 'スマホ'] },
  { v: 'ききます', objs: ['おんがく', 'ラジオ', 'ポップス'], tools: ['スマホ'] },
  { v: 'とります', objs: ['しゃしん'], tools: ['スマホ', 'カメラ'] },
  { v: 'とります', objs: ['セルフィー'], tools: ['スマホ'] },
  { v: 'します', objs: ['べんきょう', 'しごと'], tools: ['パソコン'] },
];

const sgToolsFor = (V, o) => !V || !o ? [] : SG_TOOL_USE.filter(u => u.v === V.v && u.objs.includes(o[0])).flatMap(u => u.tools).filter(t => sgW(t));

const sgIsTool = jp => Object.prototype.hasOwnProperty.call(SG_TOOLS, jp);

// Which time words a PLACE can go with, whatever the activity.
const SG_PLACE_OUTING = ['うみ', 'やま', 'いなか', 'どうぶつえん'];

const SG_PLACE_WORK = ['かいしゃ', 'じむしょ', 'だいがく', 'きょうしつ', 'しょくどう']; // しょくどう = the work/school canteen

function sgPlaceTimeOk(p, jp, t) {
  if (!jp) return true;
  t = t || {};
  if (SG_PLACE_OUTING.includes(p) && (jp === 'まいにち' || jp === 'まいあさ' || t.evening)) return false;
  if (SG_PLACE_WORK.includes(p) && t.weekend) return false;
  if (p === 'きょうかい' && !['にちようび', 'しゅうまつ'].includes(jp)) return false;
  if ((p === 'バー' || p === 'パブ') && (t.morning || jp === 'ひる' || jp === 'まいにち')) return false;
  if (p === 'カラオケ' && (t.morning || jp === 'ひる' || jp === 'まいにち')) return false;
  return true;
}

// Time-word veto for an activity entry (outing / dayOnly / noMorning).
function sgActTimeOk(V, jp, t, tense) {
  if ((V.outing || V.noMorning) && (t.morning || jp === 'まいにち' || jp === 'まいあさ')) return false;
  if (V.noMorning && jp === 'ひる') return false;
  // a habitual outing on a weekday reads oddly ("has a picnic on Mondays")
  if (V.outing && tense === 'hab' && SG_DAYS.some(d => d[0] === jp && !d[2])) return false;
  if (V.dayOnly && t.evening) return false;
  if (V.noLunch && jp === 'ひる') return false;
  if (V.routine && (t.weekend || SG_DAYS.some(d => d[0] === jp) || jp === 'ひる' || jp === 'しゅうまつ')) return false;
  if (t.weekly && V.routine) return false;
  if (t.rare && !V.outing) return false; // "every year" only for occasional things
  if (t.soon && (V.outing || V.dayOnly)) return false;
  return true;
}

// Destinations for いきます: [English, kind]. kind: daily (fine every day /
// every morning), outing (occasional), event (go to a show), weekday (closed
// evenings and weekends), daytrip (an outing that takes the day - not at
// lunchtime or in the evening), work (not at weekends), bar (evenings, adults
// only), church (Sundays / weekends only).
const SG_DEST = {
  がっこう: ['to school', 'work'], だいがく: ['to university', 'work'], かいしゃ: ['to work', 'work'],
  えき: ['to the station', 'daily'], ジム: ['to the gym', 'daily'], こうえん: ['to the park', 'daily'], スーパー: ['to the supermarket', 'daily'],
  コンビニ: ['to the convenience store', 'daily'], カフェ: ['to a café', 'daily'], きっさてん: ['to a coffee shop', 'daily'], としょかん: ['to the library', 'daily'],
  プール: ['to the pool', 'daily'],
  レストラン: ['to a restaurant', 'outing'], デパート: ['to the department store', 'outing'], ほんや: ['to the bookshop', 'outing'],
  カメラや: ['to the camera shop', 'outing'], えいがかん: ['to the cinema', 'outing'], びじゅつかん: ['to the art museum', 'daytrip'],
  ゆうえんち: ['to an amusement park', 'daytrip'],
  うみ: ['to the seaside', 'daytrip'], やま: ['to the mountains', 'daytrip'], いなか: ['to the countryside', 'daytrip'], どうぶつえん: ['to the zoo', 'daytrip'],
  ぎんこう: ['to the bank', 'weekday'], ゆうびんきょく: ['to the post office', 'weekday'], びょういん: ['to the hospital', 'weekday'],
  ロックコンサート: ['to a rock concert', 'event'], ミュージカル: ['to a musical', 'event'], オペラ: ['to the opera', 'event'], コンサート: ['to a concert', 'event'],
  バー: ['to a bar', 'bar'], パブ: ['to the pub', 'bar'],
  きょうかい: ['to church', 'church'],
};

// Places where going with a colleague (どうりょう と) sounds natural.
const SG_COLLEAGUE_OK = ['レストラン', 'カフェ', 'きっさてん', 'バー', 'パブ'];

function sgDestTimeOk(kind, jp, t, tense, freq) {
  const isDay = SG_DAYS.some(d => d[0] === jp);
  if (kind === 'daytrip') { if (jp === 'ひる' || t.evening) return false; kind = 'outing'; }
  if (kind === 'work' && (t.weekend || t.evening)) return false;
  if (kind === 'weekday' && (t.weekend || t.evening)) return false;
  if (['outing', 'event', 'weekday', 'bar', 'church'].includes(kind) && (jp === 'まいにち' || jp === 'まいあさ' || t.morning)) return false;
  if (kind === 'bar' && jp === 'ひる') return false;
  if (kind === 'church' && !['にちようび', 'しゅうまつ'].includes(jp)) return false;
  if (freq && freq.neg && isDay) return false;
  if ((kind === 'event' || kind === 'outing') && tense === 'hab' && isDay) return false;
  if (kind === 'event' && tense === 'hab' && !freq) return false;
  if (t.rare && !['outing', 'daytrip', 'event'].includes(kind)) return false;
  if (t.soon && ['daytrip', 'event', 'church'].includes(kind)) return false;
  return true;
}

// Who can go where: children (younger siblings, sons, daughters) never to
// bars or work; grandparents not to school/university/work; parents and
// husbands/wives not to school/university ("my mother went to school").
function sgDestSubjOk(dest, kind, subj) {
  if (subj.child && (kind === 'bar' || dest === 'かいしゃ')) return false;
  if (subj.elderly && kind === 'work') return false;
  if ((subj.parent || subj.spouse) && (dest === 'がっこう' || dest === 'だいがく')) return false;
  return true;
}

const SG_TRANSPORT = [['でんしゃ', 'by train'], ['バス', 'by bus'], ['ちかてつ', 'by underground'], ['じてんしゃ', 'by bike'], ['くるま', 'by car'], ['タクシー', 'by taxi'], ['バイク', 'by motorbike'], ['あるいて', 'on foot', true]];

const SG_COUNTRIES = ['にほん', 'フランス', 'イタリア', 'スペイン', 'ドイツ', 'アメリカ', 'カナダ', 'オーストラリア', 'かんこく', 'ちゅうごく', 'タイ', 'ベトナム', 'メキシコ', 'ブラジル', 'インド', 'シンガポール'];

// Family (Lesson 2, 2026-10-06). Two sets, never mixed:
// SG_FAMILY - polite forms for SOMEONE ELSE'S family, so they only ever
// appear as ともだちの / [name]の + word ("my friend's mother").
// SG_MY_FAMILY - plain forms for YOUR OWN family, used bare: ちち は = "my
// father". As a companion (はは と) only when わたし is the subject, since
// はは always means the speaker's mother.
// child: might be a child (no bars, alcohol or work). elderly: grandparents
// (no school/work). spouse: the only family subjects given work routines.
const SG_FAMILY = [
  { jp: 'おかあさん', en: 'mother', parent: true }, { jp: 'おとうさん', en: 'father', parent: true }, { jp: 'おにいさん', en: 'older brother' }, { jp: 'おねえさん', en: 'older sister' },
  { jp: 'おじいさん', en: 'grandfather', elderly: true }, { jp: 'おばあさん', en: 'grandmother', elderly: true },
  { jp: 'おとうとさん', en: 'younger brother', child: true }, { jp: 'いもうとさん', en: 'younger sister', child: true },
  { jp: 'ごしゅじん', en: 'husband', spouse: true }, { jp: 'おくさん', en: 'wife', spouse: true },
  { jp: 'むすこさん', en: 'son', child: true }, { jp: 'むすめさん', en: 'daughter', child: true },
];

const SG_MY_FAMILY = [
  { jp: 'ちち', en: 'father', parent: true }, { jp: 'はは', en: 'mother', parent: true }, { jp: 'あに', en: 'older brother' }, { jp: 'あね', en: 'older sister' },
  { jp: 'おとうと', en: 'younger brother', child: true }, { jp: 'いもうと', en: 'younger sister', child: true },
  { jp: 'そふ', en: 'grandfather', elderly: true }, { jp: 'そぼ', en: 'grandmother', elderly: true },
  { jp: 'しゅじん', en: 'husband', spouse: true }, { jp: 'おっと', en: 'husband', spouse: true },
  { jp: 'かない', en: 'wife', spouse: true }, { jp: 'つま', en: 'wife', spouse: true },
  { jp: 'むすこ', en: 'son', child: true }, { jp: 'むすめ', en: 'daughter', child: true },
];

// Jobs, each with the workplace that goes with it.
const SG_JOBS = [['いしゃ', 'a doctor', 'びょういん', 'at the hospital'], ['ぎんこういん', 'a bank clerk', 'ぎんこう', 'at the bank'], ['かいしゃいん', 'an office worker', 'かいしゃ', 'at the office'],
  ['エンジニア', 'an engineer', 'かいしゃ', 'at the office'], ['デザイナー', 'a designer', 'かいしゃ', 'at the office'], ['せんせい', 'a teacher', 'がっこう', 'at the school'],
  ['がくせい', 'a student', 'だいがく', 'at university'], ['けんきゅうしゃ', 'a researcher', 'だいがく', 'at the university'], ['べんごし', 'a lawyer', 'じむしょ', 'at the office'],
  // Lesson 2 homework reading task (only jobs whose workplace is taught):
  ['かんごし', 'a nurse', 'びょういん', 'at the hospital'], ['やくざいし', 'a pharmacist', 'びょういん', 'at the hospital'],
  ['てんいん', 'a shop assistant', 'デパート', 'at the department store'], ['じむいん', 'an office worker', 'かいしゃ', 'at the office'],
  ['けんちくし', 'an architect', 'じむしょ', 'at the office'], ['ぜいりし', 'a tax accountant', 'じむしょ', 'at the office']];

// "What kind of...?" (どんな, Lesson 2). Each answer: [[words], habitual
// English, one-off English]. Words are separate segments, so みそ ラーメン and
// かんこく の ドラマ line up with their romaji word for word.
const SG_DONNA = [
  { v: 'たべます', noun: 'ラーメン', en: ['ramen', 'ramen'], vEn: 'eat', noMorning: true, answers: [[['みそ', 'ラーメン'], 'miso ramen'], [['とんこつ', 'ラーメン'], 'tonkotsu ramen'], [['しょうゆ', 'ラーメン'], 'soy-sauce ramen']] },
  { v: 'たべます', noun: 'サンドイッチ', en: ['sandwiches', 'sandwich'], vEn: 'eat', answers: [[['たまごサンド'], 'egg sandwiches', 'an egg sandwich'], [['ツナサンド'], 'tuna sandwiches', 'a tuna sandwich'], [['ハムサンド'], 'ham sandwiches', 'a ham sandwich']] },
  { v: 'します', noun: 'スポーツ', en: ['sport', 'sport'], phrase: true, answers: [[['テニス'], 'play tennis'], [['ゴルフ'], 'play golf'], [['サッカー'], 'play football'], [['すいえい'], 'go swimming'], [['スキー'], 'go skiing'], [['じゅうどう'], 'do judo']] },
  { v: 'ききます', noun: 'おんがく', en: ['music', 'music'], vEn: 'listen to', answers: [[['ポップス'], 'pop music'], [['オペラ'], 'opera']] },
  { v: 'みます', noun: 'ドラマ', en: ['dramas', 'drama'], vEn: 'watch', answers: [[['かんこく', 'の', 'ドラマ'], 'Korean dramas', 'a Korean drama'], [['にほん', 'の', 'ドラマ'], 'Japanese dramas', 'a Japanese drama'], [['イギリス', 'の', 'ドラマ'], 'British dramas', 'a British drama']] },
  { v: 'みます', noun: 'えいが', en: ['films', 'film'], vEn: 'watch', answers: [[['にほん', 'の', 'えいが'], 'Japanese films', 'a Japanese film'], [['フランス', 'の', 'えいが'], 'French films', 'a French film'], [['イタリア', 'の', 'えいが'], 'Italian films', 'an Italian film'], [['インド', 'の', 'えいが'], 'Indian films', 'an Indian film']] },
];

// ---------------------------------------------------------------------
let sgRand = Math.random;

const sgPick = arr => arr[Math.floor(sgRand() * arr.length)];

const sgChance = p => sgRand() < p;

function sgW(jp) { // taught word -> {jp, ro}; null if not taught
  if (jp === 'わたし') return { jp, ro: 'watashi' };
  const name = SENTENCE_NAME_POOL.find(n => n.jp === jp);
  if (name) return { jp, ro: name.romaji.replace(/^(.)/, c => c.toUpperCase()).replace('-san', '-san') };
  const it = l3TaughtItem(jp);
  return it ? { jp, ro: it.romaji } : null;
}

function sgOk(...jps) { return jps.every(j => sgW(j)); }

// A sentence is built as segments {jp, ro} joined with spaces; particles are
// attached to their word (わたしは, がっこうに) as the app writes them.
function sgSeg(word, particle = '', particleRo = '') {
  const w = sgW(word);
  return { jp: w.jp + (particle ? ' ' + particle : ''), ro: w.ro + (particleRo ? ' ' + particleRo : '') };
}

function sgJoin(segs, end, q) {
  segs = segs.filter(Boolean);
  const jp = segs.map(s => s.jp).join(' ') + (q ? ' か。' : '。');
  let ro = segs.map(s => s.ro).join(' ') + (q ? ' ka?' : '.');
  ro = ro.charAt(0).toUpperCase() + ro.slice(1);
  return { jp, ro };
}

const sgCap = s => s.charAt(0).toUpperCase() + s.slice(1);

// Verb in a given tense/polarity: たべます -> たべません / たべました / たべませんでした
function sgVerb(v, tense, neg) {
  const w = sgW(v); const stemJ = w.jp.slice(0, -2), stemR = w.ro.slice(0, -4);
  const endJ = tense === 'past' ? (neg ? 'ませんでした' : 'ました') : (neg ? 'ません' : 'ます');
  const endR = tense === 'past' ? (neg ? 'masendeshita' : 'mashita') : (neg ? 'masen' : 'masu');
  return { jp: stemJ + endJ, ro: stemR + endR };
}

const sgMyFamily = (f = () => true) => SG_MY_FAMILY.filter(m => sgW(m.jp) && f(m));

const sgPoliteFamily = (f = () => true) => SG_FAMILY.filter(m => sgW(m.jp) && f(m));

const sgFamFlags = m => ({ family: true, child: !!m.child, elderly: !!m.elderly, spouse: !!m.spouse, parent: !!m.parent });

// Subjects: {segs, en, third, me, family, child, elderly, spouse}
// WHO TURNS UP (2026-10-23, Andrew: "it feels more likely I'd want to talk
// about my mum than my friend's younger sister or Tanaka-san"). Your own
// family now comes up about twice as often as before, other people's family
// and the named people a little less. Roughly: I 28%, my family 24%, my
// friend 16%, names 18%, someone else's family 8%, the teacher 6%.
function sgSubject(opts = {}) {
  const r = sgRand();
  if (r < 0.28) return { segs: sgChance(0.5) ? [sgSeg('わたし', 'は', 'wa')] : [], en: 'I', third: false, me: true };
  if (r < 0.52) { // my own family: ちち は = "my father"
    const pool = sgMyFamily(opts.famFilter);
    if (pool.length) { const m = sgPick(pool); return { segs: [sgSeg(m.jp, 'は', 'wa')], en: 'my ' + m.en, third: true, myFam: m.jp, ...sgFamFlags(m) }; }
  }
  if (r < 0.68) return { segs: [sgSeg('ともだち', 'は', 'wa')], en: 'my friend', third: true };
  if (r < 0.74 && !opts.noTeacher) return { segs: [sgSeg('せんせい', 'は', 'wa')], en: 'the teacher', third: true };
  if (r < 0.82) { // someone else's family: ともだち の おかあさん は
    const pool = sgPoliteFamily(opts.famFilter);
    if (pool.length) {
      const owner = sgChance(0.5) ? ['ともだち', "my friend's"] : (n => [n.jp, n.en + "'s"])(sgPick(SENTENCE_NAME_POOL));
      const m = sgPick(pool);
      return { segs: [sgSeg(owner[0], 'の', 'no'), sgSeg(m.jp, 'は', 'wa')], en: `${owner[1]} ${m.en}`, third: true, ...sgFamFlags(m) };
    }
  }
  const n = sgPick(SENTENCE_NAME_POOL);
  return { segs: [sgSeg(n.jp, 'は', 'wa')], en: n.en, third: true };
}

// Companion (と "with"). adultOnly: the destination is a bar etc.
function sgCompanion(subj, dest, adultOnly, noFamily) {
  // noFamily: going to school / university / work - "with my mother" would be odd.
  const famOk = m => !noFamily && !(adultOnly && m.child);
  // Never the person who is already in the subject (やまもとさんは やまもとさんと…,
  // or たなかさんの おくさんは たなかさんと…).
  const inSubj = n => (subj.segs || []).some(s => s.jp.split(' ')[0] === n.jp);
  const names = SENTENCE_NAME_POOL.filter(n => !inSubj(n));
  const r = sgRand();
  // One of MY family doing something - often with another of my family
  // (ははは ちちと…), since the plain words all mean "my" (2026-10-23).
  if (subj.myFam && r < 0.45) {
    const pool = sgMyFamily(m => famOk(m) && m.jp !== subj.myFam && 'my ' + m.en !== subj.en && !(subj.spouse && m.spouse)); // not しゅじん with おっと, or つま with しゅじん
    if (pool.length) { const m = sgPick(pool); return { seg: sgSeg(m.jp, 'と', 'to'), en: 'with my ' + m.en }; }
  }
  if (subj.me) {
    // (2026-10-23) My family up from 20% to 32%.
    if (r < 0.18) return { seg: sgSeg('ともだち', 'と', 'to'), en: 'with a friend' };
    if (r < 0.30) { const n = sgPick(names); return { seg: sgSeg(n.jp, 'と', 'to'), en: 'with ' + n.en }; }
    if (r < 0.62) { const pool = sgMyFamily(famOk); if (pool.length) { const m = sgPick(pool); return { seg: sgSeg(m.jp, 'と', 'to'), en: 'with my ' + m.en }; } }
    if (r < 0.72 && SG_COLLEAGUE_OK.includes(dest) && sgW('どうりょう')) return { seg: sgSeg('どうりょう', 'と', 'to'), en: 'with a colleague' };
    if (r < 0.88) return { seg: { jp: 'ひとり で', ro: 'hitori de' }, en: 'on my own' };
    const pool = noFamily ? [] : sgPoliteFamily(m => !m.child && !m.elderly);
    if (pool.length) { const m = sgPick(pool); return { segs: [sgSeg('ともだち', 'の', 'no'), sgSeg(m.jp, 'と', 'to')], en: `with my friend's ${m.en}` }; }
    return { seg: sgSeg('ともだち', 'と', 'to'), en: 'with a friend' };
  }
  // Anyone else: sometimes with one of MY family too ("my friend goes with
  // my mother") - about a quarter of the time (2026-10-23).
  if (r < 0.25 && !subj.child) {
    const pool = sgMyFamily(m => famOk(m) && m.jp !== subj.myFam && !(subj.spouse && m.spouse));
    if (pool.length) { const m = sgPick(pool); return { seg: sgSeg(m.jp, 'と', 'to'), en: 'with my ' + m.en }; }
  }
  if (/friend/.test(subj.en || '') || r < 0.65) { const n = sgPick(names); return { seg: sgSeg(n.jp, 'と', 'to'), en: 'with ' + n.en }; }
  return { seg: sgSeg('ともだち', 'と', 'to'), en: 'with a friend' };
}

// Time word for a tense. filter(t) can veto words (e.g. no weekends).
function sgTime(tense, filter = () => true, opts = {}) {
  const pool = [];
  Object.entries(SG_TIMES).forEach(([jp, t]) => {
    if (!t.tenses.includes(tense) || !!t.long !== !!opts.long) return;
    if (opts.freq && !t.freqOk) return;
    if (t.l6 && !opts.l6) return;
    if (!sgW(jp) || !filter(jp, t)) return;
    pool.push({ seg: sgSeg(jp), en: typeof t.en === 'string' ? t.en : t.en[tense], jp, t });
  });
  if (!opts.long) SG_DAYS.forEach(([jp, en, wkend]) => {
    const t = { weekend: !!wkend, freqOk: true };
    if (!sgW(jp) || !filter(jp, t)) return;
    pool.push({ seg: sgSeg(jp, 'に', 'ni'), en: 'on ' + en + (tense === 'hab' ? 's' : ''), jp, t });
  });
  return pool.length ? sgPick(pool) : null;
}

// English subject + verb phrase, with tense/frequency/negative.
function sgEnClause(subj, phrase, tense, freq, neg) {
  const S = subj.me ? 'I' : subj.en;
  if (tense === 'past') return neg ? `${S} didn't ${phrase}` : `${S} ${sgVerbEn(phrase, 'past')}`;
  if (tense === 'fut') return neg ? `${S} ${subj.me ? "won't" : "won't"} ${phrase}` : `${S} ${subj.me ? "'m going to" : 'is going to'} ${phrase}`.replace("I 'm", "I'm");
  if (freq) {
    if (freq.jp === 'ぜんぜん') return `${S} never ${subj.third ? sgVerbEn(phrase, 'third') : phrase}`;
    if (freq.jp === 'あまり') return `${S} ${subj.third ? "doesn't" : "don't"} often ${phrase}`;
    return `${S} ${freq.en} ${subj.third ? sgVerbEn(phrase, 'third') : phrase}`;
  }
  if (neg) return `${S} ${subj.third ? "doesn't" : "don't"} ${phrase}`;
  return `${S} ${subj.third ? sgVerbEn(phrase, 'third') : phrase}`;
}

function sgEnFinish(parts) { return sgCap(parts.filter(Boolean).join(' ')) + '.'; }

// English verb phrase for an object-verb entry + one object.
function sgActPhrase(V, o, tense) {
  if (V.intrans) return V.en;
  if (V.workObj && tense !== 'hab') return 'do some work';
  if (V.phrase) return o[1];
  const objEn = tense === 'hab' ? o[1] : (o[2] || o[1]);
  return `${V.futHave && tense !== 'hab' ? 'have' : V.en} ${objEn}`;
}

const sgPlaceEn = p => SG_PLACE_EN[p][0];

// ---------------- patterns ----------------
// opts (24 Dec 2026, for the Particles drill's rarer uses): list 'と' / 'や' -
// always two things joined that way; tools - always with one of these tools.
function sgObjectSentence(opts = {}) {
  const canTool = V => V.objs.some(o => sgToolsFor(V, o).some(t => opts.tools.includes(t)));
  const V = sgPick(SG_OBJECT_VERBS.filter(v => sgW(v.v) && (!opts.list || v.list) && (!opts.tools || canTool(v))));
  const objs = V.objs.filter(o => sgW(o[0]) && (!opts.tools || sgToolsFor(V, o).some(t => opts.tools.includes(t))));
  if (!V.intrans && !objs.length) return null;
  const tense = sgPick(['hab', 'hab', 'fut', 'past']);
  if (tense === 'hab' && V.once) return null;
  let subj = sgSubject({ famFilter: m => !(V.adult && m.child) && !(V.workObj) });
  if ((V.workObj && subj.family) || (V.adult && subj.child)) subj = { segs: [sgSeg('ともだち', 'は', 'wa')], en: 'my friend', third: true };
  let freq = null, time = null;
  if (tense === 'hab' && sgChance(0.55)) {
    freq = sgPick(SG_FREQ.filter(f => !(V.outing && f.jp === 'いつも'))); // no "always has a picnic"
    if (!freq.neg && sgChance(0.6)) time = sgTime('hab', (jp, t) => sgActTimeOk(V, jp, t, 'hab'), { freq: true });
  } else {
    time = sgTime(tense, (jp, t) => sgActTimeOk(V, jp, t, tense), { l6: true });
    if (!time && tense !== 'hab') return null;
  }
  const neg = freq ? freq.neg : (tense === 'past' && sgChance(0.15));
  // object(s)
  let objSegs = [], phrase;
  const o1 = V.intrans ? null : sgPick(objs);
  if (V.intrans) phrase = V.en;
  else if (V.list && objs.length > 1 && !opts.tools && (opts.list || sgChance(0.3))) {
    const o2 = sgPick(objs.filter(o => o[0] !== o1[0]));
    const ya = opts.list ? opts.list === 'や' : sgChance(0.5);
    objSegs = [{ jp: o1[0] + (ya ? ' や' : ' と'), ro: sgW(o1[0]).ro + (ya ? ' ya' : ' to') }, sgSeg(o2[0], 'を', 'o')];
    phrase = `${V.en} ${ya ? 'things like ' : ''}${o1[1]} and ${o2[1]}`;
  } else {
    objSegs = [sgSeg(o1[0], 'を', 'o')];
    phrase = sgActPhrase(V, o1, tense);
  }
  // place: must suit the time word and (for へや) the subject
  let placeSeg = null, placeEn = '', placeJp = null;
  const places = V.places.filter(p => sgW(p) && sgPlaceTimeOk(p, time && time.jp, time && time.t) && !(SG_PLACE_EN[p][1] && !subj.me)
    && !((subj.elderly || subj.child) && (p === 'かいしゃ' || p === 'じむしょ')));
  if (places.length && !neg && !opts.tools && (V.intrans || sgChance(freq && time ? 0.25 : 0.5))) {
    const p = sgPick(places); placeSeg = sgSeg(p, 'で', 'de'); placeEn = sgPlaceEn(p); placeJp = p;
  }
  // Companion (と / ひとりで) - added 2026-10-07 with the combined Sentence
  // order card, which has a Companion slot for "doing something" sentences
  // too (handout: ははと くつを かいます). Not for routines or work.
  let comp = null;
  // Not with a と-list of objects (Aさん と ヨーグルト と りんご を reads as one list).
  if (!neg && !V.routine && !V.workObj && objSegs.length < 2 && sgChance(freq ? 0.15 : 0.25)) {
    comp = sgCompanion(subj, placeJp, !!V.adult, SG_PLACE_WORK.includes(placeJp));
  }
  // Tool で (Lesson 5): sometimes, when there's no place - one or the other.
  let toolSeg = null, toolEn = '';
  if (!placeSeg && o1 && objSegs.length === 1 && (opts.tools || sgChance(0.45))) {
    const tl = sgToolsFor(V, o1).filter(t => !opts.tools || opts.tools.includes(t));
    if (tl.length) { const t = sgPick(tl); toolSeg = sgSeg(t, 'で', 'de'); toolEn = SG_TOOLS[t]; }
  }
  // A verb with no object needs its place ("I sing" alone is too bare) - except
  // in a negative ("I never swim"), where no place reads naturally.
  if (V.intrans && !neg && !placeSeg) return null;
  const verb = sgVerb(V.v, tense, neg);
  const segs = [...subj.segs, time && time.seg, freq && { jp: freq.jp, ro: sgW(freq.jp).ro }, ...(comp ? (comp.segs || [comp.seg]) : []), placeSeg, toolSeg, ...objSegs, verb].filter(Boolean);
  const out = sgJoin(segs);
  out.en = sgEnFinish([sgEnClause(subj, phrase, tense, freq, neg && !freq), comp && comp.en, placeEn, toolEn, time && time.en]);
  return [out];
}

// Where you're going: に, and へ about a third of the time (24 Dec 2026).
const sgToward = jp => sgChance(0.35) ? sgSeg(jp, 'へ', 'e') : sgSeg(jp, 'に', 'ni');

function sgMotionSentence() {
  const tense = sgPick(['hab', 'hab', 'fut', 'past']);
  const subj = sgSubject();
  const longTrip = tense !== 'hab' && sgChance(0.15);
  let time, dest, destEn;
  if (longTrip) {
    time = sgTime(tense, () => true, { long: true });
    const c = sgPick(SG_COUNTRIES.filter(c => sgW(c)));
    dest = c; destEn = 'to ' + l3TaughtItem(c).en.replace('UK / England', 'the UK').replace('USA', 'the USA');
  } else {
    let freq = null;
    const goHome = tense !== 'hab' && sgChance(0.15);
    const ok = Object.entries(SG_DEST).filter(([jp, v]) => sgW(jp) && sgDestSubjOk(jp, v[1], subj));
    let pick = goHome ? null : sgPick(ok);
    const kind = pick ? pick[1][1] : 'daily';
    if (tense === 'hab' && sgChance(0.4) && kind !== 'work') freq = sgPick(SG_FREQ.filter(f => !(['outing', 'daytrip', 'event'].includes(kind) && f.jp === 'いつも')));
    const plainNeg = freq && freq.neg;
    time = plainNeg ? { seg: null, en: '' } : sgTime(tense, (jp, t) => {
      if (goHome && !['きょう', 'こんばん', 'きのう'].includes(jp)) return false;
      return sgDestTimeOk(kind, jp, t, tense, freq);
    }, { freq: !!freq });
    if (!time) return null;
    const neg = freq ? freq.neg : (tense === 'past' && sgChance(0.1));
    const segs = [...subj.segs, time.seg, freq && { jp: freq.jp, ro: sgW(freq.jp).ro }];
    let comp = null, tr = null;
    if (!plainNeg && sgChance(freq ? 0.2 : 0.35)) { comp = sgCompanion(subj, pick && pick[0], kind === 'bar', kind === 'work'); segs.push(...(comp.segs || [comp.seg])); }
    else if (!plainNeg && sgChance(freq ? 0.2 : 0.35)) {
      const t = sgPick(SG_TRANSPORT.filter(t => sgW(t[0]) && !(subj.child && ['くるま', 'バイク'].includes(t[0]))));
      tr = { seg: t[2] ? sgSeg(t[0]) : sgSeg(t[0], 'で', 'de'), en: t[1] };
      segs.push(tr.seg);
    }
    let phrase;
    if (goHome) { segs.push(sgToward('うち'), sgVerb('かえります', tense, neg)); phrase = 'go home'; }
    else { segs.push(sgToward(pick[0]), sgVerb('いきます', tense, neg)); phrase = 'go ' + pick[1][0]; }
    const out = sgJoin(segs);
    out.en = sgEnFinish([sgEnClause(subj, phrase, tense, freq, neg && !freq), comp && comp.en, tr && tr.en, time.en]);
    return [out];
  }
  if (!time) return null;
  const segs = [...subj.segs, time.seg];
  let tr = null;
  if (sgChance(0.4) && sgW('ひこうき')) { tr = { seg: sgSeg('ひこうき', 'で', 'de'), en: 'by plane' }; segs.push(tr.seg); }
  segs.push(sgToward(dest), sgVerb('いきます', tense, false));
  const out = sgJoin(segs);
  out.en = sgEnFinish([sgEnClause(subj, 'go ' + destEn, tense, null, false), tr && tr.en, time.en]);
  return [out];
}

// Daily routine with clock times: get up / go to bed / work from-until.
function sgRoutineSentence() {
  const kind = sgPick(['okimasu', 'nemasu', 'hatarakimasu', 'hatarakimasu']);
  const tense = sgPick(['hab', 'hab', 'fut', 'past']);
  let subj = sgSubject();
  // Work routines: no family members except husbands/wives (as before Lesson 2).
  if (kind === 'hatarakimasu' && subj.family && !subj.spouse) subj = { segs: [sgSeg('ともだち', 'は', 'wa')], en: 'my friend', third: true };
  const time = sgChance(0.6) ? sgTime(tense, (jp, t) => {
    const isDay = SG_DAYS.some(d => d[0] === jp);
    if ((kind === 'okimasu' || kind === 'nemasu') && (isDay || ['あさ', 'ひる', 'よる', 'まいあさ'].includes(jp))) return false;
    if (kind === 'okimasu' && t.evening) return false;
    if (kind === 'nemasu' && t.morning) return false;
    if (kind === 'hatarakimasu' && (t.morning || t.evening || jp === 'ひる')) return false;
    return !t.long;
  }) : null;
  if (tense !== 'hab' && !time) return null;
  const clock = (h, m) => ({ jp: timeToKana(h, m, null, 'none'), ro: timeToRomaji(h, m, null, 'none'), en: `${h}:${String(m).padStart(2, '0')}` });
  const segs = [...subj.segs, time && time.seg];
  let phrase;
  if (kind === 'okimasu') {
    const c = clock(sgPick([5, 6, 6, 7, 7, 8]), sgPick([0, 0, 15, 30, 30, 45]));
    segs.push({ jp: c.jp + ' に', ro: c.ro + ' ni' }, sgVerb('おきます', tense, false)); phrase = `get up at ${c.en}`;
  } else if (kind === 'nemasu') {
    const c = clock(sgPick([10, 10, 11, 11, 12]), sgPick([0, 0, 15, 30, 30, 45]));
    segs.push({ jp: c.jp + ' に', ro: c.ro + ' ni' }, sgVerb('ねます', tense, false)); phrase = `go to bed at ${c.en}`;
  } else {
    if (time && time.t.weekend) return null;
    const a = clock(sgPick([8, 8, 9, 9, 10]), sgPick([0, 0, 30])), b = clock(sgPick([4, 5, 5, 6]), sgPick([0, 0, 30]));
    segs.push({ jp: a.jp + ' から', ro: a.ro + ' kara' }, { jp: b.jp + ' まで', ro: b.ro + ' made' }, sgVerb('はたらきます', tense, false));
    phrase = `work from ${a.en} to ${b.en}`;
  }
  const out = sgJoin(segs.filter(Boolean));
  out.en = sgEnFinish([sgEnClause(subj, phrase, tense, null, false), time && time.en]);
  return [out];
}

// ---- THE RARER PARTICLES (24 Dec 2026) ----
// Andrew: "things like や don't appear in the particle filling drills". These
// patterns give も, ね, よ, から / まで and に "into" sentences of their own. The
// English always settles the gap: "too", "isn't it?", "you know".

// も "too": two lines, the second adding a person (ははも…) or a thing (いぬも…).
function sgAlsoSentence() {
  const line = (segs, en) => Object.assign(sgJoin(segs), { en });
  const desu = w => ({ jp: w + ' です', ro: sgW(w).ro + ' desu' });
  const r = sgRand();
  if (r < 0.3 && sgW('すき')) {
    // Two of the same kind: dogs and cats, not horses and romantic films.
    const all = likeAllThings().filter(t => t.cat);
    const a = sgPick(all), b = a && sgPick(all.filter(t => t.cat === a.cat && t.en !== a.en));
    if (!b) return null;
    return [line([sgChance(0.5) ? sgSeg('わたし', 'は', 'wa') : null, sgSeg(a.jp, 'が', 'ga'), desu('すき')], `I like ${a.en}.`),
      line([sgSeg(b.jp, 'も', 'mo'), desu('すき')], `I like ${b.en} too.`)];
  }
  const V = sgPick(SG_OBJECT_VERBS.filter(v => sgW(v.v) && !v.intrans && !v.routine && !v.workObj && !v.once));
  const objs = V.objs.filter(o => sgW(o[0])), o = sgPick(objs);
  if (!o) return null;
  const verb = sgVerb(V.v, 'hab', false), me = { me: true, en: 'I' };
  const en = (s, ob) => sgEnClause(s, sgActPhrase(V, ob, 'hab'), 'hab', null, false);
  if (r < 0.6 && objs.length > 1) {
    const o2 = sgPick(objs.filter(x => x[0] !== o[0]));
    return [line([sgChance(0.5) ? sgSeg('わたし', 'は', 'wa') : null, sgSeg(o[0], 'を', 'o'), verb], sgCap(en(me, o)) + '.'),
      line([sgSeg(o2[0], 'も', 'mo'), verb], sgCap(en(me, o2)) + ' too.')];
  }
  const who = { famFilter: m => !(V.adult && m.child) };
  const A = sgSubject(who), B = sgSubject(who);
  if (A.en === B.en || A.en.includes(B.en) || B.en.includes(A.en)) return null;
  const bSegs = B.segs.length ? B.segs.slice() : [sgSeg('わたし', 'は', 'wa')];
  const last = bSegs.pop();
  bSegs.push({ jp: last.jp.replace(/ は$/, ' も'), ro: last.ro.replace(/ wa$/, ' mo') });
  return [line([...(A.segs.length ? A.segs : [sgSeg('わたし', 'は', 'wa')]), sgSeg(o[0], 'を', 'o'), verb], sgCap(en(A, o)) + '.'),
    line([...bSegs, sgSeg(o[0], 'を', 'o'), verb], sgCap(en(B, o)) + ' too.')];
}

// も "nobody / nothing / nowhere": だれも, なにも, どこへも with a negative.
function sgNoneSentence() {
  const tense = sgPick(['fut', 'past']);
  const time = sgTime(tense, (jp, t) => !t.long && !t.morning && jp !== 'ひる');
  if (!time) return null;
  if (sgChance(0.3) && sgW('だれ') && sgW('きます')) {
    const out = sgJoin([time.seg, { jp: 'だれ も', ro: 'dare mo' }, sgVerb('きます', tense, true)]);
    out.en = `Nobody ${tense === 'past' ? 'came' : 'is coming'} ${time.en}.`;
    return [out];
  }
  const subj = sgSubject();
  const go = sgChance(0.4);
  const v = go ? ['いきます', 'go anywhere'] : sgPick([['たべます', 'eat anything'], ['のみます', 'drink anything'], ['かいます', 'buy anything'], ['します', 'do anything']].filter(x => sgW(x[0])));
  const out = sgJoin([...subj.segs, time.seg, go ? { jp: 'どこ へ も', ro: 'doko e mo' } : { jp: 'なに も', ro: 'nani mo' }, sgVerb(v[0], tense, true)].filter(Boolean));
  out.en = sgEnFinish([tense === 'past' ? `${subj.en} didn't ${v[1]}` : `${subj.me ? "I'm" : subj.en + " isn't"} ${subj.me ? 'not ' : ''}going to ${v[1]}`, time.en]);
  return [out];
}

// から / まで with times: opening hours and lessons (ぎんこうは くじから さんじまでです),
// and one end on its own (ごじまで はたらきます).
const SG_HOURS = [
  // [topic, English, from hours, to hours]
  ['ぎんこう', 'the bank is open', [9], [3]], ['デパート', 'the department store is open', [10], [7, 8]], ['としょかん', 'the library is open', [9, 10], [5, 6, 7]],
  ['ゆうびんきょく', 'the post office is open', [9], [5]], ['スーパー', 'the supermarket is open', [8, 9], [9, 10]],
  ['しごと', 'work is', [8, 9], [5, 6]], ['かいぎ', 'the meeting is', [10, 11], [12]], ['かいぎ', 'the meeting is', [1, 2], [3, 4]],
  ['ひるやすみ', 'the lunch break is', [12], [1]], ['クラス', 'the class is', [6, 7], [8, 9]], ['パーティー', 'the party is', [6, 7], [9, 10]],
];
function sgHoursSentence() {
  const at = (h, m) => ({ jp: timeToKana(h, m, null, 'none'), ro: timeToRomaji(h, m, null, 'none'), en: `${h}:${String(m).padStart(2, '0')}` });
  const seg = (c, p, ro) => ({ jp: c.jp + ' ' + p, ro: c.ro + ' ' + ro });
  if (sgChance(0.6)) {
    const H = sgPick(SG_HOURS.filter(h => sgW(h[0])));
    if (!H) return null;
    const a = at(sgPick(H[2]), 0), b = at(sgPick(H[3]), sgChance(0.3) && H[0] !== 'ぎんこう' && H[0] !== 'ひるやすみ' ? 30 : 0);
    const out = sgJoin([sgSeg(H[0], 'は', 'wa'), seg(a, 'から', 'kara'), seg(b, 'まで', 'made'), { jp: 'です', ro: 'desu' }]);
    out.en = `${sgCap(H[1])} from ${a.en} to ${b.en}.`;
    return [out];
  }
  const pool = [['はたらきます', 'work', [8, 9, 10], [4, 5, 6]], ['べんきょうします', 'study', [6, 7, 8], [8, 9, 10]]].filter(v => sgW(v[0]));
  const v = sgPick(pool);
  let subj = sgSubject({ noTeacher: true });
  if (subj.family && !subj.spouse) subj = { segs: [sgSeg('ともだち', 'は', 'wa')], en: 'my friend', third: true };
  const tense = sgPick(['hab', 'past']);
  const time = tense === 'past' ? sgTime('past', (jp, t) => jp === 'きのう') : null;
  const from = sgChance(0.5), c = at(sgPick(from ? v[2] : v[3]), sgPick([0, 0, 30]));
  const out = sgJoin([...subj.segs, time && time.seg, from ? seg(c, 'から', 'kara') : seg(c, 'まで', 'made'), sgVerb(v[0], tense, false)]);
  out.en = sgEnFinish([sgEnClause(subj, `${v[1]} ${from ? 'from' : 'until'} ${c.en}`, tense, null, false), time && time.en]);
  return [out];
}

// に "into": おふろに はいります.
function sgIntoSentence() {
  if (!sgW('おふろ') || !sgW('はいります')) return null;
  const T = sgPick([['まいばん', 'every evening', 'hab'], ['こんばん', 'this evening', 'fut'], ['きのう', 'yesterday', 'past'], ['あとで', 'later', 'fut']].filter(t => sgW(t[0])));
  if (!T) return null;
  const subj = sgSubject();
  const out = sgJoin([...subj.segs, sgSeg(T[0]), sgSeg('おふろ', 'に', 'ni'), sgVerb('はいります', T[2], false)]);
  out.en = sgEnFinish([sgEnClause(subj, 'have a bath', T[2], null, false), T[1]]);
  return [out];
}

// ね and よ: ね shares ("…, isn't it?"), よ tells - the answer to someone's
// question ("Yes, it's …, you know"; "It's next to the bank, you know").
function sgNeYoSentence() {
  const groups = BEING_THINGS.map(g => ({ objs: g.objs.filter(o => sgW(o)), adjs: g.adjs.filter(a => sgW(a)) })).filter(g => g.objs.length && g.adjs.length);
  const g = sgPick(groups), o = sgPick(g.objs), a = sgPick(g.adjs.filter(x => beingAdjFits(o, x)));
  if (!a) return null;
  const t = beingTopicEn(o), w = sgW(a), aEn = beingThingAdjEn(a, o);
  const plural = /^the \S.*s$/i.test(t) && !/(ss|us)$/i.test(t);
  const desu = { jp: w.jp + ' です', ro: w.ro + ' desu' }, ne = { jp: 'ね', ro: 'ne' }, yo = { jp: 'よ', ro: 'yo' };
  const topic = sgSeg(o, 'は', 'wa');
  if (sgChance(0.5)) {
    const out = sgJoin([topic, desu, ne]);
    out.en = sgCap(`${t} ${plural ? 'are' : 'is'} ${aEn}, ${plural ? "aren't they" : "isn't it"}?`);
    return [out];
  }
  const places = Object.keys(NEAR_PLACES).filter(p => sgW(p)), words = Object.keys(NEAR_WORDS).filter(x => sgW(x));
  if (sgChance(0.35) && places.length > 1 && words.length) {
    const [x, y] = shuffle([...places]).slice(0, 2), n = sgPick(words);
    const q = sgJoin([sgSeg(x, 'は', 'wa'), { jp: 'どこ です', ro: 'doko desu' }], null, true);
    q.en = `Where is the ${NEAR_PLACES[x]}?`;
    const ans = sgJoin([sgSeg(y, 'の', 'no'), { jp: n + ' です', ro: NEAR_WORDS[n][1] + ' desu' }, yo]);
    ans.en = `It's ${NEAR_WORDS[n][0]} the ${NEAR_PLACES[y]}, you know.`;
    return [q, ans];
  }
  const q = sgJoin([topic, desu], null, true);
  q.en = `${plural ? 'Are' : 'Is'} ${t} ${aEn}?`;
  const ans = sgJoin([{ jp: 'はい、', ro: 'hai,' }, desu, yo]);
  ans.en = `Yes, ${plural ? "they're" : "it's"} ${aEn}, you know.`;
  return [q, ans];
}

// ね, よ or か on the very same sentence (31 Dec 2026, Andrew: drill や, ね and よ
// "without giving the game away"). In sgNeYoSentence ね always stands alone and
// よ always answers a question, so the shape alone tells them apart. Here only
// the meaning does: Nara is old, isn't it? / you know / Is Nara old?
function sgEndingSentence() {
  const groups = BEING_THINGS.map(g => ({ objs: g.objs.filter(o => sgW(o)), adjs: g.adjs.filter(a => sgW(a)) })).filter(g => g.objs.length && g.adjs.length);
  const g = sgPick(groups), o = sgPick(g.objs), a = sgPick(g.adjs.filter(x => beingAdjFits(o, x)));
  if (!a) return null;
  const t = beingTopicEn(o), w = sgW(a), aEn = beingThingAdjEn(a, o);
  const plural = /^the \S.*s$/i.test(t) && !/(ss|us)$/i.test(t), be = plural ? 'are' : 'is';
  const segs = [sgSeg(o, 'は', 'wa'), { jp: w.jp + ' です', ro: w.ro + ' desu' }], end = sgPick(['ね', 'よ', 'か']);
  const out = end === 'か' ? sgJoin(segs, null, true) : sgJoin([...segs, end === 'ね' ? { jp: 'ね', ro: 'ne' } : { jp: 'よ', ro: 'yo' }]);
  out.en = sgCap(end === 'か' ? `${be} ${t} ${aEn}?` : end === 'ね' ? `${t} ${be} ${aEn}, ${plural ? "aren't they" : "isn't it"}?` : `${t} ${be} ${aEn}, you know.`);
  return [out];
}

// Job profile: two sentences. "Tanaka-san is an engineer. Goes to the office…"
function sgJobProfile() {
  const job = sgPick(SG_JOBS.filter(j => sgOk(j[0], j[2])));
  const who = sgChance(0.35) ? { jp: 'ともだち', en: 'My friend' } : (n => ({ jp: n.jp, en: n.en }))(sgPick(SENTENCE_NAME_POOL));
  const first = sgJoin([sgSeg(who.jp, 'は', 'wa'), { jp: job[0] + ' です', ro: sgW(job[0]).ro + ' desu' }]);
  const r = sgRand(); let segs, en;
  const goes = r < 0.5;
  const time = sgTime('hab', jp => jp === 'まいにち' || (goes && jp === 'まいあさ'));
  if (goes) {
    const t = sgChance(0.6) ? sgPick(SG_TRANSPORT.filter(t => sgW(t[0]))) : null;
    segs = [time.seg, t && (t[2] ? sgSeg(t[0]) : sgSeg(t[0], 'で', 'de')), sgSeg(job[2], 'に', 'ni'), sgVerb('いきます', 'hab', false)];
    en = `goes ${SG_DEST[job[2]] ? SG_DEST[job[2]][0] : 'to ' + job[3].replace(/^at /, '')}${t ? ' ' + t[1] : ''} ${time.en}`;
  } else {
    const study = job[0] === 'がくせい';
    segs = [time.seg, sgSeg(job[2], 'で', 'de'), sgVerb(study ? 'べんきょうします' : 'はたらきます', 'hab', false)];
    en = `${study ? 'studies' : 'works'} ${job[3]} ${time.en}`;
  }
  const second = sgJoin(segs.filter(Boolean));
  return [{ jp: first.jp + second.jp, ro: first.ro + ' ' + second.ro, en: `${who.en} is ${job[1]} and ${en}.` }];
}

// Meeting someone: [time] [place で] [person] に あいます
function sgMeetSentence() {
  const tense = sgPick(['hab', 'fut', 'fut', 'past']);
  const subj = sgSubject({ noTeacher: false });
  const time = sgTime(tense, (jp, t) => !t.long && jp !== 'まいあさ');
  if (!time) return null;
  const r = sgRand(); let pSegs, pEn;
  const subjFriend = /friend/.test(subj.en);
  const myFam = subj.me ? sgMyFamily() : [];
  if (r < 0.2 && myFam.length) { const m = sgPick(myFam); pSegs = [sgSeg(m.jp, 'に', 'ni')]; pEn = 'my ' + m.en; }
  else if (r < 0.45 && !subjFriend) { pSegs = [sgSeg('ともだち', 'に', 'ni')]; pEn = 'a friend'; }
  else if (r < 0.78 || subjFriend) { const n = sgPick(SENTENCE_NAME_POOL.filter(n => !subj.segs.some(s => s.jp.split(' ')[0] === n.jp))); pSegs = [sgSeg(n.jp, 'に', 'ni')]; pEn = n.en; } // never meets themselves
  else { const f = sgPick(sgPoliteFamily()); pSegs = [sgSeg('ともだち', 'の', 'no'), sgSeg(f.jp, 'に', 'ni')]; pEn = subj.me ? `my friend's ${f.en}` : `a friend's ${f.en}`; }
  let placeSeg = null, placeEn = '';
  if (sgChance(0.5)) { const p = sgPick(['えき', 'カフェ', 'きっさてん', 'レストラン', 'こうえん'].filter(p => sgW(p) && !(p === 'レストラン' && time.t.morning))); placeSeg = sgSeg(p, 'で', 'de'); placeEn = { えき: 'at the station', カフェ: 'at a café', きっさてん: 'at a coffee shop', レストラン: 'at a restaurant', こうえん: 'in the park' }[p]; }
  const segs = [...subj.segs, time.seg, placeSeg, ...pSegs, sgVerb('あいます', tense, false)];
  const out = sgJoin(segs.filter(Boolean));
  out.en = sgEnFinish([sgEnClause(subj, `meet ${pEn}`, tense, null, false), placeEn, time.en]);
  return [out];
}

// どんな (Lesson 2): "What kind of ramen do you eat?" - "I eat miso ramen."
// Habitual, or past with a time word. Sometimes led in by the class's own
// yes/no opener (ラーメン を たべます か。 はい、たべます。).
function sgDonnaQA() {
  if (!sgW('どんな')) return null;
  const D = sgPick(SG_DONNA.filter(d => sgOk(d.v, d.noun)));
  const answers = D.answers.filter(a => a[0].every(w => w === 'の' || sgW(w)));
  if (!answers.length) return null;
  const A = sgPick(answers);
  const past = sgChance(0.3);
  const tense = past ? 'past' : 'hab';
  const t = past ? sgTime('past', (jp, tt) => !tt.long && !(D.noMorning && tt.morning)) : null;
  if (past && !t) return null;
  const qv = sgVerb(D.v, tense, false);
  const out = [];
  if (!past && sgChance(0.35)) {
    const lead = sgJoin([sgSeg(D.noun, 'を', 'o'), qv], null, true);
    lead.en = D.phrase ? 'Do you do sport?' : `Do you ${D.vEn} ${D.en[0]}?`;
    const yes = sgJoin([{ jp: 'はい、' + qv.jp, ro: 'hai, ' + qv.ro }]);
    yes.en = 'Yes, I do.';
    out.push(lead, yes);
  }
  const q = sgJoin([t && t.seg, sgSeg('どんな'), sgSeg(D.noun, 'を', 'o'), qv], null, true);
  const qNoun = past ? D.en[1] : D.en[0];
  q.en = past ? `What kind of ${qNoun} did you ${D.phrase ? 'do' : D.vEn} ${t.en}?` : `What kind of ${qNoun} do you ${D.phrase ? 'do' : D.vEn}?`;
  const words = A[0];
  const aSegs = words.map((w, i) => {
    if (w === 'の') return null;
    const last = i === words.length - 1;
    if (last) return sgSeg(w, 'を', 'o');
    if (words[i + 1] === 'の') return sgSeg(w, 'の', 'no');
    return sgSeg(w);
  });
  const a = sgJoin([...aSegs, qv]);
  const aPhrase = D.phrase ? A[1] : `${D.vEn} ${past ? (A[2] || A[1]) : A[1]}`;
  a.en = sgEnFinish([sgEnClause({ me: true, en: 'I' }, aPhrase, tense, null, false)]);
  out.push(q, a);
  return out;
}

// Pick one activity + object that can happen at a place (for the two
// place-で questions below). Returns {V, o, phrase(tense)} or null.
function sgActivitiesAt(p, timeJp, timeT, tense) {
  const acts = [];
  SG_OBJECT_VERBS.forEach(V => {
    if (!sgW(V.v) || !V.places.includes(p) || (V.once && tense === 'hab')) return;
    if (timeJp && !sgActTimeOk(V, timeJp, timeT)) return;
    if (V.intrans) acts.push({ V, o: null });
    else V.objs.filter(o => sgW(o[0])).forEach(o => acts.push({ V, o }));
  });
  return acts;
}

// どこ で (Lesson 2): "Where do you read books?" - "At the library."
function sgWhereDeQA() {
  const past = sgChance(0.3);
  const tense = past ? 'past' : 'hab';
  const t = past ? sgTime('past', (jp, tt) => !tt.long && !tt.morning) : null;
  if (past && !t) return null;
  const opts = [];
  SG_OBJECT_VERBS.forEach(V => {
    if (!sgW(V.v) || V.once || V.workObj) return;
    if (t && !sgActTimeOk(V, t.jp, t.t)) return;
    const places = V.places.filter(p => sgW(p) && sgPlaceTimeOk(p, t && t.jp, t && t.t));
    if (places.length < 2) return; // one possible place makes a non-question
    if (V.intrans) opts.push({ V, o: null, places });
    else V.objs.filter(o => sgW(o[0])).forEach(o => opts.push({ V, o, places }));
  });
  if (!opts.length) return null;
  const { V, o, places } = sgPick(opts);
  const p = sgPick(places);
  const qv = sgVerb(V.v, tense, false);
  const objSeg = o ? sgSeg(o[0], 'を', 'o') : null;
  const q = sgJoin([t && t.seg, { jp: 'どこ で', ro: 'doko de' }, objSeg, qv], null, true);
  const ph = sgActPhrase(V, o, tense);
  q.en = past ? `Where did you ${ph} ${t.en}?` : `Where do you ${ph}?`;
  const a = sgJoin([sgSeg(p, 'で', 'de'), objSeg, qv]);
  a.en = sgEnFinish([sgEnClause({ me: true, en: 'I' }, ph, tense, null, false), sgPlaceEn(p)]);
  return [q, a];
}

// PLACE で なに を しますか (Lesson 2): "What do you do at the seaside?" - "I swim."
function sgWhatAtQA() {
  const past = sgChance(0.35);
  const tense = past ? 'past' : 'hab';
  const t = past ? sgTime('past', (jp, tt) => !tt.long && !tt.morning) : null;
  if (past && !t) return null;
  // (not the bedroom - "what did you do in the bedroom?" reads the wrong way)
  const places = Object.keys(SG_PLACE_EN).filter(p => sgW(p) && !SG_PLACE_EN[p][1] && p !== 'しんしつ' && sgPlaceTimeOk(p, t && t.jp, t && t.t) && sgActivitiesAt(p, t && t.jp, t && t.t, tense).length);
  if (!places.length) return null;
  const p = sgPick(places);
  const { V, o } = sgPick(sgActivitiesAt(p, t && t.jp, t && t.t, tense));
  const q = sgJoin([t && t.seg, sgSeg(p, 'で', 'de'), { jp: 'なに を', ro: 'nani o' }, sgVerb('します', tense, false)], null, true);
  q.en = past ? `What did you do ${sgPlaceEn(p)} ${t.en}?` : `What do you do ${sgPlaceEn(p)}?`;
  const a = sgJoin([o ? sgSeg(o[0], 'を', 'o') : null, sgVerb(V.v, tense, false)]);
  a.en = sgEnFinish([sgEnClause({ me: true, en: 'I' }, sgActPhrase(V, o, tense), tense, null, false)]);
  return [q, a];
}

// Question and answer pairs.
// もう Q&A (L3 Lesson 6, 2026-11-03): "もう しゅくだいを しましたか。" with
// はい、もう 〜ました or いいえ、まだです + when (これから, あとで, こんばん…).
function sgMouQA() {
  if (!sgW('もう') || !sgW('まだ')) return null;
  const pool = [];
  SG_OBJECT_VERBS.filter(V => !V.intrans && !V.routine && !V.workObj && !V.once && sgW(V.v)).forEach(V => V.objs.forEach(o => { if (sgW(o[0])) pool.push({ V, o }); }));
  if (sgW('おふろ') && sgW('はいります')) for (let i = 0; i < 6; i++) pool.push({ bath: true });
  const pk = sgPick(pool);
  if (!pk) return null;
  const outing = !!(pk.V && pk.V.outing);
  const objSeg = pk.bath ? sgSeg('おふろ', 'に', 'ni') : sgSeg(pk.o[0], 'を', 'o');
  const verbJp = pk.bath ? 'はいります' : pk.V.v;
  const phrase = pk.bath ? 'have a bath' : sgActPhrase(pk.V, pk.o, 'past');
  const tj = sgPick((outing ? ['こんしゅう', 'こんげつ', 'ことし'] : ['きょう', 'きょう', 'こんしゅう', '']).filter(j => !j || sgW(j)));
  const q = sgJoin([tj ? sgSeg(tj) : null, { jp: 'もう', ro: 'mou' }, objSeg, sgVerb(verbJp, 'past', false)], null, true);
  q.en = `Have you ${sgPP(phrase)} yet${tj ? ' ' + L3C_MOU_TIMES[tj] : ''}?`;
  let a;
  if (sgChance(0.35)) {
    a = sgJoin([{ jp: 'はい、 もう', ro: 'hai, mou' }, sgVerb(verbJp, 'past', false)]);
    a.en = 'Yes, I already have.';
  } else {
    const soon = sgPick((outing ? [['らいしゅう', 'next week'], ['あした', 'tomorrow']] : [['これから', 'now'], ['あとで', 'later'], ['こんばん', 'tonight']]).filter(x => sgW(x[0])));
    if (!soon) return null;
    a = sgJoin([{ jp: 'いいえ、 まだ です。', ro: 'iie, mada desu.' }, sgSeg(soon[0]), sgVerb(verbJp, 'fut', false)]);
    const doIt = pk.bath || pk.V.phrase ? phrase : `${pk.V.en} it`;
    a.en = `Not yet. I'm going to ${doIt} ${soon[1]}.`;
  }
  return [q, a];
}

// ADJECTIVES in the daily sentence (L4, 2026-11-04): Being sentences with
// describing words (beingPick / beingBuild, so the card and the daily
// sentence agree), and 〜が "but" joining two of them about one thing.
function sgBeingToLine(ex) {
  const jp = ex.parts.map(pt => pt.slot === 0 && /.は$/.test(pt.jp) ? pt.jp.replace(/は$/, ' は') : pt.jp).join(' ') + (ex.q ? '' : '。');
  return { jp: ex.q ? jp.replace(/か$/, ' か。') : jp, ro: sgCap(ex.romaji), en: l3cEnPlain(ex.enM) };
}

function sgAdjSentence() {
  const w = beingPick({ random: true, adjNoun: sgChance(0.35) });
  if (!w || (w.kind !== 'adj' && w.kind !== 'adjnoun')) return null;
  return [sgBeingToLine(beingBuild(w, ['on', w.time ? 'on' : 'off', w.degree ? 'on' : 'off', 'off', w.adj ? 'on' : 'off', 'on', 'stmt']))];
}

// 〜ですが、〜です: one good thing and one bad thing about the same topic.
const SG_BUT_GOOD = ['おいしい', 'おもしろい', 'きれい', 'べんり', 'たのしい', 'やすい', 'しずか', 'にぎやか', 'あたらしい', 'ゆうめい', 'いい', 'すてき', 'かわいい'];

const SG_BUT_BAD = ['たかい', 'むずかしい', 'ふるい', 'ちいさい', 'さむい', 'あつい', 'いそがしい', 'たいへん'];

// Never "new, but old": opposites can't be joined with が.
const SG_BUT_OPPOSITES = [['あたらしい', 'ふるい'], ['おおきい', 'ちいさい'], ['たかい', 'やすい'], ['しずか', 'にぎやか'], ['むずかしい', 'やさしい'], ['さむい', 'あつい'], ['いい', 'わるい']];

function sgButSentence() {
  if (!sgW('〜が')) return null;
  const groups = BEING_THINGS.map(g => ({ objs: g.objs.filter(o => sgW(o)), good: g.adjs.filter(a => sgW(a) && SG_BUT_GOOD.includes(a)), bad: g.adjs.filter(a => sgW(a) && SG_BUT_BAD.includes(a)), place: g.place }))
    .filter(g => g.objs.length && g.good.length && g.bad.length);
  const g = sgPick(groups);
  if (!g) return null;
  const o = sgPick(g.objs);
  const pairs = [];
  // A "bad" word only with its bad meaning: たかい on a mountain is high, not
  // expensive (12 Nov 2026: "Mount Fuji is expensive, but it is famous").
  const badHere = y => !(BEING_THING_EN[y] || {})[o];
  g.good.forEach(x => g.bad.forEach(y => { if (badHere(y) && !SG_BUT_OPPOSITES.some(p => p.includes(x) && p.includes(y)) && beingAdjFits(o, x) && beingAdjFits(o, y)) pairs.push([x, y]); }));
  if (!pairs.length) return null;
  let [a1, a2] = sgPick(pairs);
  if (sgChance(0.5)) [a1, a2] = [a2, a1];
  const topicEn = beingTopicEn(o);
  const plural = /^the \S.*s$/i.test(topicEn) && !/(ss|us)$/i.test(topicEn);
  const be = plural ? 'are' : 'is', pron = plural ? 'they' : 'it';
  const seg = sgSeg(o, 'は', 'wa');
  const w1 = sgW(a1), w2 = sgW(a2);
  return [{ jp: `${seg.jp} ${w1.jp}ですが、 ${w2.jp}です。`, ro: sgCap(`${seg.ro} ${w1.ro} desu ga, ${w2.ro} desu.`),
    en: sgCap(`${topicEn} ${be} ${beingThingAdjEn(a1, o)}, but ${pron} ${be} ${beingThingAdjEn(a2, o)}.`) }];
}

// ==== LIKES AND DISLIKES (L4 Lesson 4, 1 Dec 2026) ====
// "わたしは ねこが すきです": who は, the thing が, とても / あまり, the liking word
// (すき, だいすき, きらい, だいきらい - な-words) and です or じゃありません. One
// engine for the builder's Liking mode, its Answer it, the desk sheet and
// the daily sentences: likePick chooses the words, likeBuild lays them out
// (slots 0 who, 1 thing, 2 how much, 5 liking word, 6 the ending - the
// order the sentence is said in).
// LIKE_THINGS: the class's どんな categories, each with its members as
// [kana, English as a liked thing ("I like ___")]; a category can itself be
// liked. LIKE_SINGLES: other things to like or not. Only taught words show.
const LIKE_THINGS = [
  { cat: ['えいが', 'films'], items: [['アニメ', 'anime'], ['ホラー', 'horror films'], ['アクション', 'action films'], ['ロマンス', 'romantic films'], ['ファンタジー', 'fantasy films'], ['スパイ', 'spy films'], ['ミュージカル', 'musicals'], ['ドラマ', 'dramas']] },
  { cat: ['どうぶつ', 'animals'], items: [['いぬ', 'dogs'], ['ねこ', 'cats'], ['パンダ', 'pandas'], ['ぞう', 'elephants'], ['ライオン', 'lions'], ['うさぎ', 'rabbits'], ['きりん', 'giraffes'], ['うま', 'horses'], ['とら', 'tigers'], ['ハムスター', 'hamsters']] },
  { cat: ['はな', 'flowers'], items: [['さくら', 'cherry blossom'], ['ばら', 'roses'], ['ゆり', 'lilies'], ['ひまわり', 'sunflowers'], ['すみれ', 'violets']] },
  { cat: ['おちゃ', 'tea'], items: [['にほんちゃ', 'Japanese tea'], ['こうちゃ', 'black tea'], ['まっちゃ', 'matcha'], ['ハーブティー', 'herbal tea']] },
  { cat: ['おかし', 'sweets'], items: [['チョコレート', 'chocolate'], ['マカロン', 'macarons'], ['ビスケット', 'biscuits'], ['ドーナッツ', 'doughnuts'], ['ケーキ', 'cake']] },
  { cat: ['スポーツ', 'sport'], items: [['テニス', 'tennis'], ['サッカー', 'football'], ['ゴルフ', 'golf'], ['じゅうどう', 'judo'], ['すもう', 'sumo'], ['スキー', 'skiing']] },
  { cat: ['おんがく', 'music'], items: [['Jポップ', 'J-pop'], ['ポップス', 'pop music'], ['オペラ', 'opera']] },
  { cat: ['のりもの', 'vehicles'], items: [['ひこうき', 'planes'], ['くるま', 'cars'], ['でんしゃ', 'trains'], ['ふね', 'boats'], ['せんすいかん', 'submarines'], ['じてんしゃ', 'bikes']] },
  { cat: ['りょうり', 'food (cooking)'], items: [['すし', 'sushi'], ['ラーメン', 'ramen'], ['カレー', 'curry'], ['てんぷら', 'tempura'], ['ピザ', 'pizza'], ['やきとり', 'yakitori']] },
];

const LIKE_SINGLES = [['やさい', 'vegetables'], ['にく', 'meat'], ['さかな', 'fish'], ['くだもの', 'fruit'], ['おさけ', 'alcohol', 'adult'], ['コーヒー', 'coffee'],
  ['さんぽ', 'going for walks'], ['つり', 'fishing'], ['カラオケ', 'karaoke'], ['ダンス', 'dancing'], ['ゲーム', 'games'], ['まつり', 'festivals'],
  ['ウインドーショッピング', 'window shopping'], ['かいもの', 'shopping'], ['にほんご', 'Japanese'], ['べんきょう', 'studying'], ['しごと', 'my work', 'me'],
  ['なつ', 'summer'], ['ふゆ', 'winter'], ['なつやすみ', 'the summer holidays']];

// The scale (the handout's A-G), as [liking word, how much, negative]:
// だいすき, とても すき, すき, すきじゃ ありません, あまり すきじゃ ありません,
// きらい, だいきらい.
const LIKE_SCALE = [['だいすき', null, false], ['すき', 'とても', false], ['すき', null, false], ['すき', null, true], ['すき', 'あまり', true], ['きらい', null, false], ['だいきらい', null, false]];

const LIKE_WORD_EN = { すき: 'like', だいすき: 'love', きらい: 'dislike', だいきらい: 'hate' };

// ==== GOOD AT, HAVE, UNDERSTAND (L4 Lesson 5, 7 Dec 2026) ====
// The same shape as liking - who は, the thing が, how much, then the word -
// so the same engine: likePick picks a kind (w.kind):
//   like  - すき / だいすき / きらい / だいきらい (Lesson 4)
//   skill - じょうず / へた: な-words, slot 5, です endings, as すき
//   know  - わかります: a verb, in slot 6 with ます endings (no slot 5)
//   have  - あります: a verb, the same
// The how-much words (slot 2) that go with each:
//   like, skill: とても (+), あまり (-)
//   know: よく / だいたい / すこし (+), あまり / ぜんぜん (-)
//   have: たくさん / すこし (+), あまり / ぜんぜん (-) - only with an amount
//         (おかね); a car or a passport is had or not.
// Things: the class's (the じょうず / へた sheet's skills, the わかります
// sheet's languages, the あります grid's things) and a few the app adds.
const GA_THINGS = {
  skill: [['りょうり', 'cooking'], ['え', 'drawing'], ['じ', 'handwriting'], ['うた', 'singing'], ['ピアノ', 'the piano'], ['ダンス', 'dancing'],
    ['テニス', 'tennis'], ['サッカー', 'football'], ['ゴルフ', 'golf'], ['スキー', 'skiing'], ['カラオケ', 'karaoke'], ['にほんご', 'Japanese'], ['えいご', 'English']],
  know: [['にほんご', 'Japanese'], ['えいご', 'English'], ['ちゅうごくご', 'Chinese'], ['かんこくご', 'Korean'], ['イタリアご', 'Italian'], ['フランスご', 'French'],
    ['アラビアご', 'Arabic'], ['スペインご', 'Spanish'], ['カタカナ', 'katakana'], ['かんじ', 'kanji']],
  have: [['くるま', 'a car'], ['パスポート', 'a passport'], ['クレジットカード', 'a credit card'], ['タブレット', 'a tablet'], ['スマホ', 'a smartphone'],
    ['とけい', 'a watch'], ['じてんしゃ', 'a bike'], ['パソコン', 'a computer'], ['おかね', 'money', 'amount'],
    ['やくそく', 'plans'], ['じかん', 'time', 'amount']],
};
const GA_SCALES = {
  skill: [['じょうず', 'とても', false], ['じょうず', null, false], ['じょうず', 'あまり', true], ['じょうず', null, true], ['へた', null, false], ['へた', 'とても', false]],
  know: [['わかります', 'よく', false], ['わかります', 'だいたい', false], ['わかります', 'すこし', false], ['わかります', null, false], ['わかります', 'あまり', true], ['わかります', 'ぜんぜん', true], ['わかります', null, true]],
  have: [['あります', null, false], ['あります', null, true]],
  haveAmount: [['あります', 'たくさん', false], ['あります', 'すこし', false], ['あります', null, false], ['あります', 'あまり', true], ['あります', 'ぜんぜん', true], ['あります', null, true]],
};
// Which how-much words go with which word, and whether with a yes or a no.
const GA_DEGREES = {
  like: { とても: false, あまり: true }, skill: { とても: null, あまり: true },
  know: { よく: false, だいたい: false, すこし: false, あまり: true, ぜんぜん: true },
  have: { たくさん: false, すこし: false, あまり: true, ぜんぜん: true },
};
Object.assign(LIKE_WORD_EN, { じょうず: 'good at', へた: 'bad at', わかります: 'understand', あります: 'have' });
const gaKind = word => ['じょうず', 'へた'].includes(word) ? 'skill' : word === 'わかります' ? 'know' : word === 'あります' ? 'have' : 'like';
const gaIsVerb = word => word === 'わかります' || word === 'あります';
// A yes to "…ですか / …ますか": liking it, good at it, having it, understanding it.
const gaYes = w => !w.neg && (gaKind(w.word) === 'like' ? ['すき', 'だいすき'].includes(w.word) : w.word !== 'へた');

// The things of a kind that are taught: {jp, ro, en, cat, amount}.
function gaThings(kind) {
  if (kind === 'like') return likeAllThings();
  return (GA_THINGS[kind] || []).filter(([jp]) => sgW(jp)).map(([jp, en, f]) => ({ jp, ro: sgW(jp).ro, en, cat: null, amount: f === 'amount', kind }));
}

// Which kinds are taught (liking always, when likePick runs at all).
function gaKinds() {
  return ['like'].concat(['skill', 'know', 'have'].filter(k => sgW(GA_SCALES[k][0][0]) && gaThings(k).length));
}

function likeAllThings() {
  const seen = new Set(), out = [];
  const add = (jp, en, cat, flag) => { if (!seen.has(jp) && sgW(jp)) { seen.add(jp); out.push({ jp, ro: sgW(jp).ro, en, cat, adult: flag === 'adult', meOnly: flag === 'me' }); } };
  LIKE_THINGS.forEach(c => { add(c.cat[0], c.cat[1], null); c.items.forEach(([jp, en]) => add(jp, en, c.cat[0])); });
  LIKE_SINGLES.forEach(([jp, en, f]) => add(jp, en, null, f));
  return out;
}

// The liked thing's English, wherever it came from.
function likeThingEn(jp, kind) {
  const t = (kind && kind !== 'like' ? gaThings(kind) : []).concat(likeAllThings()).find(x => x.jp === jp);
  if (t) return t.en;
  const it = l3TaughtItem(jp);
  return it ? beingEnWord(it) : jp;
}

// opts.me: the subject is you (Answer it); opts.thing / opts.cat: a given
// thing, or one from a category; opts.level: a point on the scale.
// opts.kind: like / skill / know / have (else one is picked, unless a
// category, a thing or a level says it's liking); opts.qLevel: the level a
// question asks (すき or だいすき, じょうず, わかります, あります).
function likePick(opts = {}) {
  if (!['すき', 'きらい'].every(w => sgW(w))) return null;
  let kind = opts.kind || (opts.level ? gaKind(opts.level[0]) : null);
  if (!kind) {
    const kinds = gaKinds();
    kind = opts.cat || opts.thing || kinds.length < 2 ? 'like' : sgChance(0.4) ? 'like' : sgPick(kinds.slice(1));
  }
  if (opts.qLevel) opts = Object.assign({}, opts, { level: kind === 'like' ? (sgChance(0.75) ? ['すき', null, false] : ['だいすき', null, false]) : [GA_SCALES[kind][0][0], null, false] });
  if (kind !== 'like') return gaPick(kind, opts);
  const subj = opts.me ? { segs: [], en: 'I', me: true, third: false } : sgSubject({ noTeacher: true });
  if (!subj) return null;
  let pool = likeAllThings().filter(t => !(t.adult && subj.child) && !(t.meOnly && !subj.me));
  if (opts.cat) pool = pool.filter(t => t.cat === opts.cat);
  const thing = opts.thing ? pool.find(t => t.jp === opts.thing) : sgPick(pool);
  if (!thing) return null;
  const scale = LIKE_SCALE.filter(s => sgW(s[0]) && (!s[1] || sgW(s[1])));
  const lv = opts.level || sgPick(scale);
  if (!lv) return null;
  return { kind: 'like', subj, thing, word: lv[0], degree: lv[1], neg: lv[2], tense: 'hab', q: !!opts.q };
}

function gaPick(kind, opts) {
  const subj = opts.me ? { segs: [], en: 'I', me: true, third: false } : sgSubject({ noTeacher: true });
  if (!subj) return null;
  // A child with a car or a credit card would be odd.
  const pool = gaThings(kind).filter(t => !(subj.child && ['くるま', 'クレジットカード'].includes(t.jp)));
  const thing = opts.thing ? pool.find(t => t.jp === opts.thing) : sgPick(pool);
  if (!thing) return null;
  const scale = (kind === 'have' && thing.amount ? GA_SCALES.haveAmount : GA_SCALES[kind]).filter(s => sgW(s[0]) && (!s[1] || sgW(s[1])));
  const lv = opts.level || sgPick(scale);
  if (!lv) return null;
  return { kind, subj, thing, word: lv[0], degree: lv[1], neg: lv[2], tense: 'hab', q: !!opts.q };
}

// The ending's index in BEING_ENDS: です 0, じゃありません 1, でした 2, じゃありませんでした 3.
const likeEndIdx = w => (w.tense === 'past' ? 2 : 0) + (w.neg ? 1 : 0);

// English, slot-coloured: "I mk6(don't) mk5(like) mk1(cats) mk2(much)".
function likeEnglish(S, me, you, third, word, degree, neg, past, thingEn, q) {
  if (gaKind(word) !== 'like') return gaEnglish(S, me, you, third, word, degree, neg, past, thingEn, q);
  const base = LIKE_WORD_EN[word] || 'like';
  const really = degree === 'とても' ? mk(2, 'really') + ' ' : '';
  const much = degree === 'あまり' ? ' ' + mk(2, 'much') : '';
  const T = mk(1, thingEn);
  const s3 = v => v + 's'; // like, love, hate, dislike: all just add s
  if (q) {
    const aux = past ? (neg ? "Didn't" : 'Did') : third ? (neg ? "Doesn't" : 'Does') : (neg ? "Don't" : 'Do');
    return `${mk(6, aux)} ${S} ${really}${mk(5, base)} ${T}${much}?`;
  }
  let v;
  if (neg) v = mk(6, past ? "didn't" : third ? "doesn't" : "don't") + ' ' + really + mk(5, base);
  else v = really + mk(5, past ? base.replace(/e$/, '') + 'ed' : third ? s3(base) : base);
  return l3cCap(`${S} ${v} ${T}${much}.`);
}

// Good at (be + good at), understand and have (verbs, the verb in slot 6),
// slot-coloured like likeEnglish.
function gaEnglish(S, me, you, third, word, degree, neg, past, thingEn, q) {
  const kind = gaKind(word), T = mk(1, thingEn);
  if (kind === 'skill') {
    const adj = mk(5, word === 'へた' ? 'bad at' : 'good at'), very = degree ? mk(2, 'very') + ' ' : '';
    const be = past ? (you || (!me && !third) ? 'were' : 'was') : me && !you ? 'am' : you || !third ? 'are' : 'is';
    if (q) return `${mk(6, sgCap(be))} ${S} ${very}${adj} ${T}?`;
    const bn = neg ? (be === 'am' ? 'am not' : be + "n't") : be;
    return l3cCap(`${S} ${mk(6, bn)} ${very}${adj} ${T}.`);
  }
  const forms = kind === 'know' ? ['understand', 'understands', 'understood'] : ['have', 'has', 'had'];
  let obj = T, pre = '', post = '';
  if (kind === 'know') {
    if (degree === 'よく') post = ' ' + mk(2, 'well');
    if (degree === 'だいたい') pre = mk(2, 'mostly') + ' ';
    if (degree === 'すこし') { if (thingEn === 'it') post = ' ' + mk(2, 'a little'); else obj = mk(2, 'a little') + ' ' + T; }
    if (degree === 'あまり') post = ' ' + mk(2, 'very well');
    if (degree === 'ぜんぜん') post = ' ' + mk(2, 'at all');
  } else {
    if (degree === 'たくさん') obj = mk(2, 'a lot of') + ' ' + T;
    if (degree === 'すこし') obj = mk(2, 'a little') + ' ' + T;
    if (degree === 'あまり') obj = mk(2, 'much') + ' ' + T;
    if (degree === 'ぜんぜん') { obj = mk(2, 'any') + ' ' + T; post = ' ' + mk(2, 'at all'); }
  }
  if (q) return `${mk(6, past ? 'Did' : third ? 'Does' : 'Do')} ${S} ${pre}${mk(6, forms[0])} ${obj}${post}?`;
  if (neg) return l3cCap(`${S} ${mk(6, past ? "didn't" : third ? "doesn't" : "don't")} ${pre}${mk(6, forms[0])} ${obj}${post}.`);
  return l3cCap(`${S} ${pre}${mk(6, past ? forms[2] : third ? forms[1] : forms[0])} ${obj}${post}.`);
}

function likeBuild(w, opts = {}) {
  const parts = [];
  if (w.subj.segs.length && !opts.noTopic) w.subj.segs.forEach(sg => parts.push({ slot: 0, jp: sg.jp, ro: sg.ro }));
  if (!opts.noThing) { const s = sgSeg(w.thing.jp, 'が', 'ga'); parts.push({ slot: 1, jp: s.jp, ro: s.ro }); }
  if (w.degree) parts.push({ slot: 2, jp: w.degree, ro: sgW(w.degree).ro });
  const endIdx = likeEndIdx(w);
  if (gaIsVerb(w.word)) {
    // わかります / あります: the verb itself is the ending's slot.
    const v = sgVerb(w.word, w.tense, w.neg);
    parts.push({ slot: 6, jp: v.jp + (w.q ? ' か' : ''), ro: v.ro + (w.q ? ' ka' : '') });
  } else {
    const lw = sgW(w.word), e = BEING_ENDS[endIdx];
    parts.push({ slot: 5, jp: lw.jp, ro: lw.ro });
    parts.push({ slot: 6, jp: e[0] + (w.q ? ' か' : ''), ro: e[1] + (w.q ? ' ka' : '') });
  }
  const me = !!w.subj.me, you = me && w.q;
  const S = you ? 'you' : me ? 'I' : w.subj.en;
  const enM = likeEnglish(w.subj.segs.length && !opts.noTopic && !me ? mk(0, S) : S, me && !you, you, !!w.subj.third, w.word, w.degree, w.neg, w.tense === 'past', w.thing.en, w.q);
  const jp = parts.map(x => x.jp).join(' ') + '。';
  return { parts, endIdx, q: w.q, jp: w.q ? jp.replace(/ か。$/, ' か。') : jp, romaji: sgCap(parts.map(x => x.ro).join(' ')) + (w.q ? '?' : '.'), enM };
}

const likeLine = ex => ({ jp: ex.jp, ro: ex.romaji, en: l3cEnPlain(ex.enM) });

// The daily sentence: someone likes (or doesn't) something.
function sgLikeSentence() {
  const w = likePick();
  return w ? [likeLine(likeBuild(w))] : null;
}

// The answer that leaves the thing out says "it" - or "one" for a car you
// have, and the thing itself for an amount ("a lot of money").
const gaItEn = w => w.kind === 'have' ? (w.thing.amount ? w.thing.en : 'one') : 'it';

// 〜が すきですか - answered on the scale; a category is followed up with
// どんな 〜が すきですか, answered with a name (the handout's れい).
function sgLikeQA() {
  const w = likePick({ me: true });
  if (!w) return null;
  const q = Object.assign({}, w, { word: w.kind === 'like' ? 'すき' : GA_SCALES[w.kind][0][0], degree: null, neg: false, q: true });
  const qx = likeBuild(q);
  // The answer leaves the thing out (はい、すきです), so its English says "it".
  const a = likeBuild(Object.assign({}, w, { thing: Object.assign({}, w.thing, { en: gaItEn(w) }) }), { noThing: true });
  const yes = gaYes(w);
  const lineA = { jp: (yes ? 'はい、' : 'いいえ、') + a.jp, ro: (yes ? 'Hai, ' : 'Iie, ') + a.romaji.charAt(0).toLowerCase() + a.romaji.slice(1), en: (yes ? 'Yes, ' : 'No, ') + l3cEnPlain(a.enM) };
  const out = [likeLine(qx), lineA];
  const cat = w.kind === 'like' && LIKE_THINGS.find(c => c.cat[0] === w.thing.jp);
  if (yes && cat && sgW('どんな')) {
    const m = sgPick(cat.items.filter(([jp]) => sgW(jp)));
    if (m) {
      out.push({ jp: `どんな ${sgSeg(w.thing.jp, 'が', 'ga').jp} すき です か。`, ro: `Donna ${sgW(w.thing.jp).ro} ga suki desu ka?`, en: `What kind of ${w.thing.en} do you like?` });
      out.push({ jp: `${sgSeg(m[0], 'が', 'ga').jp} すき です。`, ro: sgCap(`${sgW(m[0]).ro} ga suki desu.`), en: `I like ${m[1]}.` });
    }
  }
  return out;
}

// 〜から: a reason, then what follows from it. Three kinds: liking something
// and so doing it often (or not), the class's everyday reasons, and どうして
// ですか answered with から.
// LIKE_DOING: a liked thing -> doing it, from the activity lists (the thing
// as an object of みます, ききます, たべます, のみます or します).
function likeDoing(jp) {
  const V = SG_OBJECT_VERBS.find(V => sgW(V.v) && !V.workObj && !V.routine && V.objs.some(o => o[0] === jp));
  if (!V) return null;
  const o = V.objs.find(o => o[0] === jp);
  return { V, o };
}

// Everyday reasons and what follows (written for the app, not taken from the
// handout): [reason segs, reason English, result segs, result English].
// Words are checked as taught when used.
const KARA_PAIRS = [
  [['きょう は', 'あめ です'], "it's raining today", ['うち で', 'べんきょう します'], "I'll study at home"],
  [['きょう は', 'あめ です'], "it's raining today", ['こうえん へ', 'いきません'], "I'm not going to the park"],
  [['いそがしい です'], "I'm busy", ['ともだち に', 'あいません'], "I won't see my friends"],
  [['あした は', 'しけん です'], "I've got an exam tomorrow", ['こんばん', 'べんきょう します'], "I'm studying tonight"],
  [['あした は', 'ひま です'], "I'm free tomorrow", ['えいが を', 'みます'], "I'll watch a film"],
  [['きょう は', 'さむい です'], "it's cold today", ['うち に', 'います'], "I'm staying at home"],
  [['きょう は', 'わたし の', 'たんじょうび です'], "it's my birthday today", ['ケーキ を', 'たべます'], "I'm having cake"],
  [['ちかてつ は', 'べんり です'], 'the underground is convenient', ['くるま を', 'かいません'], "I'm not buying a car"],
  [['ベジタリアン です'], "I'm vegetarian", ['にく を', 'たべません'], "I don't eat meat"],
  [['さいふ を', 'わすれました'], 'I forgot my wallet', ['なに も', 'かいませんでした'], "I didn't buy anything"],
  [['にほんご が', 'すき です'], 'I like Japanese', ['まいにち', 'べんきょう します'], 'I study every day'],
  [['ともだち の', 'うち は', 'とおい です'], "my friend's house is far", ['でんしゃ で', 'いきます'], "I'll go by train"],
  // Lesson 5 (7 Dec 2026): the lesson's new words.
  [['あつい です'], "it's hot", ['エアコン を', 'つけます'], "I'll turn the air conditioning on"],
  [['さむい です'], "it's cold", ['まど を', 'しめます'], "I'll close the window"],
  [['きょう は', 'びょうき です'], "I'm ill today", ['うち で', 'やすみます'], "I'm resting at home"],
  [['おかね が', 'あまり', 'ありません'], "I haven't got much money", ['レストラン に', 'いきません'], "I'm not going to the restaurant"],
  [['かんじ が', 'ぜんぜん', 'わかりません'], "I don't understand kanji at all", ['まいにち', 'べんきょう します'], 'I study every day'],
  // Lesson 6 (14 Dec 2026): plans and the practice sheet's pictures.
  [['じかん が', 'ありません'], "I haven't got time", ['タクシー で', 'いきます'], "I'll go by taxi"],
  [['じかん が', 'あります'], "I've got time", ['こんばん', 'えいが を', 'みます'], "I'll watch a film tonight"],
  [['こんしゅうまつ', 'デート が', 'あります'], "I've got a date this weekend", ['あたらしい', 'ふく を', 'かいます'], "I'll buy some new clothes"],
  [['りょうり が', 'へた です'], "I'm bad at cooking", ['りょうり の', 'ほん を', 'かいました'], 'I bought a cookery book'],
  [['にほんご が', 'わかりません'], "I don't understand Japanese", ['にほん の', 'テレビ を', 'みません'], "I don't watch Japanese TV"],
  [['つま の', 'たんじょうび です'], "it's my wife's birthday", ['はなや で', 'はな を', 'かいます'], "I'm buying flowers at the florist's"],
  [['おかね が', 'ありません'], "I haven't got any money", ['カメラ を', 'かいません'], "I'm not buying a camera"],
  [['えいが が', 'すき です'], 'I like films', ['まいばん', 'えいが を', 'みます'], 'I watch a film every evening'],
  [['ようじ が', 'あります'], "I've got something to do", ['うち へ', 'かえります'], "I'm going home"],
  [['あした', 'しけん が', 'あります'], "I've got an exam tomorrow", ['こんばん', 'べんきょう します'], "I'm studying tonight"],
];

// A taught ます verb in another form (ありません, わかりませんでした) -> its romaji.
function karaVerbRo(x) {
  const m = x.match(/^(.+?)(ませんでした|ません|ました|ます)$/);
  const w = m && sgW(m[1] + 'ます');
  return w ? w.ro.slice(0, -4) + { ませんでした: 'masendeshita', ません: 'masen', ました: 'mashita', ます: 'masu' }[m[2]] : null;
}

function karaPairOk(segs) {
  return segs.every(s => s.split(' ').every(x => sgW(x) || karaVerbRo(x) || ['は', 'が', 'を', 'に', 'で', 'へ', 'の', 'も', 'です', 'します'].includes(x) || /^[^぀-ヿ]/.test(x) || sgW(x.replace(/です$/, ''))));
}

const karaRo = segs => segs.join(' ').split(' ').map(x => sgW(x) ? sgW(x).ro : karaVerbRo(x) ? karaVerbRo(x) : ({ は: 'wa', が: 'ga', を: 'o', に: 'ni', で: 'de', へ: 'e', の: 'no', も: 'mo', です: 'desu', します: 'shimasu' })[x] || x).join(' ');

function sgKaraSentence() {
  if (!sgW('〜から')) return null;
  const r = sgRand();
  if (r < 0.45) {
    // Liking -> doing (or not): "えいがが すきですから、よく えいがを みます。"
    const things = likeAllThings().filter(t => likeDoing(t.jp) && !t.adult);
    const t = sgPick(things);
    if (!t) return null;
    const { V, o } = likeDoing(t.jp);
    const like = sgChance(0.7);
    const word = like ? sgPick(['すき', 'だいすき'].filter(x => sgW(x))) : sgPick(['きらい', 'だいきらい'].filter(x => sgW(x)));
    const adv = like ? 'よく' : sgPick(['あまり', 'ぜんぜん'].filter(x => sgW(x)));
    if (!word || !adv || !sgW(adv)) return null;
    const vo = V.phrase ? sgSeg(o[0], 'を', 'o') : sgSeg(o[0], 'を', 'o');
    const vb = sgVerb(V.v, 'hab', !like);
    const jp = `${sgSeg(t.jp, 'が', 'ga').jp} ${word} です から、 ${adv} ${vo.jp} ${vb.jp}。`;
    const ro = sgCap(`${t.ro} ga ${sgW(word).ro} desu kara, ${sgW(adv).ro} ${vo.ro} ${vb.ro}.`);
    const act = V.phrase ? o[1] : `${V.en} ${o[1]}`;
    const en = like ? `I ${LIKE_WORD_EN[word]} ${t.en}, so I often ${act}.` : `I ${LIKE_WORD_EN[word]} ${t.en}, so I ${adv === 'ぜんぜん' ? 'never' : "don't often"} ${act}.`;
    return [{ jp, ro, en }];
  }
  const pairs = KARA_PAIRS.filter(p => karaPairOk(p[0]) && karaPairOk(p[2]));
  const p = sgPick(pairs);
  if (!p) return null;
  const reason = p[0].join(' '), result = p[2].join(' ');
  if (r < 0.75 || !sgW('どうして')) {
    return [{ jp: `${reason} から、 ${result}。`, ro: sgCap(`${karaRo(p[0])} kara, ${karaRo(p[2])}.`), en: sgCap(`${p[1]}, so ${p[3]}.`) }];
  }
  // A: (the result) - B: どうして ですか - A: (the reason) から。
  return [{ jp: `${result}。`, ro: sgCap(`${karaRo(p[2])}.`), en: sgCap(`${p[3]}.`) },
    { jp: 'どうして です か。', ro: 'Doushite desu ka?', en: 'Why is that?' },
    { jp: `${reason} から。`, ro: sgCap(`${karaRo(p[0])} kara.`), en: sgCap(`because ${p[1]}.`) }];
}

// The reason second (Lesson 5's から sheet): say what happens, then the
// reason as its own sentence ending in から - the way an answer gives one.
// "エアコンを つけます。 あついですから。"
function sgKaraAfter() {
  if (!sgW('〜から')) return null;
  const p = sgPick(KARA_PAIRS.filter(p => karaPairOk(p[0]) && karaPairOk(p[2])));
  if (!p) return null;
  return [{ jp: `${p[2].join(' ')}。 ${p[0].join(' ')} から。`, ro: sgCap(`${karaRo(p[2])}. ${sgCap(karaRo(p[0]))} kara.`), en: sgCap(`${p[3]}. That's because ${p[1]}.`) }];
}

// The pair work's question (Lesson 5): Xは なにが すきですか / じょうずですか /
// へたですか / きらいですか - answered with a thing. "What is Tanaka-san good at?"
function sgNaniGaQA() {
  if (!sgW('なに')) return null;
  const kinds = ['like'].concat(sgW('じょうず') ? ['skill'] : []);
  const kind = sgPick(kinds);
  const words = kind === 'like' ? ['すき', 'きらい'] : ['じょうず', 'へた'].filter(w => sgW(w));
  const word = sgPick(words);
  const w = likePick({ kind, level: [word, null, false] });
  if (!w || w.subj.me) return null;
  const subj = w.subj, segs = subj.segs.map(s => s.jp).join(' '), segsRo = subj.segs.map(s => s.ro).join(' ');
  const S = subj.en, en = LIKE_WORD_EN[word];
  const qEn = kind === 'like' ? `What does ${S} ${word === 'すき' ? 'like' : 'dislike'}?` : `What is ${S} ${en}?`;
  const q = { jp: `${segs} なに が ${word} です か。`, ro: sgCap(`${segsRo} nani ga ${sgW(word).ro} desu ka?`), en: sgCap(qEn) };
  const a = likeBuild(w, { noTopic: true });
  return [q, { jp: a.jp, ro: a.romaji, en: l3cEnPlain(likeEnglish(S, false, false, !!subj.third, word, null, false, false, w.thing.en, false)) }];
}

// から or が: the same start, once each way (written for the app).
const KARA_GA = [
  [['あした は', 'ひま です'], "I'm free tomorrow", ['ともだち に', 'あいます'], "I'll see a friend", ['どこ も', 'いきません'], "I'm not going anywhere"],
  [['この レストラン は', 'たかい です'], 'this restaurant is expensive', ['あまり', 'いきません'], "I don't often go", ['おいしい です'], "it's good"],
  [['きょう は', 'さむい です'], "it's cold today", ['うち に', 'います'], "I'm staying at home", ['さんぽ を', 'します'], "I'm going for a walk"],
  [['にほんご は', 'むずかしい です'], 'Japanese is difficult', ['まいにち', 'べんきょう します'], 'I study every day', ['おもしろい です'], "it's interesting"],
  [['わたし は', 'ねこ が', 'すき です'], 'I like cats', ['ねこ を', 'かいます'], "I'm getting a cat", ['いぬ は', 'あまり', 'すき じゃ ありません'], "I'm not so keen on dogs"],
];

function sgKaraGaPair() {
  if (!sgW('〜から') || !sgW('〜が')) return null;
  const p = sgPick(KARA_GA.filter(x => [x[0], x[2], x[4]].every(karaPairOk)));
  if (!p) return null;
  const st = p[0].join(' '), stRo = karaRo(p[0]);
  return [{ jp: `${st} から、 ${p[2].join(' ')}。`, ro: sgCap(`${stRo} kara, ${karaRo(p[2])}.`), en: sgCap(`${p[1]}, so ${p[3]}.`) },
    { jp: `${st} が、 ${p[4].join(' ')}。`, ro: sgCap(`${stRo} ga, ${karaRo(p[4])}.`), en: sgCap(`${p[1]}, but ${p[5]}.`) }];
}

// ==== LESSON 6 (14 Dec 2026): plans, どうして, 〜かた, は to compare ====
// The class sheets: …が あります for plans (やくそく, ようじ, しけん, じかん),
// どうして …か — …から, 〜かた (how to) and は to compare two things.
// Plans: [jp, have (English), haven't (English)].
const PLAN_NOUNS = [['やくそく', 'an appointment', 'any plans'], ['ようじ', 'something to do', 'anything to do'], ['しけん', 'an exam', 'an exam'],
  ['アルバイト', 'my part-time job', 'my part-time job'], ['じかん', 'time', 'time'], ['かいぎ', 'a meeting', 'a meeting'], ['セミナー', 'a seminar', 'a seminar'],
  ['しごと', 'work', 'work'], ['デート', 'a date', 'a date'], ['よやく', 'a booking', 'a booking']];
// When: [jp, English, past?]
const PLAN_TIMES = [['げつようび', 'on Monday'], ['かようび', 'on Tuesday'], ['すいようび', 'on Wednesday'], ['もくようび', 'on Thursday'], ['きんようび', 'on Friday'],
  ['どようび', 'on Saturday'], ['にちようび', 'on Sunday'], ['あした', 'tomorrow'], ['きょう', 'today'], ['こんばん', 'tonight'], ['こんしゅうまつ', 'this weekend'],
  ['らいしゅう', 'next week'], ['きのう', 'yesterday', true], ['せんしゅう', 'last week', true]];
const planEn = (p, neg, past) => past ? (neg ? `I didn't have ${p[2]}` : `I had ${p[1]}`) : (neg ? `I haven't got ${p[2]}` : `I've got ${p[1]}`);

function sgPlanSentence() {
  if (!sgW('あります')) return null;
  const times = PLAN_TIMES.filter(t => sgW(t[0])), plans = PLAN_NOUNS.filter(p => sgW(p[0]));
  if (!times.length || plans.length < 2) return null;
  const t = sgPick(times), past = !!t[2], tense = past ? 'past' : 'pres';
  const tSeg = { jp: t[0], ro: sgW(t[0]).ro };
  if (sgChance(0.55) || !sgW('じかん') || !sgW('〜から')) {
    // "わたしは げつようび やくそくが あります。"
    const p = sgPick(plans), neg = sgChance(0.3);
    const s = sgJoin([sgChance(0.4) ? sgSeg('わたし', 'は', 'wa') : null, tSeg, sgSeg(p[0], 'が', 'ga'), sgVerb('あります', tense, neg)]);
    return [{ jp: s.jp, ro: s.ro, en: `${planEn(p, neg, past)} ${t[1]}.` }];
  }
  // "あした じかんが ありますか。 — いいえ、ありません。 しごとが ありますから。"
  const q = sgJoin([tSeg, sgSeg('じかん', 'が', 'ga'), sgVerb('あります', tense, false)], null, true);
  q.en = past ? `Did you have time ${t[1]}?` : `Have you got time ${t[1]}?`;
  if (sgChance(0.35)) {
    const v = sgVerb('あります', tense, false);
    return [q, { jp: `はい、 ${v.jp}。`, ro: `Hai, ${v.ro}.`, en: past ? 'Yes, I did.' : 'Yes, I have.' }];
  }
  const p = sgPick(plans.filter(p => p[0] !== 'じかん'));
  const no = sgVerb('あります', tense, true), why = sgVerb('あります', tense, false);
  return [q, { jp: `いいえ、 ${no.jp}。 ${p[0]} が ${why.jp} から。`, ro: `Iie, ${no.ro}. ${sgCap(sgW(p[0]).ro)} ga ${why.ro} kara.`,
    en: `No, ${past ? "I didn't" : "I haven't"}. ${planEn(p, false, past)}.` }];
}

// どうして …か — …から (the practice sheet's four, and a few more for the app):
// [question segs, question English, reason segs, reason English].
const DOUSHITE_QA = [
  [['きょうと へ', 'いきません'], "Why aren't you going to Kyoto?", ['やくそく が', 'あります'], "I've got an appointment"],
  [['りょうり を', 'ならいます'], 'Why are you learning to cook?', ['りょうり が', 'へた です'], "I'm bad at cooking"],
  [['ごしゅじん は', 'テニス を', 'しません'], "Why doesn't your husband play tennis?", ['おっと は', 'スポーツ が', 'きらい です'], 'my husband doesn\'t like sport'],
  [['タイご の', 'ほん を', 'かいました'], 'Why did you buy a Thai book?', ['らいげつ', 'タイ へ', 'いきます'], "I'm going to Thailand next month"],
  [['きのう', 'こうべ へ', 'いきませんでした'], "Why didn't you go to Kobe yesterday?", ['しごと が', 'たくさん', 'ありました'], 'I had a lot of work'],
  [['タクシー で', 'いきます'], 'Why are you going by taxi?', ['じかん が', 'ありません'], "I haven't got time"],
  [['にほん の', 'テレビ を', 'みません'], "Why don't you watch Japanese TV?", ['にほんご が', 'わかりません'], "I don't understand Japanese"],
  [['こんばん', 'えいが を', 'みます'], 'Why are you watching a film tonight?', ['じかん が', 'あります'], "I've got time"],
  [['あたらしい', 'ふく を', 'かいます'], 'Why are you buying new clothes?', ['こんしゅうまつ', 'デート が', 'あります'], "I've got a date this weekend"],
  [['パーティー に', 'いきません'], "Why aren't you going to the party?", ['ようじ が', 'あります'], "I've got something to do"],
  [['カメラ を', 'かいません'], "Why aren't you buying a camera?", ['おかね が', 'ありません'], "I haven't got any money"],
  [['まいにち', 'にほんご を', 'べんきょう します'], 'Why do you study Japanese every day?', ['らいねん', 'にほん へ', 'いきます'], "I'm going to Japan next year"],
];

function sgDoushiteQA() {
  if (!sgOk('どうして', '〜から')) return null;
  const p = sgPick(DOUSHITE_QA.filter(p => karaPairOk(p[0]) && karaPairOk(p[2])));
  if (!p) return null;
  return [{ jp: `どうして ${p[0].join(' ')} か。`, ro: `Doushite ${karaRo(p[0])} ka?`, en: p[1] },
    { jp: `${p[2].join(' ')} から。`, ro: sgCap(`${karaRo(p[2])} kara.`), en: sgCap(`because ${p[3]}.`) }];
}

// 〜かた: [thing, the かた word, English "how to …"].
const KATA_THINGS = [['かんじ', 'かきかた', 'write kanji'], ['はし', 'つかいかた', 'use chopsticks'], ['のりまき', 'つくりかた', 'make rolled sushi'],
  ['おりがみ', 'おりかた', 'fold origami'], ['ローマじ', 'よみかた', 'read romaji'], ['てがみ', 'かきかた', 'write a letter'], ['レポート', 'かきかた', 'write a report'],
  ['パソコン', 'つかいかた', 'use a computer'], ['スマホ', 'つかいかた', 'use a smartphone'], ['すし', 'つくりかた', 'make sushi'], ['ケーキ', 'つくりかた', 'make a cake'],
  ['カタカナ', 'かきかた', 'write katakana'], ['ひらがな', 'かきかた', 'write hiragana'], ['この かんじ', 'よみかた', 'read this kanji']];
const kataOk = k => k[0].split(' ').every(x => sgW(x)) && sgW(k[1]);
const kataSeg = k => ({ jp: `${k[0]} の ${k[1]}`, ro: `${k[0].split(' ').map(x => sgW(x).ro).join(' ')} no ${sgW(k[1]).ro}` });

function sgKataSentence() {
  if (!sgW('わかります')) return null;
  const ks = KATA_THINGS.filter(kataOk);
  if (ks.length < 2) return null;
  const r = sgRand();
  if (r < 0.4) {
    // "かんじの かきかたが わかります。"
    const k = sgPick(ks), neg = sgChance(0.45), v = sgVerb('わかります', 'pres', neg), s = kataSeg(k);
    return [{ jp: `${s.jp} が ${v.jp}。`, ro: sgCap(`${s.ro} ga ${v.ro}.`), en: `I ${neg ? "don't know" : 'know'} how to ${k[2]}.` }];
  }
  if (r < 0.7 || !sgW('〜が')) {
    // "はしの つかいかたが わかりますか。 — はい、わかります。"
    const k = sgPick(ks), yes = sgChance(0.5), s = kataSeg(k), v = sgVerb('わかります', 'pres', !yes);
    return [{ jp: `${s.jp} が わかります か。`, ro: sgCap(`${s.ro} ga wakarimasu ka?`), en: `Do you know how to ${k[2]}?` },
      { jp: `${yes ? 'はい' : 'いいえ'}、 ${v.jp}。`, ro: `${yes ? 'Hai' : 'Iie'}, ${v.ro}.`, en: yes ? 'Yes, I do.' : "No, I don't." }];
  }
  // は to compare: "てがみの かきかたは わかりますが、レポートの かきかたは わかりません。"
  const [a, b] = shuffle([...ks]).slice(0, 2), sa = kataSeg(a), sb = kataSeg(b);
  return [{ jp: `${sa.jp} は わかります が、 ${sb.jp} は わかりません。`, ro: sgCap(`${sa.ro} wa wakarimasu ga, ${sb.ro} wa wakarimasen.`),
    en: `I know how to ${a[2]}, but I don't know how to ${b[2]}.` }];
}

// は to compare (Lesson 6): two things side by side, one yes and one no -
// "えいごは わかりますが、フランスごは わかりません。" は, not が, because the
// two are being contrasted.
function sgWaContrast() {
  if (!sgW('〜が')) return null;
  const kinds = ['know', 'skill', 'have'].filter(k => k !== 'skill' || sgW('じょうず'));
  const kind = sgPick(kinds);
  const things = gaThings(kind).filter(t => !t.amount && !['やくそく', 'ようじ'].includes(t.jp));
  if (things.length < 2 || (kind !== 'skill' && !sgW(kind === 'know' ? 'わかります' : 'あります'))) return null;
  const [a, b] = shuffle([...things]).slice(0, 2);
  if (kind === 'skill') {
    const bad = sgW('へた') && sgChance(0.5);
    return [{ jp: `${a.jp} は じょうず です が、 ${b.jp} は ${bad ? 'へた です' : 'じょうず じゃ ありません'}。`,
      ro: sgCap(`${a.ro} wa jouzu desu ga, ${b.ro} wa ${bad ? 'heta desu' : 'jouzu ja arimasen'}.`), en: `I'm good at ${a.en}, but ${bad ? "I'm bad at" : "I'm not good at"} ${b.en}.` }];
  }
  const v = kind === 'know' ? 'わかります' : 'あります', ro = sgW(v).ro.slice(0, -4);
  const en = kind === 'know' ? `I understand ${a.en}, but I don't understand ${b.en}.` : `I've got ${a.en}, but I haven't got ${b.en.replace(/^an? /, 'a ')}.`;
  return [{ jp: `${a.jp} は ${v} が、 ${b.jp} は ${v.slice(0, -2)}ません。`, ro: sgCap(`${a.ro} wa ${ro}masu ga, ${b.ro} wa ${ro}masen.`), en }];
}

// Saying no to an invitation (the handout's role play, the app's own
// words): the invitation, then "Saturday? It's a shame, but Saturday is
// work." - and "Ah, another time, then."
const DECLINE_HAVE = [['やくそく', "I've got plans"], ['ようじ', "I've got something on"], ['しごと', "I've got work"], ['しけん', "I've got an exam"],
  ['セミナー', "I've got a seminar"], ['かいぎ', "I've got a meeting"], ['アルバイト', "I've got my part-time job"]];
const DECLINE_REASONS = [['しごと', "I've got work"], ['しけん', "I've got an exam"], ['しゅっちょう', "I'm away on business"], ['ひっこし', "I'm moving house"], ['セミナー', "I've got a seminar"], ['めんせつ', "I've got a job interview"]];

function sgDeclineQA() {
  if (!['ざんねんですが', 'じゃあ また こんど'].every(w => sgW(w))) return null;
  const ex = sgInviteQA();
  if (!ex || !ex[0].time) return null;
  const t = ex[0].time, tj = t.seg.jp.replace(/ に$/, ''), tro = t.seg.ro.replace(/ ni$/, '');
  if (/まい|いつも/.test(tj)) return null;
  const why = sgPick(DECLINE_REASONS.filter(([jp]) => sgW(jp)));
  if (!why) return null;
  const when = t.en.replace(/^on /, '');
  // Lesson 6: the reason as …が ありますから, with やくそく / ようじ too.
  const have = DECLINE_HAVE.filter(([jp]) => sgW(jp));
  if (sgW('〜から') && have.length && sgChance(0.6)) {
    const h = sgPick(have);
    const no2 = { jp: `${tj} です か。 ざんねんですが、 ${h[0]} が あります から。`, ro: sgCap(`${tro} desu ka? Zannen desu ga, ${sgW(h[0]).ro} ga arimasu kara.`), en: `${sgCap(when)}? It's a shame, but ${h[1]}.` };
    return [ex[0], no2, { jp: 'そう です か。 じゃあ また こんど。', ro: 'Sou desu ka. Jaa mata kondo.', en: 'Oh, I see. Another time, then.' }];
  }
  const no = { jp: `${tj} です か。 ざんねんですが、 ${tj} は ${why[0]} です。`, ro: sgCap(`${tro} desu ka? Zannen desu ga, ${tro} wa ${sgW(why[0]).ro} desu.`), en: `${sgCap(when)}? It's a shame, but ${t.en} ${why[1]}.` };
  const bye = { jp: 'そう です か。 じゃあ また こんど。', ro: 'Sou desu ka. Jaa mata kondo.', en: 'Oh, I see. Another time, then.' };
  return [ex[0], no, bye];
}

// Visiting someone (L4 Lessons 1 and 3): the host offers another, and the
// guest says it's time to go.
function sgVisitQA() {
  const opts = [];
  if (sgOk('もう いっぱい', 'いかがですか', 'けっこうです')) opts.push([
    { jp: 'もう いっぱい いかが です か。', ro: 'Mou ippai ikaga desu ka?', en: 'Would you like another cup?' },
    { jp: 'いいえ、 けっこう です。', ro: 'Iie, kekkou desu.', en: "No, I'm fine, thank you." }]);
  if (sgOk('もう ひとつ', 'いかがですか', 'けっこうです')) opts.push([
    { jp: 'もう ひとつ いかが です か。', ro: 'Mou hitotsu ikaga desu ka?', en: 'Would you like another one?' },
    { jp: 'いいえ、 けっこう です。', ro: 'Iie, kekkou desu.', en: "No, I'm fine, thank you." }]);
  if (sgOk('そろそろ しつれいします', 'また いらっしゃって ください')) opts.push([
    { jp: 'そろそろ しつれい します。', ro: 'Sorosoro shitsurei shimasu.', en: 'I should be going.' },
    { jp: 'そう です か。 また いらっしゃって ください。', ro: 'Sou desu ka. Mata irasshatte kudasai.', en: 'Oh, I see. Please come again.' }]);
  return opts.length ? sgPick(opts) : null;
}

// Where is it? (1 Dec 2026, Lesson 4 evening): となり / ちかく.
// "ぎんこう は どこ です か。" - "えき の となり です。"
const NEAR_PLACES = { ぎんこう: 'bank', えき: 'station', コンビニ: 'convenience store', デパート: 'department store', びょういん: 'hospital',
  としょかん: 'library', こうえん: 'park', ゆうびんきょく: 'post office', レストラン: 'restaurant', がっこう: 'school', スーパー: 'supermarket', カフェ: 'café' };
const NEAR_WORDS = { となり: ['next to', 'tonari'], ちかく: ['near', 'chikaku'] };
function sgNearQA() {
  const places = Object.keys(NEAR_PLACES).filter(p => sgW(p));
  const words = Object.keys(NEAR_WORDS).filter(w => sgW(w));
  if (places.length < 2 || !words.length) return null;
  const [x, y] = shuffle([...places]).slice(0, 2), w = sgPick(words), [wEn, wRo] = NEAR_WORDS[w];
  const near = { jp: w, ro: wRo };
  if (sgChance(0.35)) {
    const st = sgJoin([sgSeg(x, 'は', 'wa'), sgSeg(y, 'の', 'no'), near, { jp: 'です', ro: 'desu' }]);
    st.en = `The ${NEAR_PLACES[x]} is ${wEn} the ${NEAR_PLACES[y]}.`;
    return [st];
  }
  const q = sgJoin([sgSeg(x, 'は', 'wa'), { jp: 'どこ です', ro: 'doko desu' }], null, true);
  q.en = `Where is the ${NEAR_PLACES[x]}?`;
  const a = sgJoin([sgSeg(y, 'の', 'no'), near, { jp: 'です', ro: 'desu' }]);
  a.en = `It's ${wEn} the ${NEAR_PLACES[y]}.`;
  return [q, a];
}

function sgQA() {
  const kind = sgPick(['what', 'what', 'where', 'where', 'who', 'who', 'when', 'freq', 'freq', 'whattime']);
  const tense = sgPick(['fut', 'past', 'hab']);
  if (kind === 'what') {
    const t = sgTime(tense, (jp, tt) => !tt.long && jp !== 'まいあさ' && jp !== 'まいにち');
    if (!t) return null;
    const V = sgPick(SG_OBJECT_VERBS.filter(v => v.v === 'します' && !v.workObj && sgActTimeOk(v, t.jp, t.t, tense)));
    const o = sgPick(V.objs.filter(o => sgW(o[0])));
    const qv = sgVerb('します', tense, false);
    const q = sgJoin([t.seg, { jp: 'なに を', ro: 'nani o' }, qv], null, true);
    q.en = tense === 'past' ? `What did you do ${t.en}?` : tense === 'fut' ? `What are you doing ${t.en}?` : `What do you do ${t.en}?`;
    const a = sgJoin([sgSeg(o[0], 'を', 'o'), qv]);
    a.en = sgEnFinish([sgEnClause({ me: true, en: 'I' }, o[1], tense, null, false)]);
    return [q, a];
  }
  if (kind === 'where') {
    const t = sgTime(tense === 'hab' ? 'fut' : tense, (jp, tt) => !tt.long && !tt.morning);
    if (!t) return null;
    const tn = tense === 'hab' ? 'fut' : tense;
    const d = sgPick(Object.entries(SG_DEST).filter(([jp, v]) => sgW(jp) && v[1] !== 'work' && sgDestTimeOk(v[1], t.jp, t.t, tn, null)));
    const qv = sgVerb('いきます', tn, false);
    const q = sgJoin([t.seg, { jp: 'どこ に', ro: 'doko ni' }, qv], null, true);
    q.en = tn === 'past' ? `Where did you go ${t.en}?` : `Where are you going ${t.en}?`;
    const a = sgJoin([sgSeg(d[0], 'に', 'ni'), qv]);
    a.en = tn === 'past' ? `I went ${d[1][0]}.` : `I'm going ${d[1][0]}.`;
    return [q, a];
  }
  if (kind === 'who') {
    const d = sgPick(Object.entries(SG_DEST).filter(([jp, v]) => sgW(jp) && v[1] !== 'work' && v[1] !== 'weekday'));
    const tn = tense === 'hab' ? 'fut' : tense;
    const qv = sgVerb('いきます', tn, false);
    const q = sgJoin([{ jp: 'だれ と', ro: 'dare to' }, sgSeg(d[0], 'に', 'ni'), qv], null, true);
    q.en = tn === 'past' ? `Who did you go ${d[1][0]} with?` : `Who are you going ${d[1][0]} with?`;
    const c = sgCompanion({ me: true }, d[0], d[1][1] === 'bar');
    if (c.en === 'on my own') { const a = sgJoin([c.seg, qv]); a.en = tn === 'past' ? 'I went on my own.' : "I'm going on my own."; return [q, a]; }
    const a = sgJoin([...(c.segs || [c.seg]), qv]);
    a.en = (tn === 'past' ? 'I went ' : "I'm going ") + c.en + '.';
    return [q, a];
  }
  if (kind === 'when') {
    const tn = tense === 'hab' ? 'fut' : tense;
    const d = sgPick(Object.entries(SG_DEST).filter(([jp, v]) => sgW(jp) && v[1] !== 'work'));
    const t = sgTime(tn, (jp, tt) => !tt.long && sgDestTimeOk(d[1][1], jp, tt, tn, null));
    if (!t) return null;
    const qv = sgVerb('いきます', tn, false);
    const q = sgJoin([{ jp: 'いつ', ro: 'itsu' }, sgSeg(d[0], 'に', 'ni'), qv], null, true);
    q.en = tn === 'past' ? `When did you go ${d[1][0]}?` : `When are you going ${d[1][0]}?`;
    const a = sgJoin([t.seg, qv]);
    a.en = tn === 'past' ? `I went ${t.en}.` : `I'm going ${t.en}.`;
    return [q, a];
  }
  if (kind === 'whattime') {
    const which = sgPick([['おきます', 'get up', [6, 7, 8]], ['ねます', 'go to bed', [10, 11, 12]]]);
    const h = sgPick(which[2]), m = sgPick([0, 0, 30]);
    const q = sgJoin([{ jp: 'なんじ に', ro: 'nanji ni' }, sgVerb(which[0], 'hab', false)], null, true);
    q.en = `What time do you ${which[1]}?`;
    const a = sgJoin([{ jp: timeToKana(h, m, null, 'none') + ' に', ro: timeToRomaji(h, m, null, 'none') + ' ni' }, sgVerb(which[0], 'hab', false)]);
    a.en = `I ${which[1]} at ${h}:${String(m).padStart(2, '0')}.`;
    return [q, a];
  }
  // freq yes/no
  const V = sgPick(SG_OBJECT_VERBS.filter(v => !v.once && !v.intrans && v.v !== 'します' && sgW(v.v)));
  const o = sgPick(V.objs.filter(o => sgW(o[0])));
  const f = sgPick(SG_FREQ.filter(f => !(V.outing && f.jp === 'いつも')));
  const q = sgJoin([sgSeg(o[0], 'を', 'o'), sgVerb(V.v, 'hab', false)], null, true);
  q.en = `Do you ${sgActPhrase(V, o, 'hab')}?`;
  const a = sgJoin([{ jp: (f.neg ? 'いいえ、' : 'はい、') + f.jp, ro: (f.neg ? 'iie, ' : 'hai, ') + sgW(f.jp).ro }, sgVerb(V.v, 'hab', f.neg)]);
  a.en = f.jp === 'ぜんぜん' ? 'No, never.' : f.jp === 'あまり' ? 'No, not often.' : `Yes, ${f.en}.`;
  return [q, a];
}

// INVITING (L3 Lesson 3, 2026-10-13): A invites with ませんか (future time
// word, optional いっしょに and place), B says yes (いいですね / ましょう) or a
// polite no (〜は ちょっと…). Same activity and destination lists and time
// rules as the other patterns, so it grows with them.
function sgInviteQA() {
  if (!['ええ', 'いいですね', 'ちょっと'].every(w => sgW(w))) return null;
  const together = sgChance(0.5) && sgW('いっしょに');
  const segs = [];
  let phrase, placeEn = '', verbJp, thing, timeEn, usedTime = null; // usedTime: for sgDeclineQA's "Saturday? ..."
  if (sgChance(0.6)) {
    // Only things you'd actually invite someone to: not reading/writing/
    // everyday shopping, and not things that only happen at home (breakfast,
    // TV, games) - outings are always fine.
    const homeOnly = V => V.places.length && V.places.every(p => ['うち', 'へや', 'いま', 'しんしつ', 'だいどころ', 'にわ'].includes(p));
    const V = sgPick(SG_OBJECT_VERBS.filter(V => !V.intrans && !V.routine && !V.workObj && sgW(V.v) && V.objs.some(o => sgW(o[0]))
      && (V.outing || (!['よみます', 'かきます', 'かいます'].includes(V.v) && !homeOnly(V)))));
    if (!V) return null;
    const time = sgTime('fut', (jp, t) => sgActTimeOk(V, jp, t, 'fut'));
    if (!time) return null;
    const o = sgPick(V.objs.filter(x => sgW(x[0]) && !['スポーツドリンク', 'みず', 'ぎゅうにゅう'].includes(x[0])));
    if (!o) return null;
    const places = V.places.filter(p => sgW(p) && sgPlaceTimeOk(p, time.jp, time.t) && !SG_PLACE_EN[p][1] && !SG_PLACE_WORK.includes(p));
    segs.push(time.seg);
    if (together) segs.push(sgSeg('いっしょに'));
    if (places.length && sgChance(0.5)) { const p = sgPick(places); segs.push(sgSeg(p, 'で', 'de')); placeEn = sgPlaceEn(p); }
    segs.push(sgSeg(o[0], 'を', 'o'));
    phrase = sgActPhrase(V, o, 'fut'); verbJp = V.v; thing = o[0];
    timeEn = time.en; usedTime = time;
  } else {
    // Everyday destinations only where you'd go together (not the supermarket or station).
    const ok = Object.entries(SG_DEST).filter(([jp, v]) => sgW(jp) && (['outing', 'daytrip', 'event', 'bar'].includes(v[1])
      || ['カフェ', 'きっさてん', 'こうえん', 'ジム', 'プール', 'としょかん'].includes(jp)));
    const pick = sgPick(ok);
    if (!pick) return null;
    const [dest, [destEn, kind]] = pick;
    const time = sgTime('fut', (jp, t) => sgDestTimeOk(kind, jp, t, 'fut', null));
    if (!time) return null;
    segs.push(time.seg);
    if (together) segs.push(sgSeg('いっしょに'));
    segs.push(sgSeg(dest, 'に', 'ni'));
    phrase = 'go ' + destEn; verbJp = 'いきます'; thing = dest;
    timeEn = time.en; usedTime = time;
  }
  const v = sgW(verbJp);
  segs.push({ jp: v.jp.replace(/ます$/, 'ません'), ro: v.ro.replace(/masu$/, 'masen') });
  const q = sgJoin(segs, null, true);
  q.time = usedTime;
  q.en = `Why don't we ${[phrase, together && 'together', placeEn, timeEn].filter(Boolean).join(' ')}?`;
  const r = sgRand();
  let a;
  if (r < 0.4) { a = { jp: 'ええ、いいですね。', ro: 'Ee, ii desu ne.', en: 'Yes, that sounds good.' }; }
  else if (r < 0.75) { a = { jp: 'ええ、' + v.jp.replace(/ます$/, 'ましょう') + '。', ro: 'Ee, ' + v.ro.replace(/masu$/, 'mashou') + '.', en: "Yes, let's!" }; }
  else { const t = sgW(thing); a = { jp: t.jp + ' は ちょっと…', ro: sgCap(t.ro) + ' wa chotto…', en: "Hmm, that's a bit… (a polite no)" }; }
  return [q, a];
}

// ARRANGING TO MEET (L3 Lesson 3): an invitation, yes, then fixing the time
// (なんじに あいますか → Xじに あいましょう) or the place (どこで あいますか →
// えきの かいさつは どうですか). Reuses sgInviteQA's first line.
const SG_MEET_POINTS = [
  ['かいさつ', 'the station ticket gates'], ['いりぐち', 'the station entrance'], ['でぐち', 'the station exit'],
  ['キオスク', 'the kiosk at the station'], ['きっぷうりば', 'the ticket office at the station'],
];

function sgMeetPlanQA() {
  const ex = sgInviteQA();
  if (!ex) return null;
  const inv = ex[0];
  const yes = { jp: 'ええ、いいですね。', ro: 'Ee, ii desu ne.', en: 'Yes, that sounds good.' };
  if (sgChance(0.5)) {
    const evening = /こんばん|よる/.test(inv.jp) || /bar|pub|concert|musical|opera|party|karaoke|drink|beer|wine|alcohol/.test(inv.en);
    const h = sgPick(evening ? [6, 7, 8] : [10, 11, 1, 2, 3]);
    const half = sgChance(0.3);
    const tJp = HOUR_KANA[h] + 'じ' + (half ? ' はん' : ''), tRo = HOUR_ROMAJI[h] + 'ji' + (half ? ' han' : '');
    const tEn = h + (half ? ':30' : " o'clock");
    const q = { jp: 'なんじ に あいます か。', ro: 'Nanji ni aimasu ka?', en: 'What time shall we meet?' };
    const a = sgChance(0.5)
      ? { jp: tJp + ' に あいましょう。', ro: sgCap(tRo) + ' ni aimashou.', en: `Let's meet at ${tEn}.` }
      : { jp: tJp + ' は どうです か。', ro: sgCap(tRo) + ' wa dou desu ka?', en: `How about ${tEn}?` };
    return [inv, yes, q, a];
  }
  if (!sgW('えき')) return null;
  const pts = SG_MEET_POINTS.filter(p => sgW(p[0]));
  if (!pts.length) return null;
  const p = sgPick(pts);
  const q = { jp: 'どこ で あいます か。', ro: 'Doko de aimasu ka?', en: 'Where shall we meet?' };
  const a = { jp: 'えき の ' + p[0] + ' は どうです か。', ro: 'Eki no ' + sgW(p[0]).ro + ' wa dou desu ka?', en: `How about ${p[1]}?` };
  return [inv, yes, q, a];
}

// CHOOSING A BIRTHDAY PRESENT (L3 Lesson 3): whose birthday it is, an
// invitation to buy a present together, a suggestion (この Xは どうですか) and a
// reaction with an adjective that suits the present.
const SG_GIFTS = [
  ['キーホルダー', 'keyring', ['かわいい', 'すてき']], ['マグカップ', 'mug', ['かわいい', 'すてき', 'いい']],
  ['ぬいぐるみ', 'soft toy', ['かわいい']], ['ハンカチ', 'handkerchief', ['きれい', 'すてき', 'かわいい']],
  ['スマホケース', 'phone case', ['かっこいい', 'かわいい', 'すてき']], ['ポーチ', 'pouch', ['かわいい', 'きれい', 'すてき']],
  ['ぼうし', 'hat', ['かっこいい', 'すてき', 'かわいい']], ['さいふ', 'wallet', ['かっこいい', 'すてき', 'いい']],
];

const SG_ADJ_EN = { かわいい: 'cute', すてき: 'lovely', いい: 'nice', きれい: 'pretty', かっこいい: 'cool' };

function sgGiftQA() {
  if (!sgW('たんじょうび') || !sgW('プレゼント')) return null;
  const gifts = SG_GIFTS.filter(g => sgW(g[0]) && g[2].some(a => sgW(a)));
  if (!gifts.length) return null;
  const g = sgPick(gifts);
  const adj = sgPick(g[2].filter(a => sgW(a)));
  const n = sgPick(SENTENCE_NAME_POOL);
  const when = sgPick([['あした', 'tomorrow'], ['あさって', 'the day after tomorrow']].filter(w => sgW(w[0])));
  if (!when) return null;
  const nRo = sgW(n.jp).ro;
  const l1 = {
    jp: `${when[0]} は ${n.jp} の たんじょうび です。 いっしょに プレゼント を かいません か。`,
    ro: `${sgCap(sgW(when[0]).ro)} wa ${nRo} no tanjoubi desu. Issho ni purezento o kaimasen ka?`,
    en: `It's ${n.en}'s birthday ${when[1]}. Why don't we buy a present together?`,
  };
  const l2 = { jp: 'いいですね。 かいましょう。', ro: 'Ii desu ne. Kaimashou.', en: "Good idea. Let's buy one." };
  const l3 = { jp: 'なに を かいます か。', ro: 'Nani o kaimasu ka?', en: 'What shall we buy?' };
  const l4 = { jp: `この ${g[0]} は どうです か。`, ro: `Kono ${sgW(g[0]).ro} wa dou desu ka?`, en: `How about this ${g[1]}?` };
  const l5 = { jp: `${adj}ですね。 じゃあ、 これ を かいましょう。`, ro: `${sgCap(sgW(adj).ro)} desu ne. Jaa, kore o kaimashou.`, en: `It's ${SG_ADJ_EN[adj]}! OK, let's buy this one.` };
  return [l1, l2, l3, l4, l5];
}

// GIVING & RECEIVING (L3 Lesson 4, 2026-10-20): the same words and rules as
// the Sentence order card's Giving mode (l3cPickGive / l3cEnglishGive), so the
// two always agree. A sentence, or a question with its answer.
const SG_GIVE_ALL_ON = ['on', 'on', 'off', 'on', 'off', 'on', 'stmt'];

function sgGiveWords() {
  const tense = sgPick(['hab', 'past', 'past', 'fut']);
  for (let i = 0; i < 40; i++) { const w = l3cPickGive(tense, null); if (w) return w; }
  return null;
}

function sgGiveSentence() {
  const w = sgGiveWords();
  if (!w) return null;
  const out = sgJoin([...w.subj.segs, w.time.seg, w.comp.seg, w.slot5.seg, sgVerb(w.verb, w.tense === 'past' ? 'past' : 'hab', false)]);
  out.en = l3cEnPlain(l3cEnglishGive(w, SG_GIVE_ALL_ON, null, w.tense, false));
  return [out];
}

// "What did Tanaka-san get from a friend at Christmas?" - "A hat." Or "Who
// did ... give it to?" - "To my mother." (never asked about わたし).
function sgGiveQA() {
  let w = null;
  for (let i = 0; i < 20 && (!w || w.subj.me || w.G.phone); i++) w = sgGiveWords();
  if (!w || w.subj.me || w.G.phone) return null;
  const v = sgVerb(w.verb, w.tense === 'past' ? 'past' : 'hab', false);
  const askWhat = sgChance(0.6);
  const st = SG_GIVE_ALL_ON.slice(); st[askWhat ? 5 : 3] = 'q';
  const qSegs = askWhat ? [...w.subj.segs, w.time.seg, w.comp.seg, { jp: 'なに を', ro: 'nani o' }, v]
    : [...w.subj.segs, w.time.seg, { jp: 'だれ に', ro: 'dare ni' }, w.slot5.seg, v];
  const q = sgJoin(qSegs, null, true);
  q.en = l3cEnPlain(l3cEnglishGive(w, st, null, w.tense, true));
  const a = sgJoin(askWhat ? [w.slot5.seg, v] : [w.comp.seg, v]);
  const prep = w.G.v === 'おしえます' ? 'to' : w.G.prep;
  a.en = askWhat ? sgCap(w.slot5.en) + '.' : sgCap((prep ? prep + ' ' : '') + w.comp.en) + '.';
  return [q, a];
}

// ==== BEING: "X is Y" (です) SENTENCES (2026-10-24, Andrew) ====
// A fourth kind of sentence beside Doing / Going / Giving, for words that
// only make sense in context: jobs (たなかさんは けんちくしです), nationalities
// (イギリスじん) and describing words (この えいがは おもしろいです - written here
// without この, which isn't taught yet: えいがは おもしろいです).
// Slots: 0 who / what は, 1 when (いま, きょねん, らいねん), 5 what they are /
// what it's like, 6 です and its endings. 2, 3 and 4 aren't used.
// Describing words: い-words (おもしろい) only take です here - their own
// negative and past (おもしろくない, おもしろかった) aren't taught yet; な-words
// (きれい, すてき) take all four endings like a noun.
const BEING_ENDS = [['です', 'desu', 'hab', false], ['じゃありません', 'ja arimasen', 'hab', true], ['でした', 'deshita', 'past', false], ['じゃありませんでした', 'ja arimasen deshita', 'past', true],
  // L4 (2026-11-04): い-adjectives change their own ending. 4-6 are those, shown
  // joined to the word (おもしろくない + です). Only right after an い-word.
  ['くないです', 'kunai desu', 'hab', true, 'i'], ['かったです', 'katta desu', 'past', false, 'i'], ['くなかったです', 'kunakatta desu', 'past', true, 'i']];

// Ending index for a tense / negative pair: nouns and な-words 0-3, い-words 0 / 4-6.
const beingEndIdx = (isI, past, neg) => isI ? [0, 4, 5, 6][(past ? 2 : 0) + (neg ? 1 : 0)] : (past ? 2 : 0) + (neg ? 1 : 0);

// An い-word joined to an ending 4-6: [jp, romaji] without です (おもしろくない).
function beingIForm(jp, ro, endIdx) {
  const [k, rk] = adjIStem(jp, ro);
  const tail = { 4: ['くない', 'kunai'], 5: ['かった', 'katta'], 6: ['くなかった', 'kunakatta'] }[endIdx];
  return tail ? [k + tail[0], rk + tail[1]] : [jp, ro];
}

const BEING_NA = ['きれい', 'すてき'];

// Colours that are nouns only (L4 Lesson 1): before a noun they take の -
// みどりの シャツ - where あかい, あおい, しろい, くろい, きいろい, ちゃいろい are
// い-adjectives (あかい かさ). Used in the adjective + noun sentences only.
const BEING_COLOUR_NOUNS = ['みどり', 'むらさき', 'ピンク', 'オレンジ', 'グレー'];

// What joins a describing word to its noun: な (しずかな まち), の for a colour
// noun (みどりの シャツ), nothing for an い-word (あかい かさ).
const beingLink = jp => isNaAdj(jp) ? ['な', 'na'] : BEING_COLOUR_NOUNS.includes(jp) ? ['の', 'no'] : ['', ''];

const BEING_SKIP_JOBS = ['きょうし', 'しゃいん']; // two "teacher"s / vague

const BEING_DEMONYM = { オーストラリア: 'Australian', ブラジル: 'Brazilian', カナダ: 'Canadian', ちゅうごく: 'Chinese', エジプト: 'Egyptian', フランス: 'French',
  ドイツ: 'German', インド: 'Indian', インドネシア: 'Indonesian', イラン: 'Iranian', イタリア: 'Italian', にほん: 'Japanese', かんこく: 'Korean', マレーシア: 'Malaysian',
  メキシコ: 'Mexican', フィリピン: 'Filipino', ポーランド: 'Polish', ロシア: 'Russian', シンガポール: 'Singaporean', スペイン: 'Spanish', スイス: 'Swiss',
  タイ: 'Thai', イギリス: 'British', アメリカ: 'American', ベトナム: 'Vietnamese' };

// Things to describe, and the describing words that suit them.
// L4 Lesson 1 (2026-11-10): the class's colours, つまらない / わるい / ひくい,
// and its things (やま, はな, ばんぐみ, テスト, まつり, たてもの, へや, おかし,
// くに). adjNoun: the group's things also go in "これは あかい かさです"
// (adjective + noun); colours: and take the noun-only colours with の
// (みどりの シャツ); noun: the things are names, described with that noun
// (ふじさんは たかい やまです).
const BEING_THINGS = [
  { objs: ['かばん', 'とけい', 'ぼうし', 'カップ', 'マグカップ', 'ハンカチ', 'シャツ', 'コート', 'ふく', 'くつ', 'さいふ', 'かさ'], adjs: ['あたらしい', 'ふるい', 'かわいい', 'かっこいい', 'きれい', 'すてき', 'あかい', 'しろい', 'くろい', 'あおい', 'きいろい', 'ちゃいろい', 'いい'], adjNoun: true, colours: true },
  { objs: ['くるま', 'いえ', 'じてんしゃ'], adjs: ['あたらしい', 'ふるい', 'かっこいい', 'きれい', 'すてき', 'すごい', 'あかい', 'しろい', 'くろい', 'あおい'], adjNoun: true, colours: true },
  { objs: ['ほん', 'えいが', 'ドラマ', 'しんぶん', 'ざっし', 'ばんぐみ'], adjs: ['おもしろい', 'つまらない', 'いい', 'わるい', 'すごい', 'ながい', 'みじかい', 'ふるい', 'あたらしい'], adjNoun: true },
  { objs: ['にんぎょう', 'ぬいぐるみ', 'え'], adjs: ['かわいい', 'きれい', 'すてき', 'ふるい', 'あたらしい', 'おもしろい'], adjNoun: true },
  { objs: ['やま'], adjs: ['たかい', 'ひくい', 'きれい', 'ゆうめい', 'おおきい', 'ちいさい'], adjNoun: true },
  { objs: ['ふじさん'], adjs: ['たかい', 'きれい', 'ゆうめい', 'おおきい'], noun: 'やま', place: true },
  { objs: ['はな', 'ばら'], adjs: ['きれい', 'かわいい', 'すてき', 'あかい', 'しろい', 'きいろい'], adjNoun: true, colours: true },
  { objs: ['たてもの', 'ビル'], adjs: ['たかい', 'ふるい', 'あたらしい', 'おおきい', 'ちいさい', 'ゆうめい', 'きれい'], adjNoun: true },
  { objs: ['へや'], adjs: ['きれい', 'おおきい', 'ちいさい', 'しずか', 'あたらしい', 'ふるい', 'さむい', 'あつい'], adjNoun: true },
  { objs: ['まつり'], adjs: ['にぎやか', 'おもしろい', 'ゆうめい', 'すごい', 'いい'], adjNoun: true },
  { objs: ['くに'], adjs: ['おおきい', 'ちいさい', 'あつい', 'さむい', 'きれい', 'ゆうめい'], adjNoun: true },
  { objs: ['ビール', 'ジュース', 'みず', 'アイスコーヒー'], adjs: ['つめたい'] },
  // L4 (Lesson 8 preview, 2026-11-04): places, food, study and work.
  { objs: ['とうきょう', 'きょうと', 'おおさか', 'ロンドン', 'マンチェスター', 'まち'], adjs: ['にぎやか', 'しずか', 'きれい', 'ゆうめい', 'おおきい', 'ちいさい', 'ふるい', 'あたらしい', 'いい', 'さむい', 'あつい'], place: true },
  { objs: ['えき', 'こうえん', 'レストラン', 'デパート', 'がっこう'], adjs: ['にぎやか', 'しずか', 'きれい', 'べんり', 'おおきい', 'ちいさい', 'あたらしい', 'ふるい', 'ゆうめい'] },
  { objs: ['すし', 'ケーキ', 'カレー', 'ピザ', 'パン', 'たべもの', 'おかし', 'りょうり', 'おにぎり', 'やきとり', 'どらやき'], adjs: ['おいしい', 'たかい', 'やすい'] },
  { objs: ['にほんご', 'えいご', 'しゅくだい', 'しごと', 'クラス'], adjs: ['むずかしい', 'やさしい', 'おもしろい', 'つまらない', 'たのしい', 'たいへん'] },
  // L4 Lesson 3 (2026-11-24): the class's どうですか topics.
  { objs: ['せいかつ'], adjs: ['たのしい', 'いそがしい', 'たいへん', 'おもしろい'] },
  { objs: ['りょう'], adjs: ['あたらしい', 'ふるい', 'きれい', 'しずか', 'にぎやか', 'おおきい', 'ちいさい', 'べんり'] },
  { objs: ['ロボット'], adjs: ['おもしろい', 'たかい', 'べんり', 'おおきい', 'ちいさい', 'あたらしい'], adjNoun: true },
  { objs: ['テスト', 'しけん'], adjs: ['むずかしい', 'やさしい', 'ながい', 'みじかい'], adjNoun: true },
  // L4 Lesson 2 (2026-11-17): the things the class asked about.
  { objs: ['パソコン', 'けいたい'], adjs: ['べんり', 'あたらしい', 'ふるい', 'おおきい', 'ちいさい', 'たかい', 'やすい'], adjNoun: true },
  { objs: ['じしょ', 'ペン'], adjs: ['いい', 'あたらしい', 'ふるい', 'おおきい', 'ちいさい', 'たかい', 'やすい'], adjNoun: true },
  { objs: ['ちかてつ', 'しんかんせん'], adjs: ['べんり', 'きれい', 'たかい', 'やすい', 'あたらしい', 'ふるい'] },
  { objs: ['ほっかいどう'], adjs: ['さむい', 'おおきい', 'きれい', 'ゆうめい'], place: true },
  { objs: ['きゅうりょう'], adjs: ['たかい', 'やすい', 'いい'] },
  { objs: ['ペット'], adjs: ['かわいい', 'おおきい', 'ちいさい', 'げんき'] },
  // Catching up L4 Lessons 1-3 (1 Dec 2026): words the class met that no
  // sentence used yet.
  { objs: ['さくら', 'にじ'], adjs: ['きれい', 'すてき', 'すごい'], adjNoun: true },
  { objs: ['パンダ', 'ハムスター'], adjs: ['かわいい', 'おおきい', 'ちいさい', 'げんき'], adjNoun: true },
  { objs: ['ケース'], adjs: ['かわいい', 'かっこいい', 'すてき', 'あたらしい', 'ふるい', 'たかい', 'やすい'], adjNoun: true, colours: true },
  { objs: ['デザイン'], adjs: ['いい', 'すてき', 'かっこいい', 'おもしろい', 'あたらしい', 'ふるい'] },
  { objs: ['ゆめ'], adjs: ['おもしろい', 'すてき', 'すごい'] },
  { objs: ['れんきゅう'], adjs: ['ながい', 'みじかい', 'たのしい'] },
  { objs: ['なら'], adjs: ['きれい', 'ゆうめい', 'しずか', 'ふるい'], place: true },
];

const BEING_PEOPLE_ADJS = ['おもしろい', 'かっこいい', 'きれい', 'すてき', 'かわいい', 'すごい', 'しんせつ', 'げんき', 'ひま', 'いそがしい', 'ハンサム', 'ゆうめい'];

// Feelings (1 Dec 2026, Lesson 4 evening): only about yourself - Japanese
// doesn't say someone else かなしい / うれしい straight out.
const BEING_FEELINGS = ['かなしい', 'うれしい'];

// Describing a person: words whose first English meaning is the wrong one here.
const BEING_PEOPLE_EN = { やさしい: 'kind', いそがしい: 'busy', げんき: 'well' };

// Adjective + noun (しんせつな ひと, にぎやかな まち, ゆうめいな いしゃ): [noun, adjectives].
const BEING_ADJ_NOUN_PEOPLE = ['しんせつ', 'おもしろい', 'げんき', 'いい', 'ゆうめい', 'ハンサム', 'きれい', 'やさしい', 'いそがしい', 'すてき'];

const BEING_ADJ_NOUN_JOBS = ['ゆうめい', 'いい', 'しんせつ', 'いそがしい'];

const BEING_ADJ_NOUN_PLACES = ['にぎやか', 'しずか', 'きれい', 'ゆうめい', 'おおきい', 'ちいさい', 'ふるい', 'あたらしい', 'いい'];

// とても / あまり in the How-much spot (slot 2) - あまり takes a negative.
const BEING_DEGREE = { とても: { ro: 'totemo', en: 'very' }, あまり: { ro: 'amari', en: 'very', neg: true } };

// English for an adjective (first meaning, before any comma or slash).
// Topics whose English isn't "the" + the word list's first meaning.
const BEING_TOPIC_EN = { ケース: 'the phone case', れんきゅう: 'the holidays', にほんご: 'Japanese', えいご: 'English', しごと: 'work', しゅくだい: 'the homework', まち: 'the town', ふじさん: 'Mount Fuji', くに: 'the country', きゅうりょう: 'the salary', りょうり: 'the food', せいかつ: 'life', りょう: 'the dormitory' };

function beingTopicEn(o) {
  if (BEING_TOPIC_EN[o]) return BEING_TOPIC_EN[o];
  const g = BEING_THINGS.find(x => x.objs.includes(o));
  return (g && g.place ? '' : 'the ') + beingEnWord(l3TaughtItem(o) || { en: o }).replace('UK / England', 'the UK');
}

// Big cities aren't small or quiet (Tokyo, London, Osaka).
const BEING_BIG_CITIES = ['とうきょう', 'ロンドン', 'おおさか'];

const beingAdjFits = (o, a) => !(BEING_BIG_CITIES.includes(o) && ['ちいさい', 'しずか'].includes(a));

const beingAdjEn = (jp, person) => (person && BEING_PEOPLE_EN[jp]) || adjEnWord((l3TaughtItem(jp) || { en: jp }).en);

// Describing a thing: words whose first English meaning is the wrong one for
// it - a mountain is たかい (high), not expensive.
const BEING_THING_EN = { たかい: { やま: 'high', ふじさん: 'high', たてもの: 'tall', ビル: 'tall', きゅうりょう: 'high' }, やすい: { きゅうりょう: 'low' } };
const beingThingAdjEn = (jp, thing) => (BEING_THING_EN[jp] || {})[thing] || beingAdjEn(jp);

const beingEnWord = it => String(it.en || '').split(' / ')[0].replace(/\s*\(.*\)$/, '').trim();

const beingArticle = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;

// An い-adjective (not a noun that happens to end in い: がくせい, せんせい, とけい).
const beingIsI = jp => /い$/.test(jp) && !isNaAdj(jp) && isAdjItem(l3TaughtItem(jp));

function beingJobs() {
  return (VOCAB_ALL_TAUGHT_CACHE.jobs = VOCAB_ALL_TAUGHT_CACHE.jobs || Object.values(VOCAB).flatMap(v => v.items || [])
    .filter(i => (i.tags || []).includes('taught') && (i.tags || []).some(t => /^occupations/.test(t)) && !BEING_SKIP_JOBS.includes(i.jp))
    .filter((i, k, a) => a.findIndex(x => x.jp === i.jp) === k));
}

const VOCAB_ALL_TAUGHT_CACHE = {};

function beingNations() {
  return Object.keys(BEING_DEMONYM).filter(c => sgW(c)).map(c => ({ jp: c + 'じん', ro: sgW(c).ro + 'jin', en: BEING_DEMONYM[c] }));
}

// English: subject + be + complement (+ when).
function beingEnglish(S, me, you, kind, compEn, tense, neg, q, timeEn, third, marked) {
  // "The shoes ARE lovely" (Andrew, 2026-10-24): a plural thing takes are /
  // were, like "you" - くつ (shoes) and ふく (clothes) so far.
  if (/^the \S.*s$/i.test(l3cEnPlain(String(S))) && !/(ss|us)$/i.test(l3cEnPlain(String(S)))) { third = false; me = false; you = false; }
  const C = marked ? compEn : mk(5, compEn), T = timeEn ? ' ' + mk(1, timeEn) : '';
  if (q) {
    if (tense === 'past') return `${neg ? ((me && !you) || third ? "Wasn't" : "Weren't") : (me && !you ? 'Was' : third ? 'Was' : 'Were')} ${S} ${C}${T}?`.replace(/^Wasn't (you)/, "Weren't $1").replace(/^Was (you)/, 'Were $1');
    if (tense === 'fut') return `${neg ? "Won't" : 'Will'} ${S} be ${C}${T}?`;
    return `${neg ? (third ? "Isn't" : "Aren't") : (third ? 'Is' : (me && !you ? 'Am' : 'Are'))} ${S} ${C}${T}?`;
  }
  let be;
  if (tense === 'past') be = me ? (neg ? "wasn't" : 'was') : third ? (neg ? "wasn't" : 'was') : (neg ? "weren't" : 'were');
  else if (tense === 'fut') be = neg ? "won't be" : 'will be';
  else be = me ? (neg ? "'m not" : "'m") : third ? (neg ? "isn't" : 'is') : (neg ? "aren't" : 'are');
  return l3cCap(`${S}${be.startsWith("'") ? '' : ' '}${mk(6, be)} ${C}${T}.`);
}

// Being sentences in two steps (2026-10-24): beingPick chooses the words,
// beingBuild lays them out - so the Sentence order card can switch slots on
// and off and ask questions with the same words, and the challenges use the
// same pair. opts.needTime: a time word is wanted (jobs only); opts.person:
// the topic must be a person (for だれが…?). L4 (2026-11-04): opts.adjNoun -
// an adjective before a noun (しんせつな ひと, slot 4 + slot 5); opts.degree -
// とても or あまり (slot 2, with a describing word); opts.random - the
// challenges and the daily sentence choose those themselves.
function beingPick(opts = {}) {
  if (opts.random) {
    if (!opts.needTime && sgChance(0.22)) opts = Object.assign({}, opts, { adjNoun: true });
    if (!opts.needTime && sgChance(0.25)) opts = Object.assign({}, opts, { degree: sgChance(0.5) ? 'とても' : 'あまり' });
  }
  const r = sgRand();
  let kind = r < 0.38 ? 'job' : r < 0.55 ? 'nation' : 'adj';
  if (opts.needTime) kind = 'job'; // time words only go with jobs (2026-10-24: "the shirt was lovely last year" read oddly)
  if (opts.degree && kind !== 'adj') kind = 'adj';
  if (opts.adjNoun) kind = 'adjnoun';
  let subj, topicWord = null, topicEn = null, comp, adj = null;
  // L4 Lesson 1: a thing (これは あかい かさです, これは みどりの シャツです) or a
  // named one with its noun (ふじさんは たかい やまです).
  const adjNounThings = kind === 'adjnoun' && !opts.person && sgW('これ') && sgChance(0.4)
    ? BEING_THINGS.filter(g => g.adjNoun || g.noun).map(g => ({ g, objs: g.objs.filter(o => sgW(o) && !['くつ', 'ふく'].includes(o) && (!g.noun || sgW(g.noun))), adjs: g.adjs.filter(a => sgW(a)).concat(g.colours ? BEING_COLOUR_NOUNS.filter(c => sgW(c)) : []) })).filter(x => x.objs.length && x.adjs.length)
    : [];
  if (adjNounThings.length) {
    const x = sgPick(adjNounThings), o = sgPick(x.objs), a = sgPick(x.adjs.filter(y => beingAdjFits(o, y)));
    if (!a) return null;
    if (x.g.noun) {
      topicWord = o; topicEn = beingTopicEn(o);
      subj = { segs: [sgSeg(o, 'は', 'wa')], en: topicEn, third: true, thing: true };
      comp = { jp: x.g.noun, ro: sgW(x.g.noun).ro, en: beingEnWord(l3TaughtItem(x.g.noun)), noun: true };
    } else {
      topicWord = 'これ'; topicEn = 'this';
      subj = { segs: [sgSeg('これ', 'は', 'wa')], en: 'this', third: true, thing: true };
      comp = { jp: o, ro: sgW(o).ro, en: beingEnWord(l3TaughtItem(o)), noun: true };
    }
    adj = { jp: a, ro: sgW(a).ro, en: beingThingAdjEn(a, x.g.noun || o) };
    // Not "very red", and a thing in front of you is now (not でした).
    if (BEING_COLOUR_NOUNS.includes(a) || ['あかい', 'あおい', 'しろい', 'くろい', 'きいろい', 'ちゃいろい'].includes(a)) opts = Object.assign({}, opts, { degree: null });
  } else if (kind === 'adjnoun') {
    // A person (+ ひと or their job) or a city (+ まち).
    if (!opts.person && sgChance(0.35) && sgW('まち')) {
      // ところ (a place) as well as まち (1 Dec 2026, catching up L4 Lesson 1).
      const noun = sgW('ところ') && sgChance(0.4) ? ['ところ', 'place'] : ['まち', 'town'];
      const cities = ['とうきょう', 'きょうと', 'おおさか', 'ロンドン', 'マンチェスター', 'なら'].filter(c => sgW(c));
      const c = sgPick(cities), a = sgPick(BEING_ADJ_NOUN_PLACES.filter(x => sgW(x) && beingAdjFits(c, x)));
      if (!c || !a) return null;
      topicWord = c; topicEn = beingEnWord(l3TaughtItem(c)).replace('UK / England', 'the UK');
      subj = { segs: [sgSeg(c, 'は', 'wa')], en: topicEn, third: true, thing: true };
      adj = { jp: a, ro: sgW(a).ro, en: beingAdjEn(a) };
      comp = { jp: noun[0], ro: sgW(noun[0]).ro, en: noun[1], noun: true };
    } else {
      subj = sgSubject({ noTeacher: true });
      const useJob = sgChance(0.35) && !subj.child;
      if (useJob) {
        let jobs = beingJobs();
        if (subj.elderly) jobs = jobs.filter(j => j.jp !== 'がくせい');
        const j = sgPick(jobs), a = sgPick(BEING_ADJ_NOUN_JOBS.filter(x => sgW(x)));
        if (!j || !a) return null;
        adj = { jp: a, ro: sgW(a).ro, en: beingAdjEn(a, true) };
        comp = { jp: j.jp, ro: j.romaji, en: beingEnWord(j), jobEn: beingEnWord(j), noun: true };
      } else {
        if (!sgW('ひと')) return null;
        const a = sgPick(BEING_ADJ_NOUN_PEOPLE.filter(x => sgW(x)));
        if (!a) return null;
        adj = { jp: a, ro: sgW(a).ro, en: beingAdjEn(a, true) };
        comp = { jp: 'ひと', ro: 'hito', en: 'person', noun: true };
      }
    }
  } else if (kind === 'adj' && !opts.person && sgChance(0.65)) {
    const groups = BEING_THINGS.map(g => ({ objs: g.objs.filter(o => sgW(o)), adjs: g.adjs.filter(a => sgW(a) && !(opts.needTime && !isNaAdj(a))), place: g.place, now: !!g.noun })).filter(g => g.objs.length && g.adjs.length);
    if (!groups.length) return null;
    const g = sgPick(groups), o = sgPick(g.objs), a = sgPick(g.adjs.filter(x => beingAdjFits(o, x)));
    if (!a) return null;
    topicWord = o; topicEn = beingTopicEn(o);
    subj = { segs: [sgSeg(o, 'は', 'wa')], en: topicEn, third: true, thing: true, now: g.now };
    comp = { jp: a, ro: sgW(a).ro, en: beingThingAdjEn(a, o) };
  } else {
    subj = sgSubject({ noTeacher: true });
    if (kind === 'adj') {
      const feel = subj.me && !opts.needTime ? BEING_FEELINGS.filter(a => sgW(a)) : [];
      const a = feel.length && sgChance(0.3) ? sgPick(feel) : sgPick(BEING_PEOPLE_ADJS.filter(a => sgW(a) && !(opts.needTime && !isNaAdj(a))));
      if (!a) return null;
      comp = { jp: a, ro: sgW(a).ro, en: beingAdjEn(a, true) };
    } else if (kind === 'job') {
      let jobs = beingJobs();
      if (subj.child) jobs = jobs.filter(j => j.jp === 'がくせい');
      if (subj.elderly) jobs = jobs.filter(j => j.jp !== 'がくせい');
      const j = sgPick(jobs);
      if (!j) return null;
      comp = { jp: j.jp, ro: j.romaji, en: beingArticle(beingEnWord(j)), jobEn: beingEnWord(j) };
    } else {
      const n = sgPick(beingNations());
      if (!n) return null;
      comp = n;
    }
  }
  // Time words: jobs only (with or without a describing word).
  const canTime = kind === 'job' || (kind === 'adjnoun' && comp.jobEn);
  const isI = kind === 'adj' && beingIsI(comp.jp);
  let tense = kind === 'nation' || subj.now ? 'hab' : sgPick(['hab', 'hab', 'hab', 'past']);
  let time = null;
  if (canTime) {
    const tr = sgRand();
    const opt = [];
    if (sgW('いま')) opt.push({ jp: 'いま', ro: 'ima', en: 'now', tense: 'hab' });
    if (sgW('きょねん')) opt.push({ jp: 'きょねん', ro: 'kyonen', en: 'last year', tense: 'past' });
    if (sgW('らいねん') && !subj.elderly) opt.push({ jp: 'らいねん', ro: 'rainen', en: 'next year', tense: 'fut' });
    if (opt.length && (opts.needTime || tr < 0.55)) { time = sgPick(opt); tense = time.tense; }
  }
  if (opts.needTime && !time) return null;
  const degree = opts.degree && (kind === 'adj' || kind === 'adjnoun') ? opts.degree : null;
  const neg = degree ? !!BEING_DEGREE[degree].neg : sgChance(0.25);
  if (kind === 'adjnoun' && !time) tense = topicWord === 'これ' ? 'hab' : sgChance(0.2) ? 'past' : 'hab';
  return { mode: 'being', kind, subj, topicWord, topicEn, comp, adj, degree, time, tense, neg, isI };
}

// st: the card's slot states (0 on/off/q, 1 on/off, 2 degree on/off, 4
// describing on/off, 6 stmt/q). Returns the engine's {parts, end, jp,
// romaji, enM} plus endIdx / q for the challenges.
function beingBuild(w, st) {
  const q = st[6] === 'q' || st[0] === 'q';
  const whoQ = st[0] === 'q';
  const neg = w.neg && !whoQ; // "Who isn't a doctor?" is a strange question
  const isI = w.kind === 'adj' && beingIsI(w.comp.jp);
  const endIdx = beingEndIdx(isI, w.tense === 'past', neg);
  const e = BEING_ENDS[endIdx];
  const parts = [];
  const topicOn = st[0] === 'on' && w.subj.segs.length;
  if (whoQ) parts.push({ slot: 0, jp: 'だれが', ro: 'dare ga' });
  else if (topicOn) w.subj.segs.forEach(sg => parts.push({ slot: 0, jp: l3cJp(sg), ro: sg.ro }));
  if (st[1] === 'on' && w.time) parts.push({ slot: 1, jp: w.time.jp, ro: w.time.ro });
  if (w.degree) parts.push({ slot: 2, jp: w.degree, ro: BEING_DEGREE[w.degree].ro });
  if (w.adj) { const [lj, lr] = beingLink(w.adj.jp); parts.push({ slot: 4, jp: w.adj.jp + lj, ro: w.adj.ro + (lr ? ' ' + lr : '') }); }
  if (isI && endIdx >= 4) {
    const [fj, fr] = beingIForm(w.comp.jp, w.comp.ro, endIdx);
    parts.push({ slot: 5, jp: fj, ro: fr });
    parts.push({ slot: 6, jp: 'です' + (q ? 'か' : ''), ro: 'desu' + (q ? ' ka' : '') });
  } else {
    parts.push({ slot: 5, jp: w.comp.jp, ro: w.comp.ro });
    parts.push({ slot: 6, jp: e[0] + (q ? 'か' : ''), ro: e[1] + (q ? ' ka' : '') });
  }
  parts[0].ro = sgCap(parts[0].ro);
  // English. No topic in a question = "you"; in a statement = "I".
  const me = !whoQ && (!topicOn ? !q : !!w.subj.me);
  const you = !whoQ && !topicOn && q;
  const S = whoQ ? mk(0, 'Who') : topicOn ? mk(0, w.subj.me ? 'I' : w.subj.en) : (q ? 'you' : 'I');
  const third = whoQ || (!me && !you);
  const timeEn = st[1] === 'on' && w.time ? w.time.en : '';
  const compEn = beingCompEn(w);
  let enM;
  if (whoQ) {
    const be = w.tense === 'past' ? 'was' : w.tense === 'fut' ? 'will be' : 'is';
    enM = `${S} ${mk(6, be)} ${compEn}${timeEn ? ' ' + mk(1, timeEn) : ''}?`;
  } else enM = beingEnglish(S, me && !you, you, w.kind, compEn, w.tense, neg, q, timeEn, third, true);
  return { parts, end: q ? ['。', '?'] : ['。', '.'], jp: parts.map(x => x.jp).join(' ') + '。', romaji: parts.map(x => x.ro).join(' ') + (q ? '?' : '.'), enM, endIdx, q };
}

// The complement's English, slot-coloured: "very kind" (2 + 5), "a famous
// doctor" (4 + 5), "a very lively town".
function beingCompEn(w) {
  const deg = w.degree ? mk(2, 'very') + ' ' : '';
  if (w.adj) {
    const noun = w.comp.jobEn || w.comp.en;
    const first = (w.degree ? 'very' : w.adj.en);
    return (/^[aeiou]/i.test(first) ? 'an ' : 'a ') + deg + mk(4, w.adj.en) + ' ' + mk(5, noun);
  }
  return deg + mk(5, w.comp.en);
}

const sgRecentKinds = [], sgRecentLines = [];
function sgGenerate() {
  const makers = [[sgObjectSentence, 4], [sgMotionSentence, 3], [sgRoutineSentence, 1], [sgJobProfile, 1], [sgMeetSentence, 1], [sgQA, 3],
    [sgDonnaQA, 1.5], [sgWhereDeQA, 1.5], [sgWhatAtQA, 1.5], [sgInviteQA, 1.5], [sgMeetPlanQA, 1], [sgGiftQA, 0.75],
    [sgGiveSentence, 2], [sgGiveQA, 1], [sgMouQA, 2], [sgAdjSentence, 3], [sgButSentence, 1.5],
    // L4 Lesson 4 (1 Dec 2026): likes, reasons, saying no; and visiting (Lessons 1 and 3).
    [sgLikeSentence, 2], [sgLikeQA, 1.5], [sgKaraSentence, 2], [sgKaraGaPair, 1], [sgKaraAfter, 1], [sgNaniGaQA, 1], [sgDeclineQA, 1], [sgVisitQA, 0.75], [sgNearQA, 1],
    // L4 Lesson 6 (14 Dec 2026): plans, どうして, 〜かた, は to compare.
    [sgPlanSentence, 2], [sgDoushiteQA, 1.5], [sgKataSentence, 1.5], [sgWaContrast, 1.25],
    // The rarer particles (24 Dec 2026): も, から / まで, ね / よ.
    [sgAlsoSentence, 1.5], [sgNoneSentence, 1], [sgHoursSentence, 1], [sgNeYoSentence, 1.5]];
  // The last few kinds are held back, and so is any sentence seen lately
  // (25 Dec 2026, as Portuguese): one shape never follows itself.
  const pool = makers.filter(m => !sgRecentKinds.includes(m[0])), total = pool.reduce((a, m) => a + m[1], 0);
  for (let tries = 0; tries < 50; tries++) {
    let r = sgRand() * total, fn = pool[0][0];
    for (const [f, w] of pool) { if ((r -= w) < 0) { fn = f; break; } }
    try {
      const out = fn();
      if (!out || (sgRecentLines.includes(out[0].jp) && tries < 40)) continue;
      sgRecentLines.push(out[0].jp); if (sgRecentLines.length > 60) sgRecentLines.shift();
      sgRecentKinds.push(fn); if (sgRecentKinds.length > 5) sgRecentKinds.shift();
      return out;
    } catch (e) { /* a pool came up empty - try another pattern */ }
  }
  return null;
}

// Picks a sentence, avoiding the one shown last time (remembered on this
// device only - harmless if storage is unavailable).
const SG_LAST_KEY = 'jpL4LastSentence';
