// The two tiny minigames inside a scene (steps of data/meetings.js and friends): a paw-print trail to tap, and barking somebody away. `ms` is the MeetingScenes (its room, actors and tap layer).
import { toast } from '../ui/toast.js';

const wait = (t) => new Promise((r) => setTimeout(r, t));

export const gameSteps = {
  /** A paw print shows on the floor; tap it, she trots there and sniffs, the next one shows. */
  trail(ms, s) {
    const sc = ms.room;
    toast(s.tip, 2400);
    return new Promise((done) => {
      let i = 0;
      const btn = document.createElement('button');
      btn.className = 'pawmark';
      btn.textContent = s.icon || '🐾';
      ms.layer.appendChild(btn);
      let raf;
      const place = () => {
        const [x, y] = s.trail[i], p = sc.screenPoint({ x, y });
        btn.style.left = `${p.x}px`; btn.style.top = `${p.y}px`;
        raf = requestAnimationFrame(place);
      };
      place();
      btn.addEventListener('click', async () => {
        if (btn.disabled) return;
        btn.disabled = true;
        btn.classList.add('found');
        await ms.walk({ x: s.trail[i][0], y: s.trail[i][1] + 6 });
        ms.plan([{ pose: 'sniff', ms: 1e9 }]);
        sc.fx('sniff_puff', sc.lara, 1);
        await wait(700);
        i++;
        if (i >= s.trail.length) { cancelAnimationFrame(raf); btn.remove(); done(); return; }
        btn.disabled = false;
        btn.classList.remove('found');
      });
    });
  },

  /** Tap anywhere to bark; the target hops back with each bark. */
  bark(ms, s) {
    const sc = ms.room, L = sc.lara, target = ms.actors[s.at];
    ms.lookAt(s.at);
    const hint = document.createElement('p');
    hint.className = 'cuetip';
    hint.textContent = s.tip;
    ms.layer.appendChild(hint);
    return new Promise((done) => {
      let n = 0;
      const tap = () => {
        n++;
        ms.plan([{ pose: s.pose || 'howl', ms: 1e9 }]);
        L.say(s.word || 'Woof!');
        L.hop(10);
        navigator.vibrate?.(10);
        if (target) {
          const away = Math.sign(target.x - L.x) || 1;
          if (s.grow) target.scaleY *= 1 + s.grow;
          if (s.turn !== false) target.setFlipX(away > 0);
          if (s.still) sc.tweens.add({ targets: target, angle: { from: n % 2 ? -5 : 5, to: 0 }, duration: 380, ease: 'Sine.easeOut' });   // keeps time
          else sc.tweens.add({ targets: target, x: target.x + away * 26, y: target.y - 2, duration: 220, ease: 'Quad.easeOut' });
          if (n < s.bark && !s.still) sc.fx('surprise_bubble', { x: target.x, y: target.y - target.displayHeight }, 0.8);
        }
        if (n >= s.bark) { ms.layer.removeEventListener('pointerdown', tap); hint.remove(); setTimeout(done, 400); }
      };
      ms.layer.addEventListener('pointerdown', tap);
    });
  },
};
