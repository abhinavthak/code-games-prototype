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
function blank() { return { track: null, goal: 10, name: 'Riya', xp: 0, weekXp: 0, gems: 0, hearts: 5, rating: 1240, days: [], done: {}, chests: {}, best: {}, history: [], tab: 'home', sound: true, t: null, stage: 'learner', notifs: [], lastSeen: 0 }; }
let S = (() => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return blank(); } })();
if (S.track && !TRACKS[S.track]) {
  const ren = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k.replace(/^(pro|builder|explorer):/, 'python:'), v]));
  S.done = ren(S.done); S.chests = ren(S.chests); S.best = ren(S.best); S.track = 'python';
}
if (S.track && !S.lx) S.lx = { [S.track]: S.xp };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
function seed() {
  S.lx = { [S.track]: 860 };
  S.days = Array.from({ length: 11 }, (_, i) => day(-(i + 1)));
  S.xp = 860; S.weekXp = 205; S.gems = 120; S.hearts = 5;
  S.history = [{ opp: 'Blip', bot: true, me: 2, them: 0, when: day(-2) }, { opp: 'Glitch', bot: true, me: 2, them: 1, when: day(-1) }];
}
function today() { if (!S.t || S.t.d !== day()) S.t = { d: day(), xp: 0, lessons: 0, wins: 0, perfect: 0, claimed: {} }; return S.t; }
function streak() { const s = new Set(S.days); let n = 0, i = s.has(day()) ? 0 : -1; while (s.has(day(i))) { n++; i--; } return n; }
function addXp(n) { S.xp += n; S.weekXp += n; today().xp += n; S.lx = S.lx || {}; S.lx[S.track] = (S.lx[S.track] || 0) + n; }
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
  bell: '<path fill="currentColor" d="M12 2.5a6 6 0 0 0-6 6v4.2L4.3 16a1 1 0 0 0 .9 1.5h13.6a1 1 0 0 0 .9-1.5L18 12.7V8.5a6 6 0 0 0-6-6zM9.5 19a2.5 2.5 0 0 0 5 0z"/>',
  book: '<path fill="currentColor" d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5a1.5 1.5 0 0 0 0 3H20v1H6.5A2.5 2.5 0 0 1 4 19.5z"/>',
  play: '<path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.9l10.5-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/>',
  heartline: '<path fill="none" stroke="currentColor" stroke-width="2.2" d="M12 20s-7.5-4.8-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.2-7.5 10-7.5 10z"/>',
  bookmark: '<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" d="M6 3.5h12v17l-6-4-6 4z"/>',
  spark: '<path fill="currentColor" d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7zM19 15l1 2.6 2.6 1-2.6 1L19 22l-1-2.4-2.6-1 2.6-1z"/>',
  mic: '<path fill="currentColor" d="M12 2.5a3.5 3.5 0 0 0-3.5 3.5v6a3.5 3.5 0 0 0 7 0V6A3.5 3.5 0 0 0 12 2.5z"/><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5"/>',
  pause: '<path fill="currentColor" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>',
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
    <button class="trk" id="trk"><i style="background:${t.color};font:900 11px 'JetBrains Mono',monospace">${LANG_BADGE[S.track]}</i>${t.name} ▾</button>
    <div class="row" style="gap:2px">
      <button class="stat" id="st-fire" style="color:var(--fire)">${ic('flame', 24)}${streak()}</button>
      <button class="stat" id="st-gem" style="color:var(--gem)">${ic('gem', 22)}${fmt(S.gems)}</button>
      <button class="stat" id="st-heart" style="color:var(--bad)">${ic('heart', 24)}${S.hearts}</button>
      <button class="stat bellb" id="st-bell" aria-label="Notifications" style="color:var(--mute)">${ic('bell', 24)}${unread() ? `<i class="bdg">${Math.min(9, unread())}</i>` : ''}</button>
    </div></div>`;
}
function bindTop() {
  $('#st-fire').onclick = () => sheet(`<div class="col center" style="padding:6px 0 4px">${ic('flame', 64, 'var(--fire)')}<div class="h1">${streak()} day streak</div><div class="mute" style="font-weight:700">Do a lesson every day to keep your streak growing.</div></div>${weekRow()}<button class="b3" data-c>Got it</button>`, (b, c) => $('[data-c]', b).onclick = c);
  $('#st-gem').onclick = () => sheet(`<div class="col center">${ic('gem', 56, 'var(--gem)')}<div class="h2">${fmt(S.gems)} gems</div><div class="mute" style="font-weight:700">Earn gems from quests and chests. Spend them to refill hearts.</div></div><button class="b3" data-c>OK</button>`, (b, c) => $('[data-c]', b).onclick = c);
  $('#st-heart').onclick = heartsSheet;
  $('#trk').onclick = langSheet;
  $('#st-bell').onclick = () => go(inbox);
}
function heartsSheet() {
  sheet(`<div class="col center">${ic('heart', 56, 'var(--bad)')}<div class="h2">${S.hearts} of 5 hearts</div><div class="mute" style="font-weight:700">You lose a heart for each wrong answer in a lesson.</div></div>
    <button class="b3 ${S.hearts >= 5 ? '' : 'gold'}" data-r ${S.hearts >= 5 ? 'disabled' : ''}>${S.hearts >= 5 ? 'Hearts are full' : S.gems >= 50 ? 'Refill for 50 gems' : 'Refill (demo)'}</button><button class="b3 text" data-c>Close</button>`,
    (b, c) => { $('[data-c]', b).onclick = c; $('[data-r]', b).onclick = () => { if (S.gems >= 50) S.gems -= 50; S.hearts = 5; save(); c(); go(TABS[S.tab]); toast('Hearts refilled'); }; });
}
const LANG_BADGE = { python: 'Py', javascript: 'JS', java: 'Jv', cpp: 'C++' };
function langSheet() {
  sheet(`<div class="h2" style="text-align:center">Coding language</div><div class="mute small" style="font-weight:700;text-align:center">Your path, games, feed, jobs and leaderboard switch to this language. Progress is kept for each one.</div>${Object.entries(TRACKS).map(([k, t]) => `<button class="opt ${k === S.track ? 'sel' : ''}" data-k="${k}"><span class="ico" style="background:${t.color};font:900 15px 'JetBrains Mono',monospace">${LANG_BADGE[k]}</span><span><b>${t.name}</b><span>${t.who} · ${fmt((S.lx || {})[k] || 0)} XP</span></span></button>`).join('')}`,
    (b, c) => $$('[data-k]', b).forEach(x => x.onclick = () => { if (x.dataset.k !== S.track) { S.track = x.dataset.k; save(); toast(`Switched to ${TRACKS[S.track].name}`); } c(); go(TABS[S.tab] || home); }));
}
function weekRow() {
  const s = new Set(S.days); const idx = (new Date().getDay() + 6) % 7;
  return `<div class="week">${'MTWTFSS'.split('').map((l, i) => { const d = day(i - idx); return `<div class="${i === idx ? 'today' : ''}"><i class="${s.has(d) ? 'on' : ''}">${s.has(d) ? ic('check', 16) : ''}</i>${l}</div>`; }).join('')}</div>`;
}
function nav(active) {
  const t = [['home', 'Home', 'home'], ['learn', 'Learn', 'book'], ['battle', 'Play', 'bolt'], ['jobs', 'Jobs', 'brief'], ['profile', 'Profile', 'user']];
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
        <div class="mute" style="font-weight:700;font-size:16px;max-width:320px">Interview-ready coding with bite-size puzzles, daily streaks and 1v1 battles.</div>
      </div>
      <div class="foot" style="border:0"><button class="b3" id="go">Get started</button><div class="mute small" style="text-align:center;font-weight:700">Prototype · sample content</div></div>`;
    $('#go').onclick = () => { sfx.tap(); onboard(1, sel); };
    return;
  }
  if (step === 1) {
    const k = sel.track || null;
    app.innerHTML = `${prog(33)}<div class="scroll col pad" style="padding-top:10px;padding-bottom:20px">
      ${say("Hi, I'm Bugsy! Which coding language do you want to learn?", 'wave')}
      ${Object.entries(TRACKS).map(([key, t]) => `<button class="opt ${key === k ? 'sel' : ''}" data-k="${key}"><span class="ico" style="background:${t.color};font:900 15px 'JetBrains Mono',monospace">${LANG_BADGE[key]}</span><span><b>${t.name}</b><span>${t.who} · ${t.sub}</span></span></button>`).join('')}
      <div class="mute small" style="font-weight:700;text-align:center">Your games, feed, jobs and leaderboard follow this language. You can switch any time.</div>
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
      ${say(`Great choice! How much ${TRACKS[sel.track].name} can you practise each day?`, 'happy')}
      <div class="card" style="padding:0 16px">${goals.map(([m, l]) => `<button class="li" data-g="${m}" style="${m === g ? 'color:var(--pri)' : ''}"><b style="flex:1;font-size:16px">${m} min / day</b><span style="font-weight:800;${m === g ? '' : 'color:var(--mute)'}">${l}</span></button>`).join('')}</div>
    </div><div class="foot"><button class="b3" id="go">Continue</button></div>`;
    $$('[data-g]').forEach(b => b.onclick = () => { sfx.tap(); onboard(2, { ...sel, goal: +b.dataset.g }); });
    $('#back').onclick = () => onboard(1, sel);
    $('#go').onclick = () => onboard(3, { ...sel, goal: g });
    return;
  }
  if (step === 3) {
    const k = sel.stage || null;
    app.innerHTML = `${prog(85)}<div class="scroll col pad" style="padding-top:10px;padding-bottom:20px">
      ${say('Are you learning with upGrad?', 'happy')}
      ${Object.entries(STAGES).map(([key, st]) => `<button class="opt ${key === k ? 'sel' : ''}" data-st="${key}"><span class="ico" style="background:${key === 'alumni' ? 'var(--good)' : key === 'learner' ? 'var(--pri)' : 'var(--fire)'}">${ic(st.icon, 24)}</span><span><b>${key === 'new' ? 'Not yet, just exploring' : key === 'learner' ? 'Yes, I am enrolled' : 'Yes, I am an alumnus'}</b><span>${st.long}</span></span></button>`).join('')}
    </div><div class="foot"><button class="b3" id="go" ${k ? '' : 'disabled'}>Continue</button></div>`;
    $$('[data-st]').forEach(b => b.onclick = () => { sfx.tap(); onboard(3, { ...sel, stage: b.dataset.st }); });
    $('#back').onclick = () => onboard(2, sel);
    $('#go').onclick = () => onboard(4, sel);
    return;
  }
  app.innerHTML = `${prog(100)}<div class="scroll col center pad" style="justify-content:center">
      <div class="pop-in">${mascot('cheer', 140)}</div>
      <div class="h1">You're all set!</div>
      <div class="mute" style="font-weight:700;font-size:16px;max-width:320px">${TRACKS[sel.track].name} · ${sel.goal} min a day. Your feed is ready.</div>
    </div><div class="foot" style="border:0"><button class="b3" id="go">Let's go</button></div>`;
  $('#back').onclick = () => onboard(3, sel);
  $('#go').onclick = () => { const first = !S.track; S.track = sel.track; S.goal = sel.goal; S.stage = sel.stage || 'learner'; S.tab = 'home'; if (first) seed(); save(); go(home); };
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
  if (S.learnView === 'courses') return courses();
  const nodes = nodeList();
  const cur = nodes.find(n => n.open && n.kind === 'lesson');
  app.innerHTML = `${topbar()}<div class="scroll pad" id="pathScroll">
    ${learnSeg('path')}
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
  bindNav(); bindSeg();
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
const TOK = /("[^"]*"|'[^']*')|(\b\d+\b)|(\b(?:for|in|if|else|elif|def|return|while|not|and|or|is|True|False|None|set|const|let|var|function|new|class|public|static|void|int|double|auto|true|false|null|this|of|typeof|final|string|vector|unordered_map|map|List|Map|String)\b)|(\b[A-Za-z_]\w*(?=\())/g;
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
      const ok = await ctl.check(); trackEx(cur.e, ok);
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
  app.innerHTML = `${topbar()}<div class="scroll pad col" style="padding-top:16px;padding-bottom:24px">
    <div class="card" style="background:var(--pri);border:0;color:#fff;box-shadow:0 5px 0 var(--pri-d);display:flex;gap:12px;align-items:center">
      <div style="flex:1">
        <div style="font-size:12px;font-weight:900;letter-spacing:.08em;opacity:.85">RATING ${fmt(S.rating)}</div>
        <div class="h2" style="margin:2px 0 4px">1v1 code battle</div>
        <div style="font-weight:700;opacity:.92;font-size:14px">${disguiseOn() ? 'Race another player through 3 puzzles. Win to climb the ranks.' : "Race another player through 3 puzzles. If no one's free in 15 seconds, you can play a bot."}</div>
        <button class="b3 white" id="qm" style="margin-top:12px">Quick match</button>
      </div>
      <div style="flex:none">${mascot('cheer', 84)}</div>
    </div>
    <button class="press tbanner" id="g-tour"><div style="flex:1;text-align:left"><span class="tag" style="background:#fff1dc;color:#c46a00">LIVE</span><b>Tournaments</b><span>${esc(S.city || 'Bengaluru')} City Cup · India Championship · Private</span></div>${ic('trophy', 54, '#e2a300')}</button>
    <div class="h3">Arcade</div>
    <div class="arc">
      <button class="press arcard" id="g-swipe" style="--c:#e9e3ff"><div class="art"><div class="minicard" style="transform:rotate(-10deg) translate(-16px,4px);color:var(--bad)">${ic('x', 26)}</div><div class="minicard" style="transform:rotate(9deg) translate(16px,-2px);color:var(--good)">${ic('check', 28)}</div></div><div class="tx"><b>Swipe Rush</b><span>True or false? 60 seconds</span><span class="tag pri" style="margin-top:6px;align-self:flex-start">BEST ${S.best[bestKey('swipe')] || 0}</span></div></button>
      <button class="press arcard" id="g-bug" style="--c:#ffe4de"><div class="art">${mascot('happy', 84)}</div><div class="tx"><b>Bug Hunt</b><span>Find and fix ${Math.min(5, BUGS[S.track].length)} bugs</span><span class="tag" style="margin-top:6px;align-self:flex-start;background:var(--bad-l);color:var(--bad-d)">BEST ${S.best[bestKey('bug')] || 0}/${Math.min(5, BUGS[S.track].length)}</span></div></button>
    </div>
    <div class="row between"><div class="h3">Practice with a bot</div><span class="tag">UNRANKED</span></div>
    <div class="botcards">${TRACK_BOTS[S.track].map(k => { const B = BOTS[k]; return `<button class="press botcard" data-b="${k}">${monster('happy', 76, B)}<b>${B.name}</b><span>${B.level} · ~${fmt(S.rating + B.delta)}</span></button>`; }).join('')}</div>
    <button class="press li" id="fr" style="padding:12px 14px;border-top-width:2px"><span class="av" style="background:var(--gem)">${ic('user', 24)}</span><span style="flex:1"><b style="font-size:16px">Challenge a friend</b><div class="mute small" style="font-weight:700">Send a puzzle and race their time</div></span><span class="tag pri">SOON</span></button>
    <div class="h3">Recent battles</div>
    <div>${S.history.length ? S.history.slice(-5).reverse().map(m => { const w = m.me > m.them, d = m.me === m.them; return `<div class="li"><span class="av" style="background:${w ? 'var(--good)' : d ? 'var(--mute)' : 'var(--bad)'}">${w ? 'W' : d ? 'D' : 'L'}</span><span style="flex:1"><b>${esc(m.opp)}</b> ${m.bot ? '<span class="tag">BOT</span>' : ''}${m.ranked ? `<span class="tag pri">RANKED ${m.delta >= 0 ? '+' : ''}${m.delta}</span>` : ''}${m.tour ? '<span class="tag" style="background:#fff1dc;color:#c46a00">TOURNAMENT</span>' : ''}<div class="mute small" style="font-weight:700">${m.when === day() ? 'Today' : esc(m.when)}</div></span><b style="font-size:18px">${m.me}–${m.them}</b></div>`; }).join('') : '<div class="mute">No battles yet.</div>'}</div>
  </div>${nav('battle')}`;
  bindNav();
  $('#qm').onclick = () => go(matchmaking);
  $$('[data-b]').forEach(b => b.onclick = () => go(vsIntro, b.dataset.b));
  $('#fr').onclick = () => toast('Friend challenges are coming soon');
  $('#g-swipe').onclick = () => go(swipeRush);
  $('#g-tour').onclick = () => go(tournaments);
  $('#g-bug').onclick = () => go(bugHunt);
}
const recBot = () => TRACK_BOTS[S.track][Math.min(1, TRACK_BOTS[S.track].length - 1)];
// Quick match: with MATCH.disguisedBots on, a bot is presented as a ranked human opponent.
const disguiseOn = () => MATCH.disguisedBots;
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
function vsIntro(botKey, opp, ctx) {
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
    <div style="font-weight:800;opacity:.9">${ctx ? esc(ctx.label) + ' · ' : opp ? 'Ranked · ' : ''}3 rounds · first to solve wins the round</div>
  </div>`;
  const t = setTimeout(() => go(duel, botKey, opp, ctx), 1900);
  cleanup = () => clearTimeout(t);
}
function duel(botKey, opp, ctx) {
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
    log.push({ ex: rounds[r], who, secs, wrong }); trackEx(rounds[r], who === 'me' && !wrong);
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
    if (opp && !ctx) { delta = me > them ? Math.round(rnd(12, 18)) : me < them ? -Math.round(rnd(9, 14)) : 0; S.rating += delta; }
    const tourMsg = ctx ? tourRecord({ ...ctx, oppName: opp.name }, me, them, myTime) : '';
    // `ai` is an internal flag only (never shown in the UI) so analytics can tell these matches apart
    S.history.push(opp ? { opp: opp.name, bot: false, ranked: !ctx, tour: ctx ? ctx.label : undefined, ai: true, delta, me, them, when: day() } : { opp: B.name, bot: true, me, them, when: day() });
    save();
    go(result, { botKey, opp, delta, me, them, xp, time: myTime, rounds, res, newDay, log, oName, ctx, tourMsg });
  };
  cleanup = () => { clearTimeout(botT); clearInterval(tick); };
  $('#quit').onclick = () => sheet(`<div class="col center">${mascot('sad', 80)}<div class="h2">Leave the battle?</div><div class="mute" style="font-weight:700">${opp ? 'Leaving a ranked match counts as a loss.' : "This match won't count."}</div></div><button class="b3" data-k>Keep playing</button><button class="b3 text" data-e style="color:var(--bad)">Leave</button>`,
    (b, c) => { $('[data-k]', b).onclick = c; $('[data-e]', b).onclick = () => { c(); if (ctx) { tourRecord({ ...ctx, oppName: opp.name }, 0, 2, 999); return go(tournaments); } if (opp) { S.rating -= 12; S.history.push({ opp: opp.name, bot: false, ranked: true, ai: true, delta: -12, me: 0, them: 2, when: day() }); save(); } go(battle); }; });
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
        <div class="mute" style="font-weight:800">${m.me}–${m.them} vs ${esc(o ? o.name : B.name)} · ${m.ctx ? esc(m.ctx.label) : o ? 'ranked match' : 'practice match, unranked'}</div></div>
      <div class="stats3">
        ${m.ctx ? `<div class="sc" style="--c:var(--pri)"><div class="l">Rounds</div><div class="v">${m.me}/${m.res.length}</div></div>` : o ? `<div class="sc" style="--c:${d >= 0 ? 'var(--good)' : 'var(--bad)'}"><div class="l">Rating</div><div class="v">${d >= 0 ? '+' : ''}${d}</div></div>` : `<div class="sc" style="--c:var(--good)"><div class="l">Rounds</div><div class="v">${m.me}/${m.res.length}</div></div>`}
        <div class="sc" style="--c:var(--gold)"><div class="l">XP</div><div class="v">${ic('bolt', 20)}+${m.xp}</div></div>
        <div class="sc" style="--c:var(--gem)"><div class="l">Time</div><div class="v">${ic('clock', 20)}${mm}:${ss}</div></div>
      </div>
      ${m.ctx ? `<div class="card row" style="background:var(--pri-l);border-color:#d9cfff">${ic('trophy', 30, '#e2a300')}<div style="flex:1"><b>${esc(m.tourMsg)}</b><div class="mute small" style="font-weight:700">${esc(m.ctx.label)}</div></div></div>` : ''}
      ${o && !m.ctx ? `<div class="card row">${ic('shield', 30, 'var(--pri)')}<div style="flex:1"><b>New rating: ${fmt(S.rating)}</b><div class="mute small" style="font-weight:700">${d > 0 ? 'Nice climb. Keep the streak going!' : d < 0 ? 'Shake it off and queue again.' : 'Even match.'}</div></div></div>` : ''}
      ${matchReport(m)}
      ${alt ? `<div class="card col" style="gap:8px"><div class="h3">Another way to solve it</div>${codeBlock([alt.alt])}<div class="mute small" style="font-weight:700">A shorter answer using a Python built-in.</div></div>` : ''}
    </div>
    <div class="foot" style="border:0">${m.ctx ? '<button class="b3" id="tb">Back to tournament</button>' : o ? '<button class="b3" id="h">Play again</button>' : `<button class="b3" id="h">Quick match</button><button class="b3 ghost" id="re">Rematch</button>`}<button class="b3 text" id="bk">Back to Battle</button></div>`;
  if ($('#h')) $('#h').onclick = () => go(matchmaking);
  if ($('#tb')) $('#tb').onclick = () => m.ctx.kind === 'priv' ? go(privScreen, m.ctx.id) : go(bigTourScreen, m.ctx.kind);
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
  const isCode = s => /[=()\[\]"*%]/.test(s);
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
    const top = deckEl.lastElementChild, ok = val === cur[1]; rec('Quick concepts', 'Concept checks', ok);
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
      else { marks = { [k]: 'wrong' }; draw(); $(`[data-bl="${k}"]`, body).classList.add('shake'); penalty('Not that line · −5 s'); rec('Debugging', 'Debugging', false); setTimeout(() => { if (stage === 'line' && !over) { marks = null; draw(); } }, 500); }
    });
    $$('[data-f]', body).forEach(b => b.onclick = () => {
      if (over) return;
      if (fixes[+b.dataset.f] === ex.fix) {
        squashed++; sfx.good(); buzz([15, 30, 15]); marks = { [ex.bug]: 'right' }; rec('Debugging', 'Debugging', true);
        b.classList.add('right');
        foot.className = 'foot good';
        foot.innerHTML = `<div class="fmsg"><span class="ic">${ic('check', 26, 'var(--good)')}</span><div><div class="t">Bug squashed!</div><div class="sub">${esc(ex.why)}</div></div></div><button class="b3 good" id="nx">${i + 1 < list.length ? 'Next bug' : 'Finish'}</button>`;
        $$('.bl', body).forEach(x => x.classList.remove('sel')); $(`[data-bl="${ex.bug}"]`, body).classList.add('right');
        $('#nx').onclick = nextBug;
      } else { b.classList.add('wrong', 'shake'); penalty('Wrong fix · −5 s'); rec('Debugging', 'Debugging', false); }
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
      const ok = await ctl.check(); if (locked) return; trackEx(ex, ok);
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
    ${(() => { const g = leagueOf(langXp(S.track)); return `<div class="col center" style="gap:4px">${ic('shield', 72, g.color)}<div class="h1">${g.name} League</div><div class="mute" style="font-weight:700">${esc(TRACKS[S.track].name)} · ${g.next ? `Top 5 move up to ${g.next.name}` : 'Top league'} · 3 days left</div></div>`; })()}
    <div>${rows.map((r, i) => `${i === 5 ? '<div class="zone">PROMOTION ZONE</div>' : ''}<div class="lrow ${r.me ? 'me' : ''}"><span class="lrank" style="${i < 3 ? `color:${medal[i]}` : ''}">${i + 1}</span><span class="av" style="background:${r.me ? 'var(--pri)' : AV_COLORS[i % AV_COLORS.length]}">${esc(r.n[0])}</span><b style="flex:1;${r.me ? 'color:var(--pri)' : ''}">${esc(r.n)}${r.me ? ' (you)' : ''}</b><span style="font-weight:800;color:var(--mute)">${fmt(r.x)} XP</span></div>`).join('')}</div>
    <div class="mute small" style="font-weight:700;text-align:center">Earn XP from lessons and battles. Sample players.</div>
  </div>${nav('league')}`;
  bindNav();
}

