// Odin's mischief (data/odin.js JOKES): a surprise now and then, always with a straight face, always harmless, and put right by itself or with one tap on him. Each joke gets a Turn (odinTurn.js); whatever it lays in
// the room goes again when it is over. Which one comes when: scenes/roomOdin.js and systems/odin.js. New joke = a line in JOKES and a function here.
import { FLOOR_DEPTH } from './roomProps.js';
import { pick } from '../core/random.js';
import { state } from '../core/state.js';
import { ensure } from '../core/assets.js';
import { TOYS } from '../data/toys.js';
import { LOOT, SPOTS } from '../data/odin.js';
import { LARA } from '../data/odinLines.js';
import { favouriteToy } from '../actors/toyPlay.js';
import { ACTS, says, toward, beside } from './odinActs.js';

const L = (t) => t.room.lara;
const loot = () => LOOT.filter((l) => !l.toy || state.bag.toys.includes(l.toy));
/** A tap on him while he is at it: caught. */
const catchable = (t) => { t.onTap = () => t.life.run('caught', ACTS.caught); };
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export const PLAY = {
  /** Walks through with something that isn't his; sits down on it when he is seen. */
  async carry(t) {
    const thing = pick(loot());
    await t.guard(ensure([thing.img]));
    catchable(t);
    t.fig.carry(thing.img, thing.size);
    t.undo.push(() => t.fig.carry(null));
    await t.walk(t.spot('stand', { not: [t.fig.x, t.fig.y] }), 'walk', 0.9);
    await t.hold('stand', 1300);
    t.fig.carry(null);
    t.put(thing.img, [t.fig.x + t.fig.facing * 34, t.fig.y - 3], thing.size, { depth: -1, stay: 2600 });
    t.fig.show('sit'); t.sign('❓', 2200);
    await t.wait(9000);
    await t.hold('tilt', 3000);
  },

  /** One biscuit from the jar lies on the floor beside him. He is looking at the wall. */
  async jar(t) {
    const at = SPOTS.kitchen.jar, [x0, , x1, y1] = t.room.painted.defs.cookie_jar.box, img = 'items/biscuit';
    await t.guard(ensure([img]));
    if (!t.life.spots.free('sit', at, { avoid: t.life.around() })) return ACTS.stroll(t, [4000, 8000]);
    await t.walk(at);
    catchable(t);
    t.fig.show('sit');
    t.room.fx('magic_twinkle', { x: (x0 + x1) / 2, y: y1 - 30 }, 0.6);
    for (const dx of [18, 46]) t.room.fx('food_crumbs', { x: at[0] + dx, y: at[1] - 8 }, 0.7);
    t.put(img, [at[0] + 44, at[1] + 2], 0.17, { depth: 1, stay: 1500 });
    await t.wait(1200);
    t.fig.show('tilt');
    await t.wait(2200);
    t.fig.show('sit'); t.sign('❓', 2400);
    await t.wait(6500);
    return undefined;
  },

  /** Lies down in front of exactly the thing Daddy wanted to look at. Three seconds. A sigh. He goes. A tap still finds the thing. */
  async lieon(t) {
    const { props } = t.room, all = Object.values(props.items).filter((it) => it.slot.tap && it.def.slot !== 'bed'), it = all.find((x) => x.img === t.life.lastProp) || pick(all);
    if (!it) return PLAY.faint(t);
    const at = t.room.standPoint({ x: it.slot.x, y: it.slot.y + 14 });
    t.first = false;
    await t.walk([at.x, at.y]);
    await t.hold('sleep', 3200);
    says('boof');
    await t.hold('stand', 900);
    return ACTS.stroll(t, [4000, 8000]);
  },

  /** Walks in, looks at everybody, walks out. No reason. */
  async inout(t) {
    await t.hold('sit', 1300);
    toward(t, L(t).x); await t.hold('stand', 1100);
    t.fig.face(-t.fig.facing); await t.hold('stand', 1000);
    await t.hold('tilt', 1500);
    await t.life.leave(t);
  },

  /** The second she gets up from the sofa it is his. */
  async sofa(t) {
    const { at, stand } = SPOTS.lounge.seat;
    await t.walk(stand, 'run');
    t.life.sit({ x: at[0], y: at[1], depth: FLOOR_DEPTH + at[1] + 0.5 });   // behind whoever stands on the floor
    t.seat = 'sofa';
    catchable(t);
    t.fig.show('sit');
    if (t.life.laraFree()) { await t.wait(500); await t.lara([{ pose: 'look', ms: 1500, say: LARA.sofa, call: () => L(t).face(at[0] - L(t).x) }, { pose: 'tilt', ms: 1200 }]); }
    t.fig.show('sleep'); t.sign('💤', 2400);
    await t.wait(22000);
    await t.walk(stand);
  },

  /** She does a trick. He does it too, badly, and expects the same treat. */
  async copycat(t, id) {
    const f = t.fig;
    toward(t, L(t).x);
    await t.hold('sit', 1200);
    const how = { jump: ['play', 'faint'], paw: ['beg', 'faint'], bow: ['play'], dig: ['play'], star: ['beg'], innocent: ['tilt'], breath: ['sit', 'sleep'], sit: ['belly'], puppet: ['stand', 'faint'] }[id] || ['stand', 'faint'];
    for (const p of how) { f.show(p); if (p !== 'sleep') f.hop(p === 'faint' ? 8 : 16); await t.wait(1600); }
    t.onTap = () => t.life.pet();
    f.show('beg'); t.sign('❓', 2600);
    if (t.life.laraFree()) await t.lara([{ pose: 'happy', ms: 1700, say: LARA.copy, call: () => L(t).face(f.x - L(t).x) }]);
    await t.wait(5000);
  },

  /** One of her toys is gone. He watches her search. It is behind him. */
  async hide(t) {
    const id = favouriteToy(), toy = TOYS[id], her = L(t), f = t.fig;
    const at = t.spot('sit', { list: SPOTS.bedroom.nap, not: [her.x, her.y] });
    if (!toy || !at || !t.room.textures.exists(toy.img)) return PLAY.carry(t);
    f.carry(toy.img, toy.size); t.undo.push(() => f.carry(null));
    await t.walk(at);
    f.carry(null);
    const o = t.put(toy.img, [at[0] + 40, at[1] - 5], toy.size, { depth: -1 });
    f.show('sit');
    let out = false;
    const found = async () => {
      if (out) return;
      out = true;
      t.with = true;
      f.show('tilt'); t.sign('❓'); says('caught');
      t.room.tweens.add({ targets: o, x: at[0] + 74, y: at[1] + 8, duration: 420, ease: 'Quad.easeOut' });
      await t.lara([{ walk: beside(t, { x: at[0], y: at[1] }, 150), run: true }, { pose: 'celebrate', ms: 1700, say: LARA.found, call: () => { her.face(-1); her.hop(24); } }]);
    };
    t.onTap = () => { found().then(() => t.life.run('sit', ACTS.sit), () => {}); };
    t.with = true;
    const hunt = [0, 1].flatMap(() => [{ walk: t.room.randomPoint() }, { pose: 'sniff', ms: 1300, fx: 'sniff_puff', say: LARA.hunt }, { pose: 'look', ms: 900 }]);
    if (!await t.lara(hunt)) { if (!out) return undefined; }
    if (!out) await found();
    await t.wait(1800);
    return undefined;
  },

  /** Falls over in the middle of the room. Nothing is wrong. Nobody asked. */
  async faint(t) {
    await t.walk(t.spot('faint', { not: [t.fig.x, t.fig.y] }));
    t.onTap = () => t.life.pet(true);
    await t.hold('stand', 900);
    t.fig.hop(14); t.fig.show('faint');
    await t.wait(2200);
    if (t.life.laraFree()) {
      t.with = true;
      const p = beside(t, t.fig, L(t).x < t.fig.x ? -150 : 150);
      await t.lara([{ walk: p }, { pose: 'sniff', ms: 1500, say: LARA.faint, call: () => L(t).face(t.fig.x - L(t).x) }]);
      t.fig.show('sit');
      await t.lara([{ pose: 'tilt', ms: 1500, say: LARA.fine }]);
    } else { await t.wait(4500); t.fig.show('sit'); }
    await t.wait(4000);
  },

  /** Trots right behind her. Whenever she looks round he has always been sitting there. */
  async shadow(t) {
    const her = L(t);
    t.with = true;
    /** At her side, on the one he is on if there is room; something in the way there = null, never in front of her. */
    const byHer = () => { const dx = her.x < t.fig.x ? 105 : -105; return [dx, -dx].map((d) => beside(t, { x: her.x, y: her.y - 6 }, d)).find((p) => p.y <= her.y && her.y - p.y < 30 && Math.abs(p.x - her.x) > 90); };
    for (let i = 0; i < 2; i++) {
      const to = t.room.randomPoint(), ends = t.lara([{ walk: to }]);
      for (let k = 0; k < 30 && t.room.brain.goal; k++) {
        const p = byHer();
        if (p && far(p, t.fig) > 40) await Promise.race([t.walk([p.x, p.y], 'walk', 1.15), t.wait(500)]); else await t.wait(200);
      }
      const p = byHer();
      if (p) await t.walk([p.x, p.y], 'walk', 1.15);
      t.fig.halt(); t.fig.show('sit');
      if (!await ends || !byHer()) return;      // no room beside her here: another time
      if (!await t.lara([{ pose: 'look', ms: 1200, say: i ? null : LARA.shadow, call: () => her.face(t.fig.x - her.x) }])) return;
    }
    t.fig.show('tilt'); t.sign('❓');
    await t.lara([{ pose: 'happy', ms: 1600, say: LARA.shadowOh }]);
    await t.wait(2500);
  },

  /** He stares at an empty bit of wall. For a long time. Now she has to look too. */
  async ghost(t) {
    const her = L(t), f = t.fig, at = t.spot('stand', { not: [her.x, her.y] });
    if (!at) return PLAY.faint(t);
    t.with = true;
    await t.walk(at);
    const dir = at[0] < 360 ? -1 : 1;
    f.face(dir);
    await t.hold('stand', 3500);
    if (!await t.lara([{ walk: beside(t, { x: at[0], y: at[1] + 4 }, -dir * 120) }, { pose: 'look', ms: 1700, say: LARA.ghost, call: () => her.face(dir) }, { pose: 'tilt', ms: 1900, say: LARA.ghostOh }])) return undefined;
    f.face(-dir); await t.hold('stand', 700);
    says('boof');
    return ACTS.stroll(t, [4000, 9000]);
  },

  /** Creeps up beside her: boof. */
  async boo(t) {
    const her = L(t), side = t.fig.x < her.x ? -1 : 1, at = t.spot('stand', { near: [her.x + side * 125, her.y + 4] });
    if (!at || Math.hypot(at[0] - her.x, at[1] - her.y) > 260) return PLAY.faint(t);
    await t.walk(at, 'walk', 0.55);
    toward(t, her.x);
    await t.hold('stand', 800);
    if (!t.life.laraFree()) return undefined;
    t.with = true;
    says('boof'); t.fig.hop(10);
    await t.lara([{ pose: 'startled', ms: 1200, say: LARA.boo, call: () => her.hop(44) }]);
    return ACTS.caught(t);
  },

  /** Three trips, one heap, all of it borrowed. Then he lies down in front of it. */
  async heap(t) {
    const at = t.spot('sleep', { not: [L(t).x, L(t).y] }), things = [...loot()].sort(() => Math.random() - 0.5).slice(0, 3);
    if (!at) return PLAY.carry(t);
    await t.guard(ensure(things.map((x) => x.img)));
    catchable(t);
    t.undo.push(() => t.fig.carry(null));
    for (const [i, x] of things.entries()) {
      const from = t.spot('stand', { not: at });
      await t.walk(from);
      t.fig.show('stand'); t.fig.carry(x.img, x.size);
      await t.wait(400);
      await t.walk([at[0] + (i - 1) * 14, at[1]]);
      t.fig.carry(null);
      t.put(x.img, [at[0] + (i - 1) * 42, at[1] - 14 - (i % 2) * 5], x.size, { depth: 0, stay: 2000 });
    }
    await t.walk([at[0], at[1] + 3]);
    t.fig.show('sleep'); t.sign('❤️');
    await t.wait(14000);
    return undefined;
  },

  /** In her bed. She looks at him, she looks at Daddy, and lies down beside it. When she really goes to bed he makes room. */
  async bed(t) {
    const den = t.room.props.denPoint(), her = L(t);
    if (!den) return ACTS.nap(t);
    await t.walk([den.front.x, den.front.y]);
    t.life.sit({ x: den.x, y: den.y, depth: den.depth });
    t.seat = 'bed';
    t.asleep = true;
    t.fig.show('sleep'); t.sign('💤', 2600);
    await t.wait(3500);
    if (t.life.laraFree()) {
      const p = t.room.standPoint({ x: den.x + (den.x > 420 ? -165 : 165), y: den.front.y + 34 });
      t.with = true;
      await t.lara([{ walk: p }, { pose: 'look', ms: 1500, call: () => her.face(den.x - her.x) }, { pose: 'tilt', ms: 2000, say: LARA.bed }, { pose: 'settle', ms: 9000, say: LARA.bedOk }]);
      t.with = false;
    }
    await ACTS.sleep(t, 'sleep', 26000);
    await t.walk([den.front.x, den.front.y + 30]);
    return ACTS.stroll(t, [3000, 6000]);
  },
};
