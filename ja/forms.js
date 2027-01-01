// Japanese - verb and adjective forms, particles and small っ (2026-11-08,
// step 6 of the move onto the core). The rules for the forms are the
// language's (lang/ja.js, LANG.forms); here they get their own names, as
// Japanese's code has always called them, beside the drills, the forms
// popup and the conjugation references. Loaded before ja/kana.js.
const { VERB_FORM_KEYS, VERB_FORM_LABELS, VERB_FORM_SECTIONS, ENGLISH_IRREGULAR_PAST, ENGLISH_DOUBLED_PAST, englishPastWord, verbEnglishForms, verbForms, adjIStem, ADJ_FORM_KEYS, ADJ_FORM_LABELS, adjEnWord, PARTICLE_SET, PARTICLE_ROMAJI } = LANG.forms;

// Shared Japanese speech (tap-to-hear and hold-to-peek) - same voice
// settings as the drill's speakCurrent().
// SPOKEN PARTICLES (2026-10-24, Andrew: "はは は" was read "haha ha"). The
// voice can't always tell the particle は (wa) from the kana は (ha) once the
// sentence is joined up - ははは even sounds like laughing. Where the app knows
// a token is a particle (a space before it), it's spoken as わ / え. Speech only;
// nothing on screen changes.
function sayParticles(textWithSpaces) {
  return String(textWithSpaces || '').replace(/(^|\s)は(?=\s|$|。|か)/g, '$1わ').replace(/(^|\s)へ(?=\s|$|。)/g, '$1え').replace(/[\s。]/g, '');
}

// Verb forms question (see buildVerbFormDeck). Direction is stored on the
// question itself, so a resumed session renders the way it was started.
function renderVerbFormQuestion(q, charDisplay, container) {
  const promptEl = document.getElementById('q-prompt');
  if (!q.reverse) {
    charDisplay.style.fontFamily = "'BIZ UDPGothic', sans-serif";
    const len = [...q.char].length;
    charDisplay.style.fontSize = len <= 5 ? '56px' : len <= 8 ? '44px' : '34px';
    charDisplay.innerHTML = markSmallKana(q.char);
    promptEl.textContent = tx('q.whichFormIsThis', { kind: q.kindWord || tx('q.verbWord') });
  } else {
    charDisplay.style.fontFamily = "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    charDisplay.style.fontSize = '36px';
    charDisplay.innerHTML = `${q.formLabel || VERB_FORM_LABELS[q.verbForm]}<div class="vf-q-verb">${markSmallKana(q.verbJp)}</div><div class="vf-q-en">${q.verbEn}</div>`;
    promptEl.textContent = q.typed ? tx('q.typeThisForm', { kind: q.kindWord || tx('q.verbWord') }) : tx('q.whichIsThisForm', { kind: q.kindWord || tx('q.verbWord') });
    if (q.typed) {
      renderTypeAnswerInput(container, tx('drill.typeFormPlaceholder'), raw => chooseTypedVerbForm(raw, q), true);
      return;
    }
  }
  q.options.forEach((o, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt';
    btn.innerHTML = o.jp
      ? `<span class="opt-num">${idx + 1}</span><span class="opt-rd opt-kana" style="font-size:${optKanaSize(o.top)}px">${markSmallKana(o.top)}</span><span class="opt-en">(${o.sub})</span>`
      : `<span class="opt-num">${idx + 1}</span><span class="opt-rd">${o.top}</span>`;
    btn.dataset.value = o.value;
    btn.onclick = () => choose(btn, o.value, q.answer, q.char);
    container.appendChild(btn);
  });
}

// Verb forms, reversed + Type: type the form itself, so it can't be answered
// from the ending alone. Same leniency as typed vocab (normaliseTypedJapanese).
function chooseTypedVerbForm(rawInput, q) {
  if (answered) return;
  answered = true;
  const input = document.getElementById('type-answer-input');
  const submitBtn = document.getElementById('type-answer-submit');
  if (input) input.disabled = true;
  if (submitBtn) submitBtn.disabled = true;
  const typed = normaliseTypedJapanese(rawInput);
  const isCorrect = !!typed && [q.formJp, ...(q.formKanji || [])].some(f => normaliseTypedJapanese(f) === typed);
  // A verb form one kana out is usually the ending itself (たべません / たべました),
  // which is the whole point of the question - so no "nearly" here.
  if (input) input.classList.add(isCorrect ? 'correct' : 'wrong');
  recordTypedAnswer(q, isCorrect ? 'exact' : 'wrong');
  const fb = document.getElementById('q-feedback');
  if (isCorrect) {
    score++;
    fb.innerHTML = `${tx('drill.correct')} (${q.hint})`;
    fb.className = 'feedback good';
  } else {
    wrong++;
    fb.innerHTML = tx('drill.notQuite', { a: markSmallKana(q.formJp) }) + ` (${q.hint})`;
    fb.className = 'feedback bad';
    const missedKey = q.char + '|' + q.answer;
    if (!missed.includes(missedKey)) { missed.push(missedKey); missedItems.push(q); }
  }
  document.getElementById('stat-correct').textContent = score;
  document.getElementById('stat-wrong').textContent = wrong;
  const nextBtn = document.getElementById('next-btn');
  nextBtn.style.visibility = 'visible';
  nextBtn.innerHTML = (current + 1 < deck.length ? tx('drill.next') : tx('drill.seeResults')) + '<span class="kbd-hint">' + tx('drill.keySpace') + '</span>';
}

// ます-form tense/+-/- reference. Split into two tables rather than one -
// tried as a single 20-verb list first, but the pill row got genuinely hard
// to scan, and the two halves aren't just an arbitrary batch split: CORE is
// the original Lesson 5 set (none of these take a direct object), OBJECTS
// is Week 6's set, all of which take を except あいます. That's a real
// grammatical line, not just "old words vs new words", so splitting the
// reference along it is more than a fix for a crowded screen - it's the
// more accurate way to present it. Each table's own reference screen still
// uses the same "pills up top, one selected item's detail below" pattern
// (see showVerbConjugationReferenceFor below).
//
// This conjugation is completely regular in both tables - every ます-form
// verb in Japanese follows the exact same four-way pattern (stem+ます /
// stem+ません / stem+ました / stem+ませんでした), including べんきょうします and
// します: する verbs are irregular in dictionary form, but once already in
// ます-form the suffixing is identical to everything else here. Written out
// directly rather than derived from a stem, same call as TIME_UNIT_TABLE
// above: a handful of fixed, well-known forms don't need a generator, they
// need to be right.
// Each verb also carries its たい-form ("want to ~") - stem + たい, fully
// regular for every verb here (even べんきょうします/します, since する-verbs are
// only irregular in DICTIONARY form; once you're already at the ます-stem,
// たい suffixes on exactly the same way as everywhere else). Checked every
// entry by hand for anything that reads oddly in English (おわりたい "want to
// finish", おきたい "want to get up", あいたい "want to meet" all sounded like
// candidates for being odd, but all are completely normal things to say)
// before adding. たい itself then conjugates like an い-adjective, NOT like a
// verb - たい/たくない/たかった/たくなかった - which is a genuinely different
// conjugation pattern to the ます-form grid above it, and not one the app
// has shown anywhere else yet.
const VERB_CONJUGATION_TABLE_CORE = [
  {
    key: 'kimasu', en: 'to come', nonPastAff: ['きます', 'kimasu'], nonPastNeg: ['きません', 'kimasen'],
    pastAff: ['きました', 'kimashita'], pastNeg: ['きませんでした', 'kimasendeshita'],
    tai: { nonPastAff: ['きたい', 'kitai'], nonPastNeg: ['きたくない', 'kitakunai'], pastAff: ['きたかった', 'kitakatta'], pastNeg: ['きたくなかった', 'kitakunakatta'] },
  },
  {
    key: 'owarimasu', en: 'to finish', nonPastAff: ['おわります', 'owarimasu'], nonPastNeg: ['おわりません', 'owarimasen'],
    pastAff: ['おわりました', 'owarimashita'], pastNeg: ['おわりませんでした', 'owarimasendeshita'],
    tai: { nonPastAff: ['おわりたい', 'owaritai'], nonPastNeg: ['おわりたくない', 'owaritakunai'], pastAff: ['おわりたかった', 'owaritakatta'], pastNeg: ['おわりたくなかった', 'owaritakunakatta'] },
  },
  {
    key: 'okimasu', en: 'to get up', nonPastAff: ['おきます', 'okimasu'], nonPastNeg: ['おきません', 'okimasen'],
    pastAff: ['おきました', 'okimashita'], pastNeg: ['おきませんでした', 'okimasendeshita'],
    tai: { nonPastAff: ['おきたい', 'okitai'], nonPastNeg: ['おきたくない', 'okitakunai'], pastAff: ['おきたかった', 'okitakatta'], pastNeg: ['おきたくなかった', 'okitakunakatta'] },
  },
  {
    key: 'ikimasu', en: 'to go', nonPastAff: ['いきます', 'ikimasu'], nonPastNeg: ['いきません', 'ikimasen'],
    pastAff: ['いきました', 'ikimashita'], pastNeg: ['いきませんでした', 'ikimasendeshita'],
    tai: { nonPastAff: ['いきたい', 'ikitai'], nonPastNeg: ['いきたくない', 'ikitakunai'], pastAff: ['いきたかった', 'ikitakatta'], pastNeg: ['いきたくなかった', 'ikitakunakatta'] },
  },
  {
    key: 'yasumimasu', en: 'to rest / take a day off', nonPastAff: ['やすみます', 'yasumimasu'], nonPastNeg: ['やすみません', 'yasumimasen'],
    pastAff: ['やすみました', 'yasumimashita'], pastNeg: ['やすみませんでした', 'yasumimasendeshita'],
    tai: { nonPastAff: ['やすみたい', 'yasumitai'], nonPastNeg: ['やすみたくない', 'yasumitakunai'], pastAff: ['やすみたかった', 'yasumitakatta'], pastNeg: ['やすみたくなかった', 'yasumitakunakatta'] },
  },
  {
    key: 'kaerimasu', en: 'to return / go home', nonPastAff: ['かえります', 'kaerimasu'], nonPastNeg: ['かえりません', 'kaerimasen'],
    pastAff: ['かえりました', 'kaerimashita'], pastNeg: ['かえりませんでした', 'kaerimasendeshita'],
    tai: { nonPastAff: ['かえりたい', 'kaeritai'], nonPastNeg: ['かえりたくない', 'kaeritakunai'], pastAff: ['かえりたかった', 'kaeritakatta'], pastNeg: ['かえりたくなかった', 'kaeritakunakatta'] },
  },
  {
    key: 'nemasu', en: 'to sleep / go to bed', nonPastAff: ['ねます', 'nemasu'], nonPastNeg: ['ねません', 'nemasen'],
    pastAff: ['ねました', 'nemashita'], pastNeg: ['ねませんでした', 'nemasendeshita'],
    tai: { nonPastAff: ['ねたい', 'netai'], nonPastNeg: ['ねたくない', 'netakunai'], pastAff: ['ねたかった', 'netakatta'], pastNeg: ['ねたくなかった', 'netakunakatta'] },
  },
  {
    key: 'benkyoushimasu', en: 'to study', nonPastAff: ['べんきょうします', 'benkyoushimasu'], nonPastNeg: ['べんきょうしません', 'benkyoushimasen'],
    pastAff: ['べんきょうしました', 'benkyoushimashita'], pastNeg: ['べんきょうしませんでした', 'benkyoushimasendeshita'],
    tai: { nonPastAff: ['べんきょうしたい', 'benkyoushitai'], nonPastNeg: ['べんきょうしたくない', 'benkyoushitakunai'], pastAff: ['べんきょうしたかった', 'benkyoushitakatta'], pastNeg: ['べんきょうしたくなかった', 'benkyoushitakunakatta'] },
  },
  {
    key: 'hatarakimasu', en: 'to work', nonPastAff: ['はたらきます', 'hatarakimasu'], nonPastNeg: ['はたらきません', 'hatarakimasen'],
    pastAff: ['はたらきました', 'hatarakimashita'], pastNeg: ['はたらきませんでした', 'hatarakimasendeshita'],
    tai: { nonPastAff: ['はたらきたい', 'hatarakitai'], nonPastNeg: ['はたらきたくない', 'hatarakitakunai'], pastAff: ['はたらきたかった', 'hatarakitakatta'], pastNeg: ['はたらきたくなかった', 'hatarakitakunakatta'] },
  },
];

