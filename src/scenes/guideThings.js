// Where a thing the guide speaks of (`at` of a way, systems/wayTo.js) is in a room: its box in room units, or null when it is not there (yet). The paw over it: ui/guidePaw.js.
import { herBox } from '../core/cover.js';

const of = (o) => { if (!o?.active || o.visible === false) return null; const b = o.getBounds(); return { x0: b.left, x1: b.right, y0: b.top, y1: b.bottom }; };
const around = ({ x, y, w, h }) => ({ x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 });
const zone = (z) => z && around(z);

const KINDS = {
  mark: ({ meetings: { marks } }, id) => of(marks[id] || Object.values(marks)[0]),   // something else comes first there: that one
  friend: (room, id) => of(room.visitors.list[id]?.img),
  resident: (room, id) => of(room.residents.list[id]?.img),
  exit: (room, name) => of(room.exits.signs.find((s) => s.name === name)?.sign),
  shop: (room, id) => zone(room.room.shops?.[id]),
};
const THINGS = {
  lara: ({ lara }) => herBox(lara, lara.img.displayHeight * 0.92),
  crack: (room) => of(room.digs.crack),
  print: (room) => room.scent.box,
  cards: (room) => { const c = room.cupSign; return c.objs.length ? around({ x: c.at.x, y: c.at.y + c.at.w * 0.85, w: c.at.w * 2.2, h: c.at.w * 2 }) : null; },
  lantern: (room) => zone(room.room.lantern),
  item: (room) => of(Object.values(room.questItems.items)[0]),
};

/** Does Lara or a friend stand in front of the middle of it, where a finger would land? */
export function hidden(room, box) {
  if (!box) return false;
  const x = (box.x0 + box.x1) / 2, y = (box.y0 + box.y1) / 2, on = (b) => b && x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1;
  return on(THINGS.lara(room)) || Object.values(room.visitors?.list || {}).some((v) => on(of(v.img)));
}

export function thingBox(room, at) {
  if (!at) return null;
  const [kind, id] = at.split(/:(.*)/);
  if (id) return KINDS[kind]?.(room, id) || null;
  if (THINGS[at]) return THINGS[at](room);
  const d = room.painted.defs[at];
  if (d) { const [x0, y0, x1, y1] = d.box; return { x0, y0, x1, y1 }; }
  return of(room.props.items[at]?.img);
}
