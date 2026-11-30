(() => {
'use strict';
const app = document.getElementById('app');
const KEY = 'codegames.v1';
const $ = (sel, root = app) => root.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (a, b) => a + Math.random() * (b - a);
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const day = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); };

/* ---------- state ---------- */
let S = load();
function blank() { return { track: null, name: 'Riya', xp: 0, rating: 1240, days: [], done: {}, history: [], tab: 'home' }; }
function load() { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return blank(); } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function seedDemo() {
  // Demo profile so the app opens mid-use: an 11-day streak before today and some XP.
  S.days = Array.from({ length: 11 }, (_, i) => day(-(i + 1)));
  S.xp = 860;
  S.history = [
    { opp: 'Medium bot', bot: true, me: 2, them: 1, when: day(-1) },
    { opp: 'Easy bot', bot: true, me: 3, them: 0, when: day(-2) },
  ];
}
function streak() {
  const set = new Set(S.days); let n = 0;
  let i = set.has(day()) ? 0 : -1;
  while (set.has(day(i))) { n++; i--; }
  return n;
}
function markToday() { if (!S.days.includes(day())) S.days.push(day()); }
const units = () => UNITS[S.track];
const allLevels = () => units().flatMap(u => u.levels);
const nextIn = u => u.levels.find(l => !S.done[l.id]) || u.levels[0];
const unitDone = u => u.levels.filter(l => S.done[l.id]).length;

/* ---------- icons ---------- */
const ICON = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  learn: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  battle: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  ranks: '<path d="M6 20V11M12 20V5M18 20v-6"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
};
const icon = n => `<svg class="ico" viewBox="0 0 24 24">${ICON[n]}</svg>`;

/* ---------- toast ---------- */
let toastT;
function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; app.appendChild(t); }
  t.textContent = msg; requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1600);
}

/* ---------- routing ---------- */
let cleanup = null;
function go(fn, ...args) {
  if (cleanup) { cleanup(); cleanup = null; }
  app.classList.toggle('dark', !!(S.track && TRACKS[S.track].dark));
  document.querySelector('meta[name=theme-color]').content = app.classList.contains('dark') ? '#0e0e11' : '#ffffff';
  fn(...args);
}
function tabs(active) {
  const t = [['home', 'Home'], ['learn', 'Learn'], ['battle', 'Battle'], ['ranks', 'Ranks'], ['me', 'Me']];
  return `<nav class="nav">${t.map(([k, l]) => `<button data-tab="${k}" class="${k === active ? 'on' : ''}">${icon(k)}${l}</button>`).join('')}</nav>`;
}
function bindTabs() {
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; save(); go(TAB[S.tab]); });
}

/* ---------- onboarding ---------- */
function onboard(step = 0, pick = 'builder') {
  if (step === 0) {
    app.innerHTML = `<div class="view">
      <div class="spacer"></div>
      <div class="ed" style="font-size:15px"><div class="ln"><span class="kw">while</span> learning:</div><div class="ln">    <span class="fn">play</span>()</div></div>
      <h1 class="t1" style="font-size:34px">Learn to code by playing.</h1>
      <p class="m" style="margin:0;font-size:15px">Short puzzles, daily challenges and 1v1 battles. Built for your phone.</p>
      <div class="spacer"></div>
      <button class="btn" id="go">Get started</button>
      <p class="m s" style="text-align:center;margin:0">Prototype · sample content</p>
    </div>`;
    $('#go').onclick = () => onboard(1, pick);
    return;
  }
  app.innerHTML = `<div class="view">
    <div class="top"><button class="x" id="back">‹</button><div class="prog" style="flex:1"><i style="width:60%"></i></div></div>
    <h1 class="t1">What's your goal?</h1>
    <p class="m" style="margin:0">We'll pick the right track. You can switch at any time.</p>
    <div class="pick">${Object.entries(TRACKS).map(([k, t]) => `
      <button class="opt ${k === pick ? 'on' : ''}" data-k="${k}"><span class="ic">${esc(UNITS[k][0].icon)}</span><span><b>${t.name}</b><span class="m s">${t.who} · ${esc(t.sub)}</span></span></button>`).join('')}
    </div>
    <div class="spacer"></div>
    <button class="btn" id="go">Continue</button>
  </div>`;
  app.querySelectorAll('.opt').forEach(b => b.onclick = () => onboard(1, b.dataset.k));
  $('#back').onclick = () => onboard(0, pick);
  $('#go').onclick = () => {
    const first = !S.track;
    S.track = pick; S.tab = 'home';
    if (first && !S.days.length) seedDemo();
    save(); go(home);
  };
}

