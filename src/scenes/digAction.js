// Tap-to-dig (owner idea, Dec 2026): Lara digs at a crack while Daddy keeps tapping the screen. Each tap = one scoop:
// she paws at the hole, clods fly up, a soil heap grows, and splats of dirt (sometimes two) hit the screen and slide
// down. When the hole is deep enough something pops out and she turns to Daddy all proud. Never fails; how fast Daddy
// tapped = 1–3 stars (more finds at 3). Numbers in data/loot.js DIG_ACTION. Splat styles in ui/style.css (.digtap).
import { state } from '../core/state.js';
import { skills } from '../systems/skills.js';
import { help } from '../systems/help.js';
import { DIG_ACTION } from '../data/loot.js';

const POSES = ['pounce', 'sniff'];       // she alternates these with every scoop
const CLOD = 'dirt-clod';

function clodTexture(sc) {
  if (sc.textures.exists(CLOD)) return;
  const g = sc.make.graphics({ x: 0, y: 0, add: false });
  g.fillStyle(0xffffff, 1).fillCircle(7, 7, 7).fillCircle(13, 9, 4);
  g.generateTexture(CLOD, 18, 15);
  g.destroy();
}

/** Start digging at `crack` (a sprite in the room). onDone(stars) runs once she has turned round with her find. */
export function digHere(room, crack, onDone, onCancel) {
  const sc = room, L = sc.lara, A = DIG_ACTION;
  const need = Math.max(A.minTaps, A.taps - A.fewerPerLevel * Math.max(0, skills.level('dig') - 1));
  const token = { dig: true };
  clodTexture(sc);
  sc.brain.setPlan([{ pose: POSES[0], ms: 1e9 }], token);
  L.face(crack.x - L.x || 1);
  sc.input.enabled = false;

  const mound = sc.add.image(crack.x - Math.sign(crack.x - L.x || 1) * 6, crack.y + 4, 'items/soil_mound').setOrigin(0.5, 0.9).setDepth(6).setScale(0.01);
  mound.setTint(sc.props.tintColor ?? 0xffffff);
  const full = (crack.displayWidth * 0.8) / mound.width;
  const clods = sc.add.particles(crack.x, crack.y - 8, CLOD, {
    speed: { min: 150, max: 390 }, angle: { min: 198, max: 342 }, gravityY: 760, lifespan: 850, scale: { min: A.clodScale[0], max: A.clodScale[1] },
    rotate: { min: 0, max: 360 }, tint: [0x8a5a3c, 0x6e4630, 0xa3734d], emitting: false, maxAliveParticles: A.maxClods,
  }).setDepth(3000);

  const el = document.createElement('div');
  el.className = 'digtap';
  el.innerHTML = `${help.first('dig') ? '<p class="hint">Tap tap tap to dig! ⛏️</p>' : ''}<div class="track"><u></u></div><button class="later" data-back>Later</button>`;
  document.getElementById('app').appendChild(el);
  const bar = el.querySelector('u');
  let n = 0, t0 = 0, over = false;

  const end = (keepInput = false) => { over = true; el.remove(); if (!keepInput) sc.input.enabled = true; clods.destroy(); };
  const between = ([lo, hi]) => lo + Math.random() * (hi - lo);
  const splats = [];                  // on screen now, oldest first
  const splat = () => {
    const s = document.createElement('i');
    const size = between(A.splat.size);
    s.className = 'splat';
    s.style.cssText = `left:${2 + Math.random() * 76}%;top:${12 + Math.random() * 54}%;width:${size}px;height:${size * (0.75 + Math.random() * 0.3)}px;--r:${Math.random() * 360}deg;--ms:${A.splat.ms}ms`;
    el.parentElement.appendChild(s);
    splats.push(s);
    while (splats.length > A.splat.max) splats.shift().remove();
    setTimeout(() => { s.remove(); const i = splats.indexOf(s); if (i >= 0) splats.splice(i, 1); }, A.splat.ms);
  };

  el.querySelector('.later').addEventListener('pointerdown', (e) => e.stopPropagation());
  el.querySelector('.later').addEventListener('click', () => {
    if (over) return;
    end();
    mound.destroy();
    sc.brain.setPlan([{ pose: 'idle', ms: 1500 }]);
    onCancel?.();
  });
  el.addEventListener('pointerdown', () => {
    if (over || state.lara.activity === 'sleeping') return;
    if (!n) { t0 = sc.time.now; el.querySelector('.hint')?.classList.add('go'); }
    n++;
    L.setPose(POSES[n % 2]);
    L.hop(6);
    clods.explode(Math.round(between(A.clods)));
    mound.setScale(full * Math.min(1, 0.25 + n / need));
    if (Math.random() < A.splat.chance) { splat(); if (Math.random() < A.splat.twice) splat(); }
    navigator.vibrate?.(8);
    bar.style.width = `${Math.min(100, (n / need) * 100)}%`;
    if (n >= need) finish();
  });

  const finish = () => {
    const rate = need / Math.max(0.5, (sc.time.now - t0) / 1000);
    const stars = rate >= A.stars[3] ? 3 : rate >= A.stars[2] ? 2 : 1;
    end(true);
    sc.fx('magic_twinkle', { x: crack.x, y: crack.y - 20 }, 1.2);
    // Proud turn: she faces Daddy, hops, sparkles. Taps wait until it is over; the find never depends on her plan.
    sc.brain.setPlan([
      { pose: 'happy', ms: A.proudMs[0], call: () => L.hop(18) },
      { pose: 'celebrate', ms: A.proudMs[1], fx: 'happy_bounce', say: A.proud, call: () => L.hop(34) },
      { pose: 'idle', ms: 2500 },
    ]);
    sc.time.delayedCall(A.proudMs[0] + A.proudMs[1], () => { sc.input.enabled = true; onDone(stars, mound); });
  };

  sc.events.once('shutdown', () => { if (!over) end(); });   // left the zone mid-dig: nothing dug, the crack stays
}
