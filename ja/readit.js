// READ IT (1 Dec 2026, Andrew after Lesson 4: "very slow and very rough in
// my reading" - も / ま in hiragana, テ / チ in katakana). A sentence from the
// daily generator (only taught words, spaces kept), typed in romaji against
// the clock:
//   Read   - the kana on screen; the clock runs from when it appears.
//   Vertical - the same, set as Japanese often is: top to bottom, the columns
//            from right to left (1 Jan 2027, Andrew). Its own record, so the two
//            ways of reading can be compared and neither spoils the other's.
//   Listen - spoken, hidden until checked (dictation); the clock runs from
//            when it's first spoken.
// Marked per exercise (time, accuracy, kana a minute - kept on this device,
// in the backup) AND per kana: every kana is lined up with what was typed,
// and a kana read wrong costs it a little in the kana drills (a typed miss,
// 0.25), so the ones you slip on come up there more. No credit the other way
// - the kana drills are where they're won back. Slips on particles (は = wa),
// long vowels and small っ are shown but not sent: they aren't a character
// being misread.
// Romaji is matched kana by kana, so si / shi, tu / tsu, hu / fu, zi / ji,
// sya / sha, を o / wo, ou / oo and ā / ō all count.

const READIT_KEY = APP.storagePrefix + 'ReadIt';
const READIT_MAX_UNITS = 45;
const READIT_MODES = ['read', 'vert', 'listen'];
let readIt = { mode: 'read', lines: null, units: null, start: 0, done: false, spoken: false };
try { const s = JSON.parse(localStorage.getItem(READIT_KEY + 'Mode') || 'null'); if (READIT_MODES.includes(s)) readIt.mode = s; } catch (e) { /* default */ }

