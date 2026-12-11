// THE NEW NAVIGATION (10 Dec 2026) - stage 1 of the navigation revamp (see
// the drill map, and the wireframe Andrew tried on 10 Dec). Five tabs by
// what you practise: かな漢字, ことば, ぶんぽう, さくぶん, すうじ.
//
// This file draws the pages that are new in stage 1:
// - ことば's home: search, the quick drills (Random 20, Weakest 20,
//   Untested 20, Pictures), then the eight sections of word groups
//   (ja/groups.js). A section opens its groups; a group opens its word
//   tiles, where Play through, Random 20 and the switches already are.
// - ぶんぽう's home (Notes, Practice) and Practice (the form, opposite and
//   particle drills that used to be on the dice page).
// - Small っ's score bar on the かな漢字 page.
// Stage 2 (same day): Course and Lists, top right - Latest words, the levels
// and the study guides; Tourist and Untaught. A level or list opens on
// word-list, which borrows the old word page's category list. Nothing links
// to the old word page any more.
//
// Drills started here come back here: most drills set where they return
// to as the old word-list page, so nvStart / nvGo put it right afterwards.

let nvSection = null;

function nvEl(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function nvCard(label, sub, items, onclick) {
  const c = nvEl('div', 'group-card cat-tile');
  c.style.cursor = 'pointer';
  c.onclick = onclick;
  c.innerHTML = `<div class="cat-tile-top cat-tile-top-stack"><div class="group-name">${escapeHtmlText(label)}</div>` +
    (sub ? `<div class="random-choice-desc">${escapeHtmlText(sub)}</div>` : '') + '</div>' +
    (items ? '<div class="cat-bar"></div>' : '');
  if (items) setupCatBar(c.querySelector('.cat-bar'), getCategoryBandCounts(items));
  return c;
}

// Start a drill from one of these pages, coming back here afterwards.
// nvStart applies the word drills' switches first, as the dice page's Start
// did; nvGo is for drills that never used them (the picture drills).
function nvGo(fn) {
  const here = navCurrent;
  fn();
  if (navCurrent !== here && lastSettingsScreen === 'match-settings') lastSettingsScreen = here;
}
function nvStart(fn) {
  applyRandomModes();
  nvGo(fn);
}

// The dice page's three switches, as pills (stage 2, 10 Dec 2026 - the dice
// page went, and its switches are what the quick drills and the level
// Random 20s use). Same functions, same settings, so they stay in step with
// the switches on a group's word page.
function nvSwitchRow(redraw) {
  const row = nvEl('div', 'nv-switches');
  row.appendChild(nvEl('span', 'nv-switch-label', tx('nv.askIt')));
  [['nv.reverse', 'reversed', toggleVocabReversed], ['nv.type', 'type', toggleTypeAnswerMode], ['nv.listen', 'listen', toggleListenMode]].forEach(([label, mode, fn]) => {
    const b = nvEl('button', 'level-pill' + (randomModes[mode] ? ' active' : ''), tx(label));
    b.type = 'button';
    b.setAttribute('aria-pressed', randomModes[mode] ? 'true' : 'false');
    b.onclick = () => { fn(); redraw(); };
    row.appendChild(b);
  });
  return row;
}

function nvGroupItems(key) { return getThemePool('grp-' + key); }

// Search (stage 1): the core's search reads the old word page's box and
// shows its messages there, so copy the words across, search, and bring any
// message (too short, nothing found) back to this page's own line.
function nvSearch() {
  const input = document.getElementById('nv-search-input');
  const msg = document.getElementById('nv-search-message');
  document.getElementById('vocab-search-input').value = input.value;
  const oldMsg = document.getElementById('vocab-search-message');
  oldMsg.style.display = 'none';
  submitVocabSearch();
  if (oldMsg.style.display === 'block') {
    msg.textContent = oldMsg.textContent;
    msg.style.display = 'block';
  } else {
    msg.style.display = 'none';
    input.blur();
  }
}

function showWordsHome() { showScreen('words-home'); }
function showGrammarHome() { showScreen('grammar-home'); }
function nvOpenSection(title) { nvSection = title; showScreen('words-section'); }

function nvRenderWordsHome() {
  const view = document.getElementById('nv-words-view');
  if (!view) return;
  view.innerHTML = '';
  view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.quick')));
  const pills = nvEl('div', 'nv-pills');
  const pill = (label, fn, dim) => {
    const b = nvEl('button', 'level-pill' + (dim ? ' dimmed' : ''), label);
    b.type = 'button';
    b.onclick = dim ? null : fn;
    pills.appendChild(b);
  };
  pill(tx('nv.random20'), () => nvStart(startRandomMatchEverything));
  pill(tx('page.weakest-20'), () => nvStart(startWeakestVocab), !getWeakestVocabItems(1).length);
  pill(tx('page.untested-20'), () => nvStart(startUntestedVocab), !getUntestedVocabItems().length);
  pill(tx('page.pictures'), () => showScreen('pictures'));
  view.appendChild(pills);
  view.appendChild(nvSwitchRow(() => nvRenderWordsHome()));

  view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.groups')));
  const grid = nvEl('div', 'nv-grid');
  (window.JP_NAV_SECTIONS || []).forEach(s => {
    const items = s.groups.flatMap(g => nvGroupItems(g.key));
    grid.appendChild(nvCard(s.title, tx('nv.nGroups', { n: s.groups.length }), items, () => nvOpenSection(s.title)));
  });
  view.appendChild(grid);

}

function nvRenderSection() {
  const view = document.getElementById('nv-section-view');
  const title = document.getElementById('nv-section-title');
  const s = (window.JP_NAV_SECTIONS || []).find(x => x.title === nvSection);
  if (!view || !s) return;
  title.textContent = s.title;
  view.innerHTML = '';
  const grid = nvEl('div', 'nv-grid');
  s.groups.forEach(g => {
    const items = nvGroupItems(g.key);
    grid.appendChild(nvCard(g.label, tx('groups.nWords', { n: items.length }), items, () => showVocabTileSelection('grp-' + g.key)));
  });
  view.appendChild(grid);
  renderNavBack();
}

function nvRenderGrammarHome() {
  const view = document.getElementById('nv-grammar-view');
  if (!view) return;
  view.innerHTML = '';
  const grid = nvEl('div', 'nv-grid');
  grid.appendChild(nvCard(tx('nv.notes'), tx('nv.notesSub'), null, () => showGrammarPage()));
  grid.appendChild(nvCard(tx('nv.practice'), tx('nv.practiceSub'), null, () => showScreen('grammar-practice')));
  view.appendChild(grid);
}

// The Practice drills: each starts at a tap, as on the dice page.
const NV_PRACTICE = [['verbforms', 'page.verb-forms'], ['adjforms', 'page.adjective-forms'], ['adjopps', 'page.adjective-opposites'], ['picopp', 'page.picture-opposites'], ['particles', 'page.particles']];
function nvRenderPractice() {
  const view = document.getElementById('nv-practice-view');
  if (!view) return;
  view.innerHTML = '';
  const grid = nvEl('div', 'nv-grid');
  NV_PRACTICE.forEach(([key, label]) => {
    const d = APP.randomDrills[key];
    if (!d) return;
    grid.appendChild(nvCard(tx(label), '', d.items(), () => nvStart(d.start)));
  });
  view.appendChild(grid);
}

function nvRefreshScriptExtras() {
  setupCatBar(document.getElementById('kana-sokuon-swatch'), getCategoryBandCounts(sokuonScoreItems()));
}

// --- Course and Lists (stage 2) ---
let nvLevel = null;   // { level, title } for word-list
function nvOpenLevel(level, title) { nvLevel = { level, title }; showScreen('word-list'); }

function nvRenderWordList() {
  if (!nvLevel) return;
  document.getElementById('nv-list-title').textContent = nvLevel.title;
  const list = document.getElementById('match-vocab-view');
  const host = document.getElementById('nv-list-host');
  if (list && host && list.parentNode !== host) host.appendChild(list);
  // Random 20 from this level or list, as on the old dice page.
  const key = { 1: 'L1', 2: 'L2', 3: 'L3', 4: 'L4', l12: null, tourist: 'tourist', untaught: 'untaught' }[nvLevel.level];
  let top = document.getElementById('nv-list-top');
  if (!top) { top = nvEl('div', 'nv-view'); top.id = 'nv-list-top'; top.style.marginBottom = '0.8rem'; host.insertBefore(top, host.firstChild); }
  top.innerHTML = '';
  const starts = nvLevel.level === 'l12' ? [['L1', 'L1'], ['L2', 'L2']] : key ? [[key, null]] : [];
  if (starts.length) {
    const pills = nvEl('div', 'nv-pills');
    starts.forEach(([k, lvl]) => {
      const d = APP.randomDrills[k];
      if (!d) return;
      const b = nvEl('button', 'level-pill', lvl ? tx('nv.randomLevel', { level: lvl }) : tx('nv.random20'));
      b.type = 'button';
      b.onclick = () => nvStart(d.start);
      pills.appendChild(b);
    });
    top.appendChild(pills);
    top.appendChild(nvSwitchRow(() => nvRenderWordList()));
  }
  setMatchLevel(nvLevel.level);
  renderNavBack();
}

function nvRenderCourse() {
  const view = document.getElementById('nv-course-view');
  if (!view) return;
  view.innerHTML = '';
  view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.now')));
  const grid = nvEl('div', 'nv-grid');
  const latest = THEMES['theme-latest-words'];
  if (latest) grid.appendChild(nvCard(latest.label, '', getThemePool('theme-latest-words'), () => showVocabTileSelection('theme-latest-words')));
  grid.appendChild(nvCard(tx('nv.thisLevel'), '', null, () => nvOpenLevel(4, 'L4')));
  view.appendChild(grid);
  view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.earlier')));
  const pills = nvEl('div', 'nv-pills');
  [[3, 'L3'], ['l12', 'L1 / L2']].forEach(([level, label]) => {
    const b = nvEl('button', 'level-pill', label);
    b.type = 'button';
    b.onclick = () => nvOpenLevel(level, label);
    pills.appendChild(b);
  });
  view.appendChild(pills);
  if (typeof STUDY_GUIDES !== 'undefined' && STUDY_GUIDES && STUDY_GUIDES.guides.length) {
    view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.guides')));
    STUDY_GUIDES.guides.slice().reverse().forEach(g => view.appendChild(nvCard(g.title, g.sub || '', null, () => showStudyGuide(g.id))));
  }
}

function nvRenderLists() {
  const view = document.getElementById('nv-lists-view');
  if (!view) return;
  view.innerHTML = '';
  const grid = nvEl('div', 'nv-grid');
  grid.appendChild(nvCard(tx('page.tourist-words'), '', null, () => nvOpenLevel('tourist', tx('page.tourist-words'))));
  grid.appendChild(nvCard(tx('page.untaught-words'), '', null, () => nvOpenLevel('untaught', tx('page.untaught-words'))));
  view.appendChild(grid);
}

// The page opens on ことば's home.
nvRenderWordsHome();
