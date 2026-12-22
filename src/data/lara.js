// Lara pose table: image, display height, facing, breathing and accessory anchor points per pose.
// h      = display height (px) when she stands at the front of a 720px room. Tweak here, not in code.
// foot   = how far down the image her feet are (0..1, default 1 = bottom edge).
// faces  = 'front' or 'right' (side poses get mirrored when she walks left).
// neck / head = anchor [x, y, w, angle, squash]: x,y as 0..1 of the image, w = width of her neck/head
//          as a share of the image width, angle in degrees, squash = horizontal squeeze for side
//          views so a collar looks like it wraps her neck (default 1). Missing anchor = slot hidden
//          (sniff, stretch and play-bow have no neck anchor: her head hides her neck there).
// mouth  = [x, y] where a carried toy sits (0..1 of the image; lap = where she drinks). Poses without it hide the toy.
// bowl   = [x, y] where the bowl drawn into the eat pose sits, so she lines it up with the room's real bowl.
// withToy = pose drawn instead while she carries a toy (walk → trot, mouth open around the toy).
// Tune anchors with tools/rig.html (shows every pose wearing a collar, ribbon and charm).
export const POSES = {
  idle:      { img: 'lara/idle',      h: 270, faces: 'front', neck: [0.52, 0.575, 0.40, 0],   head: [0.50, 0.15, 0.56, 0], mouth: [0.50, 0.43] },
  happy:     { img: 'lara/happy',     h: 262, faces: 'front', neck: [0.55, 0.55, 0.38, 0],    head: [0.52, 0.16, 0.56, 0], mouth: [0.52, 0.45] },
  celebrate: { img: 'lara/celebrate', h: 300, faces: 'front', neck: [0.56, 0.48, 0.40, -12],  head: [0.46, 0.11, 0.58, -10] },
  pet:       { img: 'lara/pet',       h: 312, faces: 'front', neck: [0.56, 0.565, 0.38, 0],   head: [0.60, 0.18, 0.50, 6] },
  tilt:      { img: 'lara/tilt',      h: 250, faces: 'front', neck: [0.52, 0.57, 0.38, 0],    head: [0.46, 0.16, 0.56, -12], mouth: [0.48, 0.43] },
  look:      { img: 'lara/look',      h: 250, faces: 'front', neck: [0.54, 0.555, 0.36, 0],   head: [0.47, 0.15, 0.56, -6], mouth: [0.50, 0.42] },
  paw:       { img: 'lara/paw',       h: 300, faces: 'front', neck: [0.48, 0.575, 0.38, 0],   head: [0.45, 0.16, 0.56, -4] },
  howl:      { img: 'lara/howl',      h: 300, faces: 'front', neck: [0.60, 0.50, 0.36, 14],   head: [0.60, 0.12, 0.50, 22] },
  yawn:      { img: 'lara/yawn',      h: 312, faces: 'front', neck: [0.54, 0.605, 0.34, 0],   head: [0.52, 0.18, 0.48, 0] },
  doze:      { img: 'lara/doze',      h: 300, faces: 'front', neck: [0.50, 0.575, 0.34, 0],   head: [0.50, 0.18, 0.50, 0] },
  belly:     { img: 'lara/belly',     h: 200, faces: 'front', neck: [0.60, 0.42, 0.40, 28],   head: [0.56, 0.07, 0.50, 12] },
  settle:    { img: 'lara/settle',    h: 150, faces: 'front',                                 head: [0.50, 0.10, 0.44, 0] },
  sleep:     { img: 'lara/sleep',     h: 175, faces: 'front',                                 head: [0.30, 0.20, 0.36, -18], breathe: 2600 },
  walk:      { img: 'lara/walk',      h: 262, faces: 'right', neck: [0.61, 0.43, 0.26, 12, 0.72],   head: [0.66, 0.10, 0.40, 10], mouth: [0.87, 0.37], withToy: 'trot' },
  trot:      { img: 'lara/trot',      h: 268, faces: 'right', neck: [0.70, 0.60, 0.26, 10, 0.75],   head: [0.75, 0.15, 0.40, 10], mouth: [0.85, 0.47] },
  run:       { img: 'lara/run',       h: 245, faces: 'right', neck: [0.62, 0.42, 0.26, 12, 0.72],   head: [0.66, 0.12, 0.40, 10], mouth: [0.83, 0.43] },
  sniff:     { img: 'lara/sniff',     h: 238, faces: 'right',                                 head: [0.76, 0.35, 0.40, 32] },
  stretch:   { img: 'lara/stretch',   h: 245, faces: 'right',                                 head: [0.74, 0.39, 0.40, 18] },
  bow:       { img: 'lara/bow',       h: 228, faces: 'right',                                 head: [0.70, 0.33, 0.44, 10], mouth: [0.79, 0.58] },
  shake:     { img: 'lara/shake',     h: 235, faces: 'front', neck: [0.62, 0.53, 0.32, 0],    head: [0.60, 0.14, 0.48, 6] },
  wake:      { img: 'lara/wake',      h: 215, faces: 'right', neck: [0.77, 0.60, 0.26, -4, 0.8],   head: [0.72, 0.10, 0.44, 10] },
  pounce:    { img: 'lara/pounce',    h: 225, faces: 'right', neck: [0.50, 0.47, 0.32, 0, 0.85],    head: [0.46, 0.09, 0.50, -4] },
  eat:       { img: 'lara/eat',       h: 220, faces: 'front',                                 head: [0.50, 0.08, 0.50, 0], bowl: [0.33, 0.98] },
  lap:       { img: 'lara/lap',       h: 250, faces: 'right',                                 head: [0.76, 0.30, 0.36, 24], mouth: [0.70, 0.86] },
  tug:       { img: 'lara/tug',       h: 222, faces: 'right', neck: [0.66, 0.66, 0.26, 0, 0.8],     head: [0.75, 0.13, 0.40, 10], mouth: [0.86, 0.40] },
  carry:     { img: 'lara/carry',     h: 260, faces: 'right', neck: [0.52, 0.50, 0.26, 0, 0.75],    head: [0.56, 0.14, 0.34, 8] },
  startled:    { img: 'lara/startled',    h: 265, faces: 'front', neck: [0.61, 0.53, 0.38, 10],  head: [0.52, 0.16, 0.54, 8],  mouth: [0.58, 0.46] },
  ear_scratch: { img: 'lara/ear_scratch', h: 263, faces: 'front', neck: [0.61, 0.575, 0.40, -8], head: [0.53, 0.15, 0.54, 10], mouth: [0.60, 0.46] },
  sleep_smile: { img: 'lara/sleep_smile', h: 170, faces: 'front',                                head: [0.30, 0.19, 0.36, -16], breathe: 2600 },
};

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
