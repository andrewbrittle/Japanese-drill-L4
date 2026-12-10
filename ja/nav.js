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
// The old word-list page stays reachable from ことば ("Levels and lists")
// until Course and Lists arrive in stage 2.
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

function nvGroupItems(key) { return getThemePool('grp-' + key); }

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

  view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.groups')));
  const grid = nvEl('div', 'nv-grid');
  (window.JP_NAV_SECTIONS || []).forEach(s => {
    const items = s.groups.flatMap(g => nvGroupItems(g.key));
    grid.appendChild(nvCard(s.title, tx('nv.nGroups', { n: s.groups.length }), items, () => nvOpenSection(s.title)));
  });
  view.appendChild(grid);

  view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.forNow')));
  view.appendChild(nvCard(tx('nv.oldWords'), tx('nv.oldWordsSub'), null, () => { showScreen('match-settings'); setMatchLevel('theme'); }));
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

// The page opens on ことば's home.
nvRenderWordsHome();
