// What Odin does every day (data/odin.js LIFE, GAMES, BEG): sits, wanders, sleeps in the sun or by the fire, keeps Lara company, sleeps at the foot of her bed, waits by the door, begs, plays, and what he makes of
// Daddy's hand. Each act gets a Turn (odinTurn.js) and is over when it returns; scenes/roomOdin.js picks the next one.
import { bus } from '../core/bus.js';
import { ensure } from '../core/assets.js';
import { pick, between } from '../core/random.js';
import { odin } from '../systems/odin.js';
import { friends } from '../systems/friends.js';
import { TOYS } from '../data/toys.js';
import { BEG, SPOTS, ODIN } from '../data/odin.js';
import { BEGS } from '../data/odinLines.js';
import { favouriteToy } from '../actors/toyPlay.js';

const UP = ['sit', 'sit', 'tilt', 'stand', 'happy'];        // how he sits or stands about
const says = (name) => bus.emit('odin:says', name);
const L = (t) => t.room.lara;
const spotsOf = (t) => SPOTS[t.room.place];
/** Which way Lara (or a point) is from him. */
const toward = (t, x) => t.fig.face(x - t.fig.x || 1);
/** On the floor, both of them on the screen. */
const beside = (t, p, dx) => t.room.standPoint({ x: Phaser.Math.Clamp(p.x + dx, t.room.room.floor.left + 60, t.room.room.floor.right - 60), y: p.y });

