// Word groups for the new navigation (10 Dec 2026, stage 1 of the
// navigation revamp - see the drill map). Eight sections, 42 groups, every
// taught word in exactly one group. Sorted by hand from the course words;
// the list of words in each group is the recipe. A word joins a group by
// being listed here: on load it gets a grp-<key> tag, and each group is a
// tag-query Group (show: 'nav', so it stays off the old Groups pill).
// Loads straight after vocab.js, before the core reads the groups.
window.JP_NAV_SECTIONS = [
  { title: "Talking", groups: [
    { key: "hello", label: "Hellos and goodbyes", words: [
      "こんにちは|Hello", "こんばんは|Good evening", "おはようございます|Good morning", "おやすみなさい|Good night", "さようなら|Goodbye", "ただいま|I'm home",
      "いってきます|I'm off (leaving home)", "いってらっしゃい|Take care (to someone leaving)", "おかえりなさい|Welcome home", "はじめまして|Nice to meet you", "よろしくおねがいします|Nice to meet you / please treat me well", "どうぞよろしくおねがいします|I look forward to working with you",
      "またあした|See you tomorrow", "こちらこそ|likewise (me too)", "いらっしゃい|welcome! (to my home)", "おじゃまします|sorry to intrude (said entering a home)", "そろそろ しつれいします|I should be going (politely leaving)", "また いらっしゃって ください|please come again",
      "じゃあ また こんど|another time, then", "ひっこしの ごあいさつです|a hello gift - I've just moved in",
    ] },
    { key: "greet", label: "Polite phrases and replies", words: [
      "いただきます|(said before eating)", "わかりますか|Do you understand?", "すみません|Excuse me / sorry", "わかりません|I don't understand", "いいえ|No / not at all", "いいえ、わかりません|No, I don't understand",
      "もういちどおねがいします|Once more please", "おねがいします|Please", "ください|Please give me", "ゆっくりいってください|Please speak slowly", "ちょっとまってください|Please wait", "ありがとうございます|Thank you",
      "ごちそうさまでした|Thank you for the meal (after eating)", "ありがとうございました|Thank you very much", "ちがいます|That's wrong / That's different", "すばらしい|Wonderful / splendid", "はい、わかります|Yes, I understand", "どういたしまして|You're welcome",
      "いっしょに|together", "ええ|yes (softer than はい)", "ちょっと|a little", "〜は ちょっと…|…is a bit… (polite no)", "いいですね|that sounds good", "いいですよ|that's fine (agreeing)",
      "わかりました|understood / OK", "じゃあ|well then / in that case", "どうですか|how about …? / how is …?", "よかったですね|that's nice! / good for you", "これから よろしく おねがいします|I look forward to knowing you (new neighbours)", "これ、おみやげです|this is a souvenir (for you)",
      "どうぞ おあがりください|please come in (step up inside)", "〜は いかがですか|would you like …? (polite offer)", "じゃ|well then", "いかがですか|would you like …? (offering)", "けっこうです|no, thank you (I'm fine)", "もう ひとつ|another one",
      "ざんねんですが|it's a shame, but... (turning something down)", "こんど|next time", "どうぞ|please / go ahead",
    ] },
    { key: "ask", label: "Question words", words: [
      "いくら|how much", "いつ|when", "どこ|where", "だれ|who", "なん|what (before です/だ, or counters like 何時)",
      "なに|what (elsewhere — before を/が, standalone)", "どうして|why", "どう|how", "どれ|which one (of three or more)", "どんな|what kind of", "なにも|nothing (+ negative verb)",
      "だれにも|to nobody (+ negative verb)",
    ] },
    { key: "point", label: "This, that and where", words: [
      "ここ|here", "あそこ|over there", "そこ|there", "あの|that … (over there) — before a noun", "この|this … — before a noun", "ところ|place",
      "これ|this (one)", "となり|next to (〜のとなり)", "ちかく|near / nearby (〜のちかく)",
    ] },
    { key: "sure", label: "How much and how sure", words: [
      "とても|very", "だいたい|mostly, roughly", "とくに|especially, in particular", "たぶん|maybe / probably", "すこし|a little", "たくさん|a lot",
    ] },
    { key: "often", label: "How often", words: [
      "ときどき|sometimes", "いつも|always", "よく|often / well (よく わかります)", "あまり|not very / not much / not often (+ negative)", "ぜんぜん|never / not at all (+ negative verb)", "まいばん|every evening",
    ] },
    { key: "join", label: "Joining sentences", words: [
      "それから|and then / after that", "そして|and / and also", "〜が|but (〜ですが、〜です)", "〜から|so, because (after です / ます)",
    ] },
  ] },
  { title: "Time", groups: [
    { key: "tod", label: "Time of day", words: [
      "から|from", "まで|until", "に|at", "ごろ|about / around (used with times)", "ごぜん|AM / morning (before noon)", "ごご|PM / afternoon (after noon)",
      "いま|now", "ふん|minutes", "じかん|hours / time", "あさ|morning", "ひる|midday / noon", "ばん|evening",
      "よる|evening / night", "けさ|this morning", "こんばん|tonight / this evening",
    ] },
    { key: "dwy", label: "Days, weeks and years", words: [
      "きょう|today", "あした|tomorrow", "きのう|yesterday", "つぎ|next", "まいにち|every day", "おととい|the day before yesterday",
      "あさって|the day after tomorrow", "せんしゅう|last week", "こんしゅう|this week", "らいしゅう|next week", "しゅうまつ|weekend", "せんげつ|last month",
      "こんげつ|this month", "らいげつ|next month", "きょねん|last year", "ことし|this year", "らいねん|next year", "まいあさ|every morning",
      "やすみのひ|day off", "まいしゅう|every week", "まいつき|every month", "まいとし|every year", "しゅう|week", "つき|month (also: the moon)",
      "とし|year", "ひ|day", "こんしゅうまつ|this weekend",
    ] },
    { key: "wkmo", label: "Days of the week and months", words: [
      "げつようび|Monday", "かようび|Tuesday", "すいようび|Wednesday", "もくようび|Thursday", "きんようび|Friday", "どようび|Saturday",
      "にちようび|Sunday", "いちがつ|January", "にがつ|February", "さんがつ|March", "しがつ|April", "ごがつ|May",
      "ろくがつ|June", "しちがつ|July", "はちがつ|August", "くがつ|September", "じゅうがつ|October", "じゅういちがつ|November",
      "じゅうにがつ|December",
    ] },
    { key: "dates", label: "Dates", words: [
      "ついたち|1st", "ふつか|2nd", "みっか|3rd", "よっか|4th", "いつか|5th", "むいか|6th",
      "なのか|7th", "ようか|8th", "ここのか|9th", "とおか|10th", "じゅういちにち|11th", "じゅうににち|12th",
      "じゅうさんにち|13th", "じゅうよっか|14th", "じゅうごにち|15th", "じゅうろくにち|16th", "じゅうしちにち|17th", "じゅうはちにち|18th",
      "じゅうくにち|19th", "はつか|20th", "にじゅういちにち|21st", "にじゅうににち|22nd", "にじゅうさんにち|23rd", "にじゅうよっか|24th",
      "にじゅうごにち|25th", "にじゅうろくにち|26th", "にじゅうしちにち|27th", "にじゅうはちにち|28th", "にじゅうくにち|29th", "さんじゅうにち|30th",
      "さんじゅういちにち|31st",
    ] },
    { key: "already", label: "Already and not yet", words: [
      "もう|already / (not) yet (+ ました)", "まだ|not yet / still (いいえ、まだです)", "これから|from now / (just) about to", "あとで|later",
    ] },
  ] },
  { title: "People", groups: [
    { key: "family", label: "Family", words: [
      "おとうさん|father (someone else's)", "おかあさん|mother (someone else's)", "おにいさん|older brother (someone else's)", "おねえさん|older sister (someone else's)", "おとうと|my younger brother", "いもうと|my younger sister",
      "おじいさん|grandfather (someone else's)", "おばあさん|grandmother (someone else's)", "ちち|my father", "はは|my mother", "あに|my older brother", "あね|my older sister",
      "そふ|my grandfather", "そぼ|my grandmother", "しゅじん|my husband (traditional)", "おっと|my husband (neutral)", "かない|my wife (traditional)", "つま|my wife (neutral)",
      "むすこ|my son", "むすめ|my daughter", "おとうとさん|younger brother (someone else's)", "いもうとさん|younger sister (someone else's)", "ごしゅじん|husband (someone else's)", "おくさん|wife (someone else's)",
      "むすこさん|son (someone else's)", "むすめさん|daughter (someone else's)", "かぞく|family",
    ] },
    { key: "people", label: "People and friends", words: [
      "ともだち|Friend", "〜ちゃん|friendly name ending (children, close friends)", "どうりょう|colleague", "かのじょ|girlfriend / she", "じょうし|boss", "みなさん|everyone",
      "ひと|person", "おとこのこ|boy", "おとこのひと|man", "にほんじん|Japanese (person)", "あなた|you", "て|hand",
    ] },
    { key: "jobs", label: "Jobs", words: [
      "かいけいし|accountant", "ぎんこういん|banker", "こうむいん|civil servant", "かいしゃいん|company employee", "デザイナー|designer", "いしゃ|doctor",
      "エンジニア|engineer", "べんごし|lawyer", "けんきゅうしゃ|researcher", "ひしょ|secretary", "しゃいん|staff member / employee", "がくせい|student",
      "きょうし|teacher (formal)", "せんせい|teacher / instructor", "じむいん|office worker (clerical)", "ぼくし|minister / pastor (Protestant)", "しんぷ|priest (Catholic)", "てんいん|shop assistant",
      "はなや|florist / flower shop", "けんちくし|architect", "ぜいりし|tax accountant", "かんごし|nurse", "まんがか|manga artist", "がか|painter (artist)",
      "けいさつかん|police officer", "けいびいん|security guard", "やくざいし|pharmacist", "ほいくし|nursery teacher", "おんがくか|musician",
    ] },
  ] },
  { title: "Food and drink", groups: [
    { key: "meals", label: "Meals and dishes", words: [
      "あさごはん|breakfast", "ばんごはん|dinner", "ひるごはん|lunch", "ごはん|rice / meal", "パン|bread", "シリアル|cereal",
      "トースト|toast", "ピザ|pizza", "サンドイッチ|sandwich", "パスタ|pasta", "カレー|curry", "ステーキ|steak",
      "オムレツ|omelette", "スープ|soup", "たまごサンド|egg sandwich", "ツナサンド|tuna sandwich", "ハムサンド|ham sandwich", "スパゲッティ|spaghetti",
      "ハンバーガー|hamburger", "コロッケ|croquette", "バイキング|all-you-can-eat buffet", "モーニングサービス|breakfast set (at a café)", "たべもの|food", "ラーメン|ramen",
      "そば|soba noodles", "すし|sushi", "てんぷら|tempura", "うどん|udon noodles", "ぎょうざ|gyoza / dumplings", "おにぎり|onigiri / rice ball",
      "やきとり|yakitori (grilled chicken skewers)", "サラダ|salad", "フライドポテト|french fries", "のりまき|rolled sushi",
    ] },
    { key: "ingred", label: "Ingredients", words: [
      "かい|shellfish",
      "にく|meat", "しょうゆ|soy sauce", "とうふ|tofu", "たまご|egg", "やさい|vegetables", "さかな|fish",
      "みそ|miso", "とんこつ|tonkotsu (pork-bone broth)", "しお|salt", "こしょう|pepper", "こおり|ice", "ぎゅうにく|beef",
      "とりにく|chicken (meat)", "ぶたにく|pork", "えび|shrimp / prawn", "いか|squid", "たこ|octopus", "なっとう|natto (fermented soybeans)",
    ] },
    { key: "sweets", label: "Fruit, sweets and snacks", words: [
      "チョコレート|chocolate", "チョコ|chocolate (short for チョコレート)", "マシュマロ|marshmallow", "おかし|sweets / snacks", "ケーキ|cake", "マカロン|macaron",
      "ビスケット|biscuit", "ドーナッツ|doughnut", "アイスクリーム|ice cream", "どらやき|dorayaki (pancakes with sweet bean filling)", "シュークリーム|cream puff", "ソフトクリーム|soft-serve ice cream",
      "ショートケーキ|strawberry sponge cake", "ポテトチップス|crisps", "りんご|apple", "バナナ|banana", "くだもの|fruit", "すいか|watermelon",
      "ぶどう|grapes", "ヨーグルト|yoghurt", "パンケーキ|pancake",
    ] },
    { key: "drinks", label: "Drinks", words: [
      "コーヒー|coffee", "みず|water", "おさけ|alcohol", "ビール|beer", "ワイン|wine", "ジュース|juice",
      "スポーツドリンク|sports drink", "にほんちゃ|Japanese tea", "こうちゃ|black tea", "ぎゅうにゅう|milk", "のみもの|drinks / beverages", "アイスコーヒー|iced coffee",
      "もう いっぱい|another cup / glass", "まっちゃ|matcha (powdered green tea)", "ハーブティー|herbal tea", "おちゃ|green tea",
    ] },
    { key: "table", label: "At the table", words: [
      "マグカップ|mug", "ラップ|cling film", "カップ|cup", "グラス|glass (for drinking)", "コースター|coaster", "おさら|plate",
      "ナイフ|knife", "はし|chopsticks", "フォーク|fork", "スプーン|spoon", "トング|tongs", "はしおき|chopstick rest",
      "コップ|glass / tumbler", "ほうちょう|kitchen knife", "ピザカッター|pizza cutter", "ペットボトル|plastic drinks bottle",
    ] },
  ] },
  { title: "Things", groups: [
    { key: "clothes", label: "Clothes", words: [
      "とけい|watch / clock", "ぼうし|hat", "ジーンズ|jeans", "ネクタイ|necktie", "くつ|shoes", "ふく|clothes",
      "ハンカチ|handkerchief", "シャツ|shirt", "コート|coat", "くつした|socks", "パジャマ|pyjamas", "ベルト|belt",
      "パーカー|hoodie", "ワンピース|dress", "ワイシャツ|dress shirt",
    ] },
    { key: "study", label: "Study and stationery", words: [
      "ボールペン|ballpoint pen", "ほん|book", "めいし|business card", "カード|card", "じしょ|dictionary", "れきし|history",
      "ざっし|magazine", "シャープペンシル|mechanical pencil", "しんぶん|newspaper", "ノート|notebook", "ペン|pen", "えんぴつ|pencil",
      "てちょう|pocket notebook", "テープ|tape", "にほんごのじゅぎょう|Japanese language class", "しゅくだい|homework", "てがみ|letter", "レポート|report",
      "べんきょう|study", "ぶんぼうぐ|stationery", "ふうとう|envelope", "カレンダー|calendar", "ほんやく|translation (written)", "つうやく|interpreting / an interpreter (spoken)",
      "ゴム|rubber", "ふで|calligraphy brush", "シャーペン|mechanical pencil", "かみ|paper", "メモ|note / memo", "でんごん|message (left for someone)",
      "パンチ|hole punch", "セロテープ|sticky tape", "けしゴム|eraser", "カンニング|cheating (in an exam)", "ホッチキス|stapler", "アンケート|survey / questionnaire",
      "テスト|test", "しけん|exam", "クラス|class", "はがき|postcard", "じ|handwriting, written characters", "カタカナ|katakana",
      "かんじ|kanji (Chinese characters)", "はさみ|scissors", "ローマじ|romaji (Japanese in the Roman alphabet)", "〜かた|how to... (after a verb: よみかた)", "よみかた|how to read; the reading (of a word)", "かきかた|how to write", "つかいかた|how to use", "つくりかた|how to make", "おりかた|how to fold",
    ] },
    { key: "tech", label: "Tech and gadgets", words: [
      "コンピューター|computer", "けいたい|mobile phone", "ラジオ|radio", "テレビ|television", "Eメール|email", "しゃしん|photograph / photography",
      "メール|email", "セルフィー|selfie", "ビデオ|video", "でんわ|telephone / phone call", "バッテリー|battery", "CD|CD",
      "パソコン|computer / laptop", "タブレット|tablet", "ロボット|robot", "コンセント|socket", "カメラ|camera", "スマホ|smartphone",
    ] },
    { key: "house", label: "Around the house", words: [
      "いす|chair", "つくえ|desk", "かい|floor / storey", "うち|home / house",
      "へや|room", "かいだん|stairs", "トイレ|toilet", "ごみばこ|rubbish bin", 
      "いえ|house / home", "れいぞうこ|fridge", "せんぷうき|electric fan", "おふろ|bath", "いま|living room", "だいどころ|kitchen",
      "にわ|garden", "ふろば|bathroom (with the bath)", "しんしつ|bedroom", "せっけん|soap", "はちうえ|potted plant", "マンション|block of flats / a flat",
      "たてもの|building", "ビル|building (office block)", "りょう|dormitory, company housing", "まど|window", "エアコン|air conditioner", "ベッド|bed",
      "タオル|towel", "レンジ|microwave (reheat mode)", "こたつ|kotatsu (a low table with a heater under it)", "たたみ|tatami (straw mat)",
    ] },
    { key: "gifts", label: "Gifts and souvenirs", words: [
      "プレゼント|present / gift", "キーホルダー|keyring", "ぬいぐるみ|soft toy", "スマホケース|phone case", "ポーチ|pouch / small bag", "え|picture / painting",
      "にんぎょう|doll", "おきもの|ornament", "きく|chrysanthemum", "ろうそく|candle", "エコバッグ|reusable shopping bag", "ビニールぶくろ|plastic bag",
      "シール|sticker", "トランプ|playing cards", "ケース|case (a phone case)", "おみやげ|souvenir",
    ] },
    { key: "travel", label: "Travel things", words: [
      "かばん|bag", "かぎ|key", "ちず|map", "さいふ|purse / wallet", "かさ|umbrella", "おかね|money",
      "チケット|ticket", "くすり|medicine", "にもつ|luggage", "パスポート|passport", "きっぷ|ticket", "クレジットカード|credit card",
    ] },
  ] },
  { title: "Places", groups: [
    { key: "shops", label: "Shops and services", words: [
      "じどうはんばいき|vending machine",
      "うりば|sales counter / department", "ぎんこう|bank", "ほんや|bookshop", "カメラや|camera shop", "コンビニ|convenience store", "デパート|department store",
      "びょういん|hospital", "ゆうびんきょく|post office", "スーパー|supermarket", "マーケット|market", "キオスク|kiosk (station shop)", "ガソリンスタンド|petrol station",
      "コインランドリー|coin laundry / laundromat", "よやく|reservation", "げんきん|cash",
    ] },
    { key: "out", label: "Going out", words: [
      "ゆうえんち|amusement park", "びじゅつかん|art museum", "バレエ|ballet", "きっさてん|café", "えいがかん|cinema", "ジム|gym",
      "ミュージカル|musical", "オペラ|opera", "こうえん|park", "おしばい|play (theatre)", "プール|pool", "レストラン|restaurant",
      "ロックコンサート|rock concert", "いなか|countryside", "カフェ|café", "パブ|pub", "バー|bar", "クラブ|club (nightclub)",
      "きょうかい|church", "どうぶつえん|zoo", "ねこカフェ|cat café", "はくぶつかん|museum", "プラネタリウム|planetarium", "まち|town",
    ] },
    { key: "schoolwork", label: "School and work", words: [
      "しょくどう|canteen / cafeteria", "きょうしつ|classroom", "かいぎしつ|meeting room", "じむしょ|office", "オフィス|office (loanword)", "うけつけ|reception",
      "かいしゃ|company / office", "としょかん|library", "がっこう|school", "だいがく|university", "ロビー|lobby",
    ] },
    { key: "transport", label: "Getting around", words: [
      "エスカレーター|escalator",
      "エレベーター|elevator / lift",
      "ひこうき|airplane", "じてんしゃ|bicycle", "ふね|boat / ship", "バス|bus", "くるま|car", "ヘリコプター|helicopter",
      "バイク|motorbike (casual)", "オートバイ|motorbike (formal)", "あるいて|on foot", "ちかてつ|subway", "タクシー|taxi", "でんしゃ|train",
      "トラック|truck", "バスてい|bus stop", "えき|station", "しんかんせん|bullet train", "かいさつ|ticket gates", "きっぷうりば|ticket office / ticket machines",
      "ベビーカー|pushchair", "のりもの|vehicle, something to ride", "せんすいかん|submarine", "いりぐち|entrance", "でぐち|exit",
    ] },
    { key: "countries", label: "Countries and languages", words: [
      "オーストラリア|Australia", "ブラジル|Brazil", "カナダ|Canada", "ちゅうごく|China", "エジプト|Egypt", "フランス|France",
      "ドイツ|Germany", "インド|India", "インドネシア|Indonesia", "イラン|Iran", "イタリア|Italy", "にほん|Japan",
      "かんこく|Korea", "マレーシア|Malaysia", "メキシコ|Mexico", "フィリピン|Philippines", "ポーランド|Poland", "ロシア|Russia",
      "サウジアラビア|Saudi Arabia", "シンガポール|Singapore", "スペイン|Spain", "スイス|Switzerland", "タイ|Thailand", "イギリス|UK / England", "ウェールズ|Wales",
      "アメリカ|USA", "ベトナム|Vietnam", "くに|country / nation", "にほんご|Japanese language", "えいご|English (language)", "ドイツご|German (language)",
      "ちゅうごくご|Chinese (language)", "かんこくご|Korean (language)", "イタリアご|Italian (language)", "フランスご|French (language)", "アラビアご|Arabic (language)", "スペインご|Spanish (language)", "タイご|Thai (language)",
    ] },
    { key: "uk", label: "UK places", words: [
      "アバディーン|Aberdeen", "バース|Bath", "ベルファスト|Belfast", "バーミンガム|Birmingham", "ブライトン|Brighton", "ブリストル|Bristol",
      "ケンブリッジ|Cambridge", "カーディフ|Cardiff", "コッツウォルズ|Cotswolds", "コベントリー|Coventry", "エディンバラ|Edinburgh", "グラスゴー|Glasgow",
      "ハムステッドヒース|Hampstead Heath", "リーズ|Leeds", "レスター|Leicester", "リバプール|Liverpool", "ロンドン|London", "マンチェスター|Manchester",
      "ニューカッスル|Newcastle", "ノッティンガム|Nottingham", "オックスフォード|Oxford", "ポーツマス|Portsmouth", "リッチモンド|Richmond", "シェフィールド|Sheffield",
      "シャーウッドの森|Sherwood Forest", "サウサンプトン|Southampton", "ウィンブルドン|Wimbledon", "ウィンザー|Windsor", "ヨーク|York",
    ] },
    { key: "cities", label: "World cities", words: [
      "バンコク|Bangkok", "ほっかいどう|Hokkaido", "ホノルル|Honolulu", "きょうと|Kyoto", "ロサンゼルス|Los Angeles", "メキシコシティー|Mexico City",
      "モスクワ|Moscow", "なごや|Nagoya", "ニューヨーク|New York", "おおさか|Osaka", "パリ|Paris", "サンパウロ|Sao Paulo",
      "ソウル|Seoul", "シドニー|Sydney", "とうきょう|Tokyo", "トロント|Toronto", "よこはま|Yokohama", "ぎんざ|Ginza (Tokyo)",
      "しぶや|Shibuya (Tokyo)", "あきはばら|Akihabara (Tokyo)", "なら|Nara (city)", "こうべ|Kobe (city)", "ながの|Nagano (city)",
    ] },
  ] },
  { title: "Doing", groups: [
    { key: "doing", label: "Doing words", words: [
      "きます|to come", "おわります|to finish", "おきます|to get up", "いきます|to go", "やすみます|to rest / take a day off", "かえります|to return / go home",
      "ねます|to sleep / go to bed", "べんきょうします|to study", "はたらきます|to work", "たべます|to eat", "のみます|to drink", "よみます|to read",
      "みます|to watch / see", "ききます|to listen", "かきます|to write", "かいます|to buy", "すいます|to smoke", "とります|to take (a photo)",
      "します|to do / play", "あいます|to meet", "およぎます|to swim", "うんどうします|to exercise", "うたいます|to sing", "あげます|to give",
      "もらいます|to receive", "かします|to lend", "かります|to borrow", "おしえます|to teach", "ならいます|to learn (from someone)", "かけます|to make (a phone call)",
      "おくります|to send", "きります|to cut", "かえします|to give back / return (a thing)", "はいります|to enter / get into (おふろに はいります = have a bath)", "ほんやくします|to translate (writing)", "つうやくします|to interpret (speech)",
      "けします|to erase / to switch off", "わすれます|to forget", "あります|to have / there is (things)", "わかります|to understand", "しめます|to close, to shut", "つけます|to turn on, to switch on",
      "すみます|to live (in a place)", "すんでいます|live(s), am living (in a place)", "てつだいます|to help", "うんてんします|to drive", "つかいます|to use", "かります|to hunt / to pick (もみじがり, いちごがり)", "つくります|to make", "おります|to fold",
    ] },
    { key: "sport", label: "Sport and the outdoors", words: [
      "テニス|tennis", "スポーツ|sports", "ゴルフ|golf", "サッカー|football (soccer)", "スキー|skiing", "すいえい|swimming",
      "じゅうどう|judo", "ドライブ|drive (for pleasure)", "ウォーキング|walking", "サイクリング|cycling", "ジョギング|jogging", "キャンプ|camping",
      "バードウォッチング|birdwatching", "ハイキング|hiking", "やまのぼり|mountain climbing", "つり|fishing", "すもう|sumo", "さんぽ|a walk (さんぽを します = go for a walk)",
      "レース|race", "バーベキュー|barbecue", "ピクニック|picnic", "ガーデニング|gardening", "DIY|DIY (do-it-yourself)", "りょこう|travel",
      "かんこう|sightseeing",
    ] },
    { key: "fun", label: "Music, films and fun", words: [
      "りょうり|cooking", "えいが|movie", "パーティー|party", "おんがく|music", "ゲーム|game", "しゅみ|hobby",
      "カラオケ|karaoke", "どくしょ|reading (books)", "ピアノ|piano", "ダンス|dance / dancing", "アフタヌーンティー|afternoon tea", "ドラマ|TV drama",
      "コンサート|concert", "ポップス|pop music", "かいもの|shopping", "デート|date (romantic)", "げきじょう|theatre (the building)", "うた|song",
      "コスプレ|cosplay", "ハイタッチ|high five", "ばんぐみ|programme (TV, radio)", "デザイン|design", "ウインドーショッピング|window shopping", "Jポップ|J-pop",
      "アニメ|anime", "ホラー|horror (films)", "アクション|action (films)", "ロマンス|romance (films)", "ファンタジー|fantasy (films)", "スパイ|spy (films)",
      "キャラクター|character (anime, games)", "ブランド|brand", "ポケモン|Pokémon", "おりがみ|origami, paper folding",
    ] },
    { key: "life", label: "Daily life and work", words: [
      "ひとりで|alone", "ひるやすみ|lunch break", "かいぎ|meeting", "しごと|work / job", "ニュース|news", "しんちょう|height (of a person)",
      "むかし|long ago", "レントゲン|X-ray", "テレワーク|working from home", "ワクチン|vaccine", "アルバイト|part-time job", "せいかつ|(daily) life",
      "きゅうりょう|salary, pay", "ゆめ|dream", "れんきゅう|holidays in a row, a long weekend", "ベジタリアン|vegetarian", "セミナー|seminar", "しゅっちょう|business trip",
      "ひっこし|moving house", "めんせつ|(job) interview", "ねこアレルギー|cat allergy (ねこの アレルギー is fine too)", "びょうき|ill, illness", "アレルギー|allergy", "たばこ|cigarettes", "やくそく|an arrangement, an appointment (with someone)", "ようじ|something to do, an errand",
    ] },
    { key: "events", label: "Events and celebrations", words: [
      "おはなみ|flower viewing", "はなび|fireworks", "たんじょうび|birthday", "おまつり|festival", "けいろうのひ|Respect for the Aged Day (Sept)", "もみじがり|autumn-leaf viewing",
      "おつきみ|moon viewing (Sept)", "ハロウィン|Halloween (Oct 31)", "ころもがえ|seasonal change of clothes (Oct 1)", "しんねん|New Year (the new year)", "バレンタインデー|Valentine's Day", "イースター|Easter",
      "ははのひ|Mother's Day", "ちちのひ|Father's Day", "おみまい|visiting someone ill / a get-well gift", "けっこんいわい|wedding present", "かみ|god", "まつり|festival",
      "イベント|event", "ファッションショー|fashion show", "コミコン|Comic Con", "おしょうがつ|New Year (the holiday)", "クリスマス|Christmas",
    ] },
  ] },
  { title: "Describing", groups: [
    { key: "describe", label: "Describing words", words: [
      "あたらしい|new", "かわいい|cute", "ふるい|old (things)", "ながい|long", "みじかい|short", "おもしろい|interesting / fun",
      "いい|good", "かっこいい|cool / stylish", "きれい|beautiful / pretty", "すてき|lovely / wonderful", "つめたい|cold (to the touch)", "すごい|amazing / great",
      "ハンサム|handsome", "しずか|quiet", "にぎやか|lively, busy (of a place)", "ゆうめい|famous", "しんせつ|kind, helpful", "げんき|well, energetic",
      "ひま|free (not busy)", "べんり|convenient", "わるい|bad", "むずかしい|difficult", "やさしい|easy / kind (people)", "ひくい|low, short (height)",
      "たのしい|fun, enjoyable", "つまらない|boring", "すき|liked, like(s)", "だいすき|love(s), really like(s)", "きらい|disliked, dislike(s)", "だいきらい|hate(s), really dislike(s)",
      "かなしい|sad", "じょうず|good at, skilful", "へた|bad at, poor at", "いろいろ|various, all sorts of", "たいへん|hard, tough (a lot of work)", "おおきい|big",
      "やすい|cheap", "たかい|expensive / tall, high", "ちいさい|small", "いそがしい|busy", "おいしい|delicious / tasty", "こまかい|small, fine (こまかい おかね: small change)", "おなじ|the same",
    ] },
    { key: "colours", label: "Colours", words: [
      "くろ|black", "あお|blue", "ちゃいろ|brown", "みどり|green", "オレンジ|orange", "ピンク|pink",
      "むらさき|purple", "あか|red", "しろ|white", "きいろ|yellow", "あかい|red", "しろい|white",
      "くろい|black", "あおい|blue", "きいろい|yellow", "ちゃいろい|brown", "いろ|colour", "グレー|grey",
      "あいいろ|indigo",
    ] },
    { key: "weather", label: "Weather and seasons", words: [
      "さむい|cold (weather)", "あつい|hot (weather)", "あめ|rain", "はる|spring", "なつ|summer", "あき|autumn",
      "ふゆ|winter", "きせつ|season", "てんきよほう|weather forecast",
    ] },
    { key: "nature", label: "Animals and nature", words: [
      "ねずみ|mouse / rat", "うし|cow / ox", "とら|tiger", "うさぎ|rabbit", "りゅう|dragon", "へび|snake",
      "うま|horse", "ひつじ|sheep", "さる|monkey", "とり|bird", "いぬ|dog", "いのしし|boar / wild pig",
      "ねこ|cat", "うみ|sea / seaside", "はな|flower", "ぞう|elephant", "おおかみ|wolf", "け|a hair, body hair, fur",
      "もみじ|maple / autumn leaves", "やま|mountain", "ビーチ|beach", "かみ|hair (on your head)", "さくら|cherry blossom", "にじ|rainbow",
      "ばら|rose", "パンダ|panda", "ハムスター|hamster", "ふじさん|Mount Fuji", "どうぶつ|animal", "ライオン|lion",
      "きりん|giraffe", "ゆり|lily", "ひまわり|sunflower", "すみれ|violet (flower)", "ペット|pet",
    ] },
  ] },
];
(function () {
  const tagFor = {};
  window.JP_NAV_SECTIONS.forEach(s => s.groups.forEach(g => {
    g.words.forEach(w => { tagFor[w] = 'grp-' + g.key; });
    window.JP_DRILL_GROUPS['grp-' + g.key] = { show: 'nav', label: g.label, chars: '', tagQuery: 'grp-' + g.key };
  }));
  // First copy of a word only, so a word listed in two word lists is drilled once.
  const done = {};
  Object.values(window.JP_DRILL_VOCAB).forEach(cat => (cat.items || []).forEach(item => {
    const k = item.jp + '|' + item.en;
    if (!tagFor[k] || done[k]) return;
    done[k] = true;
    item.tags = (item.tags || []).concat(tagFor[k]);
  }));
})();
