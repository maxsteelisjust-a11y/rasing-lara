// Bedtime with the lamp (DESIGN §4.5): how the room dims, the dream bubbles' timing, and what each of today's memories looks like
// in a dream. Read by scenes/roomBedtime.js, scenes/dreamBubble.js and systems/memories.js. A new kind of memory = one row here plus
// one line in memories.js that records it.
import { RECIPES } from './recipes.js';
import { FOODS } from './food.js';
import { TOYS } from './toys.js';
import { VISITORS } from './visitors.js';
import { SKILLS } from './skills.js';
import { isOn } from '../core/content.js';

// Lights out: the whole room blends to night and this tint over fadeMs; the lantern glows lose `hush` of their brightness.
// lampGlow = the faint glow left on the lamp so Daddy can find the switch again.
export const LIGHTS_OUT = { tint: 0x8e7ed2, fadeMs: 1400, hush: 0.65, lampGlow: 0.13 };

export const DREAM = { firstMs: 1600, showMs: 3800, gapMs: 1800 };

// How many different memories of a day are kept.
export const MEMORY_KEEP = 8;

// caption = the words under the picture; img = the picture (key = what exactly, e.g. a recipe or toy id), else the icon.
export const DREAMS = {
  meal:   { icon: '🍲', caption: 'yummy dinner…', img: (k) => RECIPES[k]?.img },
  snack:  { icon: '🦴', caption: 'a treat…',      img: (k) => FOODS[k]?.img },
  drink:  { icon: '🥛', caption: 'a cool drink…', img: (k) => FOODS[k]?.img },
  bowl:   { icon: '🍽️', caption: 'my bowl…' },
  bath:   { icon: '🛁', caption: 'bubbles…',      img: () => 'items/bath_sponge' },
  brush:  { icon: '🪮', caption: 'soft brushies…', img: () => 'items/brush' },
  toy:    { icon: '🎾', caption: 'playing…',      img: (k) => (isOn(TOYS[k]) ? TOYS[k].img : null) },
  dig:    { icon: '🕳️', caption: 'digging…',      img: () => 'ui/dream_dig' },
  story:  { icon: '📖', caption: 'what a day…' },   // the main thing of the day, when it was about nobody in particular
  friend: { icon: '💗', caption: (k) => `${VISITORS[k].name}…`, img: (k) => `${VISITORS[k].head}_happy`, ok: (k) => isOn(VISITORS[k]) },
  train:  { icon: '🎓', caption: 'my new trick…', iconOf: (k) => SKILLS[k]?.icon },
  cup:    { icon: '🏆', caption: 'the big show…', img: () => 'ui/dream_trophy' },
  pet:    { icon: '💞', caption: 'Daddy’s pats…' },
  belly:  { icon: '💗', caption: 'belly rubs…',   img: () => 'lara/belly' },
  praise: { icon: '🌟', caption: '“good girl”…',  img: () => 'ui/dream_star' },
  cuddle: { icon: '🤗', caption: 'Daddy cuddles…', img: () => 'ui/dream_hug' },
};

// A day with nothing to remember yet.
export const NO_MEMORY = [{ icon: '🌙', text: 'the moon…' }, { icon: '🎀', text: 'a pink bow…' }, { icon: '💗', text: 'Daddy…' }];

/** A memory { id, key } as a dream { icon, img, text }, or null if it can't be shown (switched off, unknown). */
export function dreamOf({ id, key }) {
  const d = DREAMS[id];
  if (!d || (d.ok && !d.ok(key))) return null;
  return { icon: d.iconOf?.(key) || d.icon, img: d.img?.(key) || null, text: typeof d.caption === 'function' ? d.caption(key) : d.caption };
}
