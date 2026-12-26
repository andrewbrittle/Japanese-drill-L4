// Japanese - the reading passages, as data (25 Dec 2026, after Portuguese's
// pt/passages.js). The first passage (a day out, 4 Nov) is still built in
// reading.js; these are the others, each a different kind of piece. To add
// one, add an entry to JA_PASSAGES - no code needed.
//
// ONLY WHAT'S BEEN TAUGHT. The romaji isn't written here: it's worked out
// from the course's own words (rpTok in reading.js), and anything it can't
// find among the taught words is left out - a pool entry quietly, a whole
// passage if one of its fixed lines needs it. So a passage can be written
// ahead of the lesson, and appears when its words have been taught.
//
// A PASSAGE
//   id      its name (so the same kind doesn't come up twice running)
//   who     'me' (I), 'other' (Tanaka-san, my sister...) or 'any' (either)
//   pick    the things that vary: name -> a pool from JA_POOLS, a list of its
//           own, or { clock: [hours], min: [minutes] } for a time
//   lines   [Japanese, English, facts?] - or { any: [...] } for just one of
//           several lines, or { maybe: line } to use it half the time
//   facts   what can be asked about, beside the line that says it:
//           [English, name] - the false version swaps that thing for another
//           from the same pool; [English, English] - the false one written
//           out, always plainly the other way (busy / free, never "wasn't")
//
// IN THE JAPANESE: spaces between words, the particle joined to its word
// (うみに). {name} is a thing picked, {who} the topic (たなかさんは, or nothing
// or わたしは for me).
// IN THE ENGLISH: {name}, {who}, {he} (I / he / she), {his} (my / his / her),
// {is} (am / is), {live|lives} (I live / she lives). A capital first letter
// ({He}) gives a capital.
// A pool entry is [Japanese, English, extras?]; {x.k} is an extra called k.

