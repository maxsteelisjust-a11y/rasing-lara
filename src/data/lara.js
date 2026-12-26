// Lara pose table: image, display height, facing, breathing and where accessories sit on each pose.
// h      = display height (px) when she stands at the front of a 720px room. Tweak here, not in code.
// foot   = how far down the image her feet are (0..1, default 1 = bottom edge).
// faces  = 'front' or 'right' (side poses get mirrored when she walks left).
// bib    = [x, y, w, angle, squash]: middle and width of the bow PAINTED on her neck, x,y,w as shares of the picture, angle in
//          degrees, squash = horizontal squeeze for narrow side views (default 1). Collars, charms and fur hang here and a
//          broad neck piece hides the whole painted bow. No bib = no bow shows, so those slots are hidden.
// hat    = [x, y, w, angle]: the middle of her brow line, between the two ear bows (w = forehead width). Head pieces stand on it.
// front  = polygons [[x, y], ...] in PERCENT: the bits of her in front of that bow (a raised paw, the bowl, the bone, her
//          tail), drawn again over whatever hangs there, like her face down to the chin line (`chin`, data/laraChin.js).
// mouth  = [x, y] where a carried toy sits (0..1 of the image; lap = where she drinks). Poses without it hide the toy.
// bowl   = [x, y] where the bowl drawn into the eat pose sits, so she lines it up with the room's real bowl.
// withToy = pose drawn instead while she carries a toy (walk → trot, mouth open around the toy).
// Tune with tools/rig.html (every pose dressed), then run `python3 tools/check_fit.py`: bow hidden, eyes and ear bows clear.
import { CHIN } from './laraChin.js';