export const ACTS = {
  /** Where he is; broken off on his way past the sofa or a bowl, he finds the next free spot first. */
  async sit(t, ms = [7000, 14000]) {
    const { fig } = t, at = [fig.x, fig.y];
    if (!fig.seat && !t.life.spots.stays(at)) await t.walk(t.spot('sit', { near: at }));
    await t.hold(pick(UP), between(ms) * 0.55); await t.hold('sit', between(ms) * 0.45);
  },

  async stroll(t, ms) {
    const tree = t.room.props.items.tree;
    if (tree && Math.random() < 0.35) {   // the Christmas tree: he sits in front of it. It is a tree. Indoors.
      await t.walk(t.spot('sit', { near: [tree.slot.x + 120, tree.slot.y + 8] }));
      toward(t, tree.slot.x);
      await t.hold('stand', 1500);
      return ACTS.sit(t, [9000, 16000]);
    }
    await t.walk(t.spot('sit', { not: [t.fig.x, t.fig.y] }));
    if (Math.random() < 0.3) { t.fig.show('stand'); await t.wait(1300); }
    return ACTS.sit(t, ms);
  },

  /** Down on the floor somewhere nice; upside down when he feels very safe. */
  async nap(t, ms = [35000, 75000]) {
    const pose = Math.random() < 0.3 ? 'belly' : 'sleep', { nap, sun, fire } = spotsOf(t), dark = t.life.dark;
    const list = [...(dark && fire ? [fire] : []), ...(!dark ? [sun] : []), ...nap].sort(() => Math.random() - 0.5);
    await t.walk(t.spot(pose, { list }));
    await t.hold('stand', 900);
    await ACTS.sleep(t, pose, between(ms));
  },
  /** … where he is now. */
  async sleep(t, pose, ms) {
    t.asleep = true;
    t.fig.show(pose);
    for (let left = ms; left > 0; left -= 6500) {
      await t.wait(Math.min(left, 2600));
      if (!t.fig.badge && Math.random() < 0.5) t.sign('💤', 2200);
      if (Math.random() < 0.3) says('snore');
      await t.wait(Math.max(0, Math.min(left, 6500) - 2600));
    }
    t.asleep = false;
    await t.hold('stand', 1100);
  },

  /** Company: he sits down by Lara and looks at whatever she looks at. */
  async watch(t, ms) {
    const her = L(t);
    await t.walk(t.spot('sit', { near: [her.x + (t.fig.x < her.x ? -120 : 120), her.y + 6], from: 0 }));
    await t.hold('sit', between(ms) * 0.6);
    if (Math.random() < 0.5) { t.sign('❤️'); L(t).lean(4); }
    await t.hold(pick(['happy', 'sit']), between(ms) * 0.4);
  },

  /** Lara is asleep in her bed: some nights he lies down at its foot, else he sleeps wherever he is. */
  async night(t) {
    const list = odin.byHerBed() && spotsOf(t).foot;
    if (list) await t.walk(t.spot('sleep', { list }));
    else await t.walk(t.spot('sleep', { list: spotsOf(t).nap, near: [t.fig.x, t.fig.y] }));
    await ACTS.sleep(t, 'sleep', 60000);
  },

  /** She was out, and now she is back. He has been sitting by the door. */
  async welcome(t) {
    toward(t, L(t).x);
    await t.hold('sit', 700);
    t.fig.show('happy'); t.fig.hop(34); t.sign('❤️', 2200);
    await t.wait(700);
    t.fig.hop(24);
    await t.wait(1500);
    await t.walk(t.spot('sit', { near: [L(t).x + (t.fig.x < L(t).x ? -115 : 115), L(t).y + 6] }), 'run');
    await t.hold('happy', 5000);
  },

  // ---- Daddy's hand ---------------------------------------------------------------------------------
  /** A scratch: he leans in, tilts his head or flops over. again = a belly rub. */
  async pet(t, again) {
    const f = t.fig;
    f.rest();
    if (again) {
      f.show('belly'); f.shake(4, 5, 90); t.sign('❤️', 2200);
      await t.wait(ODIN.pet.ms + 600);
      return ACTS.sit(t, [4000, 7000]);
    }
    const how = pick(['lean', 'tilt', 'flop']);
    if (how === 'flop') { f.hop(14); await t.hold('belly', 1500); } else if (how === 'tilt') { f.show('tilt'); await t.wait(ODIN.pet.ms * 0.6); } else { f.show('happy'); f.lean(7); await t.wait(ODIN.pet.ms * 0.6); f.lean(0); }
    t.sign('❤️');
    await t.wait(ODIN.pet.ms * 0.5);
    return ACTS.sit(t, [5000, 9000]);
  },

  /** Caught in the act: very innocent. It works every time. */
  async caught(t) {
    t.fig.rest(); t.fig.show('tilt'); t.sign('❓', 2000);
    says('caught');
    await t.wait(2600);
    await t.hold('sit', 2500);
  },

  // ---- begging --------------------------------------------------------------------------------------
  /** Somebody has food. at = [x, y] where, who = a friend who has it. The longer it takes, the better he gets. */
  async beg(t, { at, who = null }) {
    const side = t.fig.x < at[0] ? -1 : 1, spot = t.spot('beg', { near: [at[0] + side * 150, at[1] + 10], from: 90 });
    await t.walk(spot, 'run', 0.7);
    t.onTap = () => (odin.canBite() ? t.life.run('bite', ACTS.bite, { at, who }) : t.life.pet());
    says('begging');
    for (const step of BEG.steps) {
      if (step === 'closer') {
        const nearer = t.spot('sit', { near: [t.fig.x - side * BEG.closer, t.fig.y], from: 0 });
        if (nearer && Math.hypot(nearer[0] - t.fig.x, nearer[1] - t.fig.y) < 80) await t.walk(nearer, 'walk', 0.6);
        await t.hold('sit', BEG.ms * 0.7);
      } else if (step === 'eyes') {
        t.fig.show('beg'); t.fig.move({ scaleX: 1.08, scaleY: 1.08, duration: 500, hold: BEG.ms - 1200 }); t.sign('❓', 2600);
        if (Math.random() < 0.6) says('begging');
        if (who && await ACTS.friendGives(t, who)) return;
        await t.wait(BEG.ms);
      } else if (step === 'faint') {
        t.fig.hop(12); await t.hold('faint', BEG.ms);
      } else await t.hold(step, BEG.ms);
    }
    says('boof');
    await t.hold('stand', 900);
    await ACTS.stroll(t, [4000, 8000]);
  },
  /** A bite from Daddy, once a game day. Then he looks as if nobody had ever fed him. */
  async bite(t, arg) {
    const f = t.fig, h = f.head(), o = t.put(BEG.bite, [h.x, h.y - 60], 0.2, { depth: 400 }), size = o.full;
    odin.bite();
    f.show('beg');
    t.room.tweens.chain({ targets: o, tweens: [{ y: h.y - 90, scale: { from: size * 0.4, to: size }, duration: 260, ease: 'Back.easeOut' }, { y: h.y + 60, scale: size * 0.4, duration: 360, ease: 'Quad.easeIn' }] });
    await t.wait(640);
    o.destroy();
    t.room.fx('food_crumbs', { x: h.x, y: h.y + 60 }, 0.8);
    f.show('happy'); f.hop(18); t.sign('❤️');
    await t.wait(1900);
    await t.hold('sit', 1500);
    await ACTS.beg(t, arg);
  },
  /** He begs from a friend who is visiting: what they say (data/odinLines.js), and whether they give in. */
  async friendGives(t, who) {
    const b = BEGS[who];
    if (!b || !t.life.sayOf(who, friends.voice(who, [b.line])[0])) return false;
    await t.wait(2600);
    if (!b.gives) return false;
    const h = t.fig.head();
    t.room.fx('food_crumbs', { x: h.x, y: h.y + 60 }, 0.8);
    t.fig.show('happy'); t.fig.hop(18); t.sign('❤️');
    await t.wait(2500);
    return true;
  },

  // ---- games ----------------------------------------------------------------------------------------
  async zoomies(t, legs = 5) {
    await t.hold('play', 900);
    for (let i = 0; i < legs; i++) await t.walk(t.spot('stand', { not: [t.fig.x, t.fig.y] }), 'run', 1.15);
    t.fig.show('play'); t.fig.shake(3, 3);
    await t.wait(1300);
    await t.hold('happy', 3500);
  },

  /** A bow, and off he goes with Lara after him. */
  async chase(t) {
    const her = L(t);
    t.with = true;
    await t.walk(t.spot('play', { near: [her.x + (t.fig.x < her.x ? -150 : 150), her.y + 10], from: 100 }), 'run', 0.8);
    toward(t, her.x);
    t.fig.show('play'); t.fig.shake(3, 2);
    her.face(t.fig.x - her.x);
    if (!await t.lara([{ pose: 'bow', ms: 900, say: ['Catch you, Odin!', 'Ready… go!', 'You’re it!'] }])) return;
    for (let i = 0; i < 3; i++) {
      const to = t.spot('stand', { not: [t.fig.x, t.fig.y] });
      if (!to) break;
      const run = t.walk(to, 'run'), after = t.lara([{ pose: 'idle', ms: 260 }, { walk: beside(t, { x: to[0], y: to[1] }, her.x < to[0] ? -120 : 120), run: true }]);
      const [, ok] = await Promise.all([run, after]);
      if (!ok) return;
    }
    toward(t, her.x);
    t.fig.show('happy'); t.fig.hop(20); t.sign('❤️');
    await t.lara([{ pose: 'happy', ms: 1500, say: ['Caught you!', 'Hehe! Again!', 'You’re so fast for a loaf.'], call: () => { her.face(t.fig.x - her.x); her.hop(20); } }]);
    await t.wait(2500);
  },

  /** Her rope between the two of them. He does not let go, and then he does. */
  async tug(t) {
    const her = L(t), room = t.room, gap = room.props.laraHeightAt(her.y);
    t.with = true;
    const place = room.standPoint({ x: Phaser.Math.Clamp(her.x, room.room.floor.left + 110, room.room.floor.right - gap * 1.5), y: her.y });
    const at = [place.x + gap * 1.25, place.y - 2];
    if (!t.life.spots.fits('play', at, true)) return ACTS.chase(t);
    const goes = t.walk(at, 'run', 0.8);
    if (!await t.lara([{ walk: place }])) return undefined;
    await goes;
    her.face(1); t.fig.face(-1); t.fig.show('play');
    const rope = t.put('items/toy_rope', [(place.x + at[0]) / 2 + 4, place.y - gap * 0.3], 0.62, { depth: 60 });
    room.tweens.add({ targets: [rope, her.hopper, t.fig.bounce], x: '+=9', duration: 210, yoyo: true, repeat: 9, ease: 'Sine.easeInOut' });
    if (!await t.lara([{ pose: 'tug', ms: 4300, say: ['Grrr! Mine!', 'Rrrr!'] }])) return undefined;
    rope.destroy();
    if (Math.random() < 0.5) { t.fig.show('faint'); await t.lara([{ pose: 'celebrate', ms: 1600, say: ['I won! …Odin?'], call: () => her.hop(24) }]); } else { t.fig.show('happy'); t.fig.hop(16); await t.lara([{ pose: 'happy', ms: 1600, say: ['You’re strong for a loaf!'] }]); }
    await t.hold('sit', 3000);
    return undefined;
  },

  /** Off he trots with one of her toys; she gets it back. */
  async thief(t) {
    const id = favouriteToy(), toy = TOYS[id], her = L(t);
    if (!toy || !t.room.textures.exists(toy.img)) return ACTS.zoomies(t);
    t.with = true;
    t.fig.carry(toy.img, toy.size);
    t.undo.push(() => t.fig.carry(null));
    const a = t.spot('stand', { not: [t.fig.x, t.fig.y] }), b = a && t.spot('stand', { not: a });
    await t.walk(a, 'run', 0.7);
    const flee = t.walk(b, 'run', 0.8);
    if (!await t.lara([{ pose: 'startled', ms: 700, say: ['Hey! That’s my toy!', 'Odin! Mine!'] }, { walk: beside(t, { x: (b || a)[0], y: (b || a)[1] }, her.x < (b || a)[0] ? -125 : 125), run: true }])) return undefined;
    await flee;
    t.fig.show('sit'); t.fig.carry(null);
    const o = t.put(toy.img, [(t.fig.x + her.x) / 2, t.fig.y + 6], toy.size, { depth: 2, stay: 1200 });
    says('boof');
    await t.lara([{ pose: 'happy', ms: 1700, say: ['Thank you, Odin.', 'Mine again!'], call: () => { her.face(o.x - her.x); her.hop(16); } }]);
    await t.hold('sit', 2500);
    return undefined;
  },

  /** Her bath: he sits and watches, at a safe distance. */
  async bathWatch(t) { await t.walk(t.spot('sit', { list: spotsOf(t).tub })); toward(t, L(t).x); await t.hold('sit', 60000); },
  /** The bath was hers. It could be his turn next. */
  async notMe(t) {
    toward(t, L(t).x);
    await t.hold('sit', 2200);
    t.fig.show('tilt'); t.sign('❓');
    await t.wait(1700);
    await t.life.leave(t, 'run');
  },

  /** A friend is talking about him. stare = he looks at them until they give up, nod = two who understand each other. */
  async seen(t, { x, scene }) {
    if (scene === 'nod') { await t.walk(t.spot('stand', { near: [x + (t.fig.x < x ? -140 : 140), t.fig.y], from: 0 })); toward(t, x); await t.hold('stand', 1200); t.fig.move({ angle: t.fig.facing * 5, duration: 240 }); await t.wait(1500); }
    toward(t, x);
    await t.hold('sit', scene === 'stare' ? 7000 : 4500);
  },

  /** Well again: through the whole house, in at one door and out at the other. */
  async house(t) {
    await ACTS.zoomies(t, 4);
    await t.life.leave(t, 'run');
    t.life.soon();
  },

  /** The evening of a day he was looked after: he brings Daddy something. It is a towel. It is the thought. */
  async thanks(t) {
    const floor = t.room.room.floor, img = 'items/towel_lilac';
    await t.guard(ensure([img]));
    t.fig.carry(img, 0.3);
    t.undo.push(() => t.fig.carry(null));
    await t.walk(t.spot('sit', { near: [(floor.left + floor.right) / 2, floor.bottom] }), 'walk', 0.8);
    t.fig.carry(null);
    t.put(img, [t.fig.x + t.fig.facing * 60, t.fig.y + 6], 0.3, { depth: 2, stay: 4000 });
    t.fig.show('happy'); t.sign('❤️', 2600);
    await t.wait(9000);
    await t.hold('sleep', 14000);
  },
};
export { says, toward, beside };
