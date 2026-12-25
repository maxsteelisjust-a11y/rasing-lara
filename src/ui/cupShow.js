// The stage show (Cups, DESIGN §5.2): a full-screen stage over the park with curtains, the judge, a cheering crowd, a scoreboard
// of 3 rosettes and Lara in the spotlight. Steps: intro → (minigame round → judge's word) ×3 → results with prizes. The words
// are in data/cups.js (SHOW; a circus cup uses data/circusCups.js CIRCUS_SHOW, themed by the `circus` class); the rules, coins and prizes in systems/cups.js. The art is placeholder-friendly: rosettes, trophies
// and the cup ribbon are real pictures, the stage itself is drawn in CSS until the owner's stage art exists.
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { POSES } from '../data/lara.js';
import { SKILLS } from '../data/skills.js';
import { TROPHY } from '../data/cups.js';
import { CIRCUS_ID } from '../data/circusCups.js';
import { cups } from '../systems/cups.js';
import { state } from '../core/state.js';
import { ringmaster } from './ringmaster.js';
import { bigMoment } from './bigMoment.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const img = (key, cls = '') => `<img class="${cls}" src="${url(key)}" alt="">`;
const laraImg = (pose) => `<img class="cs-lara" src="${url(POSES[pose].img)}" alt="" style="height:${Math.round(POSES[pose].h * 0.8)}px">`;

const crowdItem = (c, k) => `<span style="animation-delay:${k * 0.13}s">${c.startsWith('visitors/') ? img(c, 'face') : c}</span>`;

/** Open the show for one skill's cup (or a circus cup: skill = CIRCUS_ID). Closes itself with Done / ✕. */
export function openCupShow(skill, cupId) {
  const cup = cups.def(skill, cupId), acts = cups.acts(skill, cupId), SHOW = cups.words(skill), circus = skill === CIRCUS_ID;
  const rounds = circus ? acts.map((a, i) => (i < 2 ? `Act ${i + 1}` : 'Grand finale')) : SHOW.rounds, trophy = cup.trophy || TROPHY[skill];
  const crowd = circus ? [...SHOW.crowd.slice(0, 3), ...SHOW.fans.filter((f) => state.friends[f.match(/head_(\w+?)_/)[1]]?.met), ...SHOW.crowd.slice(3)] : SHOW.crowd;
  const stars = [];
  let phase = 'intro', pose = 'idle', say = pick(SHOW.open), result = null, busy = false;

  const el = document.createElement('div');
  el.className = `cupshow${circus ? ' circus' : ''}`;
  document.getElementById('app').append(el);
  requestAnimationFrame(() => el.classList.add('in'));

  const close = () => {
    off();
    el.classList.remove('in');
    setTimeout(() => el.remove(), 260);
    bus.emit('cupshow:closed');
    if (result?.finds.length) bus.emit('finds:show', result.finds);   // the prize card flips once the stage is gone
  };
  // The stage hides while the round's minigame is up and comes back after it.
  const off1 = bus.on('minigame:open', () => el.classList.add('away'));
  const off2 = bus.on('minigame:closed', () => setTimeout(() => el.classList.remove('away'), 250));
  const off = () => { off1(); off2(); };

  const slot = (i) => {
    const r = stars[i] === undefined ? null : cups.rosette(stars[i]);
    const label = r ? (r === 'gold' ? 'Gold!' : 'Silver!') : stars[i] === undefined ? rounds[i] : 'Nice try';
    return `<div class="cs-slot${r ? ' got' : ''}${i === stars.length && phase !== 'result' ? ' next' : ''}">
      ${r ? img(`ui/award_rosette_${r}`, 'pop') : '<span class="ring"></span>'}<small>${label}</small></div>`;
  };

  function draw() {
    const i = stars.length;
    const button = phase === 'intro' ? ['Start the show ✨', () => round(0)]
      : phase === 'between' ? [i < 3 ? `${rounds[i]} ▶` : 'See the results 🏆', i < 3 ? () => round(i) : () => finish()]
      : ['Done ✨', close];
    el.innerHTML = `
      <div class="cs-bg"></div>
      <header><button class="x" data-back aria-label="Close">✕</button>
        ${img(trophy, 'cs-trophy')}<div><h2>${cup.name}</h2><p>${circus ? 'Three acts' : SKILLS[skill].name} · levels ${acts[0].level}–${acts[2].level}</p></div></header>
      <div class="cs-stage"${circus ? ` style="background-image:url(${url('rooms/circus_stage_night')})"` : ''}>
        <div class="cs-curtain l"></div><div class="cs-curtain r"></div><div class="cs-spot"></div>
        <div class="cs-judge">${SHOW.judge.head ? img(SHOW.judge.head, 'who face') : `<span class="who">${SHOW.judge.icon}</span>`}<small>${SHOW.judge.name}</small></div>
        <div class="cs-rug"></div>${laraImg(pose)}
      </div>
      <div class="cs-crowd${phase === 'result' && result?.won ? ' cheer' : ''}">${crowd.map(crowdItem).join('')}</div>
      <section class="cs-panel">
        <div class="cs-board">${[0, 1, 2].map(slot).join('')}</div>
        ${phase === 'result' ? resultHtml() : `<p class="cs-say">${say}</p>`}
        <button class="cs-go">${button[0]}</button>
      </section>`;
    el.querySelector('.cs-go').onclick = () => { if (!busy) button[1](); };
    el.querySelector('.x').onclick = close;
  }

  function resultHtml() {
    const r = result;
    return `<div class="cs-result">${r.won ? img('ui/award_ribbon_cup', 'cs-ribbon') : ''}
      ${r.won ? '' : `<h3>${r.rosettes ? 'So close!' : 'Good try!'}</h3>`}
      <p class="cs-say">${say}</p>
      <ul>${r.lines.map((l) => `<li>${l}</li>`).join('') || '<li>Practise a little and come back 🐾</li>'}</ul></div>`;
  }

  function round(i) {
    busy = true;
    const started = cups.playRound(skill, cupId, i, (s) => {
      if (s === null) { busy = false; return; }                 // closed without finishing: same round again
      stars[i] = s;
      const r = cups.rosette(s);
      pose = r ? 'happy' : 'tilt';
      say = pick(SHOW.after[r || 'none']);
      phase = 'between';
      setTimeout(() => { busy = false; draw(); }, 300);         // until then the button is still the one of this round
    });
    if (!started) busy = false;
  }

  function finish() {
    result = cups.finish(skill, cupId, stars);
    phase = 'result';
    pose = result.won ? 'celebrate' : 'idle';
    say = pick(SHOW.verdict[result.won ? 'win' : result.rosettes ? 'close' : 'none']);
    draw();
    const after = () => circus && el.isConnected && ringmaster(result.won ? 'won' : 'lost', el);
    if (result.won) bigMoment('cup', { img: trophy, sub: cup.name }, { now: true }).then(after); else after();
  }

  draw();
  if (circus) setTimeout(() => el.isConnected && phase === 'intro' && ringmaster('before', el), 700);
}