export const POSES = {
  idle:        { img: 'lara/idle', h: 270, faces: 'front', bib: [0.609, 0.657, 0.33, 0, 1], hat: [0.585, 0.315, 0.46, -6], mouth: [0.50, 0.43] },
  hold_back:   { img: 'lara/hold_back', h: 270, faces: 'front', bib: [0.615, 0.627, 0.31, -4, 1], hat: [0.615, 0.24, 0.46, -11] },   // only for Vox's biscuit (data/questTwists.js): it lies on the right of the picture
  happy:       { img: 'lara/happy', h: 262, faces: 'front', bib: [0.564, 0.633, 0.308, 0, 1], hat: [0.53, 0.335, 0.46, -8], mouth: [0.52, 0.45] },
  celebrate:   { img: 'lara/celebrate', h: 300, faces: 'front', bib: [0.617, 0.536, 0.323, -12, 0.944], hat: [0.52, 0.205, 0.46, -18],
                 front: [[[20,44],[24,37],[32,36],[39,42],[47,51],[48.5,58],[44,62],[36,58],[28,53],[22,50]],[[77,43],[80,30],[88,27],[99,31],[99,40],[90,50],[84,52]]] },
  pet:         { img: 'lara/pet', h: 312, faces: 'front', bib: [0.688, 0.573, 0.301, 0, 1], hat: [0.63, 0.225, 0.4, -14] },
  tilt:        { img: 'lara/tilt', h: 250, faces: 'front', bib: [0.578, 0.624, 0.333, 0, 1], hat: [0.49, 0.29, 0.396, -22], mouth: [0.48, 0.43] },
  look:        { img: 'lara/look', h: 250, faces: 'front', bib: [0.617, 0.582, 0.322, 0, 1], hat: [0.54, 0.245, 0.38, -20], mouth: [0.50, 0.42],
                 front: [[[28,50],[36,49.3],[42,50.7],[46,54.5],[48.6,59.5],[49.3,65],[47.5,70],[44,76],[28,80]]] },
  paw:         { img: 'lara/paw', h: 300, faces: 'front', bib: [0.609, 0.579, 0.26, 0, 1], hat: [0.55, 0.265, 0.46, -10],
                 front: [[[77,50],[79,42],[86,38],[94,40],[97,48],[95,57],[88,63],[80,68],[76,62]]] },
  howl:        { img: 'lara/howl', h: 300, faces: 'front', bib: [0.693, 0.525, 0.272, 14, 1], hat: [0.56, 0.17, 0.4, -28] },
  yawn:        { img: 'lara/yawn', h: 312, faces: 'front', bib: [0.573, 0.622, 0.326, 0, 1], hat: [0.56, 0.295, 0.46, -3] },
  doze:        { img: 'lara/doze', h: 300, faces: 'front', bib: [0.547, 0.657, 0.355, 0, 1], hat: [0.57, 0.41, 0.44, 0] },
  belly:       { img: 'lara/belly', h: 200, faces: 'front', bib: [0.581, 0.464, 0.251, 20, 1], hat: [0.44, 0.135, 0.4, -30],
                 front: [[[31,47],[34,43],[41,42],[48,47],[50,54],[46,60],[38,61],[32,56]],[[69,37],[73,33],[80,34],[85,40],[85,47],[80,50],[72,48]]] },
  settle:      { img: 'lara/settle', h: 150, faces: 'front', hat: [0.47, 0.48, 0.4, -9] },
  sleep:       { img: 'lara/sleep', h: 175, faces: 'front', hat: [0.37, 0.45, 0.342, -26], breathe: 2600 },
  walk:        { img: 'lara/walk', h: 262, faces: 'right', bib: [0.685, 0.629, 0.247, 8, 1], hat: [0.73, 0.27, 0.306, 0], mouth: [0.87, 0.37], withToy: 'trot' },
  trot:        { img: 'lara/trot', h: 268, faces: 'right', bib: [0.704, 0.628, 0.205, 8, 1], hat: [0.69, 0.255, 0.324, 8], mouth: [0.85, 0.47] },
  run:         { img: 'lara/run', h: 245, faces: 'right', bib: [0.73, 0.613, 0.204, 8, 0.964], hat: [0.76, 0.245, 0.36, 6], mouth: [0.83, 0.43] },
  sniff:       { img: 'lara/sniff', h: 238, faces: 'right', hat: [0.74, 0.56, 0.34, 30] },
  stretch:     { img: 'lara/stretch', h: 245, faces: 'right', bib: [0.653, 0.774, 0.217, 0, 1], hat: [0.66, 0.42, 0.36, -16],
                 front: [[[35,74],[50,76],[58,79],[64,82],[70,85],[75,88],[78,92],[75,96],[35,96]],[[76,83],[80,81],[88,86],[90,92],[82,94],[78,90]]] },
  bow:         { img: 'lara/bow', h: 228, faces: 'right', bib: [0.664, 0.762, 0.217, 0, 1], hat: [0.61, 0.42, 0.306, -10], mouth: [0.79, 0.58],
                 front: [[[35,73],[50,76],[58,79],[64,82],[70,84],[75,87],[78,91],[75,95],[35,95]],[[76,81],[80,79],[88,84],[90,90],[82,92],[78,89]]] },
  shake:       { img: 'lara/shake', h: 235, faces: 'front', bib: [0.583, 0.644, 0.278, 0, 1], hat: [0.62, 0.265, 0.42, -10] },
  wake:        { img: 'lara/wake', h: 215, faces: 'right', bib: [0.636, 0.613, 0.263, -4, 1], hat: [0.63, 0.19, 0.4, -20] },
  pounce:      { img: 'lara/pounce', h: 225, faces: 'right', bib: [0.728, 0.642, 0.179, 0, 0.7], hat: [0.68, 0.235, 0.38, -8],
                 front: [[[51,64],[53,58],[60,55.5],[66,58],[69.5,65],[68,73],[62,78],[52,80],[45,77],[44,70]],[[75,62],[79,57.5],[86,57],[91,62],[91.5,68],[88,73],[80,77],[75,75]]] },
  eat:         { img: 'lara/eat', h: 220, faces: 'front', bib: [0.515, 0.728, 0.155, 0, 1], hat: [0.36, 0.44, 0.44, -14], bowl: [0.33, 0.98],
                 front: [[[14,100],[17,78],[20,72],[27,68],[32,66],[38,67],[44,70],[48,74],[52,77],[55,96],[55,100]],[[58,45],[75,45],[72,66],[66,66],[61,58]]] },
  lap:         { img: 'lara/lap', h: 250, faces: 'right', bib: [0.493, 0.793, 0.121, 0, 0.882], hat: [0.68, 0.66, 0.342, 0], mouth: [0.70, 0.86],
                 front: [[[24,48],[46,48],[46,68],[47,72],[44,76],[41,80],[36,84],[30,84],[25,75]],[[33,87],[45,85],[55,88],[60,96],[33,96]]] },
  tug:         { img: 'lara/tug', h: 222, faces: 'right', bib: [0.666, 0.725, 0.254, 0, 1], hat: [0.69, 0.31, 0.324, -6], mouth: [0.86, 0.40] },
  carry:       { img: 'lara/carry', h: 260, faces: 'right', bib: [0.669, 0.633, 0.255, 0, 1], hat: [0.7, 0.3, 0.36, -10],
                 front: [[[66,53],[67,51],[70,48],[75,49],[78,52],[87,48],[89,43],[94,43],[96,47],[95,51],[96,55],[93,59],[88,59],[85,56],[77,59],[77,63],[74,66],[70,64],[69,60],[66,58]]] },
  startled:    { img: 'lara/startled', h: 265, faces: 'front', bib: [0.633, 0.555, 0.327, 8, 1], hat: [0.5, 0.225, 0.44, -17], mouth: [0.58, 0.46],
                 front: [[[56,63],[61,60.5],[67,62],[71,68],[70,73],[64,73],[58,70]],[[73,63],[77,60.5],[83,62],[85,67],[83,71],[78,71],[73,68]]] },
  ear_scratch: { img: 'lara/ear_scratch', h: 263, faces: 'front', bib: [0.643, 0.597, 0.328, -6, 1], hat: [0.53, 0.27, 0.44, -17], mouth: [0.60, 0.46] },
  sleep_smile: { img: 'lara/sleep_smile', h: 170, faces: 'front', hat: [0.37, 0.45, 0.342, -26], breathe: 2600 },
};
for (const [name, line] of Object.entries(CHIN)) POSES[name].chin = line;

