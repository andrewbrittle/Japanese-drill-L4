// WORD PICTURES (3 Dec 2026). Andrew had a picture made for every taught
// verb and adjective (Gemini, his prompts; the full-size originals are in
// the git-ignored images/ folder beside the apps). Since 4 Dec they're the
// SHARED pictures - pictures/<category>/<concept>.webp at the top of the
// folder, named in English by what they show, for any language to use
// (pictures/README.md). Keyed here by the word, or word|meaning where two
// words share their kana (あつい, かります); a list is two pictures for one
// word's two meanings (たかい: tall, expensive) - one is picked each time.
// publish.sh copies just the pictures named in ja/*.js, to images/.
// Used: the picture after each answer (APP.answerPicture), in the bubble
// (jaPeekFill), and See it, say it (flashcards with the picture as the
// front - startPictureCards). A new word's picture: tools/pictures/convert.py
// into pictures/, then a line here (HANDOVER: images for new verbs and
// adjectives).
// やさしい has none on purpose (easy / kind - it overlaps かんたん and しんせつ).
const WORD_PICTURES = {
  "あたらしい": "adjectives/new",
  "ふるい": "adjectives/old",
  "ながい": "adjectives/long",
  "みじかい": "adjectives/short",
  "おおきい": "adjectives/big",
  "ちいさい": "adjectives/small",
  "たかい": ["adjectives/tall", "adjectives/expensive"],
  "ひくい": "adjectives/low",
  "やすい": "adjectives/cheap",
  "むずかしい": "adjectives/difficult",
  "かんたん": "adjectives/easy",
  "いい": "adjectives/good",
  "わるい": "adjectives/bad",
  "おもしろい": "adjectives/interesting",
  "つまらない": "adjectives/boring",
  "きれい": "adjectives/clean",
  "きたない": "adjectives/dirty",
  "しずか": "adjectives/quiet",
  "にぎやか": "adjectives/lively",
  "いそがしい": "adjectives/busy",
  "ひま": "adjectives/free-time",
  "べんり": "adjectives/convenient",
  "ふべん": "adjectives/inconvenient",
  "おいしい": "adjectives/delicious",
  "まずい": "adjectives/tastes-bad",
  "あつい|hot (to the touch)": "adjectives/hot-to-touch",
  "あつい|hot (weather)": "adjectives/hot-weather",
  "つめたい": "adjectives/cold-to-touch",
  "さむい": "adjectives/cold-weather",
  "くろい": "adjectives/black",
  "しろい": "adjectives/white",
  "あおい": "adjectives/blue",
  "あかい": "adjectives/red",
  "きいろい": "adjectives/yellow",
  "ちゃいろい": "adjectives/brown",
  // Colour nouns (6 Dec 2026): the same T-shirts as the colour adjectives; green, orange, pink, purple, grey and indigo recoloured from the red one in code
  "くろ": "adjectives/black",
  "しろ": "adjectives/white",
  "あお": "adjectives/blue",
  "あか": "adjectives/red",
  "きいろ": "adjectives/yellow",
  "ちゃいろ": "adjectives/brown",
  "みどり": "adjectives/green",
  "オレンジ": "adjectives/orange",
  "ピンク": "adjectives/pink",
  "むらさき": "adjectives/purple",
  "グレー": "adjectives/grey",
  "あいいろ": "adjectives/indigo",
  "すき": "adjectives/like",
  "だいすき": "adjectives/love",
  "きらい": "adjectives/dislike",
  "だいきらい": "adjectives/hate",
  "うれしい": "adjectives/happy",
  "かなしい": "adjectives/sad",
  // L4 Lesson 5 (7 Dec 2026): the same kind of piano, played well and badly
  "じょうず": "adjectives/good-at",
  "へた": "adjectives/bad-at",
  "かわいい": "adjectives/cute",
  "かっこいい": "adjectives/cool",
  "すてき": "adjectives/lovely",
  "すごい": "adjectives/amazing",
  "ハンサム": "adjectives/handsome",
  "ゆうめい": "adjectives/famous",
  "しんせつ": "adjectives/kind",
  "げんき": "adjectives/energetic",
  "たのしい": "adjectives/fun",
  "たいへん": "adjectives/tough",
  "あいます": "verbs/meet",
  "あげます": "verbs/give",
  "はいります": "verbs/enter",
  "はたらきます": "verbs/work",
  "かえします": "verbs/give-back",
  "かります|to borrow": "verbs/borrow",
  "かります|to hunt / to pick (もみじがり, いちごがり)": "verbs/pick-fruit",
  "かします": "verbs/lend",
  "もらいます": "verbs/receive",
  "おくります": "verbs/send",
  "おわります": "verbs/finish",
  "します": "verbs/play",
  "わすれます": "verbs/forget",
  "やすみます": "verbs/rest",
  "べんきょうします": "verbs/study",
  "ほんやくします": "verbs/translate",
  "いきます": "verbs/go",
  "かえります": "verbs/go-home",
  "かいます": "verbs/buy",
  "かけます": "verbs/phone",
  "かきます": "verbs/write",
  "けします": "verbs/erase",
  "ききます": "verbs/listen",
  "きます": "verbs/come",
  "きります": "verbs/cut",
  "みます": "verbs/watch",
  "ならいます": "verbs/learn",
  "ねます": "verbs/sleep",
  "のみます": "verbs/drink",
  "おきます": "verbs/get-up",
  "おしえます": "verbs/teach",
  "およぎます": "verbs/swim",
  "すいます": "verbs/smoke",
  "たべます": "verbs/eat",
  "とります": "verbs/take-photo",
  "つうやくします": "verbs/interpret",
  "うんどうします": "verbs/exercise",
  "うたいます": "verbs/sing",
  "うた": "verbs/sing", // L4 Lesson 5 (7 Dec 2026): うたが じょうず - shares the singing picture
  "よみます": "verbs/read",
  // Things (5 Dec 2026: Draw Things - Flux, then Z-Image - and Gemini for the fiddly ones)
  "かさ": "objects/umbrella",
  "かぎ": "objects/key",
  "えんぴつ": "objects/pencil",
  "ボールペン": "objects/ballpoint-pen",
  "しんぶん": "objects/newspaper",
  "かばん": "objects/bag",
  "ほん": "objects/book",
  "めいし": "objects/business-card",
  "カード": "objects/card",
  "いす": "objects/chair",
  "たばこ": "objects/cigarettes",
  "コンピューター": "objects/computer",
  "つくえ": "objects/desk",
  "じしょ": "objects/dictionary",
  "ざっし": "objects/magazine",
  "ちず": "objects/map",
  "シャープペンシル": "objects/mechanical-pencil",
  "シャーペン": "objects/mechanical-pencil",
  "けいたい": "objects/mobile-phone",
  "スマホ": "objects/mobile-phone",
  "ノート": "objects/notebook",
  "ペン": "objects/pen",
  "てちょう": "objects/pocket-diary",
  "さいふ": "objects/wallet",
  "ラジオ": "objects/radio",
  "テレビ": "objects/television",
  "とけい": "objects/watch",
  "ぼうし": "objects/hat",
  "ジーンズ": "objects/jeans",
  "ネクタイ": "objects/necktie",
  "くつ": "objects/shoes",
  "チョコレート": "food/chocolate",
  "コーヒー": "food/coffee",
  "にく": "food/meat",
  "いえ": "places/house",
  "うち": "places/house",
  // Food and drink (5 Dec 2026: Z-Image, the three sandwiches by Gemini)
  "りんご": "food/apple",
  "ラーメン": "food/ramen",
  "ビール": "food/beer",
  "サンドイッチ": "food/sandwich",
  "すいか": "food/watermelon",
  "ごはん": "food/rice",
  "しょうゆ": "food/soy-sauce",
  "みず": "food/water",
  "パン": "food/bread",
  "たまご": "food/egg",
  "くだもの": "food/fruit",
  "シリアル": "food/cereal",
  "トースト": "food/toast",
  "おさけ": "food/sake",
  "ワイン": "food/wine",
  "ピザ": "food/pizza",
  "パンケーキ": "food/pancakes",
  "なっとう": "food/natto",
  "バナナ": "food/banana",
  "ヨーグルト": "food/yoghurt",
  "パスタ": "food/pasta",
  "カレー": "food/curry",
  "ステーキ": "food/steak",
  "オムレツ": "food/omelette",
  "スープ": "food/soup",
  "やさい": "food/vegetables",
  "さかな": "food/fish",
  "かい|shellfish": "food/shellfish",
  "ジュース": "food/juice",
  "スポーツドリンク": "food/sports-drink",
  "にほんちゃ": "food/green-tea",
  "おちゃ": "food/green-tea",
  "こうちゃ": "food/black-tea",
  "ぎゅうにゅう": "food/milk",
  "のみもの": "food/drinks",
  "みそ": "food/miso",
  "とんこつ": "food/tonkotsu",
  "たまごサンド": "food/egg-sandwich",
  "ツナサンド": "food/tuna-sandwich",
  "ハムサンド": "food/ham-sandwich",
  "アイスコーヒー": "food/iced-coffee",
  "スパゲッティ": "food/spaghetti",
  "ポテトチップス": "food/crisps",
  "ハンバーガー": "food/hamburger",
  "ぶどう": "food/grapes",
  "コロッケ": "food/croquette",
  "シュークリーム": "food/cream-puff",
  "ソフトクリーム": "food/soft-serve",
  "ショートケーキ": "food/strawberry-shortcake",
  "マシュマロ": "food/marshmallows",
  "ケーキ": "food/cake",
  "しお": "food/salt",
  "こしょう": "food/pepper",
  "たべもの": "food/food",
  "そば": "food/soba",
  "すし": "food/sushi",
  "てんぷら": "food/tempura",
  "うどん": "food/udon",
  "ぎゅうにく": "food/beef",
  "とりにく": "food/chicken",
  "ぎょうざ": "food/gyoza",
  "たこ": "food/octopus",
  "おにぎり": "food/onigiri",
  "ぶたにく": "food/pork",
  "えび": "food/prawn",
  "いか": "food/squid",
  "やきとり": "food/yakitori",
  "サラダ": "food/salad",
  "フライドポテト": "food/french-fries",
  "チョコ": "food/chocolate",
  // Animals (6 Dec 2026: Z-Image, run as Draw Things scripts; the hamster by Gemini)
  "ねずみ": "animals/mouse",
  "うし": "animals/cow",
  "とら": "animals/tiger",
  "うさぎ": "animals/rabbit",
  "りゅう": "animals/dragon",
  "へび": "animals/snake",
  "うま": "animals/horse",
  "ひつじ": "animals/sheep",
  "さる": "animals/monkey",
  "とり": "animals/bird",
  "いぬ": "animals/dog",
  "いのしし": "animals/boar",
  "ねこ": "animals/cat",
  "ぶた": "animals/pig",
  "にわとり": "animals/chicken",
  "くま": "animals/bear",
  "しか": "animals/deer",
  "かえる": "animals/frog",
  "ぞう": "animals/elephant",
  "パンダ": "animals/panda",
  "きりん": "animals/giraffe",
  "ハムスター": "animals/hamster",
  "おおかみ": "animals/wolf",
  // Transport (6 Dec 2026)
  "ひこうき": "transport/plane",
  "じてんしゃ": "transport/bicycle",
  "ふね": "transport/ship",
  "バス": "transport/bus",
  "くるま": "transport/car",
  "ヘリコプター": "transport/helicopter",
  "バイク": "transport/motorbike",
  "オートバイ": "transport/motorbike",
  "ちかてつ": "transport/underground-train",
  "タクシー": "transport/taxi",
  "でんしゃ": "transport/train",
  "トラック": "transport/lorry",
  "しんかんせん": "transport/bullet-train",
  "ぬいぐるみ": "objects/teddy-bear",
  // Gifts (6 Dec 2026: one 26-picture script; the kokeshi by Gemini)
  "プレゼント": "objects/present",
  "キーホルダー": "objects/keyring",
  "マグカップ": "objects/mug",
  "ハンカチ": "objects/handkerchief",
  "スマホケース": "objects/phone-case",
  "ポーチ": "objects/pouch",
  "おかし": "objects/sweets",
  "せっけん": "objects/soap",
  "ラップ": "objects/cling-film",
  "カップ": "objects/cup",
  "グラス": "objects/wine-glass",
  "CD": "objects/cd",
  "シャツ": "objects/shirt",
  "コート": "objects/coat",
  "コースター": "objects/coasters",
  "え": "objects/painting",
  "にんぎょう": "objects/doll",
  "おきもの": "objects/ornament",
  "おさら": "objects/plate",
  "はちうえ": "objects/potted-plant",
  "くつした": "objects/socks",
  "きく": "objects/chrysanthemum",
  "パジャマ": "objects/pyjamas",
  "ろうそく": "objects/candle",
  "ベルト": "objects/belt",
  "ナイフ": "objects/knife",
  // Everyday things (6 Dec 2026: two scripts; money, playing cards and the hole punch by Gemini). かみ: paper and hair by meaning, god has none
  "はし": "objects/chopsticks",
  "フォーク": "objects/fork",
  "スプーン": "objects/spoon",
  "トング": "objects/tongs",
  "はしおき": "objects/chopstick-rest",
  "コップ": "objects/tumbler",
  "ふで": "objects/calligraphy-brush",
  "ほうちょう": "objects/kitchen-knife",
  "ピザカッター": "objects/pizza-cutter",
  "かみ|paper": "objects/paper",
  "メモ": "objects/memo",
  "タブレット": "objects/tablet",
  "パンチ": "objects/hole-punch",
  "セロテープ": "objects/sticky-tape",
  "けしゴム": "objects/eraser",
  "はさみ": "objects/scissors",
  "ホッチキス": "objects/stapler",
  "カレンダー": "objects/calendar",
  "ふうとう": "objects/envelope",
  "シール": "objects/stickers",
  "トランプ": "objects/playing-cards",
  "でんわ": "objects/telephone",
  "ごみばこ": "objects/bin",
  "じどうはんばいき": "objects/vending-machine",
  "おかね": "objects/money",
  // Lesson 6 (14 Dec 2026)
  "げんきん": "objects/cash",
  "こたつ": "objects/kotatsu",
  "たたみ": "places/tatami-room",
  "おりがみ": "hobbies/origami",
  "のりまき": "food/norimaki",
  "つくります": "verbs/make",
  "おります": "verbs/fold",
  "バッテリー": "objects/battery",
  "れいぞうこ": "objects/fridge",
  "せんぷうき": "objects/electric-fan",
  "こおり": "objects/ice",
  "カメラ": "objects/camera",
  "タオル": "objects/towel",
  "くすり": "objects/medicine",
  "コンセント": "objects/socket",
  "にもつ": "objects/luggage",
  "ペットボトル": "objects/plastic-bottle",
  "エコバッグ": "objects/reusable-bag",
  "ビニールぶくろ": "objects/plastic-bag",
  "パーカー": "objects/hoodie",
  "ワンピース": "objects/dress",
  "ベビーカー": "objects/pushchair",
  "ふく": "objects/clothes",
  "かみ|hair (on your head)": "objects/hair",
  "パソコン": "objects/computer",
  "とうふ": "food/tofu",
  // Jobs (6 Dec 2026: a test of 5, then 22)
  "かんごし": "jobs/nurse",
  "いしゃ": "jobs/doctor",
  "けいさつかん": "jobs/police-officer",
  "てんいん": "jobs/shop-assistant",
  "まんがか": "jobs/manga-artist",
  "じむいん": "jobs/office-worker",
  "ぼくし": "jobs/pastor",
  "しんぷ": "jobs/priest",
  "はなや": "jobs/florist",
  "けんちくし": "jobs/architect",
  "かいけいし": "jobs/accountant",
  "ぜいりし": "jobs/accountant",
  "がか": "jobs/painter",
  "けいびいん": "jobs/security-guard",
  "やくざいし": "jobs/pharmacist",
  "ほいくし": "jobs/nursery-teacher",
  "おんがくか": "jobs/musician",
  "ぎんこういん": "jobs/banker",
  "こうむいん": "jobs/civil-servant",
  "かいしゃいん": "jobs/company-employee",
  "しゃいん": "jobs/company-employee",
  "デザイナー": "jobs/designer",
  "エンジニア": "jobs/engineer",
  "べんごし": "jobs/lawyer",
  "けんきゅうしゃ": "jobs/researcher",
  "ひしょ": "jobs/secretary",
  "がくせい": "jobs/student",
  "きょうし": "jobs/teacher",
  "せんせい": "jobs/teacher",
  // Leftovers (6 Dec 2026): nature, events, seasons (one tree, four ways), leisure, items. はな: flower only, not nose
  "さくら": "nature/cherry-blossom",
  "にじ": "nature/rainbow",
  "ばら": "nature/rose",
  "ふじさん": "nature/mount-fuji",
  "うみ": "nature/sea",
  "はな|flower": "nature/flower",
  "ロボット": "items/robot",
  "どらやき": "food/dorayaki",
  "まつり": "events/festival",
  "おまつり": "events/festival",
  "ビル": "places/office-building",
  "たてもの": "places/office-building",
  "いろ": "items/palette",
  "ハロウィン": "events/halloween",
  "もみじがり": "events/autumn-leaves",
  "おつきみ": "events/moon-viewing",
  "おふろ": "items/bath",
  "さんぽ": "leisure/walk",
  "セルフィー": "leisure/selfie",
  "あさごはん": "food/breakfast",
  "パーティー": "leisure/party",
  "てがみ": "items/letter",
  "おはなみ": "events/flower-viewing",
  "しゃしん": "items/photograph",
  "ゲーム": "leisure/game",
  "テニス": "leisure/tennis",
  "おんがく": "leisure/music",
  "しゅくだい": "items/homework",
  // L4 Lesson 5 (7 Dec 2026). じ: Gemini (Z-Image wrote fake words)
  "わかります": "verbs/understand",
  "しめます": "verbs/close-window",
  "つけます": "verbs/switch-on",
  "パスポート": "items/passport",
  "クレジットカード": "items/credit-card",
  "まど": "items/window",
  "エアコン": "items/air-conditioner",
  "ベッド": "items/bed",
  "びょうき": "items/sick",
  "じ": "items/handwriting",
  "りょうり": "leisure/cooking",
  "アイスクリーム": "food/ice-cream",
  // Hobbies (L3, 7 Dec 2026): pictures/hobbies
  "ゴルフ": "hobbies/golf",
  "サッカー": "hobbies/football",
  "スキー": "hobbies/skiing",
  "すいえい": "hobbies/swimming",
  "じゅうどう": "hobbies/judo",
  "カラオケ": "hobbies/karaoke",
  "どくしょ": "hobbies/reading",
  "ガーデニング": "hobbies/gardening",
  "ピアノ": "hobbies/piano",
  "ドライブ": "hobbies/drive",
  "ダンス": "hobbies/dancing",
  "ウォーキング": "hobbies/walking",
  "DIY": "hobbies/diy",
  "りょこう": "hobbies/travel",
  "バーベキュー": "hobbies/barbecue",
  "ピクニック": "hobbies/picnic",
  "アフタヌーンティー": "hobbies/afternoon-tea",
  "サイクリング": "hobbies/cycling",
  "ジョギング": "hobbies/jogging",
  "ドラマ": "hobbies/tv-drama",
  "コンサート": "hobbies/concert",
  "ポップス": "hobbies/pop-music",
  "Jポップ": "hobbies/pop-music",
  "かいもの": "hobbies/shopping",
  "デート": "hobbies/date",
  "かんこう": "hobbies/sightseeing",
  "キャンプ": "hobbies/camping",
  "バードウォッチング": "hobbies/birdwatching",
  "ハイキング": "hobbies/hiking",
  "やまのぼり": "hobbies/mountain-climbing",
  "マーケット": "hobbies/market",
  "げきじょう": "hobbies/theatre-building",
  // Level 4, 3 and 2 leftovers (8 Dec 2026): films/, life/ and people/ are new;
  // the last dozen share pictures that already existed.
  // センチ / メートル have none on purpose (8 Dec, Andrew): a unit can't be pictured,
  // and the tape measure came out with made-up numbers - units stay text, like counters.
  // Lesson 5 class words (8 Dec 2026). とくに has none on purpose (Andrew: no
  // mental image to go with it; the cake picture read as "I like this one" -
  // kept as life/favourite-cake, unused). One picture per word from here on
  // (PROMPTS.md rule 32); すみます / すんでいます are one word's two forms.
  "うんてんします": "verbs/drive",
  "てつだいます": "verbs/help",
  "すみます": "verbs/live",
  "すんでいます": "verbs/live",
  "いろいろ": "adjectives/various",
  "つかいます": "verbs/use",
  "ゆり": "nature/lily",
  "ひまわり": "nature/sunflower",
  "すみれ": "nature/violet",
  "まっちゃ": "food/matcha",
  "ハーブティー": "food/herbal-tea",
  "マカロン": "food/macarons",
  "ビスケット": "food/biscuits",
  "ドーナッツ": "food/doughnut",
  "アニメ": "films/anime",
  "ホラー": "films/horror",
  "アクション": "films/action",
  "ロマンス": "films/romance",
  "ファンタジー": "films/fantasy",
  "スパイ": "films/spy",
  "すもう": "events/sumo",
  "つり": "leisure/fishing",
  "せんすいかん": "transport/submarine",
  "のりもの": "transport/vehicles",
  "プラネタリウム": "places/planetarium",
  "ファッションショー": "events/fashion-show",
  "コミコン": "events/comic-con",
  "チケット": "items/ticket",
  "はがき": "items/postcard",
  "てんきよほう": "items/weather-forecast",
  "ケース": "objects/phone-case",
  "しゅっちょう": "life/business-trip",
  "ひっこし": "life/moving-house",
  "めんせつ": "life/interview",
  "セミナー": "life/seminar",
  "しけん": "life/exam",
  "テスト": "life/exam",
  "きゅうりょう": "life/salary",
  "ゆめ": "life/dream",
  "ウインドーショッピング": "life/window-shopping",
  "ベジタリアン": "life/vegetarian",
  "ねこアレルギー": "life/cat-allergy",
  "アレルギー": "life/cat-allergy",
  "ばんぐみ": "life/tv-programme",
  "あめ": "nature/rain",
  "まち": "places/town",
  "りょう": "places/dormitory",
  "おとこのこ": "people/boy",
  "おとこのひと": "people/man",
  "クラス": "places/classroom",
  "えいが": "places/cinema",
  "けいろうのひ": "events/respect-for-aged-day",
  "ははのひ": "events/mothers-day",
  "ちちのひ": "events/fathers-day",
  "おみまい": "events/hospital-visit",
  "けっこんいわい": "events/wedding-gift",
  "ころもがえ": "events/clothes-change",
  "ニュース": "life/news",
  "レポート": "items/report",
  "メール": "items/email",
  "Eメール": "items/email",
  "ビデオ": "items/video",
  "ぶんぼうぐ": "items/stationery",
  "しんちょう": "life/height",
  "コスプレ": "life/cosplay",
  "カンニング": "life/cheating",
  "アンケート": "items/questionnaire",
  "テレワーク": "life/remote-work",
  "ワクチン": "life/vaccine",
  "マンション": "places/apartment-block",
  "アルバイト": "life/part-time-job",
  "モーニングサービス": "food/breakfast-set",
  "ガソリンスタンド": "places/petrol-station",
  "レンジ": "items/microwave",
  "コインランドリー": "places/launderette",
  "きっぷ": "items/train-ticket",
  "いりぐち": "places/entrance",
  "でぐち": "places/exit",
  "おみやげ": "items/souvenirs",
  "ぎんざ": "places/ginza",
  "あきはばら": "places/akihabara",
  "て": "people/hand",
  "でんごん": "items/phone-message",
  "ひるごはん": "food/lunch",
  "ばんごはん": "food/dinner",
  "ひとりで": "life/alone",
  "レース": "life/race",
  "かぞく": "people/family",
  "ひるやすみ": "life/lunch-break",
  "きせつ": "seasons/four-seasons",
  "スポーツ": "leisure/sports",
  "カフェ": "places/cafe",
  "きっさてん": "places/coffee-shop",
  "パブ": "places/pub",
  "れきし": "items/history",
  "もみじ": "events/autumn-leaves",
  "ほんやく": "verbs/translate",
  "つうやく": "verbs/interpret",
  "け": "objects/hair",
  "テープ": "objects/sticky-tape",
  "ゴム": "objects/eraser",
  "ワイシャツ": "objects/shirt",
  "かいぎ": "places/meeting-room",
  "しごと": "verbs/work",
  "にほんごのじゅぎょう": "places/classroom",
  "あるいて": "leisure/walk",
  "はる": "seasons/spring",
  "なつ": "seasons/summer",
  "あき": "seasons/autumn",
  "ふゆ": "seasons/winter",
  "おしょうがつ": "events/new-year",
  "しんねん": "events/new-year",
  "クリスマス": "events/christmas",
  "バレンタインデー": "events/valentine",
  "イースター": "events/easter",
  "レントゲン": "items/x-ray",
  "バイキング": "food/buffet",
  "ハイタッチ": "leisure/high-five",
  // 7 Dec 2026: animals hiding in other lists, and the old party picture (it read as a birthday)
  "ライオン": "animals/lion",
  "どうぶつ": "animals/animals-group",
  "動物": "animals/animals-group",
  "ペット": "animals/pet",
  "カラス": "animals/crow",
  "トンビ": "animals/black-kite",
  "シカ": "animals/deer",
  // Places (7 Dec 2026: two scripts of 27 and 26, nine redone). いま: living room only, not now
  "ゆうえんち": "places/amusement-park",
  "びじゅつかん": "places/art-museum",
  "はくぶつかん": "places/museum",
  "ぎんこう": "places/bank",
  "ほんや": "places/bookshop",
  "としょかん": "places/library",
  "バスてい": "places/bus-stop",
  "カメラや": "places/camera-shop",
  "えいがかん": "places/cinema",
  "コンビニ": "places/convenience-store",
  "デパート": "places/department-store",
  "ジム": "places/gym",
  "びょういん": "places/hospital",
  "こうえん": "places/park",
  "プール": "places/swimming-pool",
  "ゆうびんきょく": "places/post-office",
  "レストラン": "places/restaurant",
  "がっこう": "places/school",
  "だいがく": "places/university",
  "えき": "places/station",
  "スーパー": "places/supermarket",
  "バレエ": "events/ballet",
  "ミュージカル": "events/musical",
  "オペラ": "events/opera",
  "おしばい": "events/play",
  "ロックコンサート": "events/rock-concert",
  "はなび": "events/fireworks",
  "やま": "places/mountain",
  "バー": "places/bar",
  "クラブ": "places/nightclub",
  "きょうかい": "places/church",
  "どうぶつえん": "places/zoo",
  "いなか": "places/countryside",
  "いま|living room": "places/living-room",
  "だいどころ": "places/kitchen",
  "にわ": "places/garden",
  "しんしつ": "places/bedroom",
  "かいさつ": "places/ticket-gates",
  "きっぷうりば": "places/ticket-machines",
  "キオスク": "places/kiosk",
  "ロビー": "places/lobby",
  "ねこカフェ": "places/cat-cafe",
  "しぶや": "places/shibuya",
  "しょくどう": "places/canteen",
  "きょうしつ": "places/classroom",
  "エレベーター": "places/lift",
  "エスカレーター": "places/escalator",
  "かいぎしつ": "places/meeting-room",
  "じむしょ": "places/office",
  "オフィス": "places/office",
  "うけつけ": "places/reception",
  "うりば": "places/sales-counter",
  "かいだん": "places/stairs",
  "トイレ": "places/toilet",
  "かいしゃ": "places/office-building",
  "ビーチ": "nature/sea",
  "ふろば": "items/bath",
  "べんきょう": "items/study",
  "たんじょうび": "events/birthday",
  // Shared batch 1 (9 Dec 2026): body parts (greyscale, the part in colour)
  // and describing words, drawn for Portuguese and fitting these too. The
  // body words are the tourist health ones; あし is foot or leg.
  "あたま": "body/head",
  "め|eye": "body/eye",
  "みみ": "body/ear",
  "はな|nose": "body/nose",
  "くち": "body/mouth",
  "は|tooth": "body/tooth",
  "あし": ["body/foot", "body/leg"],
  "せなか": "body/back",
  "おなか": "body/tummy",
  "いっぱい": "adjectives/full",
  "つかれました": "adjectives/tired",
  "あまい": "adjectives/sweet",
  "ちかい": "adjectives/near",
  "ちかく": "adjectives/near",
  "とおい": "adjectives/far",
  // Shared batch 2 (10 Dec 2026), where Japanese has the word (tourist and
  // hotel words, untaught for now).
  "ホテル": "places/hotel",
  "やっきょく": "places/pharmacy",
  "パンや": "places/bakery",
  "まくら": "items/pillow",
  "じゅうでんき": "objects/charger",
  "へんかんプラグ": "objects/plug",
  "はブラシ": "objects/toothbrush",
  "はれ": "nature/sun",
  "かぜ|wind": "nature/wind",
  // Shared batch 3 (11 Dec 2026) - all Tourist / untaught words for now.
  "じゃがいも": "food/potatoes",
  "デザート": "food/dessert",
  "メニュー": "items/menu",
  "レシート": "items/receipt",
  "ねだん": "items/price-tag",
  "とうじょうけん": "items/boarding-pass",
  "きゅうきゅうしゃ": "transport/ambulance",
  "しんごう": "objects/traffic-lights",
  "のど": "body/throat",
  "せき": "life/cough",
  "ねつ": "life/fever",
  "あたまが いたいです": "life/headache",
  "おつり": "items/change",
  "レジ": "places/checkout",
  "かぜ|a cold (illness)": "life/a-cold",
  // The family tree, drawn in code (12 Dec 2026, tools/pictures/family.py):
  // my own family (ちち, はは) has me in gold on the tree;
  // someone else's (おとうさん, おかあさん) has me in gold beside it.
  "ちち": "family/my-father",
  "はは": "family/my-mother",
  "あに": "family/my-older-brother",
  "あね": "family/my-older-sister",
  "おとうと": "family/my-younger-brother",
  "いもうと": "family/my-younger-sister",
  "そふ": "family/my-grandfather",
  "そぼ": "family/my-grandmother",
  "しゅじん": "family/my-husband",
  "おっと": "family/my-husband",
  "かない": "family/my-wife",
  "つま": "family/my-wife",
  "むすこ": "family/my-son",
  "むすめ": "family/my-daughter",
  "おとうさん": "family/their-father",
  "おかあさん": "family/their-mother",
  "おにいさん": "family/their-older-brother",
  "おねえさん": "family/their-older-sister",
  "おとうとさん": "family/their-younger-brother",
  "いもうとさん": "family/their-younger-sister",
  "おじいさん": "family/their-grandfather",
  "おばあさん": "family/their-grandmother",
  "ごしゅじん": "family/their-husband",
  "おくさん": "family/their-wife",
  "むすこさん": "family/their-son",
  "むすめさん": "family/their-daughter",
  // Flags and directions, drawn in code (13 Dec 2026, tools/pictures/flags.py
  // and directions.py): a country is its flag, a nationality a person holding it.
  "オーストラリア": "flags/australia",
  "ブラジル": "flags/brazil",
  "カナダ": "flags/canada",
  "ちゅうごく": "flags/china",
  "エジプト": "flags/egypt",
  "フランス": "flags/france",
  "ドイツ": "flags/germany",
  "インド": "flags/india",
  "インドネシア": "flags/indonesia",
  "イラン": "flags/iran",
  "イタリア": "flags/italy",
  "にほん": "flags/japan",
  "かんこく": "flags/korea",
  "マレーシア": "flags/malaysia",
  "メキシコ": "flags/mexico",
  "フィリピン": "flags/philippines",
  "ポーランド": "flags/poland",
  "ロシア": "flags/russia",
  "サウジアラビア": "flags/saudi-arabia",
  "シンガポール": "flags/singapore",
  "スペイン": "flags/spain",
  "スイス": "flags/switzerland",
  "タイ": "flags/thailand",
  "イギリス": "flags/uk",
  "アメリカ": "flags/usa",
  "ベトナム": "flags/vietnam",
  "ウェールズ": "flags/wales",
  "かど": "directions/corner",
  "こうさてん": "directions/crossroads",
  "ひだり": "directions/on-the-left",
  "おうだんほどう": "directions/pedestrian-crossing",
  "みぎ": "directions/on-the-right",
  "きた": "directions/north",
  "みなみ": "directions/south",
  "ひがし": "directions/east",
  "にし": "directions/west",
  "うえ": "directions/on-top",
  "した": "directions/under",
  "まえ": "directions/in-front",
  "うしろ": "directions/behind",
  "なか": "directions/inside",
  "そと": "directions/outside",
  "よこ": "directions/beside",
  "あいだ": "directions/between",
  "まっすぐ": "directions/straight-on",
  "むこう": "directions/other-side",
  "むかい": "directions/opposite",
  "はんたいがわ": "directions/other-side",
  "つきあたり": "directions/end-of-the-road",
  "まがって": "directions/turn-right",
  "わたって": "verbs/cross",
  // World cities, each by its landmark (13 Dec 2026, prompts/cities.txt).
  "バンコク": "cities/bangkok",
  "ほっかいどう": "cities/hokkaido",
  "ホノルル": "cities/honolulu",
  "きょうと": "cities/kyoto",
  "こうべ": "cities/kobe",
  "ながの": "cities/nagano",
  "ロサンゼルス": "cities/los-angeles",
  "メキシコシティー": "cities/mexico-city",
  "モスクワ": "cities/moscow",
  "なごや": "cities/nagoya",
  "ニューヨーク": "cities/new-york",
  "おおさか": "cities/osaka",
  "パリ": "cities/paris",
  "サンパウロ": "cities/sao-paulo",
  "ソウル": "cities/seoul",
  "シドニー": "cities/sydney",
  "とうきょう": "cities/tokyo",
  "トロント": "cities/toronto",
  "よこはま": "cities/yokohama",
  // Genki and Tourist words (16 Dec 2026, prompts/genki-tourist.txt; oyakodon,
  // earthquake and blanket redone the same evening, redos.txt 84-86 - the
  // blanket in colour on a grey bed). Untaught, so tiles, bubble and answer
  // picture only for now; おてら and こども are in the private Genki list.
  "さしみ": "food/sashimi",
  "おべんとう": "food/bento",
  "たこやき": "food/takoyaki",
  "おこのみやき": "food/okonomiyaki",
  "かつどん": "food/katsudon",
  "おやこどん": "food/oyakodon",
  "てんどん": "food/tendon",
  "なべ": "food/nabe",
  "とんかつ": "food/tonkatsu",
  "おてら": "places/temple",
  "ゆき": "nature/snow",
  "じしん": "nature/earthquake",
  "もうふ": "objects/blanket",
  "こども": "people/children",
  "たちいりきんし": "signs/no-entry",
  "きんえん": "signs/no-smoking",
  "さつえいきんし": "signs/no-photography",
};