/* ---------- home ---------- */
function home() {
  const t = TRACKS[S.track];
  const today = new Date().getDay(); // 0 Sun
  const monIdx = (today + 6) % 7;
  const set = new Set(S.days);
  const week = 'MTWTFSS'.split('').map((l, i) => {
    const off = i - monIdx; const d = day(off);
    const cls = off === 0 ? (set.has(d) ? 'd' : 'n') : (off < 0 && set.has(d) ? 'd' : '');
    return `<i class="${cls}">${l}</i>`;
  }).join('');
  const lv = allLevels();
  const daily = lv[new Date().getDate() % lv.length];
  const u = units().find(u => unitDone(u) < u.levels.length) || units()[0];
  const doneToday = set.has(day());
  app.innerHTML = `<div class="view">
    <div><div class="m s">${t.name} · ${t.lang}</div><h1 class="t1">Today</h1></div>
    <div>
      <div class="row" style="margin-bottom:8px"><b>${streak()}-day streak</b><span class="m s">${doneToday ? 'Done for today' : 'Play once to keep it'}</span></div>
      <div class="week">${week}</div>
    </div>
    <div class="box">
      <div class="m s">Daily challenge · +50 XP</div>
      <div class="t2" style="margin:4px 0 12px">${esc(daily.title)}</div>
      <button class="btn" id="daily">${S.done['daily-' + day()] ? 'Play again' : 'Start'}</button>
    </div>
    <div>
      <div class="m s" style="margin-bottom:2px">Continue</div>
      <button class="li" id="cont"><span class="ic">${esc(u.icon)}</span><span style="flex:1"><b>${esc(u.title)}</b><div class="prog" style="margin-top:7px"><i style="width:${unitDone(u) / u.levels.length * 100}%"></i></div></span><span class="m s">${unitDone(u)}/${u.levels.length}</span></button>
      <button class="li" id="qb"><span class="ic">1v1</span><span style="flex:1"><b>${S.track === 'explorer' ? 'Play a bot' : 'Quick battle'}</b><div class="m s">3 rounds · ${S.track === 'explorer' ? 'practice' : 'ranked · ' + S.rating.toLocaleString('en-IN')}</div></span><span class="chev">›</span></button>
    </div>
    <div class="row m s" style="margin-top:auto"><span>${S.xp.toLocaleString('en-IN')} XP</span><span>Prototype · sample content</span></div>
  </div>${tabs('home')}`;
  bindTabs();
  $('#daily').onclick = () => go(level, daily, { daily: true });
  $('#cont').onclick = () => go(level, nextIn(u));
  $('#qb').onclick = () => S.track === 'explorer' ? go(duel, 'easy') : go(matchmaking);
}

/* ---------- learn ---------- */
function learn() {
  app.innerHTML = `<div class="view">
    <div><div class="m s">${TRACKS[S.track].name} · ${TRACKS[S.track].lang}</div><h1 class="t1">Learn</h1></div>
    ${units().map((u, ui) => `
      <div>
        <div class="row" style="margin-bottom:4px"><b style="font-size:16px">${ui + 1}. ${esc(u.title)}</b><span class="m s">${unitDone(u)}/${u.levels.length}</span></div>
        ${u.levels.map((l, i) => `<button class="li" data-l="${l.id}"><span class="ic ${S.done[l.id] ? 'done' : ''}">${S.done[l.id] ? '✓' : i + 1}</span><span style="flex:1"><b>${esc(l.title)}</b><div class="m s">${{ grid: 'Blocks', slot: 'Fill the code', choice: 'Pick the answer' }[l.type]}</div></span><span class="chev">›</span></button>`).join('')}
      </div>`).join('<div class="hr"></div>')}
  </div>${tabs('learn')}`;
  bindTabs();
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => go(level, allLevels().find(l => l.id === b.dataset.l)));
}