// Week 6's object-taking verbs (all take を except あいます, which takes に -
// see the "を - the object particle" grammar note). Same regular ます-form
// conjugation pattern as VERB_CONJUGATION_TABLE_CORE above, します included:
// する is only irregular in dictionary form, and by the time it's already
// conjugated to します the suffixing behaves exactly like every other verb
// here (same reasoning as べんきょうします above).
const VERB_CONJUGATION_TABLE_OBJECTS = [
  {
    key: 'tabemasu', en: 'to eat', nonPastAff: ['たべます', 'tabemasu'], nonPastNeg: ['たべません', 'tabemasen'],
    pastAff: ['たべました', 'tabemashita'], pastNeg: ['たべませんでした', 'tabemasendeshita'],
    tai: { nonPastAff: ['たべたい', 'tabetai'], nonPastNeg: ['たべたくない', 'tabetakunai'], pastAff: ['たべたかった', 'tabetakatta'], pastNeg: ['たべたくなかった', 'tabetakunakatta'] },
  },
  {
    key: 'nomimasu', en: 'to drink', nonPastAff: ['のみます', 'nomimasu'], nonPastNeg: ['のみません', 'nomimasen'],
    pastAff: ['のみました', 'nomimashita'], pastNeg: ['のみませんでした', 'nomimasendeshita'],
    tai: { nonPastAff: ['のみたい', 'nomitai'], nonPastNeg: ['のみたくない', 'nomitakunai'], pastAff: ['のみたかった', 'nomitakatta'], pastNeg: ['のみたくなかった', 'nomitakunakatta'] },
  },
  {
    key: 'yomimasu', en: 'to read', nonPastAff: ['よみます', 'yomimasu'], nonPastNeg: ['よみません', 'yomimasen'],
    pastAff: ['よみました', 'yomimashita'], pastNeg: ['よみませんでした', 'yomimasendeshita'],
    tai: { nonPastAff: ['よみたい', 'yomitai'], nonPastNeg: ['よみたくない', 'yomitakunai'], pastAff: ['よみたかった', 'yomitakatta'], pastNeg: ['よみたくなかった', 'yomitakunakatta'] },
  },
  {
    key: 'mimasu', en: 'to watch / see', nonPastAff: ['みます', 'mimasu'], nonPastNeg: ['みません', 'mimasen'],
    pastAff: ['みました', 'mimashita'], pastNeg: ['みませんでした', 'mimasendeshita'],
    tai: { nonPastAff: ['みたい', 'mitai'], nonPastNeg: ['みたくない', 'mitakunai'], pastAff: ['みたかった', 'mitakatta'], pastNeg: ['みたくなかった', 'mitakunakatta'] },
  },
  {
    key: 'kikimasu', en: 'to listen', nonPastAff: ['ききます', 'kikimasu'], nonPastNeg: ['ききません', 'kikimasen'],
    pastAff: ['ききました', 'kikimashita'], pastNeg: ['ききませんでした', 'kikimasendeshita'],
    tai: { nonPastAff: ['ききたい', 'kikitai'], nonPastNeg: ['ききたくない', 'kikitakunai'], pastAff: ['ききたかった', 'kikitakatta'], pastNeg: ['ききたくなかった', 'kikitakunakatta'] },
  },
  {
    key: 'kakimasu', en: 'to write', nonPastAff: ['かきます', 'kakimasu'], nonPastNeg: ['かきません', 'kakimasen'],
    pastAff: ['かきました', 'kakimashita'], pastNeg: ['かきませんでした', 'kakimasendeshita'],
    tai: { nonPastAff: ['かきたい', 'kakitai'], nonPastNeg: ['かきたくない', 'kakitakunai'], pastAff: ['かきたかった', 'kakitakatta'], pastNeg: ['かきたくなかった', 'kakitakunakatta'] },
  },
  {
    key: 'kaimasu', en: 'to buy', nonPastAff: ['かいます', 'kaimasu'], nonPastNeg: ['かいません', 'kaimasen'],
    pastAff: ['かいました', 'kaimashita'], pastNeg: ['かいませんでした', 'kaimasendeshita'],
    tai: { nonPastAff: ['かいたい', 'kaitai'], nonPastNeg: ['かいたくない', 'kaitakunai'], pastAff: ['かいたかった', 'kaitakatta'], pastNeg: ['かいたくなかった', 'kaitakunakatta'] },
  },
  {
    key: 'suimasu', en: 'to smoke', nonPastAff: ['すいます', 'suimasu'], nonPastNeg: ['すいません', 'suimasen'],
    pastAff: ['すいました', 'suimashita'], pastNeg: ['すいませんでした', 'suimasendeshita'],
    tai: { nonPastAff: ['すいたい', 'suitai'], nonPastNeg: ['すいたくない', 'suitakunai'], pastAff: ['すいたかった', 'suitakatta'], pastNeg: ['すいたくなかった', 'suitakunakatta'] },
  },
  {
    key: 'torimasu', en: 'to take (a photo)', nonPastAff: ['とります', 'torimasu'], nonPastNeg: ['とりません', 'torimasen'],
    pastAff: ['とりました', 'torimashita'], pastNeg: ['とりませんでした', 'torimasendeshita'],
    tai: { nonPastAff: ['とりたい', 'toritai'], nonPastNeg: ['とりたくない', 'toritakunai'], pastAff: ['とりたかった', 'toritakatta'], pastNeg: ['とりたくなかった', 'toritakunakatta'] },
  },
  {
    key: 'shimasu', en: 'to do / play', nonPastAff: ['します', 'shimasu'], nonPastNeg: ['しません', 'shimasen'],
    pastAff: ['しました', 'shimashita'], pastNeg: ['しませんでした', 'shimasendeshita'],
    tai: { nonPastAff: ['したい', 'shitai'], nonPastNeg: ['したくない', 'shitakunai'], pastAff: ['したかった', 'shitakatta'], pastNeg: ['したくなかった', 'shitakunakatta'] },
  },
  {
    key: 'aimasu', en: 'to meet', nonPastAff: ['あいます', 'aimasu'], nonPastNeg: ['あいません', 'aimasen'],
    pastAff: ['あいました', 'aimashita'], pastNeg: ['あいませんでした', 'aimasendeshita'],
    tai: { nonPastAff: ['あいたい', 'aitai'], nonPastNeg: ['あいたくない', 'aitakunai'], pastAff: ['あいたかった', 'aitakatta'], pastNeg: ['あいたくなかった', 'aitakunakatta'] },
  },
];

// Which table the pill row/detail below are currently reading from - set by
// showVerbConjugationReferenceFor() each time either reference screen opens.
let verbConjActiveTable = VERB_CONJUGATION_TABLE_CORE;

let verbConjSelected = 'kimasu';

function populateVerbConjPills() {
  const row = document.getElementById('verb-conj-pills');
  if (!row) return;
  row.innerHTML = '';
  // Sorted alphabetically by English gloss for browsing, same as every
  // other selection screen in the app (sortItemsAlphabetically) - the
  // underlying tables stay in teaching order in storage, this is a display-
  // only sort computed fresh each time. Reused directly since these entries
  // already carry an `en` field in the same shape sortItemsAlphabetically
  // expects.
  sortItemsAlphabetically(verbConjActiveTable).forEach(v => {
    const btn = document.createElement('button');
    btn.className = 'level-pill' + (v.key === verbConjSelected ? ' active' : '');
    btn.innerHTML = markSmallKana(v.nonPastAff[0]);
    btn.onclick = () => setVerbConjVerb(v.key);
    row.appendChild(btn);
  });
}

function setVerbConjVerb(key) {
  verbConjSelected = key;
  populateVerbConjPills();
  renderVerbConjDetail();
}

