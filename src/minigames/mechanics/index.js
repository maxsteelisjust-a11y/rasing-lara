// Every minigame mechanic by name (the `mechanic` of a step in data/minigames.js). One file per mechanic.
import { Ring } from './ring.js';
import { Stir } from './stir.js';
import { Rub } from './rub.js';
import { Hold } from './hold.js';
import { Trace } from './trace.js';

export const MECHANICS = { ring: Ring, stir: Stir, rub: Rub, hold: Hold, trace: Trace };