/* ---------- code highlighting ---------- */
const TOK = /("[^"]*"|'[^']*')|(\b\d+\b)|(\b(?:for|in|if|else|elif|def|return|while|not|and|or|is|True|False|None)\b)|(\b[A-Za-z_]\w*(?=\())/g;
function hl(src) {
  let out = '', last = 0;
  src.replace(TOK, (m, str, num, kw, fn, idx) => {
    out += esc(src.slice(last, idx));
    const c = str || num ? 'nu' : kw ? 'kw' : 'fn';
    out += `<span class="${c}">${esc(m)}</span>`;
    last = idx + m.length; return m;
  });
  return out + esc(src.slice(last));
}
function codeHTML(lines, slots) {
  return `<div class="ed">${lines.map(line => `<div class="ln">${line.split(/(\{\d\})/).map(part => {
    const m = part.match(/^\{(\d)\}$/);
    return m && slots ? slots(+m[1]) : hl(part);
  }).join('')}</div>`).join('')}</div>`;
}

/* ---------- puzzle renderers ----------
   render(el, puzzle, { onSolve, onMiss, mode }) builds the puzzle body + dock inside el.
   Returns a cleanup function. */
function renderPuzzle(el, p, h) { return ({ slot: renderSlot, choice: renderChoice, grid: renderGrid })[p.type](el, p, h); }

function renderSlot(el, p, h) {
  const vals = p.answers.map(() => null); let sel = 0; let marks = null;
  const draw = () => {
    el.querySelector('.pz').innerHTML = `
      <div><div class="m s">${esc(p.title)}</div><div class="t2">${esc(p.prompt)}</div></div>
      ${codeHTML(p.code, i => `<button class="slot ${vals[i] ? 'full' : ''} ${i === sel ? 'sel' : ''} ${marks ? (marks[i] ? 'right' : 'wrong') : ''}" data-s="${i}">${vals[i] ? esc(vals[i]) : ''}</button>`)}
      <div class="out"><div class="m s">Expected output</div><pre>${esc(p.output)}</pre></div>`;
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sel = +b.dataset.s; marks = null; draw(); });
    el.querySelector('#check').disabled = vals.some(v => !v);
  };
  el.innerHTML = `<div class="view pz"></div><div class="dock"><button class="btn a" id="check">Check</button>
    <div class="keys">${p.keys.map(k => `<button data-k="${esc(k)}">${esc(k)}</button>`).join('')}<button data-k="⌫">⌫</button></div></div>`;
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    marks = null;
    if (b.dataset.k === '⌫') { vals[sel] = null; }
    else { vals[sel] = b.dataset.k; const nx = vals.findIndex(v => !v); if (nx >= 0) sel = nx; }
    buzz(8); draw();
  });
  el.querySelector('#check').onclick = () => {
    marks = vals.map((v, i) => v === p.answers[i]);
    draw();
    if (marks.every(Boolean)) h.onSolve(); else { el.querySelector('.ed').classList.add('shake'); h.onMiss('Check the highlighted gaps.'); }
  };
  draw();
  return () => {};
}

function renderChoice(el, p, h) {
  let pick = null, mark = false;
  el.innerHTML = `<div class="view pz"></div><div class="dock"><button class="btn a" id="check" disabled>Check</button></div>`;
  const draw = () => {
    el.querySelector('.pz').innerHTML = `
      <div><div class="m s">${esc(p.title)}</div><div class="t2">${esc(p.prompt)}</div></div>
      ${codeHTML(p.code)}
      <div class="opts">${p.options.map(o => `<button data-o="${esc(o)}" class="${o === pick ? (mark ? (o === p.answer ? 'right' : 'wrong') : 'on') : ''}">${esc(o)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { pick = b.dataset.o; mark = false; buzz(8); draw(); });
    el.querySelector('#check').disabled = !pick;
  };
  el.querySelector('#check').onclick = () => {
    mark = true; draw();
    if (pick === p.answer) h.onSolve(); else { el.querySelector('.opts').classList.add('shake'); h.onMiss('Trace it line by line.'); }
  };
  draw();
  return () => {};
}

