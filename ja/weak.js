// WEAK SPOTS (23 Dec 2026). Andrew's idea: "the top 10 reddest progress bars
// across the app" - one page that points at what needs work, each row opening
// a drill that can improve it. It replaces the Progress trial (29 Nov), which
// counted words; this asks where the next twenty minutes should go.
//
// One row is a GROUP, not a single word (Andrew, 23 Dec): a word group, a verb
// or adjective form, one use of a particle, a sentence drill. Ten single words
// would just be Weakest 20 again.
//
// Two kinds of score, made comparable as "how strong, out of 100":
//  - kanaScores (-2 to +2, with lastSeen): words, forms, opposites, particle
//    uses. Strength = the average faded score of the items tried, (s+2)/4.
//    A group needs a few items tried (WEAK_MIN_TRIED) before it counts.
//  - the builder's part stores (the last 20 rights and wrongs, no date):
//    sentence drills and builder parts. Strength = the share right, once
//    there are WEAK_MIN_ANSWERS answers.
//
// Three lists:
//  - Weak: the lowest strengths now (below WEAK_LINE), up to ten.
//  - Fading: groups that were strong but haven't been drilled for a while -
//    a high stored score with a much lower faded one. decayedScore only fades
//    greens towards zero, so these never turn red on their own; they have to
//    be found separately (the review, 23 Dec). Builder stores have no dates,
//    so they can't fade.
//  - Not tried yet: every one by name, to tap and start (31 Dec 2026, Andrew:
//    "11 sentence drills" could be one he'd forgotten, or one too like another
//    to need). Sentence drills you can start are kept apart from the builder's
//    parts, which only score when a sentence uses them.
//
// Course words only: the Genki file, Tourist and Untaught words stay out.

// The Progress trial's daily notes go too (Andrew, 23 Dec: "it's done its
// job and can come out now"). Old backups that still carry them restore
// fine; the notes are just ignored.
try { localStorage.removeItem(APP.storagePrefix + 'Progress'); } catch (e) { /* fine */ }

const WEAK_MIN_TRIED = 3;       // items tried before a word or form group counts
const WEAK_MIN_ANSWERS = 5;     // answers before a sentence drill counts (as sbWeakestPart)
const WEAK_LINE = 80;           // strength under this is "weak"
const WEAK_MAX = 10, FADING_MAX = 5;
const FADE_FROM = 1.0;          // stored average of at least this (75 out of 100)...
const FADE_DROP = 0.4;          // ...that has faded by at least this much

const weakPct = s => Math.round((s + 2) / 4 * 100);
// A score key as an item nvCard's bar can read (key = jp + '|' + en).
const weakItem = key => { const i = key.indexOf('|'); return { jp: key.slice(0, i), en: key.slice(i + 1) }; };

// The builder mode each sentence part comes up in, so its card opens there.
const WEAK_PART_MODE = { degree: 'being', describe: 'being', is: 'being', to: 'give', how: 'go', whereTo: 'go',
  reason: 'why', link: 'why', plan: 'why', like: 'like' };   // the rest: 'do'

// Every group the page looks at: { kind, label, keys | whole, open }.
function weakGroups() {
  const groups = [];
  const drill = id => () => nvStart(APP.randomDrills[id].start);
  // Word groups: the course's own (levels 1-4).
  Object.keys(window.JP_DRILL_VOCAB || {}).forEach(k => {
    const lvl = window.JP_DRILL_VOCAB[k].level;
    if (![1, 2, 3, 4].includes(lvl)) return;
    const cat = resolveVocabCategory(k);
    if (!cat || !cat.items || !cat.items.length) return;
    groups.push({ kind: 'words', label: 'L' + lvl + ' · ' + cat.label, keys: cat.items.map(i => i.jp + '|' + i.en),
      open: () => nvStart(() => startVocabReadingDeck(cat.items, k)) });
  });
  // Verb forms, one row per form.
  const verbs = getTaughtVerbs();
  VERB_FORM_KEYS.forEach(f => groups.push({ kind: 'forms', label: tx('weak.verbForm', { f: VERB_FORM_LABELS[f] || f }),
    keys: verbs.map(v => 'verbform:' + v.jp + '|' + f), open: drill('verbforms') }));
  // Adjective forms, one row per form and kind (い and な go wrong differently).
  const adjs = getTaughtAdjectives();
  ['i', 'na'].forEach(kind => {
    const set = adjs.filter(a => (kind === 'na') === isNaAdj(a));
    ADJ_FORM_KEYS.forEach(f => groups.push({ kind: 'forms', label: tx(kind === 'na' ? 'weak.naForm' : 'weak.iForm', { f: ADJ_FORM_LABELS[f] }),
      keys: set.map(a => 'adjform:' + a.jp + '|' + f), open: drill('adjforms') }));
  });
  // Opposites.
  groups.push({ kind: 'forms', label: tx('page.adjective-opposites'), keys: adjOppScoreItems().map(i => i.jp + '|' + i.en), open: drill('adjopps') });
  if (APP.randomDrills.picopp) groups.push({ kind: 'forms', label: tx('page.picture-opposites'), keys: picOppScoreItems().map(i => i.jp + '|' + i.en), open: drill('picopp') });
  // Particles: each use is its own row (one score key each, so it counts
  // once it has been answered at all).
  Object.keys(PARTICLE_USES).forEach(p => PARTICLE_USES[p].forEach(([use, label]) => groups.push({
    kind: 'particles', label: p + ' — ' + label, keys: ['particle|' + p + '|' + use], single: true,
    open: () => nvStart(() => startParticleFocusDrill(p, use)) })));
  // Sentence drills: whole exercises, then the builder's parts.
  const sb = (label, store, id, open) => groups.push({ kind: 'sentences', label, whole: { store, id }, open });
  sb(tx('weak.building'), 'p', '_all', () => showSentenceBuilder(true));
  sb(tx('weak.reading'), 'r', '_all', () => showSentenceBuilder('reverse'));
  sb(tx('build.answerIt'), 'p', 'a:_all', () => showSentenceBuilder('answer'));
  sb(tx('weak.passage'), 'p', 'rp:_all', () => { rpMode = 'read'; showReadingPassage(); });
  sb(tx('weak.listening'), 'p', 'rpl:_all', () => { if (soundAllowed()) rpMode = 'listen'; showReadingPassage(); });
  Object.keys(GP_SB_DRILLS).filter(k => k !== 'answer').forEach(k => sb(tx(GP_SB_DRILLS[k].label), 'p', 'f:' + k + ':_all', GP_SB_DRILLS[k].start));
  (BUILDER.partDefs || []).forEach(([id, label]) => {
    const name = String(label).replace(/<[^>]+>/g, ''), mode = WEAK_PART_MODE[id] || 'do';
    groups.push({ kind: 'parts', label: tx('weak.part', { p: name }), name, sub: tx('weak.inMode', { m: BUILDER_MODES[mode].label }),
      whole: { store: 'p', id }, open: () => { sbMode = mode; showSentenceBuilder(true); } });
  });
  return groups;
}

