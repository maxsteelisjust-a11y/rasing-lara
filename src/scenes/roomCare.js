// Care moments in the room: the fridge door opens while the Fridge sheet is up, the stove glows and steams while a
// meal cooks, the tub fills with foam for a bath (and drains a little after she hops out), Lara eats (a cooked meal at the room's `meal` spot by the kitchen table, a snack or drink where she is)
// with crumbs, a happy hop and a little line (the eat pose has her bowl drawn in), and after a bath she steps out
// of the tub, shakes and dries off with a roll on the rug, after brushing she shows off her shiny fur.
import { bus } from '../core/bus.js';
import { ensure } from '../core/assets.js';
import { FOODS } from '../data/food.js';
import { POSES } from '../data/lara.js';
import { RECIPES } from '../data/recipes.js';
import { MINIGAMES } from '../data/minigames.js';
import { DISH } from '../minigames/care/dish.js';
import { ACTS } from './spotActs.js';

const EAT_MS = { meal: 3800, snack: 1900, drink: 2600 };
const PLATE = 138;           // how wide the dish before her is
const STEAM_MS = 900;        // a new steam wisp over the stove this often while it is lit
const STEAM_SIZE = 1.5;
const FOAM_AFTER_MS = 4000;  // the tub keeps its foam this long after the bath

export class RoomCare {
  constructor(room) {
    this.room = room;
    const offs = [
      bus.on('sheet:opened', (id) => { if (id === 'fridge') room.painted.setState('fridge', 'open'); }),
      bus.on('sheet:closed', (id) => { if (id === 'fridge') room.painted.setState('fridge', null); }),
      bus.on('cook:start', () => { room.painted.setState('stove', 'lit'); this.steam(true); }),
      bus.on('cook:end', () => room.time.delayedCall(2500, () => { room.painted.setState('stove', null); this.steam(false); })),
      bus.on('care:start', (id) => { if (id === 'bath') room.painted.setState('tub', 'foam'); }),
      bus.on('minigame:closed', () => room.time.delayedCall(FOAM_AFTER_MS, () => room.painted.setState('tub', null))),
      bus.on('lara:eat', (e) => this.eat(e)),
      bus.on('care:done', (e) => this.afterCare(e)),
    ];
    room.events.once('shutdown', () => offs.forEach((off) => off()));
  }

  eat({ meal = null, snack = null, drink = null, say = null }) {
    const { room } = this, { brain, lara: L } = room;
    if (room.leaving) return;
    if (brain.sleeping) brain.wake(true);
    const spot = meal && room.room.meal ? { x: room.room.meal[0], y: room.room.meal[1] } : null;
    const ms = meal ? EAT_MS.meal : drink ? EAT_MS.drink : EAT_MS.snack;
    brain.setPlan([
      spot && { walk: spot },
      drink ? { pose: 'lap', ms, call: () => room.fx('water_splash', { x: L.x + L.facing * 40 * room.scaleAt(L.y), y: L.y - 10 }, 0.7) }
        : { pose: 'eat', ms, call: () => { this.crumbs(ms); if (meal) this.served(meal, ms); } },
      { pose: 'happy', ms: 1800, say, call: () => { L.hop(30); room.fx('belly_hearts', L); } },
    ], 'food');
    if (snack || drink) this.treatPop(FOODS[snack || drink]?.img);
  }

  /** Steam wisps rising from the stove top while it is lit. */
  steam(on) {
    const { room } = this;
    this.steamTimer?.remove();
    this.steamTimer = null;
    const at = on && room.painted.defs.stove?.steam;
    if (!at) return;
    const puff = () => room.fx('steam', { x: at[0] + Phaser.Math.Between(-30, 30), y: at[1] }, STEAM_SIZE, 1);
    puff();
    this.steamTimer = room.time.addEvent({ delay: STEAM_MS, loop: true, callback: puff });
  }

  /** After a bath she hops out by the tub, shakes and rolls dry on the rug; after brushing she sparkles. */
  afterCare({ id, say }) {
    const { room } = this, { brain, lara: L } = room;
    if (room.leaving) return;
    if (brain.sleeping) brain.wake(true);
    const tub = id === 'bath' && room.painted.defs.tub, { rug } = room.painted.defs;
    if (tub) { brain.stopWalk(); L.setPosition(...tub.stand); }
    brain.setPlan([
      id === 'bath' && { pose: 'shake', ms: 1500, call: () => room.fx('rinse_shake', L, 1.2) },
      tub && rug && { walk: { x: rug.stand[0], y: rug.stand[1] } },
      ...(tub && rug ? [1, 2] : []).map(() => ({ pose: 'belly', ms: 1500, call: () => { ACTS.roll(room); room.fx('rinse_shake', L, 0.7); } })),
      { pose: 'happy', ms: 2000, say, call: () => { L.hop(30); room.fx('magic_twinkle', L, 1.2); } },
    ], 'care');
  }

  /** Crumbs puff at her bowl a few times while she eats. */
  crumbs(ms) {
    const { room } = this, L = room.lara;
    for (let t = 0; t < ms - 400; t += 1100) {
      room.time.delayedCall(t, () => room.fx('food_crumbs', { x: L.x, y: L.y - 26 * room.scaleAt(L.y) }, 0.9));
    }
  }

  /** What Daddy cooked stands before her instead of her bowl: exactly as he laid it when he put the toppings on himself (minigames/care/dish.js). */
  served(meal, ms) {
    const { room } = this, L = room.lara, own = !MINIGAMES[RECIPES[meal].game].plate && room.textures.exists(DISH), key = own ? DISH : RECIPES[meal].img, here = room.still();
    ensure(own ? [] : [key]).then(() => {
      if (!here()) return;
      const [u, v] = POSES.eat.bowl, s = room.scaleAt(L.y), src = room.textures.get(key).getSourceImage(), o = room.add.image(L.x + (u - 0.5) * POSES.eat.h * 1.25 * s, L.y - (1 - v) * POSES.eat.h * s + 12 * s, key).setOrigin(0.5, 1).setDepth(L.depth + 0.5), k = (PLATE * s) / src.width;
      room.tweens.add({ targets: o.setScale(k * 0.5), scale: k, duration: 220, ease: 'Back.easeOut' });
      room.tweens.add({ targets: o, alpha: 0, delay: ms - 200, duration: 260, onComplete: () => o.destroy() });
    });
  }

  /** The snack pops up above her head and drops into her mouth. */
  treatPop(img) {
    const { room } = this;
    if (!img) return;
    const here = room.still();
    ensure([img]).then(() => {
      if (!here()) return;
      const L = room.lara, top = L.headPoint(), s = (60 * room.scaleAt(L.y)) / room.textures.get(img).getSourceImage().height;
      const pic = room.add.image(top.x, top.y - 30, img).setDepth(3001).setScale(s * 0.3);
      room.tweens.chain({ targets: pic, tweens: [
        { scale: s, y: top.y - 70, duration: 260, ease: 'Back.easeOut' },
        { y: top.y + 30, scale: s * 0.4, alpha: 0, duration: 380, delay: 260, ease: 'Quad.easeIn' },
      ], onComplete: () => pic.destroy() });
    });
  }
}
