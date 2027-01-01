// Japanese - its question kinds as the core's question types (2026-11-08,
// step 3 of the move onto the core). Each kind of question Japanese asks
// (kana, kanji, words, numbers, times, counters, verb forms, particles,
// small っ) is registered here, and the core's drill screen (renderQuestion,
// choose in core/questions.js) draws and marks it. The drawing is moved
// across unchanged from Japanese's own renderQuestion; what used to be its
// one long if/else is now one type per kind.
//
// Loaded after ja/legacy.js, which still holds the helpers these call
// (markSmallKana, renderVerbFormQuestion, chooseTypedJapanese...).

// ---- Shared by every Japanese question ------------------------------------

// The badge over the question: what kind it is ("word reading", "small っ"),
// or for kana and kanji, which group.
// An adjective's kind, for its label and example (13 Nov 2026, Andrew: "it
// would be useful to know in drilling that genki is a -na adjective"):
// 'na' or 'i' for a word tagged adjectives (adj-na marks the な ones), else
// nothing. The two behave differently - げんきな ひと, げんきじゃ ありません;
// おおきい ひと, おおきくないです - which is what L4 Lesson 1 was about.
function jaAdjKind(item) {
  if (!item || !(item.tags || []).includes('adjectives')) return null;
  return isNaAdj(item) ? 'na' : /い$/.test(item.jp) ? 'i' : null;
}
// Before a noun, and not: げんきな … · げんきじゃ ありません; おおきい … ·
// おおきくないです (いい: よくないです).
// (17 Nov 2026: じゃありません, as Lesson 2 teaches it, and the い-word's
// stem from LANG.forms.adjIStem - かわいい had come out ✗ かわよくない.)
function jaAdjExample(jp, kind) {
  if (kind === 'na') return `${jp}な … · ${jp}じゃ ありません`;
  return `${jp} … · ${LANG.forms.adjIStem(jp, '')[0]}くないです`;
}
function jaAdjNoteHtml(q) {
  return q && q.disp === 'word' && q.adjKind
    ? `<div class="feedback-standard-note">${tx('q.adjKind', { k: q.adjKind === 'na' ? 'な' : 'い' })} ${markSmallKana(jaAdjExample(q.char, q.adjKind))}</div>`
    : '';
}
function jaBadge(q) {
  if (q.disp === 'word' && q.adjKind) return q.adjKind === 'na' ? 'な-adjective' : 'い-adjective';
  // One style for every drill (18 Dec 2026): what it is · how it's asked.
  const how = q.listen ? 'listening' : 'Japanese first';
  const L = {
    word: 'Words · reading', number: 'Numbers · reading', time: 'Times · reading',
    numback: 'Numbers · ' + how, timeback: 'Times · ' + how, numtype: 'Numbers · typing', timetype: 'Times · typing',
    counter: 'Counters · reading', countsay: 'Counters · say how many',
    verbform: q.adj ? 'Adjective forms' : 'Verb forms', particle: 'Particles', sokuon: 'Small っ',
    adjopp: 'Opposites', picopp: 'Opposites', picpick: 'Pictures', picsent: 'Pictures', picword: 'Pictures', pichear: 'Pictures',
  };
  return L[q.disp] || BADGE_LABELS[q.groupKey] || q.groupKey;
}
function jaBadgeClass(q) {
  if (q.disp === 'diacritic') return 'diacritic';
  if (q.disp === 'kanji') return 'kanji';
  if (q.disp === 'survival') return 'survival';
  if (q.disp === 'number' || q.disp === 'time' || q.disp === 'numback' || q.disp === 'timeback' || q.disp === 'numtype' || q.disp === 'timetype' || q.disp === 'countsay' || q.disp === 'counter' || q.disp === 'verbform' || q.disp === 'particle' || q.disp === 'sokuon' || q.disp === 'adjopp' || ['picpick', 'picsent', 'picword', 'picopp', 'pichear'].includes(q.disp)) return 'kanji';
  return 'base';
}

// What follows "Correct!" / "Not quite": the question's hint (not for a word
// drilled by meaning), a kanji's example word, and - informational only, no
// effect on scoring - "Normally shown as" when the drilled form isn't the
// one you'd usually see written (げつようび is right, but 月曜日 is what
// turns up), or "Also seen as".
// (Where it was seen isn't repeated here: the context card sits between
// the feedback and Next, so it's already the next thing in view.)
function jaFeedbackExtra(q) {
  const suppressHint = q.disp === 'word' && drillByMeaning;
  let hint = (q.hint && !suppressHint) ? ` (${q.hint})` : '';
  if (!hint && !q.altForm && (q.disp === 'kanji' || q.disp === 'survival')) {
    const compoundWord = q.cardN ? kanjiCardExample(KANJI_CARD_BY_N[q.cardN]) : KANJI_COMPOUND[q.char + '|' + q.answer];
    if (compoundWord) hint = ` (example: ${compoundWord})`;
  }
  const standardNote = (q.altIsStandard && q.altForm)
    ? `<div class="feedback-standard-note">${tx('q.normallyShownAs', { w: markSmallKana(q.altForm) })}</div>`
    : (q.altAfterAnswer && q.altForm)
    ? `<div class="feedback-standard-note">${tx('q.alsoSeenAs', { w: markSmallKana(q.altForm) })}</div>`
    : '';
  return hint + standardNote + jaAdjNoteHtml(q);
}