// ---- kana -> romaji, kana by kana ------------------------------------------
let RI_KANA = null; // char(s) -> { ro, item }
const RI_EXTRA = { ファ: 'fa', フィ: 'fi', フェ: 'fe', フォ: 'fo', ティ: 'ti', ディ: 'di', チェ: 'che', シェ: 'she', ジェ: 'je',
  ウィ: 'wi', ウェ: 'we', ウォ: 'wo', デュ: 'dyu', トゥ: 'tu', ヴァ: 'va', ヴィ: 'vi', ヴェ: 've', ヴォ: 'vo',
  ァ: 'a', ィ: 'i', ゥ: 'u', ェ: 'e', ォ: 'o', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' };
const RI_ALTS = { shi: ['si'], chi: ['ti'], tsu: ['tu'], fu: ['hu'], ji: ['zi'], di: ['ji', 'zi'], du: ['zu', 'du'], zu: ['du'],
  sha: ['sya'], shu: ['syu'], sho: ['syo'], cha: ['tya', 'cya'], chu: ['tyu', 'cyu'], cho: ['tyo', 'cyo'],
  ja: ['zya', 'jya'], ju: ['zyu', 'jyu'], jo: ['zyo', 'jyo'], wo: ['o'], n: ["n'"] };
// Particles standing on their own (the app writes them after a space).
const RI_PARTICLES = { は: ['wa'], へ: ['e'], を: ['o', 'wo'] };
// Greetings that end in the particle は, written as one word.
const RI_WA_ENDINGS = ['こんにちは', 'こんばんは'];

function riKanaTable() {
  if (RI_KANA) return RI_KANA;
  RI_KANA = {};
  Object.keys(DATA).filter(k => /^(hiragana|katakana)-/.test(k)).forEach(k => DATA[k].forEach(item => {
    // groupKey: what the kana drills score by (ja/questions.js tracked).
    if (!RI_KANA[item.char]) RI_KANA[item.char] = { ro: item.answer, item: Object.assign({}, item, { groupKey: k }) };
  }));
  Object.keys(RI_EXTRA).forEach(c => { if (!RI_KANA[c]) RI_KANA[c] = { ro: RI_EXTRA[c], item: null }; });
  RI_KANA['ん'] = RI_KANA['ん'] || { ro: 'n', item: null };
  RI_KANA['ン'] = RI_KANA['ン'] || { ro: 'n', item: null };
  return RI_KANA;
}
const riForms = ro => [ro].concat(RI_ALTS[ro] || []);
const riVowel = ro => (ro.match(/[aeiou]$/) || [''])[0];

// The sentence as units - one per kana (or kana pair: きゃ, ティ), small っ,
// ー and particles - each with the romaji it may be typed as. null if a
// character can't be read this way (kanji, letters).
function riUnits(lines) {
  const T = riKanaTable(), units = [];
  let word = -1; // each unit's word (w), so a slip can be shown in the word it was typed in
  for (let li = 0; li < lines.length; li++) {
    for (let tok of lines[li].jp.split(/\s+/)) {
      tok = tok.replace(/[。、…！？!?「」『』・〜]/g, '');
      if (!tok) continue;
      word++;
      if (RI_PARTICLES[tok]) { units.push({ k: tok, kind: 'particle', forms: RI_PARTICLES[tok], line: li, w: word }); continue; }
      const waEnd = RI_WA_ENDINGS.some(w => tok.endsWith(w));
      const cs = [...tok], start = units.length;
      for (let i = 0; i < cs.length;) {
        if (waEnd && i === cs.length - 1) { units.push({ k: cs[i], kind: 'particle', forms: ['wa', 'ha'], line: li, w: word }); i++; continue; }
        const two = cs[i] + (cs[i + 1] || '');
        const len = cs[i + 1] && T[two] ? 2 : 1, ch = len === 2 ? two : cs[i];
        i += len;
        if (ch === 'っ' || ch === 'ッ') { units.push({ k: ch, kind: 'sokuon', forms: [], line: li, w: word }); continue; }
        if (ch === 'ー') { units.push({ k: ch, kind: 'long', forms: [], line: li, w: word }); continue; }
        const e = T[ch];
        if (!e) return null;
        const prev = units.length > start ? units[units.length - 1] : null;
        const v = prev && prev.ro ? riVowel(prev.ro) : '';
        const long = v && ((e.ro === 'u' && (v === 'o' || v === 'u')) || (e.ro === 'i' && (v === 'e' || v === 'i')) || (e.ro === v && e.ro.length === 1));
        const forms = riForms(e.ro);
        if (long && e.ro === 'u' && v === 'o') forms.push('o');
        units.push({ k: ch, kind: long ? 'long' : 'kana', ro: e.ro, forms, item: e.item, line: li, w: word });
      }
    }
  }
  // ー repeats the vowel before it; っ doubles the sound after it.
  units.forEach((u, i) => {
    if (u.k === 'ー') {
      const p = units[i - 1], v = p && p.ro ? riVowel(p.ro) : '';
      u.ro = v || '-'; u.forms = v === 'o' ? ['o', 'u'] : [v || '-'];
    } else if (u.kind === 'sokuon') {
      const nx = units[i + 1];
      const firsts = new Set();
      (nx ? nx.forms : ['t']).forEach(f => { if (/^ch/.test(f)) { firsts.add('c'); firsts.add('t'); } else if (f) firsts.add(f[0]); });
      u.forms = [...firsts]; u.ro = u.forms[0] || 't';
    } else if (!u.ro) u.ro = u.forms[0];
  });
  return units;
}

// What was typed, made comparable: lower case, letters only (spaces and
// punctuation don't count), macrons spelt out.
function riCleanTyped(s) {
  return String(s || '').toLowerCase()
    .replace(/ā/g, 'aa').replace(/ī/g, 'ii').replace(/ū/g, 'uu').replace(/ē/g, 'ee').replace(/ō/g, 'ou').replace(/ô/g, 'ou')
    .replace(/[^a-z']/g, '');
}

// Lines the units up with the typing (fewest slips wins; costs in tenths so
// ties are settled the likelier way): each unit is read
// right (typed as one of its forms), read as something else (1-3 letters),
// or missed; letters left over are extra.
function riAlign(units, typed) {
  const n = units.length, m = typed.length, INF = 1e9;
  const cost = [], back = [];
  for (let i = 0; i <= n; i++) { cost.push(new Array(m + 1).fill(INF)); back.push(new Array(m + 1).fill(null)); }
  cost[0][0] = 0;
  const set = (i, j, c, b) => {
    const o = cost[i][j], ob = back[i][j];
    if (c < o || (c === o && ob && b.p < ob.p)) { cost[i][j] = c; back[i][j] = b; }
  };
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      const c = cost[i][j];
      if (c >= INF) continue;
      if (i < n) {
        const u = units[i];
        u.forms.forEach(f => { if (f && typed.startsWith(f, j)) set(i + 1, j + f.length, c, { t: 'ok', i, j, p: 0 }); });
        for (let L = 1; L <= 3 && j + L <= m; L++) set(i + 1, j + L, c + 10, { t: 'sub', i, j, p: 1, got: typed.slice(j, j + L) });
        // A missed long vowel or small っ is the likelier story than a misread
        // kana beside it (koohii typed kouhi: the ー is what's missing).
        set(i + 1, j, c + (u.kind === 'long' || u.kind === 'sokuon' ? 8 : 10), { t: 'del', i, j, p: 2 });
        // Two kana typed the wrong way round (22 Dec 2026): one slip, cheaper
        // than two misreads, and named as a swap. Either the whole kana
        // (sushi typed shisu) or just their consonants (resutoran typed
        // resurotan - to-ra came out ro-ta).
        const v = units[i + 1];
        if (v && u.kind === 'kana' && v.kind === 'kana' && u.k !== v.k) {
          v.forms.forEach(fv => u.forms.forEach(fu => {
            if (!fu || !fv || fu === fv) return;
            const cu = fu.match(/^[^aeiou]*/)[0], cv = fv.match(/^[^aeiou]*/)[0];
            const tries = [fv + fu];
            if (cu && cv && cu !== cv) tries.push(cv + fu.slice(cu.length) + cu + fv.slice(cv.length));
            tries.forEach(tw => { if (typed.startsWith(tw, j)) set(i + 2, j + tw.length, c + 12, { t: 'swap', i, j, p: 1, got: tw }); });
          }));
        }
      }
      // A letter too many (desuu) is cheaper than calling the kana beside it misread.
      if (j < m) set(i, j + 1, c + 9, { t: 'ins', i, j, p: 3 });
    }
  }
  const res = units.map(() => ({ ok: false, got: '' }));
  const extras = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    const b = back[i][j];
    if (!b) break;
    if (b.t === 'ok') res[b.i] = { ok: true, got: '', at: [b.j, j] };
    else if (b.t === 'sub') res[b.i] = { ok: false, got: b.got, at: [b.j, j] };
    else if (b.t === 'swap') { res[b.i] = { ok: false, got: b.got, swap: 'first', at: [b.j, j] }; res[b.i + 1] = { ok: false, got: '', swap: 'second', at: [j, j] }; }
    else if (b.t === 'del') res[b.i] = { ok: false, got: '', at: [b.j, j] };
    else extras.unshift({ i: b.i, at: [b.j, j] }); // a letter too many, typed before unit i
    i = b.i; j = b.j;
  }
  return { res, extra: extras.length, extras };
}

