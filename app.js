(() => {
'use strict';
const app = document.getElementById('app');
const KEY = 'codegames.v2';
const $ = (s, r = app) => r.querySelector(s);
const $$ = (s, r = app) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const wait = ms => new Promise(r => setTimeout(r, ms));
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const day = (o = 0) => { const d = new Date(); d.setDate(d.getDate() + o); return d.toISOString().slice(0, 10); };
const fmt = n => Number(n).toLocaleString('en-IN');

/* ================= state ================= */
function blank() { return { track: null, goal: 10, name: 'Riya', xp: 0, weekXp: 0, gems: 0, hearts: 5, rating: 1240, days: [], done: {}, chests: {}, best: {}, history: [], tab: 'learn', sound: true, t: null }; }
let S = (() => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return blank(); } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
function seed() {
  S.days = Array.from({ length: 11 }, (_, i) => day(-(i + 1)));
  S.xp = 860; S.weekXp = 205; S.gems = 120; S.hearts = 5;
  S.history = [{ opp: 'Blip', bot: true, me: 2, them: 0, when: day(-2) }, { opp: 'Glitch', bot: true, me: 2, them: 1, when: day(-1) }];
}
function today() { if (!S.t || S.t.d !== day()) S.t = { d: day(), xp: 0, lessons: 0, wins: 0, perfect: 0, claimed: {} }; return S.t; }
function streak() { const s = new Set(S.days); let n = 0, i = s.has(day()) ? 0 : -1; while (s.has(day(i))) { n++; i--; } return n; }
function addXp(n) { S.xp += n; S.weekXp += n; today().xp += n; }
function markToday() { const first = !S.days.includes(day()); if (first) S.days.push(day()); return first; }
const units = () => UNITS[S.track];
Object.values(UNITS).forEach(us => us.forEach((u, ui) => u.lessons.forEach(l => l.ex.forEach(e => { e._unit = u.title; e._ui = ui; }))));
const allEx = () => units().flatMap(u => u.lessons.flatMap(l => l.ex));
const lid = (ui, li) => `${S.track}:${ui}:${li}`;

/* ================= sound ================= */
let actx;
function tone(seq) {
  if (!S.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    let t = actx.currentTime;
    seq.forEach(([f, d, type = 'sine', v = 0.12]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.start(t); o.stop(t + d); t += d * 0.8;
    });
  } catch (e) {}
}
const sfx = { good: () => tone([[660, .12], [990, .22]]), bad: () => tone([[220, .18, 'square', .05], [180, .25, 'square', .05]]), tap: () => tone([[520, .04, 'sine', .04]]), win: () => tone([[523, .12], [659, .12], [784, .12], [1047, .3]]) };

/* ================= icons + mascot ================= */
const P = {
  flame: '<path fill="currentColor" d="M12 2.5c.8 3.6 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4.3 2.6-5.3-.1 2.1.8 3.4 2 3.6-.3-3 .1-6.2.9-9.3z"/>',
  gem: '<path fill="currentColor" d="M7 3h10l4.5 6L12 21 2.5 9z"/><path fill="#fff" opacity=".35" d="M7 3h5L9 9H2.5z"/>',
  heart: '<path fill="currentColor" d="M12 21s-8.5-5.4-8.5-11.2A4.6 4.6 0 0 1 12 7.3a4.6 4.6 0 0 1 8.5 2.5C20.5 15.6 12 21 12 21z"/><path fill="#fff" opacity=".4" d="M7 7.6c-1.4.3-2.2 1.4-2.2 2.6.8-.9 1.7-1.6 2.9-1.9z"/>',
  bolt: '<path fill="currentColor" d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  lock: '<path fill="currentColor" d="M7 10V8a5 5 0 0 1 10 0v2h.5A1.5 1.5 0 0 1 19 11.5v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-8A1.5 1.5 0 0 1 6.5 10zm2.2 0h5.6V8a2.8 2.8 0 0 0-5.6 0z"/>',
  check: '<path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/>',
  star: '<path fill="currentColor" d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/>',
  shield: '<path fill="currentColor" d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path fill="#fff" opacity=".3" d="M12 4.2 6 6.5V11c0 1.2.2 2.3.6 3.3L12 4.2z"/>',
  trophy: '<path fill="currentColor" d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.8V18h3v3H8v-3h3v-3.2A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5h3zm-1 4v1a2 2 0 0 0 1.2 1.8C7 9.2 7 8.6 7 8V7zm12 0h-1v1c0 .6 0 1.2-.2 1.8A2 2 0 0 0 18 8z"/>',
  home: '<path fill="currentColor" d="M3 11.2 12 3l9 8.2V20a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H4.5A1.5 1.5 0 0 1 3 20z"/>',
  user: '<path fill="currentColor" d="M12 12a4.6 4.6 0 1 0 0-9.2 4.6 4.6 0 0 0 0 9.2zm-8.2 9.2a8.2 8.2 0 0 1 16.4 0z"/>',
  target: '<path fill="currentColor" fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>',
  chest: '<path fill="currentColor" d="M4 9.5A5.5 5.5 0 0 1 9.5 4h5A5.5 5.5 0 0 1 20 9.5V11H4z"/><path fill="currentColor" opacity=".8" d="M4 12.5h16v7a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5z"/><rect x="10" y="10" width="4" height="5" rx="1" fill="#fff"/>',
  code: '<path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>',
  puzzle: '<path fill="currentColor" d="M10 3a2 2 0 0 1 2 2v1h4a1 1 0 0 1 1 1v4h1a2 2 0 1 1 0 4h-1v4a1 1 0 0 1-1 1h-4v-1a2 2 0 1 0-4 0v1H4a1 1 0 0 1-1-1v-4h1a2 2 0 1 0 0-4H3V7a1 1 0 0 1 1-1h4V5a2 2 0 0 1 2-2z"/>',
  brief: '<path fill="currentColor" d="M9 3h6a2 2 0 0 1 2 2v2h3a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a1 1 0 0 1 1-1h3V5a2 2 0 0 1 2-2zm0 2v2h6V5z"/>',
  x: '<path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M6 6l12 12M18 6 6 18"/>',
  up: '<path fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="M12 19V5M6 11l6-6 6 6"/>',
  left: '<path fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="M9 14 4 9l5-5M4 9h9a6 6 0 0 1 6 6v5"/>',
  right: '<path fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="M15 14l5-5-5-5M20 9h-9a6 6 0 0 0-6 6v5"/>',
  flag: '<path fill="currentColor" d="M5 3h2v18H5z"/><path fill="currentColor" d="M7 4h11l-2.5 4L18 12H7z" opacity=".85"/>',
  sound: '<path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  clock: '<path fill="currentColor" fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5h-2v6l5 3 1-1.7-4-2.4z"/>',
  swap: '<path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M4 8h14l-4-4M20 16H6l4 4"/>',
  reset: '<path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/>',
};
const ic = (n, size = 24, color = 'currentColor') => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" style="color:${color}">${P[n]}</svg>`;

// "Bugsy" — the app's mascot: a friendly bug in nerdy glasses with { } on its shell.
let _bugId = 0;
function mascot(mood = 'happy', size = 80, c = '#ff6b57') {
  const id = 'bg' + (++_bugId);
  const d = `color-mix(in srgb, ${c} 70%, #000)`, w = `color-mix(in srgb, ${c} 84%, #000)`, ink = '#2d2f45';
  const sad = mood === 'sad', cheer = mood === 'cheer', wave = mood === 'wave';
  const arms = cheer ? 'M26 74 12 52M94 74l14-22' : wave ? 'M26 76l-10 14M94 74l14-22' : 'M26 76l-10 14M94 76l10 14';
  const ant = sad ? '<path d="M50 32Q40 24 28 30M70 32q10-8 22-2" stroke="' + d + '" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="28" cy="30" r="5" fill="#ffc53d"/><circle cx="92" cy="30" r="5" fill="#ffc53d"/>'
    : '<path d="M50 32Q44 14 34 9M70 32q6-18 16-23" stroke="' + d + '" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="34" cy="9" r="5.5" fill="#ffc53d"/><circle cx="86" cy="9" r="5.5" fill="#ffc53d"/><circle cx="32.5" cy="7.5" r="1.8" fill="#fff" opacity=".8"/><circle cx="84.5" cy="7.5" r="1.8" fill="#fff" opacity=".8"/>';
  const eyes = cheer
    ? `<path d="M40 49q6-8 12 0M68 49q6-8 12 0" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
    : sad
      ? `<circle cx="46" cy="51" r="5" fill="${ink}"/><circle cx="74" cy="51" r="5" fill="${ink}"/><path d="M33 46a13 13 0 0 1 26 0zM61 46a13 13 0 0 1 26 0z" fill="${c}"/>`
      : `<circle cx="48" cy="47" r="6.2" fill="${ink}"/><circle cx="76" cy="47" r="6.2" fill="${ink}"/><circle cx="50.5" cy="44.5" r="2.2" fill="#fff"/><circle cx="78.5" cy="44.5" r="2.2" fill="#fff"/>`;
  const mouth = sad ? `<path d="M53 70q7-6 14 0" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
    : cheer ? `<path d="M50 64q10 15 20 0z" fill="${ink}"/><path d="M55 69q5 4 10 0" fill="#ff8fa8"/>`
    : `<path d="M53 65q7 7 14 0" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  const extra = sad ? '<path d="M33 60q-4 6 0 9 4-3 0-9z" fill="#5ec8ff"/>'
    : cheer ? '<path d="M14 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM106 26l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6zM104 96l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#ffc53d"/>' : '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
    <defs><clipPath id="${id}"><ellipse cx="60" cy="68" rx="40" ry="38"/></clipPath></defs>
    <ellipse cx="60" cy="114" rx="30" ry="4.5" fill="#000" opacity=".07"/>
    <ellipse cx="45" cy="106" rx="9" ry="6" style="fill:${d}"/><ellipse cx="75" cy="106" rx="9" ry="6" style="fill:${d}"/>
    <path d="${arms}" style="stroke:${c}" stroke-width="9" stroke-linecap="round" fill="none"/>
    ${ant}
    <ellipse cx="60" cy="72" rx="40" ry="38" style="fill:${d}"/><ellipse cx="60" cy="68" rx="40" ry="38" fill="${c}"/>
    <g clip-path="url(#${id})"><path d="M10 84Q60 68 110 84V120H10z" style="fill:${w}"/><path d="M60 77V110" style="stroke:${d}" stroke-width="2.5"/>
      <text x="41" y="101" font-family="JetBrains Mono,monospace" font-weight="700" font-size="17" fill="#fff" opacity=".6" text-anchor="middle">{</text>
      <text x="79" y="101" font-family="JetBrains Mono,monospace" font-weight="700" font-size="17" fill="#fff" opacity=".6" text-anchor="middle">}</text></g>
    <ellipse cx="40" cy="40" rx="9" ry="5" fill="#fff" opacity=".28" transform="rotate(-25 40 40)"/>
    <circle cx="46" cy="47" r="13" fill="#fff"/><circle cx="74" cy="47" r="13" fill="#fff"/>
    ${eyes}
    <circle cx="46" cy="47" r="13" fill="none" stroke="${ink}" stroke-width="3"/><circle cx="74" cy="47" r="13" fill="none" stroke="${ink}" stroke-width="3"/><path d="M59 46h2M33 45l-5-2M87 45l5-2" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="36" cy="66" rx="5" ry="3" fill="#ff9eb5" opacity=".9"/><ellipse cx="84" cy="66" rx="5" ry="3" fill="#ff9eb5" opacity=".9"/>
    ${mouth}${extra}
  </svg>`;
}

// Practice bots are "glitch monsters" — the bugs Bugsy squashes. One character per difficulty.
function monster(mood = 'happy', size = 80, B = BOTS.medium) {
  const c = B.color, k = B.kind, ink = '#2d2f45', d = `color-mix(in srgb, ${c} 68%, #000)`;
  const body = 'M18 98C14 56 30 26 60 26s46 30 42 72q-6 8-14 0-8 10-16 0-6 8-12 0-6 8-12 0-8 10-16 0-8 8-14 0z';
  const sad = mood === 'sad';
  let top = '', face = '';
  if (k === 'easy') { // Blip: sleepy little slime with a sprout
    top = `<path d="M60 27q-1-10 3-15" stroke="#1f9f55" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="68" cy="12" rx="7" ry="4" fill="#7be3a2" transform="rotate(-20 68 12)"/><ellipse cx="55" cy="14" rx="6" ry="3.5" fill="#7be3a2" transform="rotate(25 55 14)"/>`;
    face = `<circle cx="47" cy="60" r="6.5" fill="${ink}"/><circle cx="73" cy="60" r="6.5" fill="${ink}"/><path d="M39 59a8 8 0 0 1 16 0zM65 59a8 8 0 0 1 16 0z" fill="${c}"/><path d="M40 59h14M66 59h14" stroke="${d}" stroke-width="2.5" stroke-linecap="round"/>
      ${sad ? `<path d="M53 80q7-5 14 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<path d="M54 75q6 5 12 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`}
      <text x="94" y="30" font-family="Nunito,sans-serif" font-weight="900" font-size="14" fill="${d}" opacity=".7">z</text><text x="102" y="20" font-family="Nunito,sans-serif" font-weight="900" font-size="10" fill="${d}" opacity=".5">z</text>`;
  } else if (k === 'medium') { // Glitch: one-eyed cyclops with little horns
    top = `<path d="M40 36 36 18l14 12zM80 36l4-18-14 12z" style="fill:${d}"/>`;
    face = `<circle cx="60" cy="56" r="16" fill="#fff"/><circle cx="${sad ? 60 : 63}" cy="${sad ? 61 : 57}" r="8.5" fill="${ink}"/><circle cx="${sad ? 63 : 66}" cy="${sad ? 58 : 54}" r="3" fill="#fff"/>
      ${sad ? `<path d="M44 52a16 16 0 0 1 32 0z" fill="${c}"/><path d="M52 84q8-6 16 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`
            : `<path d="M46 79q14 11 28 0" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M55 82.5h6v5h-6z" fill="#fff" stroke="${ink}" stroke-width="1.5"/>`}`;
  } else if (k === 'hard') { // Crash: spiky and fired up
    top = `<path d="M34 38 38 16l12 13 10-17 10 17 12-13 4 22z" style="fill:${d}"/>`;
    face = `<circle cx="47" cy="60" r="9" fill="#fff"/><circle cx="73" cy="60" r="9" fill="#fff"/><circle cx="49" cy="62" r="4.5" fill="${ink}"/><circle cx="71" cy="62" r="4.5" fill="${ink}"/>
      <path d="${sad ? 'M37 52l17-4M83 52l-17-4' : 'M37 47l18 7M83 47l-18 7'}" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>
      ${sad ? `<path d="M52 84q8-6 16 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`
            : `<rect x="46" y="76" width="28" height="9" rx="4" fill="${ink}"/><path d="M50 76l3 5 3-5zM64 76l3 5 3-5z" fill="#fff"/>`}`;
  } else { // Kernel: the boss, with a crown and a visor
    top = `<path d="M44 30V15l8 6 8-10 8 10 8-6v15z" fill="#ffc53d"/><circle cx="60" cy="15" r="2.4" fill="#ff4b6e"/>`;
    face = `<rect x="30" y="48" width="60" height="20" rx="10" fill="#15172a"/><rect x="${sad ? 43 : 42}" y="${sad ? 57 : 53}" width="9" height="${sad ? 5 : 9}" fill="#5ef0ff"/><rect x="${sad ? 68 : 69}" y="${sad ? 57 : 53}" width="9" height="${sad ? 5 : 9}" fill="#5ef0ff"/>
      ${sad ? `<path d="M52 84q8-6 16 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>` : `<path d="M50 79q10 6 20-2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>`}`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
    <ellipse cx="60" cy="112" rx="34" ry="4.5" fill="#000" opacity=".07"/>
    ${top}
    <path d="${body}" transform="translate(0 4)" style="fill:${d}"/><path d="${body}" fill="${c}"/>
    <rect x="102" y="48" width="8" height="8" fill="${c}"/><rect x="111" y="58" width="5" height="5" fill="${c}" opacity=".7"/><rect x="5" y="68" width="7" height="7" fill="${c}" opacity=".8"/><rect x="11" y="80" width="4" height="4" fill="${c}" opacity=".6"/>
    <ellipse cx="42" cy="42" rx="9" ry="5" fill="#fff" opacity=".25" transform="rotate(-30 42 42)"/>
    ${face}
    ${k !== 'expert' ? '<ellipse cx="36" cy="72" rx="5" ry="3" fill="#ff9eb5" opacity=".8"/><ellipse cx="84" cy="72" rx="5" ry="3" fill="#ff9eb5" opacity=".8"/>' : ''}
  </svg>`;
}
const say = (text, mood = 'happy', size = 70) => `<div class="say">${mascot(mood, size)}<div class="bubble">${esc(text)}</div></div>`;

/* ================= ui helpers ================= */
let toastT;
function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; app.appendChild(t); }
  t.textContent = msg; requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1700);
}
function sheet(html, bind) {
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`;
  app.appendChild(bg);
  const close = () => { bg.classList.remove('show'); setTimeout(() => bg.remove(), 250); };
  bg.onclick = e => { if (e.target === bg) close(); };
  requestAnimationFrame(() => bg.classList.add('show'));
  bind && bind(bg, close);
  return close;
}
let cleanup = null;
function go(fn, ...a) { if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } app.innerHTML = ''; fn(...a); }

function topbar() {
  const t = TRACKS[S.track];
  return `<div class="topbar">
    <button class="trk" id="trk"><i style="background:${t.color}">${ic(t.icon, 18)}</i>${t.name}</button>
    <div class="row" style="gap:2px">
      <button class="stat" id="st-fire" style="color:var(--fire)">${ic('flame', 24)}${streak()}</button>
      <button class="stat" id="st-gem" style="color:var(--gem)">${ic('gem', 22)}${fmt(S.gems)}</button>
      <button class="stat" id="st-heart" style="color:var(--bad)">${ic('heart', 24)}${S.hearts}</button>
    </div></div>`;
}
function bindTop() {
  $('#trk').onclick = trackSheet;
  $('#st-fire').onclick = () => sheet(`<div class="col center" style="padding:6px 0 4px">${ic('flame', 64, 'var(--fire)')}<div class="h1">${streak()} day streak</div><div class="mute" style="font-weight:700">Do a lesson every day to keep your streak growing.</div></div>${weekRow()}<button class="b3" data-c>Got it</button>`, (b, c) => $('[data-c]', b).onclick = c);
  $('#st-gem').onclick = () => sheet(`<div class="col center">${ic('gem', 56, 'var(--gem)')}<div class="h2">${fmt(S.gems)} gems</div><div class="mute" style="font-weight:700">Earn gems from quests and chests. Spend them to refill hearts.</div></div><button class="b3" data-c>OK</button>`, (b, c) => $('[data-c]', b).onclick = c);
  $('#st-heart').onclick = heartsSheet;
}
function heartsSheet() {
  sheet(`<div class="col center">${ic('heart', 56, 'var(--bad)')}<div class="h2">${S.hearts} of 5 hearts</div><div class="mute" style="font-weight:700">You lose a heart for each wrong answer in a lesson.</div></div>
    <button class="b3 ${S.hearts >= 5 ? '' : 'gold'}" data-r ${S.hearts >= 5 ? 'disabled' : ''}>${S.hearts >= 5 ? 'Hearts are full' : S.gems >= 50 ? 'Refill for 50 gems' : 'Refill (demo)'}</button><button class="b3 text" data-c>Close</button>`,
    (b, c) => { $('[data-c]', b).onclick = c; $('[data-r]', b).onclick = () => { if (S.gems >= 50) S.gems -= 50; S.hearts = 5; save(); c(); go(TABS[S.tab]); toast('Hearts refilled'); }; });
}
function trackSheet() {
  sheet(`<div class="h2" style="text-align:center">Switch track</div>${Object.entries(TRACKS).map(([k, t]) => `<button class="opt ${k === S.track ? 'sel' : ''}" data-k="${k}"><span class="ico" style="background:${t.color}">${ic(t.icon, 24)}</span><span><b>${t.name}</b><span>${t.who} · ${t.sub}</span></span></button>`).join('')}`,
    (b, c) => $$('[data-k]', b).forEach(x => x.onclick = () => { S.track = x.dataset.k; save(); c(); go(TABS[S.tab]); }));
}
function weekRow() {
  const s = new Set(S.days); const idx = (new Date().getDay() + 6) % 7;
  return `<div class="week">${'MTWTFSS'.split('').map((l, i) => { const d = day(i - idx); return `<div class="${i === idx ? 'today' : ''}"><i class="${s.has(d) ? 'on' : ''}">${s.has(d) ? ic('check', 16) : ''}</i>${l}</div>`; }).join('')}</div>`;
}
function nav(active) {
  const t = [['learn', 'Learn', 'home'], ['battle', 'Play', 'bolt'], ['quests', 'Quests', 'target'], ['league', 'League', 'shield'], ['profile', 'Profile', 'user']];
  return `<nav class="nav">${t.map(([k, l, i]) => `<button data-tab="${k}" class="${k === active ? 'on' : ''}">${ic(i, 26)}${l}</button>`).join('')}</nav>`;
}
function bindNav() { $$('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; save(); sfx.tap(); go(TABS[S.tab]); }); bindTop(); }

/* ================= onboarding ================= */
function onboard(step = 0, sel = {}) {
  const prog = p => `<div class="lhead"><button class="xbtn" id="back">${ic('x', 26)}</button><div class="bar"><i style="width:${p}%;background:var(--pri)"></i></div></div>`;
  if (step === 0) {
    app.innerHTML = `<div class="scroll col center pad" style="justify-content:center;padding-top:40px">
        <div class="pop-in">${mascot('wave', 150)}</div>
        <div class="h1" style="font-size:32px">Learn to code<br>by playing</div>
        <div class="mute" style="font-weight:700;font-size:16px;max-width:320px">Bite-size coding puzzles, daily streaks and 1v1 battles. Made for your phone.</div>
      </div>
      <div class="foot" style="border:0"><button class="b3" id="go">Get started</button><div class="mute small" style="text-align:center;font-weight:700">Prototype · sample content</div></div>`;
    $('#go').onclick = () => { sfx.tap(); onboard(1, sel); };
    return;
  }
  if (step === 1) {
    const k = sel.track || null;
    app.innerHTML = `${prog(33)}<div class="scroll col pad" style="padding-top:10px;padding-bottom:20px">
      ${say("Hi, I'm Bugsy! Let's squash some bugs together. What's your goal?", 'wave')}
      ${Object.entries(TRACKS).map(([key, t]) => `<button class="opt ${key === k ? 'sel' : ''}" data-k="${key}"><span class="ico" style="background:${t.color}">${ic(t.icon, 26)}</span><span><b>${t.name}</b><span>${t.who} · ${t.sub}</span></span></button>`).join('')}
    </div><div class="foot"><button class="b3" id="go" ${k ? '' : 'disabled'}>Continue</button></div>`;
    $$('[data-k]').forEach(b => b.onclick = () => { sfx.tap(); onboard(1, { ...sel, track: b.dataset.k }); });
    $('#back').onclick = () => onboard(0, sel);
    $('#go').onclick = () => onboard(2, sel);
    return;
  }
  if (step === 2) {
    const g = sel.goal || 10;
    const goals = [[5, 'Casual'], [10, 'Regular'], [15, 'Serious'], [20, 'Intense']];
    app.innerHTML = `${prog(66)}<div class="scroll col pad" style="padding-top:10px">
      ${say("How much time can you code each day?", 'happy')}
      <div class="card" style="padding:0 16px">${goals.map(([m, l]) => `<button class="li" data-g="${m}" style="${m === g ? 'color:var(--pri)' : ''}"><b style="flex:1;font-size:16px">${m} min / day</b><span style="font-weight:800;${m === g ? '' : 'color:var(--mute)'}">${l}</span></button>`).join('')}</div>
    </div><div class="foot"><button class="b3" id="go">Continue</button></div>`;
    $$('[data-g]').forEach(b => b.onclick = () => { sfx.tap(); onboard(2, { ...sel, goal: +b.dataset.g }); });
    $('#back').onclick = () => onboard(1, sel);
    $('#go').onclick = () => onboard(3, { ...sel, goal: g });
    return;
  }
  app.innerHTML = `${prog(100)}<div class="scroll col center pad" style="justify-content:center">
      <div class="pop-in">${mascot('cheer', 140)}</div>
      <div class="h1">You're all set!</div>
      <div class="mute" style="font-weight:700;font-size:16px;max-width:320px">${TRACKS[sel.track].name} track · ${sel.goal} min a day. Let's start your first lesson.</div>
    </div><div class="foot" style="border:0"><button class="b3" id="go">Start learning</button></div>`;
  $('#back').onclick = () => onboard(2, sel);
  $('#go').onclick = () => { const first = !S.track; S.track = sel.track; S.goal = sel.goal; S.tab = 'learn'; if (first) seed(); save(); go(learn); };
}

/* ================= learn (path) ================= */
const OFFS = [0, 52, 78, 52, 0, -52, -78, -52];
let openNode = null;
function nodeList() {
  // flatten lessons + a chest after each unit, with lock state
  const out = []; let prevDone = true;
  const all = S.track === 'pro'; // Pro: every stage is open, so job seekers can jump to any topic
  units().forEach((u, ui) => {
    u.lessons.forEach((l, li) => {
      const id = lid(ui, li), done = !!S.done[id];
      out.push({ kind: 'lesson', ui, li, id, l, u, done, open: (prevDone || all) && !done, locked: !all && !prevDone && !done });
      prevDone = prevDone && done;
    });
    const cid = `${S.track}:chest:${ui}`;
    out.push({ kind: 'boss', ui, id: cid, u, done: !!S.chests[cid], open: (prevDone || all) && !S.chests[cid], locked: !all && !prevDone });
    prevDone = prevDone && !!S.chests[cid];
  });
  return out;
}
function learn() {
  const nodes = nodeList();
  const cur = nodes.find(n => n.open && n.kind === 'lesson');
  app.innerHTML = `${topbar()}<div class="scroll pad" id="pathScroll">
    ${S.track === 'pro' ? `<div class="card row" style="margin-top:14px;padding:10px 14px;background:var(--pri-l);border-color:#d9cfff">${ic('bolt', 22, 'var(--pri)')}<b style="flex:1;color:var(--pri-d)">All stages unlocked. Jump to any topic or boss.</b></div>` : ''}
    ${units().map((u, ui) => {
      const [c, d] = UNIT_COLORS[ui % UNIT_COLORS.length];
      const ns = nodes.filter(n => n.ui === ui);
      return `<section style="--u:${c};--ud:${d}">
        <div class="unit"><div class="k">Unit ${ui + 1}</div><div class="t">${esc(u.title)}</div><div class="d">${esc(u.desc)}</div></div>
        <div class="nodes">
          <div class="deco" style="${ui % 2 ? 'left:4%' : 'right:4%'};top:${ns.length > 3 ? 110 : 70}px">${mascot(['wave', 'happy', 'cheer'][ui % 3], 100)}</div>
          ${ns.map((n, i) => {
            const off = OFFS[(i + (ui % 2 ? 4 : 0)) % OFFS.length] * (ui % 2 ? 1 : -1);
            const isCur = n === cur;
            const inner = n.kind === 'boss' ? `${monster(n.done ? 'sad' : 'happy', 70, BOTS[BOSS_FOR[S.track][ui] || 'medium'])}${n.done ? `<span class="badge">${ic('check', 16)}</span>` : ''}`
              : n.done ? ic('check', 34) : n.locked ? ic('lock', 28) : ic('star', 34);
            return `<div class="nw ${isCur && n.kind === 'lesson' && i > 0 ? 'hs' : ''}" style="transform:translateX(${off}px)">
              ${isCur && n.kind === 'lesson' ? '<div class="startb">START</div>' : ''}
              <button class="node ${n.kind === 'boss' ? 'boss' : ''} ${n.kind === 'boss' && n.open ? 'pulse' : ''} ${n.locked ? 'lock' : ''} ${isCur && n.kind === 'lesson' ? 'cur' : ''}" data-n="${esc(n.id)}" aria-label="${n.kind === 'boss' ? 'Boss battle' : esc(n.l.title)}">${inner}</button>
              <div class="popslot" data-p="${esc(n.id)}" data-off="${off}"></div>
            </div>`;
          }).join('')}
        </div></section>`;
    }).join('')}
    <div class="col center" style="padding:10px 0 40px">${ic('trophy', 54, '#e2a300')}<div class="h3">More units coming soon</div></div>
  </div>${nav('learn')}`;
  bindNav();
  openNode = null;
  $$('[data-n]').forEach(b => b.onclick = e => { e.stopPropagation(); sfx.tap(); showPop(nodes.find(n => n.id === b.dataset.n)); });
  $('#pathScroll').onclick = () => closePop();
  // scroll current node into view
  if (cur) { const el = $(`[data-n="${CSS.escape(cur.id)}"]`); const sc = $('#pathScroll'); if (el && sc) sc.scrollTop = Math.max(0, el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - sc.clientHeight / 2 + 40); }
}
function closePop() { $$('.pop').forEach(p => p.remove()); $$('.nw.open').forEach(n => n.classList.remove('open')); openNode = null; }
function showPop(n) {
  if (openNode === n.id) return closePop();
  closePop(); openNode = n.id;
  const slot = $(`[data-p="${CSS.escape(n.id)}"]`); const off = +slot.dataset.off;
  const p = document.createElement('div');
  p.className = `pop pop-in ${n.locked ? 'lock' : ''}`;
  p.style.left = `calc(50% - ${off}px)`; p.style.transform = 'translateX(-50%)';
  p.style.setProperty('--ax', `calc(50% + ${off}px)`);
  p.onclick = e => e.stopPropagation();
  if (n.kind === 'boss') {
    const B = BOTS[BOSS_FOR[S.track][n.ui] || 'medium'];
    p.innerHTML = n.locked ? `<div class="t">Boss: ${B.name}</div><div class="s">Finish every lesson in this unit to challenge ${B.name}.</div>`
      : n.done ? `<div class="t">${B.name} defeated</div><div class="s">Fight again for practice.</div><button class="b3 white" id="pgo">Rematch +5 gems</button>`
      : `<div class="t">Boss battle: ${B.name}</div><div class="s">${esc(B.bio)} Beat it to open the next unit and win 30 gems.</div><button class="b3 white" id="pgo">Fight</button>`;
  } else {
    const total = n.u.lessons.length;
    p.innerHTML = n.locked ? `<div class="t">${esc(n.l.title)}</div><div class="s">Complete the lessons above to unlock this.</div>`
      : `<div class="t">${esc(n.l.title)}</div><div class="s">Lesson ${n.li + 1} of ${total} · ${n.l.ex.length} exercises</div><button class="b3 white" id="pgo">${n.done ? 'Practice +5 XP' : 'Start +15 XP'}</button>`;
  }
  slot.appendChild(p); slot.parentElement.classList.add('open');
  const r = p.getBoundingClientRect(), sc = $('#pathScroll').getBoundingClientRect();
  if (r.bottom > sc.bottom) $('#pathScroll').scrollBy({ top: r.bottom - sc.bottom + 20, behavior: 'smooth' });
  const g = $('#pgo', p);
  if (g) g.onclick = () => {
    if (n.kind === 'boss') return go(bossFight, n.ui);
    if (S.hearts <= 0) return outOfHearts();
    go(lesson, n.ui, n.li);
  };
}

/* ================= code helpers ================= */
const TOK = /("[^"]*"|'[^']*')|(\b\d+\b)|(\b(?:for|in|if|else|elif|def|return|while|not|and|or|is|True|False|None|set)\b)|(\b[A-Za-z_]\w*(?=\())/g;
function hl(src) {
  let out = '', last = 0;
  src.replace(TOK, (m, str, num, kw, fn, idx) => { out += esc(src.slice(last, idx)); out += `<span class="${str || num ? 'nu' : kw ? 'kw' : 'fn'}">${esc(m)}</span>`; last = idx + m.length; return m; });
  return out + esc(src.slice(last));
}
const codeBlock = (lines, slot, plain) => `<div class="code">${lines.map(l => `<span class="ln">${l.split(/(\{\d\})/).map(p => { const m = p.match(/^\{(\d)\}$/); return m && slot ? slot(+m[1]) : plain ? esc(p) : hl(p); }).join('')}</span>`).join('')}</div>`;

/* ================= exercise renderers =================
   mount(el, ex, onReady) → { check: async () => bool, reveal: () => html } */
const HEAD = { grid: 'Guide Bugsy to the flag', slot: 'Fill in the blanks', choice: 'What does this code print?', order: 'Put the lines in order', bug: 'Find the bug' };
function mount(el, ex, onReady) {
  const head = `<h2 class="ex-h">${esc(ex.q || HEAD[ex.type])}</h2>${say(ex.say)}`;
  return ({ slot: mSlot, choice: mChoice, order: mOrder, grid: mGrid, bug: mBug })[ex.type](el, ex, onReady, head);
}
function mSlot(el, ex, ready, head) {
  const vals = ex.answers.map(() => null); let locked = false, marks = null;
  const draw = () => {
    el.innerHTML = `<div class="ex">${head}
      ${codeBlock(ex.code, i => vals[i] == null ? '<span class="slot"></span>' : `<button class="slot full ${marks ? (marks[i] ? 'right' : 'wrong') : ''}" data-s="${i}"><span class="chip">${esc(ex.keys[vals[i]])}</span></button>`)}
      ${ex.output ? `<div class="out"><div class="l">Output</div><pre>${esc(ex.output)}</pre></div>` : ''}
      <div class="bank">${ex.keys.map((k, i) => `<button class="tile ${vals.includes(i) ? 'used' : ''}" data-k="${i}">${esc(k)}</button>`).join('')}</div>
    </div>`;
    $$('[data-k]', el).forEach(b => b.onclick = () => { if (locked) return; const e = vals.indexOf(null); if (e < 0) return; vals[e] = +b.dataset.k; sfx.tap(); buzz(6); draw(); });
    $$('[data-s]', el).forEach(b => b.onclick = () => { if (locked) return; vals[+b.dataset.s] = null; sfx.tap(); draw(); });
    ready(vals.every(v => v != null));
  };
  draw();
  return {
    async check() { locked = true; marks = vals.map((v, i) => ex.keys[v] === ex.answers[i]); draw(); return marks.every(Boolean); },
    reveal() { let k = 0; const filled = ex.code.filter(l => /\{\d\}/.test(l)).map(l => l.replace(/\{(\d)\}/g, (_, n) => ex.answers[+n]).trim()); return `<pre>${esc(filled.join('\n'))}</pre>`; },
  };
}
function mChoice(el, ex, ready, head) {
  let sel = null, mark = false;
  const draw = () => {
    el.innerHTML = `<div class="ex">${head}${codeBlock(ex.code, null, ex.plain)}
      <div class="opts">${ex.options.map((o, i) => `<button class="tile ${o === sel ? (mark ? (o === ex.answer ? 'right' : 'wrong') : 'sel') : ''} ${mark && o === ex.answer ? 'right' : ''}" data-o="${i}"><span class="n">${i + 1}</span>${esc(o)}</button>`).join('')}</div></div>`;
    $$('[data-o]', el).forEach(b => b.onclick = () => { if (mark) return; sel = ex.options[+b.dataset.o]; sfx.tap(); buzz(6); draw(); });
    ready(sel != null);
  };
  draw();
  return { async check() { mark = true; draw(); return sel === ex.answer; }, reveal: () => esc(ex.answer) };
}
function mOrder(el, ex, ready, head) {
  let bank = shuffle(ex.lines.map((_, i) => i)); if (bank.every((v, i) => v === i)) bank.reverse();
  const picked = []; let mark = null;
  const draw = () => {
    el.innerHTML = `<div class="ex">${head}
      <div class="answer">${picked.length ? picked.map((i, p) => `<button class="tile ${mark ? (mark[p] ? 'right' : 'wrong') : ''}" data-u="${p}" style="white-space:pre;text-align:left;font-size:13.5px;padding:9px 12px">${hl(ex.lines[i])}</button>`).join('') : '<div class="ph">Tap the lines below in order</div>'}</div>
      <div class="lines">${bank.map(i => `<button class="tile ${picked.includes(i) ? 'used' : ''}" data-l="${i}">${hl(ex.lines[i])}</button>`).join('')}</div>
      ${ex.output ? `<div class="out"><div class="l">Output</div><pre>${esc(ex.output)}</pre></div>` : ''}
    </div>`;
    $$('[data-l]', el).forEach(b => b.onclick = () => { if (mark) return; picked.push(+b.dataset.l); sfx.tap(); buzz(6); draw(); });
    $$('[data-u]', el).forEach(b => b.onclick = () => { if (mark) return; picked.splice(+b.dataset.u, 1); sfx.tap(); draw(); });
    ready(picked.length === ex.lines.length);
  };
  draw();
  return { async check() { mark = picked.map((v, i) => ex.lines[v] === ex.lines[i]); draw(); return mark.every(Boolean); }, reveal: () => `<pre>${esc(ex.lines.join('\n'))}</pre>` };
}
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
function mGrid(el, ex, ready, head) {
  let prog = [], running = false;
  const wall = (x, y) => ex.walls.some(w => w[0] === x && w[1] === y);
  el.innerHTML = `<div class="ex">${head}
    <div class="board">${Array.from({ length: 25 }, (_, i) => { const x = i % 5, y = (i / 5) | 0; const g = ex.goal[0] === x && ex.goal[1] === y; return `<div class="cell ${wall(x, y) ? 'wall' : ''} ${g ? 'goal' : ''}">${g ? ic('flag', 28, 'var(--good)') : ''}</div>`; }).join('')}
      <div class="robot"><div class="dir"><svg viewBox="0 0 40 40" width="100%" height="100%"><path d="M20 1 25 8H15z" fill="#ffc53d"/></svg></div>${mascot('happy', 46)}</div></div>
    <div class="prog" id="prg"></div>
    <div class="cmds"><button class="tile" data-c="F">${ic('up', 26)}Forward</button><button class="tile" data-c="L">${ic('left', 26)}Turn left</button><button class="tile" data-c="R">${ic('right', 26)}Turn right</button></div>
    <div class="cmdx"><button id="undo">Undo</button><button id="clr">Clear</button><span class="mute small" style="font-weight:700;padding:4px" id="cnt"></span></div>
  </div>`;
  const robot = $('.robot', el), dir = $('.dir', el);
  let rot = ex.start[2];
  const place = (x, y) => { robot.style.left = `calc(7px + ${x} * (100% - 14px + 5px) / 5)`; robot.style.top = `calc(7px + ${y} * (100% - 14px + 5px) / 5)`; dir.style.transform = `rotate(${rot * 90}deg)`; };
  const reset = () => { rot = ex.start[2]; place(ex.start[0], ex.start[1]); };
  const NM = { F: ['up', 'Forward'], L: ['left', 'Left'], R: ['right', 'Right'] };
  const drawProg = (a = -1) => {
    $('#prg', el).innerHTML = prog.length ? prog.map((b, i) => `<span class="blk ${i === a ? 'run' : ''}">${ic(NM[b][0], 16)}${NM[b][1]}</span>`).join('') : '<span class="ph">Tap the blocks below to build a program</span>';
    $('#cnt', el).textContent = `${prog.length}/${ex.max}`;
    ready(prog.length > 0 && !running);
  };
  reset(); drawProg();
  $$('[data-c]', el).forEach(b => b.onclick = () => { if (running) return; if (prog.length >= ex.max) return toast(`Max ${ex.max} blocks`); prog.push(b.dataset.c); sfx.tap(); buzz(6); reset(); drawProg(); });
  $('#undo', el).onclick = () => { if (!running) { prog.pop(); reset(); drawProg(); } };
  $('#clr', el).onclick = () => { if (!running) { prog = []; reset(); drawProg(); } };
  return {
    async check() {
      running = true; ready(false);
      let [x, y, d] = ex.start; rot = d;
      for (let i = 0; i < prog.length; i++) {
        drawProg(i); const b = prog[i];
        if (b === 'L') { d = (d + 3) % 4; rot--; } else if (b === 'R') { d = (d + 1) % 4; rot++; }
        else { const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || ny < 0 || nx > 4 || ny > 4 || wall(nx, ny)) { robot.classList.add('shake'); await wait(400); robot.classList.remove('shake'); running = false; reset(); drawProg(); return false; } x = nx; y = ny; }
        place(x, y); await wait(380);
        if (x === ex.goal[0] && y === ex.goal[1]) { running = false; drawProg(); return true; }
      }
      await wait(200); running = false; reset(); drawProg(); return false;
    },
    reveal: () => `<div class="sub">Try: ${esc(ex.hint)}</div>`,
  };
}

/* ================= lesson ================= */
const PRAISE = ['Nice work!', 'Awesome!', 'Correct!', 'Great job!', 'You got it!'];
function lesson(ui, li) {
  const L = units()[ui].lessons[li];
  const queue = L.ex.map(e => ({ e, retry: false }));
  const total = L.ex.length; let right = 0, mistakes = 0; const t0 = Date.now();
  app.innerHTML = `<div class="lhead"><button class="xbtn" id="quit">${ic('x', 26)}</button><div class="bar"><i id="pb" style="width:0%"></i></div><div class="hearts">${ic('heart', 26)}<span id="hc">${S.hearts}</span></div></div>
    <div class="scroll" id="body"></div><div class="foot" id="foot"></div>`;
  const body = $('#body'), foot = $('#foot');
  let cur, ctl;
  const showCheck = () => {
    foot.className = 'foot';
    foot.innerHTML = `<button class="b3 good" id="chk" disabled>Check</button>`;
    $('#chk').onclick = async () => {
      $('#chk').disabled = true;
      const ok = await ctl.check();
      if (ok) {
        right++; sfx.good(); buzz([15, 30, 15]);
        foot.className = 'foot good';
        foot.innerHTML = `<div class="fmsg"><span class="ic">${ic('check', 26, 'var(--good)')}</span><div><div class="t">${pick(PRAISE)}</div></div></div><button class="b3 good" id="cont">Continue</button>`;
      } else {
        mistakes++; sfx.bad(); buzz(80);
        S.hearts = Math.max(0, S.hearts - 1); save(); $('#hc').textContent = S.hearts;
        if (!cur.retry) queue.push({ e: cur.e, retry: true });
        foot.className = 'foot bad';
        foot.innerHTML = `<div class="fmsg"><span class="ic">${ic('x', 22, 'var(--bad)')}</span><div style="min-width:0"><div class="t">Correct answer:</div><div class="sub">${ctl.reveal()}</div></div></div><button class="b3 bad" id="cont">Got it</button>`;
      }
      $('#pb').style.width = `${right / total * 100}%`;
      $('#cont').onclick = next;
    };
  };
  const next = () => {
    if (S.hearts <= 0 && right < total) return outOfHearts();
    cur = queue.shift();
    if (!cur) return finish();
    body.scrollTop = 0;
    showCheck();
    ctl = mount(body, cur.e, ok => { const c = $('#chk'); if (c) c.disabled = !ok; });
    if (cur.retry) body.querySelector('.ex').insertAdjacentHTML('afterbegin', `<div class="tag" style="align-self:flex-start;background:var(--bad-l);color:var(--bad-d)">PREVIOUS MISTAKE</div>`);
  };
  const finish = () => {
    const id = lid(ui, li), first = !S.done[id];
    const xp = first ? 10 + (mistakes ? 0 : 5) : 5;
    S.done[id] = true; addXp(xp); const t = today(); t.lessons++; if (!mistakes) t.perfect++;
    const newDay = markToday(); save();
    go(complete, { xp, acc: Math.round(total / (total + mistakes) * 100), secs: Math.round((Date.now() - t0) / 1000), newDay });
  };
  $('#quit').onclick = () => sheet(`<div class="col center">${mascot('sad', 90)}<div class="h2">Wait, don't go!</div><div class="mute" style="font-weight:700">You'll lose your progress in this lesson.</div></div><button class="b3" data-k>Keep learning</button><button class="b3 text" data-e style="color:var(--bad)">End session</button>`,
    (b, c) => { $('[data-k]', b).onclick = c; $('[data-e]', b).onclick = () => { c(); go(learn); }; });
  next();
}
function complete(r) {
  sfx.win();
  const mm = Math.floor(r.secs / 60), ss = String(r.secs % 60).padStart(2, '0');
  app.innerHTML = `<div class="scroll col center pad" style="justify-content:center;gap:18px">
      <div class="pop-in">${mascot('cheer', 150)}</div>
      <div class="h1" style="color:var(--gold-d)">Lesson complete!</div>
      <div class="stats3" style="width:100%">
        <div class="sc" style="--c:var(--gold)"><div class="l">Total XP</div><div class="v">${ic('bolt', 20)}${r.xp}</div></div>
        <div class="sc" style="--c:var(--good)"><div class="l">${r.acc === 100 ? 'Perfect' : 'Accuracy'}</div><div class="v">${ic('target', 20)}${r.acc}%</div></div>
        <div class="sc" style="--c:var(--gem)"><div class="l">Time</div><div class="v">${ic('clock', 20)}${mm}:${ss}</div></div>
      </div>
    </div><div class="foot" style="border:0"><button class="b3" id="go">Continue</button></div>`;
  $('#go').onclick = () => r.newDay ? go(streakScreen) : go(learn);
}
function streakScreen() {
  sfx.win();
  app.innerHTML = `<div class="scroll col center pad" style="justify-content:center;gap:16px">
      <div class="pop-in">${ic('flame', 120, 'var(--fire)')}</div>
      <div style="font-size:72px;font-weight:900;line-height:1;color:var(--fire)">${streak()}</div>
      <div class="h2" style="color:var(--fire)">day streak!</div>
      <div class="card" style="width:100%">${weekRow()}<div class="mute" style="font-weight:700;margin-top:12px;text-align:center">Come back tomorrow to keep it going.</div></div>
    </div><div class="foot" style="border:0"><button class="b3" id="go" style="background:var(--fire);box-shadow:0 4px 0 #d96d06">Continue</button></div>`;
  $('#go').onclick = () => go(learn);
}
function outOfHearts() {
  go(() => {
    app.innerHTML = `<div class="scroll col center pad" style="justify-content:center;gap:16px">
        ${mascot('sad', 140)}<div class="h1">You ran out of hearts</div>
        <div class="mute" style="font-weight:700;max-width:320px">Hearts refill over time. In this prototype you can refill them now.</div>
      </div><div class="foot" style="border:0"><button class="b3 gold" id="r">${S.gems >= 50 ? 'Refill for 50 gems' : 'Refill (demo)'}</button><button class="b3 text" id="n">No thanks</button></div>`;
    $('#r').onclick = () => { if (S.gems >= 50) S.gems -= 50; S.hearts = 5; save(); go(learn); toast('Hearts refilled'); };
    $('#n').onclick = () => go(learn);
  });
}

/* ================= battle ================= */
function battle() {
  const kid = S.track === 'explorer';
  app.innerHTML = `${topbar()}<div class="scroll pad col" style="padding-top:16px;padding-bottom:24px">
    <div class="card" style="background:var(--pri);border:0;color:#fff;box-shadow:0 5px 0 var(--pri-d);display:flex;gap:12px;align-items:center">
      <div style="flex:1">
        <div style="font-size:12px;font-weight:900;letter-spacing:.08em;opacity:.85">${kid ? 'PRACTICE MODE' : `RATING ${fmt(S.rating)}`}</div>
        <div class="h2" style="margin:2px 0 4px">${kid ? 'Battle a friendly bot' : '1v1 code battle'}</div>
        <div style="font-weight:700;opacity:.92;font-size:14px">${kid ? 'Race a bot through 3 puzzles.' : disguiseOn() ? 'Race another player through 3 puzzles. Win to climb the ranks.' : "Race another player through 3 puzzles. If no one's free in 15 seconds, you can play a bot."}</div>
        <button class="b3 white" id="qm" style="margin-top:12px">${kid ? 'Play a bot' : 'Quick match'}</button>
      </div>
      <div style="flex:none">${mascot('cheer', 84)}</div>
    </div>
    <div class="h3">Arcade</div>
    <div class="arc">
      <button class="press arcard" id="g-swipe" style="--c:#e9e3ff"><div class="art"><div class="minicard" style="transform:rotate(-10deg) translate(-16px,4px);color:var(--bad)">${ic('x', 26)}</div><div class="minicard" style="transform:rotate(9deg) translate(16px,-2px);color:var(--good)">${ic('check', 28)}</div></div><div class="tx"><b>Swipe Rush</b><span>True or false? 60 seconds</span><span class="tag pri" style="margin-top:6px;align-self:flex-start">BEST ${S.best[bestKey('swipe')] || 0}</span></div></button>
      <button class="press arcard" id="g-bug" style="--c:#ffe4de"><div class="art">${mascot('happy', 84)}</div><div class="tx"><b>Bug Hunt</b><span>Find and fix 5 bugs</span><span class="tag" style="margin-top:6px;align-self:flex-start;background:var(--bad-l);color:var(--bad-d)">BEST ${S.best[bestKey('bug')] || 0}/5</span></div></button>
    </div>
    <div class="row between"><div class="h3">Practice with a bot</div><span class="tag">UNRANKED</span></div>
    <div class="botcards">${TRACK_BOTS[S.track].map(k => { const B = BOTS[k]; return `<button class="press botcard" data-b="${k}">${monster('happy', 76, B)}<b>${B.name}</b><span>${B.level} · ~${fmt(S.rating + B.delta)}</span></button>`; }).join('')}</div>
    <button class="press li" id="fr" style="padding:12px 14px;border-top-width:2px"><span class="av" style="background:var(--gem)">${ic('user', 24)}</span><span style="flex:1"><b style="font-size:16px">Challenge a friend</b><div class="mute small" style="font-weight:700">Send a puzzle and race their time</div></span><span class="tag pri">SOON</span></button>
    <div class="h3">Recent battles</div>
    <div>${S.history.length ? S.history.slice(-5).reverse().map(m => { const w = m.me > m.them, d = m.me === m.them; return `<div class="li"><span class="av" style="background:${w ? 'var(--good)' : d ? 'var(--mute)' : 'var(--bad)'}">${w ? 'W' : d ? 'D' : 'L'}</span><span style="flex:1"><b>${esc(m.opp)}</b> ${m.bot ? '<span class="tag">BOT</span>' : ''}${m.ranked ? `<span class="tag pri">RANKED ${m.delta >= 0 ? '+' : ''}${m.delta}</span>` : ''}<div class="mute small" style="font-weight:700">${m.when === day() ? 'Today' : esc(m.when)}</div></span><b style="font-size:18px">${m.me}–${m.them}</b></div>`; }).join('') : '<div class="mute">No battles yet.</div>'}</div>
  </div>${nav('battle')}`;
  bindNav();
  $('#qm').onclick = () => kid ? go(vsIntro, 'easy') : go(matchmaking);
  $$('[data-b]').forEach(b => b.onclick = () => go(vsIntro, b.dataset.b));
  $('#fr').onclick = () => toast('Friend challenges are coming soon');
  $('#g-swipe').onclick = () => go(swipeRush);
  $('#g-bug').onclick = () => go(bugHunt);
}
const recBot = () => TRACK_BOTS[S.track][Math.min(1, TRACK_BOTS[S.track].length - 1)];
// Quick match: with MATCH.disguisedBots on (Builder and Pro only), a bot is presented as a ranked human opponent.
const disguiseOn = () => MATCH.disguisedBots && S.track !== 'explorer';
function makeOpponent() {
  const [name, city] = pick(PLAYERS);
  const list = TRACK_BOTS[S.track];
  const botKey = pick([...list, list[Math.min(1, list.length - 1)]]); // lean towards the middle level
  return { name, city, rating: S.rating + Math.round(rnd(-70, 70)), color: pick(AV_COLORS), botKey, streak: Math.round(rnd(2, 40)) };
}
const first = n => n.split(' ')[0];
const avatar = (o, size) => `<span class="av" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px;background:${o.color}">${esc(o.name[0])}</span>`;
function matchmaking() {
  let sec = 0, offerAt = 15, closeSheet = null, found = false; const rec = recBot(), B = BOTS[rec];
  const findAt = disguiseOn() ? Math.round(rnd(MATCH.findAfter[0], MATCH.findAfter[1])) : Infinity;
  app.innerHTML = `<div class="lhead"><button class="xbtn" id="x">${ic('x', 26)}</button></div>
    <div class="scroll col center pad" style="justify-content:center;gap:18px">
      <div class="vs" style="width:100%;max-width:340px">
        <div class="col center" style="gap:6px">${mascot('happy', 84)}<b>You</b></div>
        <div class="h2" style="color:var(--mute)">VS</div>
        <div class="col center" style="gap:6px" id="oppSlot"><div class="pulse" style="width:84px;height:92px;border-radius:24px;border:3px dashed var(--line-d);display:grid;place-items:center;font-size:36px;font-weight:900;color:var(--line-d)">?</div><b class="mute">Searching</b></div>
      </div>
      <div class="h2" id="mmTitle">Finding an opponent…</div>
      <div class="mute" style="font-weight:700" id="mmSub">${TRACKS[S.track].name} · rating ${fmt(S.rating - 100)}–${fmt(S.rating + 100)}</div>
      <div class="tag" style="font-size:15px;padding:6px 12px" id="sec">0:00</div>
    </div>`;
  let goT = null;
  const iv = setInterval(() => {
    if (found) return;
    sec++; const s = $('#sec'); if (s) s.textContent = `0:${String(sec).padStart(2, '0')}`;
    if (sec >= findAt) {
      found = true; clearInterval(iv);
      const o = makeOpponent();
      sfx.good(); buzz([20, 40, 20]);
      $('#oppSlot').innerHTML = `<div class="pop-in">${avatar(o, 84)}</div><b>${esc(o.name)}</b>`;
      $('#mmTitle').textContent = 'Opponent found!';
      $('#mmSub').textContent = `${o.name} · rating ${fmt(o.rating)} · ${o.city}`;
      $('#sec').textContent = 'Ranked';
      goT = setTimeout(() => go(vsIntro, o.botKey, o), 1400);
      return;
    }
    if (sec >= offerAt && !closeSheet) {
      buzz(20);
      closeSheet = sheet(`<div class="say">${monster('happy', 76, B)}<div class="bubble">No one's free right now. I'm ${esc(B.name)} — want to race me instead?</div></div>
        <div class="card row"><div style="flex:1"><b style="font-size:16px">${B.name}</b> <span class="tag">BOT</span> <span class="tag pri">${B.level.toUpperCase()}</span><div class="mute small" style="font-weight:700">About ${fmt(S.rating + B.delta)} · solves in ~${B.t[0]}–${B.t[1]} s · won't change your rating</div></div></div>
        <button class="b3" data-p>Play ${B.name}</button><button class="b3 ghost" data-w>Keep searching</button>`,
        (b, c) => { $('[data-p]', b).onclick = () => { c(); go(vsIntro, rec); }; $('[data-w]', b).onclick = () => { c(); closeSheet = null; offerAt = sec + 15; }; });
    }
  }, 1000);
  cleanup = () => { clearInterval(iv); clearTimeout(goT); $$('.sheet-bg').forEach(e => e.remove()); };
  $('#x').onclick = () => go(battle);
}
function vsIntro(botKey, opp) {
  const B = BOTS[botKey];
  const right = opp
    ? `<div class="col center" style="gap:6px">${avatar(opp, 104)}<b style="font-size:17px">${esc(opp.name)}</b><span class="tag" style="background:rgba(255,255,255,.2);color:#fff">RATING ${fmt(opp.rating)}</span><span style="font-weight:700;opacity:.85;font-size:13px">${esc(opp.city)} · ${opp.streak}-day streak</span></div>`
    : `<div class="col center" style="gap:6px">${monster('happy', 110, B)}<b style="font-size:17px">${B.name}</b><span class="tag" style="background:rgba(255,255,255,.2);color:#fff">${B.level.toUpperCase()} BOT</span><span style="font-weight:700;opacity:.85;font-size:13px;max-width:150px;text-align:center">${esc(B.bio)}</span></div>`;
  app.innerHTML = `<div class="scroll col center pad" style="justify-content:center;gap:20px;background:var(--pri);color:#fff">
    <div class="vs pop-in" style="width:100%;max-width:360px">
      <div class="col center" style="gap:6px">${mascot('cheer', 96)}<b style="font-size:17px">You</b><span class="tag" style="background:rgba(255,255,255,.2);color:#fff">RATING ${fmt(S.rating)}</span></div>
      <div style="font-size:40px;font-weight:900">VS</div>
      ${right}
    </div>
    <div style="font-weight:800;opacity:.9">${opp ? 'Ranked · ' : ''}3 rounds · first to solve wins the round</div>
  </div>`;
  const t = setTimeout(() => go(duel, botKey, opp), 1900);
  cleanup = () => clearTimeout(t);
}
function duel(botKey, opp) {
  const B = BOTS[botKey];
  const oName = opp ? first(opp.name) : B.name;
  const rounds = shuffle(allEx()).slice(0, 3);
  const res = [], log = []; let r = 0, left = 90, myTime = 0, t0 = 0, botT = null, tick = null, locked = false, ctl, wrong = 0;
  app.innerHTML = `<div style="padding:max(12px,env(safe-area-inset-top)) var(--gx) 10px;display:flex;flex-direction:column;gap:10px;border-bottom:2px solid var(--line)">
      <div class="vs">
        <div class="row">${mascot('happy', 40)}<div><b>You</b><div class="pips" id="pm"></div></div></div>
        <div class="col center" style="gap:4px"><div class="h2" id="score">0–0</div><div class="clockp" id="clockp">${ic('clock', 16)}<span id="clock">1:30</span></div></div>
        <div class="row" style="justify-content:flex-end;text-align:right"><div><b>${esc(oName)}</b> ${opp ? '' : '<span class="tag">BOT</span>'}<div class="pips" id="pb2" style="justify-content:flex-end"></div></div>${opp ? avatar(opp, 40) : monster('happy', 40, B)}</div>
      </div>
      <div class="timer"><i id="tm" style="width:100%"></i></div>
      <div class="row between"><div class="mute small" id="st" style="font-weight:800">${esc(oName)} is solving…</div><button class="mute small" id="quit" style="font-weight:800">Leave</button></div>
    </div>
    <div class="scroll" id="body"></div><div class="foot" id="foot"></div>`;
  const body = $('#body'), foot = $('#foot');
  const pips = who => rounds.map((_, i) => `<i class="${res[i] === who ? who : ''}"></i>`).join('');
  const hud = () => { $('#pm').innerHTML = pips('me'); $('#pb2').innerHTML = pips('bot'); $('#score').textContent = `${res.filter(x => x === 'me').length}–${res.filter(x => x === 'bot').length}`; };
  const end = who => {
    if (locked) return; locked = true; clearTimeout(botT); clearInterval(tick);
    res[r] = who; hud();
    const secs = (Date.now() - t0) / 1000; myTime += secs;
    log.push({ ex: rounds[r], who, secs, wrong });
    foot.className = `foot ${who === 'me' ? 'good' : 'bad'}`;
    foot.innerHTML = `<div class="fmsg"><span class="ic">${ic(who === 'me' ? 'check' : 'x', 24, who === 'me' ? 'var(--good)' : 'var(--bad)')}</span><div><div class="t">${who === 'me' ? `Round ${r + 1} is yours!` : who === 'bot' ? `${esc(oName)} solved it first` : "Time's up"}</div><div class="sub">${who === 'me' ? `Solved in ${Math.round(secs)} s` : 'On to the next round'}</div></div></div>`;
    who === 'me' ? (sfx.good(), buzz([15, 30, 15])) : (sfx.bad(), buzz(80));
    const meW = res.filter(x => x === 'me').length, bW = res.filter(x => x === 'bot').length;
    setTimeout(() => { if (r === 2 || meW === 2 || bW === 2) return finish(); r++; start(); }, 1600);
  };
  const say2 = m => { const s = $('#st'); if (s && !locked) s.textContent = m; };
  const scheduleBot = () => {
    // a disguised opponent gets more human-like pacing: wider spread and the odd slow round
    const base = rnd(B.t[0], B.t[1]) * (opp ? rnd(0.85, 1.4) : 1);
    if (opp && base > 20) setTimeout(() => say2(`${oName} is thinking…`), base * 450);
    botT = setTimeout(() => {
      if (Math.random() < B.miss) { say2(`${oName} submitted a wrong answer!`); botT = setTimeout(() => end('bot'), rnd(8, 14) * 1000); setTimeout(() => say2(`${oName} is trying again…`), 1800); }
      else end('bot');
    }, base * 1000);
  };
  const showCheck = () => {
    foot.className = 'foot'; foot.innerHTML = `<button class="b3 good" id="chk" disabled>Submit</button>`;
    $('#chk').onclick = async () => {
      $('#chk').disabled = true; const ok = await ctl.check();
      if (locked) return;
      if (ok) return end('me');
      wrong++; sfx.bad(); buzz(80);
      foot.className = 'foot bad';
      foot.innerHTML = `<div class="fmsg"><span class="ic">${ic('x', 22, 'var(--bad)')}</span><div><div class="t">Not quite</div><div class="sub">The clock is still running. Try again!</div></div></div><button class="b3 bad" id="again">Try again</button>`;
      $('#again').onclick = () => { showCheck(); ctl = mount(body, rounds[r], ok => { const c = $('#chk'); if (c) c.disabled = !ok; }); };
    };
  };
  const start = () => {
    locked = false; left = 90; t0 = Date.now(); wrong = 0; hud(); body.scrollTop = 0;
    $('#clockp').classList.remove('warn', 'danger');
    $('#st').textContent = `Round ${r + 1} of 3 · ${oName} is solving…`;
    $('#tm').style.width = '100%'; $('#clock').textContent = '1:30';
    showCheck();
    ctl = mount(body, rounds[r], ok => { const c = $('#chk'); if (c) c.disabled = !ok; });
    tick = setInterval(() => {
      left--; $('#tm').style.width = `${left / 90 * 100}%`; $('#clock').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      const cp = $('#clockp'); cp.classList.toggle('warn', left <= 20 && left > 10); cp.classList.toggle('danger', left <= 10);
      if (left <= 5 && left > 0) tone([[880, .05, 'sine', .05]]);
      if (left <= 0) end('draw');
    }, 1000);
    scheduleBot();
  };
  const finish = () => {
    const me = res.filter(x => x === 'me').length, them = res.filter(x => x === 'bot').length;
    const xp = 5 + me * 5 + (opp ? 5 : 0); addXp(xp); if (me > them) today().wins++;
    const newDay = markToday();
    let delta = 0;
    if (opp) { delta = me > them ? Math.round(rnd(12, 18)) : me < them ? -Math.round(rnd(9, 14)) : 0; S.rating += delta; }
    // `ai` is an internal flag only (never shown in the UI) so analytics can tell these matches apart
    S.history.push(opp ? { opp: opp.name, bot: false, ranked: true, ai: true, delta, me, them, when: day() } : { opp: B.name, bot: true, me, them, when: day() });
    save();
    go(result, { botKey, opp, delta, me, them, xp, time: myTime, rounds, res, newDay, log, oName });
  };
  cleanup = () => { clearTimeout(botT); clearInterval(tick); };
  $('#quit').onclick = () => sheet(`<div class="col center">${mascot('sad', 80)}<div class="h2">Leave the battle?</div><div class="mute" style="font-weight:700">${opp ? 'Leaving a ranked match counts as a loss.' : "This match won't count."}</div></div><button class="b3" data-k>Keep playing</button><button class="b3 text" data-e style="color:var(--bad)">Leave</button>`,
    (b, c) => { $('[data-k]', b).onclick = c; $('[data-e]', b).onclick = () => { c(); if (opp) { S.rating -= 12; S.history.push({ opp: opp.name, bot: false, ranked: true, ai: true, delta: -12, me: 0, them: 2, when: day() }); save(); } go(battle); }; });
  start();
}

/* ----- post-match report: round breakdown, strong points, weak points ----- */
const SKILL = { slot: 'Writing code', choice: 'Reading code', order: 'Code structure', bug: 'Debugging', grid: 'Planning steps' };
function matchReport(m) {
  const log = m.log || [], who = m.oName || 'Opponent';
  if (!log.length) return '';
  const strong = [], weak = [];
  log.forEach((L, i) => {
    const t = Math.round(L.secs), topic = `${L.ex._unit} · ${SKILL[L.ex.type]}`, tries = L.wrong;
    if (L.who === 'me') {
      if (tries >= 2) weak.push({ topic, ui: L.ex._ui, why: `Round ${i + 1}: you won, but it took ${tries + 1} tries` });
      else strong.push({ topic, why: `Round ${i + 1}: solved in ${t} s${tries ? ' after one retry' : ' on the first try'}${t <= 20 ? ' (fast!)' : ''}` });
    } else if (L.who === 'bot') weak.push({ topic, ui: L.ex._ui, why: `Round ${i + 1}: ${who} solved it first in ${t} s${tries ? ` · you had ${tries} wrong ${tries > 1 ? 'tries' : 'try'}` : ''}` });
    else weak.push({ topic, ui: L.ex._ui, why: `Round ${i + 1}: nobody solved it in 90 s` });
  });
  const mine = log.filter(L => L.who === 'me'), theirs = log.filter(L => L.who === 'bot');
  const avg = a => a.length ? Math.round(a.reduce((x, L) => x + L.secs, 0) / a.length) : null;
  const firstTry = log.filter(L => L.who === 'me' && !L.wrong).length;
  const totalWrong = log.reduce((x, L) => x + L.wrong, 0);
  const tip = weak.length ? weak[0] : null;
  const unitName = tip ? units()[tip.ui]?.title : '';
  const row = (L, i) => `<div class="rrow"><span class="rn">${i + 1}</span><div style="flex:1;min-width:0"><b>${esc(L.ex._unit)}</b><div class="mute small" style="font-weight:700">${SKILL[L.ex.type]}</div></div><span class="mono small" style="font-weight:700">${Math.round(L.secs)} s</span><span class="rp ${L.who === 'me' ? 'w' : L.who === 'bot' ? 'l' : 'd'}">${L.who === 'me' ? 'You' : L.who === 'bot' ? esc(who) : 'Draw'}</span></div>`;
  return `<div class="card col" style="gap:14px">
    <div class="h3">Match report</div>
    <div class="sgrid">
      <div class="sbox">${ic('clock', 26, 'var(--gem)')}<div><b>${avg(mine) != null ? avg(mine) + ' s' : '–'}</b><span>Your avg solve</span></div></div>
      <div class="sbox">${ic('clock', 26, 'var(--bad)')}<div><b>${avg(theirs) != null ? avg(theirs) + ' s' : '–'}</b><span>${esc(who)}'s avg</span></div></div>
      <div class="sbox">${ic('target', 26, 'var(--good)')}<div><b>${firstTry}/${log.length}</b><span>First-try solves</span></div></div>
      <div class="sbox">${ic('x', 22, 'var(--bad)')}<div><b>${totalWrong}</b><span>Wrong submits</span></div></div>
    </div>
    <div class="col" style="gap:0">${log.map(row).join('')}</div>
    <div class="rep good"><div class="rh">${ic('check', 18)} Strong points</div>${strong.length ? strong.map(s => `<div class="ri"><b>${esc(s.topic)}</b><span>${esc(s.why)}</span></div>`).join('') : '<div class="ri"><span>No round won yet. Keep going, every match helps.</span></div>'}</div>
    <div class="rep bad"><div class="rh">${ic('target', 18)} Work on</div>${weak.length ? weak.map(s => `<div class="ri"><b>${esc(s.topic)}</b><span>${esc(s.why)}</span></div>`).join('') : '<div class="ri"><span>No weak spots this match. Try a harder opponent!</span></div>'}</div>
    ${tip ? `<button class="b3 ghost" id="prac" data-ui="${tip.ui}">Practice ${esc(unitName)}</button>` : ''}
  </div>`;
}
function result(m) {
  const B = BOTS[m.botKey], o = m.opp; const won = m.me > m.them, draw = m.me === m.them;
  won ? sfx.win() : sfx.bad();
  const alt = m.rounds.find(e => e.alt);
  const mm = Math.floor(m.time / 60), ss = String(Math.round(m.time % 60)).padStart(2, '0');
  const d = m.delta || 0;
  app.innerHTML = `<div class="scroll col pad" style="padding-top:28px;padding-bottom:16px;gap:16px">
      <div class="col center" style="gap:8px"><div class="pop-in">${won ? mascot('cheer', 120) : mascot('sad', 120)}</div>
        <div class="h1" style="color:${won ? 'var(--gold-d)' : draw ? 'var(--ink)' : 'var(--bad)'}">${won ? 'You won!' : draw ? "It's a draw" : 'So close!'}</div>
        <div class="mute" style="font-weight:800">${m.me}–${m.them} vs ${esc(o ? o.name : B.name)} · ${o ? 'ranked match' : 'practice match, unranked'}</div></div>
      <div class="stats3">
        ${o ? `<div class="sc" style="--c:${d >= 0 ? 'var(--good)' : 'var(--bad)'}"><div class="l">Rating</div><div class="v">${d >= 0 ? '+' : ''}${d}</div></div>` : `<div class="sc" style="--c:var(--good)"><div class="l">Rounds</div><div class="v">${m.me}/${m.res.length}</div></div>`}
        <div class="sc" style="--c:var(--gold)"><div class="l">XP</div><div class="v">${ic('bolt', 20)}+${m.xp}</div></div>
        <div class="sc" style="--c:var(--gem)"><div class="l">Time</div><div class="v">${ic('clock', 20)}${mm}:${ss}</div></div>
      </div>
      ${o ? `<div class="card row">${ic('shield', 30, 'var(--pri)')}<div style="flex:1"><b>New rating: ${fmt(S.rating)}</b><div class="mute small" style="font-weight:700">${d > 0 ? 'Nice climb. Keep the streak going!' : d < 0 ? 'Shake it off and queue again.' : 'Even match.'}</div></div></div>` : ''}
      ${matchReport(m)}
      ${alt ? `<div class="card col" style="gap:8px"><div class="h3">Another way to solve it</div>${codeBlock([alt.alt])}<div class="mute small" style="font-weight:700">A shorter answer using a Python built-in.</div></div>` : ''}
    </div>
    <div class="foot" style="border:0">${o ? '<button class="b3" id="h">Play again</button>' : `${S.track === 'explorer' ? '' : '<button class="b3" id="h">Quick match</button>'}<button class="b3 ghost" id="re">Rematch</button>`}<button class="b3 text" id="bk">Back to Battle</button></div>`;
  if ($('#h')) $('#h').onclick = () => go(matchmaking);
  if ($('#re')) $('#re').onclick = () => go(vsIntro, m.botKey);
  if ($('#prac')) $('#prac').onclick = () => go(lesson, +$('#prac').dataset.ui, 0);
  $('#bk').onclick = () => m.newDay ? go(streakScreen) : (S.tab = 'battle', go(battle));
}

/* ================= arcade + boss games ================= */
const bestKey = g => `${S.track}:${g}`;
function arcadeResult(o) {
  sfx.win();
  const prev = S.best[bestKey(o.game)] || 0, isBest = o.score > prev;
  if (isBest) S.best[bestKey(o.game)] = o.score;
  addXp(o.xp); const newDay = markToday(); save();
  app.innerHTML = `<div class="scroll col pad center" style="justify-content:center;gap:16px">
      <div class="pop-in">${mascot(o.score > 0 ? 'cheer' : 'sad', 130)}</div>
      <div class="h1" style="color:var(--gold-d)">${isBest ? 'New best!' : esc(o.title)}</div>
      <div class="mute" style="font-weight:800">${esc(o.sub)}</div>
      <div class="stats3" style="width:100%">${o.stats.map(([l, v, c]) => `<div class="sc" style="--c:${c}"><div class="l">${l}</div><div class="v">${v}</div></div>`).join('')}</div>
      <div class="mute small" style="font-weight:800">Best: ${Math.max(prev, o.score)}${o.of ? ` / ${o.of}` : ''}</div>
    </div>
    <div class="foot" style="border:0"><button class="b3" id="again">Play again</button><button class="b3 text" id="done">Done</button></div>`;
  $('#again').onclick = () => go(o.again);
  $('#done').onclick = () => newDay ? go(streakScreen) : (S.tab = 'battle', go(battle));
}

/* ----- Swipe Rush ----- */
function swipeRush() {
  const pool = SWIPE[S.track]; let deck = shuffle(pool);
  let time = 60, score = 0, combo = 0, bestCombo = 0, answered = 0, right = 0, over = false, busy = false;
  const isCode = s => S.track !== 'explorer' && /[=()\[\]"*%]/.test(s);
  app.innerHTML = `<div class="lhead"><button class="xbtn" id="x">${ic('x', 26)}</button><div class="bar"><i id="tb" style="width:100%;background:var(--gold)"></i></div><b id="sc" style="font-size:20px;min-width:34px;text-align:right">0</b></div>
    <div class="row pad between" style="padding-top:2px"><span class="mute small" style="font-weight:800" id="tl">60 s</span><span class="tag pri" id="cb" style="visibility:hidden">COMBO ×2</span></div>
    <div class="deck" id="deck"></div>
    <div class="why" id="why">Swipe right for true, left for false.</div>
    <div class="swbtns" style="padding:14px 0 max(18px,env(safe-area-inset-bottom))"><button class="rb f" id="bf" aria-label="False">${ic('x', 34)}</button><button class="rb t" id="bt" aria-label="True">${ic('check', 38)}</button></div>`;
  const deckEl = $('#deck');
  const next = () => { if (!deck.length) deck = shuffle(pool); return deck.pop(); };
  let cur = next(), upcoming = next();
  const card = (it, back) => `<div class="scard ${back ? 'back' : ''}"><span class="stamp t">TRUE</span><span class="stamp f">FALSE</span><div class="q">True or false?</div><div class="stmt ${isCode(it[0]) ? '' : 'prose'}">${isCode(it[0]) ? hl(it[0]) : esc(it[0])}</div></div>`;
  const render = () => {
    deckEl.innerHTML = card(upcoming, true) + card(cur, false);
    const top = deckEl.lastElementChild; let sx = 0, dx = 0, drag = false;
    top.onpointerdown = e => { if (over || busy) return; drag = true; sx = e.clientX; dx = 0; top.setPointerCapture(e.pointerId); top.style.transition = 'none'; };
    top.onpointermove = e => { if (!drag) return; dx = e.clientX - sx; top.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; $('.stamp.t', top).style.opacity = Math.max(0, dx / 90); $('.stamp.f', top).style.opacity = Math.max(0, -dx / 90); };
    top.onpointerup = top.onpointercancel = () => { if (!drag) return; drag = false; top.style.transition = ''; if (Math.abs(dx) > 90) answer(dx > 0); else { top.style.transform = ''; $$('.stamp', top).forEach(s => s.style.opacity = 0); } };
  };
  const flash = good => { const f = document.createElement('div'); f.className = `flash ${good ? 'g' : ''}`; app.appendChild(f); setTimeout(() => f.remove(), 400); };
  const answer = val => {
    if (over || busy) return; busy = true;
    const top = deckEl.lastElementChild, ok = val === cur[1];
    answered++;
    top.style.transform = `translateX(${val ? 520 : -520}px) rotate(${val ? 24 : -24}deg)`; top.style.opacity = '0';
    if (ok) { right++; combo++; bestCombo = Math.max(bestCombo, combo); score += 1 + Math.floor(combo / 5); sfx.good(); buzz(12); flash(true); }
    else { combo = 0; time = Math.max(0, time - 3); sfx.bad(); buzz(70); flash(false); }
    $('#sc').textContent = score;
    const cb = $('#cb'); cb.style.visibility = combo >= 5 ? 'visible' : 'hidden'; cb.textContent = `COMBO ×${1 + Math.floor(combo / 5)}`;
    const w = $('#why'); w.className = `why ${ok ? 'good' : 'bad'}`;
    w.textContent = `${ok ? 'Correct' : 'Wrong, −3 s'}: “${cur[0]}” is ${cur[1] ? 'true' : 'false'}. ${cur[2]}`;
    setTimeout(() => { cur = upcoming; upcoming = next(); busy = false; if (!over) render(); }, 230);
  };
  $('#bt').onclick = () => answer(true); $('#bf').onclick = () => answer(false);
  const key = e => { if (e.key === 'ArrowRight') answer(true); if (e.key === 'ArrowLeft') answer(false); };
  document.addEventListener('keydown', key);
  const iv = setInterval(() => {
    time--; $('#tb').style.width = `${time / 60 * 100}%`; $('#tl').textContent = `${Math.max(0, time)} s`;
    if (time <= 0) { over = true; clearInterval(iv); finish(); }
  }, 1000);
  const finish = () => arcadeResult({ game: 'swipe', again: swipeRush, score, title: "Time's up!", sub: `${right} of ${answered} correct · best combo ${bestCombo}`, xp: Math.min(40, score * 2),
    stats: [['Score', score, 'var(--pri)'], ['Accuracy', `${answered ? Math.round(right / answered * 100) : 0}%`, 'var(--good)'], ['XP', `+${Math.min(40, score * 2)}`, 'var(--gold)']] });
  cleanup = () => { clearInterval(iv); document.removeEventListener('keydown', key); };
  $('#x').onclick = () => go(battle);
  render();
}

/* ----- Bug exercise (inside lessons): tap the buggy line ----- */
function bugLines(ex, sel, marks) {
  return `<div class="blines">${ex.code.map((l, i) => `<button class="bl ${i === sel ? 'sel' : ''} ${marks && marks[i] ? marks[i] : ''}" data-bl="${i}"><span class="n">${i + 1}</span>${ex.plain ? esc(l) : hl(l)}</button>`).join('')}</div>`;
}
function mBug(el, ex, ready, head) {
  let sel = null, marks = null;
  const draw = () => {
    el.innerHTML = `<div class="ex">${head}${bugLines(ex, sel, marks)}<div class="mute small" style="font-weight:800;text-align:center">Tap the line with the bug</div></div>`;
    $$('[data-bl]', el).forEach(b => b.onclick = () => { if (marks) return; sel = +b.dataset.bl; sfx.tap(); buzz(6); draw(); });
    ready(sel != null);
  };
  draw();
  return {
    async check() { marks = {}; marks[ex.bug] = 'right'; if (sel !== ex.bug) marks[sel] = 'wrong'; draw(); return sel === ex.bug; },
    reveal: () => `Line ${ex.bug + 1} should be:<pre>${esc(ex.fix.trim())}</pre><div class="sub">${esc(ex.why)}</div>`,
  };
}

/* ----- Bug Hunt arcade: 5 bugs, 120 s, find the line then pick the fix ----- */
function bugHunt() {
  const list = shuffle(BUGS[S.track]).slice(0, 5);
  let i = 0, time = 120, squashed = 0, over = false, stage = 'line', marks = null, sel = null, fixes = [];
  app.innerHTML = `<div class="lhead"><button class="xbtn" id="x">${ic('x', 26)}</button><div class="bar"><i id="tb" style="width:100%;background:var(--bad)"></i></div><b id="tl" style="min-width:44px;text-align:right">2:00</b></div>
    <div class="scroll" id="body"></div><div class="foot" id="foot"></div>`;
  const body = $('#body'), foot = $('#foot');
  const penalty = msg => { time = Math.max(0, time - 5); sfx.bad(); buzz(70); toast(msg); };
  const draw = () => {
    const ex = list[i];
    body.innerHTML = `<div class="ex">
      <div class="row between"><h2 class="ex-h">${stage === 'line' ? 'Find the bug' : 'Pick the fix'}</h2><span class="tag pri">BUG ${i + 1} OF ${list.length}</span></div>
      ${say(ex.say)}
      ${bugLines(ex, sel, marks)}
      ${stage === 'fix' ? `<div class="opts">${fixes.map((f, k) => `<button class="tile fixt" data-f="${k}" style="white-space:pre;font-size:13.5px">${ex.plain ? esc(f.trim()) : hl(f.trim())}</button>`).join('')}</div>` : '<div class="mute small" style="font-weight:800;text-align:center">Tap the line with the bug · wrong taps cost 5 s</div>'}
    </div>`;
    foot.className = 'foot'; foot.innerHTML = `<div class="row between"><b>${ic('check', 20, 'var(--good)')}</b><span style="flex:1;font-weight:900">${squashed} squashed</span><button class="b3 text" id="skip" style="width:auto;padding:6px 10px">Skip</button></div>`;
    $('#skip').onclick = () => { if (!over) nextBug(); };
    $$('[data-bl]', body).forEach(b => b.onclick = () => {
      if (over || stage !== 'line') return;
      const k = +b.dataset.bl;
      if (k === ex.bug) { sfx.good(); buzz(12); sel = k; marks = { [k]: 'sel' }; stage = 'fix'; fixes = shuffle([ex.fix, ...ex.opts]); draw(); }
      else { marks = { [k]: 'wrong' }; draw(); $(`[data-bl="${k}"]`, body).classList.add('shake'); penalty('Not that line · −5 s'); setTimeout(() => { if (stage === 'line' && !over) { marks = null; draw(); } }, 500); }
    });
    $$('[data-f]', body).forEach(b => b.onclick = () => {
      if (over) return;
      if (fixes[+b.dataset.f] === ex.fix) {
        squashed++; sfx.good(); buzz([15, 30, 15]); marks = { [ex.bug]: 'right' };
        b.classList.add('right');
        foot.className = 'foot good';
        foot.innerHTML = `<div class="fmsg"><span class="ic">${ic('check', 26, 'var(--good)')}</span><div><div class="t">Bug squashed!</div><div class="sub">${esc(ex.why)}</div></div></div><button class="b3 good" id="nx">${i + 1 < list.length ? 'Next bug' : 'Finish'}</button>`;
        $$('.bl', body).forEach(x => x.classList.remove('sel')); $(`[data-bl="${ex.bug}"]`, body).classList.add('right');
        $('#nx').onclick = nextBug;
      } else { b.classList.add('wrong', 'shake'); penalty('Wrong fix · −5 s'); }
    });
  };
  const nextBug = () => { i++; stage = 'line'; marks = null; sel = null; if (i >= list.length) return end(); body.scrollTop = 0; draw(); };
  const iv = setInterval(() => { time--; $('#tb').style.width = `${time / 120 * 100}%`; $('#tl').textContent = `${Math.floor(Math.max(0, time) / 60)}:${String(Math.max(0, time) % 60).padStart(2, '0')}`; if (time <= 0) end(); }, 1000);
  const end = () => {
    if (over) return; over = true; clearInterval(iv);
    const xp = squashed * 5 + (squashed === list.length ? Math.round(time / 10) : 0);
    arcadeResult({ game: 'bug', again: bugHunt, score: squashed, of: list.length, title: squashed ? 'Nice hunting!' : 'The bugs got away', sub: `${squashed} of ${list.length} bugs squashed${time > 0 && squashed === list.length ? ` with ${time} s to spare` : ''}`, xp,
      stats: [['Squashed', `${squashed}/${list.length}`, 'var(--bad)'], ['Time left', `${Math.max(0, time)} s`, 'var(--gem)'], ['XP', `+${xp}`, 'var(--gold)']] });
  };
  cleanup = () => clearInterval(iv);
  $('#x').onclick = () => go(battle);
  draw();
}

/* ----- Boss battle at the end of each unit ----- */
function bossFight(ui) {
  const key = BOSS_FOR[S.track][ui] || 'medium', B = BOTS[key];
  const id = `${S.track}:chest:${ui}`, firstWin = !S.chests[id];
  let pool = shuffle(units()[ui].lessons.flatMap(l => l.ex));
  let hp = 100, hearts = 3, dealt = 0, atk = 25, ctl, t0, atkT, locked = false, ended = false;
  app.innerHTML = `<div class="lhead"><button class="xbtn" id="x">${ic('x', 26)}</button><div style="flex:1;font-weight:900;text-align:center">Boss battle</div><div class="row" style="gap:2px" id="mh"></div></div>
    <div class="arena" id="arena">
      <div id="mon">${monster('happy', 104, B)}</div>
      <div class="row" style="gap:8px;width:min(100%,320px)"><b>${B.name}</b><span class="tag" style="background:var(--bad-l);color:var(--bad-d)">BOSS</span><span class="spacer"></span><b class="small" id="hpn">100 HP</b></div>
      <div class="hp"><i id="hpb" style="width:100%"></i></div>
      <div class="row" style="gap:8px;width:min(100%,320px)"><span class="mute small" style="font-weight:800;white-space:nowrap" id="atkl">Attacks in 25 s</span><div class="atk" style="flex:1"><i id="atkb" style="width:100%"></i></div></div>
    </div>
    <div class="scroll" id="body"></div><div class="foot" id="foot"></div>`;
  const body = $('#body'), foot = $('#foot'), arena = $('#arena');
  const drawHearts = () => { $('#mh').innerHTML = [0, 1, 2].map(k => ic('heart', 22, k < hearts ? 'var(--bad)' : '#d2d4e0')).join(''); };
  const float = (txt, color) => { const d = document.createElement('div'); d.className = 'dmg'; d.style.color = color; d.textContent = txt; arena.appendChild(d); setTimeout(() => d.remove(), 1000); };
  const setMon = mood => { $('#mon').innerHTML = monster(mood, 104, B); };
  const stopAtk = () => clearInterval(atkT);
  const startAtk = () => {
    atk = 25; $('#atkb').style.width = '100%'; $('#atkl').textContent = 'Attacks in 25 s';
    atkT = setInterval(() => { atk--; $('#atkb').style.width = `${atk / 25 * 100}%`; $('#atkl').textContent = `Attacks in ${Math.max(0, atk)} s`; if (atk <= 0) { stopAtk(); hurt(true); } }, 1000);
  };
  const hurt = slow => {
    if (locked) return; locked = true; hearts--; drawHearts(); sfx.bad(); buzz(100);
    const f = document.createElement('div'); f.className = 'flash'; app.appendChild(f); setTimeout(() => f.remove(), 400);
    $('#mon').classList.add('hit'); setTimeout(() => $('#mon')?.classList.remove('hit'), 400);
    foot.className = 'foot bad';
    foot.innerHTML = `<div class="fmsg"><span class="ic">${ic('heart', 24, 'var(--bad)')}</span><div style="min-width:0"><div class="t">${slow ? `Too slow! ${B.name} attacks` : `${B.name} hits you!`}</div>${slow ? '' : `<div class="sub">${ctl.reveal()}</div>`}</div></div><button class="b3 bad" id="cont">${hearts > 0 ? 'Continue' : 'See result'}</button>`;
    $('#cont').onclick = () => hearts > 0 ? (nextQ(), startAtk()) : end(false);
  };
  const nextQ = () => {
    if (!pool.length) pool = shuffle(units()[ui].lessons.flatMap(l => l.ex));
    const ex = pool.pop(); locked = false; t0 = Date.now(); setMon('happy');
    foot.className = 'foot'; foot.innerHTML = `<button class="b3 good" id="chk" disabled>Attack</button>`;
    body.scrollTop = 0;
    ctl = mount(body, ex, ok => { const c = $('#chk'); if (c) c.disabled = !ok; });
    $('#chk').onclick = async () => {
      $('#chk').disabled = true; stopAtk();
      const ok = await ctl.check(); if (locked) return;
      if (!ok) return hurt(false);
      locked = true;
      const fast = (Date.now() - t0) / 1000 < 10, dmg = fast ? 35 : 25;
      dealt += Math.min(dmg, hp); hp = Math.max(0, hp - dmg); sfx.good(); buzz([15, 30, 15]);
      $('#hpb').style.width = `${hp}%`; $('#hpn').textContent = `${hp} HP`;
      setMon('sad'); $('#mon').classList.add('hit'); setTimeout(() => $('#mon')?.classList.remove('hit'), 400);
      float(fast ? `CRITICAL −${dmg}` : `−${dmg}`, fast ? 'var(--gold-d)' : 'var(--bad)');
      foot.className = 'foot good';
      foot.innerHTML = `<div class="fmsg"><span class="ic">${ic('bolt', 26, 'var(--gold-d)')}</span><div><div class="t">${fast ? 'Critical hit!' : 'Direct hit!'}</div><div class="sub">${fast ? 'Answered in under 10 s for bonus damage.' : 'Answer within 10 s for a critical hit.'}</div></div></div><button class="b3 good" id="cont">${hp > 0 ? 'Next attack' : 'Finish him!'}</button>`;
      $('#cont').onclick = () => hp > 0 ? (nextQ(), startAtk()) : end(true);
    };
  };
  const end = won => {
    if (ended) return; ended = true; stopAtk();
    if (won) { const xp = 25, gems = firstWin ? 30 : 5; S.chests[id] = true; addXp(xp); S.gems += gems; today().wins++; }
    const newDay = markToday(); save();
    won ? sfx.win() : sfx.bad();
    app.innerHTML = `<div class="scroll col pad center" style="justify-content:center;gap:16px">
        <div class="row pop-in" style="gap:4px;align-items:flex-end">${mascot(won ? 'cheer' : 'sad', 120)}${monster(won ? 'sad' : 'happy', 100, B)}</div>
        <div class="h1" style="color:${won ? 'var(--gold-d)' : 'var(--bad)'}">${won ? `You beat ${B.name}!` : `${B.name} won this time`}</div>
        <div class="mute" style="font-weight:800">${won ? (firstWin ? 'Unit complete. The next unit is open!' : 'Rematch won.') : 'Brush up on the lessons and try again.'}</div>
        <div class="stats3" style="width:100%">
          <div class="sc" style="--c:var(--bad)"><div class="l">Damage</div><div class="v">${dealt}</div></div>
          <div class="sc" style="--c:var(--gem)"><div class="l">Gems</div><div class="v">${ic('gem', 18)}+${won ? (firstWin ? 30 : 5) : 0}</div></div>
          <div class="sc" style="--c:var(--gold)"><div class="l">XP</div><div class="v">${ic('bolt', 18)}+${won ? 25 : 0}</div></div>
        </div>
      </div>
      <div class="foot" style="border:0">${won ? '<button class="b3" id="ok">Continue</button>' : '<button class="b3" id="re">Try again</button><button class="b3 text" id="ok">Back to path</button>'}</div>`;
    if ($('#re')) $('#re').onclick = () => go(bossFight, ui);
    $('#ok').onclick = () => newDay && won ? go(streakScreen) : go(learn);
  };
  cleanup = () => stopAtk();
  $('#x').onclick = () => sheet(`<div class="col center">${monster('happy', 80, B)}<div class="h2">Run away from ${B.name}?</div><div class="mute" style="font-weight:700">You can challenge the boss again any time.</div></div><button class="b3" data-k>Keep fighting</button><button class="b3 text" data-e style="color:var(--bad)">Run away</button>`,
    (b, c) => { $('[data-k]', b).onclick = c; $('[data-e]', b).onclick = () => { c(); go(learn); }; });
  drawHearts(); nextQ(); startAtk();
}

/* ================= quests ================= */
function quests() {
  const t = today();
  const Q = [
    { id: 'xp', label: `Earn ${S.goal * 3} XP`, goal: S.goal * 3, val: t.xp, icon: 'bolt', c: 'var(--gold-d)' },
    { id: 'lessons', label: 'Complete 2 lessons', goal: 2, val: t.lessons, icon: 'star', c: 'var(--pri)' },
    { id: 'win', label: 'Win a battle', goal: 1, val: t.wins, icon: 'trophy', c: 'var(--fire)' },
    { id: 'perfect', label: 'Finish a lesson with no mistakes', goal: 1, val: t.perfect, icon: 'target', c: 'var(--good)' },
  ];
  const h = 24 - new Date().getHours();
  app.innerHTML = `${topbar()}<div class="scroll pad col" style="padding-top:16px;padding-bottom:24px">
    <div class="card row" style="background:var(--fire);border:0;color:#fff;box-shadow:0 5px 0 #d96d06"><div style="flex:1"><div class="h2">Daily quests</div><div style="font-weight:700;opacity:.92">Finish quests to earn gems. Resets in ${h} hours.</div></div>${mascot('cheer', 70)}</div>
    <div class="card" style="padding:4px 14px">${Q.map(q => { const v = Math.min(q.val, q.goal), done = v >= q.goal, claimed = t.claimed[q.id]; return `<div class="li" style="align-items:center"><span style="color:${q.c}">${ic(q.icon, 34)}</span><div style="flex:1"><b style="font-size:15.5px">${esc(q.label)}</b><div class="qbar" style="margin-top:6px"><i style="width:${v / q.goal * 100}%"></i><span>${v} / ${q.goal}</span></div></div>
      <button data-q="${q.id}" ${done && !claimed ? '' : 'disabled'} style="width:58px;display:grid;place-items:center">${claimed ? ic('check', 28, 'var(--good)') : ic('chest', 40, done ? '#e2a300' : '#d2d4e0')}</button></div>`; }).join('')}</div>
    <div class="mute small" style="font-weight:700;text-align:center">Tap a gold chest to claim +10 gems.</div>
  </div>${nav('quests')}`;
  bindNav();
  $$('[data-q]').forEach(b => b.onclick = () => { t.claimed[b.dataset.q] = true; S.gems += 10; save(); sfx.win(); go(quests); toast('+10 gems'); });
}

/* ================= league ================= */
function league() {
  const rows = [...LEAGUE.map(([n, x]) => ({ n, x })), { n: S.name, x: S.weekXp, me: true }].sort((a, b) => b.x - a.x);
  const medal = ['#ffc53d', '#b8c0cc', '#e09a5a'];
  app.innerHTML = `${topbar()}<div class="scroll pad col" style="padding-top:16px;padding-bottom:24px;gap:10px">
    <div class="col center" style="gap:4px">${ic('shield', 72, '#e09a5a')}<div class="h1">Bronze League</div><div class="mute" style="font-weight:700">Top 5 move up to Silver · 3 days left</div></div>
    <div>${rows.map((r, i) => `${i === 5 ? '<div class="zone">PROMOTION ZONE</div>' : ''}<div class="lrow ${r.me ? 'me' : ''}"><span class="lrank" style="${i < 3 ? `color:${medal[i]}` : ''}">${i + 1}</span><span class="av" style="background:${r.me ? 'var(--pri)' : AV_COLORS[i % AV_COLORS.length]}">${esc(r.n[0])}</span><b style="flex:1;${r.me ? 'color:var(--pri)' : ''}">${esc(r.n)}${r.me ? ' (you)' : ''}</b><span style="font-weight:800;color:var(--mute)">${fmt(r.x)} XP</span></div>`).join('')}</div>
    <div class="mute small" style="font-weight:700;text-align:center">Earn XP from lessons and battles. Sample players.</div>
  </div>${nav('league')}`;
  bindNav();
}

/* ================= profile ================= */
function profile() {
  const nDone = Object.keys(S.done).filter(k => k.startsWith(S.track + ':')).length;
  const nAll = units().reduce((a, u) => a + u.lessons.length, 0);
  const wins = S.history.filter(m => m.me > m.them).length;
  const ach = [['Wildfire', 'Reach a 14-day streak', streak(), 14, 'flame', 'var(--fire)'], ['Scholar', `Finish all ${nAll} lessons`, nDone, nAll, 'star', 'var(--pri)'], ['Duelist', 'Win 5 battles', wins, 5, 'trophy', 'var(--gold-d)']];
  app.innerHTML = `${topbar()}<div class="scroll pad col" style="padding-top:16px;padding-bottom:24px">
    <div class="row" style="gap:16px"><span class="av" style="width:76px;height:76px;font-size:32px;background:var(--pri)">${esc(S.name[0])}</span><div><div class="h1">${esc(S.name)}</div><div class="mute" style="font-weight:700">${TRACKS[S.track].name} track · ${S.goal} min a day</div></div></div>
    <div class="h3">Statistics</div>
    <div class="sgrid">
      <div class="sbox">${ic('flame', 30, 'var(--fire)')}<div><b>${streak()}</b><span>Day streak</span></div></div>
      <div class="sbox">${ic('bolt', 30, 'var(--gold-d)')}<div><b>${fmt(S.xp)}</b><span>Total XP</span></div></div>
      <div class="sbox">${ic('shield', 30, '#e09a5a')}<div><b>Bronze</b><span>League</span></div></div>
      <div class="sbox">${ic(S.track === 'pro' ? 'brief' : 'trophy', 30, 'var(--gem)')}<div><b>${S.track === 'pro' ? Math.min(100, 40 + nDone * 9) : wins}</b><span>${S.track === 'pro' ? 'Job-ready score' : 'Battles won'}</span></div></div>
    </div>
    <div class="h3">Achievements</div>
    <div class="card" style="padding:4px 14px">${ach.map(([t, d, v, g, i, c]) => `<div class="li"><span style="color:${c}">${ic(i, 36)}</span><div style="flex:1"><div class="row between"><b>${t}</b><span class="mute small" style="font-weight:800">${Math.min(v, g)}/${g}</span></div><div class="qbar" style="margin:6px 0 4px;height:12px"><i style="width:${Math.min(v, g) / g * 100}%"></i></div><div class="mute small" style="font-weight:700">${d}</div></div></div>`).join('')}</div>
    <div class="h3">Settings</div>
    <div class="card" style="padding:0 14px">
      <button class="li" id="sw">${ic('swap', 24, 'var(--pri)')}<b style="flex:1">Switch track</b><span class="mute">${TRACKS[S.track].name}</span></button>
      <button class="li" id="snd">${ic('sound', 24, 'var(--pri)')}<b style="flex:1">Sound effects</b><span class="mute">${S.sound ? 'On' : 'Off'}</span></button>
      <button class="li" id="rs">${ic('reset', 24, 'var(--bad)')}<b style="flex:1;color:var(--bad)">Reset demo</b></button>
    </div>
    <div class="mute small" style="font-weight:700;text-align:center">Prototype · progress is saved only in this browser</div>
  </div>${nav('profile')}`;
  bindNav();
  $('#sw').onclick = trackSheet;
  $('#snd').onclick = () => { S.sound = !S.sound; save(); go(profile); };
  $('#rs').onclick = () => sheet(`<div class="col center"><div class="h2">Reset the demo?</div><div class="mute" style="font-weight:700">This clears all progress in this browser.</div></div><button class="b3 bad" data-y>Reset</button><button class="b3 text" data-n>Cancel</button>`,
    (b, c) => { $('[data-n]', b).onclick = c; $('[data-y]', b).onclick = () => { c(); S = blank(); save(); go(onboard); }; });
}

const TABS = { learn, battle, quests, league, profile };
go(S.track ? (TABS[S.tab] || learn) : onboard);
})();