/* ================= Skills: strengths, weak spots, leagues per language ================= */
// Every answer in lessons, duels, boss fights, the skill test, Bug Hunt and Swipe Rush is recorded
// per language, by topic (unit) and by skill type, so Profile can show strengths, weak spots and next steps.
const LEAGUES = [['Bronze', 0, '#e09a5a'], ['Silver', 1000, '#9aa5b4'], ['Gold', 2500, '#e2a300'], ['Platinum', 5000, '#2fa4ff'], ['Diamond', 9000, '#7c5cff']];
function leagueOf(xp) {
  let i = 0; LEAGUES.forEach((l, k) => { if (xp >= l[1]) i = k; });
  const [name, min, color] = LEAGUES[i], next = LEAGUES[i + 1];
  return { name, color, next: next && { name: next[0], need: next[1] - xp, pct: (xp - min) / (next[1] - min) } };
}
const langXp = l => (S.lx || {})[l] || 0;
function rec(topic, skill, ok, lang = S.track) {
  S.sk = S.sk || {}; S.sk[lang] = S.sk[lang] || { topics: {}, skills: {} };
  const b = S.sk[lang];
  const add = (o, k) => { o[k] = o[k] || { ok: 0, n: 0 }; o[k].n++; if (ok) o[k].ok++; };
  add(b.topics, topic); add(b.skills, skill); save();
}
function trackEx(ex, ok) { if (!ex) return; rec(ex._unit || (ex.type === 'bug' ? 'Debugging' : 'General'), SKILL[ex.type] || 'Other', ok); }
function skillData(lang = S.track) {
  S.sk = S.sk || {};
  if (!S.sk[lang] || !Object.keys(S.sk[lang].topics).length) {
    // demo history so a new profile isn't empty (marked in the UI)
    const us = UNITS[lang], demo = [[9, 11], [4, 9], [6, 9]];
    S.sk[lang] = { demo: true, topics: Object.fromEntries(us.map((u, i) => [u.title, { ok: demo[i % 3][0], n: demo[i % 3][1] }]).concat([['Debugging', { ok: 3, n: 6 }], ['Quick concepts', { ok: 14, n: 18 }]])),
      skills: { 'Writing code': { ok: 8, n: 10 }, 'Reading code': { ok: 9, n: 13 }, 'Code structure': { ok: 3, n: 5 }, 'Debugging': { ok: 3, n: 6 }, 'Concept checks': { ok: 14, n: 18 } } };
    save();
  }
  const d = S.sk[lang], pct = o => Math.round(o.ok / o.n * 100);
  const topics = Object.entries(d.topics).map(([k, v]) => ({ k, n: v.n, p: pct(v) })).sort((a, b) => b.p - a.p);
  const skills = Object.entries(d.skills).map(([k, v]) => ({ k, n: v.n, p: pct(v) })).sort((a, b) => b.p - a.p);
  return { demo: !!d.demo, topics, skills, strong: topics.filter(t => t.n >= 3 && t.p >= 70), weak: topics.filter(t => t.n >= 3 && t.p < 60).reverse() };
}
// turn weak spots into concrete next steps inside the app
function suggestions(sd) {
  const out = [], lang = TRACKS[S.track].name, us = units();
  sd.weak.forEach(w => {
    const ui = us.findIndex(u => u.title === w.k);
    if (ui >= 0) {
      const li = Math.max(0, us[ui].lessons.findIndex((_, j) => !S.done[lid(ui, j)]));
      out.push({ icon: 'book', c: 'var(--pri)', t: `Practise ${w.k}: “${us[ui].lessons[li].title}”`, why: `Your accuracy in ${w.k} is ${w.p}%`, go: () => go(lesson, ui, li) });
      if (/complex/i.test(w.k)) {
        const reel = reelList().findIndex(r => /Big-O/.test(r.title || ''));
        if (reel >= 0) out.push({ icon: 'play', c: '#ff3355', t: 'Watch “3 Big-O facts to remember”', why: '25-second bite-size reel', go: () => go(reelViewer, reel) });
        if (S.stage === 'learner') out.push({ icon: 'play', c: 'var(--pri)', t: 'Lecture: “Big-O for interviews”', why: 'Module 5 of your program', go: () => go(courseItem, 'swdev', 4, 1) });
      }
    } else if (w.k === 'Debugging') out.push({ icon: 'x', c: 'var(--bad)', t: 'Play Bug Hunt', why: `You fix ${w.p}% of bugs. Spotting bugs is a top interview skill`, go: () => go(bugHunt) });
    else if (w.k === 'Quick concepts') out.push({ icon: 'check', c: 'var(--pri)', t: 'Play Swipe Rush', why: `Your quick-check accuracy is ${w.p}%`, go: () => go(swipeRush) });
  });
  const weakSkill = sd.skills.filter(s => s.n >= 3).slice(-1)[0];
  if (weakSkill && weakSkill.p < 60) out.push({ icon: 'target', c: 'var(--good)', t: `Take the AI skill test`, why: `${weakSkill.k} is your weakest skill (${weakSkill.p}%). The test finds your level`, go: () => go(skillTest) });
  const boss = nodeList().find(n => n.kind === 'boss' && !n.done && sd.strong.some(s => s.k === n.u.title));
  if (boss) { const B = BOTS[BOSS_FOR[S.track][boss.ui]]; out.push({ icon: 'bolt', c: '#2d2f45', t: `Challenge ${B.name}, the ${boss.u.title} boss`, why: `You're strong in ${boss.u.title}. Beat the boss for 30 gems`, go: () => go(bossFight, boss.ui) }); }
  const rc = courseById(LANG_META[S.track].course);
  if (rc && !myCourses().includes(rc.id)) out.push({ icon: 'book', c: rc.color, t: rc.name, why: `Recommended for ${lang} learners`, go: () => go(courseHome, rc.id) });
  if (!out.length) out.push({ icon: 'bolt', c: 'var(--pri)', t: 'Play a ranked match', why: 'No weak spots right now. Test yourself against others', go: () => go(matchmaking) });
  return out.slice(0, 5);
}
function profileSkills() {
  const sd = skillData(), L = TRACKS[S.track].name, lg = leagueOf(langXp(S.track));
  const bar = x => `<div class="skr"><div class="row between"><b>${esc(x.k)}</b><span class="small" style="font-weight:800;color:${x.p >= 70 ? 'var(--good-d)' : x.p >= 60 ? 'var(--gold-d)' : 'var(--bad-d)'}">${x.p}% · ${x.n} answers</span></div><div class="qbar" style="height:10px;margin-top:6px"><i style="width:${x.p}%;background:${x.p >= 70 ? 'var(--good)' : x.p >= 60 ? 'var(--gold)' : 'var(--bad)'}"></i></div></div>`;
  window.__sugg = suggestions(sd);
  return `
    <div class="card leaguec" style="--lc:${lg.color}">
      <div class="row" style="gap:14px">${ic('shield', 58, lg.color)}<div style="flex:1;min-width:0"><div class="small" style="font-weight:900;letter-spacing:.06em;color:var(--mute)">${esc(L.toUpperCase())} LEAGUE</div><div class="h2" style="color:${lg.color}">${lg.name}</div><div class="small mute" style="font-weight:800">${fmt(langXp(S.track))} ${esc(L)} XP${lg.next ? ` · ${fmt(lg.next.need)} XP to ${lg.next.name}` : ' · top league'}</div></div></div>
      ${lg.next ? `<div class="qbar" style="margin-top:10px;height:12px"><i style="width:${Math.max(3, lg.next.pct * 100)}%;background:${lg.color}"></i></div>` : ''}
      <div class="lgrow">${LANGS.map(l => { const g = leagueOf(langXp(l)); return `<button class="lgchip ${l === S.track ? 'on' : ''}" data-lg="${l}"><span style="font:900 12px 'JetBrains Mono',monospace">${LANG_BADGE[l]}</span><span style="color:${g.color}">${ic('shield', 16)}</span><b>${g.name}</b></button>`; }).join('')}</div>
    </div>
    <div class="row between"><div class="h3">Strengths and weak spots</div>${sd.demo ? '<span class="tag">DEMO HISTORY</span>' : ''}</div>
    <div class="card col" style="gap:12px">
      <div class="sgrid2">
        <div class="rep good" style="padding:10px 12px"><div class="rh">${ic('check', 16)} Strong</div>${sd.strong.length ? sd.strong.slice(0, 3).map(s => `<div class="ri"><b>${esc(s.k)}</b><span>${s.p}% correct</span></div>`).join('') : '<div class="ri"><span>Keep practising to find your strengths</span></div>'}</div>
        <div class="rep bad" style="padding:10px 12px"><div class="rh">${ic('target', 16)} Needs work</div>${sd.weak.length ? sd.weak.slice(0, 3).map(s => `<div class="ri"><b>${esc(s.k)}</b><span>${s.p}% correct</span></div>`).join('') : '<div class="ri"><span>No weak spots. Nice!</span></div>'}</div>
      </div>
      <div class="small" style="font-weight:900;color:var(--mute);letter-spacing:.05em">BY TOPIC</div>
      ${sd.topics.map(bar).join('')}
      <div class="small" style="font-weight:900;color:var(--mute);letter-spacing:.05em;margin-top:4px">BY SKILL</div>
      ${sd.skills.map(bar).join('')}
      <div class="small mute" style="font-weight:700">Built from your ${esc(L)} lessons, battles, boss fights, Bug Hunt, Swipe Rush and skill test.</div>
    </div>
    <div class="h3">What to learn next</div>
    <div class="card" style="padding:4px 14px">${window.__sugg.map((s, i) => `<button class="li" data-sg="${i}"><span class="av" style="width:40px;height:40px;border-radius:12px;background:${s.c}">${ic(s.icon, 20)}</span><span style="flex:1;min-width:0"><b>${esc(s.t)}</b><div class="small mute" style="font-weight:700">${esc(s.why)}</div></span><span class="chev">›</span></button>`).join('')}</div>`;
}
function bindProfileSkills() {
  $$('[data-sg]').forEach(b => b.onclick = () => window.__sugg[+b.dataset.sg].go());
  $$('[data-lg]').forEach(b => b.onclick = () => { if (b.dataset.lg !== S.track) { S.track = b.dataset.lg; save(); toast(`Switched to ${TRACKS[S.track].name}`); go(profile); } });
}

