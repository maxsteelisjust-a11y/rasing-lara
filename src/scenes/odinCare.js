// Looking after Odin (data/odin.js CARE, rules systems/odin.js): his food, a bath when he is muddy, a brush, his nails, his ears, and a day in his blanket when he isn't himself. A few taps or strokes right there in the
// room, no screen of its own. The small sign over his head says when (scenes/roomOdin.js); when Daddy goes off in the middle he gets up after a while, and it can be done later. He always gets well again.
import { state } from '../core/state.js';
import { scenes } from '../core/scenes.js';
import { pick } from '../core/random.js';
import { odin } from '../systems/odin.js';
import { TOYS } from '../data/toys.js';
import { CARE, SETTLED, SNEEZE, SPOTS } from '../data/odin.js';
import { LARA, NOTES } from '../data/odinLines.js';
import { favouriteToy } from '../actors/toyPlay.js';
import { addNote } from '../ui/notes.js';
import { ACTS, says, beside } from './odinActs.js';

const L = (t) => t.room.lara;
const middle = (f) => { const b = f.box(); return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 }; };
/** Done: it counts, he is grateful in his way, now and then a line in the diary, and every fifth time he has a new idea. */
function done(t, id) {
  const learned = odin.cared(id), day = state.clock.day;
  t.care = null;
  t.sign('❤️', 2400);
  navigator.vibrate?.([12, 40, 12]);
  if (learned) addNote('🐾', NOTES.joke);
  else if (state.odin.told !== day && (id === 'poorly' || Math.random() < 0.5)) { state.odin.told = day; addNote('🐾', pick(NOTES[id])); }
}
/** He stays where he is now, whatever Lara does; when she has time she comes to watch. */
function watched(t) {
  const { fig } = t;
  t.with = true;
  if (t.life.laraFree()) t.lara([{ walk: beside(t, fig, L(t).x < fig.x ? -150 : 150) }, { pose: 'look', ms: 5000, call: () => L(t).face(fig.x - L(t).x) }, { pose: 'tilt', ms: 4000 }, { pose: 'idle', ms: 5000 }]);
}
/** So many taps or strokes; each(i) shows what a touch does. False = Daddy went off. what = the sign meanwhile. */
async function touches(t, id, each) {
  t.care = [CARE[id].sign].flat()[0];
  watched(t);
  const n = CARE[id].taps;
  for (let i = 0; i < n; i++) {
    if (!await t.touch(SETTLED)) { t.care = null; return false; }
    navigator.vibrate?.(10);
    each(i, n);
    await t.wait(260);
  }
  return true;
}