const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const ROBOT = '<svg viewBox="0 0 24 24"><path d="M12 3 20 20 12 16 4 20z" fill="currentColor"/></svg>';
function renderGrid(el, p, h) {
  let prog = [], running = false, timer = null;
  const wall = (x, y) => p.walls.some(w => w[0] === x && w[1] === y);
  el.innerHTML = `<div class="view pz">
      <div><div class="m s">${esc(p.title)}</div><div class="t2">${esc(p.prompt)}</div></div>
      <div class="board">${Array.from({ length: 25 }, (_, i) => { const x = i % 5, y = (i / 5) | 0; return `<div class="cell ${wall(x, y) ? 'wall' : ''} ${p.goal[0] === x && p.goal[1] === y ? 'goal' : ''}"></div>`; }).join('')}<div class="bot">${ROBOT}</div></div>
      <div><div class="row m s" style="margin-bottom:6px"><span>Your program</span><span id="cnt"></span></div><div class="prgm"></div></div>
    </div>
    <div class="dock"><button class="btn a" id="check">Run</button>
      <div class="keys"><button data-k="F">Forward</button><button data-k="L">Turn left</button><button data-k="R">Turn right</button><button data-k="C" style="grid-column:span 2">Clear</button><button data-k="⌫">⌫</button></div></div>`;
  const bot = el.querySelector('.bot');
  const place = (x, y, d) => {
    bot.style.left = `calc(6px + ${x} * (100% - 12px + 4px) / 5)`;
    bot.style.top = `calc(6px + ${y} * (100% - 12px + 4px) / 5)`;
    bot.style.transform = `rotate(${d * 90}deg)`;
  };
  const NAMES = { F: 'Forward', L: 'Left', R: 'Right' };
  const drawProg = (active = -1) => {
    el.querySelector('.prgm').innerHTML = prog.length ? prog.map((b, i) => `<span class="blk ${i === active ? 'run' : ''}">${NAMES[b]}</span>`).join('') : '<span class="empty">Tap blocks below to build a program</span>';
    el.querySelector('#cnt').textContent = `${prog.length}/${p.max} blocks`;
    el.querySelector('#check').disabled = !prog.length || running;
  };
  place(p.start[0], p.start[1], p.start[2]); drawProg();
  el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    if (running) return;
    const k = b.dataset.k;
    if (k === '⌫') prog.pop(); else if (k === 'C') prog = []; else if (prog.length < p.max) prog.push(k); else toast(`Max ${p.max} blocks`);
    place(p.start[0], p.start[1], p.start[2]); buzz(8); drawProg();
  });
  el.querySelector('#check').onclick = () => {
    running = true; let [x, y, d] = p.start; let rot = d; let i = 0; drawProg();
    const fail = msg => { running = false; bot.classList.add('shake'); setTimeout(() => { bot.classList.remove('shake'); place(p.start[0], p.start[1], p.start[2]); drawProg(); }, 450); h.onMiss(msg); };
    const step = () => {
      if (i >= prog.length) { running = false; drawProg(); return fail('The robot stopped before the flag.'); }
      const b = prog[i]; drawProg(i);
      if (b === 'L') { d = (d + 3) % 4; rot -= 1; }
      else if (b === 'R') { d = (d + 1) % 4; rot += 1; }
      else {
        const nx = x + DX[d], ny = y + DY[d];
        if (nx < 0 || ny < 0 || nx > 4 || ny > 4 || wall(nx, ny)) return fail('Bumped into a wall. Try another path.');
        x = nx; y = ny;
      }
      bot.style.left = `calc(6px + ${x} * (100% - 12px + 4px) / 5)`;
      bot.style.top = `calc(6px + ${y} * (100% - 12px + 4px) / 5)`;
      bot.style.transform = `rotate(${rot * 90}deg)`;
      i++;
      if (x === p.goal[0] && y === p.goal[1]) { timer = setTimeout(() => { running = false; h.onSolve(); }, 300); return; }
      timer = setTimeout(step, 360);
    };
    timer = setTimeout(step, 100);
  };
  return () => clearTimeout(timer);
}