/* ================= profile: leaderboard for the chosen language ================= */
function langBoard() {
  const scope = S.pboard || 'friends', L = TRACKS[S.track].name, mine = (S.lx || {})[S.track] || 0;
  const r = seededRand(`${S.track}:${scope}:${S.city || 'Bengaluru'}`);
  const total = scope === 'friends' ? 8 : scope === 'city' ? LANG_LEARNERS[S.track] : LANG_LEARNERS[S.track] * 22;
  const topXp = scope === 'friends' ? 1500 : scope === 'city' ? 3200 : 9800;
  const names = shuffle(PLAYERS.map(p => p[0])).slice(0, scope === 'friends' ? 7 : 5);
  let rows = names.map((n, i) => ({ n, xp: Math.round(topXp * (1 - i * (scope === 'friends' ? .13 : .06)) * (.92 + r() * .08)) }));
  let myRank;
  if (scope === 'friends') { rows.push({ n: `${S.name} (you)`, xp: mine, me: true }); rows.sort((x, y) => y.xp - x.xp); myRank = rows.findIndex(x => x.me) + 1; }
  else { myRank = mine >= rows[rows.length - 1].xp ? Math.max(1, rows.filter(x => x.xp > mine).length + 1) : Math.max(rows.length + 1, Math.round(total * Math.max(.01, 1 - mine / (topXp * 1.15)))); }
  const medal = ['#e2a300', '#b8c0cc', '#e09a5a'];
  const row = (x, rank) => `<div class="lrow ${x.me ? 'me' : ''}"><span class="lrank" style="${rank <= 3 ? `color:${medal[rank - 1]}` : ''}">${rank > 999 ? fmt(rank) : rank}</span><span class="av" style="width:36px;height:36px;font-size:14px;background:${x.me ? 'var(--pri)' : AV_COLORS[rank % AV_COLORS.length]}">${esc(x.n[0])}</span><b style="flex:1;min-width:0;${x.me ? 'color:var(--pri)' : ''}">${esc(x.n)}</b><span style="font-weight:800;color:var(--mute)">${fmt(x.xp)} XP</span></div>`;
  const body = scope === 'friends' ? rows.map((x, i) => row(x, i + 1)).join('')
    : rows.map((x, i) => row(x, i + 1)).join('') + (myRank > rows.length ? `<div class="zone" style="color:var(--mute)">⋯</div>${row({ n: `${S.name} (you)`, xp: mine, me: true }, myRank)}` : '');
  const where = scope === 'friends' ? 'among your friends' : scope === 'city' ? `of ${fmt(total)} ${L} learners in ${S.city || 'Bengaluru'}` : `of ${fmt(total)} ${L} learners in India`;
  return `<div id="lboard" class="row between"><div class="h3">${esc(L)} leaderboard</div><button class="tag pri" id="lbl" style="font-size:12px">${LANG_BADGE[S.track]} ▾</button></div>
    <div class="card col" style="gap:10px">
      <div class="seg"><button data-pb="friends" class="${scope === 'friends' ? 'on' : ''}">Friends</button><button data-pb="city" class="${scope === 'city' ? 'on' : ''}">${esc(S.city || 'Bengaluru')}</button><button data-pb="india" class="${scope === 'india' ? 'on' : ''}">India</button></div>
      <div class="row" style="gap:10px;background:var(--pri-l);border-radius:14px;padding:10px 12px">${ic('trophy', 30, '#e2a300')}<div><b style="color:var(--pri-d)">You're #${fmt(myRank)} ${esc(where)}</b><div class="small mute" style="font-weight:700">Ranked by ${esc(L)} XP from lessons, games, battles and courses</div></div></div>
      <div>${body}</div>
      <div class="small mute" style="font-weight:700;text-align:center">Sample players. Switch language to see that leaderboard.</div>
    </div>`;
}
/* ================= profile ================= */
function profile() {
  const nDone = Object.keys(S.done).filter(k => k.startsWith(S.track + ':')).length;
  const nAll = units().reduce((a, u) => a + u.lessons.length, 0);
  const wins = S.history.filter(m => m.me > m.them).length;
  const ach = [['Wildfire', 'Reach a 14-day streak', streak(), 14, 'flame', 'var(--fire)'], ['Scholar', `Finish all ${nAll} lessons`, nDone, nAll, 'star', 'var(--pri)'], ['Duelist', 'Win 5 battles', wins, 5, 'trophy', 'var(--gold-d)']];
  app.innerHTML = `${topbar()}<div class="scroll pad col" style="padding-top:16px;padding-bottom:24px">
    <div class="row" style="gap:16px"><span class="av" style="width:76px;height:76px;font-size:32px;background:var(--pri)">${esc(S.name[0])}</span><div><div class="h1">${esc(S.name)}</div><div class="mute" style="font-weight:700">${TRACKS[S.track].name} · ${S.goal} min a day</div></div></div>
    <div class="h3">Statistics</div>
    <div class="sgrid">
      <div class="sbox">${ic('flame', 30, 'var(--fire)')}<div><b>${streak()}</b><span>Day streak</span></div></div>
      <div class="sbox">${ic('bolt', 30, 'var(--gold-d)')}<div><b>${fmt(S.xp)}</b><span>Total XP</span></div></div>
      <div class="sbox">${ic('shield', 30, leagueOf(langXp(S.track)).color)}<div><b>${leagueOf(langXp(S.track)).name}</b><span>${esc(TRACKS[S.track].name)} league</span></div></div>
      <div class="sbox">${ic('brief', 30, 'var(--gem)')}<div><b>${jobReady()}</b><span>Job-ready score</span></div></div>
    </div>
    ${profileSkills()}
    ${langBoard()}
    <div class="h3">Achievements</div>
    <div class="card" style="padding:4px 14px">${ach.map(([t, d, v, g, i, c]) => `<div class="li"><span style="color:${c}">${ic(i, 36)}</span><div style="flex:1"><div class="row between"><b>${t}</b><span class="mute small" style="font-weight:800">${Math.min(v, g)}/${g}</span></div><div class="qbar" style="margin:6px 0 4px;height:12px"><i style="width:${Math.min(v, g) / g * 100}%"></i></div><div class="mute small" style="font-weight:700">${d}</div></div></div>`).join('')}</div>
    <div class="h3">Settings</div>
    <div class="card" style="padding:0 14px">
      <button class="li" id="lang2"><span style="color:var(--pri);font:900 13px 'JetBrains Mono',monospace;width:24px;text-align:center">${LANG_BADGE[S.track]}</span><b style="flex:1">Coding language</b><span class="mute">${TRACKS[S.track].name}</span></button>
      <button class="li" id="stg2">${ic('user', 24, 'var(--pri)')}<b style="flex:1">Learner stage</b><span class="mute">${STAGES[S.stage || 'learner'].name}</span></button>
      <button class="li" id="pushb">${ic('bell', 24, 'var(--pri)')}<b style="flex:1">Push notifications</b><span class="mute">${S.pushOn ? 'On' : 'Off'}</span></button>
      <button class="li" id="clmb">${ic('spark', 24, 'var(--pri)')}<b style="flex:1">Lifecycle messages</b><span class="chev">›</span></button>
      <button class="li" id="snd">${ic('sound', 24, 'var(--pri)')}<b style="flex:1">Sound effects</b><span class="mute">${S.sound ? 'On' : 'Off'}</span></button>
      <button class="li" id="rs">${ic('reset', 24, 'var(--bad)')}<b style="flex:1;color:var(--bad)">Reset demo</b></button>
    </div>
    <div class="mute small" style="font-weight:700;text-align:center">Prototype · progress is saved only in this browser</div>
  </div>${nav('profile')}`;
  bindNav();
  $('#stg2').onclick = stageSheet;
  $('#lang2').onclick = langSheet;
  bindProfileSkills();
  $('#lbl').onclick = langSheet;
  $$('[data-pb]').forEach(b => b.onclick = () => { S.pboard = b.dataset.pb; save(); go(profile); setTimeout(() => $('#lboard')?.scrollIntoView({ block: 'start' }), 30); });
  $('#clmb').onclick = () => go(clmScreen);
  $('#pushb').onclick = () => {
    if (S.pushOn) { S.pushOn = false; save(); return go(profile); }
    if (!('Notification' in window)) return toast('This browser does not support push');
    Notification.requestPermission().then(p => {
      S.pushOn = p === 'granted'; save();
      if (S.pushOn) { try { new Notification('Notifications are on', { body: 'Bugsy will remind you about streaks, bosses and jobs.' }); } catch (e) {} }
      toast(S.pushOn ? 'Push notifications on' : 'Not allowed. In-app banners still work.'); go(profile);
    });
  };
  $('#snd').onclick = () => { S.sound = !S.sound; save(); go(profile); };
  $('#rs').onclick = () => sheet(`<div class="col center"><div class="h2">Reset the demo?</div><div class="mute" style="font-weight:700">This clears all progress in this browser.</div></div><button class="b3 bad" data-y>Reset</button><button class="b3 text" data-n>Cancel</button>`,
    (b, c) => { $('[data-n]', b).onclick = c; $('[data-y]', b).onclick = () => { c(); S = blank(); save(); go(onboard); }; });
}

/* ================= rank, job-readiness ================= */
const topPct = () => Math.max(1, Math.min(60, Math.round(18 - (S.rating - 1240) * 8 / 60))); // sample model: 1,240 → top 18%, 1,300 → top 10%
const rankOk = () => topPct() <= RANK_GOAL;
function jobReady() {
  const done = Object.keys(S.done).filter(k => k.startsWith(S.track + ':')).length;
  const wins = S.history.filter(m => m.me > m.them).length;
  return Math.min(100, 30 + done * 6 + wins * 3 + (S.test ? Math.round(S.test.pct / 5) : 0) + (S.interview ? Math.round(S.interview.score / 10) : 0));
}

