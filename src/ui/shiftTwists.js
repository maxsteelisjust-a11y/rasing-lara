// The regulars' twists on the shift screen (data/regulars.js): how each visitor's order shows and what they pull at the counter, plus the surprises that
// belong to one of them (Pierrot's juggling ball, Vox's advert, Gojo and the window). ui/shift.js calls these at its moments.
import { readMs } from '../systems/talks.js';
import { url } from '../core/assets.js';
import { REGULARS, SYMBOLS, TWIST_LINES, TWIST_TEXT } from '../data/regulars.js';
import { toast } from './toast.js';

const pic = (id, cls = '') => `<img class="${cls}" src="${url(id)}" alt="" draggable="false">`;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const SAY_MS = 1700;

/** The hooks for this customer (townsfolk have none). shift = the running Shift. */
export function twistFor(shift, c) {
  const pieces = shift.pieces, kind = (c.guest && REGULARS[c.who]?.twist) || null;
  let extras = [...(c.extras || [])], changed = false, tags = [];

  return {
    kind,
    /** How the order shows: Pierrot mimes symbols one by one, Mahito only shows shapes. */
    wants(want) {
      if (kind === 'mime') return want.map((id, i) => `<b class="sym" style="animation-delay:${i * 0.45}s">${SYMBOLS[id]}</b>`).join('<i>+</i>');
      const shape = (id) => (kind === 'shape' ? `shape ${pieces[id].kind}` : '');
      return want.map((id) => pic(pieces[id].img, shape(id))).join('<i>+</i>');
    },
    badge: kind === 'live' ? `<em class="live">${TWIST_TEXT.live}</em>` : '',

    /** Before they order: Jax relabels the shelf (two name tags swapped, so look at the pictures). */
    start() {
      if (kind !== 'swap') return;
      const buttons = [...shift.el.querySelectorAll('[data-piece]')];
      const want = buttons.find((b) => shift.want.includes(b.dataset.piece));
      const other = pick(buttons.filter((b) => !shift.want.includes(b.dataset.piece)));
      tags = buttons.map((b) => {
        const from = b === want ? other : b === other ? want : b;
        const tag = document.createElement('small');
        tag.className = 'tag';
        tag.textContent = pieces[(from || b).dataset.piece].name;
        b.append(tag);
        return tag;
      });
      const line = pick(TWIST_LINES.swap);
      shift.say(line);
      setTimeout(() => shift.say(null), readMs(line, SAY_MS));
    },
    end() { tags.forEach((t) => t.remove()); },

    /** A piece was tapped: Pomni changes her order, once, to something simpler. */
    took() {
      if (kind !== 'change' || changed || !c.drop) return;
      changed = true;
      shift.want = shift.want.filter((id) => id !== c.drop);
      shift.show(pick(TWIST_LINES.change));
      navigator.vibrate?.([20, 40, 20]);
    },

    /** The bake button was pressed: Gojo has "one more" first. True = the tray is not finished yet. */
    more() {
      const id = extras.shift();
      if (!id) return false;
      shift.want = [...shift.want, id];
      shift.show(pick(TWIST_LINES.more));
      return true;
    },

    /** Mahito's food wriggles, so it gets his own touch (null = one of the usual ones). */
    touch: () => (kind === 'shape' ? TWIST_TEXT.shapeTouch : null),
    /** Under this many stars SMG4 calls for a free second take. */
    retake: (stars) => (kind === 'retake' && stars < REGULARS[c.who].under ? pick(TWIST_LINES.retake) : null),
    /** Vox reviews it on air instead of just thanking. */
    review: (stars) => (kind === 'live' ? pick(stars >= REGULARS[c.who].tip.stars ? TWIST_LINES.liveGood : TWIST_LINES.liveBad) : null),
  };
}

/** A regular's surprise (`surprises` of the job with `who`). Resolves when it is over; the window pays into shift.extra. */
export async function guestSurprise(shift, id) {
  const s = shift.job.def.surprises[id];
  shift.shout(s);
  if (id === 'juggle') {
    const ball = document.createElement('button');
    ball.className = 'juggle';
    ball.innerHTML = `<img src="${url('items/juggling_ball')}" alt=""><span>${s.tip}</span>`;
    shift.el.append(ball);
    try {
      await shift.until(new Promise((done) => ball.addEventListener('pointerdown', done, { once: true })));
    } finally { ball.remove(); }
    toast(s.done, 2600);
    return;
  }
  if (s.coins) { shift.extra += s.coins; shift.till(); }
  await shift.until(new Promise((r) => setTimeout(r, 900)));
  toast(s.tip, 2800);
}