/* ---------- level screen ---------- */
function level(p, opts = {}) {
  const lv = allLevels(); const idx = lv.indexOf(p);
  app.innerHTML = `<div class="top" style="padding:max(14px,env(safe-area-inset-top)) var(--gx) 0"><button class="x" id="close">✕</button><div class="prog" style="flex:1"><i style="width:${opts.daily ? 100 : (idx + 1) / lv.length * 100}%"></i></div><span class="m s">${opts.daily ? 'Daily' : `${idx + 1}/${lv.length}`}</span></div>
    <div id="pz" style="flex:1;display:flex;flex-direction:column;min-height:0"></div>
    <div class="fb" id="fb"></div>`;
  const fb = $('#fb');
  let tries = 0;
  const stop = renderPuzzle($('#pz'), p, {
    onSolve() {
      buzz([20, 40, 20]);
      const xp = opts.daily ? 50 : 20;
      const first = !S.done[p.id];
      S.done[p.id] = true; if (opts.daily) S.done['daily-' + day()] = true;
      S.xp += xp; markToday(); save();
      const nxt = lv[idx + 1];
      fb.className = 'fb good';
      fb.innerHTML = `<div class="h">✓ Correct</div><div class="m">+${xp} XP${first ? '' : ' · replayed'}${tries ? ` · solved in ${tries + 1} tries` : ' · first try'}</div>
        <button class="btn" id="nx">${opts.daily || !nxt ? 'Done' : 'Next level'}</button>`;
      requestAnimationFrame(() => fb.classList.add('show'));
      $('#nx').onclick = () => (opts.daily || !nxt) ? go(TAB[S.tab] || home) : go(level, nxt);
    },
    onMiss(msg) {
      tries++; buzz(60);
      fb.className = 'fb bad';
      fb.innerHTML = `<div class="h">Not quite</div><div class="m">${esc(msg)}</div><button class="btn o" id="tr">Try again</button>`;
      requestAnimationFrame(() => fb.classList.add('show'));
      $('#tr').onclick = () => { fb.classList.remove('show'); app.querySelectorAll('.shake').forEach(e => e.classList.remove('shake')); };
    },
  });
  $('#close').onclick = () => go(TAB[S.tab] || home);
  cleanup = stop;
}

/* ---------- battle tab ---------- */
let botPick = null;
function battle() {
  const list = TRACK_BOTS[S.track];
  if (!list.includes(botPick)) botPick = recommendBot();
  const kid = S.track === 'explorer';
  app.innerHTML = `<div class="view">
    <div><div class="m s">${TRACKS[S.track].name}</div><h1 class="t1">Battle</h1></div>
    ${kid ? `<div class="box"><b>Practice mode</b><div class="m s" style="margin-top:2px">Explorer players battle bots and friends only.</div></div>` : `
    <div class="box">
      <div class="row"><div><div class="m s">Your rating</div><div class="mono" style="font-size:26px;font-weight:600">${S.rating.toLocaleString('en-IN')}</div></div><span class="m s" style="text-align:right">3 rounds<br>90 s per round</span></div>
      <button class="btn a" id="qm" style="margin-top:12px">Quick match</button>
      <div class="m s" style="margin-top:8px;text-align:center">Ranked · we'll offer a bot if no one is found in 15 s</div>
    </div>`}
    <div>
      <div class="row" style="margin-bottom:8px"><b>Practice against a bot</b><span class="tag">UNRANKED</span></div>
      <div class="seg">${list.map(k => `<button data-b="${k}" class="${k === botPick ? 'on' : ''}">${BOTS[k].name.replace(' bot', '')}</button>`).join('')}</div>
      <div class="m s" style="margin:8px 0 10px">About ${(S.rating + BOTS[botPick].delta).toLocaleString('en-IN')} · solves in ~${BOTS[botPick].t[0]}–${BOTS[botPick].t[1]} s</div>
      <button class="btn" id="pb">Play ${BOTS[botPick].name.toLowerCase()}</button>
    </div>
    <button class="li" id="fr" style="opacity:.55"><span class="ic">@</span><span style="flex:1"><b>Challenge a friend</b><div class="m s">Send a puzzle, they try to beat your time</div></span><span class="tag">SOON</span></button>
    <div class="hr"></div>
    <div><div class="m s" style="margin-bottom:2px">Recent</div>
      ${S.history.length ? S.history.slice(-5).reverse().map(m => `<div class="li"><span class="ic">${m.me > m.them ? 'W' : m.me < m.them ? 'L' : 'D'}</span><span style="flex:1"><b>${esc(m.opp)}</b> ${m.bot ? '<span class="tag">BOT</span>' : ''}<div class="m s">${m.when === day() ? 'Today' : esc(m.when)}</div></span><span class="mono">${m.me}–${m.them}</span></div>`).join('') : '<p class="m">No matches yet.</p>'}
    </div>
  </div>${tabs('battle')}`;
  bindTabs();
  app.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { botPick = b.dataset.b; battle(); });
  $('#pb').onclick = () => go(duel, botPick);
  $('#fr').onclick = () => toast('Friend challenges are coming in v1');
  if (!kid) $('#qm').onclick = () => go(matchmaking);
}
function recommendBot() { const l = TRACK_BOTS[S.track]; return l[Math.min(1, l.length - 1)]; }