// How a group stands: { tried, pct, stored, faded, counts }.
function weakMeasure(g) {
  if (g.whole) {
    const store = g.whole.store === 'r' ? sbPartsR : sbParts, e = store[g.whole.id], r = e ? e.r : [];
    const right = r.filter(x => x).length;
    return { tried: r.length, enough: r.length >= WEAK_MIN_ANSWERS, pct: r.length ? Math.round(100 * right / r.length) : null,
      counts: { untested: 20 - r.length, neg3: r.length - right, neg2: 0, neg1: 0, neutral: 0, pos1: 0, pos2: 0, pos3: 0, pos4: right } };
  }
  const entries = g.keys.map(k => kanaScores[k]).filter(Boolean);
  if (!entries.length) return { tried: 0, enough: false, pct: null };
  const avg = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
  const stored = avg(entries.map(e => e.score)), faded = avg(entries.map(e => decayedScore(e)));
  const need = g.single ? 1 : Math.min(WEAK_MIN_TRIED, g.keys.length);
  return { tried: entries.length, enough: entries.length >= need, pct: weakPct(faded), stored, faded };
}

function weakLists() {
  const rows = weakGroups().map(g => Object.assign(g, { m: weakMeasure(g) }));
  const counted = rows.filter(r => r.m.enough);
  const weak = counted.filter(r => r.m.pct < WEAK_LINE).sort((a, b) => a.m.pct - b.m.pct).slice(0, WEAK_MAX);
  const weakSet = new Set(weak);
  const fading = counted.filter(r => !r.whole && !weakSet.has(r) && r.m.stored >= FADE_FROM && r.m.stored - r.m.faded >= FADE_DROP)
    .sort((a, b) => (b.m.stored - b.m.faded) - (a.m.stored - a.m.faded)).slice(0, FADING_MAX);
  const untried = rows.filter(r => !r.m.tried);
  return { weak, fading, untried, counted: counted.length };
}

function renderWeakSpots() {
  const body = document.getElementById('progress-body');
  if (!body) return;
  body.innerHTML = '';
  const { weak, fading, untried, counted } = weakLists();
  const head = text => body.appendChild(nvEl('div', 'grammar-page-head', text));
  const bar = r => r.whole ? { counts: r.m.counts } : r.keys.map(weakItem);
  const grid = list => { const g = nvEl('div', 'nv-grid'); list.forEach(x => g.appendChild(x)); body.appendChild(g); };
  head(tx('weak.weakHead'));
  if (weak.length) grid(weak.map(r => nvCard(r.label, tx(r.whole ? 'weak.subSent' : r.single ? 'weak.subOne' : 'weak.sub', { pct: r.m.pct, n: r.m.tried }), bar(r), r.open)));
  else body.appendChild(nvEl('div', 'gp-none', tx(counted ? 'weak.noneWeak' : 'weak.noScores')));
  if (fading.length) {
    head(tx('weak.fadingHead'));
    grid(fading.map(r => nvCard(r.label, tx('weak.subFading', { was: weakPct(r.m.stored), now: r.m.pct }), bar(r), r.open)));
  }
  // Not tried yet, by name: drills first, then the builder's parts and the rest.
  if (!untried.length) return;
  head(tx('weak.untriedHead'));
  ['sentences', 'parts', 'particles', 'forms', 'words'].forEach(kind => {
    const list = untried.filter(r => r.kind === kind);
    if (!list.length) return;
    body.appendChild(nvEl('div', 'pg-note weak-kind', tx('weak.untried.' + kind, { n: list.length })));
    grid(list.map(r => nvCard(r.name || r.label, r.sub || '', null, r.open)));
  });
}
