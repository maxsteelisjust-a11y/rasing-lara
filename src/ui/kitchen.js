// Kitchen sheets. Fridge (tap the fridge): what is in stock (give Lara a snack or drink) and the Market (buy food with
// coins). Food menu (tap the stove or table): every recipe with its ingredients; missing ones can be bought
// right there, then the cooking minigame starts. Data: food.js, recipes.js, prices in economy.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { FOODS } from '../data/food.js';
import { canUse, liveIds } from '../core/content.js';
import { RECIPES } from '../data/recipes.js';
import { MINIGAMES } from '../data/minigames.js';
import { fridge } from '../systems/fridge.js';
import { wallet } from '../systems/wallet.js';
import { cook, give, knows, knowsQuick } from '../systems/cooking.js';
import { openSheet } from './sheet.js';
import { toast } from './toast.js';

let tab = 'stock';

/** A food's picture, or its emoji until art exists. */
export function foodPic(id, cls = '') {
  const f = FOODS[id];
  return f.img ? `<img class="${cls}" src="${url(f.img)}" alt="">` : `<span class="emo ${cls}">${f.icon}</span>`;
}

export function initKitchen() {
  bus.on('prop:fridge', () => openFridge());
  bus.on('prop:cook', () => openFoodMenu());
}

// ---- fridge + market --------------------------------------------------------------------
export function openFridge(start = null) {
  if (start) tab = start;
  openSheet({
    id: 'fridge', title: '🧊 Fridge', compact: true,
    build(body, close) {
      const render = () => {
        body.innerHTML = `<nav class="tabs"><button data-tab="stock" class="${tab === 'stock' ? 'on' : ''}">🧊 In the fridge</button>
          <button data-tab="market" class="${tab === 'market' ? 'on' : ''}">🛒 Market</button></nav>
          ${tab === 'stock' ? stockHtml() : marketHtml()}`;
      };
      body.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.tab) { tab = b.dataset.tab; render(); return; }
        if (b.dataset.give) { close(); give(b.dataset.give); return; }
        if (b.dataset.menu) { close(); setTimeout(openFoodMenu, 300); return; }
        if (b.dataset.buy) {
          const id = b.dataset.buy;
          if (fridge.buy({ [id]: 1 })) { toast(`${FOODS[id].name} is in the fridge ✨`, 1400); render(); }
          else toast(`Not enough coins for ${FOODS[id].name} 🪙`, 1800);
        }
      });
      render();
    },
  });
}

function stockHtml() {
  const ids = liveIds(FOODS).filter((id) => fridge.count(id) > 0);
  if (!ids.length) return '<p class="hint">The fridge is empty. Buy food at the Market 🛒</p>';
  return `<p class="hint">Snacks are little treats, drinks quench her thirst. Cook a meal to fill her tummy right up.</p>
    <div class="grid food">${ids.map((id) => `<div class="item">${foodPic(id)}<small>${FOODS[id].name}</small><i class="count">×${fridge.count(id)}</i>
      ${canUse(FOODS[id], 'feed') ? `<button class="go" data-give="${id}">Give</button>` : `<i class="for">${FOODS[id].kind === 'treat' ? 'a present' : 'for cooking'}</i>`}</div>`).join('')}</div>
    <div class="row-btn"><button data-menu="1">🍳 Cook a meal</button></div>`;
}

/** An ingredient only the favourites use stays off the shelf until one of them is learned. */
const stocked = (id) => { const used = liveIds(RECIPES).filter((r) => RECIPES[r].needs[id]); return !used.length || used.some(knows); };

function marketHtml() {
  const row = (kind) => liveIds(FOODS).filter((id) => FOODS[id].kind === kind && stocked(id)).map((id) => {
    const p = fridge.price(id);
    return `<div class="item">${foodPic(id)}<small>${FOODS[id].name}</small><i class="count">${fridge.count(id) ? `×${fridge.count(id)} in fridge` : '&nbsp;'}</i>
      <button class="go" data-buy="${id}" ${wallet.can(p) ? '' : 'disabled'}>${p} 🪙</button></div>`;
  }).join('');
  return `<p class="hint">You have <b>${wallet.coins()} 🪙</b>. Tap a price to buy one.</p>
    <h3>Ingredients</h3><div class="grid food">${row('ingredient')}</div>
    <h3>Snacks</h3><div class="grid food">${row('snack')}</div>
    <h3>Drinks</h3><div class="grid food">${row('drink')}</div>`;
}

// ---- food menu --------------------------------------------------------------------------
export function openFoodMenu() {
  openSheet({
    id: 'food', title: '🍳 Cook a meal', compact: true,
    build(body, close) {
      body.innerHTML = `<p class="hint">Every meal fills Lara's tummy. Cook well for bonus stars ⭐ · You have <b>${wallet.coins()} 🪙</b></p>
        <div class="recipes">${liveIds(RECIPES).filter(knows).map(recipeHtml).join('')}</div>`;
      body.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-cook]'); if (!b) return;
        const r = RECIPES[b.dataset.cook], miss = fridge.missing(r.needs);
        if (Object.keys(miss).length && !fridge.buy(miss)) { toast('Not enough coins yet 🪙', 1800); return; }
        close();
        setTimeout(() => { if (!cook(b.dataset.cook, b.dataset.quick === '1')) toast('The kitchen is busy, try again ✨'); }, 320);
      });
    },
  });
}

function recipeHtml(id) {
  const r = RECIPES[id], miss = fridge.missing(r.needs), cost = fridge.cost(miss);
  const best = state.cooked[id] || 0, steps = MINIGAMES[r.game]?.steps.length || 0;
  const chips = Object.entries(r.needs).map(([f, n]) =>
    `<span class="ing${miss[f] ? ' miss' : ''}">${foodPic(f, 'mini')} ${Math.min(n, fridge.count(f))}/${n}</span>`).join('');
  const btn = !cost ? '<button class="go" data-cook="ID">Cook</button>'
    : wallet.can(cost) ? `<button class="go buy" data-cook="ID">Buy ${cost} 🪙<br>& cook</button>`
      : `<button class="go" disabled>Need ${cost - wallet.coins()} 🪙</button>`;
  return `<div class="recipe"><img src="${url(r.img)}" alt="">
    <div><b>${r.name}</b><i class="stars">${'★'.repeat(best)}${'☆'.repeat(3 - best)} · ${steps} steps</i><span class="ings">${chips}</span></div>
    <span class="ways">${btn.replace('ID', id)}${knowsQuick(id) && wallet.can(cost) ? `<button class="go short" data-cook="${id}" data-quick="1">Quick ⚡</button>` : ''}</span></div>`;
}
