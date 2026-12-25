// The two shop fronts on the town street (where: `shops` of the town in data/zones.js). A small marker bobs over an open one; tap the window and Lara trots
// over, sniffs and Daddy goes in (ui/shopSheet.js, ui/curioSheet.js). A shut one says how it opens.
import { bus } from '../core/bus.js';
import { bowShop } from '../systems/bowShop.js';
import { curio } from '../systems/curio.js';
import { SHOP_TEXT } from '../data/shops.js';
import { openBowShop } from '../ui/shopSheet.js';
import { openCurio } from '../ui/curioSheet.js';
import { toast } from '../ui/toast.js';

const SHOPS = { bow: { open: () => bowShop.open(), enter: openBowShop }, curio: { open: () => curio.open(), enter: openCurio } };
const DEPTH = 62;          // on the shop fronts, behind everybody
const MARK_R = 21;
const CHECK_MS = 4000;

export class TownShops {
  constructor(room) {
    this.room = room;
    this.marks = {};
    for (const [key, at] of Object.entries(room.room.shops || {})) {
      room.add.zone(at.x, at.y, at.w, at.h).setDepth(DEPTH).setInteractive().setData('tap', () => this.visit(key, at));
      this.marks[key] = this.marker(at.x, at.y - at.h / 2 + MARK_R, SHOP_TEXT[key].icon);
    }
    if (!room.room.shops) return;
    room.time.addEvent({ delay: CHECK_MS, loop: true, callback: () => this.sync() });
    const off = bus.on('meeting:done', () => this.sync());
    room.events.once('shutdown', off);
    this.sync();
  }

  marker(x, y, icon) {
    const g = this.room.add.graphics().fillStyle(0xfff7fb, 0.96).fillCircle(0, 0, MARK_R).lineStyle(3, 0xd9789f).strokeCircle(0, 0, MARK_R);
    const face = this.room.add.text(0, 1, icon, { fontSize: '23px' }).setOrigin(0.5);
    const mark = this.room.add.container(x, y, [g, face]).setDepth(DEPTH).setVisible(false);
    this.room.tweens.add({ targets: mark, y: y - 8, duration: 950, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return mark;
  }

  sync() {
    for (const [key, mark] of Object.entries(this.marks)) mark.setVisible(SHOPS[key].open());
  }

  visit(key, at) {
    const shop = SHOPS[key], b = this.room.brain;
    this.sync();
    if (!shop.open()) { toast(SHOP_TEXT[key].shut, 3000, { go: { shop: key } }); return; }
    if (b.sleeping) { shop.enter(); return; }
    const [x, y] = at.spot;
    b.goDo(key, [{ walk: { x, y } }, { pose: 'sniff', ms: 500, call: shop.enter }, { pose: 'look', ms: 2500 }]);
  }
}
