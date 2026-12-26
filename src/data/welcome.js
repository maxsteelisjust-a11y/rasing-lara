// The love letter at the very start of a new game (ui/welcomeNote.js; the owner's words, docs/WELCOME_NOTE.md: never change them). Places are in percent of the screen: the middle of each piece.
import { personOf } from './residents.js';

export const WELCOME = {
  title: 'Merry Christmas',
  text: 'Daddy loves you so much. This game is for the most beautiful puppy girl. I hope you enjoy',
  play: 'Play',
  paper: 'ui/journal_paper', bow: 'accessories/ribbon', seal: 'ui/icon_care', heart: 'ui/duel_heart',
  // who, x, y, tilt in degrees: round stickers round the letter, one after the other
  faces: [
    ['gojo', 12, 8.5, -9], ['vox', 31, 6, 5], ['smg4', 69, 6, -5], ['mahito', 88, 8.5, 9],
    ['pierrot', 8.5, 23, 7], ['pomni', 91.5, 23, -7], ['jax', 8.5, 38.5, -6], ['grinch', 91.5, 38.5, 6],
    ['jester', 8.5, 54, 8], ['ticket_master', 91.5, 54, -8], ['max', 12, 69, -5],
  ],
  // picture, x, y, width, tilt: Odin and the little puppy things
  things: [
    ['odin/happy', 85, 85.5, 21, 0], ['items/bone', 30, 65.5, 12, -14], ['items/toy_ball', 88, 69, 12, 8], ['items/treats', 12.5, 89, 15, -5],
    ['items/biscuit', 69, 66, 8, 14], ['accessories/aurora_bow', 50, 66.5, 11, -4],
  ],
  paws: [[22, 15, -18], [78, 15, 20], [19, 79, -24], [73, 74, 16], [26, 95, 10], [70, 95.5, -12]],
  lara: ['lara/happy', 48, 84.5, 53],
};
/** Their happiest face. */
export const faceOf = (id) => `${personOf(id).head}_happy`;
