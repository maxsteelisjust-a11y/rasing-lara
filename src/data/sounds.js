// Every sound in one table: which file plays when, how loud and how often. The rules: systems/sounds.js; the player itself: core/sound.js; the two sliders: data/settings.js.
// A new sound = the .ogg in assets/sounds/, `python3 tools/make_manifest.py`, a line in SOUNDS and one or more lines in WHEN.

// SOUNDS. vol = loudness, 1 = the file as it is, never above 1 (what is heard = vol x the slider). every = this one is not heard again within so many ms ([from, to] = a new wait each time).
// takes = its versions: one by luck, never the same one twice in a row. by: 'lara' = her own sounds, never two together, and all but `sleep` rest while she is asleep;
// 'odin' = the small dog's, softer than hers, never two together and `len` ms long; 'chime' = little tunes that wait their turn (CHIME) instead of ringing through each other. ui = a screen's own sound: the soft tap of the button that opened it is left out.
export const SOUNDS = {
  tap:     { vol: 0.7, every: 70 },
  open:    { vol: 0.8, every: 400, ui: true },
  paws:    { vol: 0.9, every: 1000, ui: true },
  card:    { vol: 0.8, every: 180, ui: true },
  coin:    { vol: 0.8, every: 1500, by: 'chime', ui: true },
  heart:   { vol: 0.9, every: 3000, by: 'chime' },
  stars:   { vol: 0.9, every: 4000, by: 'chime' },
  perfect: { vol: 0.8, every: 300, ui: true },
  miss:    { vol: 0.7, every: 600, ui: true },
  sizzle:  { vol: 0.7, every: 1700 },
  bubbles: { vol: 0.8, every: 1800 },
  splash:  { vol: 0.8, every: 1800 },
  curious: { vol: 0.9, every: 9000, by: 'lara' },
  happy:   { vol: 0.9, every: 5000, by: 'lara', takes: ['happy', 'happy_2', 'happy_3'] },
  want:    { vol: 0.8, every: 30000, by: 'lara', takes: ['want', 'want_2', 'want_3'] },
  sleep:   { vol: 0.6, every: [30000, 60000], by: 'lara', takes: ['sleep', 'sleep_2', 'sleep_3'] },
  odin_boof:    { vol: 0.55, every: 20000, by: 'odin', len: 500, takes: ['odin_boof_A', 'odin_boof_B'] },
  odin_sneeze:  { vol: 0.5, every: 8000, by: 'odin', len: 900, takes: ['odin_sneeze_A', 'odin_sneeze_B'] },
  odin_snore:   { vol: 0.45, every: [45000, 90000], by: 'odin', len: 2200, takes: ['odin_snore_A', 'odin_snore_B'] },
  odin_begging: { vol: 0.36, every: 15000, by: 'odin', len: 800, takes: ['odin_begging_A', 'odin_begging_B'] },
  odin_caught:  { vol: 0.55, every: 6000, by: 'odin', len: 800, takes: ['odin_caught_A', 'odin_caught_B'] },
};

// Little tunes one after the other: the next starts `gap` ms after the last, and one that would have to wait longer than `wait` is left out.
export const CHIME = { gap: 900, wait: 2700 };

// While Lara sleeps everything is softer (x these).
export const ASLEEP = { effects: 0.6, music: 0.55 };

