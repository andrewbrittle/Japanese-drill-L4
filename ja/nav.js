// The navigation's Japanese parts (10 Dec 2026; the rest moved into
// core/nav.js on 12 Dec): Course (Latest words, the levels, the study
// guides), and Small っ's score bar on the かな漢字 page. What goes where is
// APP.nav in ja/app.js.

function jaRenderCourse(view) {
  view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.now')));
  const grid = nvEl('div', 'nv-grid');
  const latest = THEMES['theme-latest-words'];
  if (latest) grid.appendChild(nvCard(latest.label, '', getThemePool('theme-latest-words'), () => showVocabTileSelection('theme-latest-words')));
  grid.appendChild(jaEdge(nvCard(tx('nv.thisLevel'), '', null, () => nvOpenLevel(4, 'L4')), 4));
  grid.appendChild(nvCard(tx('weak.title'), tx('weak.cardSub'), null, () => showScreen('progress')));   // Weak spots (23 Dec 2026)
  view.appendChild(grid);
  view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.earlier')));
  const pills = nvEl('div', 'nv-pills');
  [[3, 'L3'], ['l12', 'L1 / L2']].forEach(([level, label]) => {
    const b = nvEl('button', 'level-pill', label);
    b.type = 'button';
    b.onclick = () => nvOpenLevel(level, label);
    jaEdge(b, level === 'l12' ? [1, 2] : level);   // L1 / L2: half blue, half orange
    pills.appendChild(b);
  });
  view.appendChild(pills);
  // Desk sheets (19 Dec 2026, from さくぶん): made from what the course taught.
  view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.forClass')));
  const cls = nvEl('div', 'nv-grid');
  cls.appendChild(nvCard(tx('build.deskSheets'), tx('build.deskSheetsSub'), null, showDeskSheets));
  view.appendChild(cls);
  if (typeof STUDY_GUIDES !== 'undefined' && STUDY_GUIDES && STUDY_GUIDES.guides.length) {
    view.appendChild(nvEl('div', 'grammar-page-head', tx('nv.guides')));
    const list = nvEl('div', 'nv-guides');
    STUDY_GUIDES.guides.slice().reverse().forEach(g => list.appendChild(nvCard(g.title, g.sub || '', null, () => showStudyGuide(g.id))));
    view.appendChild(list);
  }
}

function nvRefreshScriptExtras() {
  setupCatBar(document.getElementById('kana-sokuon-swatch'), getCategoryBandCounts(sokuonScoreItems()));
}