// The word a slip was typed in, with the slip picked out (31 Dec 2026, Andrew:
// "you typed m" for shimshita, with a right shimashita further along the line).
// A gap shows where letters are missing: shi[m_]shita, ko[_]hii.
//   i: the unit whose word it is; at: the slip's place in the typing;
//   form: what it should have been ('' = nothing missing, just mark it).
// '' when the word is that one kana, so there is nothing more to show.
function riTypedWord(units, res, typed, i, at, form) {
  const inWord = units.map((u, k) => k).filter(k => units[k].w === units[i].w);
  if (inWord.length < 2) return '';
  const from = Math.min(at[0], res[inWord[0]].at[0]), to = Math.max(at[1], res[inWord[inWord.length - 1]].at[1]);
  if (from === to) return ''; // the whole word is missing
  const got = typed.slice(at[0], at[1]);
  const slip = !form ? got : !got ? '_' : form.length > got.length && form.startsWith(got) ? got + '_' : form.length > got.length && form.endsWith(got) ? '_' + got : got;
  return typed.slice(from, at[0]) + `<span class="ri-slip">${slip}</span>` + typed.slice(at[1], to);
}

// ---- the record (this device, in the backup) --------------------------------
// { read: { log: [...] }, vert: { log: [...] }, listen: { log: [...] },
// slips: { log: [...] } } - each a log, so a merge keeps the side with the later entry (APP.backupExtra).
function riLoad() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(READIT_KEY)); } catch (e) { d = null; }
  d = d && typeof d === 'object' ? d : {};
  [...READIT_MODES, 'slips'].forEach(k => { if (!d[k] || !Array.isArray(d[k].log)) d[k] = { log: [] }; });
  return d;
}
function riSave(d) {
  READIT_MODES.forEach(k => { d[k].log = d[k].log.slice(-500); });
  d.slips.log = d.slips.log.slice(-400);
  try { localStorage.setItem(READIT_KEY, JSON.stringify(d)); } catch (e) { /* this visit only */ }
}

