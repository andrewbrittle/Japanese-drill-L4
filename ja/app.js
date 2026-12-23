// Japanese drill (L4) - this app's settings for the core (2026-11-08, step 3
// of the move onto the core). Same shape as pt/app.js and bg/app.js.
// Japanese's own code (ja/legacy.js) still draws most screens itself, so
// some of these only matter once that code moves onto the core.
window.APP = {
  // Saved data is stored under names starting with this (jpL4KanaScores,
  // jpL4Settings...) - the names the L4 app has always used, so your scores
  // are found as they are. Never change it.
  storagePrefix: 'jpL4',
  backupName: 'japanese-drill-backup',
  latestChangelog: '2026-12-23c-L4',

  vocabTabLabel: 'ことば',
  vocabPills: [],

  // The app's own settings, with their defaults, beside the core's.
  settings: { meaningFirst: false, showKanji: true, showExtra: true, showUntaught: true, showTourist: true, gbpJpyRate: 215, tileShowRomaji: false, hideRomaji: false, hideEnglish: false, sentenceRound: 15 },
  // Drill by meaning, beside the core's reversed / type / listen.
  randomModes: { meaning: false },
  // Filled in by ja/legacy.js once its reference pages exist.
  // Drills that use a group's words, linked under its heading (2 Dec 2026,
  // Andrew: "it feels odd that adjectives are drilled in one place but
  // adjective forms and opposites in another"). Started from here, Back and
  // Change words come back to the list.
  // Drill links under the Verbs and Adjectives lists' headings (2-3 Dec 2026)
  // taken off 6 Dec (Andrew: five buttons before the words you came for). The
  // drills are on the dice page (forms, opposites) and in the Pictures pill
  // (Verbs / Adjectives). Where they belong is part of the navigation rethink
  // after L4 - see the drill map.
  categoryLinks: {},
  // L1 blue, L2 orange, L3 teal, L4 purple, Tourist, Untaught, Genki -
  // filled in by ja/legacy.js.
  levelColors: {},

  // The tabs' main pages (Back starts again there), and where Back goes
  // from an inner page with no history.
  screens: {
    // onShow: each page's score shading brought up to date as it's shown.
    // The new navigation (10 Dec 2026, stage 1 - ja/nav.js): five tabs. The
    // ことば tab's home, a section's groups and Pictures; the ぶんぽう tab's
    // home and Practice; Kanji now opens from the かな漢字 tab.
    'words-home': { root: true, onShow: () => nvRenderWordsHome() },
    'words-section': { home: 'words-home', onShow: () => nvRenderSection() },
    pictures: { home: 'words-home', onShow: () => { refreshRandomView(); refreshPicPillScope(); } },
    'grammar-home': { root: true, onShow: () => nvRenderGrammarHome() },
    // Course and Lists (10 Dec 2026, stage 2): top-right, apart from the tabs.
    course: { root: true, onShow: () => nvRenderCourse() },
    lists: { root: true, onShow: () => nvRenderLists() },
    'word-list': { home: 'course', onShow: () => nvRenderWordList() },
    'grammar-practice': { home: 'grammar-home', onShow: () => nvRenderPractice() },
    'kana-selection': { root: true, onShow: () => { refreshKanaSelectionSwatches(); nvRefreshScriptExtras(); } },
    'kanji-index': { home: 'kana-selection', onShow: () => refreshKanjiIndexSwatches() },
    numbers: { root: true, onShow: () => updateNumberTimeSwatches() },
    build: { root: true },
    grammar: { home: 'grammar-home', onShow: () => renderGrammarPage() },   // redrawn on return, so a topic's bars are current
    'hiragana-selection': { home: 'kana-selection', onShow: () => kanaPickers.hiragana && kanaPickers.hiragana.refresh() },
    'katakana-selection': { home: 'kana-selection', onShow: () => kanaPickers.katakana && kanaPickers.katakana.refresh() },
    'kanji-selection': { home: 'kanji-index', onShow: () => Object.keys(KANJI_SECTIONS).forEach(key => refreshKanaScoreShading('kanji-grid-' + key)) },
    'kanji-view': { home: 'kanji-index', onShow: () => refreshKanjiViewBar() },
    'counter-quiz-selection': { home: 'numbers', onShow: () => buildCounterQuizSelectionList() },
    'desk-sheets': { home: 'course' },
    'read-sentence': { home: 'build' },
    'read-it': { home: 'build' },
    'study-guide': { home: 'course' },
    progress: { home: 'settings', onShow: () => renderProgress() },
    // Settings' own pages (30 Nov 2026).
    'settings-look': { home: 'settings' },
    'settings-files': { home: 'settings' },
    'settings-voices': { home: 'settings', onShow: () => voicesFill() },
    'settings-more': { home: 'settings' },
    'sentence-builder': { home: 'build' },
  },
  // Random's own drills beside All / Weakest / Untested: each level, Untaught
  // and Tourist (shown when their setting is on), verb and adjective forms,
  // particles, small っ. Verb forms are always multiple choice with nothing
  // to drill by meaning or listen to; particles and small っ have fixed
  // buttons - so those switches fade for them.
  randomDrills: Object.assign(
    ...[1, 2, 3, 4].map(n => ({ ['L' + n]: { items: () => scanVocabByTag('L' + n), swatch: 'random-l' + n + '-swatch', start: () => startRandomForLevel(n) } })),
    {
      genki: { items: () => jaPrivateItems(), shown: () => PRIVATE_VOCAB_KEYS.length > 0, start: () => startRandomForLevel('genki') },
      untaught: { items: () => scanVocabByTag(UNTAUGHT_ONLY_QUERY), swatch: 'random-untaught-swatch', card: 'random-untaught-card', shown: () => !!appSettings.showUntaught, start: () => startRandomForLevel('untaught') },
      tourist: { items: () => scanVocabByTag('tourist'), swatch: 'random-tourist-swatch', card: 'random-tourist-card', shown: () => !!appSettings.showTourist, start: () => startRandomForLevel('tourist') },
      verbforms: { items: () => verbFormScoreItems(), swatch: 'random-verbforms-swatch', start: () => startVerbFormDrill(), notFor: ['drill-mode-toggle-card', 'listen-toggle-card'] },
      adjforms: { items: () => adjFormScoreItems(), swatch: 'random-adjforms-swatch', start: () => startAdjFormDrill(), notFor: ['drill-mode-toggle-card', 'listen-toggle-card'] },
      picword: { items: () => pictureCardScoreItems(picPillScope), swatch: 'random-picword-swatch', start: () => startPicWord('all'), notFor: ['drill-mode-toggle-card', 'listen-toggle-card', 'type-answer-toggle-card', 'reversed-mode-toggle-card'] },
      picopp: { items: () => picOppScoreItems(), swatch: 'random-picopp-swatch', start: () => startPicOpp(), notFor: ['drill-mode-toggle-card', 'listen-toggle-card', 'type-answer-toggle-card', 'reversed-mode-toggle-card'] },
      picsent: { items: () => picSentScoreItems(picPillScope), swatch: 'random-picsent-swatch', start: () => startPicSent('all'), notFor: ['drill-mode-toggle-card', 'listen-toggle-card', 'type-answer-toggle-card', 'reversed-mode-toggle-card'] },
      picpick: { items: () => pictureCardScoreItems(picPillScope), swatch: 'random-picpick-swatch', start: () => startPicPick('all'), notFor: ['drill-mode-toggle-card', 'listen-toggle-card', 'type-answer-toggle-card', 'reversed-mode-toggle-card'] },
      picread: { items: () => pictureCardScoreItems(picPillScope), swatch: 'random-picread-swatch', start: () => startPicRead('all'), notFor: ['drill-mode-toggle-card', 'listen-toggle-card', 'type-answer-toggle-card', 'reversed-mode-toggle-card'] },
      pichear: { items: () => pictureCardScoreItems(picPillScope), swatch: 'random-pichear-swatch', start: () => startPicHear('all'), notFor: ['drill-mode-toggle-card', 'listen-toggle-card', 'type-answer-toggle-card', 'reversed-mode-toggle-card'] },
      pics: { items: () => pictureCardScoreItems(picPillScope), swatch: 'random-pics-swatch', start: () => startPictureCards('all'), notFor: ['drill-mode-toggle-card', 'listen-toggle-card', 'type-answer-toggle-card', 'reversed-mode-toggle-card'] },
      adjopps: { items: () => adjOppScoreItems(), swatch: 'random-adjopps-swatch', start: () => startAdjOppDrill(), notFor: ['drill-mode-toggle-card', 'listen-toggle-card', 'type-answer-toggle-card', 'reversed-mode-toggle-card'] },
      particles: { items: () => particleScoreItems(), swatch: 'random-particles-swatch', start: () => startParticleDrill(), notFor: ['drill-mode-toggle-card', 'listen-toggle-card', 'type-answer-toggle-card', 'reversed-mode-toggle-card'] },
      sokuon: { items: () => sokuonScoreItems(), swatch: 'random-sokuon-swatch', start: () => startSokuonDrill(), notFor: ['drill-mode-toggle-card', 'listen-toggle-card', 'type-answer-toggle-card', 'reversed-mode-toggle-card'] },
    }),
  // Pictures (core/pictures.js, 8 Dec 2026): Japanese's answers to the
  // core's questions. A verb is any verbs-lN word, an adjective anything
  // tagged adjectives; taught or 'extra' words are in play; words shown in
  // kana with small kana marked.
  pictures: {
    map: () => WORD_PICTURES,
    kind: i => { const t = i.tags || []; return t.some(x => /^verbs-l\d$/.test(x)) ? 'verb' : t.includes('adjectives') ? 'adj' : 'thing'; },
    // Taught words, plus the directions and flags whatever their tag (13 Dec
    // 2026, Andrew: words picked up anywhere are fair game by now; the
    // position words sit with what class is doing).
    taught: i => { const t = i.tags || []; return t.includes('taught') || t.includes('extra') || /^(directions|flags)\//.test(wordPictureName(i.jp, i.en) || ''); },
    groupKey: scope => scope === 'verbs' ? 'theme-verbs' : scope === 'adjectives' ? 'theme-adjectives' : 'pictures',
    wordHtml: w => markSmallKana(w),
    wordSize: w => optKanaSize(w),
    scopeKey: 'jpL4PicScope',
    pillFits: { picsent: ['all', 'verbs', 'adjectives'], picopp: ['all', 'adjectives'] },
    pillStart: { picsent: s => startPicSent(s), picopp: () => startPicOpp() },
  },
  // The Pictures pill (5 Dec 2026): the picture drills in a view of their
  // own; its score bars are the dice page's (refreshRandomView fills them),
  // for the kind picked in its row (8 Dec: All, Verbs, Adjectives, Things).
  // Words that were in twice under one kana with two meanings, now one word
  // (13 Dec 2026, Andrew's なん / なに search): each old key's score folds
  // into the word's single key on load (core.js mergeScoreKeys).
  scoreMerges: [
    ['なん|what', 'なん|what (before です/だ, or counters like 何時)'],
    ['なに|what', 'なに|what (elsewhere — before を/が, standalone)'],
    ['テレビ|TV', 'テレビ|television'],
    ['しずか|quiet (AC fan mode)', 'しずか|quiet'],
    ['かんたん|easy / simple', 'かんたん|simple, easy'],
    ['まっすぐ|straight / straightforward', 'まっすぐ|straight on, straight ahead'],
  ],
  // The picture drills' badge (12 Dec 2026): keep the word's own な- or
  // い-adjective label rather than plain "adjective".
  picKindLabel: (q, own) => q.picKind === 'adj' && /adjective/.test(own) ? own : null,
  // The navigation (core/nav.js, 12 Dec 2026): what goes where.
  nav: {
    sections: () => window.JP_NAV_SECTIONS,
    // A card per grammar topic, its drills and notes inside (19 Dec 2026), then all the notes.
    grammarHome: () => jaGrammarHome(),
    grammarTop: view => jaGrammarSearchBox(view),
    practice: [['verbforms', 'page.verb-forms'], ['adjforms', 'page.adjective-forms'], ['adjopps', 'page.adjective-opposites'], ['picopp', 'page.picture-opposites'], ['particles', 'page.particles']],
    // Each card in its list's colour and dashed edge (19 Dec 2026); the private
    // word list (Genki) its own card where its file is loaded, named by the file.
    lists: () => [
      { label: tx('page.tourist-words'), open: () => nvOpenLevel('tourist', tx('page.tourist-words')), style: c => jaEdge(c, 'curated') },
      { label: tx('page.untaught-words'), open: () => nvOpenLevel('untaught', tx('page.untaught-words')), style: c => jaEdge(c, 'encountered') },
    ].concat(PRIVATE_VOCAB_KEYS.length ? [{ label: jaPrivateLabel(), sub: tx('nv.privateSub', { n: jaPrivateItems().length }), open: () => nvOpenLevel('genki', jaPrivateLabel()), style: c => jaEdge(c, 'genki') }] : []),
    levelRandom: l => l === 'l12' ? [['L1', 'L1'], ['L2', 'L2']] : ({ 1: [['L1', null]], 2: [['L2', null]], 3: [['L3', null]], 4: [['L4', null]], tourist: [['tourist', null]], untaught: [['untaught', null]], genki: [['genki', null]] }[l] || []),
    course: view => jaRenderCourse(view),
  },
  // Pictures has its own page since 10 Dec 2026 (screens: pictures, above),
  // so no view on the old word-list page any more.
  matchViews: {},
  untestedCount: () => jaUntestedCount(),
  // The Verbs group (1 Dec 2026, Andrew: "related groups feels like it makes
  // more sense" - but one list, no headings): related verbs side by side,
  // the sets in rows of their own (like the adjectives' opposites), then
  // the rest in a related order; a verb not listed here goes on the end,
  // alphabetically. Level dividers dropped.
  rowGroupers: {
    verbs: items => {
      const sets = [
        ['いきます', 'きます', 'かえります'], ['おきます', 'ねます'], ['はたらきます', 'やすみます'], ['たべます', 'のみます'],
        ['みます', 'ききます'], ['よみます', 'かきます'], ['あげます', 'もらいます'], ['かします', 'かります', 'かえします'],
        ['おしえます', 'ならいます'], ['ほんやくします', 'つうやくします'], ['つけます', 'けします'],
      ];
      const after = ['はいります', 'べんきょうします', 'おわります', 'すいます', 'かいます', 'します', 'うんどうします', 'およぎます',
        'うたいます', 'とります', 'あいます', 'かけます', 'おくります', 'きります', 'わすれます', 'あります', 'わかります', 'しめます', 'すみます', 'てつだいます', 'うんてんします', 'つかいます'];
      const plain = items.map(i => { const c = Object.assign({}, i); delete c.dividerGroup; return c; });
      const by = jp => plain.find(i => i.jp === jp);
      const out = [], rows = [];
      sets.forEach(s => { const got = s.map(by).filter(Boolean); if (got.length > 1) { out.push(...got); rows.push(got.length); } });
      after.concat(sets.flat()).forEach(jp => { const i = by(jp); if (i && !out.includes(i)) out.push(i); });
      out.push(...sortItemsAlphabetically(plain.filter(i => !out.includes(i))));
      return { items: out, rows };
    },
  },
  // The Vocab page's level pills and their lists (see jaPickMatchLevel).
  matchLevel: { pick: l => jaPickMatchLevel(l), pills: l => jaMatchLevelPills(l), lists: ['l12', 1, 2, 3, 4, 'untaught', 'tourist', 'genki'], list: (c, l) => jaLevelList(c, l) },
  // Word lists: Latest words defaults to the last week; Groups sorted by
  // name; what Back calls each word-list view.
  // Optional tiers: words shown only when their setting is on. The first
  // match decides (a Tourist word is also Untaught, so it comes first).
  tiers: [
    { when: t => t.includes('untaught') && t.includes('tourist'), setting: 'showTourist' },
    { when: t => t.includes('untaught'), setting: 'showUntaught' },
    { when: t => t.includes('genki') && !t.includes('taught'), setting: 'showUntaught' },
  ],
  pickUntested: () => pickUntested20(),
  groupCardCounts: false,
  // Tiles: Groups' Random picks 20; tap-to-hear only on the lists with
  // romaji tiles; level edges (a taught word takes its earliest level),
  // dashed for Tourist, Untaught and Genki; the drill button keeps its
  // wording; holding a card shows the reading (and, on a verb, its forms).
  // Drill by meaning: options in English instead of romaji. Rules out
  // typing; can't be used reversed or typed. Normally the options show the
  // reading (romaji); reversed, the Japanese.
  // Highlight the meaning (6 Dec 2026): one setting in Settings for every word
  // drill (appSettings.meaningFirst), no longer a switch per page. It has no
  // card here; this only applies it when the dice page starts a drill.
  modeCards: [{ id: 'drill-mode-toggle-card', mode: 'meaning', disabledWhen: () => false, blocks: [], apply: () => { drillByMeaning = !!appSettings.meaningFirst && !randomModes.reversed && !randomModes.type; } }],
  optionField: () => vocabReversed ? 'jp' : (drillByMeaning ? 'en' : 'romaji'),
  // Saved with an unfinished drill: drill by meaning, kana direction, and
  // hiragana shown over katakana and kanji.
  sessionState: {
    save: () => ({ drillByMeaning, reversed, showHiraganaOnKatakana, showHiraganaOnKanji }),
    restore: s => { drillByMeaning = !!s.drillByMeaning; reversed = !!s.reversed; showHiraganaOnKatakana = !!s.showHiraganaOnKatakana; showHiraganaOnKanji = !!s.showHiraganaOnKanji; },
  },
  // Typing: the box for typing Japanese (not romaji) is styled as Japanese.
  // (Question kinds, and how each is scored, are in ja/questions.js.)
  targetInputClass: 'type-answer-jp',
  // Back closes the daily card or the verb-forms popup first; returns to a
  // screen exactly as it was left; a reference opened from the grammar
  // notes goes back to the grammar page.
  onBack: () => {
    const pop = document.querySelector('.proverb-overlay.show');
    if (!pop) return false;
    if (pop.id === 'verb-forms-overlay') dismissVerbFormsPopup(); else dismissProverbOverlay();
    return true;
  },
  navRestore: target => NAV_RESTORE[target],
  // Shown with every question: "also written", the romaji button, which
  // counters are in play - see ja/questions.js.
  beforeQuestion: (q, ui) => jaBeforeQuestion(q, ui),
  // Latest words are taught words only; drilling chosen tiles takes that
  // list's drill-by-meaning switch (never for lists that don't offer it).
  latestWordsFrom: items => items.filter(i => (i.tags || []).includes('taught')),
  latestRanges: [['batch', 'Newest'], ['1w', '1 week'], ['2w', '2 weeks'], ['level', 'This level']],
  // A word list's screen: no Select all on Groups (too big to be worth it);
  // Show romaji only on the lists with romaji tiles; Drill by meaning
  // except on lists that don't offer it.
  groupSelectAll: false,
  // A tile: the word with small kana sized right (ちょっと once read as
  // chi-yo-tsu-to), or with Show romaji on, its romaji (Latin runs wider, so
  // its own size steps); the meaning under it.
  tileHtml: (item, key) => {
    const romajiView = !!appSettings.tileShowRomaji && ROMAJI_VIEW_CATEGORIES.includes(key);
    const size = romajiView ? tileRomajiFontSize(item.romaji) : tileKanaFontSize(item.jp);
    return `<span class="kana-ref-char" style="font-size:${size};">${romajiView ? item.romaji : markSmallKana(item.jp)}</span><span class="kana-ref-rom">${item.en}</span>`;
  },
  onTileScreen: (key, cat) => {
    const romajiCard = document.getElementById('vocab-tile-romaji-card');
    if (romajiCard) {
      romajiCard.style.display = ROMAJI_VIEW_CATEGORIES.includes(key) ? 'flex' : 'none';
      romajiCard.classList.toggle('selected', !!appSettings.tileShowRomaji);
    }
    const modeCard = document.getElementById('vocab-tile-drill-mode-card');
    if (modeCard) modeCard.style.display = cat.noMeaningMode ? 'none' : 'flex';
    jaRenderColourKey(cat);
    jaRenderSearchHomes(key === VOCAB_SEARCH_KEY);
  },
  onTileDrill: (key, cat) => { drillByMeaning = !cat.noMeaningMode && !!appSettings.meaningFirst && !vocabTileReversedMode[key] && !vocabTileTypeAnswerMode[key]; },
  // Screens: what happens on leaving one, which tab is lit, the すうじ tab.
  beforeShowScreen: id => { if (typeof sgReaderClose === 'function') sgReaderClose(); jaBeforeShowScreen(id); },
  pillFor: id => jaPillFor(id),
  onShowScreen: id => jaOnShowScreen(id),
  // A drill started with no deck is kana, from the kana settings; Drill
  // missed only rebuilds the kana and kanji; Back from a drill clears the
  // kana tables' and kanji's selections.
  defaultDeck: { build: () => buildDeck(), screen: 'hiragana-selection' },
  rebuildMissed: set => jaRebuildMissed(set),
  clearSelection: screen => jaClearSelection(screen),
  refBack: t => (t === 'grammar-notes-hub' || t === 'grammar-notes-hub-l3') ? () => showGrammarPage()
    : String(t).startsWith('card:') ? () => showGrammarCard(String(t).slice(5)) : null,   // back to the particle page a link came from
  groupRandomPick: 20,
  tapToHearIn: key => ROMAJI_VIEW_CATEGORIES.includes(key),
  itemColorKey: item => jaItemColorKey(item),
  dashedLevels: ['curated', 'encountered', 'genki'],
  drillButtonCounts: false,
  tilePeekHint: key => jaTilePeekHint(key),
  onPeekHide: () => { peekStrokeToken++; },
  // Holding a word: its reading (or a kana drawn stroke by stroke); on a
  // verb, slide towards the bubble and let go for every form (2026-10-07).
  // A study guide's word: its romaji, then slide for the meaning (ja/guides.js).
  peekFill: (b, item) => item.guideWord ? studyGuidePeekFill(b, item) : jaPeekFill(b, item),
  peekSlide: item => item.guideWord ? () => showStudyGuideWord(item.guideWord) : isVerbItem(item) ? () => showVerbFormsPopup(item) : null,
  latestWordsDefault: '1w',
  // Kanji Strokes' data rides in this app's backup (29 Nov 2026: one
  // definitive backup per language). Same site, same browser storage, so
  // this app can read and write it; core.js merges it on a restore.
  backupExtra: [
    { key: 'kanjiStrokes.confidence.v1', merge: 'lastSeen' },
    { key: 'kanjiStrokes.scores.v1', merge: 'log' },
    { key: 'kanjiStrokes.v2.settings', merge: 'keep' },
    { key: 'jpL4ReadIt', merge: 'log' }, // Read it's record (ja/readit.js)
  ],
  // Progress over time (core/progress.js) - a trial from 29 Nov 2026. Kana,
  // the kanji seen in class (and all 500 cards), each level's words, the
  // verb and adjective forms and particles tested so far, and the sentence
  // builder's parts, building and reading.
  progressAreas: () => {
    const kana = keys => keys.flatMap(k => DATA[k].map(i => i.char));
    const S = window.JP_KANJI_SEEN || {};
    const seen = [...(S.pointed || []), ...(S.passing || [])].map(c => KANJI_CARD_BY_CHAR[c]).filter(Boolean).map(c => 'card:' + c.n);
    const level = n => Object.keys(window.JP_DRILL_VOCAB).filter(k => window.JP_DRILL_VOCAB[k].level === n)
      .flatMap(k => resolveVocabCategory(k).items.map(i => i.jp + '|' + i.en));
    return [
      { id: 'hira', label: tx('page.hiragana'), keys: kana(HIRAGANA_KEYS) },
      { id: 'kata', label: tx('page.katakana'), keys: kana(KATAKANA_KEYS) },
      { id: 'kanjiSeen', label: tx('pa.kanjiSeen'), keys: seen },
      { id: 'kanji', label: tx('pa.kanjiAll'), keys: KANJI_500.map(c => 'card:' + c.n) },
      ...[1, 2, 3, 4].map(n => ({ id: 'L' + n, label: tx('pa.levelWords', { n }), keys: level(n) })),
      { id: 'verbforms', label: tx('page.verb-forms'), prefix: 'verbform:' },
      { id: 'adjforms', label: tx('page.adjective-forms'), prefix: 'adjform:' },
      { id: 'adjopps', label: tx('page.adjective-opposites'), prefix: 'adjopp:' },
      { id: 'particles', label: tx('page.particles'), prefix: 'particle|' },
      { id: 'build', label: tx('pa.build'), builder: 'build' },
      { id: 'read', label: tx('pa.read'), builder: 'read' },
    ];
  },
  // Play through (core/playthrough.js): more time per kana, for the drawing.
  playThrough: { perLetter: 120 },
  // Private word lists (the Genki file): its format, and what a word must have.
  // The single kanji share their score with Kanji Cards (same site, so the
  // same storage): every 'card:<n>' key lives in Cards' store (core.js,
  // LINKED SCORES; ja/kanji.js, THE 500 KANJI).
  linkedScores: { prefix: 'card:', storageKey: 'kanjiCardsScores' },
  // Score sync on Google Drive (core/sync.js, 16 Dec 2026): Andrew's Google
  // Cloud project (Testing mode, he is its only user).
  sync: { clientId: '1075236406767-bpofbaglfqa3ngqqi6u4e92d77f4kvrd.apps.googleusercontent.com', fileName: 'japanese-drill-scores.json' },
  privateVocab: { format: 'jp-drill-private-vocab', wordOk: it => typeof it.jp === 'string' && typeof it.romaji === 'string' },
  groupOrder: 'alphabetical',
  vocabLabel: tx('page.vocabulary'),
  matchLevelLabels: { grammar: tx('page.grammar'), l12: 'L1/L2', 1: 'L1', 2: 'L2', 3: 'L3', 4: 'L4', tourist: tx('level.tourist'), untaught: tx('level.untaught'), genki: tx('nv.privateWords') },
  // Japanese's own settings, applied with the core's.
  onApplySettings: [() => applyMeaningFirstUI(), () => applyHideRomajiUI(), () => applyHideEnglishUI(), () => applySentenceRoundUI(), () => applyShowKanjiVisibility(), () => applyShowUntaughtVisibility(), () => applyShowTouristVisibility()],
  voiceNotes: {
    fallback: '',
    none: tx('voice.noneJa'),
  },
};