function renderVerbConjDetail() {
  const container = document.getElementById('verb-conj-detail');
  if (!container) return;
  const v = verbConjActiveTable.find(x => x.key === verbConjSelected);
  const cell = (jp, romaji) => `
    <div class="tu-cell">
      <div class="tu-jp">${markSmallKana(jp)}</div><div class="tu-romaji">${romaji}</div>
    </div>
  `;
  container.innerHTML = `
    <div class="verb-conj-block">
      <div class="verb-conj-heading">${markSmallKana(v.nonPastAff[0])}<span class="verb-conj-en">${v.en}</span></div>
      <div class="verb-conj-table">
        <div class="tu-cell tu-header"></div>
        <div class="tu-cell tu-header">Affirmative</div>
        <div class="tu-cell tu-header">Negative</div>
        <div class="tu-cell tu-rowlabel">Non-past</div>
        ${cell(v.nonPastAff[0], v.nonPastAff[1])}
        ${cell(v.nonPastNeg[0], v.nonPastNeg[1])}
        <div class="tu-cell tu-rowlabel">Past</div>
        ${cell(v.pastAff[0], v.pastAff[1])}
        ${cell(v.pastNeg[0], v.pastNeg[1])}
      </div>
    </div>
    <div class="verb-conj-block">
      <div class="verb-conj-heading verb-conj-tai-heading">${markSmallKana(v.tai.nonPastAff[0])}<span class="verb-conj-en">"want to ${v.en.replace(/^to /, '')}"</span></div>
      <div class="verb-conj-table">
        <div class="tu-cell tu-header"></div>
        <div class="tu-cell tu-header">Affirmative</div>
        <div class="tu-cell tu-header">Negative</div>
        <div class="tu-cell tu-rowlabel">Non-past</div>
        ${cell(v.tai.nonPastAff[0], v.tai.nonPastAff[1])}
        ${cell(v.tai.nonPastNeg[0], v.tai.nonPastNeg[1])}
        <div class="tu-cell tu-rowlabel">Past</div>
        ${cell(v.tai.pastAff[0], v.tai.pastAff[1])}
        ${cell(v.tai.pastNeg[0], v.tai.pastNeg[1])}
      </div>
    </div>
  `;
}

// Shared by both verb-conjugation reference screens (core and object-taking
// verbs) - only the table, screen title and default-selected verb differ.
function showVerbConjugationReferenceFor(table, title, defaultKey) {
  // Only reachable through the Grammar notes hub - see showGrammarNotesHub().
  vocabRefBackTarget = 'grammar-notes-hub';
  verbConjActiveTable = table;
  verbConjSelected = defaultKey;
  document.getElementById('vocab-ref-title').textContent = title;
  const list = document.getElementById('vocab-ref-list');
  list.className = '';
  list.innerHTML = '';

  const pillRow = document.createElement('div');
  pillRow.className = 'level-filter-row';
  pillRow.id = 'verb-conj-pills';
  list.appendChild(pillRow);
  populateVerbConjPills();

  const detail = document.createElement('div');
  detail.id = 'verb-conj-detail';
  list.appendChild(detail);
  renderVerbConjDetail();

  const note = document.createElement('div');
  note.className = 'verb-conj-note';
  note.textContent = 'Only two tenses here, not three - Japanese ます-form doesn’t separate "present" from "future" the way English does. いきます alone covers both "I go" and "I will go"; context (or a time word like あした) carries the rest.';
  list.appendChild(note);

  const taiNote = document.createElement('div');
  taiNote.className = 'verb-conj-note';
  taiNote.textContent = 'The second grid ("want to ~") conjugates differently to the first - たい behaves like an い-adjective once it’s formed, not like a verb: たい → たくない (not たいません), たかった (not たいました), たくなかった. Same pattern as adjectives like たかい/たかくない/たかかった.';
  list.appendChild(taiNote);

  // Kept as taught (2026-10-07) - this grid covers the Level 2 verbs only.
  const laterNote = document.createElement('div');
  laterNote.className = 'verb-conj-note';
  laterNote.innerHTML = '<strong>Later:</strong> for every verb, including newer ones, hold it on any word list and slide towards the bubble to see all its forms. the Grammar tab has "How verbs conjugate", and the dice page has a Verb forms drill.';
  list.appendChild(laterNote);
  showScreen('vocab-reference');
}

function showVerbConjugationReference() {
  showVerbConjugationReferenceFor(VERB_CONJUGATION_TABLE_CORE, 'Verb tense & affirmative/negative', 'kimasu');
}

// Object-taking verbs (Week 6) get their own screen rather than sharing the
// core one - see the comment above VERB_CONJUGATION_TABLE_CORE for why this
// is a real grammatical split (transitivity), not just an interface fix for
// a crowded pill row.
function showObjectVerbConjugationReference() {
  showVerbConjugationReferenceFor(VERB_CONJUGATION_TABLE_OBJECTS, 'Verb tense & affirmative/negative (object verbs)', 'tabemasu');
}

// ==== VERB FORMS (2026-10-07) ====
// One generator for every taught verb, so the hold-and-slide window, the
// Level 3 "How verbs conjugate" card and the dice page's Verb forms drill
// all grow on their own as verbs are added - nothing here lists verbs.
// A word counts as a verb if it carries a verbs-* tag (verbs-l2, verbs-l3,
// verbs-l4…) and is a single ます word, so set phrases that happen to end
// in ます (わかります, おねがいします - tagged greetings/phrase) never count.
// ます-form conjugation is completely regular (see the comment above
// VERB_CONJUGATION_TABLE_CORE), so the ます and たい forms are derived from
// the stem. Later forms (dictionary, て) can't be - かえります/ねます look
// alike but split differently, and きます/します are irregular - so those
// will need a verb-group field on each verb when they're taught.
// The Level 2 cards keep their own hand-written tables, as taught.
function isVerbItem(item) {
  return !!(item && item.jp && /ます$/.test(item.jp) && !/[\s、]/.test(item.jp) &&
    (item.tags || []).some(t => /^verbs(-|$)/.test(t)));
}

// Every taught verb, once each (a verb tagged into L2 and L3 is one verb).
function getTaughtVerbs() {
  const seen = new Set();
  return getCoreVocabPool().filter(item => {
    if (!isVerbItem(item) || seen.has(item.jp)) return false;
    seen.add(item.jp);
    return true;
  });
}

// Kanji spellings for the Level 2 verbs, which were taught (and stay) kana-
// only with no altForm. Used ONLY to accept a typed answer when a phone or
// Mac keyboard converts たべませんでした to 食べませんでした by itself - never
// shown. Level 3 verbs carry altForm already, which is used the same way.
const VERB_TYPING_KANJI = {
  'きます': ['来ます'], 'おわります': ['終わります'], 'おきます': ['起きます'], 'いきます': ['行きます'],
  'やすみます': ['休みます'], 'かえります': ['帰ります'], 'ねます': ['寝ます'], 'べんきょうします': ['勉強します'],
  'はたらきます': ['働きます'], 'たべます': ['食べます'], 'のみます': ['飲みます'], 'よみます': ['読みます'],
  'みます': ['見ます'], 'ききます': ['聞きます'], 'かきます': ['書きます'], 'かいます': ['買います'],
  'すいます': ['吸います'], 'とります': ['撮ります', '取ります'], 'あいます': ['会います'],
};

function verbKanjiSpellings(item) {
  const out = [...(VERB_TYPING_KANJI[item.jp] || [])];
  if (item.altForm && /ます$/.test(item.altForm)) out.push(item.altForm);
  return out;
}

// --- The hold-and-slide window ---
// Same overlay as the daily sentence (proverb-overlay/proverb-card), so it
// looks and closes the same way. Every form can be tapped to hear it.
function verbFormsGridHtml(f, keys) {
  const cell = k => `<div class="vf-cell" data-say="${f[k][0]}"><div class="vf-jp">${markSmallKana(f[k][0])}</div><div class="vf-ro">${f[k][1]}</div><div class="vf-en">${f[k][2]}</div></div>`;
  return `<div class="vf-grid">
      <div class="vf-head"></div><div class="vf-head">Affirmative</div><div class="vf-head">Negative</div>
      <div class="vf-rowlabel">Non-past</div>${cell(keys[0])}${cell(keys[1])}
      <div class="vf-rowlabel">Past</div>${cell(keys[2])}${cell(keys[3])}
    </div>`;
}

// Forms with their own headings, two to a row (the inviting pair; the
// plain forms when they're taught). Any number of them.
function verbFormsPairHtml(f, keys, labels) {
  const cell = k => `<div class="vf-cell" data-say="${f[k][0]}"><div class="vf-jp">${markSmallKana(f[k][0])}</div><div class="vf-ro">${f[k][1]}</div><div class="vf-en">${f[k][2]}</div></div>`;
  let html = '';
  for (let i = 0; i < keys.length; i += 2) {
    const two = keys.slice(i, i + 2), ls = labels.slice(i, i + 2);
    html += `<div class="vf-head"></div>${ls.map(l => `<div class="vf-head">${l}</div>`).join('')}${two.length < 2 ? '<div class="vf-head"></div>' : ''}
      <div class="vf-rowlabel"></div>${two.map(cell).join('')}${two.length < 2 ? '<div></div>' : ''}`;
  }
  return `<div class="vf-grid">${html}</div>`;
}

// The popup's sections, from LANG.forms.VERB_FORM_SECTIONS (29 Nov 2026:
// data, so a newly taught form is a line there, not a change here): the
// taught ones, each a 2 x 2 tense grid (four forms, no labels) or labelled
// forms two to a row.
function verbFormSectionsHtml(f) {
  return VERB_FORM_SECTIONS.filter(sec => sec.taught && sec.keys.every(k => f[k])).map(sec =>
    `<div class="vf-section">${sec.title}</div>` +
    (sec.labels ? verbFormsPairHtml(f, sec.keys, sec.labels) : verbFormsGridHtml(f, sec.keys)) +
    (sec.note ? `<div class="vf-note">${sec.note}</div>` : '')).join('');
}

function showVerbFormsPopup(item) {
  const overlay = document.getElementById('verb-forms-overlay');
  const body = document.getElementById('verb-forms-body');
  if (!overlay || !body || !isVerbItem(item)) return;
  const f = verbForms(item);
  body.innerHTML = `
    <div class="vf-title" data-say="${item.jp}">${markSmallKana(item.jp)}</div>
    <div class="vf-title-sub">${item.romaji} · ${item.en}${item.altForm ? ' · ' + markSmallKana(item.altForm) : ''}</div>
    ${verbFormSectionsHtml(f)}`;
  body.querySelectorAll('[data-say]').forEach(el => { el.onclick = () => speakJapanese(el.dataset.say); });
  overlay._openedAt = Date.now(); // the lifting finger mustn't count as a tap outside
  body.parentElement.scrollTop = 0;
  overlay.classList.add('show');
  // Each form stays on one line: step its text down until it fits the cell
  // (narrow phones and べんきょうしませんでした would otherwise wrap mid-word).
  body.querySelectorAll('.vf-jp, .vf-ro').forEach(el => {
    let px = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth && px > 9) { px -= 0.5; el.style.fontSize = px + 'px'; }
  });
}

function dismissVerbFormsPopup() {
  const overlay = document.getElementById('verb-forms-overlay');
  if (overlay) overlay.classList.remove('show');
}