const JA_POOLS = {
  weekday: [['げつようびに', 'On Monday'], ['かようびに', 'On Tuesday'], ['すいようびに', 'On Wednesday'], ['もくようびに', 'On Thursday'], ['きんようびに', 'On Friday']],
  how: [['でんしゃで', 'by train'], ['バスで', 'by bus'], ['ちかてつで', 'by underground'], ['じてんしゃで', 'by bike'], ['くるまで', 'by car'], ['あるいて', 'on foot'], ['バイクで', 'by motorbike']],
  trip: [['でんしゃで', 'by train'], ['くるまで', 'by car'], ['バスで', 'by bus']],
  comp: [['ともだちと', 'with a friend'], ['どうりょうと', 'with a colleague'], ['ひとりで', 'alone'], ['かぞくと', 'with the family']],
  work: [['レポートを かきました', 'wrote a report'], ['メールを かきました', 'wrote an email'], ['てがみを ほんやくしました', 'translated a letter'], ['しんぶんを よみました', 'read the newspaper'], ['でんわを かけました', 'made a phone call'], ['にほんごを べんきょうしました', 'studied Japanese']],
  food: [['カレー', 'curry'], ['サンドイッチ', 'sandwiches'], ['おにぎり', 'onigiri'], ['ラーメン', 'ramen'], ['サラダ', 'salad'], ['すし', 'sushi'], ['パスタ', 'pasta'], ['ピザ', 'pizza'], ['てんぷら', 'tempura'], ['ぎょうざ', 'gyoza'], ['そば', 'soba'], ['やきとり', 'yakitori'], ['ハンバーガー', 'hamburgers']],
  sweet: [['ケーキ', 'cake'], ['アイスクリーム', 'ice cream'], ['ドーナッツ', 'doughnuts'], ['どらやき', 'dorayaki'], ['チョコレート', 'chocolate'], ['パンケーキ', 'pancakes']],
  drink: [['コーヒー', 'coffee'], ['こうちゃ', 'black tea'], ['おちゃ', 'green tea'], ['まっちゃ', 'matcha'], ['ハーブティー', 'herbal tea'], ['ジュース', 'juice'], ['みず', 'water']],
  hot: [['コーヒー', 'coffee'], ['こうちゃ', 'black tea'], ['おちゃ', 'green tea'], ['まっちゃ', 'matcha'], ['ハーブティー', 'herbal tea'], ['スープ', 'soup']],
  evening: [['えいがを みました', 'watched a film'], ['ほんを よみました', 'read a book'], ['おんがくを ききました', 'listened to music'], ['ゲームを しました', 'played a game'], ['おふろに はいりました', 'had a bath'], ['てがみを かきました', 'wrote a letter'], ['テレビを みました', 'watched TV'], ['ともだちに でんわを かけました', 'phoned a friend']],
  home: [['ケーキを つくりました', 'made a cake'], ['ほんを よみました', 'read a book'], ['ドラマを みました', 'watched a drama'], ['おりがみを おりました', 'folded some origami'], ['てがみを かきました', 'wrote a letter'], ['しゅくだいを しました', 'did the homework'], ['トランプを しました', 'played cards'], ['スープを つくりました', 'made soup'], ['うたを うたいました', 'sang a song']],
  gift: [['マグカップ', 'a mug'], ['ハンカチ', 'a handkerchief'], ['CD', 'a CD'], ['キーホルダー', 'a keyring'], ['はちうえ', 'a pot plant'], ['ほん', 'a book'], ['ポーチ', 'a small bag'], ['ぬいぐるみ', 'a soft toy'], ['シャツ', 'a shirt'], ['パジャマ', 'some pyjamas']],
  city: [['きょうと', 'Kyoto'], ['おおさか', 'Osaka'], ['なら', 'Nara'], ['よこはま', 'Yokohama'], ['こうべ', 'Kobe'], ['エディンバラ', 'Edinburgh'], ['ヨーク', 'York'], ['ブライトン', 'Brighton'], ['グラスゴー', 'Glasgow'], ['リバプール', 'Liverpool']],
  sight: [['びじゅつかん', 'the art museum'], ['はくぶつかん', 'the museum'], ['マーケット', 'the market'], ['どうぶつえん', 'the zoo'], ['こうえん', 'the park'], ['デパート', 'the department store'], ['げきじょう', 'the theatre'], ['プラネタリウム', 'the planetarium']],
  animal: [['ぞう', 'elephants'], ['ライオン', 'lions'], ['さる', 'monkeys'], ['きりん', 'giraffes'], ['パンダ', 'pandas'], ['とら', 'tigers'], ['へび', 'snakes'], ['とり', 'birds'], ['うま', 'horses'], ['うさぎ', 'rabbits']],
  like: [['えいが', 'films'], ['いぬ', 'dogs'], ['ねこ', 'cats'], ['つり', 'fishing'], ['すもう', 'sumo'], ['オペラ', 'opera'], ['カラオケ', 'karaoke'], ['アニメ', 'anime'], ['りょこう', 'travel'], ['まっちゃ', 'matcha'], ['やさい', 'vegetables'], ['サッカー', 'football'], ['ゴルフ', 'golf'], ['Jポップ', 'J-pop']],
  skill: [['りょうり', 'cooking'], ['え', 'drawing'], ['うた', 'singing'], ['ピアノ', 'the piano'], ['ダンス', 'dancing'], ['テニス', 'tennis'], ['スキー', 'skiing'], ['えいご', 'English']],
};

