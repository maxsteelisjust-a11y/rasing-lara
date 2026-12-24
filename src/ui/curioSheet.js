// The Curio Shop's screen: sell spare finds, Mahito's reshaping bench and a second Friend Pack counter. Rules: systems/curio.js, systems/packs.js.
import { bus } from '../core/bus.js';
import { curio } from '../systems/curio.js';
import { packs } from '../systems/packs.js';
import { wallet } from '../systems/wallet.js';
import { SHOP_TEXT, CRAFTER } from '../data/shops.js';
import { openSheet } from './sheet.js';
import { packCounter } from './binderPage.js';
import { pic, sureTap, awayText } from './shopSheet.js';
import { toast } from './toast.js';

const C = SHOP_TEXT.curio;

export function openCurio() {
  if (!curio.open()) { toast(C.shut, 3000); return; }
  let off = null;
  openSheet({
    id: 'curio', title: `${C.icon} ${C.name}`,
    build(body) {
      body.addEventListener('click', (e) => tap(e, body));
      off = bus.on('finds:done', () => draw(body));
      draw(body);
    },
    onClose: () => off?.(),
  });
}

function benchHtml() {
  if (!curio.bench()) return '';
  const label = (c) => ({ owned: 'She has it', away: awayText(CRAFTER), finds: 'Not enough finds', coins: 'Not enough coins' })[c.why];
  return `<h3>🧵 ${C.bench}</h3><p class="hint">${C.benchLine}</p>${curio.crafts().map((c) => `<div class="curio-row">${pic(c.img)}<div><b>${c.name}</b>
    <small>${c.needs.map((n) => `${pic(n.img)}${Math.min(n.have, n.n)}/${n.n}`).join(' ')}</small></div>
    ${c.why ? `<small class="why">${label(c)}</small>` : `<button data-craft="${c.id}">Make · ${c.price} 🪙</button>`}</div>`).join('')}`;
}

function draw(body) {
  const sale = curio.forSale();
  body.innerHTML = `<p class="hint">You have ${wallet.coins()} 🪙.</p><h3>🧺 ${C.sell}</h3>
    ${sale.length ? sale.map((f) => `<div class="curio-row">${pic(f.img)}<div><b>${f.name}</b><small>×${f.n}</small></div><button data-sell="${f.id}">Sell 1 · ${f.price} 🪙</button></div>`).join('')
      : `<p class="ask">${C.sellNone}</p>`}
    ${curio.seeds() ? `<p class="hint">🌱 ${C.seeds}</p>` : ''}
    ${benchHtml()}
    <h3>🃏 ${C.packs}</h3><p class="hint">${C.packsNote}</p>${packCounter()}`;
}

function tap(e, body) {
  const b = e.target.closest('button'); if (!b) return;
  const { sell, craft } = b.dataset;
  if (sell) { if (curio.sell(sell)) draw(body); return; }
  if (craft) {
    if (!sureTap(b, 'Sure? It uses the finds')) return;
    if (curio.reshape(craft)) toast(C.done, 3000);
    draw(body);
    return;
  }
  if (b.dataset.pack !== undefined) { const pack = packs.buy(); if (pack) { draw(body); bus.emit('finds:show', [pack]); } }
}