// How the right answer is shown after a miss: in hiragana when a katakana
// question is showing hiragana options; with small kana sized right when the
// answer is Japanese (a reversed word, a reversed verb form).
function jaAnswerHtml(q, answer) {
  const isKanaItem = q.disp === 'base' || q.disp === 'diacritic' || q.disp === 'youon';
  const showingHiragana = !reversed && showHiraganaOnKatakana && isKanaItem &&
    q.groupKey && q.groupKey.startsWith('katakana-');
  const displayAnswer = showingHiragana ? (ROMAJI_TO_HIRAGANA[answer] || answer) : answer;
  const reversedWordItem = (q.disp === 'word' && vocabReversed) || (q.disp === 'verbform' && q.reverse);
  return reversedWordItem ? markSmallKana(displayAnswer) : displayAnswer;
}

const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const JP_FONT = "'BIZ UDPGothic', sans-serif";

function registerJaType(t) {
  registerQuestionType(Object.assign({
    badge: jaBadge, badgeClass: jaBadgeClass,
    // Where a word was seen (photographed signs and menus) shows with every
    // kind of question, badge or not.
    keepsContext: true,
    feedbackExtra: jaFeedbackExtra,
    answerHtml: jaAnswerHtml,
    scoring: 'item',
    // Its score is kept under the character itself, it's spoken as shown,
    // and nothing changes on screen after a listening answer - unless the
    // kind says otherwise below.
    scoreKey: q => q.char,
    speechText: q => q.char,
    revealListen: () => {},
  }, t));
}

// Choice buttons: one per option, the value it answers with, its content.
function jaOptions(container, opts, q, html, value) {
  opts.forEach((o, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt';
    btn.innerHTML = html(o, idx);
    const val = value(o);
    btn.dataset.value = val;
    btn.onclick = () => choose(btn, val, q.answer, q.char);
    container.appendChild(btn);
  });
}

// ---- Kana and kanji -----------------------------------------------------------
// Kana and kanji questions aren't kept for Drill missed only: it builds them
// again from the missed list instead.