export const LOOKED_AFTER = {
  // ---- food ------------------------------------------------------------------------------------------------
  /** His bowl is filled. He looks at it for a moment. Then it is empty, and he has never been fed in his life. */
  async food(t) {
    const { dish, fig, room } = t.life;
    if (!dish) return;
    dish.fill(true);
    t.undo.push(() => dish.fill(false));
    done(t, 'food');
    const [x, y] = dish.at, side = fig.x < x ? -1 : 1;
    t.with = true;
    await t.walk([x + side * 62, y - 2], 'run');
    fig.face(-side);
    await t.hold('stand', 700);
    for (let i = 0; i < 4; i++) { fig.move({ angle: -side * 9, duration: 170 }); room.fx('food_crumbs', { x, y: y - 22 }, 0.7); await t.wait(720); }
    dish.fill(false);
    fig.rest();
    await t.hold('sit', 1300);
    fig.show('tilt'); t.sign('❓', 2600);
    await t.wait(3000);
    t.with = false;
    await ACTS.stroll(t, [4000, 8000]);
  },

  /** Nobody has filled it all day. He brings the empty bowl along and puts it down in front of you. And stares. */
  async stare(t) {
    const { fig } = t, spot = t.spot('bowl', { not: [L(t).x, L(t).y] });
    t.onTap = () => { done(t, 'food'); fig.show('happy'); fig.hop(18); t.onTap = () => t.life.pet(); };
    t.life.dish?.show(false);
    t.undo.push(() => t.life.dish?.show(odin.on));
    fig.held = 'bowl';
    t.with = true;
    t.undo.push(() => { fig.held = null; });
    await t.walk(spot, 'walk', 0.8);
    fig.held = null;
    const o = t.put('odin/dish_empty', [fig.x + fig.facing * 58, fig.y + 6], 0.24, { depth: 1, stay: 600 });
    fig.show('sit'); t.sign('❓', 3000);
    says('begging');
    await t.wait(9000);
    t.with = false;
    if (state.odin.fed === state.clock.day) o.setTexture('odin/dish_full');
    await t.hold('sit', 6000);
  },

  // ---- a bath ------------------------------------------------------------------------------------------------
  /** Somewhere else in the house: off to the bathroom, all three. */
  fetch(life, id) {
    odin.due = id;
    life.drop();
    odin.go(CARE[id].room);
    scenes.goThen(CARE[id].room, () => {});
  },
  async muddy(t) {
    const { fig, room } = t, at = t.spot('foam', { list: SPOTS.bathroom.tub });
    await t.walk(at, 'walk', 0.8);
    odin.due = null;      // whatever comes between before he sits in the foam: he goes on afterwards
    fig.show('foam');
    const ok = await touches(t, 'muddy', () => { fig.shake(4, 2, 80); room.fx('bath_foam', { ...middle(fig) }, 0.8); });
    if (!ok) { await ACTS.sit(t, [4000, 7000]); return; }
    done(t, 'muddy');
    fig.mud = false;
    fig.show('sit');
    await t.wait(700);
    t.with = await t.lara([{ walk: beside(t, fig, L(t).x < fig.x ? -135 : 135) }]);
    fig.show('stand'); fig.shake(7, 7, 55);
    for (const dx of [-50, 0, 50]) room.fx('rinse_shake', { x: fig.x + dx, y: fig.y - 60 }, 0.9);
    if (t.with) await t.lara([{ pose: 'startled', ms: 800 }, { pose: 'shake', ms: 1300, say: LARA.wet, fx: 'rinse_shake' }, { pose: 'happy', ms: 900 }]); else await t.wait(1500);
    t.with = false;
    fig.show('tilt'); t.sign('❓');
    await t.wait(2500);
  },

  // ---- brush, nails, ears ------------------------------------------------------------------------------------
  /** He leans into the brush, more and more, until he tips over. */
  async brush(t) {
    const { fig, room } = t;
    fig.show('happy');
    const ok = await touches(t, 'brush', (i, n) => { fig.lean(((i + 1) / n) * 24); room.fx('brush_glint', middle(fig), 0.8); });
    fig.lean(0, 160);
    if (!ok) { await ACTS.sit(t, [3000, 6000]); return; }
    fig.show('belly');
    done(t, 'brush');
    await t.wait(4200);
    await t.hold('happy', 3000);
  },

  /** He faints before you start, and gets up as if nothing had been. */
  async nails(t) {
    const { fig, room } = t;
    fig.show('tilt'); await t.wait(500);
    fig.hop(12); fig.show('faint');
    const ok = await touches(t, 'nails', (i) => { const b = fig.box(); fig.shake(1.5, 1, 60); room.fx('magic_twinkle', { x: b.x0 + ((b.x1 - b.x0) * (i + 1)) / 5, y: b.y1 - 24 }, 0.6); });
    await t.wait(700);
    fig.show('stand');
    if (ok) done(t, 'nails');
    await t.wait(1800);
    await ACTS.stroll(t, [4000, 8000]);
  },

  /** Oh. There. THERE. */
  async ears(t) {
    const { fig, room } = t;
    fig.show('tilt');
    const ok = await touches(t, 'ears', () => { fig.show('happy'); fig.shake(5, 9, 55); room.fx('pet_glow', fig.head(), 0.7); });
    await t.wait(1200);
    if (ok) done(t, 'ears');
    await ACTS.sit(t, [4000, 7000]);
  },

  // ---- a day in the blanket ------------------------------------------------------------------------------------
  /** Tucked up in the lounge until tomorrow: he sleeps, he looks, with a cold he sneezes very quietly. */
  async bed(t) {
    const list = SPOTS.lounge.nap;
    if (t.room.place === 'lounge' && t.fig.pose !== 'blanket') await t.walk(t.spot('blanket', { list }), 'walk', 0.7);
    t.fig.show('blanket');
    const cold = state.odin.ill === 'cold', [a, b] = SNEEZE;
    await t.wait(a + Math.random() * (b - a));
    if (cold) { t.fig.hop(6); says('sneeze'); t.fig.squash(0.9); } else if (Math.random() < 0.5) t.sign('💤', 2400);
    await t.wait(1500);
  },

  /** A drink, the blanket tucked in, a hand on his tummy; and Lara brings him what she likes best. */
  async poorly(t) {
    const { fig, room } = t, { sign } = CARE.poorly;
    t.with = true;
    fig.show('blanket');
    const step = async (what) => { t.care = what; const got = await t.touch(SETTLED); if (got) navigator.vibrate?.(12); return got; };
    if (!await step(sign[0])) { t.care = null; return; }
    const water = t.put('furniture/water_bowl_rose', [fig.x + fig.facing * 92, fig.y + 4], 0.2, { stay: 1500 });
    room.fx('water_splash', { x: water.x, y: water.y - 20 }, 0.6);
    await t.wait(1500);
    if (!await step(sign[1])) { t.care = null; return; }
    fig.squash(0.92);
    room.fx('pet_glow', middle(fig), 0.9);
    const toy = TOYS[favouriteToy()];
    if (toy && t.life.laraFree()) {
      const side = L(t).x < fig.x ? -1 : 1, p = beside(t, fig, side * 150);
      t.lara([{ walk: p }, { pose: 'happy', ms: 1200, say: LARA.sick, call: () => { L(t).face(-side); t.put(toy.img, [fig.x + side * 74, fig.y + 5], toy.size, { depth: 3, stay: 9000 }); } }, { pose: 'settle', ms: 11000 }]);
    }
    await t.wait(600);
    if (!await step(sign[2])) { t.care = null; return; }
    fig.squash(0.95);
    room.fx('belly_hearts', fig.head(), 0.8);
    done(t, 'poorly');
    await t.wait(6000);
  },
};