// Named spots on a pose for the minigames (step `spot`, data/minigames.js): [x, y, r], x and y as shares of the picture, r = size as a share of its height.
// They must stay clear of her face (tools/test_minigames.mjs).
export const SPOTS = {
  idle:  { tail: [0.12, 0.8, 0.09], hip: [0.8, 0.87, 0.08], flank: [0.33, 0.87, 0.08] },
  look:  { seat: [0.28, 0.74, 0.11] },
  happy: { tummy: [0.54, 0.86, 0.1] },
  shake: { back: [0.17, 0.62, 0.1] },
  howl:  { song: [0.6, 0.78, 0.08] },
};
// Her face (eyes, nose, mouth) as [x, y, half width, half height], shares of the picture, where the brow line does not say it well enough (stageLara.js).
export const FACES = { paw: [0.58, 0.34, 0.19, 0.11] };

// Where her open eyes are (0..1 of the picture) and how wide a blink lid is (share of the picture width).
// Poses without a row do not blink. See actors/laraBlink.js.
export const EYES = { idle: { at: [[0.463, 0.425], [0.70, 0.425]], w: 0.15 } };

// How tall her shadow is drawn under each pose (share of the image width). Default 0.62.
export const SHADOW = { sleep: 0.8, sleep_smile: 0.8, startled: 0.55, settle: 0.8, belly: 0.75, walk: 0.7, run: 0.7, trot: 0.7, tug: 0.72, lap: 0.6 };

// Size: she is drawn at `base` × the pose heights above (0.8 = 20% smaller than the first build).
// Settings has a test slider from min to max; once the owner picks a value, write it into `base`.
export const SIZE = { base: 0.8, min: 0.6, max: 1.1, step: 0.05 };

// How Lara sits in the room (ART_GUIDE "Characters vs. world"). Made once at start-up from her pictures.
// outline  = her dark sticker outline is softened towards `color` by `mix` (0 none .. 1 all of it);
//            only pixels within `band` image pixels of her edge and darker than `dark` (0..255) count.
// roomTint = share of the room's day/night light laid over her (1 = exactly like the furniture).
// rim      = warm light along her edges that face the light (top-left): colour, width in image pixels,
//            how strong by day and at night (lanterns), and where the light comes from [x, y].
// shadow   = soft contact shadow under her feet: colour, strength, and how much darker right under her.
export const LOOK = {
  outline: { color: 0x9a5c8c, mix: 0.62, band: 7, dark: 125 },
  roomTint: 0.7,
  rim: { color: 0xffe6c4, width: 6, day: 0.32, night: 0.55, from: [-0.55, -0.85] },
  shadow: { color: 0x5a2448, alpha: 0.42, core: 0.55 },
};
