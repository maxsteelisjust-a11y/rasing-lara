// Every minigame mechanic by name (the `mechanic` of a step in data/minigames.js). One file per mechanic.
import { Ring } from './ring.js';
import { Stir } from './stir.js';
import { Rub } from './rub.js';
import { Hold } from './hold.js';
import { Trace } from './trace.js';
import { Juggle } from './juggle.js';
import { Hats } from './hats.js';
import { Course } from './course.js';
import { Says } from './says.js';
import { Dash } from './dash.js';
import { Search } from './search.js';
import { Trail } from './trail.js';
import { Scrub } from './scrub.js';
import { Rinse } from './rinse.js';
import { Shake } from './shake.js';
import { Towel } from './towel.js';
import { Groom } from './groom.js';
import { Fluff } from './fluff.js';
import { Crack } from './crack.js';
import { Pour } from './pour.js';
import { Whisk } from './whisk.js';
import { Twirl } from './twirl.js';
import { Chop } from './chop.js';
import { Pan } from './pan.js';
import { Pot } from './pot.js';
import { Oven } from './oven.js';
import { Top } from './top.js';

export const MECHANICS = { ring: Ring, stir: Stir, rub: Rub, hold: Hold, trace: Trace, juggle: Juggle, hats: Hats, course: Course, says: Says, dash: Dash, search: Search, trail: Trail,
  scrub: Scrub, rinse: Rinse, shake: Shake, towel: Towel, groom: Groom, fluff: Fluff,
  crack: Crack, pour: Pour, whisk: Whisk, twirl: Twirl, chop: Chop, pan: Pan, pot: Pot, oven: Oven, top: Top };