/* ---------- matchmaking ---------- */
function matchmaking() {
  const lo = S.rating - 100, hi = S.rating + 100;
  let sec = 0, offerAt = 15;
  const rec = recommendBot();
  app.innerHTML = `<div class="view" style="text-align:center">
      <div class="top"><button class="x" id="close">✕</button></div>
      <div class="spin"></div>
      <div class="t2">Finding an opponent</div>
      <div class="m">${TRACKS[S.track].name} · rating ${lo.toLocaleString('en-IN')} – ${hi.toLocaleString('en-IN')}</div>
      <div class="mono" id="sec" style="font-size:16px;font-weight:600">0:00</div>
      <div class="m s" id="hint">Searching players at your level…</div>
    </div>
    <div class="sheet" id="sheet">
      <div class="grab"></div>
      <div class="t2">No one's available right now</div>
      <div class="m">Practice against a bot at your level while you wait. It won't change your rating.</div>
      <div class="li"><span class="ic">bot</span><span style="flex:1"><b>${BOTS[rec].name}</b> <span class="tag">BOT</span><div class="m s">About ${(S.rating + BOTS[rec].delta).toLocaleString('en-IN')} · solves in ~${BOTS[rec].t[0]}–${BOTS[rec].t[1]} s</div></span></div>
      <button class="btn" id="play">Play bot</button>
      <button class="btn o" id="wait">Keep searching</button>
    </div>`;
  const iv = setInterval(() => {
    sec++;
    $('#sec').textContent = `0:${String(sec).padStart(2, '0')}`;
    if (sec === 8) $('#hint').textContent = 'Widening the search…';
    if (sec >= offerAt && !$('#sheet').classList.contains('show')) { $('#sheet').classList.add('show'); buzz(15); }
  }, 1000);
  cleanup = () => clearInterval(iv);
  $('#close').onclick = () => go(battle);
  $('#play').onclick = () => go(duel, rec);
  $('#wait').onclick = () => { $('#sheet').classList.remove('show'); offerAt = sec + 15; $('#hint').textContent = 'Still searching. We’ll check back in 15 s.'; };
}