// Finding a word's picture, the words of each kind, See it say it, Hear it
// pick, See it pick the word and the Pictures pill moved to core/pictures.js
// (8 Dec 2026); Japanese's answers to its questions are APP.pictures in
// ja/app.js. What stays here: the list above, Picture sentences and
// Opposites in pictures.

// PICTURE SENTENCES (3 Dec 2026, Andrew: making something up in class was
// the hard part) - a picture and a few word chips (who, when, what; "not",
// "past"); say a whole sentence out loud, Show answer for the app's own
// version (said for you), then rate yourself. Flashcards underneath, like
// See it, say it (type 'picsent', registered in ja/questions.js); scored on
// psent:<word>|sentence, its own key.
// Verbs: built here from PSENT_VERBS - who (わたし / ともだち / はは / ちち),
// when (まいにち / あした / きのう: the tense), maybe a thing (only taught
// words), maybe not. Adjectives: the describing-sentence engine's own parts
// (BEING_THINGS for things, BEING_PEOPLE_ADJS / BEING_FEELINGS for people);
// the few it has no sentence for use PSENT_ADJ_FIXED.
const PSENT_VERBS = {
  // jp: [English base, past, he/she form], things [jp, English, particle, own English forms], options
  'いきます': [['go', 'went', 'goes'], [['がっこう', 'to school', 'に'], ['えき', 'to the station', 'に'], ['スーパー', 'to the supermarket', 'に']]],
  'きます': [['come', 'came', 'comes'], [['がっこう', 'to school', 'に']]],
  'かえります': [['go home', 'went home', 'goes home'], []],
  'はいります': [['have a bath', 'had a bath', 'has a bath'], [['おふろ', '', 'に']], { needThing: true }],
  'おきます': [['get up', 'got up', 'gets up'], []],
  'ねます': [['go to bed', 'went to bed', 'goes to bed'], []],
  'はたらきます': [['work', 'worked', 'works'], [['かいしゃ', 'at the company', 'で']]],
  'やすみます': [['rest', 'rested', 'rests'], []],
  'たべます': [['eat', 'ate', 'eats'], [['パン', 'bread'], ['すし', 'sushi'], ['ラーメン', 'ramen'], ['りんご', 'apples']]],
  'のみます': [['drink', 'drank', 'drinks'], [['コーヒー', 'coffee'], ['おちゃ', 'green tea'], ['みず', 'water'], ['ジュース', 'juice']]],
  'みます': [['watch', 'watched', 'watches'], [['テレビ', 'TV'], ['ニュース', 'the news']]],
  'ききます': [['listen to', 'listened to', 'listens to'], [['おんがく', 'music'], ['ラジオ', 'the radio']], { needThing: true }],
  'よみます': [['read', 'read', 'reads'], [['ほん', 'a book'], ['しんぶん', 'the newspaper']]],
  'かきます': [['write', 'wrote', 'writes'], [['てがみ', 'a letter'], ['メール', 'an email']]],
  'あげます': [['give', 'gave', 'gives'], [['プレゼント', 'a present']], { needThing: true }],
  'もらいます': [['get', 'got', 'gets'], [['プレゼント', 'a present']], { needThing: true }],
  'かします': [['lend', 'lent', 'lends'], [['ほん', 'a book'], ['かさ', 'an umbrella']], { needThing: true }],
  'かります': [['borrow', 'borrowed', 'borrows'], [['ほん', 'a book'], ['かさ', 'an umbrella']], { needThing: true, en: 'to borrow' }],
  'かえします': [['give', 'gave', 'gives'], [['ほん', 'the book back'], ['かさ', 'the umbrella back']], { needThing: true }],
  'おしえます': [['teach', 'taught', 'teaches'], [['えいご', 'English']], { needThing: true }],
  'ならいます': [['learn', 'learned', 'learns'], [['にほんご', 'Japanese'], ['ピアノ', 'the piano']], { needThing: true }],
  'べんきょうします': [['study', 'studied', 'studies'], [['にほんご', 'Japanese']]],
  'ほんやくします': [['translate', 'translated', 'translates'], [['メール', 'emails'], ['てがみ', 'letters']], { needThing: true }],
  'つうやくします': [['interpret', 'interpreted', 'interprets'], []],
  'おわります': [['finish', 'finished', 'finishes'], [], { topics: [['しごと', 'shigoto', 'Work']] }],
  'すいます': [['smoke', 'smoked', 'smokes'], [['たばこ', '']]],
  'かいます': [['buy', 'bought', 'buys'], [['パン', 'bread'], ['くつ', 'shoes'], ['ほん', 'a book']], { needThing: true }],
  'します': [['do', 'did', 'does'], [['テニス', 'tennis', 'を', ['play', 'played', 'plays']], ['しゅくだい', 'homework']], { needThing: true }],
  'うんどうします': [['exercise', 'exercised', 'exercises'], []],
  'およぎます': [['swim', 'swam', 'swims'], []],
  'うたいます': [['sing', 'sang', 'sings'], [['うた', 'songs']]],
  'とります': [['take', 'took', 'takes'], [['しゃしん', 'photos']], { needThing: true }],
  'あいます': [['meet', 'met', 'meets'], [['せんせい', 'the teacher', 'に']], { needThing: true }],
  'かけます': [['phone someone', 'phoned someone', 'phones someone'], [['でんわ', '', 'を', ['make a phone call', 'made a phone call', 'makes a phone call']]], { needThing: true }],
  'おくります': [['send', 'sent', 'sends'], [['メール', 'an email'], ['てがみ', 'a letter']], { needThing: true }],
  'けします': [['rub out', 'rubbed out', 'rubs out'], [['なまえ', 'my name'], ['テレビ', 'the TV', 'を', ['turn off', 'turned off', 'turns off']]], { needThing: true }],
  'きります': [['cut', 'cut', 'cuts'], [['パン', 'the bread'], ['かみ', 'the paper']], { needThing: true }],
  'わすれます': [['forget', 'forgot', 'forgets'], [['かさ', 'the umbrella'], ['しゅくだい', 'the homework']], { needThing: true }],
  // L4 Lesson 5 (7 Dec 2026): わかります takes が.
  'わかります': [['understand', 'understood', 'understands'], [['にほんご', 'Japanese', 'が'], ['えいご', 'English', 'が']], { needThing: true, noWhen: true }],
  'しめます': [['close', 'closed', 'closes'], [['まど', 'the window']], { needThing: true }],
  'つけます': [['turn on', 'turned on', 'turns on'], [['エアコン', 'the air conditioning'], ['テレビ', 'the TV']], { needThing: true }],
  // Lesson 5 class words (8 Dec 2026). すみます is said すんでいます, a form not taught yet - no sentence.
  'てつだいます': [['help', 'helped', 'helps'], [['はは', 'my mother'], ['ともだち', 'my friend']], { needThing: true }],
  'うんてんします': [['drive', 'drove', 'drives'], [['くるま', 'the car']], { needThing: true }],
  'つかいます': [['use', 'used', 'uses'], [['パソコン', 'the computer'], ['はし', 'chopsticks']], { needThing: true }],
};
const PSENT_WHO = [['わたし', 'watashi', 'I', true], ['ともだち', 'tomodachi', 'My friend'], ['はは', 'haha', 'My mother'], ['ちち', 'chichi', 'My father']];
const PSENT_WHEN = [['まいにち', 'mainichi', 'every day', 'hab'], ['あした', 'ashita', 'tomorrow', 'fut'], ['きのう', 'kinou', 'yesterday', 'past']];
const PSENT_PART_RO = { を: 'o', に: 'ni', で: 'de', が: 'ga' };
// The words the engine has no sentence for (not in its lists, or not
// taught - うれしい): [chip, Japanese, romaji, English].
const PSENT_ADJ_FIXED = {
  'すき': [['ねこ', 'わたし は ねこ が すき です。', 'Watashi wa neko ga suki desu.', 'I like cats.']],
  'だいすき': [['すし', 'わたし は すし が だいすき です。', 'Watashi wa sushi ga daisuki desu.', 'I love sushi.']],
  'きらい': [['なっとう', 'わたし は なっとう が きらい です。', 'Watashi wa nattou ga kirai desu.', "I don't like natto."]],
  'だいきらい': [['しゅくだい', 'わたし は しゅくだい が だいきらい です。', 'Watashi wa shukudai ga daikirai desu.', 'I hate homework.']],
  'じょうず': [['ピアノ', 'ともだち は ピアノ が じょうず です。', 'Tomodachi wa piano ga jouzu desu.', 'My friend is good at the piano.']],
  'へた': [['ピアノ', 'わたし は ピアノ が へた です。', 'Watashi wa piano ga heta desu.', "I'm bad at the piano."]],
  'ふべん': [['まち', 'この まち は ふべん です。', 'Kono machi wa fuben desu.', 'This town is inconvenient.']],
  'きたない': [['へや', 'へや は きたない です。', 'Heya wa kitanai desu.', 'The room is dirty.']],
  'まずい': [['ラーメン', 'この ラーメン は まずい です。', 'Kono raamen wa mazui desu.', 'This ramen tastes awful.']],
  'かんたん': [['しゅくだい', 'しゅくだい は かんたん です。', 'Shukudai wa kantan desu.', 'The homework is easy.']],
  'うれしい': [['わたし', 'わたし は うれしい です。', 'Watashi wa ureshii desu.', "I'm happy."]],
  'あつい|hot (to the touch)': [['コーヒー', 'コーヒー は あつい です。', 'Koohii wa atsui desu.', 'The coffee is hot.']],
};
const psentCap = s => s.charAt(0).toUpperCase() + s.slice(1);
function psentVerb(item) {
  const d = PSENT_VERBS[item.jp];
  if (!d || (d[2] && d[2].en && d[2].en !== item.en)) return null;
  if (item.en !== 'to borrow' && item.jp === 'かります') return null;
  const [forms, things, o = {}] = d;
  const okThings = things.filter(t => sgW(t[0]));
  if (o.needThing && !okThings.length) return null;
  // noWhen: a state, not something done at a time (わかります).
  const when = o.noWhen ? ['', '', '', 'hab'] : sgPick(PSENT_WHEN.filter(w => sgW(w[0])));
  const who = o.topics ? o.topics[0] : sgPick(PSENT_WHO.filter(w => sgW(w[0]) && !(item.jp === 'あいます' && w[0] === 'せんせい')));
  if (!when || !who) return null;
  // Never the same person twice ("my friend helps my friend" - てつだいます).
  const thingPool = okThings.filter(t => t[0] !== who[0]);
  const thing = thingPool.length && (o.needThing || sgChance(0.75)) ? sgPick(thingPool) : null;
  if (o.needThing && !thing) return null;
  const neg = false; // the picture shows it happening, so no negatives
  const stem = item.jp.replace(/ます$/, ''), rstem = item.romaji.replace(/masu$/, '');
  const tense = when[3];
  const end = tense === 'past' ? (neg ? ['ませんでした', 'masen deshita'] : ['ました', 'mashita']) : (neg ? ['ません', 'masen'] : ['ます', 'masu']);
  const part = thing ? (thing[2] || 'を') : null;
  const whoRo = who[1]; // topics are [jp, romaji, English] like PSENT_WHO
  const wJp = when[0] ? when[0] + ' ' : '', wRo = when[1] ? when[1] + ' ' : '';
  const jp = `${who[0]} は ${wJp}${thing ? thing[0] + ' ' + part + ' ' : ''}${stem}${end[0]}。`;
  const ro = psentCap(`${whoRo} wa ${wRo}${thing ? sgW(thing[0]).ro + ' ' + PSENT_PART_RO[part] + ' ' : ''}${rstem}${end[1]}.`);
  const f = thing && thing[3] ? thing[3] : forms, third = !who[3];
  const vEn = tense === 'past' ? (neg ? "didn't " + f[0] : f[1])
    : tense === 'fut' ? (neg ? "won't " : 'will ') + f[0]
    : neg ? (third ? "doesn't " : "don't ") + f[0] : (third ? f[2] : f[0]);
  const obj = thing && thing[1] ? ' ' + thing[1] : '';
  const en = `${who[2]} ${vEn}${obj}${when[2] ? ' ' + when[2] : ''}.`;
  const chips = [who[0]].concat(when[0] ? [when[0]] : []).concat(thing ? [thing[0]] : []);
  return { jp, ro, en, chips, neg, past: false };
}
function psentAdj(item) {
  const key = item.jp + '|' + item.en;
  const fixed = PSENT_ADJ_FIXED[key] || PSENT_ADJ_FIXED[item.jp];
  const a = item.jp;
  if (!fixed && sgW(a)) {
    const things = BEING_THINGS.map(g => ({ g, objs: g.objs.filter(o => sgW(o) && beingAdjFits(o, a)) })).filter(x => x.g.adjs.includes(a) && x.objs.length);
    const people = BEING_PEOPLE_ADJS.includes(a), feel = BEING_FEELINGS.includes(a);
    let w = null;
    if (things.length && !(people && sgChance(0.5))) {
      const x = sgPick(things), o = sgPick(x.objs), topicEn = beingTopicEn(o);
      w = { subj: { segs: [sgSeg(o, 'は', 'wa')], en: topicEn, third: true, thing: true, now: !!x.g.noun }, topicWord: o, topicEn, comp: { jp: a, ro: sgW(a).ro, en: beingThingAdjEn(a, o) }, chip: o };
    } else if (people || feel) {
      let subj = null;
      for (let k = 0; k < 30 && !subj; k++) { const s = sgSubject({ noTeacher: true }); if (!feel || s.me) subj = s; }
      if (subj) w = { subj, comp: { jp: a, ro: sgW(a).ro, en: beingAdjEn(a, true) }, chip: subj.segs.length ? subj.segs.map(sg => l3cJp(sg)).join(' ') : 'わたし' };
    }
    if (w) {
      const colour = ['あかい', 'あおい', 'しろい', 'くろい', 'きいろい', 'ちゃいろい'].includes(a);
      const degree = !colour && sgChance(0.25) ? 'とても' : null;
      const neg = false; // the picture shows the quality, so no negatives
      const tense = w.subj.now ? 'hab' : sgChance(0.25) ? 'past' : 'hab';
      const full = Object.assign({ mode: 'being', kind: 'adj', adj: null, degree, time: null, tense, neg, isI: beingIsI(a), topicWord: null, topicEn: null }, w);
      const L = sgBeingToLine(beingBuild(full, ['on', 'off', degree ? 'on' : 'off', 'off', 'off', 'on', 'stmt']));
      const chip = (w.chip || '').replace(/\s*は$/, '');
      // Every chip is in the answer: an implied "I" is said out loud.
      if (chip === 'わたし' && !/^わたし/.test(L.jp)) { L.jp = 'わたし は ' + L.jp; L.ro = 'Watashi wa ' + L.ro.charAt(0).toLowerCase() + L.ro.slice(1); }
      return { jp: L.jp, ro: L.ro, en: L.en, chips: [chip].concat(degree ? [degree] : []), neg, past: tense === 'past' };
    }
  }
  if (!fixed) return null;
  const f = sgPick(fixed);
  return { jp: f[1], ro: f[2], en: f[3], chips: (/^わたし/.test(f[1]) ? ['わたし'] : []).concat([(/^この /.test(f[1]) ? 'この ' : '') + f[0]]), neg: false, past: false };
}
function psentFor(item) {
  const t = item.tags || [];
  for (let k = 0; k < 6; k++) {
    const s = t.some(x => /^verbs-l\d$/.test(x)) ? psentVerb(item) : psentAdj(item);
    if (s) return s;
  }
  return null;
}
// No sentence to make (8 Dec 2026): すみます is said すんでいます, not taught yet;
// いろいろ only goes before a noun. Left out so the bar doesn't show them untested forever.
const PSENT_NONE = ['すみます', 'いろいろ'];
function picSentItems(scope) { return pictureCardItems(scope).filter(i => pictureKind(i) !== 'thing' && !(i.jp === 'かります' && i.en !== 'to borrow') && !PSENT_NONE.includes(i.jp)); }
function picSentScoreItems(scope = 'all') { return picSentItems(scope === 'things' ? 'all' : scope).map(i => ({ jp: 'psent:' + i.jp, en: 'sentence' })); }
function buildPicSentDeck(scope) {
  const items = picSentItems(scope);
  const picks = weightedSampleWithoutReplacement(items, Math.min(30, items.length),
    it => selectionWeight(decayedScore(kanaScores['psent:' + it.jp + '|sentence'])));
  const deck = [];
  picks.forEach(item => {
    if (deck.length >= jaSentRound()) return;   // the sentence-drill round (Settings)
    const s = psentFor(item);
    if (!s) return;
    // たかい: the picture that fits the sentence (tall or expensive).
    let pic = wordPictureHtml(item.jp, item.en, 'big');
    if (item.jp === 'たかい') pic = `<span class="word-pic big"><img src="images/${/expensive/.test(s.en) ? 'adjectives/expensive' : 'adjectives/tall'}.webp" alt=""></span>`;
    const marks = (s.past ? [`<span class="psent-chip psent-mark">${tx('psent.past')}</span>`] : []).concat(s.neg ? [`<span class="psent-chip psent-mark">${tx('psent.not')}</span>`] : []);
    const chips = s.chips.map(c => `<span class="psent-chip">${markSmallKana(c)}</span>`).concat(marks).join('');
    deck.push({
      disp: 'picsent', char: item.jp, answer: s.jp, answerEn: item.en, answerRomaji: item.romaji, sentence: s,
      cardMode: 'cards', picFront: true, cardPrompt: '',
      // Words first, then the picture as the verb or adjective to use - so
      // the picture reads as "this word", not as the scene to describe.
      frontHtml: `<div class="psent-lead">${tx(s.chips.length > 1 ? 'psent.withWords' : 'psent.withWord')}</div><div class="psent-chips">${chips}</div><div class="psent-lead">${tx((item.tags || []).some(x => /^verbs-l\d$/.test(x)) ? 'psent.andVerb' : 'psent.andAdj')}</div>${pic}`,
      scoreKey: 'psent:' + item.jp + '|sentence', groupKey: 'pictures',
    });
  });
  return deck;
}
function startPicSent(scope, back) {
  if (picSentItems(scope).length < 4) return;
  sayMode = false; typeAnswerMode = false; listenMode = false; vocabReversed = false;
  lastSettingsScreen = back || 'match-settings';
  startDrill(buildPicSentDeck(scope), () => buildPicSentDeck(scope));
}

