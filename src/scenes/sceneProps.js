// The acting bits a meeting scene can use besides talking (data/meetings.js steps, played by scenes/meetingScene.js): picture
// bubbles for someone who doesn't speak, big comic lettering, a thing handed over, flyers scattering, a pecked finger,
// walking into a lamp, the one tap that gives someone a plaster, lights out, a film title card, a blanket, a jump, a tumble, a twirl, a bouncing ball, a present into the sack and a paper note. Chases, tugs and a hat to put on: scenes/sceneDogs.js. The circus's story: scenes/sceneCircus.js. Tiny minigames: scenes/sceneGames.js. `ms` is the MeetingScenes (its room, actors and tap layer).
import { QUEST_ITEMS } from '../data/questItems.js';
import { url } from '../core/assets.js';
import { paperNote } from '../ui/jobPaper.js';
import { FLOOR_DEPTH } from './roomProps.js';
import { dogSteps } from './sceneDogs.js';
import { circusSteps } from './sceneCircus.js';
import { gameSteps } from './sceneGames.js';
import { touchSteps } from './sceneTouch.js';
import { stoneSteps } from './sceneStones.js';
import { moodSteps } from './sceneWith.js';

const wait = (t) => new Promise((r) => setTimeout(r, t));
const FONT = 'Trebuchet MS, sans-serif';
const TOP = 21000;          // above every standing thing
const FLAT_DEPTH = 6;       // on the floor, just over the carpets
export const LAMP_POST = 'items/lamp_post';
const handOf = (a) => ({ x: a.x - a.displayWidth * 0.26, y: a.y - a.displayHeight * 0.42 });

function sizedItem(sc, item, at, width, pic = QUEST_ITEMS[item].img) {
  const img = sc.add.image(at.x, at.y, pic).setDepth(TOP - 1);
  return img.setScale(width / img.width);
}