// --- Level 3 card: how verbs conjugate (fixed, one worked example) ---
function showVerbConjugationL3Reference() {
  const list = l3RefOpen('How verbs conjugate (ます form)');
  l3Note(list, 'Every ます verb changes the same way. Take off ます and add the ending — no exceptions, します and きます included.');
  const ex = { jp: 'たべます', romaji: 'tabemasu', en: 'to eat', tags: ['verbs'] };
  const f = verbForms(ex);
  [['ます', 'nonPastAff'], ['ません', 'nonPastNeg'], ['ました', 'pastAff'], ['ませんでした', 'pastNeg']].forEach(([end, k]) => {
    l3Example(list, f[k][0], f[k][1], VERB_FORM_LABELS[k] + ' — ' + f[k][2]);
  });
  l3Note(list, 'Non-past covers "I eat", "I usually eat" and "I will eat" — a time word like まいにち or あした tells you which.');
  l3Heading(list, 'たい — "want to"');
  l3Note(list, 'Take off ます and add たい. たい then changes like an い-adjective, not a verb:');
  ['taiAff', 'taiNeg', 'taiPast', 'taiPastNeg'].forEach(k => l3Example(list, f[k][0], f[k][1], f[k][2]));
  l3Heading(list, 'ませんか / ましょう — inviting');
  l3Note(list, 'Take off ます and add ませんか to invite ("why don\'t we…?"), or ましょう for "let\'s…". The Inviting card has the replies.');
  ['invite', 'lets'].forEach(k => l3Example(list, f[k][0], f[k][1], f[k][2]));
  l3Heading(list, 'Every verb, one at a time');
  l3Note(list, 'On any verb list, <strong>hold a verb</strong> to hear it, then <strong>slide towards the bubble</strong> and let go to see all its forms.');
  l3Note(list, 'To practise, the dice page has <strong>Verb forms</strong>: spot the form, or turn on "Reverse the drill direction" to build it.');
  showScreen('vocab-reference');
}

// --- Dice page drill: Verb forms ---
// Forward: see たべませんでした, pick "Past negative". Reversed (the page's own
// "Reverse the drill direction" toggle): see "Past negative · たべます", pick
// the form. Wrong answers are always the same verb's other forms, so
// recognising the verb alone never gives the answer away. Scored per verb
// AND form, under keys of their own ('verbform:たべます|pastNeg') that never
// touch vocab scores, so these never turn up in Weakest/Untested 20.
function verbFormScoreItems() {
  const out = [];
  getTaughtVerbs().forEach(v => VERB_FORM_KEYS.forEach(k => out.push({ jp: 'verbform:' + v.jp, en: k, verb: v, form: k })));
  return out;
}

// The forms offered as choices: all of them while there are six or fewer;
// past that, the answer and five others picked at random, in grid order.
function verbFormChoices(form) {
  if (VERB_FORM_KEYS.length <= 6) return VERB_FORM_KEYS;
  const others = shuffle(VERB_FORM_KEYS.filter(k => k !== form)).slice(0, 5);
  return VERB_FORM_KEYS.filter(k => k === form || others.includes(k));
}

// A form spelt with the verb's kanji (飲みます -> 飲んで): the kanji
// spelling and the kana share an ending (みます); what's before it in the
// kana (の) is what the kanji stands for, and the form keeps it. Skipped
// when the form changes that part (きます -> こない).
function verbFormKanji(verb, formJp) {
  return verbKanjiSpellings(verb).map(k => {
    let n = 0;
    while (n < k.length && n < verb.jp.length && k[k.length - 1 - n] === verb.jp[verb.jp.length - 1 - n]) n++;
    const kanjiPart = k.slice(0, k.length - n), kanaPart = verb.jp.slice(0, verb.jp.length - n);
    return formJp.startsWith(kanaPart) ? kanjiPart + formJp.slice(kanaPart.length) : null;
  }).filter(Boolean);
}

function buildVerbFormDeck(reverse, typed) {
  const picks = weightedSampleWithoutReplacement(verbFormScoreItems(), 20,
    it => selectionWeight(decayedScore(kanaScores[it.jp + '|' + it.en])));
  return picks.map(({ verb, form }) => {
    const f = verbForms(verb);
    const base = {
      disp: 'verbform', groupKey: 'verb-forms', verbForm: form, reverse: !!reverse,
      scoreKey: 'verbform:' + verb.jp + '|' + form,
      verbJp: verb.jp, verbRomaji: verb.romaji, verbEn: verb.en, formJp: f[form][0], formRomaji: f[form][1],
      // Kanji spelling of the form (食べませんでした), so a keyboard that
      // converts by itself is still marked right when typing.
      formKanji: verbFormKanji(verb, f[form][0]),
      typed: !!(reverse && typed),
      hint: f[form][1] + ' — ' + f[form][2],
    };
    if (!reverse) {
      return Object.assign(base, {
        char: f[form][0], answer: VERB_FORM_LABELS[form],
        // Always in grid order, so the answer's position is learnt as part of
        // the pattern, not hunted for. Six at most (29 Nov 2026: ready for
        // more forms than fit): the answer and five others, kept in order.
        options: verbFormChoices(form).map(k => ({ value: VERB_FORM_LABELS[k], top: VERB_FORM_LABELS[k] })),
      });
    }
    return Object.assign(base, {
      char: VERB_FORM_LABELS[form] + ' · ' + verb.jp, answer: f[form][0],
      options: shuffle(verbFormChoices(form).filter(k => f[k]).map(k => ({ value: f[k][0], top: f[k][0], sub: f[k][1], jp: true }))),
    });
  });
}

// ==== ADJECTIVES (L4, 2026-11-04) ====
// い-adjectives change their own ending (おもしろくないです, おもしろかったです);
// な-adjectives work like nouns (しずかじゃありません, しずかでした) and take な
// before a noun (しずかな まち). A word is a な-adjective when it carries the
// adj-na tag (vocab.js); every other adjective is an い-adjective. いい (and
// かっこいい) conjugate from よい: よくないです, よかったです.
function isAdjItem(item) {
  return !!(item && item.jp && !/[\s、〜]/.test(item.jp) && (item.tags || []).some(t => /^adjectives(-|$)/.test(t) || t === 'food-adjective' || t === 'adj-na'));
}

function isNaAdj(jp) {
  const it = typeof jp === 'string' ? l3TaughtItem(jp) : jp;
  if (it && (it.tags || []).includes('adj-na')) return true;
  return ['きれい', 'すてき'].includes(typeof jp === 'string' ? jp : (it && it.jp));
}

function getTaughtAdjectives() {
  const seen = new Set();
  return getCoreVocabPool().filter(item => {
    if (!isAdjItem(item) || !(item.tags || []).includes('taught') || seen.has(item.jp)) return false;
    seen.add(item.jp);
    return true;
  });
}

// All forms of one adjective item: { key: [jp, romaji, english] }.
function adjForms(item) {
  const e = adjEnWord(item.en), na = isNaAdj(item);
  if (na) return {
    pres: [item.jp + 'です', item.romaji + ' desu', 'is ' + e],
    presNeg: [item.jp + 'じゃありません', item.romaji + ' ja arimasen', "isn't " + e],
    past: [item.jp + 'でした', item.romaji + ' deshita', 'was ' + e],
    pastNeg: [item.jp + 'じゃありませんでした', item.romaji + ' ja arimasen deshita', "wasn't " + e],
    attr: [item.jp + 'な 〜', item.romaji + ' na ~', e + ' … (before a noun)'],
  };
  const [k, rk] = adjIStem(item.jp, item.romaji);
  return {
    pres: [item.jp + 'です', item.romaji + ' desu', 'is ' + e],
    presNeg: [k + 'くないです', rk + 'kunai desu', "isn't " + e],
    past: [k + 'かったです', rk + 'katta desu', 'was ' + e],
    pastNeg: [k + 'くなかったです', rk + 'kunakatta desu', "wasn't " + e],
    attr: [item.jp + ' 〜', item.romaji + ' ~', e + ' … (before a noun)'],
  };
}

// The same form built with the OTHER kind's pattern - the mistake the drill
// should offer (23 Dec 2026, the review: every choice was a correct form of
// the word, so い against な was never tested). きれいかったです,
// おおきいでした, おおきいな 〜. Null for the present, where both kinds say です.
function adjWrongPatternForm(item, form) {
  const na = isNaAdj(item);
  if (form === 'pres') return null;
  if (na) {   // the い pattern stuck on the whole word: きれいくないです, しずかかったです
    return { presNeg: [item.jp + 'くないです', item.romaji + 'kunai desu'], past: [item.jp + 'かったです', item.romaji + 'katta desu'],
      pastNeg: [item.jp + 'くなかったです', item.romaji + 'kunakatta desu'], attr: [item.jp + ' 〜', item.romaji + ' ~'] }[form];
  }
  return { presNeg: [item.jp + 'じゃありません', item.romaji + ' ja arimasen'], past: [item.jp + 'でした', item.romaji + ' deshita'],
    pastNeg: [item.jp + 'じゃありませんでした', item.romaji + ' ja arimasen deshita'], attr: [item.jp + 'な 〜', item.romaji + ' na ~'] }[form];
}

// Kanji spellings of a form (難しくないです), so a keyboard that converts
// by itself is still marked right when typing.
function adjFormKanji(item, form) {
  if (!item.altForm || form === 'attr') return [];
  const f = adjForms(item)[form][0];
  if (isNaAdj(item)) return [item.altForm + f.slice(item.jp.length)];
  if (adjIStem(item.jp, '')[0].endsWith('よ') || !/い$/.test(item.altForm)) return [];
  return [item.altForm.slice(0, -1) + f.slice(item.jp.length - 1)];
}

// --- Dice page drill: Adjective forms --- the Verb forms drill's twin
// (same question type, disp 'verbform' with adj: true). Wrong answers are the
// same adjective's other forms. Scored under 'adjform:…' keys of their own.
function adjFormScoreItems() {
  const out = [];
  getTaughtAdjectives().forEach(a => ADJ_FORM_KEYS.forEach(k => out.push({ jp: 'adjform:' + a.jp, en: k, adj: a, form: k })));
  return out;
}