// OPPOSITES WITH PICTURES (3 Dec 2026) - Adjective opposites in pictures:
// the adjective's picture is the question; three words in kana and "No
// clear opposite" the choices (Andrew, the same evening: pictures as the
// choices gave it away - the matched scenes pair up by look, not meaning). Its opposites and wrong choices are the
// Adjective opposites drill's (adjOppPool), kept to words with a picture.
// Type 'picopp'; key picopp:<word>|opposite.
function picOppPool() {
  const pool = adjOppPool();
  [...pool.keys()].forEach(jp => { if (!picOppPictureFor(jp, null)) pool.delete(jp); });
  // A word whose only opposites have no picture can't be asked (やさしい's).
  pool.forEach(e => { e.picOpps = [...e.opps].filter(o => pool.has(o)); e.askable = !e.opps.size || e.picOpps.length > 0; });
  return pool;
}
function picOppScoreItems() { return [...picOppPool().values()].filter(e => e.askable).map(e => ({ jp: 'picopp:' + e.jp, en: 'opposite', w: e.jp })); }
// The picture for a word, given the other word of the pair in play: あつい
// is hot weather opposite さむい but hot to the touch opposite つめたい;
// たかい is expensive opposite やすい, tall opposite ひくい.
function picOppPictureFor(jp, partner) {
  if (jp === 'あつい') return partner === 'つめたい' ? 'adjectives/hot-to-touch' : 'adjectives/hot-weather';
  if (jp === 'たかい') return partner === 'やすい' ? 'adjectives/expensive' : partner === 'ひくい' ? 'adjectives/tall' : sgPick(['adjectives/tall', 'adjectives/expensive']);
  const v = WORD_PICTURES[jp];
  return Array.isArray(v) ? v[0] : v || null;
}
function buildPicOppDeck() {
  const pool = picOppPool(), words = [...pool.keys()];
  const picks = weightedSampleWithoutReplacement(picOppScoreItems(), 20,
    it => selectionWeight(decayedScore(kanaScores[it.jp + '|' + it.en])));
  return picks.map(({ w }) => {
    const e = pool.get(w), opps = e.picOpps;
    const answer = opps.length ? opps[Math.floor(Math.random() * opps.length)] : ADJ_OPP_NONE;
    const cands = words.filter(x => x !== w && !e.opps.has(x));
    const weighted = cands.flatMap(x => pool.get(x).opps.size ? [x, x] : [x]);
    const wrongs = [];
    while (wrongs.length < (opps.length ? 2 : 3) && weighted.length) {
      const x = weighted[Math.floor(Math.random() * weighted.length)];
      if (!wrongs.includes(x)) wrongs.push(x);
      for (let k = weighted.length - 1; k >= 0; k--) if (weighted[k] === x) weighted.splice(k, 1);
    }
    const choices = shuffle((answer === ADJ_OPP_NONE ? [] : [answer]).concat(wrongs))
      .map(x => ({ value: x, en: pool.get(x).ens.join(' / '), pic: picOppPictureFor(x, x === answer ? w : null) }))
      .concat([{ value: ADJ_OPP_NONE, en: '' }]);
    return { disp: 'picopp', groupKey: 'pictures', char: w, answer, options: choices, meaning: e.ens.join(' / '),
      frontHtml: `<span class="word-pic big"><img src="images/${picOppPictureFor(w, answer)}.webp" alt=""></span>`,
      scoreKey: 'picopp:' + w + '|opposite' };
  });
}
function startPicOpp(back) {
  if (picOppScoreItems().length < 5) return;
  sayMode = false; typeAnswerMode = false; listenMode = false; vocabReversed = false;
  lastSettingsScreen = back || 'match-settings';
  startDrill(buildPicOppDeck(), () => buildPicOppDeck());
}
function renderPicOppQuestion(q, ui) {
  const { charDisplay, container } = ui;
  charDisplay.style.fontSize = '';
  charDisplay.innerHTML = q.frontHtml;
  document.getElementById('q-prompt').textContent = tx('opp.prompt');
  const speakBtn = document.getElementById('speak-btn'); if (speakBtn) speakBtn.style.display = 'none';
  const romajiBtn = document.getElementById('romaji-btn'); if (romajiBtn) romajiBtn.style.display = 'none';
  q.options.forEach((o, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt' + (o.value === ADJ_OPP_NONE ? ' opt-none-centre' : '');
    btn.innerHTML = o.value === ADJ_OPP_NONE
      ? `<span class="opt-num">${idx + 1}</span><span class="opt-rd">${tx('opp.none')}</span>`
      : `<span class="opt-num">${idx + 1}</span><span class="opt-rd opt-kana" style="font-size:${optKanaSize(o.value)}px">${markSmallKana(o.value)}</span><span class="opt-en picopp-en" style="visibility:hidden">(${escapeHtmlText(o.en)})</span>`;
    btn.dataset.value = o.value;
    btn.onclick = () => choose(btn, o.value, q.answer, q.char);
    container.appendChild(btn);
  });
}