/** A picture's own colour in the light of the hour. */
export function tinted(sc, tint) {
  const light = sc.props.tintColor ?? 0xffffff, part = (shift) => Math.round((((tint ?? 0xffffff) >> shift) & 255) * (((light >> shift) & 255) / 255)) << shift;
  return part(16) | part(8) | part(0);
}
/** A thing that hangs in the air ({ float }) or breathes ({ breathe }) while it waits. */
export function resting(sc, img, { float, breathe }) {
  if (float) sc.tweens.add({ targets: img, y: img.y - 14, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  if (breathe) sc.tweens.add({ targets: img, scaleX: img.scaleX * 1.12, scaleY: img.scaleY * 0.92, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
}

export const sceneProps = {
  ...dogSteps,
  ...circusSteps,
  ...gameSteps,
  ...touchSteps,
  ...stoneSteps,
  ...moodSteps,
  async post(ms, { post: [x, y] }) {
    const sc = ms.room;
    const img = sc.add.image(x, y, LAMP_POST).setOrigin(0.5, 0.98).setDepth(FLOOR_DEPTH + y).setAlpha(0).setTint(sc.props.tintColor ?? 0xffffff);
    img.setScale((sc.props.laraHeightAt(y) * 1.7) / img.height);
    sc.tweens.add({ targets: img, alpha: 1, duration: 400 });
    ms.actors.post = img;   // cleared away with the actors
  },

  /** A picture bubble over their head. */
  async mime(ms, { mime, show, ms: t = 1500 }) {
    const sc = ms.room, a = ms.actors[mime];
    if (!a) return;
    const text = sc.add.text(0, 0, show, { fontFamily: FONT, fontSize: '34px', fontStyle: 'bold', color: '#7a3b66', padding: { x: 2, y: 6 } }).setOrigin(0.5);
    const w = text.width + 30, h = 56, view = sc.cameras.main.worldView;
    const x = Phaser.Math.Clamp(a.x, view.left + w / 2 + 8, view.right - w / 2 - 8), y = a.y - a.displayHeight - h / 2 - 8;
    const bg = sc.add.graphics().fillStyle(0xfff7fb, 0.97).lineStyle(3, 0xe8b8d2, 1)
      .fillRoundedRect(-w / 2, -h / 2, w, h, 24).strokeRoundedRect(-w / 2, -h / 2, w, h, 24)
      .fillTriangle(a.x - x - 9, h / 2 - 2, a.x - x + 9, h / 2 - 2, a.x - x, h / 2 + 12);
    const bubble = sc.add.container(x, y, [bg, text]).setDepth(TOP).setScale(0.4);
    sc.tweens.add({ targets: bubble, scale: 1, duration: 220, ease: 'Back.easeOut' });
    await ms.rest(t);
    bubble.destroy();
    await wait(150);
  },

  async shout(ms, { shout, sub, ms: t = 1600 }) {
    const el = document.createElement('div');
    el.className = 'shout';
    el.innerHTML = `<b></b><small></small>`;
    el.querySelector('b').textContent = shout;
    el.querySelector('small').textContent = sub || '';
    ms.layer.appendChild(el);
    ms.room.cameras.main.shake(260, 0.006);
    navigator.vibrate?.(40);
    await wait(t);
    el.remove();
  },

  /** Finger puppets up in front of someone, each as tall as Lara's head, nodding along. The next list replaces them ([] = away); out = the one voted off, it topples. */
  async puppets(ms, { puppets, by, out, ms: t = 1200 }) {
    const sc = ms.room, a = ms.actors[by], h = sc.props.laraHeightAt(a?.y ?? 0) * 0.56;
    if (!a) return;
    const have = (a.getData('puppets') || []).filter((p) => p.active);
    have.filter((p) => !puppets.includes(p.texture.key)).forEach((p) => {
      const off = p.texture.key === out;
      delete ms.actors[`puppet:${p.texture.key}`];
      sc.tweens.killTweensOf(p);
      sc.tweens.add({ targets: p, y: p.y + (off ? h * 1.6 : h * 0.6), angle: off ? 160 : 0, alpha: 0, duration: off ? 900 : 300, ease: 'Quad.easeIn', onComplete: () => p.destroy() });
    });
    const up = puppets.map((key, i) => {
      const x = a.x + (i - (puppets.length - 1) / 2) * h * 0.92, y = a.y - a.displayHeight * 0.14, old = have.find((p) => p.texture.key === key);
      const p = old || sc.add.image(x, y + h * 0.5, key).setOrigin(0.5, 1).setDepth(a.depth + 1).setAlpha(0).once('destroy', (o) => sc.tweens.killTweensOf(o));
      p.setScale(h / p.height);
      sc.tweens.killTweensOf(p);
      sc.tweens.add({ targets: p, x, y, alpha: 1, duration: 260, ease: 'Back.easeOut', onComplete: () => sc.tweens.add({ targets: p, angle: { from: -7, to: 7 }, y: y - 6, duration: 300, delay: i * 120, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }) });
      ms.actors[`puppet:${key}`] = p;   // cleared away with the actors
      return p;
    });
    a.setData('puppets', up);
    await wait(t);
  },

  /** A present hops over to Lara and is in the sack. */
  async bag(ms, { bag }) {
    const sc = ms.room, a = ms.actors[bag], L = sc.lara, o = { p: 0 };
    if (!a) return;
    delete ms.actors[bag];
    sc.tweens.killTweensOf(a);
    const from = { x: a.x, y: a.y, sx: a.scaleX, sy: a.scaleY }, to = { x: L.x, y: L.y - 60 * sc.scaleAt(L.y) };
    a.setDepth(TOP);
    sc.tweens.add({ targets: o, p: 1, duration: 620, ease: 'Sine.easeInOut', onUpdate: () => {
      const small = 1 - 0.55 * o.p;
      a.setPosition(from.x + (to.x - from.x) * o.p, from.y + (to.y - from.y) * o.p - Math.sin(o.p * Math.PI) * 90).setScale(from.sx * small, from.sy * small).setAngle(o.p * 40);
    }, onComplete: () => a.destroy() });
    await wait(640);
    sc.fx('landing_poof', { x: L.x, y: to.y }, 0.9);
    navigator.vibrate?.(15);
    await wait(250);
  },

  /** A paper note to read; a tap goes on. */
  async paper(ms, { paper, button }) { await paperNote(paper, [{ id: 'ok', label: button, hot: true }]); },

  /** It floats from them to Lara. */
  async hand(ms, { hand, item, img: pic }) {
    const sc = ms.room, a = ms.actors[hand], L = sc.lara;
    if (!a) return;
    const img = sizedItem(sc, item, handOf(a), a.displayHeight * 0.2, pic);
    sc.tweens.add({ targets: img, x: L.x, y: L.y - 80 * sc.scaleAt(L.y), angle: 360, duration: 800, ease: 'Sine.easeInOut' });
    await wait(850);
    sc.fx('magic_twinkle', L, 1);
    sc.tweens.add({ targets: img, alpha: 0, duration: 400, onComplete: () => img.destroy() });
    await wait(300);
  },

  async papers(ms, { papers: [x, y], n = 6 }) {
    const sc = ms.room, width = sc.props.laraHeightAt(y + 90) * 0.34;
    for (let i = 0; i < n; i++) {
      const img = sizedItem(sc, 'flyer', { x, y }, width);
      const to = { x: x + Phaser.Math.Between(-210, 270), y: y + Phaser.Math.Between(40, 190) };
      sc.tweens.add({ targets: img, x: to.x, angle: Phaser.Math.Between(-300, 300), duration: 900, ease: 'Sine.easeOut' });
      sc.tweens.add({ targets: img, y: { from: y - Phaser.Math.Between(20, 130), to: to.y }, duration: 900, ease: 'Quad.easeIn' });
      sc.tweens.add({ targets: img, alpha: 0, delay: 3200, duration: 700, onComplete: () => img.destroy() });
    }
    await wait(300);
  },

  /** A pecked finger: a red spot and little stars (never more than that). */
  async sting(ms, { sting }) {
    const sc = ms.room, a = ms.actors[sting];
    if (!a) return;
    const at = handOf(a);
    const dot = sc.add.circle(at.x, at.y, 7, 0xe8304f, 0.95).setDepth(TOP - 1).setStrokeStyle(2, 0xffffff, 0.9);
    sc.tweens.add({ targets: dot, scale: 1.7, duration: 260, yoyo: true, repeat: 3 });
    [[-34, -20], [6, -40], [34, -10]].forEach(([dx, dy], i) => {
      const star = sc.add.text(at.x, at.y, '✦', { fontFamily: FONT, fontSize: '28px', color: '#ffd34d', stroke: '#c2557f', strokeThickness: 4 }).setOrigin(0.5).setDepth(TOP);
      sc.tweens.add({ targets: star, x: at.x + dx, y: at.y + dy, angle: 180, delay: i * 90, duration: 520, onComplete: () => sc.tweens.add({ targets: star, alpha: 0, duration: 300, onComplete: () => star.destroy() }) });
    });
    sc.tweens.add({ targets: a, x: a.x + 7, duration: 60, yoyo: true, repeat: 3 });
    await wait(1100);
    dot.destroy();
  },

  async bonk(ms, { bonk, word: said = 'bonk' }) {
    const sc = ms.room, a = ms.actors[bonk];
    if (!a) return;
    const word = sc.add.text(a.x + 20, a.y - a.displayHeight * 0.95, said, { fontFamily: FONT, fontSize: '34px', fontStyle: 'bold', color: '#ffffff', stroke: '#7a3b66', strokeThickness: 8 }).setOrigin(0.5).setDepth(TOP);
    sc.tweens.add({ targets: word, y: word.y - 30, alpha: 0, delay: 500, duration: 600, onComplete: () => word.destroy() });
    sc.fx('landing_poof', { x: a.x + 30, y: a.y - a.displayHeight * 0.6 }, 1);
    sc.tweens.add({ targets: a, angle: { from: -9, to: 0 }, duration: 500, ease: 'Bounce.easeOut' });
    sc.cameras.main.shake(180, 0.004);
    navigator.vibrate?.(30);
    await wait(800);
  },

  /** The lights go down over the room (0 = back up); they are always up again when the scene ends. */
  async dim(ms, { dim }) {
    const el = ms.layer.querySelector('.dimmer') || ms.layer.appendChild(Object.assign(document.createElement('div'), { className: 'dimmer' }));
    void el.offsetWidth;   // so the first one fades too
    el.style.opacity = dim;
    await wait(700);
  },

  /** A blanket on the floor, under everybody. */
  async lay(ms, { lay, at: [x, y], w }) {
    const sc = ms.room, img = sc.add.image(x, y, lay).setOrigin(0.5, 1).setDepth(FLAT_DEPTH).setAlpha(0).setTint(sc.props.tintColor ?? 0xffffff);
    img.setScale(w / img.width);
    sc.tweens.add({ targets: img, alpha: 1, duration: 400 });
    ms.actors[lay] = img;   // cleared away with the actors
    await wait(350);
  },

  /** A film's title card, with a picture on it if it has one. */
  async title(ms, { title, sub, img, ms: t = 3000 }) {
    const el = document.createElement('div');
    el.className = 'filmtitle';
    el.innerHTML = `${img ? `<img src="${url(img)}" alt="">` : ''}<b></b><small></small>`;
    el.querySelector('b').textContent = title;
    el.querySelector('small').textContent = sub || '';
    ms.layer.appendChild(el);
    await wait(t);
    el.remove();
  },

  /** Lara jumps from point to point. */
  hop(ms, { hop, ms: t = 520 }) {
    return new Promise((done) => { ms.room.brain.hopAcross(hop.map(([x, y]) => ({ x, y })), t, () => setTimeout(done, 150)); });
  },

  /** Falls over, or gets up again. */
  async tumble(ms, { tumble, up = false }) {
    const sc = ms.room, a = ms.actors[tumble];
    if (!a) return;
    if (!up) { sc.cameras.main.shake(180, 0.004); navigator.vibrate?.(30); }
    sc.tweens.add({ targets: a, angle: up ? 0 : 82, x: a.x + (up ? 1 : -1) * a.displayHeight * 0.35, duration: up ? 500 : 620, ease: up ? 'Back.easeOut' : 'Bounce.easeOut' });
    await wait(up ? 600 : 1300);
  },

  async twirl(ms, { twirl }) {
    const sc = ms.room, a = ms.actors[twirl], w = a?.scaleX;
    if (!a) return;
    await new Promise((done) => { sc.tweens.add({ targets: a, scaleX: -w, duration: 170, yoyo: true, repeat: 2, ease: 'Sine.easeInOut', onComplete: done }); setTimeout(done, 1600); });
    a.setScale(w, a.scaleY);
  },

  /** A ball bounces from one head to the next and lands on the last; words = what each bounce sounds like. */
  async toss(ms, { toss, over, words = [] }) {
    const sc = ms.room, top = (name) => { const a = ms.actors[name]; return a && { x: a.x, y: a.y - a.displayHeight * 0.92 }; }, stops = over.map(top).filter(Boolean);
    if (stops.length < 2) return;
    const ball = sc.add.image(stops[0].x, stops[0].y, toss).setDepth(TOP);
    ball.setScale((sc.props.laraHeightAt(1080) * 0.24) / ball.width);
    for (let i = 1; i < stops.length; i++) {
      const [a, b] = [stops[i - 1], stops[i]], o = { p: 0 };
      sc.tweens.add({ targets: o, p: 1, duration: 620, onUpdate: () => ball.setPosition(a.x + (b.x - a.x) * o.p, a.y + (b.y - a.y) * o.p - Math.sin(o.p * Math.PI) * 130).setAngle(o.p * 300) });
      await wait(640);
      const word = sc.add.text(b.x, b.y - 26, words[i - 1] || '', { fontFamily: FONT, fontSize: '30px', fontStyle: 'bold', color: '#ffffff', stroke: '#7a3b66', strokeThickness: 8 }).setOrigin(0.5).setDepth(TOP);
      sc.tweens.add({ targets: word, y: word.y - 34, alpha: 0, delay: 350, duration: 500, onComplete: () => word.destroy() });
    }
    sc.tweens.add({ targets: ball, scale: 0, duration: 260, onComplete: () => ball.destroy() });
    await wait(300);
  },

  /** One tap: Daddy gives them the thing (a button on their hand). */
  offer(ms, { offer, img, icon, tip }) {
    const sc = ms.room, a = ms.actors[offer];
    if (!a) return Promise.resolve();
    const hint = document.createElement('p');
    hint.className = 'cuetip';
    hint.textContent = tip;
    const btn = document.createElement('button');
    btn.className = 'pawmark';
    if (icon) btn.textContent = icon; else btn.innerHTML = `<img src="${url(img)}" alt="">`;
    ms.layer.append(hint, btn);
    let raf;
    const place = () => { const p = sc.screenPoint(handOf(a)); btn.style.left = `${p.x}px`; btn.style.top = `${p.y}px`; raf = requestAnimationFrame(place); };
    place();
    return new Promise((done) => btn.addEventListener('click', async () => {
      cancelAnimationFrame(raf);
      btn.remove();
      hint.remove();
      sc.fx('happy_bounce', sc.lara);
      sc.fx('magic_twinkle', handOf(a), 1);
      await wait(500);
      done();
    }, { once: true }));
  },
};
