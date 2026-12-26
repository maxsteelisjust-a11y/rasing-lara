// Boot scene: pretty loading screen, loads Lara's poses + worn accessories, makes small textures, then opens the
// room; her look (laraLook.js) follows pose by pose.
import { queue } from '../core/assets.js';
import { scenes } from '../core/scenes.js';
import { ROOMS } from '../data/rooms.js';
import { places } from '../systems/places.js';
import { state } from '../core/state.js';
import { POSES } from '../data/lara.js';
import { makeShadow } from '../actors/laraLook.js';
import { warmUp } from '../actors/laraWarm.js';
import { wornImages } from '../actors/Lara.js';
import { blinkImages } from '../actors/laraBlink.js';
import { noteRead } from '../ui/welcomeNote.js';

export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    const cy = this.scale.height / 2;
    const bar = this.add.graphics();
    const label = this.add.text(360, cy - 30, 'Lara is waking up…', {
      fontFamily: 'Georgia, serif', fontSize: '34px', color: '#7a3b66',
    }).setOrigin(0.5);
    this.load.on('progress', (v) => {
      bar.clear().fillStyle(0xf7c6dc).fillRoundedRect(160, cy + 20, 400, 22, 11)
        .fillStyle(0xd9789f).fillRoundedRect(160, cy + 20, Math.max(22, 400 * v), 22, 11);
    });
    this.load.once('complete', () => label.setText('💗'));
    queue(this, [...new Set(Object.values(POSES).map((p) => p.img)), ...wornImages(state.lara.wear, this.textures), ...blinkImages(), 'fx/sleep_zs', 'fx/affection_heart', 'fx/belly_hearts']);
  }

  create() {
    this.makeTextures();
    makeShadow(this);
    warmUp(this, () => scenes.moving || !scenes.room() || this.scene.isActive('Minigame'));
    // Leave on the first frame: a scene can't stop itself inside create() (Phaser marks it running after).
    // A place with opening hours that is shut by now (the Noodle Bar) lets her out into the street.
    const shut = ROOMS[state.place]?.opens?.hours && !places.open(state.place);
    this.events.once('update', () => noteRead().then(() => scenes.go(shut ? 'town' : state.place)));   // a new game: the love letter first
  }

  makeTextures() {
    const g = this.make.graphics({ add: false });
    g.fillStyle(0xffb7d0).fillEllipse(8, 5, 16, 9).generateTexture('petal', 16, 10).clear();
    g.fillStyle(0xab9ae0, 0.55).fillCircle(8, 8, 7.5).fillStyle(0xffffff).fillCircle(8, 8, 5).generateTexture('snow', 16, 16).clear();   // a snowflake, lilac-edged so it shows on white ground too
    g.fillStyle(0xfff3a8).fillCircle(16, 16, 6).fillStyle(0xfff3a8, 0.35).fillCircle(16, 16, 14).generateTexture('glow', 32, 32);
    g.destroy();
    // Soft warm lantern light: a radial gradient.
    const c = this.textures.createCanvas('glow-big', 128, 128);
    const ctx = c.getContext();
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,214,150,0.95)');
    grad.addColorStop(0.35, 'rgba(255,170,140,0.45)');
    grad.addColorStop(1, 'rgba(255,150,170,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    c.refresh();
  }
}