function renderKanaKanjiQuestion(q, ui) {
  const { charDisplay, container, promptEl } = ui;
  const isKanjiLike = q.disp === 'kanji' || q.disp === 'survival';
  if (!isKanjiLike && reversed) {
    // Romaji -> kana: 4 distinct kana, the answer and 3 others from the
    // groups in this deck (so there are always enough to choose from).
    charDisplay.style.fontFamily = SANS;
    charDisplay.style.fontSize = '56px';
    charDisplay.textContent = q.answer;
    promptEl.textContent = tx('q.whichCharacter');
    const poolGroups = [...new Set(deck.map(item => item.groupKey))];
    let pool = [];
    poolGroups.forEach(gk => { pool.push(...DATA[gk]); });
    // Fallback: if the pool is too small (shouldn't happen), all kana.
    if (pool.length < 4) {
      [...HIRAGANA_KEYS, ...KATAKANA_KEYS].forEach(gk => { pool.push(...DATA[gk]); });
    }
    const otherChars = pool.map(item => item.char).filter(c => c !== q.char);
    const distractors = shuffle([...new Set(otherChars)]).slice(0, 3);
    const opts = shuffle([q.char, ...distractors]);
    opts.forEach((kanaChar, idx) => {
      const btn = document.createElement('button');
      btn.className = 'opt';
      btn.style.fontFamily = JP_FONT;
      btn.style.fontSize = '28px';
      btn.innerHTML = `<span class="opt-num">${idx + 1}</span>${markSmallKana(kanaChar)}`;
      btn.dataset.value = kanaChar;
      btn.onclick = () => choose(btn, kanaChar, q.char, q.char);
      container.appendChild(btn);
    });
    return;
  }
  // Character -> romaji (kana) or meaning (kanji).
  charDisplay.style.fontFamily = JP_FONT;
  const len = [...q.char].length;
  charDisplay.style.fontSize = len <= 2 ? '100px' : len === 3 ? '72px' : '56px';
  charDisplay.innerHTML = markSmallKana(q.char);
  promptEl.textContent = isKanjiLike ? tx('q.whatKanjiMeans') : tx('page.what-is-this-character');
  const showHiragana = !isKanjiLike && showHiraganaOnKatakana && q.groupKey && q.groupKey.startsWith('katakana-');
  const opts = shuffle(q.options);
  opts.forEach((o, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt';
    const val = isKanjiLike ? o.en : o;
    btn.dataset.value = val;
    if (isKanjiLike) {
      const rdDisplay = showHiraganaOnKanji ? (KANJI_READINGS[o.jp + '|' + o.en] || o.rd) : o.rd;
      btn.innerHTML = `<span class="opt-num">${idx + 1}</span><span class="opt-rd">${o.en}</span><span class="opt-en${showHiraganaOnKanji ? '' : ' ro-aid'}">(${markSmallKana(rdDisplay)})</span>`;
    } else if (showHiragana) {
      btn.style.fontFamily = JP_FONT;
      btn.style.fontSize = '28px';
      btn.innerHTML = `<span class="opt-num">${idx + 1}</span>${markSmallKana(ROMAJI_TO_HIRAGANA[o] || o)}`;
    } else {
      btn.innerHTML = `<span class="opt-num">${idx + 1}</span>${o}`;
    }
    btn.onclick = () => choose(btn, val, q.answer, q.char);
    container.appendChild(btn);
  });
}
// What a kana card was (core: answerCards): the kana of its romaji, in the
// question's own script, or the romaji of its kana.
function jaKanaCard(q, value) {
  if (value === (reversed ? q.char : q.answer)) return { later: reversed ? q.answer : q.char, target: !reversed, item: { jp: q.char, romaji: q.answer, en: '' } };
  const script = String(q.groupKey || '').split('-')[0];
  const all = Object.keys(DATA).filter(k => !script || k.startsWith(script)).flatMap(k => DATA[k]);
  const hit = all.find(i => (reversed ? i.char : i.answer) === value);
  return hit ? { later: reversed ? hit.answer : hit.char, target: !reversed, item: { jp: hit.char, romaji: hit.answer, en: '' } } : null;
}
// Kana are scored only when they come from the kana tables.
['base', 'diacritic', 'youon'].forEach(id => registerJaType({
  id, render: renderKanaKanjiQuestion, missedItem: false,
  card: (q, value) => jaKanaCard(q, value),
  tracked: q => !!(q.groupKey && (q.groupKey.startsWith('hiragana-') || q.groupKey.startsWith('katakana-'))),
}));
// A kanji is scored by its meaning too (火 is both Tuesday and fire), and
// spoken by its reading where one is known.
['kanji', 'survival'].forEach(id => registerJaType({
  id, render: renderKanaKanjiQuestion, missedItem: false,
  // As a flashcard: the kanji, then Kanji Cards' back - meaning, readings,
  // example words (ja/kanji.js).
  cardFront: (q, { charDisplay }) => {
    charDisplay.style.fontFamily = JP_FONT;
    const len = [...q.char].length;
    charDisplay.style.fontSize = len <= 2 ? '100px' : len === 3 ? '72px' : '56px';
    charDisplay.innerHTML = markSmallKana(q.char);
  },
  cardBack: q => kanjiCardBackHtml(q),
  card: (q, value) => {
    const o = value === q.answer ? { jp: q.char, en: q.answer, rd: (q.options.find(x => x.en === value) || {}).rd } : q.options.find(x => x.en === value);
    return o ? { later: o.jp, target: true, item: { jp: o.jp, romaji: o.rd || '', en: o.en, speakAs: KANJI_READINGS[o.jp + '|' + o.en] } } : null;
  },
  scoreKey: q => kanjiScoreKey(q), // a single kanji: its Kanji Cards card (ja/kanji.js)
  speechText: q => KANJI_READINGS[q.char + '|' + q.answer] || q.char,
}));

// ---- Words ----------------------------------------------------------------------

// A bracket in a meaning that holds the word itself gives the answer away
// (22 Dec 2026: よく's "often / well (よく わかります)" was the only option with
// よく in it). Such a bracket is hidden until the question is answered, then
// shown, where the example helps. Brackets without the word (なん's "before
// です/だ…") stay: they help choose without giving anything away.
function jaGiveawayHtml(text, word) {
  const w = String(word || '').replace(/[〜~]/g, '');
  const L = Math.min(2, w.length), bits = [];
  for (let i = 0; L && i + L <= w.length; i++) bits.push(w.slice(i, i + L));
  return escapeHtmlText(String(text || '')).replace(/\s*\([^()]*\)/g, br =>
    bits.some(b => br.includes(b)) ? `<span class="jp-give" style="display:none">${br}</span>` : br);
}
function jaRevealGiveaways() { document.querySelectorAll('.jp-give').forEach(s => { s.style.display = ''; }); }