/* ---------- duel ---------- */
function duel(botKey) {
  const B = BOTS[botKey];
  const rounds = shuffle(allLevels()).slice(0, 3);
  const res = []; // 'me' | 'bot' | 'draw'
  let r = 0, left = 90, t0 = Date.now(), myTime = 0, botTimer = null, tick = null, stopPz = null, locked = false;
  app.innerHTML = `<div style="padding:max(14px,env(safe-area-inset-top)) var(--gx) 10px;display:flex;flex-direction:column;gap:10px;border-bottom:1px solid var(--line)">
      <div class="vs">
        <div class="pl"><span>You</span><div class="segs" id="sm"></div></div>
        <div><div class="score" id="score">0–0</div><div class="m s mono" style="text-align:center" id="clock">1:30</div></div>
        <div class="pl r"><span>${B.name} <span class="tag">BOT</span></span><div class="segs" id="sb"></div></div>
      </div>
      <div class="row"><span class="status" id="st"><i class="dot live"></i>Bot is working…</span><button class="m s" id="quit">Leave</button></div>
    </div>
    <div id="pz" style="flex:1;display:flex;flex-direction:column;min-height:0"></div>`;
  const segs = who => rounds.map((_, i) => `<i class="${res[i] === who ? (who === 'me' ? 'f' : 'b') : ''} ${i === r && !res[i] ? 'cur' : ''}"></i>`).join('');
  const hud = () => {
    $('#sm').innerHTML = segs('me'); $('#sb').innerHTML = segs('bot');
    $('#score').textContent = `${res.filter(x => x === 'me').length}–${res.filter(x => x === 'bot').length}`;
  };
  const status = (msg, live = true) => { $('#st').innerHTML = `<i class="dot ${live ? 'live' : ''}"></i>${esc(msg)}`; };
  const endRound = who => {
    if (locked) return; locked = true;
    clearTimeout(botTimer); clearInterval(tick); if (stopPz) stopPz();
    res[r] = who; hud();
    if (who === 'me') { myTime += (Date.now() - t0) / 1000; buzz([20, 40, 20]); toast(`Round ${r + 1} to you`); }
    else if (who === 'bot') { myTime += 90 - left; buzz(60); toast(`${B.name} took round ${r + 1}`); }
    else toast(`Round ${r + 1}: time's up`);
    const meW = res.filter(x => x === 'me').length, botW = res.filter(x => x === 'bot').length;
    setTimeout(() => {
      if (r === rounds.length - 1 || meW === 2 || botW === 2) return finish();
      r++; startRound();
    }, 1300);
  };
  const scheduleBot = () => {
    const t = rnd(B.t[0], B.t[1]) * 1000;
    botTimer = setTimeout(() => {
      if (Math.random() < B.miss) { status('Bot submitted · failed a test'); setTimeout(() => status('Bot is working…'), 1500); botTimer = setTimeout(() => endRound('bot'), rnd(8, 14) * 1000); }
      else endRound('bot');
    }, t);
  };
  const startRound = () => {
    locked = false; left = 90; t0 = Date.now(); hud(); status('Bot is working…');
    $('#clock').textContent = '1:30';
    const el = $('#pz');
    stopPz = renderPuzzle(el, rounds[r], {
      onSolve: () => endRound('me'),
      onMiss: msg => { buzz(60); toast(msg); setTimeout(() => el.querySelectorAll('.shake').forEach(e => e.classList.remove('shake')), 400); },
    });
    el.querySelector('.pz').insertAdjacentHTML('afterbegin', `<div class="m s">Round ${r + 1} of ${rounds.length}</div>`);
    const chk = el.querySelector('#check'); if (chk && chk.textContent === 'Check') chk.textContent = 'Submit';
    tick = setInterval(() => {
      left--; $('#clock').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      if (left <= 0) endRound('draw');
    }, 1000);
    scheduleBot();
  };
  const finish = () => {
    const me = res.filter(x => x === 'me').length, them = res.filter(x => x === 'bot').length;
    const won = me > them;
    const xp = 15 + me * 10;
    S.xp += xp; markToday();
    S.history.push({ opp: B.name, bot: true, me, them, when: day() }); save();
    go(result, { botKey, me, them, xp, time: myTime, rounds, res });
  };
  cleanup = () => { clearTimeout(botTimer); clearInterval(tick); if (stopPz) stopPz(); };
  $('#quit').onclick = () => go(battle);
  startRound();
}

/* ---------- result ---------- */
function result(m) {
  const B = BOTS[m.botKey];
  const won = m.me > m.them, draw = m.me === m.them;
  const withAlt = m.rounds.find(p => p.alt);
  const mm = Math.floor(m.time / 60), ss = String(Math.round(m.time % 60)).padStart(2, '0');
  app.innerHTML = `<div class="view">
    <div style="margin-top:20px"><div class="m s">Practice match · unranked</div><h1 class="t1" style="font-size:32px">${won ? 'You won' : draw ? 'Draw' : 'You lost'} ${m.me}–${m.them}</h1><div class="m">vs ${B.name} <span class="tag">BOT</span></div></div>
    <div class="stats"><div><b>${mm}:${ss}</b><span class="m s">Your time</span></div><div><b>${m.me}/${m.res.length}</b><span class="m s">Rounds won</span></div><div><b>+${m.xp}</b><span class="m s">XP</span></div></div>
    <div><div class="m s" style="margin-bottom:2px">Rounds</div>
      ${m.res.map((w, i) => `<div class="li"><span class="ic">${i + 1}</span><span style="flex:1"><b>${esc(m.rounds[i].title)}</b></span><span class="m s">${w === 'me' ? 'You' : w === 'bot' ? 'Bot' : "Time's up"}</span></div>`).join('')}
    </div>
    ${withAlt ? `<div><div class="m s" style="margin-bottom:6px">Another way to solve “${esc(withAlt.title)}”</div>${codeHTML([withAlt.alt])}<div class="m s" style="margin-top:6px">A shorter solution using a built-in.</div></div>` : ''}
    <div class="spacer"></div>
    ${S.track === 'explorer' ? '' : '<button class="btn" id="human">Find a human opponent</button>'}
    <button class="btn o" id="again">Rematch bot</button>
    <button class="m" id="done" style="padding:6px">Back to Battle</button>
  </div>`;
  if ($('#human')) $('#human').onclick = () => go(matchmaking);
  $('#again').onclick = () => go(duel, m.botKey);
  $('#done').onclick = () => { S.tab = 'battle'; save(); go(battle); };
}

