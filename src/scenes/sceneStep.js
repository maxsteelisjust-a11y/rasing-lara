// One step of a scene (what a step can be: data/meetings.js): people come, change their picture, move and go, somebody speaks, Lara poses, trots and hops up, the camera looks up. The acting bits and the little games are in
// scenes/sceneProps.js and the files it gathers; a step with one of their names goes there. `ms` is the MeetingScenes (its room, actors and tap layer).
import { personOf } from '../data/residents.js';
import { QUEST_ITEMS } from '../data/questItems.js';
import { FLOOR_DEPTH } from './roomProps.js';
import { closePanel } from '../ui/dialogue.js';
import { cosy } from '../systems/cosy.js';
import { sceneProps, resting, tinted } from './sceneProps.js';

const wait = (t) => new Promise((r) => setTimeout(r, t));

/** Play it; resolves when the next step may begin. */
export async function playStep(ms, s, scene) {
  const sc = ms.room, L = sc.lara;
  const act = Object.keys(sceneProps).find((k) => k in s);
  if (act) {
    await sceneProps[act](ms, s, scene);
  } else if (s.actor) {
    const [x, y] = s.at === 'beside' ? ms.besideLara(s.actor, ms.sizeOf(s.actor, s)) : s.at, img = sc.add.image(x, y - (s.air || 0), ms.spriteKey(s.actor, s.sprite)).setOrigin(0.5, 1).setDepth(FLOOR_DEPTH + y).setAlpha(0);
    img.setScale(ms.scaleOf(s.actor, ms.sizeOf(s.actor, s), y)).setTint(tinted(sc, s.tint));
    img.setData({ size: ms.sizeOf(s.actor, s), kind: s.actor }).setFlipX(!!s.flip);
    ms.actors[s.as || s.actor] = img;
    if (s.fx) sc.fx(s.fx, { x, y: y - img.displayHeight * 0.5 }, 1.4);
    sc.tweens.add({ targets: img, alpha: 1, duration: 500 });
    resting(sc, img, s);
    await wait(s.quick ? 170 : 550);
  } else if (s.sprite) {
    const a = ms.actors[s.sprite.actor];
    if (a) { a.setTexture(ms.spriteKey(s.sprite.actor, s.sprite.name)); a.setScale(ms.scaleOf(s.sprite.actor, a.getData('size'), a.y)); }
    await wait(s.quick ? 60 : 300);
  } else if (s.move) {
    const a = ms.actors[s.move];
    if (!a) return;
    const [x, y] = s.to, size = a.getData('size'), time = s.ms ?? 900;
    a.setFlipX(s.backwards ? x < a.x : x > a.x);
    sc.tweens.add({ targets: a, x, y, duration: time, ease: 'Quad.easeIn', onUpdate: () => { a.setDepth(FLOOR_DEPTH + a.y); a.setScale(ms.scaleOf(a.getData('kind'), size, a.y)); } });
    if (!s.go) await wait(time + 80);
  } else if (s.leave) {
    const a = ms.actors[s.leave];
    if (!a) return;
    delete ms.actors[s.leave];
    if (s.fx) sc.fx(s.fx, { x: a.x, y: a.y - a.displayHeight * 0.5 }, 1.4);
    if (s.to) a.setFlipX(s.backwards ? s.to[0] < a.x : s.to[0] > a.x);
    if (s.carry) {   // takes one along, out of spite
      const item = sc.add.image(a.x, a.y - a.displayHeight * 0.55, QUEST_ITEMS[s.carry].img).setDepth(a.depth + 1).setAngle(20);
      item.setScale((a.displayHeight * 0.34) / item.width);
      sc.tweens.add({ targets: item, x: item.x + (s.to[0] - a.x), y: item.y + (s.to[1] - a.y), alpha: 0, duration: 1300, onComplete: () => item.destroy() });
    }
    sc.tweens.add({ targets: a, x: s.to?.[0] ?? a.x, y: s.to?.[1] ?? a.y, alpha: 0, duration: s.to ? 1300 : 500, onComplete: () => a.destroy() });
    await wait(s.to ? 900 : 500);
  } else if (s.prop) {
    ms.propState(s.prop, s.state);
    await wait(200);
  } else if (s.say) {
    ms.openFor(s.say);
    ms.lookAt(s.say);
    await ms.speak(s.say, s.lines, s.mood);
    closePanel();
    await wait(220);
  } else if (s.lara) {
    ms.plan([{ pose: s.lara, ms: 1e9 }]);
    if (s.line) L.say(s.line);
    await ms.rest(s.ms ?? 600);
  } else if (s.up) {              // up on a painted piece (the sofa) next to whoever sits there
    const at = cosy.place(sc.place, s.up);
    await ms.walk({ x: at.stand[0], y: at.stand[1] });
    ms.plan([{ pose: 'idle', ms: 1e9 }]);
    await new Promise((done) => { sc.cosy.hopOn(at, done); setTimeout(done, 1500); });
  } else if (s.walk) {
    await ms.walk({ x: s.walk[0], y: s.walk[1] }, s.run);
    ms.lookAt(scene.who);
  } else if ('look' in s) {       // the camera looks up at something high (null = back to Lara)
    sc.cam.setFocus(s.look && { x: s.look[0], y: s.look[1] });
    await wait(s.ms ?? 500);
  } else if (s.fx) {
    sc.fx(s.fx, s.at === 'lara' ? L : { x: s.at[0], y: s.at[1] }, 1.2);
    await wait(400);
  } else if (s.wait) {
    await ms.rest(s.wait);
  } else if (s.clear) {           // the next part of a longer scene: everybody steps out first
    const cast = Object.values(ms.actors);
    ms.actors = {};
    sc.tweens.add({ targets: cast, alpha: 0, duration: 300, onComplete: () => cast.forEach((a) => a.destroy()) });
    await wait(450);
  }
}