registerJaType({
  id: 'word',
  // A word's question (word lists, tiles, Random): the answer is the
  // reading (romaji); the options carry reading and meaning; and it brings
  // "also written", the kanji reading breakdown, where it was seen, and
  // what the voice should say (speakAs: 骨 is hone, not kotsu).
  build: (item, pool, groupKey) => {
    const correct = item.romaji;
    const distractorItems = pickDistractorItems(pool, item, 3);
    const allItems = shuffle([item, ...distractorItems]);
    return {
      char: item.jp,
      answer: correct,
      answerRomaji: correct,
      answerEn: item.en,
      disp: 'word',
      groupKey: groupKey,
      options: allItems.map(w => ({ en: w.en, jp: w.jp, rd: w.romaji })),
      hint: item.en,
      altForm: item.altForm,
      altIsStandard: item.altIsStandard,
      altAfterAnswer: item.altAfterAnswer,
      kanjiReading: item.kanjiReading,
      seenAs: item.seenAs,
      source: item.source,
      speakAs: item.speakAs,
      note: item.note,
      opp: item.opp,
      adjKind: jaAdjKind(item),
    };
  },
  scoreKey: q => q.char + '|' + (q.answerEn || q.answer),
  // A flashcard's back (14 Nov 2026): the other side and the reading, with
  // the notes an answer brings (normally written, the な / い example).
  cardBack: q => {
    // A picture card (See it, say it): the back is the word, then its meaning.
    if (q.picFront) {
      const alt = q.altForm && q.altIsStandard ? `<div class="feedback-standard-note">${tx('q.normallyWritten', { w: markSmallKana(q.altForm) })}</div>` : '';
      return `<div class="say-answer jp-font">${markSmallKana(q.char)}</div><div class="card-reading">${escapeHtmlText(q.answerRomaji)} · ${escapeHtmlText(q.answerEn)}</div>` + alt + jaAdjNoteHtml(q);
    }
    const main = vocabReversed
      ? `<div class="say-answer jp-font">${markSmallKana(q.char)}</div>`
      : `<div class="say-answer">${escapeHtmlText(q.answerEn)}</div>`;
    const alt = q.altForm ? `<div class="feedback-standard-note">${q.altIsStandard ? tx('q.normallyWritten', { w: markSmallKana(q.altForm) }) : tx('q.alsoSeenAs', { w: markSmallKana(q.altForm) })}</div>` : '';
    const opp = q.opp ? `<div class="feedback-standard-note">${escapeHtmlText(oppositeNote(q))}</div>` : '';
    return main + `<div class="card-reading">${escapeHtmlText(q.answerRomaji)}</div>` + alt + jaAdjNoteHtml(q) + opp;
  },
  // Some words are ambiguous to a voice (骨: hone or kotsu), so they carry
  // the kana to say (speakAs).
  speechText: q => q.speakAs || q.char,
  reveal: () => jaRevealGiveaways(),
  // From English the meaning fills in; otherwise the card has the reading and
  // the meaning already, and the kana is a hold away.
  card: (q, value, i) => {
    const o = q.options[i];
    return { later: vocabReversed ? o.en : '', item: wordForCard(o.jp, o.en, o.rd) };
  },
  // After a listening answer, the word heard is shown (tap to hear again).
  revealListen: q => {
    if (!(listenMode && !vocabReversed)) return;
    const charDisplay = document.getElementById('q-char');
    if (!charDisplay || !charDisplay.querySelector('.listen-play')) return;
    charDisplay.innerHTML = markSmallKana(q.char);
    charDisplay.style.cursor = 'pointer';
    charDisplay.onclick = () => speakJapanese(getSpeechText(q));
  },
  render: (q, ui) => {
    const { charDisplay, container, promptEl } = ui;
    if (vocabReversed) {
      // Reversed: the prompt is always the English meaning and the options
      // are Japanese. Not tied to drill by meaning (that's forward only).
      // q.char stays the Japanese throughout (scoring and hints read it);
      // only what's shown as the prompt changes.
      const promptText = q.answerEn;
      charDisplay.style.fontFamily = SANS;
      const len = promptText.length;
      charDisplay.style.fontSize = len <= 8 ? '56px' : len <= 16 ? '40px' : '30px';
      charDisplay.innerHTML = jaGiveawayHtml(promptText, q.char);
      promptEl.textContent = typeAnswerMode ? tx('drill.typeThis') : tx('q.whichWordMatches');
      q.answer = q.char;
      if (typeAnswerMode) {
        renderTypeAnswerInput(container, tx('q.typeItInJapanese'), raw => chooseTypedJapanese(raw, q), true);
        return;
      }
      // The line under each option must not be the prompt's own field, or
      // the answer could be found by matching text without reading any
      // Japanese - the prompt is English, so it's the romaji.
      jaOptions(container, q.options, q,
        (o, idx) => `<span class="opt-num">${idx + 1}</span><span class="opt-rd opt-kana" style="font-size:${optKanaSize(o.jp)}px">${markSmallKana(o.jp)}</span><span class="opt-en ro-aid">(${o.rd})</span>`,
        o => o.jp);
      return;
    }
    charDisplay.style.fontFamily = JP_FONT;
    const len = [...q.char].length;
    charDisplay.style.fontSize = len <= 4 ? '72px' : len <= 6 ? '56px' : '40px';
    charDisplay.innerHTML = markSmallKana(q.char);
    promptEl.textContent = drillByMeaning ? tx('q.whatWordMeans') : tx('q.howReadWord');
    if (listenMode && soundAllowed()) renderListenPrompt(q, charDisplay, typeAnswerMode ? tx('q.typeWhatYouHearRomaji') : (drillByMeaning ? tx('drill.whatDoesItMeanHeard') : tx('sounds.whichHeard')));
    const topField = drillByMeaning ? 'en' : 'rd';
    const bottomField = drillByMeaning ? 'rd' : 'en';
    q.answer = drillByMeaning ? q.answerEn : q.answerRomaji;
    if (typeAnswerMode) {
      // Typing rules out drill by meaning, so this always asks for the reading.
      renderTypeAnswerInput(container, tx('q.typeTheRomaji'), raw => chooseTyped(raw, q.answer, q.char), false);
      return;
    }
    jaOptions(container, q.options, q,
      (o, idx) => {
        const show = f => f === 'en' ? jaGiveawayHtml(o.en, o.jp) : o[f];
        return `<span class="opt-num">${idx + 1}</span><span class="opt-rd">${show(topField)}</span><span class="opt-en${drillByMeaning ? ' ro-aid' : ''}">(${show(bottomField)})</span>`;
      },
      o => o[topField]);
  },
});