function buildAdjFormDeck(reverse, typed) {
  const picks = weightedSampleWithoutReplacement(adjFormScoreItems(), 20,
    it => selectionWeight(decayedScore(kanaScores[it.jp + '|' + it.en])));
  return picks.map(({ adj, form }) => {
    const f = adjForms(adj);
    const kind = isNaAdj(adj) ? 'な-adjective' : 'い-adjective';
    const base = {
      disp: 'verbform', adj: true, kindWord: 'adjective', groupKey: 'adj-forms', verbForm: form, reverse: !!reverse,
      formLabel: ADJ_FORM_LABELS[form],
      scoreKey: 'adjform:' + adj.jp + '|' + form,
      // The kind isn't named on the question (23 Dec 2026, the review): knowing
      // whether a word is い or な is part of what's tested. It's in the hint.
      verbJp: adj.jp, verbRomaji: adj.romaji, verbEn: reverse ? adj.en : adj.en + ' · ' + kind, formJp: f[form][0], formRomaji: f[form][1],
      formKanji: adjFormKanji(adj, form),
      typed: !!(reverse && typed && form !== 'attr'),
      hint: f[form][1] + ' — ' + f[form][2] + ' (' + kind + ')',
    };
    if (!reverse) {
      return Object.assign(base, {
        char: f[form][0], answer: ADJ_FORM_LABELS[form],
        options: ADJ_FORM_KEYS.map(k => ({ value: ADJ_FORM_LABELS[k], top: ADJ_FORM_LABELS[k] })),
      });
    }
    // Four choices: the answer, the same form built with the other kind's
    // pattern (when there is one), and other forms of the word. A form before
    // a noun is shown without 〜, so it doesn't stand out as the only one.
    const show = s => s.replace(/\s*〜$/, ''), showR = s => s.replace(/\s*~$/, '');
    const wrong = adjWrongPatternForm(adj, form);
    const others = shuffle(ADJ_FORM_KEYS.filter(k => k !== form)).slice(0, wrong ? 2 : 3).map(k => f[k]);
    const opts = [f[form]].concat(wrong ? [wrong] : [], others);
    return Object.assign(base, {
      char: ADJ_FORM_LABELS[form] + ' · ' + adj.jp, answer: show(f[form][0]),
      options: shuffle(opts.map(o => ({ value: show(o[0]), top: show(o[0]), sub: showR(o[1]), jp: true }))),
    });
  });
}

function startAdjFormDrill() {
  if (!getTaughtAdjectives().length) return;
  lastSettingsScreen = 'match-settings';
  const reverse = !!vocabReversed;
  const typed = !!typeAnswerMode;
  lastDeckBuilder = () => buildAdjFormDeck(reverse, typed);
  deck = lastDeckBuilder();
  current = 0; score = 0; wrong = 0; hints = 0; answered = false; missed = []; missedItems = [];
  showScreen('drill');
  renderQuestion();
}

// --- Dice page drill: Adjective opposites (1 Dec 2026, Andrew: "the test
// is to identify the opposite or if there isn't one to identify that it
// doesn't have one ... it's just mean and that's what I want"). An
// adjective in kana; four choices in kana with no meanings: its opposite
// (one of them, if it has two - たかい: やすい or ひくい), "No clear
// opposite" (always there, always last - right for a word the app hasn't
// paired), and other adjectives, paired ones more often so elimination
// doesn't work. After answering, every choice shows its meaning.
// Opposites: each word's opp (both ways), plus ADJ_OPP_EXTRA.
// Pairs beyond each word's own opp (23 Dec 2026: たのしい had none, so
// "No clear opposite" was the answer and つまらない, offered alongside it,
// marked wrong - fun ↔ boring is how Japanese pairs them too).
const ADJ_OPP_EXTRA = [['さむい', 'あつい'], ['たのしい', 'つまらない']];
const ADJ_OPP_NONE = '(none)';
function adjOppPool() {
  const by = new Map();
  Object.values(VOCAB).forEach(cat => (cat.items || []).forEach(i => {
    const t = i.tags || [];
    if (!t.includes('adjectives') || !(t.includes('taught') || t.includes('extra'))) return;
    const e = by.get(i.jp) || { jp: i.jp, romaji: i.romaji, ens: [], opps: new Set() };
    if (!e.ens.includes(i.en)) e.ens.push(i.en);
    if (i.opp) e.opps.add(i.opp);
    by.set(i.jp, e);
  }));
  ADJ_OPP_EXTRA.forEach(([a, b]) => { if (by.has(a)) by.get(a).opps.add(b); if (by.has(b)) by.get(b).opps.add(a); });
  by.forEach(e => [...e.opps].forEach(o => { if (by.has(o)) by.get(o).opps.add(e.jp); else e.opps.delete(o); }));
  return by;
}

function adjOppScoreItems() {
  return [...adjOppPool().keys()].map(jp => ({ jp: 'adjopp:' + jp, en: 'opposite', w: jp }));
}

function buildAdjOppDeck() {
  const pool = adjOppPool(), words = [...pool.keys()];
  const picks = weightedSampleWithoutReplacement(adjOppScoreItems(), 20,
    it => selectionWeight(decayedScore(kanaScores[it.jp + '|' + it.en])));
  return picks.map(({ w }) => {
    const e = pool.get(w), opps = [...e.opps];
    const answer = opps.length ? opps[Math.floor(Math.random() * opps.length)] : ADJ_OPP_NONE;
    // Wrong choices: never the word or any opposite of it; paired words
    // twice as likely (they're the ones that look like an answer).
    const cands = words.filter(x => x !== w && !e.opps.has(x));
    const weighted = cands.flatMap(x => pool.get(x).opps.size ? [x, x] : [x]);
    const wrongs = [];
    while (wrongs.length < (opps.length ? 2 : 3) && weighted.length) {
      const x = weighted[Math.floor(Math.random() * weighted.length)];
      if (!wrongs.includes(x)) wrongs.push(x);
      for (let k = weighted.length - 1; k >= 0; k--) if (weighted[k] === x) weighted.splice(k, 1);
    }
    const choices = shuffle((answer === ADJ_OPP_NONE ? [] : [answer]).concat(wrongs))
      .map(x => ({ value: x, en: pool.get(x).ens.join(' / ') }))
      .concat([{ value: ADJ_OPP_NONE, en: '' }]);
    return {
      disp: 'adjopp', groupKey: 'adj-opp', char: w, answer, options: choices,
      scoreKey: 'adjopp:' + w + '|opposite', romaji: e.romaji, meaning: e.ens.join(' / '),
    };
  });
}

function renderAdjOppQuestion(q, charDisplay, container) {
  charDisplay.style.fontFamily = "'BIZ UDPGothic', sans-serif";
  charDisplay.style.fontSize = [...q.char].length <= 5 ? '56px' : '44px';
  charDisplay.innerHTML = markSmallKana(q.char);
  document.getElementById('q-prompt').textContent = tx('opp.prompt');
  q.options.forEach((o, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt' + (o.value === ADJ_OPP_NONE ? ' opt-none-centre' : '');
    btn.innerHTML = o.value === ADJ_OPP_NONE
      ? `<span class="opt-num">${idx + 1}</span><span class="opt-rd">${tx('opp.none')}</span>`
      : `<span class="opt-num">${idx + 1}</span><span class="opt-rd opt-kana" style="font-size:${optKanaSize(o.value)}px">${markSmallKana(o.value)}</span><span class="opt-en adjopp-en" style="visibility:hidden">(${o.en})</span>`;
    btn.dataset.value = o.value;
    btn.onclick = () => choose(btn, o.value, q.answer, q.char);
    container.appendChild(btn);
  });
}

function startAdjOppDrill() {
  if (adjOppPool().size < 5) return;
  lastSettingsScreen = 'match-settings';
  lastDeckBuilder = () => buildAdjOppDeck();
  deck = lastDeckBuilder();
  current = 0; score = 0; wrong = 0; hints = 0; answered = false; missed = []; missedItems = [];
  showScreen('drill');
  renderQuestion();
}

// The particles that are blanked - all of PARTICLE_SET since 24 Dec 2026
// (や, も, へ, ね and よ joined). が since
// 7 Dec 2026: only the particle - the "but" が is always written with its
// comma (が、 / ですが、), a token of its own that's never blanked.
const PARTICLE_BLANKABLE = PARTICLE_SET;

// The words that take が for their thing (Lessons 4-5), as they're written
// in the sentences: すき です, じょうず じゃありません, わかりません...
const PARTICLE_GA_WORDS = /^(だい)?(すき|きらい)$|^(じょうず|へた)$|^(あり|わかり)ま(す|せん|した|せんでした)$/;

let particleTimeWords = null;

function isParticleTimeWord(tok) {
  if (!tok) return false;
  if (/(じ|はん|ふん|ぷん)$/.test(tok)) return true; // くじ, ななじ はん, じゅっぷん
  if (!particleTimeWords) {
    particleTimeWords = new Set();
    Object.values(VOCAB).forEach(cat => (cat.items || []).forEach(i => {
      if ((i.tags || []).some(t => /^(time|days|months)/.test(t))) particleTimeWords.add(i.jp);
    }));
  }
  return particleTimeWords.has(tok);
}

function isParticleDay(tok) {
  return /ようび$/.test(tok || '');
}

// A thing that takes が, in a negative sentence: は is just as natural
// (ねこは すきじゃありません - "cats, I don't like"), and the English can't
// tell them apart. ts / ti: the line's words and the blank's place.
function particleGaWaBoth(ts, ti) {
  if (!ts) return false;
  const bare = t => t.replace(/[。、？！]+$/, '');
  const ahead = ts.slice(ti + 1, ti + 4).map(bare);
  const k = ahead.findIndex(t => PARTICLE_GA_WORDS.test(t));
  if (k < 0 || ahead.slice(0, k).some(t => t === 'が' || t === 'は')) return false;
  // Negative in this clause only: the word itself or the ending just after it.
  return ts.slice(ti + 1 + k, ti + 1 + k + 3).map(bare).some(t => /ません/.test(t));
}

function particleAlternatives(p, prev, next, ts, ti) {
  if ((p === 'が' || p === 'は') && particleGaWaBoth(ts, ti)) return [p === 'が' ? 'は' : 'が'];
  const motion = /^(いき|き|かえり)ま/.test(next || '');
  const meet = /^あいま/.test(next || '') && !isParticleTimeWord(prev);
  if (p === 'に' && motion && !isParticleTimeWord(prev)) return ['へ']; // destination: に or へ
  if (p === 'へ') return ['に'];
  if (p === 'に' && meet) return ['と'];  // ともだちに / ともだちと あいます
  // A day of the week can take は as well as に (きんようびは なにを しますか is
  // just as natural), and the English can't tell them apart.
  if (p === 'に' && isParticleDay(prev)) return ['は'];
  if (p === 'と' && meet) return ['に'];
  return [];
}

