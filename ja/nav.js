// The navigation's Japanese parts (10 Dec 2026; the rest moved into
// core/nav.js on 12 Dec): Course (Latest words, the levels, the study
// guides), and Small っ's score bar on the かな漢字 page. What goes where is
// APP.nav in ja/app.js.

function jaRenderCourse(view) {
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
    const list = nvEl('div', 'nv-guides');
    STUDY_GUIDES.guides.slice().reverse().forEach(g => list.appendChild(nvCard(g.title, g.sub || '', null, () => showStudyGuide(g.id))));
    view.appendChild(list);
  }
}

function nvRefreshScriptExtras() {
  setupCatBar(document.getElementById('kana-sokuon-swatch'), getCategoryBandCounts(sokuonScoreItems()));
}
