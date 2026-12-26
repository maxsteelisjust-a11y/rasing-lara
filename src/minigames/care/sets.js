// The stages of the care games by name (`set` of a game in data/minigames.js): each is built once a game and stays while the moves change.
import { Tub } from './tub.js';
import { Salon } from './salon.js';
import { Kitchen } from './kitchen.js';

export const SETS = { tub: Tub, salon: Salon, kitchen: Kitchen };
