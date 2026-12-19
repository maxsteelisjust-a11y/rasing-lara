// Toys in the toy basket: picture, which games each is good for, and how play changes Lara.
// size  = share of Lara's height when she carries it or it lies on the floor.
// play  = games offered in the toy sheet ('fetch' = Daddy throws, she brings it back; 'tug' = swipe to pull).
// love  = how fond she is of it at the start; her favourite is the toy she loves most, and it changes
//         slowly as she plays (PLAY.*.love is added each game). squeak = squeaks when she pounces on it.
export const TOYS = {
  ball:  { name: 'Moon ball',    img: 'items/toy_ball',  size: 0.2,  play: ['fetch'],        love: 6 },
  rope:  { name: 'Rope',         img: 'items/toy_rope',  size: 0.34, play: ['tug', 'fetch'], love: 4 },
  bunny: { name: 'Bunny',        img: 'items/toy_bunny', size: 0.27, play: ['fetch', 'tug'], love: 5 },
  duck:  { name: 'Squeaky duck', img: 'items/toy_duck',  size: 0.24, play: ['fetch'],        love: 3, squeak: true },
  star:  { name: 'Star pillow',  img: 'items/toy_star',  size: 0.26, play: ['fetch', 'tug'], love: 2 },
  bear:  { name: 'Teddy',        img: 'items/toy_bear',  size: 0.28, play: ['tug'],          love: 2 },
};

// Needs gained per game and how much fonder she gets of the toy. pulls = swipes to win a tug.
// energyMin = too tired to play below this. returnMs = a toy left on the floor hops back into the basket.
export const PLAY = {
  solo:  { gain: { fun: 6 }, love: 1 },
  fetch: { gain: { fun: 12, affection: 4 }, love: 3 },
  tug:   { gain: { fun: 14, affection: 5 }, love: 3, pulls: 8 },
  energyMin: 15,
  returnMs: 9000,
};