const JA_PASSAGES = [
  // A day at work.
  { id: 'work', who: 'any',
    pick: { day: 'weekday', h: { clock: [6, 7], min: [0, 30] }, how: 'how', a: 'work', b: 'work', where: [['しょくどうで', 'in the canteen'], ['カフェで', 'in a café'], ['こうえんで', 'in the park'], ['かいぎしつで', 'in the meeting room']], food: 'food', end: { clock: [5, 6, 7], min: [0, 30] }, eve: 'evening' },
    lines: [
      ['{day} {who}{h}に おきました。 {how} かいしゃに いきました。', '{day} {who} got up at {h}. {He} went to work {how}.', [['{He} got up at {h}.', 'h'], ['{He} went to work {how}.', 'how']]],
      ['かいしゃで {a}。 それから {b}。', 'At work {he} {a}. Then {he} {b}.', [['{He} {a} first.', '{He} {b} first.'], ['{He} {b}.', 'b']]],
      { any: [['{where} {food}を たべました。', '{He} ate {food} {where}.', [['{He} ate {food}.', 'food'], ['{He} ate {where}.', 'where']]],
        ['ひるごはんは {food}でした。 とても おいしかったです。', 'Lunch was {food}. It was delicious.', [['Lunch was {food}.', 'food']]]] },
      { maybe: ['とても いそがしかったです。', 'It was very busy.', [['{He} had a busy day.', '{He} had an easy day.']]] },
      ['{end}に うちに かえりました。 よる {eve}。', '{He} went home at {end}. In the evening {he} {eve}.', [['{He} went home at {end}.', 'end'], ['In the evening {he} {eve}.', 'eve']]],
    ] },
  // Shopping for a present.
  { id: 'shopping', who: 'me',
    pick: { rel: [['はは', 'my mother'], ['ちち', 'my father'], ['あね', 'my older sister'], ['いもうと', 'my younger sister'], ['ともだち', 'my friend']], when: [['あした', 'Tomorrow'], ['どようび', 'Saturday'], ['にちようび', 'Sunday']], where: [['デパート', 'the department store'], ['マーケット', 'the market'], ['ぎんざ', 'Ginza'], ['しぶや', 'Shibuya']], dear: [['かばん', 'bag'], ['とけい', 'watch'], ['コート', 'coat'], ['え', 'picture'], ['ワンピース', 'dress']], gift: 'gift', treat: 'sweet', drink: 'drink' },
    lines: [
      ['{when}は {rel}の たんじょうびですから、 {where}に いきました。', "{when} is {rel}'s birthday, so I went to {where}.", [["It's {rel}'s birthday.", 'rel'], ['I went to {where}.', 'where']]],
      ['{dear}は すてきでしたが、 とても たかかったです。', 'The {dear} was lovely, but it was very expensive.', [['The {dear} was expensive.', 'The {dear} was cheap.'], ['I bought the {dear}.', '!']]],
      { any: [['{gift}を かいました。', 'I bought {gift}.', [['I bought {gift}.', 'gift']]], ['プレゼントは {gift}です。', 'The present is {gift}.', [['The present is {gift}.', 'gift']]]] },
      { any: [['それから カフェで {treat}を たべました。', 'Then I ate {treat} in a café.', [['I ate {treat}.', 'treat']]], ['それから カフェで {drink}を のみました。', 'Then I drank {drink} in a café.', [['I drank {drink}.', 'drink']]]] },
      { maybe: ['にもつが ありましたから、 タクシーで かえりました。', 'I had things to carry, so I went home by taxi.', [['I went home by taxi.', 'I went home by bus.']]] },
    ] },
  // A weekend away.
  { id: 'weekend', who: 'any',
    pick: { city: 'city', how: 'trip', comp: 'comp', s1: 'sight', s2: 'sight', w: [['あつかったです', 'hot'], ['さむかったです', 'cold']], food: 'food', gift: 'gift', back: [['にちようびの ごごに', 'on Sunday afternoon'], ['にちようびの よる', 'on Sunday evening'], ['げつようびの あさ', 'on Monday morning']] },
    lines: [
      ['しゅうまつに {who}{comp} {city}に いきました。 {how} いきました。', 'At the weekend {who} went to {city} {comp}. {He} went {how}.', [['{He} went to {city}.', 'city'], ['{He} went {how}.', 'how'], ['{He} went {comp}.', 'comp']]],
      { any: [['どようびに {s1}に いきました。 それから {s2}に いきました。', 'On Saturday {he} went to {s1}. Then {he} went to {s2}.', [['{He} went to {s1} first.', '{He} went to {s2} first.']]],
        ['どようびは とても {w}。 {s1}に いきました。', 'Saturday was very {w}. {He} went to {s1}.', [['It was {w} on Saturday.', 'w'], ['{He} went to {s1}.', 's1']]]] },
      ['ばんごはんは {food}でした。 おいしかったです。', 'Dinner was {food}. It was delicious.', [['Dinner was {food}.', 'food']]],
      { maybe: ['おみやげは {gift}です。', 'The souvenir is {gift}.', [['The souvenir is {gift}.', 'gift']]] },
      ['{back} かえりました。', '{He} came back {back}.', [['{He} came back {back}.', 'back']]],
    ] },
  // A birthday party.
  { id: 'party', who: 'me',
    pick: { day: [['きのう', 'Yesterday'], ['どようび', 'Saturday'], ['にちようび', 'Sunday']], rel: [['はは', 'my mother'], ['あに', 'my older brother'], ['あね', 'my older sister'], ['ともだち', 'my friend'], ['おとうと', 'my younger brother']], where: [['うちで', 'at home'], ['レストランで', 'in a restaurant'], ['こうえんで', 'in the park'], ['きっさてんで', 'in a coffee shop']], gift: 'gift', food: 'food', act: [['うたを うたいました', 'sang songs'], ['ダンスを しました', 'danced'], ['カラオケを しました', 'did karaoke'], ['ゲームを しました', 'played games'], ['トランプを しました', 'played cards']], end: { clock: [9, 10, 11], min: [0, 30] } },
    lines: [
      ['{day}は {rel}の たんじょうびでした。 {where} パーティーを しました。', "{day} was {rel}'s birthday. We had a party {where}.", [["It was {rel}'s birthday.", 'rel'], ['The party was {where}.', 'where']]],
      { any: [['わたしは {rel}に {gift}を あげました。', 'I gave {rel} {gift}.', [['I gave {rel} {gift}.', 'gift']]], ['プレゼントは {gift}でした。', 'The present was {gift}.', [['The present was {gift}.', 'gift']]]] },
      ['{food}と ケーキを たべました。', 'We ate {food} and cake.', [['We ate {food}.', 'food']]],
      ['それから みなさんと {act}。', 'Then we all {act}.', [['We {act}.', 'act']]],
      ['パーティーは {end}に おわりました。 とても たのしかったです。', 'The party finished at {end}. It was great fun.', [['The party finished at {end}.', 'end'], ['The party was fun.', 'The party was boring.']]],
    ] },
  // A rainy day.
  { id: 'rain', who: 'any',
    pick: { place: [['こうえん', 'the park'], ['うみ', 'the seaside'], ['やま', 'the mountains'], ['どうぶつえん', 'the zoo'], ['ゆうえんち', 'the amusement park']], a: 'home', b: 'home', food: 'food', drink: 'hot', h: { clock: [9, 10, 11], min: [0, 30] } },
    lines: [
      ['きょうは あめですから、 {who}{place}に いきませんでした。', "It's raining today, so {who} didn't go to {place}.", [["It's raining today.", "It's sunny today."], ['{He} went to {place}.', '!']]],
      ['うちで {a}。 それから {b}。', 'At home {he} {a}. Then {he} {b}.', [['{He} {a}.', 'a'], ['{He} {b}.', 'b']]],
      { any: [['ばんごはんは {food}でした。', 'Dinner was {food}.', [['Dinner was {food}.', 'food']]], ['さむかったですから、 {drink}を のみました。', 'It was cold, so {he} drank {drink}.', [['{He} drank {drink}.', 'drink'], ['It was cold.', 'It was hot.']]]] },
      ['{h}に ねました。 あした {place}に いきます。', "{He} went to bed at {h}. {He}'ll go to {place} tomorrow.", [['{He} went to bed at {h}.', 'h'], ["{He}'ll go to {place} tomorrow.", 'place']]],
    ] },
  // Someone you know: a portrait.
  { id: 'portrait', who: 'other',
    pick: { city: 'city', job: '@jobs', like: 'like', dislike: 'like', skill: 'skill', bad: 'skill', hobby: [['つり', 'fishing'], ['しゃしん', 'photography'], ['ガーデニング', 'gardening'], ['やまのぼり', 'mountain climbing'], ['サイクリング', 'cycling'], ['どくしょ', 'reading'], ['りょうり', 'cooking']], morn: [['ジョギングを します', 'goes jogging'], ['しんぶんを よみます', 'reads the newspaper'], ['およぎます', 'swims'], ['コーヒーを のみます', 'drinks coffee'], ['バスで かいしゃに いきます', 'goes to work by bus']], char: [['しんせつ', 'kind'], ['げんき', 'energetic'], ['しずか', 'quiet'], ['いそがしい', 'busy'], ['おもしろい', 'interesting']] },
    lines: [
      ['{who}{city}に すんでいます。 {job}です。', "{who} lives in {city}. {He}'s {job}.", [['{He} lives in {city}.', 'city'], ["{He}'s {job}.", 'job']]],
      { any: [['まいあさ {morn}。', 'Every morning {he} {morn}.', [['Every morning {he} {morn}.', 'morn']]], ['しゅみは {hobby}です。', '{His} hobby is {hobby}.', [['{His} hobby is {hobby}.', 'hobby']]]] },
      ['{like}が すきですが、 {dislike}が きらいです。', '{He} likes {like}, but dislikes {dislike}.', [['{He} likes {like}.', '{He} likes {dislike}.']]],
      { any: [['{skill}が とても じょうずです。', "{He}'s very good at {skill}.", [["{He}'s good at {skill}.", 'skill']]], ['{skill}が じょうずですが、 {bad}が へたです。', "{He}'s good at {skill}, but bad at {bad}.", [["{He}'s good at {skill}.", "{He}'s good at {bad}."]]]] },
      { maybe: ['とても {char}です。', "{He}'s very {char}.", [["{He}'s {char}.", 'char']]] },
    ] },
  // Plans for a trip.
  { id: 'plans', who: 'any',
    pick: { when: [['らいねん', 'Next year'], ['らいげつ', 'Next month'], ['クリスマスに', 'At Christmas'], ['なつに', 'In summer']], land: [['スペイン', 'Spain', { lang: ['スペインご', 'Spanish'] }], ['イタリア', 'Italy', { lang: ['イタリアご', 'Italian'] }], ['フランス', 'France', { lang: ['フランスご', 'French'] }], ['かんこく', 'Korea', { lang: ['かんこくご', 'Korean'] }], ['タイ', 'Thailand', { lang: ['タイご', 'Thai'] }], ['ドイツ', 'Germany', { lang: ['ドイツご', 'German'] }], ['にほん', 'Japan', { lang: ['にほんご', 'Japanese'] }], ['ちゅうごく', 'China', { lang: ['ちゅうごくご', 'Chinese'] }]], comp: 'comp', s: 'sight', buy: [['おみやげ', 'souvenirs'], ['くつ', 'shoes'], ['ふく', 'clothes'], ['おかし', 'sweets'], ['え', 'a picture']], h: { clock: [7, 8, 9], min: [0, 30] } },
    lines: [
      ['{when} {who}{comp} {land}に いきます。', '{when} {who} {is} going to {land} {comp}.', [['{He} {is} going to {land}.', 'land'], ['{He} {is} going {comp}.', 'comp']]],
      { any: [['ひこうきの チケットを もう かいました。', '{He} {have|has} already bought the plane tickets.', [['{He} {have|has} the tickets already.', '{He} still {need|needs} to buy the tickets.']]], ['ひこうきは あさ {h}です。', 'The plane is at {h} in the morning.', [['The plane is at {h}.', 'h']]]] },
      ['{s}に いきます。 {buy}を かいます。', "{He}'ll go to {s}. {He}'ll buy {buy}.", [["{He}'ll go to {s}.", 's'], ["{He}'ll buy {buy}.", 'buy']]],
      { any: [['{land.lang}が すこし わかります。', '{He} {understand|understands} a little {land.lang}.', [['{He} {understand|understands} a little {land.lang}.', '{He} {understand|understands} {land.lang} very well.']]], ['{land.lang}が わかりませんから、 まいにち べんきょうします。', "{He} {don't|doesn't} understand {land.lang}, so {he} {study|studies} every day.", [['{He} {study|studies} {land.lang} every day.', '{He} {study|studies} {land.lang} once a week.']]]] },
    ] },
  // The zoo.
  { id: 'zoo', who: 'any',
    pick: { day: [['どようびに', 'On Saturday'], ['にちようびに', 'On Sunday'], ['きのう', 'Yesterday']], how: 'how', comp: 'comp', a: 'animal', b: 'animal', c: 'animal', d: 'animal', sweet: 'sweet', toy: [['ぬいぐるみ', 'a soft toy'], ['キーホルダー', 'a keyring'], ['カレンダー', 'a calendar'], ['ぼうし', 'a hat'], ['シール', 'some stickers']] },
    lines: [
      ['{day} {who}{comp} どうぶつえんに いきました。 {how} いきました。', '{day} {who} went to the zoo {comp}. {He} went {how}.', [['{He} went {comp}.', 'comp'], ['{He} went {how}.', 'how']]],
      ['{a}と {b}を みました。 {b}は とても かわいかったです。', '{He} saw {a} and {b}. The {b} were very cute.', [['{He} saw {a}.', 'a'], ['The {b} were cute.', 'The {a} were cute.']]],
      { any: [['{c}が きらいですから、 みませんでした。', "{He} {dislike|dislikes} {c}, so {he} didn't look at them.", [['{He} {dislike|dislikes} {c}.', 'c'], ['{He} looked at the {c}.', '!']]], ['{c}が だいすきですから、 しゃしんを たくさん とりました。', '{He} {love|loves} {c}, so {he} took a lot of photos.', [['{He} {love|loves} {c}.', 'c'], ['{He} took a lot of photos.', '{He} took only one photo.']]]] },
      { any: [['それから {sweet}を たべました。', 'Then {he} ate {sweet}.', [['{He} ate {sweet}.', 'sweet']]], ['おみやげに {toy}を かいました。', 'As a souvenir {he} bought {toy}.', [['{He} bought {toy}.', 'toy']]]] },
    ] },
  // Not well.
  { id: 'ill', who: 'any',
    pick: { h: { clock: [9, 10, 11], min: [0, 30] }, drink: 'hot', ev: [['コンサート', 'a concert'], ['かいぎ', 'a meeting'], ['パーティー', 'a party'], ['にほんごの クラス', 'a Japanese class'], ['テスト', 'a test']], see: [['ドラマ', 'a drama'], ['えいが', 'a film'], ['アニメ', 'an anime'], ['ニュース', 'the news']], bed: { clock: [8, 9], min: [0, 30] } },
    lines: [
      ['きょう {who}びょうきですから、 かいしゃを やすみました。', '{who} {is} ill today, so {he} took the day off work.', [['{He} {is} ill.', '{He} {is} very well.'], ['{He} went to work.', '!']]],
      ['{h}に びょういんに いきました。 それから くすりを のみました。', '{He} went to the hospital at {h}. Then {he} took some medicine.', [['{He} went to the hospital at {h}.', 'h']]],
      { any: [['うちで {see}を みました。', 'At home {he} watched {see}.', [['{He} watched {see}.', 'see']]], ['さむいですから、 {drink}を のみます。', "It's cold, so {he}'ll drink {drink}.", [["{He}'ll drink {drink}.", 'drink']]]] },
      ['あした {ev}が ありますが、 いきません。', "There's {ev} tomorrow, but {he} won't go.", [["There's {ev} tomorrow.", 'ev'], ["{He}'ll go to it tomorrow.", '!']]],
      ['こんばん {bed}に ねます。', "{He}'ll go to bed at {bed} tonight.", [["{He}'ll go to bed at {bed}.", 'bed']]],
    ] },
  // Where I live.
  { id: 'town', who: 'me',
    pick: { how: [['ちいさいですが、 にぎやかです', 'small but lively'], ['ふるいですが、 とても きれいです', 'old but very beautiful'], ['おおきいですが、 しずかです', 'big but quiet'], ['あたらしいですが、 つまらないです', 'new but boring']], food: 'food', s: [['びじゅつかん', 'an art museum'], ['どうぶつえん', 'a zoo'], ['としょかん', 'a library'], ['プール', 'a pool'], ['げきじょう', 'a theatre'], ['ゆうえんち', 'an amusement park']], sw: [['あたらしいです', 'new'], ['ゆうめいです', 'famous'], ['おおきいです', 'big']], season: [['はる', 'spring'], ['なつ', 'summer'], ['あき', 'autumn'], ['ふゆ', 'winter']], rail: [['でんしゃ', 'trains'], ['バス', 'buses'], ['ちかてつ', 'underground trains']], hob: [['じてんしゃで こうえんに いきます', 'go to the park by bike'], ['マーケットで やさいを かいます', 'buy vegetables at the market'], ['カフェで ともだちに あいます', 'meet a friend in a café'], ['パブで ビールを のみます', 'drink beer in the pub']] },
    lines: [
      ['わたしの まちは {how}。', 'My town is {how}.', [['The town is {how}.', 'how']]],
      ['{s}が あります。 とても {sw}。', "There's {s}. It's very {sw}.", [["There's {s}.", 's'], ["It's {sw}.", 'sw']]],
      { any: [['{food}が ゆうめいです。', "It's famous for {food}.", [["It's famous for {food}.", 'food']]], ['{season}に まつりが あります。', "There's a festival in {season}.", [['The festival is in {season}.', 'season']]]] },
      { any: [['{rail}が べんりですから、 くるまを つかいません。', "The {rail} are convenient, so I don't use a car.", [['The {rail} are convenient.', 'rail'], ['I go everywhere by car.', '!']]], ['しゅうまつに よく {hob}。', 'At weekends I often {hob}.', [['At weekends I often {hob}.', 'hob']]]] },
    ] },
  // A postcard.
  { id: 'postcard', who: 'me',
    pick: { to: '@names', city: 'city', w: [['さむいです', 'cold'], ['あついです', 'hot']], food: 'food', s1: 'sight', s2: 'sight', gift: 'gift', back: [['かようび', 'Tuesday'], ['もくようび', 'Thursday'], ['どようび', 'Saturday']], comp: 'comp' },
    lines: [
      ['{to}、 おげんきですか。 わたしは いま {city}です。', "{to}, how are you? I'm in {city} now.", [["I'm in {city}.", 'city']]],
      { any: [['きょうは とても {w}。', "It's very {w} today.", [["It's {w} today.", 'w']]], ['{comp} きました。', 'I came {comp}.', [['I came {comp}.', 'comp']]]] },
      ['きのう {food}を たべました。 とても おいしかったです。', 'Yesterday I ate {food}. It was really delicious.', [['Yesterday I ate {food}.', 'food']]],
      ['けさ {s1}に いきました。 あした {s2}に いきます。', "This morning I went to {s1}. Tomorrow I'm going to {s2}.", [["I'm going to {s2} tomorrow.", "I'm going to {s1} tomorrow."]]],
      { any: [['おみやげを かいました。 {gift}です。', "I bought you a souvenir. It's {gift}.", [['The souvenir is {gift}.', 'gift']]], ['{back}に かえります。 じゃあ また こんど。', "I'm coming home on {back}. See you then.", [["I'm coming home on {back}.", 'back']]]] },
    ] },
  // An evening that didn't go to plan.
  { id: 'evening', who: 'any',
    pick: { comp: 'comp', show: [['コンサート', 'a concert'], ['ミュージカル', 'a musical'], ['オペラ', 'the opera'], ['おしばい', 'a play'], ['バレエ', 'the ballet'], ['ファッションショー', 'a fashion show']], start: { clock: [6, 7], min: [0, 30] }, bad: [['カメラを わすれました', 'forgot {his} camera'], ['さいふを わすれました', 'forgot {his} wallet'], ['けいたいを わすれました', 'forgot {his} phone'], ['かさを わすれました', 'forgot {his} umbrella']], op: [['おもしろかったです', 'interesting'], ['つまらなかったです', 'boring'], ['ながかったです', 'long']], food: 'food', back: [['タクシーで', 'by taxi'], ['バスで', 'by bus'], ['あるいて', 'on foot']] },
    lines: [
      ['きのう {who}{comp} {show}に いきました。', 'Yesterday {who} went to {show} {comp}.', [['{He} went to {show}.', 'show'], ['{He} went {comp}.', 'comp']]],
      ['{start}からでしたが、 {bad}。', 'It started at {start}, but {he} {bad}.', [['It started at {start}.', 'start'], ['{He} {bad}.', 'bad']]],
      ['とても {op}。', 'It was very {op}.', [['It was {op}.', 'op']]],
      ['それから {food}を たべました。 {back} かえりました。', 'After that {he} ate {food}. {He} went home {back}.', [['{He} ate {food}.', 'food'], ['{He} went home {back}.', 'back']]],
    ] },
  // The Japanese class.
  { id: 'class', who: 'me',
    pick: { day: 'weekday', start: { clock: [6], min: [0, 30] }, end: { clock: [8], min: [0, 30] }, sub: [['かんじ', 'Kanji'], ['カタカナ', 'Katakana'], ['にほんご', 'Japanese']], hw: [['しました', 'did'], ['わすれました', 'forgot']], teach: [['しんせつ', 'kind'], ['げんき', 'energetic'], ['おもしろい', 'interesting']], aft: [['パブで ビールを のみました', 'drank beer in the pub'], ['カフェで こうちゃを のみました', 'drank black tea in a café'], ['レストランで ラーメンを たべました', 'ate ramen in a restaurant']], next: [['テスト', 'a test'], ['かんじの テスト', 'a kanji test'], ['パーティー', 'a party']] },
    lines: [
      ['{day} にほんごの クラスが ありました。 {start}から {end}まででした。', '{day} there was a Japanese class. It was from {start} to {end}.', [['The class started at {start}.', 'start'], ['The class finished at {end}.', 'end']]],
      ['しゅくだいを {hw}。', 'I {hw} the homework.', [['I {hw} the homework.', 'hw']]],
      ['{sub}は むずかしいですが、 たのしいです。', '{sub} is difficult, but fun.', [['{sub} is difficult.', '{sub} is easy.'], ['{sub} is fun.', '{sub} is boring.']]],
      { any: [['せんせいは とても {teach}です。', 'The teacher is very {teach}.', [['The teacher is {teach}.', 'teach']]], ['らいしゅう {next}が あります。', "There's {next} next week.", [["There's {next} next week.", 'next']]]] },
      ['それから ともだちと {aft}。', 'Then a friend and I {aft}.', [['A friend and I {aft}.', 'aft']]],
    ] },
];