// WHERE A WORD COMES FROM (19 Dec 2026, Andrew). The level colours and the
// dashed edge for words not taught (LEVEL_BORDER_COLORS, APP.dashedLevels)
// used to be explained by the one screen that showed every level; the new
// navigation split that over Course and Lists, so: the cards there carry the
// same edges, a word-list page has a one-line key of the colours on it, and a
// search shows where each word found lives, ready to open.
function jaEdge(el, key) {
  const keys = Array.isArray(key) ? key : [key];
  const cols = keys.map(k => LEVEL_BORDER_COLORS[k]).filter(Boolean);
  if (!el || !cols.length) return el;
  el.style.borderWidth = '2px';
  el.style.borderStyle = keys.some(k => (APP.dashedLevels || []).includes(k)) ? 'dashed' : 'solid';
  el.style.borderColor = cols.length > 1 ? `${cols[0]} ${cols[1]} ${cols[1]} ${cols[0]}` : cols[0];
  return el;
}
function jaPrivateItems() { return PRIVATE_VOCAB_KEYS.flatMap(k => VOCAB[k].items || []); }
function jaPrivateLabel() { return (PRIVATE_VOCAB_INFO.name || '').replace(/\s*\(.*?\)\s*/g, ' ').trim() || tx('nv.privateWords'); }
function jaColourLabel(k) {
  return { 1: 'L1', 2: 'L2', 3: 'L3', 4: 'L4', curated: tx('level.tourist'), encountered: tx('level.untaught'), genki: jaPrivateLabel() }[k] || String(k);
}
const JA_COLOUR_ORDER = [1, 2, 3, 4, 'curated', 'encountered', 'genki'];
function jaRenderColourKey(cat) {
  const grid = document.getElementById('vocab-tile-grid');
  if (!grid) return;
  let el = document.getElementById('tile-colour-key');
  if (!el) { el = nvEl('div', 'tile-colour-key'); el.id = 'tile-colour-key'; grid.before(el); }
  const present = new Set((cat.items || []).filter(i => i.level !== undefined).map(itemColorKey));
  const keys = JA_COLOUR_ORDER.filter(k => present.has(k) && LEVEL_BORDER_COLORS[k]);
  el.style.display = keys.length ? '' : 'none';
  el.innerHTML = keys.map(k => `<span class="ck-item"><span class="ck-sw" style="border:2px ${(APP.dashedLevels || []).includes(k) ? 'dashed' : 'solid'} ${LEVEL_BORDER_COLORS[k]}"></span>${escapeHtmlText(jaColourLabel(k))}</span>`).join('');
}
// Every list a word sits in: its groups, Tourist sections, and the level or
// private lists that hold it - each a button that opens it.
function jaWordHomes(words) {
  const k = i => i.jp + '|' + i.en;
  const lists = [];
  (window.JP_NAV_SECTIONS || []).forEach(s => s.groups.forEach(g => lists.push({ key: 'grp-' + g.key, label: g.label, edge: null, pool: getThemePool('grp-' + g.key) })));
  Object.keys(THEMES).filter(t => THEMES[t].show === 'tourist').forEach(t => lists.push({ key: t, label: tx('level.tourist') + ' · ' + THEMES[t].label, edge: 'curated', pool: getThemePool(t) }));
  Object.keys(VOCAB).forEach(v => {
    const c = VOCAB[v], lvl = c.level || 1;
    if (c.standaloneCard === false) return;
    if (c.privatePack) lists.push({ key: v, label: c.label, edge: 'genki', pool: c.items });
    else if ([1, 2, 3, 4].includes(lvl)) lists.push({ key: v, label: 'L' + lvl + ' · ' + c.label, edge: lvl, pool: c.items });
  });
  lists.forEach(l => { l.set = new Set(l.pool.map(k)); });
  return words.map(w => ({ word: w, homes: lists.filter(l => l.set.has(k(w))) }));
}
function jaRenderSearchHomes(show) {
  const grid = document.getElementById('vocab-tile-grid');
  if (!grid) return;
  let box = document.getElementById('search-homes');
  if (!box) { box = nvEl('div', 'search-homes'); box.id = 'search-homes'; grid.after(box); }
  box.innerHTML = '';
  const words = show && typeof lastVocabSearchResults !== 'undefined' && lastVocabSearchResults ? lastVocabSearchResults.items.slice(0, 12) : [];
  const rows = jaWordHomes(words).filter(r => r.homes.length);
  box.style.display = rows.length ? '' : 'none';
  if (!rows.length) return;
  box.appendChild(nvEl('div', 'grammar-page-head', tx('search.homes')));
  rows.forEach(({ word, homes }) => {
    const row = nvEl('div', 'sh-row');
    row.innerHTML = `<div class="sh-word"><span class="sh-jp">${markSmallKana(word.jp)}</span> <span class="sh-en">${escapeHtmlText(word.en)}</span></div>`;
    const chips = nvEl('div', 'sh-chips');
    homes.forEach(h => {
      const b = nvEl('button', 'level-pill sh-chip', h.label);
      b.type = 'button';
      if (h.edge !== null) jaEdge(b, h.edge);
      b.onclick = () => showVocabTileSelection(h.key);
      chips.appendChild(b);
    });
    row.appendChild(chips);
    box.appendChild(row);
  });
}