// ---- Numbers, times, counters (scored in small steps) -------------------------

// A number's or time's card: the figure its reading stands for.
function jaFigureCard(o) {
  return { later: o.fig || '', item: { jp: o.jp, romaji: o.rd !== o.jp ? o.rd : numReadingToRomaji(o.jp), en: o.fig || '' } };
}
// All numbers share one score (and all times, all counters): it's the
// skill being scored, not each figure.
registerJaType({
  id: 'number', scoring: 'consistency',
  scoreKey: () => 'numbers-consistency', speechText: q => q.answer,
  card: (q, value, i) => jaFigureCard(q.options[i]),
  render: (q, { charDisplay, container, promptEl }) => {
    charDisplay.style.fontFamily = SANS;
    charDisplay.style.fontSize = '72px';
    charDisplay.textContent = q.char;
    promptEl.textContent = tx('q.readNumber');
    jaOptions(container, q.options, q,
      (o, idx) => `<span class="opt-num">${idx + 1}</span><span class="opt-jp">${markSmallKana(o.en)}</span><span class="opt-rd ro-aid">${numReadingToRomaji(o.en)}</span>`,
      o => o.en);
  },
});
registerJaType({
  id: 'time', scoring: 'consistency',
  scoreKey: () => 'times-consistency', speechText: q => q.answer,
  card: (q, value, i) => jaFigureCard(q.options[i]),
  render: (q, { charDisplay, container, promptEl }) => {
    charDisplay.style.fontFamily = SANS;
    const len = q.char.length;
    charDisplay.style.fontSize = len <= 8 ? '56px' : len <= 13 ? '40px' : '36px';
    charDisplay.textContent = q.char;
    promptEl.textContent = tx('q.sayTime');
    jaOptions(container, q.options, q,
      (o, idx) => `<span class="opt-num">${idx + 1}</span><span class="opt-jp">${markSmallKana(o.jp)}</span><span class="opt-rd ro-aid">${o.rd}</span>`,
      o => o.en);
  },
});
// The same the other way: the Japanese a figure or a count is said as
// (q.says: what each choice is in Japanese, [kana, romaji]).
function jaReadingCard(q, value) {
  const s = q.says && q.says[value];
  return s ? { later: s[0], target: true, item: { jp: s[0], romaji: s[1], en: value } } : null;
}
// The mirror image of numbers and times: those test reading the number;
// this tests the counter, so the prompt is the reading (in romaji - kana
// would bring reading back in) and the options are English, one per
// counter in play this round.
// The answer here is English, so what's spoken is the kana reading.
registerJaType({
  id: 'counter', scoring: 'consistency',
  scoreKey: () => 'counters-consistency', speechText: q => q.kana,
  card: (q, value) => jaReadingCard(q, value),
  render: (q, { charDisplay, container, promptEl }) => {
    charDisplay.style.fontFamily = SANS;
    const len = q.char.length;
    charDisplay.style.fontSize = len <= 8 ? '56px' : len <= 14 ? '44px' : '34px';
    charDisplay.textContent = q.char;
    promptEl.textContent = tx('q.counterWhat');
    jaOptions(container, q.options, q,
      (o, idx) => `<span class="opt-num">${idx + 1}</span><span class="opt-rd">${o.en}</span>`,
      o => o.en);
  },
});

