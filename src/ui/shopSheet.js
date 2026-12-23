// The Bow Shop's screen: today's shelf (tap a price twice to buy, 📌 to hold one), a visitor's rack, and the dock's "Shops" chooser. Rules: systems/bowShop.js.
// Styles in ui/shops.css.
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { bowShop } from '../systems/bowShop.js';
import { curio } from '../systems/curio.js';
import { wallet } from '../systems/wallet.js';
import { GUESTS } from '../data/guests.js';
import { SHOP_TEXT } from '../data/shops.js';
import { openSheet } from './sheet.js';
import { openCurio } from './curioSheet.js';
import { addNote } from './notes.js';
import { toast } from './toast.js';

const B = SHOP_TEXT.bow;
export const clockText = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
/** "Back 9:00 to 13:00" for a visitor's town hours. */
export const awayText = (id) => SHOP_TEXT.away(...GUESTS[id].hours.map(clockText));

export const pic = (img) => `<img src="${url(img)}" alt="" draggable="false">`;

/** A button that asks once before it spends or gives something up: the first tap arms it, the second does it. */
export function sureTap(button, ask) {
  if (button.dataset.sure) return true;
  button.dataset.sure = '1';
  button.textContent = ask;
  return false;
}

export function openBowShop() {
  if (!bowShop.open()) { toast(B.shut, 3000); return; }
  openSheet({
    id: 'bowshop', title: `${B.icon} ${B.name}`,
    build(body) {
      body.addEventListener('click', (e) => tap(e, body));
      draw(body);
    },
  });
}

function card(it, buttons, mark = '') {
  return `<div class="ware${mark}">${pic(it.img)}<b>${it.name}</b>${buttons}</div>`;
}

const price = (it, attr) => `<button class="buy" data-${attr}="${it.id}"${wallet.can(it.price) ? '' : ' data-poor="1"'}>${it.price} 🪙</button>`;

function draw(body) {
  const shelf = bowShop.shelf().map((id) => bowShop.item(id)), rack = bowShop.rack(), held = bowShop.holding();
  const racks = [...new Set(rack.map((r) => r.by))].map((by) => `<h3>${SHOP_TEXT.racks[by].title}</h3><p class="hint">${SHOP_TEXT.racks[by].note}</p>
    <div class="wares">${rack.filter((r) => r.by === by).map((r) => card(r, r.open ? price(r, 'rack') : `<small>${awayText(by)}</small>`)).join('')}</div>`).join('');
  body.innerHTML = `<p class="hint">${B.hint} You have ${wallet.coins()} 🪙.</p>
    ${shelf.length ? `<div class="wares">${shelf.map((it) => card(it, `${price(it, 'buy')}
      <button class="pin" data-hold="${it.id}" aria-pressed="${held === it.id}">📌 ${held === it.id ? 'Held' : 'Hold'}</button>`, held === it.id ? ' held' : '')).join('')}</div>`
      : `<p class="ask">${B.bare}</p>`}
    ${racks}`;
}

function tap(e, body) {
  const b = e.target.closest('button'); if (!b) return;
  const { buy, rack, hold } = b.dataset;
  if (hold) { bowShop.hold(hold); draw(body); return; }
  const id = buy || rack; if (!id) return;
  if (b.dataset.poor) { toast(B.poor); return; }
  const it = bowShop.item(id);
  if (!sureTap(b, `Buy? ${it.price} 🪙`)) return;
  if (buy ? bowShop.buy(id) : bowShop.buyRack(id)) toast(`${it.name}! ${B.bought[it.kind]}`, 2800);
  draw(body);
}

/** The dock's Shops button: both shops, open or not. */
export function openShops() {
  openSheet({
    id: 'shops', title: '🛍️ Shops', compact: true,
    build(body, close) {
      const row = (key, open) => `<button class="shopdoor${open ? '' : ' shut'}" data-shop="${key}"><i>${SHOP_TEXT[key].icon}</i><b>${SHOP_TEXT[key].name}</b><small>${open ? 'Open' : SHOP_TEXT[key].shut}</small></button>`;
      body.innerHTML = row('bow', bowShop.open()) + row('curio', curio.open());
      body.addEventListener('click', (e) => {
        const key = e.target.closest('.shopdoor')?.dataset.shop; if (!key) return;
        close();
        (key === 'bow' ? openBowShop : openCurio)();
      });
    },
  });
}

/** Tell Daddy when the Bow Shop opens (her first shift). */
export function initShops() {
  bus.on('shift:paid', ({ job, first }) => { if (first && job.def.id === 'bakery') addNote(B.icon, B.opened); });
}