// WHEN. on = what happened (core/bus.js), play = the sound. is = only for this value of it (or one of a list), if = only when this is true (e = what the news says).
// chance = how often (1 = always). rest = only if Lara has been quiet for so many ms: long for what she does by herself, short for what Daddy does. after = ms later. vol = softer than usual (x).
// room = not while a minigame lies over the room. 'click' = a tap on something in a screen, is = which (the first line that fits counts); 'screen' = a screen that opens, is = which.
const OWN = 25000;                                                    // her own little ideas: a sound now and then, no more
export const WHEN = [
  // ---- buttons and screens
  { on: 'click', is: '.tabs button', play: 'open', vol: 0.8 },        // another page of the book
  { on: 'click', is: 'button, summary, label, a, [data-id], [data-hand], [data-spot]', play: 'tap' },
  { on: 'tap', play: 'tap' },                                         // the same for what is painted: Lara, furniture, signs, a minigame's buttons
  { on: 'screen', is: '.sheet, .dialogue, .ask-card, .card-view, .shift, .cupshow, .duel, .bk-note, #knock', play: 'open' },
  { on: 'place:changed', play: 'paws' },
  // ---- nice things
  { on: 'coins:changed', if: (e) => e.change > 0, play: 'coin' },
  { on: 'friend:heart', play: 'heart' },
  { on: 'moment:big', is: 'heart', play: 'heart' },
  { on: 'moment:big', is: 'place', play: 'stars' },                   // a cup and a bakery star have rung already
  { on: 'quest:done', play: 'heart' },
  { on: 'careDay:done', play: 'heart' },
  { on: 'ticket:punched', is: 'hole', play: 'perfect' },              // a hole in her circus ticket
  { on: 'ticket:punched', is: 'full', play: 'stars' },
  { on: 'spot:act', is: 'cookie', play: 'heart' },
  { on: 'spot:act', is: 'chime', play: 'stars', vol: 0.6 },
  { on: 'spot:act', is: 'pluck', play: 'perfect', vol: 0.5 },
  { on: 'spot:act', is: 'quack', play: 'miss' },
  { on: 'spot:act', is: 'pour', play: 'splash', vol: 0.7 },
  { on: 'find:shown', is: 'present', play: 'heart' },
  { on: 'minigame:result', play: 'stars' },
  { on: 'screen', is: '.bk-end', play: 'stars' },                     // the card after a shift
  { on: 'cup:won', play: 'stars' },
  { on: 'cardcup:won', play: 'stars' },
  { on: 'skill:up', play: 'stars' },
  { on: 'trick:learned', play: 'stars' },
  { on: 'bakery:star', play: 'stars' },
  { on: 'duel:over', if: (e) => e.won, play: 'stars' },
  // ---- cards
  { on: 'card:turned', play: 'card' },                                // a found card turns over, a pack is torn open
  { on: 'find:shown', is: 'chest', play: 'open' },
  { on: 'find:shown', is: ['starter', 'packEnd'], play: 'card' },
  { on: 'duel:step', is: ['play', 'draw', 'swap', 'steal', 'back', 'shuffle'], play: 'card' },
  // ---- minigames, cooking and bathing
  { on: 'scene:touch', is: 'tap', play: 'tap' },                      // something for the fingers in a scene (scenes/sceneTouch.js)
  { on: 'scene:touch', is: 'good', play: 'perfect', vol: 0.7 },
  { on: 'scene:touch', is: 'oops', play: 'miss' },
  { on: 'minigame:hit', is: 'perfect', play: 'perfect' },
  { on: 'minigame:hit', is: ['great', 'good'], play: 'tap' },
  { on: 'minigame:hit', is: 'almost', play: 'miss' },
  { on: 'minigame:sound', is: 'heat', play: 'sizzle' },               // the pan, the pot, the oven
  { on: 'minigame:sound', is: 'foam', play: 'bubbles' },
  { on: 'minigame:sound', is: 'pop', play: 'bubbles' },
  { on: 'minigame:sound', is: 'water', play: 'splash' },
  { on: 'cook:start', play: 'sizzle' },
  { on: 'spot:act', is: ['bubble', 'pop'], play: 'bubbles' },
  { on: 'fx', is: 'bath_foam', play: 'bubbles' },
  { on: 'fx', is: 'rinse_shake', play: 'splash', vol: 0.8 },          // she shakes the water out
  { on: 'fx', is: 'water_splash', if: (e) => !e.laps, play: 'splash' },
  { on: 'creek:hop', play: 'splash', vol: 0.8 },
  // ---- Lara
  { on: 'lara:pose', is: 'tilt', play: 'curious', chance: 0.6, rest: 12000, room: true },
  { on: 'lara:pose', is: 'look', play: 'curious', chance: 0.25, rest: OWN, room: true },
  { on: 'lara:pose', is: 'howl', play: 'happy', rest: 3000, room: true },                       // her "Woof!"
  { on: 'lara:pose', is: 'celebrate', play: 'happy', chance: 0.5, rest: 10000, room: true },    // a tap, a treat, a present
  { on: 'lara:pose', is: 'happy', play: 'happy', chance: 0.35, rest: OWN, room: true },
  { on: 'lara:praised', play: 'happy', after: 1300, rest: 1200 },     // Daddy's words first, then she is glad
  { on: 'lara:petted', play: 'happy', rest: 3000 },
  { on: 'lara:rolled', play: 'happy', rest: 6000 },
  { on: 'toy:played', play: 'happy', rest: 3000 },
  { on: 'lara:asks', play: 'want', rest: 4000 },
  { on: 'needs:low', play: 'want', rest: 8000, room: true },
  { on: 'fx', is: 'sleep_zs', play: 'sleep', room: true },            // the little z's: only now and then one is heard (SOUNDS.sleep)
  { on: 'lara:cuddled', play: 'sleep' },
  // ---- Odin (scenes/odinActs.js `says`)
  ...['boof', 'sneeze', 'snore', 'begging', 'caught'].map((is) => ({ on: 'odin:says', is, play: `odin_${is}`, room: true })),
];

// The two tunes. dark = from this much night on (data/sky.js: the sunset, soon after 20:00, and the sunrise) and wherever it is always evening (the circus, the Noodle Bar) the night tune plays;
// the change: the old tune fades away, a breath, the new one comes up (seconds). off = how quickly it goes when it is switched off.
export const MUSIC = { day: 'music_day', night: 'music_night', vol: 0.5, dark: 0.42, out: 4, breath: 0.8, up: 5, off: 0.25 };