// PARTICLE USES (20 Dec 2026, Andrew: "it's particular uses that are letting
// me down"). Each gap is sorted into the use it shows - the uses on the
// particle pages - from the words around it, and scored under
// 'particle|<p>|<use>' as well as 'particle|<p>' (q.alsoScore). The weaker
// use is picked more often, the use is named after answering, and each
// particle page shows its uses' bars.
const PARTICLE_USES = {
  は: [['topic', 'the topic'], ['compare', 'comparing two things']],
  が: [['thing', 'the thing liked, had or known'], ['but', 'but, between two sentences']],
  を: [['object', 'the object']],
  に: [['going', 'where you\'re going'], ['time', 'when'], ['person', 'the person, to or from'], ['meet', 'who you meet'], ['into', 'getting into (はいります)']],
  へ: [['going', 'where you\'re going (に works too)']],
  で: [['place', 'where it happens'], ['transport', 'how you travel'], ['people', 'how many of you'], ['tool', 'the tool'], ['language', 'the language']],
  と: [['with', 'with someone'], ['and', 'and, in a whole list']],
  や: [['examples', 'and, as examples: things like']],
  の: [['of', 'joining two nouns: whose, what kind, what about']],   // "what about" added 23 Dec 2026 (はしの つかいかた)
  も: [['also', 'also, too'], ['none', 'nobody, nothing, nowhere']],
  か: [['question', 'a question'], ['invite', 'inviting (ませんか)']],
  から: [['because', 'because, so'], ['from', 'from (a time)']],
  まで: [['until', 'until']],
  ね: [['share', 'sharing it: isn\'t it?']],
  よ: [['tell', 'telling them something']],
};
const particleUseLabel = (p, use) => ((PARTICLE_USES[p] || []).find(u => u[0] === use) || [use, use])[1];
const particleUseItems = p => (PARTICLE_USES[p] || []).map(([use]) => ({ jp: 'particle', en: p + '|' + use }));
function particleClauseVerb(ts, ti) {
  for (let j = ti + 1; j < ts.length; j++) {
    const t = ts[j].replace(/[。、？！]+$/, '');
    if (/(ます|ました|ません|ませんでした|ましょう|ませんか)$/.test(t)) return t;
  }
  return '';
}
// People: the sentences' who list, every family word (mine and other
// people's), names (〜さん), わたし / あなた, and だれ.
let particlePeople = null;
function isParticlePerson(w) {
  if (!particlePeople) {
    particlePeople = new Set((typeof dsWhoPool === 'function' ? dsWhoPool(true) : []).map(x => x.jp).concat(['わたし', 'あなた', 'だれ', 'ともだち']));
    Object.values(VOCAB).forEach(cat => (cat.items || []).forEach(i => { if ((i.tags || []).some(t => /family/.test(t))) particlePeople.add(i.jp); }));
  }
  return particlePeople.has(w) || /さん$/.test(w || '');
}
// Transport: the sentences' list and every word the word list tags as
// transport (21 Dec 2026: ひこうきで was counted as a place).
let particleTransport = null;
function isParticleTransport(w) {
  if (!particleTransport) {
    particleTransport = new Set(SG_TRANSPORT.map(t => t[0]));
    Object.values(VOCAB).forEach(cat => (cat.items || []).forEach(i => { if ((i.tags || []).includes('transport')) particleTransport.add(i.jp); }));
  }
  return particleTransport.has(w);
}
// "…ですが、" - the が that joins two sentences (blanked with its comma kept).
const isButBoundary = (ts, j) => ts[j] === 'が、' || (ts[j] === 'が' && /^、/.test(ts[j + 1] || ''));
function particleUse(p, ts, ti, en) {
  const prev = (ts[ti - 1] || '').replace(/[。、]+$/, ''), verb = particleClauseVerb(ts, ti);
  if (p === 'は') {
    // Comparing (…は …が、 …は …): the two things either side of the "but" -
    // not the person whose sentence it is (わたしは ねこが すきですが、いぬは…).
    const b = ts.findIndex((t, j) => isButBoundary(ts, j));
    if (b < 0 || !ts.some((t, j) => j > b && t === 'は')) return 'topic';
    if (ti > b) return 'compare';
    const lastBefore = ts.map((t, j) => t === 'は' && j < b ? j : -1).filter(j => j >= 0).pop();
    return ti === lastBefore && !isParticlePerson(prev) ? 'compare' : 'topic';
  }
  if (p === 'が') return /(です|ます|でした|ました|ません)$/.test(prev) ? 'but' : 'thing';
  if (p === 'を') return 'object';
  if (p === 'に') {
    if (isParticleTimeWord(prev) || isParticleDay(prev) || /^(たんじょうび|クリスマス)$/.test(prev) || (typeof L3C_OCCASIONS !== 'undefined' && L3C_OCCASIONS.some(o => o.jp === prev))) return 'time';
    if (/^(いき|き|かえり)ま/.test(verb)) return 'going';
    if (/^あいま/.test(verb)) return 'meet';
    if (/^はいりま/.test(verb)) return 'into';   // おふろに はいります (21 Dec 2026: was counted as a person)
    return 'person';
  }
  if (p === 'で') {
    if (/(えい|にほん|ちゅうごく|かんこく|フランス|スペイン|ドイツ|ポルトガル|イタリア)ご$/.test(prev)) return 'language';
    if (isParticleTransport(prev)) return 'transport';
    if (/^(ひとり|ふたり|みんな)$|にん$/.test(prev)) return 'people';
    if (sgIsTool(prev)) return 'tool';
    return 'place';
  }
  // "And": two things side by side before を / が (みずと こうちゃを) - never after a person.
  if (p === 'か') return /^(why don't we|shall we|won't you)/i.test(en || '') ? 'invite' : 'question';
  if (p === 'から') return /(です|ます|ません|ました|でした)$/.test(prev) ? 'because' : 'from';
  if (p === 'まで') return 'until';
  if (p === 'へ') return 'going';
  if (p === 'や') return 'examples';
  if (p === 'も') return /^(だれ|なに|どこ|へ)$/.test(prev) ? 'none' : 'also';
  if (p === 'ね') return 'share';
  if (p === 'よ') return 'tell';
  if (p === 'と') return !isParticlePerson(prev) && !/^あいま/.test(verb) && ['を', 'が', 'は', 'も'].includes(ts[ti + 2]) ? 'and' : 'with';
  return 'of';
}

function particleScoreItems() {
  return PARTICLE_BLANKABLE.map(p => ({ jp: 'particle', en: p }));
}

// want (21 Dec 2026, the retry): { p, use?, uses?, prev? } - only a gap of
// that particle (in that use, or one of those uses; straight after that
// word - Particle pairs), or nothing.
function buildParticleQuestion(lines, weightOf, want) {
  const toks = lines.map(l => l.jp.split(' '));
  const found = [];
  // A particle with its punctuation (が、 か。 から、) counts, the punctuation
  // kept after the gap (20 Dec 2026).
  toks.forEach((ts, li) => ts.forEach((t, ti) => {
    if (ti === 0) return;
    const m = t.match(/^(.*?)([、。？！]*)$/);
    if (PARTICLE_BLANKABLE.includes(m[1])) found.push({ li, ti, p: m[1], tail: m[2] });
  }));
  if (!found.length) return null;
  if (want && !found.some(f => f.p === want.p)) return null;
  // Pick which particle to test (weaker ones more often), then one place it occurs.
  const kinds = want ? [want.p] : [...new Set(found.map(f => f.p))];
  const p = weightedSampleWithoutReplacement(kinds, 1, weightOf)[0];
  // Then a place it occurs, the weaker use more often.
  let spots = found.filter(f => f.p === p).map(f => Object.assign(f, { use: particleUse(p, toks[f.li], f.ti, lines[f.li].en) }));
  if (want && want.use) { spots = spots.filter(f => f.use === want.use); if (!spots.length) return null; }
  if (want && want.uses) { spots = spots.filter(f => want.uses.includes(f.use)); if (!spots.length) return null; }
  const prevOf = f => toks[f.li][f.ti - 1].replace(/[、。？！]+$/, '');
  if (want && want.prev) { spots = spots.filter(f => prevOf(f) === want.prev); if (!spots.length) return null; }
  const { li, ti, use, tail } = weightedSampleWithoutReplacement(spots, 1, f => selectionWeight(decayedScore(kanaScores['particle|' + p + '|' + f.use])))[0];
  const ts = toks[li];
  // Romaji: the same occurrence of the same particle in the romaji line.
  const bareT = t => t.replace(/[、。？！]+$/, ''), bareR = w => w.replace(/[,.?!]+$/, '');
  const nth = ts.slice(0, ti).filter(t => bareT(t) === p).length;
  const ro = lines[li].ro.split(' ');
  let seen = -1, roIdx = -1;
  ro.forEach((w, i) => { if (roIdx < 0 && bareR(w) === PARTICLE_ROMAJI[p] && ++seen === nth) roIdx = i; });
  const roLines = lines.map((l, i) => i !== li ? l.ro : ro.map((w, j) => j === roIdx ? '___' + (w.match(/[,.?!]+$/) || [''])[0] : w).join(' '));
  const blankedJp = ts.map((t, j) => j === ti ? '＿' + tail : t).join(' ');
  const alts = particleAlternatives(p, ts[ti - 1], ts[ti + 1], ts, ti);
  return {
    disp: 'particle', groupKey: 'particles', answer: p, accepted: alts, prev: ts[ti - 1].replace(/[、。？！]+$/, ''),
    scoreKey: 'particle|' + p, use, alsoScore: ['particle|' + p + '|' + use],
    char: blankedJp,
    lines: lines.map((l, i) => ({ jp: l.jp, en: l.en, blank: i === li ? ti : -1, tail: i === li ? tail : '' })),
    roBlank: roLines.join('  '),
    hint: alts.length ? alts.map(a => a + ' works here too').join(', ') : '',
  };
}