// Numbers and times the other way (17 Dec 2026): the Japanese, read or heard,
// and the figure to pick (ja/numbers.js, buildNumberBackDeck). The romaji
// comes after the answer; while reading, the Aa button gives it as a hint.
['numback', 'timeback'].forEach(id => registerJaType({
  id, scoring: 'consistency', longOptions: true,
  scoreKey: q => q.scoreKey, speechText: q => q.jp,
  feedbackExtra: q => ` — ${escapeHtmlText(q.answerRomaji)}`,
  card: (q, value) => jaReadingCard(q, value),
  answerHtml: (q, a) => escapeHtmlText(a),
  revealListen: q => {
    const cd = document.getElementById('q-char');
    if (!cd || !cd.querySelector('.listen-play')) return;
    showBackJapanese(q, cd);
    cd.style.cursor = 'pointer';
    cd.onclick = () => speakTarget(q.jp);
  },
  render: (q, { charDisplay, container, promptEl }) => {
    const num = id === 'numback';
    if (q.listen && soundAllowed()) renderListenPrompt(q, charDisplay, num ? tx('q.hearNumber') : tx('q.hearTime'));
    else { showBackJapanese(q, charDisplay); promptEl.textContent = num ? tx('q.readNumberBack') : tx('q.readTimeBack'); }
    jaOptions(container, q.options, q,
      (o, idx) => `<span class="opt-num">${idx + 1}</span><span class="opt-jp">${escapeHtmlText(o)}</span>`,
      o => o);
  },
}));
// Numbers and times typed (18 Dec 2026, ja/numbers.js startTypeChallenge):
// the figure, and a box for its reading in kana or romaji.
['numtype', 'timetype'].forEach(id => registerJaType({
  id, scoring: 'consistency',
  scoreKey: q => q.scoreKey, speechText: q => q.jp,
  render: (q, { charDisplay, container, promptEl }) => {
    charDisplay.style.fontFamily = SANS;
    const len = q.figure.length;
    charDisplay.style.fontSize = len <= 8 ? '56px' : len <= 13 ? '40px' : '32px';
    charDisplay.textContent = q.figure;
    promptEl.textContent = id === 'numtype' ? tx('q.typeNumber') : tx('q.typeTime');
    renderTypeAnswerInput(container, tx('q.typeKanaOrRomaji'), raw => chooseTypedReading(raw, q), false);
  },
}));
// Say how many (ja/numbers.js buildCounterSayDeck): the English count, and
// four Japanese counts to pick from.
registerJaType({
  id: 'countsay', scoring: 'consistency',
  scoreKey: q => q.scoreKey, speechText: q => q.jp,
  feedbackExtra: q => ` — ${escapeHtmlText(q.answerRomaji)}` + (q.counterKey === 'nin' && q.n === 7 ? ` ${tx('q.alsoShichinin')}` : ''),
  answerHtml: (q, a) => markSmallKana(a),
  // A real count says what it counts; a wrong sound change (さんひき) isn't
  // one, and says so, with nothing to hear.
  card: (q, value) => {
    if (value === q.jp) return { later: q.char, item: { jp: q.jp, romaji: q.answerRomaji, en: q.char } };
    for (const u of Object.values(COUNTER_ITEM_UNITS)) {
      const it = u.items.find(x => x[0] === value);
      if (it) { const en = `${u.items.indexOf(it) + 1}: ${u.desc}`; return { later: en, item: { jp: it[0], romaji: it[1], en } }; }
    }
    return { later: tx('q.notAForm') };
  },
  render: (q, { charDisplay, container, promptEl }) => {
    charDisplay.style.fontFamily = SANS;
    charDisplay.style.fontSize = q.char.length <= 12 ? '40px' : q.char.length <= 20 ? '32px' : '26px';
    charDisplay.textContent = q.char;
    promptEl.textContent = tx('q.countSay');
    jaOptions(container, q.options, q,
      (o, idx) => `<span class="opt-num">${idx + 1}</span><span class="opt-rd opt-kana" style="font-size:${optKanaSize(o)}px">${markSmallKana(o)}</span>`,
      o => o);
  },
});
function showBackJapanese(q, el) {
  const len = [...q.jp].length;
  el.style.fontFamily = JP_FONT;
  el.style.fontSize = len <= 8 ? '44px' : len <= 14 ? '34px' : len <= 20 ? '28px' : '22px';
  el.innerHTML = q.jp.split(' ').map(p => `<span style="white-space:nowrap">${markSmallKana(p)}</span>`).join(' ');
}