/* ---------- ranks ---------- */
let board = 'friends';
function ranks() {
  const n = { friends: 6, college: 9, india: 10 }[board];
  const base = { friends: 1300, college: 1420, india: 2350 }[board];
  const others = PEOPLE.slice(0, n).map((p, i) => ({ name: p, r: base - i * (board === 'india' ? 45 : 38) }));
  const rows = [...others, { name: S.name + ' (you)', r: S.rating, me: true }].sort((a, b) => b.r - a.r);
  app.innerHTML = `<div class="view">
    <div><div class="m s">${TRACKS[S.track].name}</div><h1 class="t1">Ranks</h1></div>
    <div class="seg">${[['friends', 'Friends'], ['college', 'College'], ['india', 'India']].map(([k, l]) => `<button data-r="${k}" class="${k === board ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="lb">${rows.map((x, i) => `<div class="li ${x.me ? 'me' : ''}"><span class="rank">${board === 'india' && x.me ? '1.2k' : i + 1}</span><span class="ic">${esc(x.name[0])}</span><span style="flex:1">${esc(x.name)}</span><span class="mono">${x.r.toLocaleString('en-IN')}</span></div>`).join('')}</div>
    <p class="m s" style="margin:0">Only ranked human duels change rating. Sample names.</p>
  </div>${tabs('ranks')}`;
  bindTabs();
  app.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { board = b.dataset.r; ranks(); });
}

/* ---------- me ---------- */
function me() {
  const done = allLevels().filter(l => S.done[l.id]).length, total = allLevels().length;
  const wins = S.history.filter(m => m.me > m.them).length;
  app.innerHTML = `<div class="view">
    <div class="row" style="justify-content:flex-start;gap:14px;margin-top:6px"><span class="ic" style="width:56px;height:56px;border-radius:50%;font-size:20px;font-family:Inter">${esc(S.name[0])}</span><div><h1 class="t1" style="font-size:24px">${esc(S.name)}</h1><div class="m">${TRACKS[S.track].name} track · ${TRACKS[S.track].lang}</div></div></div>
    <div class="stats"><div><b>${S.xp.toLocaleString('en-IN')}</b><span class="m s">XP</span></div><div><b>${streak()}</b><span class="m s">Day streak</span></div><div><b>${S.track === 'explorer' ? wins : S.rating.toLocaleString('en-IN')}</b><span class="m s">${S.track === 'explorer' ? 'Wins' : 'Rating'}</span></div></div>
    <div><div class="row" style="margin-bottom:8px"><b>Progress</b><span class="m s">${done}/${total} levels</span></div><div class="prog"><i style="width:${done / total * 100}%"></i></div></div>
    ${S.track === 'pro' ? `<div class="box"><div class="row"><b>Job-ready score</b><span class="mono" style="font-size:20px;font-weight:600">${Math.min(100, 40 + done * 8)}</span></div><div class="m s" style="margin-top:4px">Based on levels solved, duel results and speed. Sample calculation.</div></div>` : ''}
    <div class="hr"></div>
    <button class="li" id="sw"><span class="ic">⇄</span><span style="flex:1"><b>Switch track</b><div class="m s">Explorer, Builder or Pro</div></span><span class="chev">›</span></button>
    <button class="li" id="rs"><span class="ic">↺</span><span style="flex:1"><b>Reset demo</b><div class="m s">Clear progress on this device</div></span><span class="chev">›</span></button>
    <p class="m s" style="margin-top:auto">Prototype. Progress is saved only in this browser.</p>
  </div>${tabs('me')}`;
  bindTabs();
  $('#sw').onclick = () => go(onboard, 1, S.track);
  let armed = false;
  $('#rs').onclick = () => {
    if (!armed) { armed = true; $('#rs b').textContent = 'Tap again to reset'; return; }
    S = blank(); save(); go(onboard);
  };
}

const TAB = { home, learn, battle, ranks, me };
go(S.track ? (TAB[S.tab] || home) : onboard);
})();