/* ================= AI-native CLM: lifecycle rules → notifications ================= */
// Each rule looks at the learner's state and, if it fires, creates a personalised push/in-app message.
// In production these would be generated and timed by the CLM engine; here they run on app open.
function clmRules() {
  const nodes = S.track ? nodeList() : [];
  const boss = nodes.find(n => n.kind === 'boss' && n.open && !n.done);
  const t = today();
  const playedToday = S.days.includes(day());
  const gap = S.lastSeen ? Math.round((Date.now() - S.lastSeen) / 864e5) : 0;
  const pts = Math.max(0, 1300 - S.rating);
  return [
    { id: 'streak', name: 'Streak at risk', when: 'No activity today', on: !playedToday && streak() > 0, title: `Your ${streak()}-day streak ends at midnight`, body: 'One quick lesson keeps it alive. Bugsy is waiting!', icon: 'flame', c: 'var(--fire)', go: 'learn' },
    { id: 'comeback', name: 'Win-back', when: 'Inactive for 2+ days', on: gap >= 2, title: `We missed you, ${S.name}!`, body: 'Bugsy saved your spot. Pick up where you left off.', icon: 'heart', c: 'var(--bad)', go: 'learn' },
    { id: 'jobs', name: 'Job unlock nudge', when: 'Close to the top 10%', on: !rankOk(), title: `${pts} rating points to exclusive jobs`, body: `You're in the top ${topPct()}%. Win about ${Math.ceil(pts / 15)} ranked matches to unlock bespoke roles.`, icon: 'brief', c: 'var(--gem)', go: 'jobs' },
    { id: 'jobsopen', name: 'New job matches', when: 'Ranked in the top 10%', on: rankOk(), title: '3 bespoke roles match your profile', body: 'Top-ranked coders get first access. Apply before they close.', icon: 'brief', c: 'var(--gem)', go: 'jobs' },
    { id: 'boss', name: 'Boss unlocked', when: 'A unit boss is open', on: !!boss, title: boss ? `${BOTS[BOSS_FOR[S.track][boss.ui]].name} is waiting for you` : '', body: 'Beat the boss to open the next unit and win 30 gems.', icon: 'bolt', c: 'var(--pri)', go: 'learn' },
    { id: 'tour', name: 'City tournament live', when: 'Not yet in this weekend\'s City Cup', on: !tourEntry('city'), title: `${tstate() && S.city} City Cup is live`, body: 'Play 5 matches this weekend. Top 3 win prizes and get featured to hiring partners.', icon: 'trophy', c: '#e2a300', go: 'tour' },
    { id: 'quests', name: 'Quest reminder', when: 'Daily quests unfinished', on: t.lessons < 2, title: 'Your daily quests are half done', body: 'Finish 2 lessons today to claim the chest.', icon: 'target', c: 'var(--gold-d)', go: 'quests' },
    { id: 'course', name: 'Course deadline', when: 'Stage: current learner', on: S.stage === 'learner', title: SAMPLE_COURSE.due, body: `${SAMPLE_COURSE.name} · ${SAMPLE_COURSE.module}`, icon: 'book', c: 'var(--pri)', go: 'courses' },
    { id: 'alumni', name: 'Alumni event', when: 'Stage: alumni', on: S.stage === 'alumni', title: 'Alumni meetup this Saturday', body: 'Meet alumni from your program in Bengaluru. RSVP in the app.', icon: 'user', c: 'var(--good)', go: 'home' },
    { id: 'masterclass', name: 'Free masterclass', when: 'Stage: exploring', on: S.stage === 'new', title: 'Free masterclass: ${TRACKS[S.track].name} in 60 minutes', body: 'Taught by upGrad faculty. Save your seat.', icon: 'spark', c: 'var(--pri)', go: 'home' },
  ];
}
function runClm() {
  S.notifs = S.notifs || [];
  const fresh = [];
  clmRules().filter(r => r.on && r.title).forEach(r => {
    const key = `${r.id}:${day()}:${S.track}`;
    if (S.notifs.some(n => n.key === key)) return;
    const n = { key, id: r.id, title: r.title, body: r.body, icon: r.icon, c: r.c, go: r.go, at: Date.now(), read: false };
    S.notifs.unshift(n); fresh.push(n);
  });
  S.notifs = S.notifs.slice(0, 30);
  S.lastSeen = Date.now(); save();
  return fresh;
}
const openTarget = g => g === 'tour' ? go(tournaments) : g === 'courses' ? openCourses('swdev') : (S.tab = TABS[g] ? g : 'home', go(TABS[S.tab]));
const unread = () => (S.notifs || []).filter(n => !n.read).length;
function pushBanner(n) {
  if (!n) return;
  const b = document.createElement('button'); b.className = 'push';
  b.innerHTML = `<span class="pushic">${mascot('happy', 34)}</span><span style="flex:1;min-width:0;text-align:left"><span class="row between"><b class="small" style="color:var(--mute)">CODE GAMES</b><span class="small mute">now</span></span><b style="display:block">${esc(n.title)}</b><span class="small" style="font-weight:700;color:var(--mute)">${esc(n.body)}</span></span>`;
  app.appendChild(b);
  setTimeout(() => { b.classList.add('show'); buzz(20); }, 1200);
  const hide = () => { b.classList.remove('show'); setTimeout(() => b.remove(), 300); };
  const t = setTimeout(hide, 6200);
  b.onclick = () => { clearTimeout(t); n.read = true; save(); hide(); openTarget(n.go); };
  // also send a real browser notification if the learner turned push on
  if (S.pushOn && 'Notification' in window && Notification.permission === 'granted') { try { new Notification(n.title, { body: n.body }); } catch (e) {} }
}
function inbox() {
  const list = S.notifs || [];
  app.innerHTML = `<div class="lhead"><button class="xbtn" id="x">${ic('x', 26)}</button><div class="h3" style="flex:1">Notifications</div><button class="b3 text" id="all" style="width:auto;padding:6px 8px">Mark all read</button></div>
    <div class="scroll pad" style="padding-bottom:24px">
      ${list.length ? list.map((n, i) => `<button class="li nrow ${n.read ? '' : 'unread'}" data-i="${i}"><span class="av" style="background:${n.c}">${ic(n.icon, 22)}</span><span style="flex:1;min-width:0"><b>${esc(n.title)}</b><div class="small mute" style="font-weight:700">${esc(n.body)}</div><div class="small mute">${ago(n.at)}</div></span>${n.read ? '' : '<i class="udot"></i>'}</button>`).join('') : `<div class="col center" style="padding:60px 0">${mascot('happy', 90)}<div class="h3">You're all caught up</div></div>`}
      <div class="card col" style="gap:6px;margin-top:16px;background:var(--soft);border:0"><b>How these are chosen</b><div class="small mute" style="font-weight:700">Messages come from lifecycle rules (streaks, rank, bosses, course deadlines, alumni events) and are personalised to you. See them all in Profile → Lifecycle messages.</div></div>
    </div>`;
  $('#x').onclick = () => go(TABS[S.tab] || home);
  $('#all').onclick = () => { list.forEach(n => n.read = true); save(); go(inbox); };
  $$('[data-i]').forEach(b => b.onclick = () => { const n = list[+b.dataset.i]; n.read = true; save(); openTarget(n.go); });
}
function ago(t) { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'Just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; }
function clmScreen() {
  const rules = clmRules();
  app.innerHTML = `<div class="lhead"><button class="xbtn" id="x">${ic('x', 26)}</button><div class="h3" style="flex:1">Lifecycle messages</div></div>
    <div class="scroll pad col" style="padding-bottom:24px">
      <div class="mute" style="font-weight:700">The rules that decide which push and in-app messages you get right now. Change your stage or progress and they update.</div>
      <div class="card" style="padding:0 14px">${rules.map(r => `<div class="li"><span class="av" style="background:${r.on ? r.c : 'var(--lock)'}">${ic(r.icon, 20)}</span><span style="flex:1;min-width:0"><b>${esc(r.name)}</b><div class="small mute" style="font-weight:700">Trigger: ${esc(r.when)}</div>${r.on && r.title ? `<div class="small" style="font-weight:800;margin-top:2px">“${esc(r.title)}”</div>` : ''}</span><span class="tag ${r.on ? 'pri' : ''}">${r.on ? 'ACTIVE' : 'IDLE'}</span></div>`).join('')}</div>
      <button class="b3" id="sim">Simulate a push now</button>
      <div class="small mute" style="font-weight:700;text-align:center">Prototype: in production, a CLM engine would choose timing, channel (push, WhatsApp, email) and copy for each learner.</div>
    </div>`;
  $('#x').onclick = () => go(profile);
  $('#sim').onclick = () => { const r = rules.find(x => x.on && x.title); if (!r) return toast('No active rules right now'); go(home); pushBanner({ ...r, at: Date.now() }); };
}

/* ================= stage switcher ================= */
function stageSheet() {
  sheet(`<div class="h2" style="text-align:center">Learner stage</div><div class="mute small" style="font-weight:700;text-align:center">Demo switch: the Home feed and notifications change with the stage.</div>
    ${Object.entries(STAGES).map(([k, s]) => `<button class="opt ${k === S.stage ? 'sel' : ''}" data-s="${k}"><span class="ico" style="background:${k === 'alumni' ? 'var(--good)' : k === 'learner' ? 'var(--pri)' : 'var(--fire)'}">${ic(s.icon, 24)}</span><span><b>${s.name}</b><span>${s.long}</span></span></button>`).join('')}`,
    (b, c) => $$('[data-s]', b).forEach(x => x.onclick = () => { S.stage = x.dataset.s; save(); c(); go(TABS[S.tab] || home); toast(`Viewing as: ${STAGES[S.stage].name}`); }));
}

/* ================= Home feed ================= */
function home() {
  const fresh = runClm();
  const st = S.stage || 'learner';
  const nodes = nodeList(); const cur = nodes.find(n => n.open && n.kind === 'lesson');
  const boss = nodes.find(n => n.kind === 'boss' && n.open && !n.done);
  const t = today(); const hr = new Date().getHours();
  const hello = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const why = txt => `<div class="why4">${ic('spark', 14)} ${esc(txt)}</div>`;
  const liked = id => S.likes && S.likes[id];
  const actions = id => `<div class="pact"><button data-like="${id}" class="${liked(id) ? 'on' : ''}">${ic(liked(id) ? 'heart' : 'heartline', 22)} ${liked(id) ? 'Liked' : 'Like'}</button><button data-save="${id}">${ic('bookmark', 20)} ${S.saved && S.saved[id] ? 'Saved' : 'Save'}</button></div>`;
  const post = (author, avatar, meta, body, id, reason) => `<article class="post">${reason ? why(reason) : ''}<div class="phead">${avatar}<div style="flex:1;min-width:0"><b>${author}</b><div class="small mute" style="font-weight:700">${meta}</div></div></div>${body}${id ? actions(id) : ''}</article>`;
  const bugsyAv = `<span class="pav" style="background:#ffe4de">${mascot('happy', 34)}</span>`;
  const ugAv = `<span class="pav" style="background:#ff0033;color:#fff;font-weight:900">uG</span>`;

  // stories / ingress row: features and games we want to push
  const stories = [
    ...(st === 'alumni' ? [['alumni', 'Alumni', 'user', 'var(--good)', true]] : []),
    ...(st === 'learner' ? [['course', 'My course', 'book', 'var(--pri)', true]] : []),
    ...(st !== 'learner' ? [['courses', 'Courses', 'book', 'var(--pri)', st === 'new']] : []),
    ['quests', 'Quests', 'target', 'var(--gold-d)', t.lessons < 2],
    ['swipe', 'Swipe Rush', 'check', 'var(--pri)', true],
    ['bug', 'Bug Hunt', 'x', 'var(--bad)', true],
    ...(boss ? [['boss', 'Boss', 'bolt', '#2d2f45', true]] : []),
    ['tour', 'Tourneys', 'trophy', '#e2a300', !tourEntry('city')],
    ['jobs', 'Jobs', 'brief', 'var(--gem)', !rankOk()],
    ['league', 'League', 'shield', '#e09a5a', false],
  ];

  const cards = [];
  if (cur) cards.push(post('Bugsy', bugsyAv, `Your ${TRACKS[S.track].name} path`, `<div class="pbody"><div class="h3">Continue: ${esc(cur.l.title)}</div><div class="mute small" style="font-weight:700">${esc(cur.u.title)} · lesson ${cur.li + 1} of ${cur.u.lessons.length}</div><button class="b3" data-go="lesson" style="margin-top:12px">Continue +15 XP</button></div>`, null, 'Picks up where you left off'));
  if (st === 'learner') { seedCourse(); const cs = courseStats('swdev'), cc = courseById('swdev'); cards.push(post('upGrad', ugAv, 'Your program', `<div class="pbody"><div class="h3">${esc(cc.name)}</div><div class="mute small" style="font-weight:700">${cs.next ? `Up next: ${esc(cs.next.it.t)} · ${esc(cs.next.m.t)}` : 'All items complete'}</div><div class="qbar" style="margin:10px 0"><i style="width:${cs.pct}%;background:var(--pri)"></i><span style="color:#fff">${cs.pct}% complete</span></div><button class="b3" data-go="resume">Continue course</button><button class="b3 text" data-go="course">Open my course</button></div>`, null, 'Because you are a current learner')); }
  if (st === 'new') { const rc = courseById(LANG_META[S.track].course); cards.push(post('upGrad', ugAv, rc.price === 'Free' ? 'Free course' : 'Recommended program', `<div class="pbody"><div class="h3">${esc(rc.name)}</div><div class="mute small" style="font-weight:700">${esc(rc.price)} · ${esc(rc.dur)} · ${esc(rc.mode)}</div><button class="b3 ${rc.price === 'Free' ? 'good' : ''}" data-go="free" style="margin-top:12px">${rc.price === 'Free' ? 'Start free course' : 'View program'}</button></div>`, null, `Because you are learning ${TRACKS[S.track].name}`)); }
  if (st === 'alumni') cards.push(post('Alumni network', `<span class="pav" style="background:var(--good);color:#fff">${ic('user', 20)}</span>`, 'Only for alumni', `<div class="pbody"><div class="h3">Alumni meetup · Bengaluru</div><div class="mute small" style="font-weight:700">Saturday, 6 pm · Meet alumni from your program (sample event)</div><div class="row" style="margin-top:12px;gap:8px"><button class="b3" data-go="rsvp">RSVP</button><button class="b3 ghost" data-go="referral">Refer a friend</button></div></div>`, null, 'Because you are an upGrad alumnus'));
  if (st === 'new') cards.push(post('upGrad', ugAv, 'Free for you', `<div class="pbody"><div class="h3">Free masterclass: ${TRACKS[S.track].name} in 60 minutes</div><div class="mute small" style="font-weight:700">Live with upGrad faculty · Saturday 11 am (sample)</div><button class="b3" data-go="masterclass" style="margin-top:12px">Save my seat</button><a class="b3 text" href="https://www.upgrad.com/" target="_blank" rel="noopener" style="margin-top:6px">Explore upGrad programs</a></div>`, null, 'Because you are exploring'));
  cards.push(post('upGrad', ugAv, 'YouTube · latest uploads', `<div class="video" id="ytv"><button class="vposter" data-go="yt"><span class="vplay">${ic('play', 34)}</span><b>Latest from upGrad</b><span>Tap to play the newest videos from upGrad's YouTube channel</span></button></div><div class="pbody" style="padding-top:10px"><a class="small" style="font-weight:800;color:var(--pri)" href="https://www.youtube.com/channel/${UPGRAD_SOCIAL.youtubeChannel}" target="_blank" rel="noopener">Open the channel on YouTube</a></div>`, 'yt1'));
  cards.push(post('Bugsy', bugsyAv, 'Arcade · new challenge', `<div class="pbody"><div class="h3">Can you squash ${Math.min(5, BUGS[S.track].length)} ${TRACKS[S.track].name} bugs in 2 minutes?</div><div class="mute small" style="font-weight:700">Your best: ${S.best[bestKey('bug')] || 0}/${Math.min(5, BUGS[S.track].length)}</div><div class="gamecard" style="--c:#ffe4de">${mascot('happy', 70)}<div class="blines" style="flex:1;font-size:12px">${(() => { const bb = BUGS[S.track][0]; return [...new Set([Math.max(0, bb.bug - 1), bb.bug])].map(i => `<div class="bl ${i === bb.bug ? 'wrong' : ''}" style="font-size:12px"><span class="n">${i + 1}</span>${hl(bb.code[i].trim())}</div>`).join(''); })()}</div></div><button class="b3" data-go="bug">Play Bug Hunt</button></div>`, 'bug1', 'Debugging is a top skill in interviews'));
  if (boss) { const B = BOTS[BOSS_FOR[S.track][boss.ui]]; cards.push(post(B.name, `<span class="pav" style="background:#2d2f45">${monster('happy', 34, B)}</span>`, 'Boss battle', `<div class="pbody"><div class="h3">“Think you can beat me?”</div><div class="mute small" style="font-weight:700">Beat ${B.name} to open ${esc(boss.u.title)}'s next unit and win 30 gems.</div><button class="b3" data-go="boss" style="margin-top:12px;background:#2d2f45;box-shadow:0 4px 0 #15172a">Fight ${B.name}</button></div>`, null, 'A boss is unlocked on your path')); }
  cards.push(post('Bugsy', bugsyAv, `${TRACKS[S.track].name} tip of the day`, `<div class="pbody"><div class="h3">${esc(LANG_META[S.track].tip[0])}</div>${codeBlock(LANG_META[S.track].tip[1])}<div class="mute small" style="font-weight:700;margin-top:8px">${esc(LANG_META[S.track].tip[2])}</div></div>`, 'tip1'));
  cards.push(post('Jobs', `<span class="pav" style="background:var(--gem);color:#fff">${ic('brief', 20)}</span>`, 'Opportunities', `<div class="pbody"><div class="h3">${rankOk() ? '3 bespoke roles are open to you' : `Top ${RANK_GOAL}% coders get bespoke job offers`}</div><div class="mute small" style="font-weight:700">${rankOk() ? 'You are in the top 10%. Apply before they close.' : `You're in the top ${topPct()}%. ${Math.max(0, 1300 - S.rating)} rating points to go.`}</div><div class="qbar" style="margin:10px 0"><i style="width:${Math.min(100, (60 - topPct()) / (60 - RANK_GOAL) * 100)}%;background:var(--gem)"></i><span style="color:#fff">Top ${topPct()}%</span></div><button class="b3 ghost" data-go="jobs">See jobs</button></div>`, null, 'Ranked learners unlock bespoke roles'));
  cards.push(post('Daily quests', `<span class="pav" style="background:var(--gold);color:#6b5000">${ic('target', 20)}</span>`, `${[t.xp >= S.goal * 3, t.lessons >= 2, t.wins >= 1, t.perfect >= 1].filter(Boolean).length} of 4 done`, `<div class="pbody"><div class="qbar"><i style="width:${Math.min(100, t.xp / (S.goal * 3) * 100)}%"></i><span>${Math.min(t.xp, S.goal * 3)} / ${S.goal * 3} XP today</span></div><button class="b3 ghost" data-go="quests" style="margin-top:12px">Open quests</button></div>`));
  cards.push(post('upGrad', ugAv, 'Follow us', `<div class="pbody"><div class="mute small" style="font-weight:700;margin-bottom:10px">Career tips, learner stories and live sessions on upGrad's channels.</div><div class="socials">${UPGRAD_SOCIAL.links.map(([n, u, c]) => `<a href="${u}" target="_blank" rel="noopener" style="--c:${c}">${n}</a>`).join('')}</div></div>`));

  app.innerHTML = `${topbar()}<div class="scroll" id="feed">
    <div class="pad" style="padding-top:14px"><div class="row between"><div><div class="mute small" style="font-weight:800">${hello}</div><div class="h2">${esc(S.name)}</div></div><button class="tag pri" id="stg" style="font-size:12px;padding:6px 10px">${esc(STAGES[st].name)} ▾</button></div></div>
    <div class="stories">${stories.map(([k, l, i, c, dot]) => `<button class="story" data-go="${k}"><span class="ring ${dot ? 'new' : ''}"><span style="background:${c}">${ic(i, 26)}</span></span>${l}</button>`).join('')}</div>
    <div class="feed pad">${cards.join('')}<div class="col center" style="padding:16px 0 30px">${mascot('happy', 70)}<div class="mute small" style="font-weight:800">You're all caught up</div></div></div>
  </div>${nav('home')}`;
  bindNav();
  $('#stg').onclick = stageSheet;
  const goMap = {
    lesson: () => cur && (S.hearts <= 0 ? outOfHearts() : go(lesson, cur.ui, cur.li)),
    quests: () => go(quests), league: () => go(league), jobs: () => { S.tab = 'jobs'; go(jobs); },
    courses: () => openCourses(), tour: () => go(tournaments), swipe: () => go(swipeRush), bug: () => go(bugHunt), boss: () => boss && go(bossFight, boss.ui),
    course: () => openCourses('swdev'), free: () => openCourses(LANG_META[S.track].course),
    resume: () => { const cs = courseStats('swdev'); cs.next ? go(courseItem, 'swdev', cs.next.mi, cs.next.ii) : openCourses('swdev'); }, masterclass: () => toast('Seat saved (demo)'),
    alumni: () => toast('Alumni network opens here (demo)'), rsvp: () => toast("RSVP saved (demo)"), referral: () => toast('Referral link copied (demo)'),
    yt: () => { $('#ytv').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=UU${UPGRAD_SOCIAL.youtubeChannel.slice(2)}&autoplay=1" title="upGrad on YouTube" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`; },
  };
  $$('[data-go]').forEach(b => b.onclick = () => { sfx.tap(); (goMap[b.dataset.go] || (() => {}))(); });
  $$('[data-like]').forEach(b => b.onclick = () => { S.likes = S.likes || {}; const id = b.dataset.like; S.likes[id] = !S.likes[id]; save(); b.classList.toggle('on', S.likes[id]); b.innerHTML = `${ic(S.likes[id] ? 'heart' : 'heartline', 22)} ${S.likes[id] ? 'Liked' : 'Like'}`; if (S.likes[id]) buzz(10); });
  $$('[data-save]').forEach(b => b.onclick = () => { S.saved = S.saved || {}; const id = b.dataset.save; S.saved[id] = !S.saved[id]; save(); b.innerHTML = `${ic('bookmark', 20)} ${S.saved[id] ? 'Saved' : 'Save'}`; toast(S.saved[id] ? 'Saved to your profile' : 'Removed'); });
  if (fresh.length) pushBanner(fresh[0]);
}

/* ================= Jobs ================= */
function jobs() {
  const ok = rankOk(), st = S.stage || 'learner';
  const pts = Math.max(0, 1300 - S.rating);
  const applied = S.applied || {};
  const visible = JOBS.filter(j => (j.tier !== 'alumni' || st === 'alumni') && (j.langs ? j.langs.includes(S.track) : (!j.skills.includes('Python') || S.track === 'python')));
  const jobCard = (j, i) => {
    const locked = j.tier === 'exclusive' && !ok;
    return `<div class="card col job ${locked ? 'locked' : ''}" style="gap:8px">
      <div class="row" style="align-items:flex-start"><span class="av" style="background:${AV_COLORS[i % AV_COLORS.length]};border-radius:12px">${esc(j.co[0])}</span><div style="flex:1;min-width:0"><b style="font-size:16px">${esc(j.role)}</b><div class="small mute" style="font-weight:700">${esc(j.co)} · ${esc(j.loc)}</div></div>${j.tier === 'exclusive' ? `<span class="tag pri">${locked ? 'TOP 10%' : 'BESPOKE'}</span>` : j.tier === 'alumni' ? '<span class="tag" style="background:var(--good-l);color:var(--good-d)">ALUMNI</span>' : ''}</div>
      <div class="row" style="flex-wrap:wrap;gap:6px">${j.skills.map(s => `<span class="tag">${esc(s)}</span>`).join('')}<span class="spacer"></span><b class="small">${esc(j.pay)}</b></div>
      ${locked ? `<div class="small" style="font-weight:800;color:var(--pri-d)">${ic('lock', 14)} Unlocks at top ${RANK_GOAL}% · ${pts} rating points to go</div>` : `<button class="b3 ${applied[j.role] ? 'ghost' : ''}" data-apply="${i}" ${applied[j.role] ? 'disabled' : ''}>${applied[j.role] ? 'Interest sent' : 'Apply with my profile'}</button>`}
    </div>`;
  };
  app.innerHTML = `${topbar()}<div class="scroll pad col" style="padding-top:16px;padding-bottom:24px">
    
    <div class="card" style="background:var(--gem);border:0;color:#fff;box-shadow:0 5px 0 #1782d6">
      <div style="font-size:12px;font-weight:900;letter-spacing:.08em;opacity:.9">YOUR RANK</div>
      <div class="row between" style="align-items:flex-end"><div class="h1" style="color:#fff">Top ${topPct()}%</div><div style="text-align:right;font-weight:800">Rating ${fmt(S.rating)}<br>Job-ready ${jobReady()}/100</div></div>
      <div class="qbar" style="margin:10px 0 6px;background:rgba(255,255,255,.3)"><i style="width:${Math.min(100, (60 - topPct()) / (60 - RANK_GOAL) * 100)}%;background:#fff"></i></div>
      <div style="font-weight:800;font-size:14px">${ok ? 'You have unlocked bespoke job opportunities.' : `Reach the top ${RANK_GOAL}% to unlock bespoke roles: ${pts} rating points, about ${Math.ceil(pts / 15)} ranked wins.`}</div>
      <div class="row" style="gap:8px;margin-top:12px">${ok ? '' : '<button class="b3 white" id="climb">Play ranked</button>'}<button class="b3 white" id="lg" style="${ok ? '' : 'background:rgba(255,255,255,.2);color:#fff;box-shadow:none'}">Leaderboard</button></div>
    </div>
    <div class="h3">Get interview-ready</div>
    <div class="arc">
      <button class="press arcard" id="g-int" style="--c:#efeaff"><div class="art">${ic('mic', 44, 'var(--pri)')}</div><div class="tx"><b>AI mock interview</b><span>${(INTERVIEW[S.track] || []).length} questions · instant feedback</span>${S.interview ? `<span class="tag pri" style="margin-top:6px;align-self:flex-start">LAST ${S.interview.score}%</span>` : ''}</div></button>
      <button class="press arcard" id="g-test" style="--c:#ddf8e8"><div class="art">${ic('target', 44, 'var(--good)')}</div><div class="tx"><b>AI skill test</b><span>Adapts to your level</span>${S.test ? `<span class="tag" style="margin-top:6px;align-self:flex-start;background:var(--good-l);color:var(--good-d)">${esc(S.test.level.toUpperCase())}</span>` : ''}</div></button>
    </div>
    <div class="row between"><div class="h3">Jobs for you</div><span class="mute small" style="font-weight:800">${visible.length} roles · sample</span></div>
    ${visible.map(jobCard).join('')}
    <div class="mute small" style="font-weight:700;text-align:center">Sample companies and roles for this prototype.</div>
  </div>${nav('jobs')}`;
  bindNav();
  if ($('#climb')) $('#climb').onclick = () => go(matchmaking);
  $('#lg').onclick = () => go(league);
  $('#g-int').onclick = () => go(interview);
  $('#g-test').onclick = () => go(skillTest);
  $$('[data-apply]').forEach(b => b.onclick = () => {
    const j = visible[+b.dataset.apply];
    sheet(`<div class="col center"><span class="av" style="width:60px;height:60px;border-radius:16px;font-size:24px;background:var(--gem)">${esc(j.co[0])}</span><div class="h2">${esc(j.role)}</div><div class="mute" style="font-weight:700">${esc(j.co)} will see your rank (top ${topPct()}%), job-ready score (${jobReady()}/100)${S.interview ? `, mock interview (${S.interview.score}%)` : ''} and skills.</div></div><button class="b3" data-y>Send my profile</button><button class="b3 text" data-n>Cancel</button>`,
      (sb, c) => { $('[data-n]', sb).onclick = c; $('[data-y]', sb).onclick = () => { S.applied = { ...(S.applied || {}), [j.role]: true }; save(); c(); sfx.win(); go(jobs); toast('Interest sent (demo)'); }; });
  });
}

/* ================= AI mock interview ================= */
function interview() {
  const qs = INTERVIEW.pro.map((q, i) => i === 1 ? LANG_META[S.track].iq : q);
  const res = []; let i = 0;
  app.innerHTML = `<div class="lhead"><button class="xbtn" id="x">${ic('x', 26)}</button><div style="flex:1"><b>AI mock interview</b><div class="small mute" style="font-weight:700" id="qn">Question 1 of ${qs.length}</div></div><span class="aiav">${ic('spark', 20)}</span></div>
    <div class="scroll pad chat" id="chat"></div>
    <div class="foot" id="foot"><textarea id="ans" rows="3" placeholder="Type your answer…"></textarea><div class="row" style="gap:10px"><button class="b3 ghost" id="skip" style="flex:1">Skip</button><button class="b3" id="send" style="flex:2" disabled>Send answer</button></div></div>`;
  const chat = $('#chat'), ans = $('#ans');
  const add = (who, html) => { const d = document.createElement('div'); d.className = `msg ${who}`; d.innerHTML = html; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; };
  const typing = async ms => { const d = add('ai', '<span class="dots"><i></i><i></i><i></i></span>'); await wait(ms); d.remove(); };
  const ask = async () => { await typing(700); add('ai', `<b>Q${i + 1}.</b> ${esc(qs[i].q)}`); $('#qn').textContent = `Question ${i + 1} of ${qs.length}`; ans.disabled = false; ans.focus({ preventScroll: true }); };
  const grade = (q, text) => {
    const low = text.toLowerCase(), words = text.trim().split(/\s+/).filter(Boolean).length;
    const hits = q.keys.filter(k => low.includes(k)), miss = q.keys.filter(k => !low.includes(k));
    const score = text.trim() ? Math.max(1, Math.min(5, 1 + hits.length + (words >= 25 ? 1 : 0))) : 0;
    const tips = [];
    if (hits.length) tips.push(`Good: you covered ${hits.slice(0, 3).map(h => `“${h}”`).join(', ')}.`);
    if (miss.length) tips.push(`To strengthen it, also mention ${miss.slice(0, 2).map(h => `“${h}”`).join(' and ')}.`);
    if (words && words < 15) tips.push('Aim for 3–4 sentences with a concrete example.');
    return { score, tips, words, hits };
  };
  const answer = async text => {
    ans.disabled = true; $('#send').disabled = true;
    if (text) add('me', esc(text)); else add('me', '<i>Skipped</i>');
    ans.value = '';
    const g = grade(qs[i], text); res.push({ q: qs[i].q, ...g });
    await typing(900);
    add('ai', `<div class="stars">${[1, 2, 3, 4, 5].map(k => ic('star', 16, k <= g.score ? 'var(--gold)' : '#d2d4e0')).join('')}</div>${text ? g.tips.map(esc).join('<br>') : 'No problem. In a real interview, try to say something, even a partial answer.'}`);
    i++;
    if (i < qs.length) ask(); else { await wait(900); report(); }
  };
  const report = () => {
    const overall = Math.round(res.reduce((a, r) => a + r.score, 0) / (res.length * 5) * 100);
    S.interview = { score: overall, at: Date.now() }; addXp(20); markToday(); save();
    const strong = res.filter(r => r.score >= 4), weak = res.filter(r => r.score <= 2);
    app.innerHTML = `<div class="scroll pad col" style="padding-top:28px;padding-bottom:16px;gap:16px">
        <div class="col center" style="gap:6px"><span class="aiav big">${ic('spark', 40)}</span><div class="h1">${overall}% interview score</div><div class="mute" style="font-weight:800">${overall >= 70 ? 'Interview-ready. Nice work!' : overall >= 40 ? 'Getting there. A few answers need more depth.' : 'Keep practising. Use the tips below.'}</div></div>
        <div class="card col" style="gap:0">${res.map((r, k) => `<div class="rrow"><span class="rn">${k + 1}</span><div style="flex:1;min-width:0"><b class="small">${esc(r.q)}</b><div class="qbar" style="height:10px;margin-top:6px"><i style="width:${r.score * 20}%;background:${r.score >= 4 ? 'var(--good)' : r.score >= 3 ? 'var(--gold)' : 'var(--bad)'}"></i></div></div><b>${r.score}/5</b></div>`).join('')}</div>
        <div class="rep good"><div class="rh">${ic('check', 18)} Strong answers</div>${strong.length ? strong.map(r => `<div class="ri"><b>${esc(r.q)}</b><span>${esc(r.tips[0] || '')}</span></div>`).join('') : '<div class="ri"><span>None yet. Add concrete examples and key terms.</span></div>'}</div>
        <div class="rep bad"><div class="rh">${ic('target', 18)} Work on</div>${weak.length ? weak.map(r => `<div class="ri"><b>${esc(r.q)}</b><span>${esc(r.tips.find(t => t.startsWith('To')) || 'Give a fuller answer with an example.')}</span></div>`).join('') : '<div class="ri"><span>No weak answers. Try the Pro track questions next!</span></div>'}</div>
        <div class="mute small" style="font-weight:700;text-align:center">Prototype: feedback is rule-based. In production an AI model would score answers and follow up.</div>
      </div><div class="foot" style="border:0"><button class="b3" id="again">Retake interview</button><button class="b3 text" id="done">Back to Jobs</button></div>`;
    $('#again').onclick = () => go(interview);
    $('#done').onclick = () => { S.tab = 'jobs'; go(jobs); };
  };
  ans.oninput = () => { $('#send').disabled = !ans.value.trim(); };
  $('#send').onclick = () => answer(ans.value.trim());
  $('#skip').onclick = () => answer('');
  $('#x').onclick = () => { S.tab = 'jobs'; go(jobs); };
  (async () => { await typing(500); add('ai', `Hi ${esc(S.name)}, I'm your AI interviewer. I'll ask ${qs.length} questions for a ${S.track === 'pro' ? 'software engineer' : 'junior developer'} role and give feedback after each answer. Ready?`); ask(); })();
}

/* ================= AI adaptive skill test ================= */
function skillTest() {
  const us = units(), pools = us.map(u => shuffle(u.lessons.flatMap(l => l.ex)));
  const total = 8;
  let lvl = Math.floor(us.length / 2), n = 0, ctl; const log = [];
  app.innerHTML = `<div class="lhead"><button class="xbtn" id="x">${ic('x', 26)}</button><div class="bar"><i id="pb" style="width:0%;background:var(--pri)"></i></div><span class="tag pri" id="lv"></span></div>
    <div class="scroll" id="body"></div><div class="foot" id="foot"></div>`;
  const body = $('#body'), foot = $('#foot');
  const next = () => {
    if (n >= total) return done();
    const pool = pools[lvl].length ? pools[lvl] : (pools[lvl] = shuffle(us[lvl].lessons.flatMap(l => l.ex)));
    const ex = pool.pop();
    $('#lv').textContent = `LEVEL ${lvl + 1}/${us.length}`;
    foot.className = 'foot'; foot.innerHTML = `<button class="b3 good" id="chk" disabled>Check</button>`; body.scrollTop = 0;
    ctl = mount(body, ex, ok => { const c = $('#chk'); if (c) c.disabled = !ok; });
    body.querySelector('.ex').insertAdjacentHTML('afterbegin', `<div class="tag" style="align-self:flex-start">${esc(us[lvl].title.toUpperCase())} · QUESTION ${n + 1} OF ${total}</div>`);
    $('#chk').onclick = async () => {
      $('#chk').disabled = true; const ok = await ctl.check();
      log.push({ lvl, ok, unit: us[lvl].title, type: ex.type }); n++; trackEx(ex, ok);
      $('#pb').style.width = `${n / total * 100}%`;
      ok ? sfx.good() : sfx.bad();
      const from = lvl; lvl = ok ? Math.min(us.length - 1, lvl + 1) : Math.max(0, lvl - 1);
      foot.className = `foot ${ok ? 'good' : 'bad'}`;
      foot.innerHTML = `<div class="fmsg"><span class="ic">${ic(ok ? 'check' : 'x', 24, ok ? 'var(--good)' : 'var(--bad)')}</span><div style="min-width:0"><div class="t">${ok ? 'Correct' : 'Not quite'}</div><div class="sub">${lvl > from ? 'Next question is harder.' : lvl < from ? 'Next question is a bit easier.' : 'Staying at this level.'}</div></div></div><button class="b3 ${ok ? 'good' : 'bad'}" id="cont">Continue</button>`;
      $('#cont').onclick = next;
    };
  };
  const done = () => {
    const pts = log.reduce((a, l) => a + (l.ok ? l.lvl + 1 : 0), 0), max = log.reduce((a, l) => a + l.lvl + 1, 0);
    const pct = Math.round(pts / Math.max(1, max) * 100), top = Math.max(...log.filter(l => l.ok).map(l => l.lvl), -1);
    const level = top >= us.length - 1 && pct >= 60 ? 'Advanced' : top >= 1 || pct >= 50 ? 'Intermediate' : 'Beginner';
    S.test = { level, pct, at: Date.now() }; addXp(25); markToday(); save();
    const by = us.map((u, k) => ({ u: u.title, a: log.filter(l => l.lvl === k).length, c: log.filter(l => l.lvl === k && l.ok).length }));
    app.innerHTML = `<div class="scroll pad col" style="padding-top:28px;padding-bottom:16px;gap:16px">
        <div class="col center" style="gap:6px">${mascot(level === 'Beginner' ? 'happy' : 'cheer', 110)}<div class="h1">${level}</div><div class="mute" style="font-weight:800">${pct}% weighted score · ${log.filter(l => l.ok).length}/${log.length} correct</div></div>
        <div class="card col" style="gap:0"><div class="h3" style="margin-bottom:6px">By topic</div>${by.map(b => `<div class="rrow"><div style="flex:1"><b>${esc(b.u)}</b><div class="qbar" style="height:10px;margin-top:6px"><i style="width:${b.a ? b.c / b.a * 100 : 0}%;background:${b.a && b.c / b.a >= .6 ? 'var(--good)' : 'var(--bad)'}"></i></div></div><span class="small mute" style="font-weight:800">${b.a ? `${b.c}/${b.a}` : 'not tested'}</span></div>`).join('')}</div>
        <div class="card row" style="background:var(--soft);border:0">${ic('brief', 28, 'var(--gem)')}<div><b>Job-ready score: ${jobReady()}/100</b><div class="small mute" style="font-weight:700">Your test result now shows on job applications.</div></div></div>
        <div class="mute small" style="font-weight:700;text-align:center">Prototype: difficulty adapts with simple rules. In production an AI model would pick questions.</div>
      </div><div class="foot" style="border:0"><button class="b3" id="ok">Back to Jobs</button></div>`;
    $('#ok').onclick = () => { S.tab = 'jobs'; go(TABS[S.tab]); };
  };
  $('#x').onclick = () => go(TABS[S.tab] || home);
  next();
}

/* ================= Courses (inside the Learn tab) ================= */
const courseById = id => COURSES.find(c => c.id === id);
const playable = c => c.modules.every(m => m.items);
const ckey = (cid, mi, ii) => `${cid}:${mi}:${ii}`;
function myCourses() {
  const st = S.stage || 'learner', out = [];
  if (st === 'learner' || st === 'alumni') out.push('swdev');
  Object.keys(S.freeCourses || {}).forEach(id => { if (!out.includes(id)) out.push(id); });
  return out;
}
function seedCourse() {
  // demo: a current learner is partway through Module 4; alumni have finished everything
  S.cdone = S.cdone || {};
  if (!S.cseeded) { const c = courseById('swdev'); let n = 0; c.modules.forEach((m, mi) => m.items.forEach((_, ii) => { if (n++ < 12) S.cdone[ckey('swdev', mi, ii)] = true; })); S.cseeded = true; save(); }
}
function isDone(cid, mi, ii) { return (cid === 'swdev' && S.stage === 'alumni') || !!(S.cdone && S.cdone[ckey(cid, mi, ii)]); }
function courseStats(cid) {
  const c = courseById(cid); let total = 0, done = 0, next = null;
  c.modules.forEach((m, mi) => (m.items || []).forEach((it, ii) => { total++; if (isDone(cid, mi, ii)) done++; else if (!next) next = { mi, ii, it, m }; }));
  return { total, done, pct: total ? Math.round(done / total * 100) : 0, next };
}
const ITEM_IC = { video: 'play', read: 'book', quiz: 'target', assign: 'brief' };
const ITEM_LABEL = { video: 'Video', read: 'Reading', quiz: 'Quiz', assign: 'Assignment' };
const itemMeta = it => it.type === 'video' || it.type === 'read' ? `${ITEM_LABEL[it.type]} · ${it.min} min` : it.type === 'quiz' ? `Quiz · ${it.n} questions` : `Assignment · ${it.due}`;
function learnSeg(active) {
  return `<div class="seg" style="margin-top:14px"><button data-lv="path" class="${active === 'path' ? 'on' : ''}">Practice</button><button data-lv="courses" class="${active === 'courses' ? 'on' : ''}">Courses</button></div>`;
}
function bindSeg() { $$('[data-lv]').forEach(b => b.onclick = () => { S.learnView = b.dataset.lv; save(); sfx.tap(); go(learn); }); }
function openCourses(cid) { S.tab = 'learn'; S.learnView = 'courses'; save(); cid ? go(courseHome, cid) : go(learn); }

function courses() {
  seedCourse();
  const st = S.stage || 'learner', mine = myCourses();
  const card = id => {
    const c = courseById(id), s = courseStats(id), alum = id === 'swdev' && st === 'alumni';
    return `<div class="ccard" style="--cc:${c.color}"><div class="chead"><span class="tag" style="background:rgba(255,255,255,.22);color:#fff">${alum ? 'COMPLETED' : esc(c.tag.toUpperCase())}</span><div class="h3" style="color:#fff;font-size:19px;margin-top:6px">${esc(c.name)}</div><div style="opacity:.9;font-weight:700;font-size:13px">${esc(c.mode)}</div></div>
      <div class="pbody" style="padding-top:12px">
        <div class="row between small" style="font-weight:800"><span>${s.done} of ${s.total} items</span><span>${s.pct}%</span></div>
        <div class="qbar" style="margin:6px 0 12px;height:12px"><i style="width:${s.pct}%;background:${c.color}"></i></div>
        ${alum ? `<button class="b3" data-cert="${id}" style="background:${c.color};box-shadow:0 4px 0 color-mix(in srgb,${c.color} 70%,#000)">View certificate</button><button class="b3 text" data-open="${id}">Revisit course</button>`
          : s.next ? `<div class="small mute" style="font-weight:800;margin-bottom:8px">Up next: ${esc(s.next.it.t)} · ${esc(itemMeta(s.next.it))}</div><button class="b3" data-resume="${id}" style="background:${c.color};box-shadow:0 4px 0 color-mix(in srgb,${c.color} 70%,#000)">Continue</button><button class="b3 text" data-open="${id}">Course overview</button>`
          : `<button class="b3" data-open="${id}">Review course</button>`}
      </div></div>`;
  };
  const others = COURSES.filter(c => !mine.includes(c.id));
  app.innerHTML = `${topbar()}<div class="scroll pad col" id="cScroll" style="padding-bottom:24px">
    ${learnSeg('courses')}
    ${reelsRow()}
    ${mine.length ? `<div class="h3">${st === 'alumni' ? 'Your courses' : 'Continue learning'}</div>${mine.map(card).join('')}` : `<div class="card col center" style="gap:8px">${mascot('wave', 90)}<div class="h3">No courses yet</div><div class="mute small" style="font-weight:700">Start a free course below, or explore upGrad programs.</div></div>`}
    <div class="h3">${st === 'new' ? 'Start for free' : 'Explore more'}</div>
    ${others.map(c => `<button class="press li clist" data-open="${c.id}"><span class="cic" style="background:${c.color}">${ic(c.price === 'Free' ? 'play' : 'book', 22)}</span><span style="flex:1;min-width:0"><b>${esc(c.name)}</b><div class="small mute" style="font-weight:700">${esc(c.dur)} · ${esc(c.mode)}</div></span><span class="tag ${c.price === 'Free' ? '' : 'pri'}" style="${c.price === 'Free' ? 'background:var(--good-l);color:var(--good-d)' : ''}">${c.price === 'Free' ? 'FREE' : 'PROGRAM'}</span></button>`).join('')}
    <div class="mute small" style="font-weight:700;text-align:center">Sample catalogue for this prototype.</div>
  </div>${nav('learn')}`;
  bindNav(); bindSeg(); bindReels();
  $$('[data-open]').forEach(b => b.onclick = () => go(courseHome, b.dataset.open));
  $$('[data-resume]').forEach(b => b.onclick = () => { const s = courseStats(b.dataset.resume); go(courseItem, b.dataset.resume, s.next.mi, s.next.ii); });
  $$('[data-cert]').forEach(b => b.onclick = () => certificate(b.dataset.cert));
}
function certificate(id) {
  const c = courseById(id);
  sheet(`<div class="cert" style="--cc:${c.color}"><div class="small" style="font-weight:900;letter-spacing:.1em;color:var(--mute)">CERTIFICATE OF COMPLETION</div><div class="h2" style="margin:8px 0 2px">${esc(S.name)}</div><div class="mute" style="font-weight:700">has completed</div><div class="h3" style="margin:6px 0;color:${c.color}">${esc(c.name)}</div><div class="small mute" style="font-weight:700">upGrad · sample certificate</div></div><button class="b3" data-c>Share on LinkedIn (demo)</button><button class="b3 text" data-x>Close</button>`,
    (b, close) => { $('[data-c]', b).onclick = () => { close(); toast('Shared (demo)'); }; $('[data-x]', b).onclick = close; });
}
function courseHome(cid) {
  seedCourse();
  const c = courseById(cid), mine = myCourses().includes(cid), s = courseStats(cid);
  const canPlay = mine && playable(c);
  app.innerHTML = `<div class="chero" style="--cc:${c.color}"><button class="xbtn" id="x" style="color:#fff;opacity:.85">${ic('x', 26)}</button><span class="tag" style="background:rgba(255,255,255,.22);color:#fff;align-self:flex-start">${esc(c.tag.toUpperCase())}</span><div class="h2" style="color:#fff">${esc(c.name)}</div><div style="font-weight:700;opacity:.92">${esc(c.dur)} · ${esc(c.mode)}</div>
      ${canPlay ? `<div class="qbar" style="margin-top:8px;background:rgba(255,255,255,.3)"><i style="width:${s.pct}%;background:#fff"></i><span style="color:${c.color}">${s.pct}% complete</span></div>` : ''}</div>
    <div class="scroll pad col" style="padding-top:14px;padding-bottom:20px">
      <div class="mute" style="font-weight:700">${esc(c.about)}</div>
      ${c.modules.map((m, mi) => {
        const items = m.items || [], done = items.filter((_, ii) => isDone(cid, mi, ii)).length;
        const open = canPlay && (S.openMod?.[cid] ?? (s.next ? s.next.mi : 0)) === mi;
        return `<div class="mod ${open ? 'open' : ''}"><button class="modh" data-mod="${mi}"><span class="rn" style="${items.length && done === items.length ? `background:${c.color};color:#fff` : ''}">${items.length && done === items.length ? ic('check', 14) : mi + 1}</span><span style="flex:1;min-width:0;text-align:left"><b>${esc(m.t)}</b><div class="small mute" style="font-weight:700">${items.length ? `${done}/${items.length} done` : 'Included in the program'}</div></span>${canPlay ? `<span class="chev">${open ? '⌃' : '⌄'}</span>` : ic('lock', 18, 'var(--mute)')}</button>
          ${open ? items.map((it, ii) => `<button class="itemr" data-it="${mi}:${ii}"><span class="iic ${isDone(cid, mi, ii) ? 'done' : ''}" style="--cc:${c.color}">${ic(isDone(cid, mi, ii) ? 'check' : ITEM_IC[it.type], 18)}</span><span style="flex:1;min-width:0;text-align:left"><b class="small" style="font-size:14.5px">${esc(it.t)}</b><div class="small mute" style="font-weight:700">${esc(itemMeta(it))}</div></span>${s.next && s.next.mi === mi && s.next.ii === ii ? '<span class="tag pri">UP NEXT</span>' : ''}</button>`).join('') : ''}
        </div>`;
      }).join('')}
    </div>
    <div class="foot">${canPlay ? (s.next ? `<button class="b3" id="cont" style="background:${c.color};box-shadow:0 4px 0 color-mix(in srgb,${c.color} 70%,#000)">${s.done ? 'Continue' : 'Start'}: ${esc(s.next.it.t)}</button>` : `<button class="b3 good" id="done">Course complete</button>`)
      : c.price === 'Free' ? `<button class="b3 good" id="enrol">Start free course</button>`
      : `<button class="b3" id="cb">Request a callback</button><button class="b3 text" id="br">Download brochure (demo)</button>`}</div>`;
  $('#x').onclick = () => openCourses();
  $$('[data-mod]').forEach(b => b.onclick = () => { if (!canPlay) return toast(c.price === 'Free' ? 'Start the course to open modules' : 'Enrol to unlock this module'); S.openMod = { ...(S.openMod || {}), [cid]: (S.openMod?.[cid] ?? (s.next ? s.next.mi : 0)) === +b.dataset.mod ? -1 : +b.dataset.mod }; go(courseHome, cid); });
  $$('[data-it]').forEach(b => b.onclick = () => { const [mi, ii] = b.dataset.it.split(':').map(Number); go(courseItem, cid, mi, ii); });
  if ($('#cont')) $('#cont').onclick = () => go(courseItem, cid, s.next.mi, s.next.ii);
  if ($('#done')) $('#done').onclick = () => toast('All items complete');
  if ($('#enrol')) $('#enrol').onclick = () => { S.freeCourses = { ...(S.freeCourses || {}), [cid]: true }; save(); sfx.win(); toast('Enrolled'); go(courseHome, cid); };
  if ($('#cb')) $('#cb').onclick = () => sheet(`<div class="col center">${mascot('happy', 80)}<div class="h2">Talk to a counsellor</div><div class="mute" style="font-weight:700">A learning counsellor will call you about ${esc(c.name)}.</div></div><button class="b3" data-y>Request a callback</button><button class="b3 text" data-n>Not now</button>`,
    (sb, close) => { $('[data-n]', sb).onclick = close; $('[data-y]', sb).onclick = () => { close(); toast('Callback requested (demo)'); }; });
  if ($('#br')) $('#br').onclick = () => toast('Brochure download (demo)');
}
function courseItem(cid, mi, ii) {
  const c = courseById(cid), m = c.modules[mi], it = m.items[ii];
  const flat = []; c.modules.forEach((mm, a) => (mm.items || []).forEach((_, b) => flat.push([a, b])));
  const pos = flat.findIndex(([a, b]) => a === mi && b === ii), nextPos = flat[pos + 1];
  const complete = () => { S.cdone = S.cdone || {}; const first = !S.cdone[ckey(cid, mi, ii)]; S.cdone[ckey(cid, mi, ii)] = true; if (first) { addXp(5); markToday(); } save(); };
  const nextBtn = `<button class="b3" id="nx" style="background:${c.color};box-shadow:0 4px 0 color-mix(in srgb,${c.color} 70%,#000)">${nextPos ? 'Next: ' + esc(c.modules[nextPos[0]].items[nextPos[1]].t) : 'Back to course'}</button>`;
  const goNext = () => nextPos ? go(courseItem, cid, nextPos[0], nextPos[1]) : go(courseHome, cid);
  app.innerHTML = `<div class="lhead"><button class="xbtn" id="x">${ic('x', 26)}</button><div style="flex:1;min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.t)}</b><div class="small mute" style="font-weight:700">${esc(m.t)} · ${ITEM_LABEL[it.type]}</div></div></div>
    <div class="scroll" id="body"></div><div class="foot" id="foot"></div>`;
  const body = $('#body'), foot = $('#foot');
  $('#x').onclick = () => go(courseHome, cid);
  let iv = null; cleanup = () => clearInterval(iv);
  if (it.type === 'video') {
    // simulated lecture player (no real video in the prototype)
    let t = 0, playing = false, speed = 1; const len = it.min * 60;
    const lines = ['Welcome back. In this lecture we will look at ' + it.t.toLowerCase() + '.', 'Let us start with a simple example on screen.', 'Notice how each line runs in order, top to bottom.', 'Try pausing here and typing this out yourself.', 'Here is the most common mistake learners make…', 'To recap: practise this with the quiz at the end of the module.'];
    const fmtT = x => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;
    body.innerHTML = `<div class="player" style="--cc:${c.color}"><div class="pscreen"><div class="pslide"><span class="small" style="font-weight:900;letter-spacing:.08em;opacity:.8">${esc(m.t.toUpperCase())}</span><div class="h2" style="color:#fff">${esc(it.t)}</div></div><button class="pbtn" id="pp">${ic('play', 34)}</button><div class="cap" id="cap"></div></div>
        <div class="pctl"><span class="mono small" id="tc">0:00</span><div class="ptrack" id="tr"><i id="tf"></i></div><span class="mono small">${fmtT(len)}</span><button class="tag pri" id="sp">1×</button></div></div>
      <div class="pad col" style="padding-top:14px;gap:10px"><div class="h3">About this lecture</div><div class="mute" style="font-weight:700">${esc(it.t)} · ${it.min} min · ${esc(c.name)}. Sample lecture player: no real video in this prototype.</div>
      <div class="card row" style="background:var(--soft);border:0">${ic('target', 24, 'var(--pri)')}<div class="small" style="font-weight:800">Tip: lectures count as complete when you watch to the end, or tap "Mark as complete".</div></div></div>`;
    const draw = () => { $('#tf').style.width = `${t / len * 100}%`; $('#tc').textContent = fmtT(t); $('#cap').textContent = playing ? lines[Math.min(lines.length - 1, Math.floor(t / len * lines.length))] : ''; $('#pp').innerHTML = ic(playing ? 'pause' : 'play', 34); $('#pp').classList.toggle('dim', playing); };
    const toggle = () => { playing = !playing; clearInterval(iv); if (playing) iv = setInterval(() => { t = Math.min(len, t + len / 40 * speed); draw(); if (t >= len) { playing = false; clearInterval(iv); finish(); } }, 250); draw(); };
    $('#pp').onclick = toggle;
    $('#tr').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); t = Math.max(0, Math.min(len, (e.clientX - r.left) / r.width * len)); draw(); };
    $('#sp').onclick = () => { speed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1; $('#sp').textContent = `${speed}×`; };
    const finish = () => { complete(); draw(); foot.className = 'foot good'; foot.innerHTML = `<div class="fmsg"><span class="ic">${ic('check', 24, 'var(--good)')}</span><div><div class="t">Lecture complete</div><div class="sub">+5 XP</div></div></div>${nextBtn}`; $('#nx').onclick = goNext; };
    foot.innerHTML = `<button class="b3 ghost" id="mk">${isDone(cid, mi, ii) ? 'Completed · go to next' : 'Mark as complete'}</button>`;
    $('#mk').onclick = () => { if (isDone(cid, mi, ii)) return goNext(); t = len; playing = false; clearInterval(iv); finish(); };
    draw();
  } else if (it.type === 'read') {
    body.innerHTML = `<article class="pad col reading" style="padding-top:12px;gap:14px"><div class="h1" style="font-size:26px">${esc(it.t)}</div><div class="mute small" style="font-weight:800">${it.min} min read · ${esc(m.t)}</div>
      <p>${esc(it.t)} is one of the ideas you will use every day as a developer. Read the key points below, then try them in the next quiz.</p>
      <div class="card col" style="gap:10px;background:var(--soft);border:0"><b>Key ideas</b>${it.points.map(p => `<div class="row" style="align-items:flex-start;gap:10px"><span style="color:${c.color};flex:none;margin-top:2px">${ic('check', 18)}</span><span style="font-weight:700">${esc(p)}</span></div>`).join('')}</div>
      <p class="mute small" style="font-weight:700">Sample reading for this prototype.</p></article>`;
    foot.innerHTML = `<button class="b3" id="mk" style="background:${c.color};box-shadow:0 4px 0 color-mix(in srgb,${c.color} 70%,#000)">${isDone(cid, mi, ii) ? 'Next' : 'Mark as read'}</button>`;
    $('#mk').onclick = () => { complete(); sfx.good(); goNext(); };
  } else if (it.type === 'quiz') {
    const pool = shuffle(COURSE_QUIZ).slice(0, it.n);
    let k = 0, right = 0, ctl;
    const ask = () => {
      if (k >= pool.length) {
        const pass = right >= Math.ceil(pool.length * .6); if (pass) complete();
        body.innerHTML = `<div class="col center pad" style="padding-top:40px;gap:12px">${mascot(pass ? 'cheer' : 'sad', 120)}<div class="h1">${right}/${pool.length} correct</div><div class="mute" style="font-weight:800">${pass ? 'Quiz passed. Nice!' : 'You need 2 of 3 to pass. Try again.'}</div></div>`;
        foot.className = 'foot'; foot.innerHTML = pass ? nextBtn : `<button class="b3" id="re">Retry quiz</button>`;
        if (pass) $('#nx').onclick = goNext; else $('#re').onclick = () => go(courseItem, cid, mi, ii);
        return;
      }
      foot.className = 'foot'; foot.innerHTML = `<button class="b3 good" id="chk" disabled>Check</button>`; body.scrollTop = 0;
      ctl = mount(body, pool[k], ok => { const b = $('#chk'); if (b) b.disabled = !ok; });
      body.querySelector('.ex').insertAdjacentHTML('afterbegin', `<span class="tag pri" style="align-self:flex-start">QUESTION ${k + 1} OF ${pool.length}</span>`);
      $('#chk').onclick = async () => {
        $('#chk').disabled = true; const ok = await ctl.check(); if (ok) right++; ok ? sfx.good() : sfx.bad();
        foot.className = `foot ${ok ? 'good' : 'bad'}`;
        foot.innerHTML = `<div class="fmsg"><span class="ic">${ic(ok ? 'check' : 'x', 24, ok ? 'var(--good)' : 'var(--bad)')}</span><div style="min-width:0"><div class="t">${ok ? 'Correct' : 'Correct answer:'}</div>${ok ? '' : `<div class="sub">${ctl.reveal()}</div>`}</div></div><button class="b3 ${ok ? 'good' : 'bad'}" id="cont">Continue</button>`;
        $('#cont').onclick = () => { k++; ask(); };
      };
    };
    ask();
  } else {
    const submitted = isDone(cid, mi, ii);
    body.innerHTML = `<div class="pad col" style="padding-top:12px;gap:14px"><div class="h1" style="font-size:26px">${esc(it.t)}</div><span class="tag ${submitted ? '' : 'pri'}" style="align-self:flex-start;${submitted ? 'background:var(--good-l);color:var(--good-d)' : ''}">${submitted ? 'SUBMITTED' : esc(it.due.toUpperCase())}</span>
      <div class="card col" style="gap:8px"><b>Brief</b><div style="font-weight:700">${esc(it.brief)}</div></div>
      <div class="card col" style="gap:6px"><b>Grading</b><div class="small mute" style="font-weight:700">Correctness 50% · Code quality 30% · Documentation 20%. Your mentor reviews it within 3 days.</div></div>
      ${submitted ? '' : `<label class="upload"><input type="file" id="file" hidden><span>${ic('book', 26, 'var(--pri)')}</span><b id="fname">Choose your file</b><span class="small mute" style="font-weight:700">.py, .zip or a link to your repository</span></label>`}</div>`;
    foot.innerHTML = submitted ? nextBtn : `<button class="b3" id="sub" disabled>Submit assignment</button>`;
    if (submitted) $('#nx').onclick = goNext;
    else {
      $('#file').onchange = e => { const f = e.target.files[0]; if (f) { $('#fname').textContent = f.name; $('#sub').disabled = false; } };
      $('#sub').onclick = () => { complete(); sfx.win(); toast('Submitted (demo, the file stays on your device)'); go(courseItem, cid, mi, ii); };
    }
  }
}

/* ================= Tournaments: city, country and private ================= */
// City and country tournaments use a points format (play up to 5 matches; win 3, draw 1).
// Private tournaments are 4 or 8 player knockouts with a join code.
const TOUR_POINTS = { win: 3, draw: 1, loss: 0 }, TOUR_MAX = 5;
const RNAMES = { 4: ['Semi-final', 'Final'], 8: ['Quarter-final', 'Semi-final', 'Final'] };
function tstate() { S.tour = S.tour || { city: null, nation: null, priv: [] }; S.city = S.city || 'Bengaluru'; return S.tour; }
function seededRand(seed) { let s = 0; for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; return () => (s = s * 16807 % 2147483647) / 2147483647; }
function endsIn(dayIdx) { const d = new Date(), target = new Date(d); target.setDate(d.getDate() + ((dayIdx - d.getDay() + 7) % 7 || 7)); target.setHours(21, 0, 0, 0); const h = Math.max(1, Math.round((target - d) / 36e5)); return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : `${h}h`; }
function bigTour(kind) {
  const city = tstate() && S.city;
  return kind === 'city'
    ? { kind, id: `city:${city}:${S.track}`, name: `${city} ${TRACKS[S.track].name} Cup`, scope: 'CITY', icon: 'shield', color: '#ff8a1f', dark: '#d96d06', players: 1240, ends: endsIn(0), size: 12,
        prizes: [['1st', '500 gems + featured to hiring partners in ' + city], ['2nd–3rd', '250 gems'], ['Top 10', 'Qualify for the India Code Championship finals']] }
    : { kind, id: `nation:IN:${S.track}`, name: `India ${TRACKS[S.track].name} Championship`, scope: 'COUNTRY', icon: 'trophy', color: '#7c5cff', dark: '#5b3ce0', players: 18500, ends: endsIn(0), size: 12,
        prizes: [['1st', '2,000 gems + fast-track interviews with partner companies'], ['Top 10', 'Bespoke job matches, whatever your rank'], ['Top 100', 'National finalist badge on your profile']] };
}
function tourEntry(kind) { const t = tstate(); const T = bigTour(kind); if (!t[kind] || t[kind].id !== T.id) t[kind] = null; return t[kind]; }
function tourBoard(kind) {
  const T = bigTour(kind), me = tourEntry(kind), r = seededRand(T.id + day());
  const pool = kind === 'city' ? PLAYERS.map(p => p[0]) : PLAYERS.map(p => `${p[0]} · ${p[1]}`);
  const rows = pool.slice(0, T.size).map((n, i) => ({ n, pts: Math.max(0, Math.round(15 - i * 1.1 - r() * 2)), played: Math.min(TOUR_MAX, 3 + Math.round(r() * 2)) }));
  if (me) rows.push({ n: `${S.name} (you)${kind === 'nation' ? ' · ' + S.city : ''}`, pts: me.pts, played: me.played, me: true });
  rows.sort((a, b) => b.pts - a.pts || (a.me ? -1 : 1));
  // scale ranks to the real field size so "you" sit realistically in a big table
  const myIdx = rows.findIndex(x => x.me);
  const scale = (T.players / rows.length);
  return { rows, myRank: me ? Math.max(1, Math.round((myIdx + 1) * (me.pts >= rows[0].pts ? 1 : scale / 3))) : null };
}
function tourOpp(kind) {
  const [name] = pick(PLAYERS);
  const city = kind === 'city' ? S.city : pick(PLAYERS)[1];
  return { name, city, rating: S.rating + Math.round(rnd(-60, 80)), color: pick(AV_COLORS), botKey: pick(TRACK_BOTS[S.track]), streak: Math.round(rnd(2, 30)) };
}

/* ----- hub ----- */
function tournaments() {
  const t = tstate();
  const big = kind => {
    const T = bigTour(kind), me = tourEntry(kind), b = tourBoard(kind);
    return `<button class="press tcard" data-t="${kind}" style="--tc:${T.color};--td:${T.dark}">
      <div class="thead">${ic(T.icon, 30)}<div style="flex:1;min-width:0;text-align:left"><span class="tag" style="background:rgba(255,255,255,.22);color:#fff">${T.scope} · LIVE</span><b>${esc(T.name)}</b><span>${fmt(T.players)} players · ends in ${T.ends}</span></div></div>
      <div class="tbody">${me ? `<div><b>Rank #${fmt(b.myRank)}</b><span>${me.pts} pts · ${me.played}/${TOUR_MAX} matches played</span></div><span class="tag pri">${me.played >= TOUR_MAX ? 'DONE' : 'PLAY'}</span>` : `<div><b>${esc(T.prizes[0][1])}</b><span>Play up to ${TOUR_MAX} matches · win 3 pts, draw 1</span></div><span class="tag pri">JOIN</span>`}</div>
    </button>`;
  };
  app.innerHTML = `<div class="lhead"><button class="xbtn" id="x">${ic('x', 26)}</button><div class="h3" style="flex:1">Tournaments</div><button class="tag pri" id="city" style="font-size:12px;padding:6px 10px">${ic('home', 12)} ${esc(S.city)} ▾</button></div>
    <div class="scroll pad col" style="padding-bottom:24px">
      <div class="row" style="gap:12px"><div style="flex:1"><div class="h2">Compete and get noticed</div><div class="mute small" style="font-weight:700">City and national winners get featured to hiring partners.</div></div>${ic('trophy', 56, '#e2a300')}</div>
      <div class="h3">Live now</div>
      ${big('city')}${big('nation')}
      <div class="row between"><div class="h3">Private tournaments</div></div>
      <div class="row" style="gap:10px"><button class="b3" id="create" style="flex:1">Create</button><button class="b3 ghost" id="join" style="flex:1">Join with code</button></div>
      ${t.priv.length ? t.priv.slice().reverse().map(p => { const st = privStatus(p); return `<button class="press li" data-p="${p.id}" style="padding:12px 14px;border-top-width:2px"><span class="av" style="background:var(--pri);border-radius:12px">${ic('user', 22)}</span><span style="flex:1;min-width:0"><b>${esc(p.name)}</b><div class="small mute" style="font-weight:700">${p.size} players · code ${esc(p.code)}</div></span><span class="tag ${st.done ? '' : 'pri'}">${esc(st.label)}</span></button>`; }).join('')
        : `<div class="card col center" style="gap:6px;background:var(--soft);border:0">${mascot('happy', 70)}<b>Play with your friends</b><div class="mute small" style="font-weight:700;text-align:center">Create a knockout for 4 or 8 players and share the code.</div></div>`}
      <div class="mute small" style="font-weight:700;text-align:center">Sample players, prizes and numbers for this prototype.</div>
    </div>`;
  $('#x').onclick = () => { S.tab = 'battle'; go(battle); };
  $('#city').onclick = citySheet;
  $$('[data-t]').forEach(b => b.onclick = () => go(bigTourScreen, b.dataset.t));
  $$('[data-p]').forEach(b => b.onclick = () => go(privScreen, b.dataset.p));
  $('#create').onclick = createPriv;
  $('#join').onclick = joinPriv;
}
function citySheet() {
  sheet(`<div class="h2" style="text-align:center">Your city</div><div class="mute small" style="font-weight:700;text-align:center">You compete in this city's City Cup.</div><div class="cities">${CITIES.map(c => `<button class="tile ${c === S.city ? 'sel' : ''}" data-c="${esc(c)}" style="font-family:Nunito;font-weight:800">${esc(c)}</button>`).join('')}</div>`,
    (b, close) => $$('[data-c]', b).forEach(x => x.onclick = () => { S.city = x.dataset.c; save(); close(); go(tournaments); toast(`City set to ${S.city}`); }));
}

/* ----- city / country (points format) ----- */
function bigTourScreen(kind) {
  const T = bigTour(kind), me = tourEntry(kind), b = tourBoard(kind);
  const medal = ['#e2a300', '#b8c0cc', '#e09a5a'];
  app.innerHTML = `<div class="chero" style="--cc:${T.color}"><button class="xbtn" id="x" style="color:#fff;opacity:.85">${ic('x', 26)}</button><span class="tag" style="background:rgba(255,255,255,.22);color:#fff;align-self:flex-start">${T.scope} · LIVE · ENDS IN ${T.ends.toUpperCase()}</span><div class="h2" style="color:#fff">${esc(T.name)}</div><div style="font-weight:700;opacity:.92">${fmt(T.players)} players · up to ${TOUR_MAX} matches · win 3 pts, draw 1</div>
      ${me ? `<div class="row" style="gap:10px;margin-top:6px"><div class="tstat"><b>#${fmt(b.myRank)}</b><span>Your rank</span></div><div class="tstat"><b>${me.pts}</b><span>Points</span></div><div class="tstat"><b>${me.played}/${TOUR_MAX}</b><span>Played</span></div></div>` : ''}</div>
    <div class="scroll pad col" style="padding-top:14px;padding-bottom:20px">
      <div class="card col" style="gap:8px"><div class="h3">Prizes</div>${T.prizes.map(([k, v], i) => `<div class="row" style="align-items:flex-start;gap:10px"><span style="color:${medal[i] || 'var(--pri)'};flex:none">${ic(i === 0 ? 'trophy' : i === 1 ? 'star' : 'brief', 22)}</span><div><b>${esc(k)}</b><div class="small mute" style="font-weight:700">${esc(v)}</div></div></div>`).join('')}</div>
      ${me && me.results.length ? `<div class="card col" style="gap:0"><div class="h3" style="margin-bottom:4px">Your matches</div>${me.results.map((r, i) => `<div class="rrow"><span class="rn">${i + 1}</span><div style="flex:1;min-width:0"><b>${esc(r.opp)}</b><div class="small mute" style="font-weight:700">${r.me}–${r.them}</div></div><span class="rp ${r.pts === 3 ? 'w' : r.pts === 1 ? 'd' : 'l'}">+${r.pts} pts</span></div>`).join('')}</div>` : ''}
      <div class="row between"><div class="h3">Leaderboard</div><span class="small mute" style="font-weight:800">Top ${b.rows.length} shown</span></div>
      <div>${b.rows.map((r, i) => `${kind === 'city' && i === 3 ? '<div class="zone">TOP 3 WIN PRIZES</div>' : ''}<div class="lrow ${r.me ? 'me' : ''}"><span class="lrank" style="${i < 3 ? `color:${medal[i]}` : ''}">${r.me ? '#' + fmt(b.myRank) : i + 1}</span><span class="av" style="width:36px;height:36px;font-size:14px;background:${r.me ? 'var(--pri)' : AV_COLORS[i % AV_COLORS.length]}">${esc(r.n[0])}</span><b style="flex:1;min-width:0;${r.me ? 'color:var(--pri)' : ''}">${esc(r.n)}</b><span class="small mute" style="font-weight:800">${r.played} played</span><b style="width:52px;text-align:right">${r.pts} pts</b></div>`).join('')}</div>
    </div>
    <div class="foot">${!me ? `<button class="b3" id="go" style="background:${T.color};box-shadow:0 4px 0 ${T.dark}">Join tournament · free</button>`
      : me.played < TOUR_MAX ? `<button class="b3" id="go" style="background:${T.color};box-shadow:0 4px 0 ${T.dark}">Play match ${me.played + 1} of ${TOUR_MAX}</button>`
      : `<div class="small mute" style="font-weight:800;text-align:center">You've played all ${TOUR_MAX} matches. Final ranks are announced when it ends.</div>`}</div>`;
  $('#x').onclick = () => go(tournaments);
  if ($('#go')) $('#go').onclick = () => {
    const t = tstate();
    if (!me) { t[kind] = { id: T.id, pts: 0, played: 0, results: [] }; save(); sfx.good(); toast(`Joined ${T.name}`); return go(bigTourScreen, kind); }
    const o = tourOpp(kind);
    go(tourFind, o, { kind, id: T.id, label: T.name });
  };
}
// short "finding a tournament opponent" screen before the VS intro
function tourFind(o, ctx) {
  app.innerHTML = `<div class="scroll col center pad" style="justify-content:center;gap:16px">
    <div class="spin" style="width:56px;height:56px;border-radius:50%;border:5px solid var(--line);border-top-color:var(--pri)"></div>
    <div class="h2">Finding your opponent…</div><div class="mute" style="font-weight:800">${esc(ctx.label)}</div></div>`;
  const t = setTimeout(() => go(vsIntro, o.botKey, o, ctx), 1600 + Math.random() * 1600);
  cleanup = () => clearTimeout(t);
}

/* ----- private knockout ----- */
const code6 = () => 'CG-' + Array.from({ length: 4 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');
function newBracket(name, size, friends, code) {
  const others = shuffle(PLAYERS.map(p => p[0]).filter(n => !friends.includes(n)));
  const players = [S.name + ' (you)', ...friends, ...others].slice(0, size);
  const seeded = [players[0], ...shuffle(players.slice(1))];
  const first = []; for (let i = 0; i < size; i += 2) first.push({ a: seeded[i], b: seeded[i + 1], w: null, score: '' });
  return { id: 'p' + Date.now(), name, code: code || code6(), size, players, rounds: [first], out: false, champion: null };
}
function createPriv() {
  let size = 8; const picked = new Set();
  const friends = PLAYERS.slice(0, 8).map(p => p[0]);
  sheet(`<div class="h2" style="text-align:center">Create a tournament</div>
    <input id="tn" value="${esc(S.name)}'s Friday Fight" maxlength="40" aria-label="Tournament name">
    <div class="seg" id="sz"><button data-s="4">4 players</button><button data-s="8" class="on">8 players</button></div>
    <b>Invite friends</b><div class="mute small" style="font-weight:700;margin-top:-6px">Empty spots are filled with players at your level.</div>
    <div class="cities">${friends.map(f => `<button class="tile" data-f="${esc(f)}" style="font-family:Nunito;font-weight:800">${esc(f)}</button>`).join('')}</div>
    <button class="b3" data-go>Create tournament</button>`,
    (b, close) => {
      $$('[data-s]', b).forEach(x => x.onclick = () => { size = +x.dataset.s; $$('[data-s]', b).forEach(y => y.classList.toggle('on', y === x)); });
      $$('[data-f]', b).forEach(x => x.onclick = () => { const f = x.dataset.f; if (picked.has(f)) picked.delete(f); else if (picked.size < size - 1) picked.add(f); else return toast(`Max ${size - 1} friends`); x.classList.toggle('sel', picked.has(f)); });
      $('[data-go]', b).onclick = () => {
        const name = ($('#tn', b).value || '').trim() || 'Private tournament';
        const p = newBracket(name, size, [...picked]); tstate().priv.push(p); save(); close(); sfx.win();
        go(privScreen, p.id);
        setTimeout(() => sheet(`<div class="col center">${ic('trophy', 56, '#e2a300')}<div class="h2">Tournament created</div><div class="mute" style="font-weight:700">Share this code with your friends:</div><div class="codebox">${esc(p.code)}</div><div class="mute small" style="font-weight:700">Invites sent to ${picked.size} friend${picked.size === 1 ? '' : 's'} (demo).</div></div><button class="b3" data-c>Done</button>`, (sb, c) => $('[data-c]', sb).onclick = c), 300);
      };
    });
}
function joinPriv() {
  sheet(`<div class="h2" style="text-align:center">Join with code</div><input id="jc" placeholder="CG-XXXX" maxlength="7" style="text-transform:uppercase;text-align:center;font:900 22px 'JetBrains Mono',monospace;letter-spacing:.1em" aria-label="Tournament code"><button class="b3" data-go>Join</button><div class="mute small" style="font-weight:700;text-align:center">Prototype: any code joins a sample friends' tournament.</div>`,
    (b, close) => $('[data-go]', b).onclick = () => {
      const c = ($('#jc', b).value || '').trim().toUpperCase();
      if (c.length < 4) return toast('Enter the code your friend shared');
      const host = pick(PLAYERS)[0];
      const p = newBracket(`${host.split(' ')[0]}'s Code Clash`, 8, [host], c.startsWith('CG-') ? c : 'CG-' + c.slice(-4));
      tstate().priv.push(p); save(); close(); sfx.good(); go(privScreen, p.id); toast(`Joined ${p.name}`);
    });
}
const findPriv = id => tstate().priv.find(p => p.id === id);
const isMe = n => n && n.endsWith('(you)');
function myMatch(p) { const r = p.rounds[p.rounds.length - 1]; return r.find(m => (isMe(m.a) || isMe(m.b)) && !m.w); }
function privStatus(p) { return p.champion ? { done: true, label: isMe(p.champion) ? 'CHAMPION' : 'FINISHED' } : p.out ? { done: true, label: 'KNOCKED OUT' } : { done: false, label: RNAMES[p.size][p.rounds.length - 1].toUpperCase() }; }
function simulateRound(p) {
  // fill in every unfinished match in the current round, then build the next round
  const r = p.rounds[p.rounds.length - 1];
  r.forEach(m => { if (!m.w) { const aw = Math.random() < .5; m.w = aw ? m.a : m.b; m.score = aw ? '2–1' : '1–2'; } });
  if (r.length === 1) { p.champion = r[0].w; return; }
  const next = []; for (let i = 0; i < r.length; i += 2) next.push({ a: r[i].w, b: r[i + 1].w, w: null, score: '' });
  p.rounds.push(next);
}
function privScreen(id) {
  const p = findPriv(id); if (!p) return go(tournaments);
  const mm = myMatch(p), names = RNAMES[p.size], st = privStatus(p);
  const total = names.length;
  const col = (ri) => {
    const r = p.rounds[ri];
    const slots = r || Array.from({ length: p.size / 2 ** (ri + 1) }, () => ({ a: null, b: null }));
    return `<div class="bcol"><div class="small" style="font-weight:900;color:var(--mute);letter-spacing:.05em">${names[ri].toUpperCase()}</div><div class="bmatches">${slots.map(m => `<div class="bm ${(isMe(m.a) || isMe(m.b)) ? 'mine' : ''}">${[m.a, m.b].map(n => `<div class="bp ${m.w && m.w === n ? 'win' : m.w ? 'lose' : ''} ${isMe(n) ? 'me' : ''}"><span>${n ? esc(n.replace(' (you)', '')) : 'TBD'}${isMe(n) ? ' <i class="tag pri" style="font-style:normal;font-size:9px;padding:1px 4px">YOU</i>' : ''}</span>${m.w === n ? ic('check', 14) : ''}</div>`).join('')}${m.score ? `<div class="bs">${esc(m.score)}</div>` : ''}</div>`).join('')}</div></div>`;
  };
  const opp = mm ? (isMe(mm.a) ? mm.b : mm.a) : null;
  app.innerHTML = `<div class="chero" style="--cc:#7c5cff"><button class="xbtn" id="x" style="color:#fff;opacity:.85">${ic('x', 26)}</button><span class="tag" style="background:rgba(255,255,255,.22);color:#fff;align-self:flex-start">PRIVATE · ${p.size} PLAYERS · KNOCKOUT</span><div class="h2" style="color:#fff">${esc(p.name)}</div><div class="row" style="gap:8px;font-weight:800"><span>Code</span><span class="codebox sm">${esc(p.code)}</span><button class="tag" id="share" style="background:rgba(255,255,255,.22);color:#fff">SHARE</button></div></div>
    <div class="scroll col" style="padding:14px 0 20px">
      ${p.champion ? `<div class="pad"><div class="card row" style="gap:12px;background:${isMe(p.champion) ? '#fff7df' : 'var(--soft)'};border:0">${isMe(p.champion) ? mascot('cheer', 70) : ic('trophy', 46, '#e2a300')}<div><b style="font-size:17px">${isMe(p.champion) ? 'You are the champion!' : `${esc(p.champion)} won`}</b><div class="small mute" style="font-weight:700">${isMe(p.champion) ? '+100 gems and a Champion badge' : 'Rematch with a new tournament any time.'}</div></div></div></div>` : ''}
      <div class="bracket">${Array.from({ length: total }, (_, ri) => col(ri)).join('')}</div>
      <div class="pad mute small" style="font-weight:700;margin-top:8px">Best of 3 rounds per match. Ties go to the faster solver. Scroll sideways to see the full bracket.</div>
    </div>
    <div class="foot">${mm ? `<button class="b3" id="play">Play your ${names[p.rounds.length - 1].toLowerCase()} vs ${esc(opp.split(' ')[0])}</button>`
      : !p.champion ? `<button class="b3 ghost" id="sim">${p.out ? 'Watch the rest' : 'Waiting for other matches · play on'}</button>` : `<button class="b3" id="again">Create a new tournament</button>`}</div>`;
  $('#x').onclick = () => go(tournaments);
  $('#share').onclick = () => { try { navigator.clipboard.writeText(p.code).then(() => toast('Code copied')).catch(() => toast(`Code: ${p.code}`)); } catch (e) { toast(`Code: ${p.code}`); } };
  if ($('#play')) $('#play').onclick = () => {
    const o = { name: opp, city: S.city, rating: S.rating + Math.round(rnd(-60, 60)), color: pick(AV_COLORS), botKey: pick(TRACK_BOTS[S.track]), streak: Math.round(rnd(2, 30)) };
    go(vsIntro, o.botKey, o, { kind: 'priv', id: p.id, label: `${p.name} · ${names[p.rounds.length - 1]}` });
  };
  if ($('#sim')) $('#sim').onclick = () => { while (!p.champion && !myMatch(p)) simulateRound(p); save(); go(privScreen, p.id); };
  if ($('#again')) $('#again').onclick = createPriv;
  // scroll the bracket to the current round
  const br = $('.bracket'); if (br) br.scrollLeft = (p.rounds.length - 1) * 190;
}
// called by the duel when a tournament match ends
function tourRecord(ctx, me, them, myTime) {
  let won = me > them, draw = me === them;
  if (ctx.kind === 'priv') {
    const p = findPriv(ctx.id), m = myMatch(p); if (!m) return 'Match recorded';
    if (draw) won = myTime < 150; // tie-break: faster solver
    const mine = isMe(m.a) ? m.a : m.b, theirs = isMe(m.a) ? m.b : m.a;
    m.w = won ? mine : theirs; m.score = isMe(m.a) ? `${me}–${them}` : `${them}–${me}`;
    const roundName = RNAMES[p.size][p.rounds.length - 1];
    if (!won) { p.out = true; save(); return draw ? `Lost the tie-break on time. Out in the ${roundName.toLowerCase()}.` : `Knocked out in the ${roundName.toLowerCase()}.`; }
    simulateRound(p);
    if (p.champion) { S.gems += 100; save(); return 'Champion! +100 gems'; }
    save(); return `Through to the ${RNAMES[p.size][p.rounds.length - 1].toLowerCase()}!`;
  }
  const e = tstate()[ctx.kind]; if (!e) return '';
  const pts = won ? TOUR_POINTS.win : draw ? TOUR_POINTS.draw : TOUR_POINTS.loss;
  e.pts += pts; e.played++; e.results.push({ opp: ctx.oppName, me, them, pts }); save();
  return `+${pts} tournament points · ${e.played}/${TOUR_MAX} played`;
}