// ---- Verb forms, particles, small っ -------------------------------------------

// Each verb form, particle and small っ word is scored under its own key,
// set when the deck is built ('verbform:たべます|pastNeg', 'particle|で',
// 'sokuon|きって').
// A verb form is spoken as shown - or reversed, where that would give the
// answer away, just the verb.
registerJaType({
  id: 'verbform', scoreKey: q => q.scoreKey,
  speechText: q => q.reverse ? q.verbJp : q.formJp,
  render: (q, ui) => renderVerbFormQuestion(q, ui.charDisplay, ui.container),
});
// After answering, the word is shown with its reading and meaning (tap to
// hear it again).
// Picture sentences (ja/pictures.js): flashcards only - the front is the
// picture and its chips, the back the app's sentence (said for you).
registerJaType({
  id: 'picsent', scoreKey: q => q.scoreKey,
  speechText: q => sayParticles(q.sentence.jp),
  render: (q, ui) => renderCardQuestion(q, QUESTION_TYPES.picsent, ui),
  cardBack: q => `<div class="say-answer jp-font psent-jp">${markSmallKana(q.sentence.jp)}</div><div class="card-reading">${escapeHtmlText(q.sentence.ro)}</div><div class="psent-en">${escapeHtmlText(q.sentence.en)}</div>`,
  feedbackExtra: () => '',
});

// See it, pick the word (core/pictures.js) and Opposites with pictures (ja/pictures.js).
registerJaType(Object.assign({}, PICTURE_TYPES.picword, {
  feedbackExtra: q => ` — ${escapeHtmlText(q.answerEn)}`,   // no romaji after a picture answer: it's a hold away (19 Dec 2026)
}));
// An opposite's card has its meaning filled in already (reveal below); this
// is its bubble. en can be two meanings joined, so the word is found by the first.
function jaOppositeCard(o) {
  if (!o || o.value === ADJ_OPP_NONE) return null;
  const first = o.en.split(' / ')[0], w = findVocabWord(o.value + '|' + o.en) || findVocabWord(o.value + '|' + first) || findVocabWord(o.value) || {};
  return { item: { jp: o.value, romaji: w.romaji || '', en: o.en, speakAs: w.speakAs, pic: o.pic || wordPictureName(w.jp, w.en) } };
}
registerJaType({
  id: 'picopp', scoreKey: q => q.scoreKey,
  speechText: q => q.char,
  render: (q, ui) => renderPicOppQuestion(q, ui),
  reveal: () => document.querySelectorAll('.opt .picopp-en').forEach(s => { s.style.visibility = ''; }),
  card: (q, value, i) => jaOppositeCard(q.options[i]),
  feedbackExtra: q => ` — ${markSmallKana(q.char)} = ${escapeHtmlText(q.meaning)}`,
  answerHtml: (q, a) => a === ADJ_OPP_NONE ? tx('opp.none') : markSmallKana(a),
});

// Hear it, pick the picture (core/pictures.js): after answering, every
// picture shows its word.
registerJaType(Object.assign({}, PICTURE_TYPES.picpick, {
  feedbackExtra: q => ` — ${escapeHtmlText(q.answerEn)}`,   // no romaji after a picture answer: it's a hold away (19 Dec 2026)
}));
// See it, hear the words (core/pictures.js, 17 Dec 2026).
registerJaType(Object.assign({}, PICTURE_TYPES.pichear, {
  feedbackExtra: q => ` — ${escapeHtmlText(q.answerEn)}`,   // no romaji after a picture answer: it's a hold away (19 Dec 2026)
}));