// ---- the screen -------------------------------------------------------------
function showReadIt() {
  showScreen('read-it');
  window.scrollTo(0, 0);
  newReadIt();
}

function setReadItMode(mode) {
  if (mode === readIt.mode) return;
  readIt.mode = mode;
  try { localStorage.setItem(READIT_KEY + 'Mode', JSON.stringify(mode)); } catch (e) { /* fine */ }
  newReadIt();
}

function riPickSentence() {
  const last = readIt.lines && readIt.lines[0].jp;
  for (let k = 0; k < 40; k++) {
    const lines = sgGenerate();
    if (!lines || lines[0].jp === last) continue;
    // The sentence mix is heavy on question-and-answer pairs (~43%); typed
    // every time they feel repetitive, so keep under half of them (~25%).
    if (k < 30 && lines.some(l => /か[。？]?$/.test(l.jp.trim())) && Math.random() > 0.45) continue;
    const units = riUnits(lines);
    if (!units || !units.length || units.length > READIT_MAX_UNITS) continue;
    // A safety check: the kana read this way must spell the sentence's own
    // romaji - if not, a reading this page doesn't know (skip it).
    const mine = units.map(u => u.ro).join('').replace(/'/g, '');
    const theirs = lines.map(l => l.ro).join(' ').toLowerCase().replace(/[^a-z]/g, '');
    if (mine !== theirs) continue;
    return { lines, units };
  }
  return null;
}

function newReadIt() {
  const got = riPickSentence();
  readIt.lines = got && got.lines; readIt.units = got && got.units;
  readIt.done = false; readIt.spoken = false; readIt.start = 0;
  const input = document.getElementById('ri-input');
  if (input) { input.value = ''; input.disabled = !got; }
  renderReadIt();
  if (!got) return;
  if (readIt.mode === 'listen') riSpeak();
  else readIt.start = Date.now();
  if (input) setTimeout(() => input.focus(), 50);
}

function riSpeak() {
  if (!readIt.lines) return;
  speakJapanese(readIt.lines.map(l => sayParticles(l.jp)).join('。'));
  if (!readIt.spoken) { readIt.spoken = true; readIt.start = Date.now(); }
}

// Vertical: only the kana run down the columns. The romaji and English shown
// after checking go underneath, the usual way round.
function riLinesHtml(marks) {
  const lines = readIt.lines, vert = readIt.mode === 'vert';
  const html = lines.map((l, li) => {
    let jp;
    if (marks) {
      // The sentence again, slips marked: walk the line's characters beside the units.
      const us = readIt.units.map((u, i) => ({ u, r: marks[i] })).filter(x => x.u.line === li);
      let k = 0;
      jp = l.jp.split(/(\s+)/).map(tok => {
        if (/^\s+$/.test(tok)) return tok;
        let out = '', rest = tok;
        while (rest.length) {
          const x = us[k];
          if (x && rest.startsWith(x.u.k)) {
            out += x.r.ok ? markSmallKana(x.u.k) : `<span class="ri-slip">${markSmallKana(x.u.k)}</span>`;
            rest = rest.slice(x.u.k.length); k++;
          } else { out += markSmallKana(rest[0]); rest = rest.slice(1); }
        }
        return out;
      }).join('');
    } else jp = markSmallKana(l.jp);
    const ro = marks ? `<div class="sg-ro">${l.ro}</div><div class="sg-en">${l.en}</div>` : '';
    return `<div class="sg-line" data-say="${sayParticles(l.jp)}"><div class="sg-jp">${jp}</div>${vert ? '' : ro}</div>`;
  }).join('');
  if (!vert) return html;
  return `<div class="ri-vert" lang="ja">${html}</div>`
    + (marks ? `<div class="ri-under">${lines.map(l => `<div class="sg-ro">${l.ro}</div><div class="sg-en">${l.en}</div>`).join('')}</div>` : '');
}

function renderReadIt() {
  const modes = document.getElementById('ri-modes'), card = document.getElementById('ri-sentence'),
    bt = document.getElementById('ri-buttons'), out = document.getElementById('ri-result'), stats = document.getElementById('ri-stats');
  if (!card) return;
  if (modes) modes.querySelectorAll('.level-pill').forEach(b => b.classList.toggle('active', b.dataset.mode === readIt.mode));
  const sub = document.getElementById('ri-sub');
  if (sub) sub.textContent = readIt.mode === 'vert' ? tx('ri.subVertical') : tx('ri.sub');
  const btn = (text, fn, main) => `<button type="button" class="ds-btn${main ? ' ds-btn-main' : ''}" onclick="${fn}">${text}</button>`;
  if (!readIt.lines) {
    card.innerHTML = '<div class="sg-en">' + tx('daily.noSentence') + '</div>';
    bt.innerHTML = ''; out.innerHTML = ''; renderReadItStats(); return;
  }
  const listen = readIt.mode === 'listen';
  if (readIt.done) {
    card.innerHTML = riLinesHtml(readIt.result.res);
  } else if (listen) {
    card.innerHTML = `<div class="ri-listen">${tx('ri.listenPrompt')}</div>`;
  } else {
    card.innerHTML = riLinesHtml(null);
  }
  card.querySelectorAll('.sg-line').forEach(l => { l.onclick = () => { if (readIt.done) speakJapanese(l.dataset.say); }; });
  bt.innerHTML = (readIt.done ? btn(tx('daily.another'), 'newReadIt()', true) : btn(tx('ri.check'), 'checkReadIt()', true))
    + (listen ? btn(tx('ri.hear'), 'riSpeak()') : '')
    + (!readIt.done ? btn(tx('ri.skip'), 'newReadIt()') : '');
  if (!readIt.done) out.innerHTML = '';
  if (stats) renderReadItStats();
}

function checkReadIt() {
  if (!readIt.lines || readIt.done) return;
  const input = document.getElementById('ri-input');
  const typed = riCleanTyped(input ? input.value : '');
  if (!typed) { if (input) input.focus(); return; }
  const ms = Math.max(500, Date.now() - (readIt.start || Date.now()));
  const units = readIt.units;
  const { res, extra, extras } = riAlign(units, typed);
  const ok = res.filter(r => r.ok).length;
  readIt.done = true; readIt.result = { res, extra, ms, ok };
  // The record, and the kana slipped on back to the kana drills.
  const d = riLoad(), t = Date.now();
  d[readIt.mode].log.push({ t, ms, n: units.length, ok, x: extra });
  const slips = [];
  units.forEach((u, i) => {
    if (res[i].ok) return;
    // A swap is one slip shown once, and it's the typing order that went
    // wrong, not the reading - so it isn't sent to the kana drills.
    if (res[i].swap === 'second') return;
    if (res[i].swap) { slips.push({ u, swapWith: units[i + 1], got: riTypedWord(units, res, typed, i, res[i].at, '') || res[i].got }); return; }
    slips.push({ u, got: riTypedWord(units, res, typed, i, res[i].at, u.forms[0] || '') || res[i].got });
    if (u.kind === 'kana') {
      d.slips.log.push({ t, c: u.k, as: res[i].got, m: readIt.mode });
      if (u.item && typeof recordKanaResult === 'function') recordKanaResult(u.item, false, false, true);
    }
  });
  riSave(d);
  renderReadIt();
  const out = document.getElementById('ri-result');
  const secs = (ms / 1000).toFixed(1), pct = Math.round(100 * ok / units.length), rate = Math.round(units.length * 60000 / ms);
  let html = `<div class="ri-score">${tx('ri.result', { s: secs, n: units.length, pct, rate })}</div>`;
  if (!slips.length && !extra) html += `<div class="ri-allright">${tx('ri.allRight')}</div>`;
  if (slips.length) {
    const note = u => u.kind === 'particle' ? ' ' + tx('ri.noteParticle') : u.kind === 'long' ? ' ' + tx('ri.noteLong') : u.kind === 'sokuon' ? ' ' + tx('ri.noteSmallTsu') : '';
    html += '<div class="ri-slips">' + slips.map(s => s.swapWith
      ? `<div class="ri-slip-row"><span class="ri-slip-k">${markSmallKana(s.u.k + s.swapWith.k)}</span> ${(s.u.forms[0] || '') + (s.swapWith.forms[0] || '')} · `
        + tx('ri.slipSwap', { got: s.got }) + '</div>'
      : `<div class="ri-slip-row"><span class="ri-slip-k">${markSmallKana(s.u.k)}</span> ${s.u.forms[0] || ''} · `
      + (s.got ? tx('ri.slipAs', { got: s.got }) : tx('ri.slipMissed')) + note(s.u) + '</div>').join('') + '</div>';
    if (slips.some(s => s.u.kind === 'kana' && !s.swapWith)) html += `<div class="ri-note">${tx('ri.toDrills')}</div>`;
  }
  // Letters too many, each shown in its word (the one just typed).
  if (extra) html += `<div class="ri-note">${tx('ri.extra', { n: extra })}: ${extras.map(x => riTypedWord(units, res, typed, Math.max(0, x.i - 1), x.at, '') || typed.slice(x.at[0], x.at[1])).join(', ')}</div>`;
  out.innerHTML = html;
  if (input) input.focus(); // Enter again: another one
}

function renderReadItStats() {
  const el = document.getElementById('ri-stats');
  if (!el) return;
  const d = riLoad(), now = Date.now(), DAY = 86400000;
  const sum = (log, from, to) => {
    const xs = log.filter(e => e.t >= from && e.t < to);
    const n = xs.reduce((a, e) => a + e.n, 0), ms = xs.reduce((a, e) => a + e.ms, 0), ok = xs.reduce((a, e) => a + e.ok, 0);
    return { count: xs.length, rate: ms ? Math.round(n * 60000 / ms) : 0, pct: n ? Math.round(100 * ok / n) : 0 };
  };
  const log = d[readIt.mode].log;
  const wk = sum(log, now - 7 * DAY, now + 1), before = sum(log, now - 14 * DAY, now - 7 * DAY);
  let html = '';
  if (wk.count) html += `<div>${tx('ri.week', { n: wk.count, rate: wk.rate, pct: wk.pct })}${before.count ? tx('ri.weekBefore', { rate: before.rate }) : ''}</div>`;
  // Vertical beside the usual way, over the same week.
  const other = { vert: 'read', read: 'vert' }[readIt.mode];
  if (other && wk.count) {
    const o = sum(d[other].log, now - 7 * DAY, now + 1);
    if (o.count) html += `<div>${tx(other === 'read' ? 'ri.acrossWeek' : 'ri.verticalWeek', { rate: o.rate, pct: o.pct })}</div>`;
  }
  const recent = d.slips.log.filter(e => e.t >= now - 14 * DAY);
  if (recent.length) {
    const by = {};
    recent.forEach(e => { const k = e.c; by[k] = by[k] || { n: 0, as: {} }; by[k].n++; if (e.as) by[k].as[e.as] = (by[k].as[e.as] || 0) + 1; });
    const top = Object.keys(by).sort((a, b) => by[b].n - by[a].n).slice(0, 8).map(k => {
      const as = Object.keys(by[k].as).sort((a, b) => by[k].as[b] - by[k].as[a])[0];
      return `<span class="ri-often">${markSmallKana(k)}${as ? ' → ' + as : ''} ×${by[k].n}</span>`;
    });
    html += `<div class="ri-often-head">${tx('ri.oftenSlip')}</div><div class="ri-often-row">${top.join('')}</div>`;
  }
  el.innerHTML = html;
}

// Vertical is tall, and a phone's keyboard opening scrolls the page to the
// box, which can push the top of the columns - where you start - off the
// screen. So when it opens, the sentence goes to the top, with the box under it.
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => {
  const card = document.getElementById('ri-sentence'), screen = document.getElementById('screen-read-it');
  if (!card || readIt.mode !== 'vert' || readIt.done || !screen.classList.contains('visible')) return;
  if (window.innerHeight - window.visualViewport.height < 120 && window.visualViewport.height > 600) return;   // no keyboard
  if (document.activeElement === document.getElementById('ri-input')) card.scrollIntoView({ block: 'start' });
});

function readItKey(e) {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  if (readIt.done) newReadIt(); else checkReadIt();
}