/* ================= Bite-size reels (Courses) ================= */
// Real upGrad Instagram reels are embedded when links are added to UPGRAD_REELS in content.js.
// Until then, sample bite-size reels are shown and clearly labelled.
const reelId = url => (String(url).match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/) || [])[1];
function reelList() {
  const real = (UPGRAD_REELS || []).map(u => reelId(u)).filter(Boolean).map(id => ({ id: 'ig:' + id, ig: id }));
  return real.length ? real : SAMPLE_REELS.map((r, i) => ({ ...r, id: 's' + i })).filter(r => !r.lang || r.lang === S.track);
}
function reelsRow() {
  const list = reelList(), seen = S.reelsSeen || {};
  return `<div class="row between"><div><div class="h3">Bite-size learning</div><div class="small mute" style="font-weight:700">${list[0].ig ? 'Reels from upGrad on Instagram' : 'Reels from upGrad · sample until links are added'}</div></div><span class="tag pri">${list.length} REELS</span></div>
    <div class="reelrow">${list.map((r, i) => `<button class="rthumb ${seen[r.id] ? 'seen' : ''}" data-reel="${i}" style="--rc:${r.color || '#ff3355'}">
      ${r.ig ? `<span class="rtop">${ic('play', 26)}</span><b>upGrad reel</b><span>Instagram</span>` : `<span class="rtag">${esc(r.tag)}</span><b>${esc(r.title)}</b><span>${esc(r.len)}</span>`}
      <i class="rplay">${ic('play', 18)}</i></button>`).join('')}</div>`;
}
function bindReels() { $$('[data-reel]').forEach(b => b.onclick = () => go(reelViewer, +b.dataset.reel)); }
function reelViewer(start = 0) {
  const list = reelList();
  app.innerHTML = `<div class="reels" id="reels">${list.map((r, i) => r.ig
      ? `<section class="reel ig" data-i="${i}"><iframe src="https://www.instagram.com/reel/${encodeURIComponent(r.ig)}/embed/" title="upGrad reel" allow="autoplay; encrypted-media; picture-in-picture" loading="lazy"></iframe></section>`
      : `<section class="reel" data-i="${i}" style="--rc:${r.color}">
          <div class="rbars">${r.beats.map(() => '<i><b></b></i>').join('')}</div>
          <div class="rcontent"><span class="rtag big">${esc(r.tag)}</span><div class="rtitle">${esc(r.title)}</div><div class="rbeat"></div></div>
          <div class="ractions"><button data-like="${r.id}">${ic('heart', 30)}<span>Like</span></button><button data-save="${r.id}">${ic('bookmark', 28)}<span>Save</span></button><button data-share="${r.id}">${ic('swap', 28)}<span>Share</span></button></div>
          <div class="rfoot"><span class="pav" style="background:#ff0033;color:#fff;font-weight:900;width:34px;height:34px;font-size:12px">uG</span><div><b>upGrad</b><div class="small" style="opacity:.85;font-weight:700">${esc(r.caption)}</div></div></div>
          <div class="rsample">Sample reel · add upGrad Instagram links to show real reels</div>
        </section>`).join('')}</div>
    <button class="xbtn rclose" id="x" aria-label="Close">${ic('x', 28)}</button>
    <div class="rhint" id="hint">Swipe up for the next reel</div>`;
  const box = $('#reels'); let timer = null, active = -1;
  const play = i => {
    if (i === active) return; active = i; clearInterval(timer);
    const r = list[i]; S.reelsSeen = S.reelsSeen || {};
    if (!S.reelsSeen[r.id]) { S.reelsSeen[r.id] = true; addXp(2); markToday(); save(); }
    if (r.ig) return;
    const sec = box.children[i], bars = $$('.rbars b', sec), beat = $('.rbeat', sec);
    let k = 0, t = 0;
    const show = () => { const b = r.beats[k]; beat.innerHTML = b.code ? `<pre class="rcode">${hl(b.code)}</pre>${b.note ? `<div class="rnote">${esc(b.note)}</div>` : ''}` : `<div class="rtext">${esc(b.text)}</div>`; beat.classList.remove('pop-in'); void beat.offsetWidth; beat.classList.add('pop-in'); };
    bars.forEach(b => b.style.width = '0%'); show();
    timer = setInterval(() => {
      t += 100; bars[k].style.width = `${Math.min(100, t / 3200 * 100)}%`;
      if (t >= 3200) { t = 0; k++; if (k >= r.beats.length) { k = 0; bars.forEach(b => b.style.width = '0%'); } show(); }
    }, 100);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > .6) play(+e.target.dataset.i); }), { root: box, threshold: [.6] });
  $$('.reel', box).forEach(s => io.observe(s));
  requestAnimationFrame(() => { box.scrollTop = start * box.clientHeight; play(start); });
  setTimeout(() => { const h = $('#hint'); if (h) h.classList.add('gone'); }, 2600);
  cleanup = () => { clearInterval(timer); io.disconnect(); };
  $('#x').onclick = () => openCourses();
  $$('[data-like]').forEach(b => { S.likes = S.likes || {}; b.classList.toggle('on', !!S.likes[b.dataset.like]); b.onclick = () => { const id = b.dataset.like; S.likes[id] = !S.likes[id]; save(); b.classList.toggle('on', S.likes[id]); if (S.likes[id]) buzz(10); }; });
  $$('[data-save]').forEach(b => b.onclick = () => { S.saved = S.saved || {}; const id = b.dataset.save; S.saved[id] = !S.saved[id]; save(); toast(S.saved[id] ? 'Saved' : 'Removed'); });
  $$('[data-share]').forEach(b => b.onclick = () => toast('Share sheet opens here (demo)'));
}

const TABS = { home, learn, battle, jobs, quests, league, profile };
go(S.track ? (TABS[S.tab] || home) : onboard);
})();