// Adjective opposites (ja/forms.js): after answering, every choice shows
// its meaning, and the word itself is named in the feedback.
registerJaType({
  id: 'adjopp', scoreKey: q => q.scoreKey,
  speechText: q => q.char,
  render: (q, ui) => renderAdjOppQuestion(q, ui.charDisplay, ui.container),
  reveal: () => document.querySelectorAll('.opt .adjopp-en').forEach(s => { s.style.visibility = ''; }),
  card: (q, value, i) => jaOppositeCard(q.options[i]),
  feedbackExtra: q => ` — ${markSmallKana(q.char)} = ${q.meaning}`,
  answerHtml: (q, a) => a === ADJ_OPP_NONE ? tx('opp.none') : markSmallKana(a),
});
registerJaType({
  id: 'sokuon', scoreKey: q => q.scoreKey,
  card: (q, value) => { const w = q.pair.find(x => x.jp === value); return w ? { item: { jp: w.jp, romaji: w.romaji, en: w.en } } : null; },
  render: (q, ui) => renderSokuonQuestion(q, ui.charDisplay, ui.container),
  revealListen: q => {
    const cd = document.getElementById('q-char');
    if (!cd) return;
    cd.innerHTML = `<div class="sk-reveal">${markSmallKana(q.answer)}</div><div class="sk-reveal-sub">${q.romaji} — ${q.en}</div>`;
    cd.style.cursor = 'pointer';
    cd.onclick = () => speakJapanese(q.answer);
  },
});
registerJaType({
  id: 'particle', scoreKey: q => q.scoreKey,
  // Drill missed: fresh sentences, never the same ones again (21 Dec 2026).
  retry: items => particleRetryDeck(items),
  // The use this gap shows (20 Dec 2026), as on the particle pages.
  feedbackExtra: q => q.use ? `<div class="pt-use">${escapeHtmlText(q.answer + ' — ' + particleUseLabel(q.answer, q.use))}</div>` : '',
  render: (q, ui) => renderParticleQuestion(q, ui.charDisplay, ui.container),
  // Fill the gap; accepted alternatives light up too, so it's clear both
  // are right.
  reveal: q => {
    const answer = q.answer;
    const blank = document.querySelector('#q-char .pt-blank');
    if (blank) { blank.textContent = answer; blank.classList.add('filled'); }
    (q.accepted || []).forEach(a => {
      const b = document.querySelector(`#q-options .opt[data-value="${a}"]`);
      if (b) b.classList.add('correct');
    });
  },
});

// ---- Shown with every question (APP.beforeQuestion) ----------------------------

function jaBeforeQuestion(q, ui) {
  // A picture card (See it, say it) counts as reversed: the word is the answer.
  const reversedWordItem = q.disp === 'word' && (vocabReversed || q.picFront);
  // "also written:" - held back for altIsStandard (it becomes "Normally
  // shown as" after answering, so it isn't shown twice), for altAfterAnswer
  // (loanwords now in katakana keep the early hiragana spelling, which would
  // give the reading away), and on any reversed word (Japanese shown before
  // answering would give away what's being tested).
  const altEl = document.getElementById('q-alt-form');
  if (altEl) {
    if (q.altForm && !q.altIsStandard && !q.altAfterAnswer && !reversedWordItem) {
      altEl.innerHTML = tx('q.alsoWritten', { w: markSmallKana(q.altForm) });
      altEl.style.display = 'block';
    } else {
      altEl.style.display = 'none';
    }
  }

  // The romaji button: forward word questions only. A kanji word has it
  // greyed out only when there's no reading breakdown and no recorded reason
  // why not. The revealed reading always starts hidden, so it can never
  // carry over from the previous question.
  const romajiBtn = document.getElementById('romaji-btn');
  if (romajiBtn) {
    const eligible = (q.disp === 'word' && !vocabReversed && !q.picFront && q.answerRomaji)
      || ((q.disp === 'numback' || q.disp === 'timeback') && !q.listen);
    romajiBtn.style.display = eligible ? 'inline-flex' : 'none';
    const hasKanji = eligible && KANJI_CHAR_RE.test(q.char);
    romajiBtn.disabled = hasKanji && !q.kanjiReading && !q.kanjiReadingBlocked;
    romajiBtn.title = romajiBtn.disabled
      ? tx('q.noBreakdown')
      : (hasKanji && !q.kanjiReading ? tx('q.showBreakdown') : tx('sb.showRomaji'));
  }
  const romajiReveal = document.getElementById('q-romaji-reveal');
  if (romajiReveal) {
    romajiReveal.style.display = 'none';
    romajiReveal.textContent = '';
  }

  // The particle drill's 4-across layout and small っ's big kana are set by
  // those questions only.
  ui.container.classList.remove('pt-options');
  ui.container.classList.remove('sk-options');

  // Counter quiz: which counters are in play this round (the prompt and
  // options don't say). One unbreakable chip per counter; "(general)" is
  // left to the selection screen.
  const reminderEl = document.getElementById('q-counter-quiz-reminder');
  if (reminderEl) {
    if (q.disp === 'counter' && q.quizCounters) {
      reminderEl.innerHTML = '<span class="cq-testing">' + tx('q.testing') + '</span> ' + q.quizCounters.map(k => {
        const unit = COUNTER_ITEM_UNITS[k];
        const desc = unit.desc.replace(/\s*\(general\)$/, '');
        return '<span class="cq-chip">' + markSmallKana(unit.label + ' ' + desc) + '</span>';
      }).join(' ');
      reminderEl.style.display = 'block';
    } else {
      reminderEl.style.display = 'none';
    }
  }
}