// THE RARER USES (24 Dec 2026, Andrew: "things like や don't appear"). Left to
// the daily sentences, は was a quarter of every round and "and" と, ひとりで or
// に "into" turned up less than once in fifty. Each of these uses has a pattern
// that makes it, and every round keeps 40% of its places for them - different
// uses, the weaker ones first. To add one: name its use in PARTICLE_USES,
// recognise it in particleUse, and give it a pattern here.
const PARTICLE_RARE = {
  'に|person': () => sgGiveSentence(), 'に|meet': () => sgMeetSentence(), 'に|into': () => sgIntoSentence(),
  'へ|going': () => sgMotionSentence(),
  'で|transport': () => sgMotionSentence(), 'で|people': () => sgMotionSentence(),
  'で|tool': () => sgObjectSentence({ tools: Object.keys(SG_TOOLS).filter(t => !/ご$/.test(t)) }),
  'で|language': () => sgObjectSentence({ tools: ['えいご', 'にほんご'] }),
  'と|with': () => sgMotionSentence(), 'と|and': () => sgObjectSentence({ list: 'と' }),
  'や|examples': () => sgObjectSentence({ list: 'や' }),
  'も|also': () => sgAlsoSentence(), 'も|none': () => sgNoneSentence(),
  'から|from': () => sgHoursSentence(), 'まで|until': () => sgHoursSentence(),
  'ね|share': () => sgNeYoSentence(), 'よ|tell': () => sgNeYoSentence(),
  // Not rare in the sentences, but squeezed once the rest had their share.
  'は|compare': () => sgWaContrast(), 'が|but': () => Math.random() < 0.6 ? sgKaraGaPair() : sgWaContrast(), 'か|invite': () => sgInviteQA(),
};
const PARTICLE_RARE_SHARE = 0.4;
// A fresh question of a wanted particle (and use), from the pattern that makes
// it where there is one. seen: the questions already in the round.
// want.make: a pattern to use instead (a pair's own, PARTICLE_PAIRS).
function particleFind(want, weightOf, seen) {
  let use = want.use;
  const uses = (PARTICLE_USES[want.p] || []).map(u => u[0]);
  if (!use && uses.every(u => PARTICLE_RARE[want.p + '|' + u])) use = uses[Math.floor(Math.random() * uses.length)];
  const make = want.make || PARTICLE_RARE[want.p + '|' + use];
  for (let i = 0; i < 400; i++) {
    let lines = null;
    try { lines = make ? make() : sgGenerate(); } catch (e) { /* a pool came up empty - try again */ }
    const q = lines && buildParticleQuestion(lines, weightOf, use ? { p: want.p, use } : want);
    if (q && !seen.has(q.char)) { seen.add(q.char); return q; }
  }
  return null;
}

// THE RETRY (21 Dec 2026, Andrew: the same sentences again only test that you
// remember the answer you were just shown). Each miss comes back as two NEW
// sentences, shuffled in with the rest: one needing the right particle in the
// use that was missed, one needing the particle picked instead - a wrong
// answer is two mistakes, the particle missed and the one misused. A gap no
// fresh sentence can be found for is left out rather than repeated.
function particleRetryDeck(items) {
  const targets = [];
  items.forEach(q => {
    targets.push({ p: q.answer, use: q.use });
    if (q.picked && q.picked !== q.answer && PARTICLE_BLANKABLE.includes(q.picked) && !(q.accepted || []).includes(q.picked)) targets.push({ p: q.picked });
  });
  const deck = [], seen = new Set(items.map(q => q.char));
  const weightOf = p => selectionWeight(decayedScore(kanaScores['particle|' + p]));
  targets.forEach(t => { const nq = particleFind(t, weightOf, seen); if (nq) deck.push(nq); });
  return deck;
}

function buildParticleDeck() {
  const weightOf = p => selectionWeight(decayedScore(kanaScores['particle|' + p]));
  const deck = [], seen = new Set();
  // か at most about one in seven (23 Dec 2026, the review: with no scores
  // yet it was 88 of 450 - and a gap at the very end is the easiest there is).
  const kaCap = Math.max(1, Math.round(jaSentRound() / 7));
  // The rarer uses first, then the usual mix; shuffled together at the end.
  weightedSampleWithoutReplacement(Object.keys(PARTICLE_RARE), Math.round(jaSentRound() * PARTICLE_RARE_SHARE), k => selectionWeight(decayedScore(kanaScores['particle|' + k])))
    .forEach(k => { const [p, use] = k.split('|'), q = particleFind({ p, use }, weightOf, seen); if (q) deck.push(q); });
  for (let tries = 0; deck.length < jaSentRound() && tries < 400; tries++) {   // the sentence-drill round (Settings)
    const lines = sgGenerate();
    if (!lines) continue;
    let q = buildParticleQuestion(lines, weightOf);
    if (q && q.answer === 'か' && deck.filter(x => x.answer === 'か').length >= kaCap) {
      q = buildParticleQuestion(lines, p => p === 'か' ? 1e-6 : weightOf(p));
      if (q && q.answer === 'か') continue;
    }
    if (!q || seen.has(q.char)) continue;
    seen.add(q.char);
    deck.push(q);
  }
  return shuffle(deck);
}

// PARTICLE PAIRS (23 Dec 2026). Andrew's three surest misses all come from
// choosing by the word BEFORE the gap, the English way: a person, so と.
// Here the questions come in twos with the same word before the gap and
// different answers - ともだち＿ おとうと (の) next to ともだち＿ いきます (と) -
// so the word before can't decide it, and reading on to what follows (the
// next noun, the verb at the end) is the only way through. Scored like the
// Particles drill, per use; Drill missed uses fresh sentences as there.
// One function for the three ending pairs, so they share a batch (called later:
// sentences.js loads after this file).
const particleEndings = () => sgEndingSentence();
const PARTICLE_PAIRS = [
  { a: { p: 'の', uses: ['of'] }, b: { p: 'と', uses: ['with', 'and'] } },
  { a: { p: 'に', uses: ['person', 'meet'] }, b: { p: 'と', uses: ['with'] } },
  { a: { p: 'が', uses: ['but'] }, b: { p: 'から', uses: ['because'] } },
  // The look-alikes (31 Dec 2026): the same list, the same ending - only the
  // meaning decides. make: the pattern that gives both sides (the usual
  // sentences rarely have them); weight: か is the easy one of the three.
  { a: { p: 'や', uses: ['examples'] }, b: { p: 'と', uses: ['and'] }, make: () => sgObjectSentence({ list: Math.random() < 0.5 ? 'や' : 'と' }) },
  { a: { p: 'ね', uses: ['share'] }, b: { p: 'よ', uses: ['tell'] }, make: particleEndings },
  { a: { p: 'ね', uses: ['share'] }, b: { p: 'か', uses: ['question'] }, make: particleEndings, weight: 0.4 },
  { a: { p: 'よ', uses: ['tell'] }, b: { p: 'か', uses: ['question'] }, make: particleEndings, weight: 0.4 },
];
// What a use is easily mistaken for: the other side of each pair it is in.
function particleRivals(p, use) {
  return PARTICLE_PAIRS.flatMap(x => [[x.a, x.b], [x.b, x.a]].filter(([me]) => me.p === p && me.uses.includes(use))
    .flatMap(([, o]) => o.uses.map(u => ({ p: o.p, use: u, make: x.make, weight: x.weight || 1 }))));
}
const particlePairUses = () => [...new Set(PARTICLE_PAIRS.flatMap(x => [x.a, x.b].flatMap(s => s.uses.map(u => s.p + '|' + u))))];
function particlePairItems() { return particlePairUses().map(k => ({ jp: 'particle', en: k })); }
function buildParticlePairDeck() {
  const weightOf = p => selectionWeight(decayedScore(kanaScores['particle|' + p]));
  // The weaker pair comes up more: by its weakest use.
  const pairWeight = x => (x.weight || 1) * Math.max(...[x.a, x.b].flatMap(s => s.uses.map(u => selectionWeight(decayedScore(kanaScores['particle|' + s.p + '|' + u])))));
  // One batch of sentences, each tried for every side of every pair and
  // filed by the word before its gap - then partners are looked up, not
  // searched for (a round in well under a second, not four).
  const sides = PARTICLE_PAIRS.flatMap(x => [x.a, x.b]), usual = PARTICLE_PAIRS.filter(x => !x.make).flatMap(x => [x.a, x.b]);
  const index = new Map();   // side -> prev word -> [questions]
  sides.forEach(sd => index.set(sd, new Map()));
  for (let i = 0; i < 400; i++) {
    const lines = sgGenerate();
    if (!lines) continue;
    usual.forEach(sd => {
      const q = buildParticleQuestion(lines, weightOf, { p: sd.p, uses: sd.uses });
      if (!q) return;
      const m = index.get(sd);
      if (!m.has(q.prev)) m.set(q.prev, []);
      if (!m.get(q.prev).some(x => x.char === q.char)) m.get(q.prev).push(q);
    });
  }
  // Pairs with a pattern of their own: a batch from it, filed the same way.
  // (Pairs sharing a pattern share the batch.)
  [...new Set(PARTICLE_PAIRS.map(x => x.make).filter(Boolean))].forEach(make => {
    const its = PARTICLE_PAIRS.filter(x => x.make === make).flatMap(x => [x.a, x.b]);
    for (let i = 0; i < 60; i++) {
      let lines = null;
      try { lines = make(); } catch (e) { /* a pool came up empty */ }
      if (!lines) continue;
      its.forEach(sd => {
        const q = buildParticleQuestion(lines, weightOf, { p: sd.p, uses: sd.uses });
        if (!q) return;
        const m = index.get(sd);
        if (!m.has(q.prev)) m.set(q.prev, []);
        if (!m.get(q.prev).some(y => y.char === q.char)) m.get(q.prev).push(q);
      });
    }
  });
  const usable = PARTICLE_PAIRS.filter(x => [...index.get(x.a).keys()].some(k => index.get(x.b).has(k)));
  const deck = [], seen = new Set(), want = Math.max(2, Math.round(jaSentRound() / 2));
  const take = list => { const free = list.filter(q => !seen.has(q.char)); return free.length ? free[Math.floor(Math.random() * free.length)] : null; };
  for (let n = 0, guard = 0; usable.length && n < want && guard < want * 4; guard++) {
    const pair = weightedSampleWithoutReplacement(usable, 1, pairWeight)[0];
    const prevs = [...index.get(pair.a).keys()].filter(k => index.get(pair.b).has(k));
    const prev = prevs[Math.floor(Math.random() * prevs.length)];
    // About one pair in three wants the same particle twice (23 Dec 2026,
    // the review: always different, so answering the first gave away the
    // second). Then the second half has to be read as well.
    const same = Math.random() < 1 / 3;
    const side1 = Math.random() < 0.5 ? pair.a : pair.b, side2 = same ? side1 : (side1 === pair.a ? pair.b : pair.a);
    const q1 = take(index.get(side1).get(prev));
    if (!q1) continue;
    seen.add(q1.char);
    const q2 = take(index.get(side2).get(prev) || []);
    if (!q2) { seen.delete(q1.char); continue; }
    seen.add(q2.char);
    deck.push(q1, q2); n++;
  }
  return deck;
}
function startParticlePairDrill() {
  lastSettingsScreen = 'match-settings';
  lastDeckBuilder = buildParticlePairDeck;
  deck = buildParticlePairDeck();
  if (!deck.length) return;
  current = 0; score = 0; wrong = 0; hints = 0; answered = false; missed = []; missedItems = [];
  showScreen('drill');
  renderQuestion();
}

