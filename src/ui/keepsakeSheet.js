// The lounge's little keepsake shelf (data/scents.js, painted in data/rooms.js `keepsakes`): a tap shows what Lara's nose has found so far, each with a word from the friend it comes from.
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { state } from '../core/state.js';
import { KEEPSAKES, SCENT_TEXT as T } from '../data/scents.js';
import { VISITORS } from '../data/visitors.js';
import { scents } from '../systems/scents.js';
import { openSheet } from './sheet.js';
import { toast } from './toast.js';

export function initKeepsakes() { bus.on('prop:keepsakes', openKeepsakes); }

const said = (who, line) => `<q style="background:${VISITORS[who].bubble}"><img src="${url(`${VISITORS[who].head}_happy`)}" alt="${VISITORS[who].name}">${line.replace(/\*([^*]+)\*/g, '<em>$1</em>')}</q>`;
function row([id, k]) {
  const met = !!state.friends[k.who]?.met;
  if (!scents.found(id)) return `<div class="keepsake not"><span>?</span><div><b>${met ? `Something of ${VISITORS[k.who].name}’s` : T.sheet.who}</b><small>${T.sheet.none}</small></div></div>`;
  return `<div class="keepsake"><img src="${url(k.img)}" alt=""><div><b>${k.name}</b>${said(k.who, k.line)}${k.also && state.friends[k.also.who]?.met ? said(k.also.who, k.also.line) : ''}</div></div>`;
}

function openKeepsakes() {
  if (!state.scents.found.length) { toast(T.sheet.empty, 3000); return; }
  const all = Object.entries(KEEPSAKES), found = all.filter(([id]) => scents.found(id)), left = all.filter(([id]) => !scents.found(id));
  openSheet({ id: 'keepsakes', title: `${T.sheet.title} · ${found.length} of ${all.length}`, compact: true, build(body) { body.innerHTML = `<div class="keepsakes">${[...found, ...left].map(row).join('')}</div>`; } });
}
