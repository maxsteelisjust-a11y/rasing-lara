// Toy sheet (tap the toy basket or Play on the dock): every toy Daddy owns with Lara's favourite starred
// and a heart row for how much she loves it; each toy offers its games (fetch / tug) from data/toys.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { TOYS } from '../data/toys.js';
import { toyLove, favouriteToy } from '../actors/toyPlay.js';
import { openSheet } from './sheet.js';
import { toast } from './toast.js';

const GAMES = { fetch: '🎾 Fetch', tug: '🪢 Tug' };
const hearts = (id) => '♥'.repeat(Math.max(1, Math.min(5, Math.ceil(toyLove(id) / 4))));

export function initToys() {
  bus.on('prop:toys', openToys);
}

export function openToys() {
  const owned = state.bag.toys.filter((id) => TOYS[id]);
  if (!owned.length) { toast('The toy basket is empty 🧺'); return; }
  const fav = favouriteToy();
  openSheet({
    id: 'toys', title: '🧸 Toys & plushies', compact: true,
    build(body, close) {
      body.innerHTML = `<p class="hint">Pick a game. ⭐ = Lara's favourite · 🎀 = plushie</p><div class="grid toys">${owned.map((id) => {
        const t = TOYS[id];
        return `<div class="item toy${id === fav ? ' on' : ''}"><img src="${url(t.img)}" alt="">
          <small>${id === fav ? '⭐ ' : ''}${t.plush ? '🎀 ' : ''}${t.name}</small><i class="love">${hearts(id)}</i>
          <span class="plays">${t.play.map((g) => `<button data-id="${id}" data-game="${g}">${GAMES[g]}</button>`).join('')}</span></div>`;
      }).join('')}</div>`;
      body.querySelector('.grid').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-game]'); if (!b) return;
        close();
        bus.emit('toy:play', { id: b.dataset.id, mode: b.dataset.game });
      });
    },
  });
}