// A round leaning on one particle use (23 Dec 2026, Weak spots: a row for
// の "whose" should open questions on の "whose"). About half the round is
// that use - all one use would give the answer away. The rest used to be the
// usual mix, but は and を gaps look nothing like や, so "it's や" was still safe
// for any gap in a list: now most of it is what the use is mistaken for
// (particleRivals), where there is such a thing (31 Dec 2026).
function buildParticleFocusDeck(p, use) {
  const weightOf = x => selectionWeight(decayedScore(kanaScores['particle|' + x]));
  const n = jaSentRound(), wantFocus = Math.ceil(n / 2), deck = [], seen = new Set();
  const rivals = particleRivals(p, use), make = (rivals.find(r => r.make) || {}).make;
  while (deck.length < wantFocus) {
    const q = particleFind({ p, use, make }, weightOf, seen);
    if (!q) break;   // no more fresh ones: the usual mix fills the round
    deck.push(q);
  }
  // All but one or two of the rest: the rivals.
  for (let i = 0, want = n - wantFocus - Math.round(n / 10); rivals.length && i < want; i++) {
    const q = particleFind(weightedSampleWithoutReplacement(rivals, 1, r => r.weight)[0], weightOf, seen);
    if (q) deck.push(q);
  }
  for (let tries = 0; deck.length < n && tries < 400; tries++) {
    const lines = sgGenerate();
    const q = lines && buildParticleQuestion(lines, weightOf);
    if (q && !seen.has(q.char)) { seen.add(q.char); deck.push(q); }
  }
  return shuffle(deck);
}
function startParticleFocusDrill(p, use) {
  lastSettingsScreen = 'match-settings';
  lastDeckBuilder = () => buildParticleFocusDeck(p, use);
  deck = lastDeckBuilder();
  if (!deck.length) return startParticleDrill();
  current = 0; score = 0; wrong = 0; hints = 0; answered = false; missed = []; missedItems = [];
  showScreen('drill');
  renderQuestion();
}

function startParticleDrill() {
  lastSettingsScreen = 'match-settings';
  lastDeckBuilder = buildParticleDeck;
  deck = buildParticleDeck();
  if (!deck.length) return;
  current = 0; score = 0; wrong = 0; hints = 0; answered = false; missed = []; missedItems = [];
  showScreen('drill');
  renderQuestion();
}

function renderParticleQuestion(q, charDisplay, container) {
  charDisplay.style.fontFamily = "'BIZ UDPGothic', sans-serif";
  charDisplay.style.fontSize = '22px';
  charDisplay.innerHTML = q.lines.map(l => {
    const jp = l.jp.split(' ').map((t, j) => j === l.blank ? (l.tail ? '<span style="white-space:nowrap"><span class="pt-blank">　</span>' + l.tail + '</span>' : '<span class="pt-blank">　</span>') : '<span class="pt-tok">' + markSmallKana(t) + '</span>').join(' ');
    return `<div class="pt-line" data-say="${sayParticles(l.jp)}"><div class="pt-jp">${jp}</div><div class="pt-en">${l.en}</div></div>`;
  }).join('');
  // Once answered, tap a line to hear the whole sentence.
  charDisplay.querySelectorAll('.pt-line').forEach(el => { el.onclick = () => { if (answered) speakJapanese(el.dataset.say); }; });
  document.getElementById('q-prompt').textContent = tx('q.whichParticle');
  const speakBtn = document.getElementById('speak-btn');
  if (speakBtn) speakBtn.style.display = 'none'; // saying it would give the answer away
  const romajiBtn = document.getElementById('romaji-btn');
  if (romajiBtn) { romajiBtn.style.display = 'inline-flex'; romajiBtn.disabled = false; romajiBtn.title = 'Show romaji'; }
  container.classList.add('pt-options');
  PARTICLE_SET.forEach((p, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt';
    btn.innerHTML = `<span class="opt-num">${'1234567890QWERT'[idx]}</span><span class="opt-jp">${p}</span><span class="opt-en">${PARTICLE_ROMAJI[p]}</span>`;
    btn.dataset.value = p;
    // An accepted alternative counts as the answer itself.
    btn.onclick = () => {
      if (answered) return;
      q.picked = p;   // for the retry
      const ok = p === q.answer || (q.accepted || []).includes(p);
      // に and へ are both right for where you're going: the one you picked is
      // the one you showed you know, so it takes the score (24 Dec 2026).
      if (ok && p !== q.answer && ['に', 'へ'].includes(p) && q.use === 'going') { q.scoreKey = 'particle|' + p; q.alsoScore = ['particle|' + p + '|going']; }
      choose(btn, ok ? q.answer : p, q.answer, q.char);
      // A wrong pick misuses that particle too: a small knock to its own score,
      // so it comes up more often (21 Dec 2026).
      if (!ok) recordKanaResult({ disp: 'particle', scoreKey: 'particle|' + p }, false, false, true);
    };
    container.appendChild(btn);
  });
}

// ==== SMALL っ (2026-10-13, L3 Lesson 3 double-consonant sheet) ====
// Dice page. Pairs of real words that differ only by a small っ. With sound
// on: hear one, pick it. With sound off: read its romaji (kitte), pick the
// kana. The two buttons are always in the same order (without っ first), and
// show the English underneath, never the romaji. Scored per word
// ('sokuon|きって'), separate from vocab scores.
const SOKUON_PAIRS = [
  ['きて', 'kite', 'come (て form)', 'きって', 'kitte', 'postage stamp'],
  ['いた', 'ita', 'board / plank', 'いった', 'itta', 'went (casual)'],
  ['にし', 'nishi', 'west', 'にっし', 'nisshi', 'journal / log'],
  ['かこ', 'kako', 'the past', 'かっこ', 'kakko', 'brackets'],
  ['さか', 'saka', 'slope / hill', 'さっか', 'sakka', 'author'],
  ['おと', 'oto', 'sound', 'おっと', 'otto', 'my husband'],
  ['もと', 'moto', 'origin / former', 'もっと', 'motto', 'more'],
  ['ねこ', 'neko', 'cat', 'ねっこ', 'nekko', 'root'],
  ['かた', 'kata', 'shoulder', 'かった', 'katta', 'bought (casual)'],
  ['さき', 'saki', 'ahead / tip', 'さっき', 'sakki', 'a moment ago'],
  ['よか', 'yoka', 'spare time', 'よっか', 'yokka', 'the 4th (of the month)'],
  ['せけん', 'seken', 'society / the world', 'せっけん', 'sekken', 'soap'],
  ['はけん', 'haken', 'sending staff (dispatch)', 'はっけん', 'hakken', 'discovery'],
];

function sokuonScoreItems() {
  const out = [];
  SOKUON_PAIRS.forEach(p => { out.push({ jp: 'sokuon', en: p[0] }); out.push({ jp: 'sokuon', en: p[3] }); });
  return out;
}

function buildSokuonDeck() {
  const words = [];
  SOKUON_PAIRS.forEach(p => {
    const pair = [{ jp: p[0], romaji: p[1], en: p[2] }, { jp: p[3], romaji: p[4], en: p[5] }];
    pair.forEach(w => words.push({ w, pair }));
  });
  const picks = weightedSampleWithoutReplacement(words, 20, x => selectionWeight(decayedScore(kanaScores['sokuon|' + x.w.jp])));
  return picks.map(({ w, pair }) => ({
    disp: 'sokuon', groupKey: 'sokuon', scoreKey: 'sokuon|' + w.jp,
    char: w.jp, answer: w.jp, romaji: w.romaji, en: w.en, pair,
  }));
}

function startSokuonDrill() {
  lastSettingsScreen = 'match-settings';
  lastDeckBuilder = buildSokuonDeck;
  deck = buildSokuonDeck();
  current = 0; score = 0; wrong = 0; hints = 0; answered = false; missed = []; missedItems = [];
  showScreen('drill');
  renderQuestion();
}

function renderSokuonQuestion(q, charDisplay, container) {
  const speakBtn = document.getElementById('speak-btn');
  if (speakBtn) speakBtn.style.display = 'none';
  const romajiBtn = document.getElementById('romaji-btn');
  if (romajiBtn) romajiBtn.style.display = 'none';
  charDisplay.onclick = null;
  charDisplay.style.cursor = '';
  if (soundAllowed()) {
    const say = () => speakJapanese(q.answer);
    charDisplay.innerHTML = `<button type="button" class="listen-play" aria-label="${tx('q.playAgain')}">${LISTEN_ICON}</button>`;
    charDisplay.querySelector('.listen-play').onclick = say;
    document.getElementById('q-prompt').textContent = tx('q.smallTsuHear');
    setTimeout(() => { if (deck[current] === q && !answered) say(); }, 120);
  } else {
    charDisplay.style.fontFamily = "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    charDisplay.style.fontSize = '56px';
    charDisplay.textContent = q.romaji;
    document.getElementById('q-prompt').textContent = tx('q.smallTsuRead');
  }
  container.classList.add('sk-options');
  q.pair.forEach((w, idx) => {
    const btn = document.createElement('button');
    btn.className = 'opt';
    btn.innerHTML = `<span class="opt-num">${idx + 1}</span><span class="opt-jp">${markSmallKana(w.jp)}</span><span class="opt-en">${w.en}</span>`;
    btn.dataset.value = w.jp;
    btn.onclick = () => choose(btn, w.jp, q.answer, q.char);
    container.appendChild(btn);
  });
}

function startVerbFormDrill() {
  if (!getTaughtVerbs().length) return;
  lastSettingsScreen = 'match-settings';
  const reverse = !!vocabReversed;
  const typed = !!typeAnswerMode; // only used reversed: type the form
  lastDeckBuilder = () => buildVerbFormDeck(reverse, typed);
  deck = lastDeckBuilder();
  current = 0; score = 0; wrong = 0; hints = 0; answered = false; missed = []; missedItems = [];
  showScreen('drill');
  renderQuestion();
}
