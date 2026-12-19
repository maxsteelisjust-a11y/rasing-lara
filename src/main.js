// Boots the game: loads the save, starts the clock and needs, creates Phaser and the UI.
import { state } from './core/state.js';
import { loadGame, startAutosave } from './core/save.js';
import { clock } from './core/clock.js';
import { needs } from './systems/needs.js';
import { HomeScene } from './scenes/Home.js';
import { initHud } from './ui/hud.js';

loadGame();
initHud();
startAutosave();

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 720,
  height: 720,
  transparent: true,
  pixelArt: false,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [HomeScene],
  callbacks: {
    postBoot: (game) => {
      // One simulation tick for the whole game, independent of which scene is showing.
      game.events.on('step', (_t, dt) => {
        const gameMinutes = clock.advance(dt);
        needs.tick(gameMinutes);
      });
    },
  },
});

window.__lara = { state, clock, needs }; // handy for debugging in the console
