// Bedroom scene: day/night room art, ambient particles, Lara with idle life and petting.
import { queue } from '../core/assets.js';
import { clock } from '../core/clock.js';
import { bus } from '../core/bus.js';
import { needs } from '../systems/needs.js';
import { POSES, IDLE_POSES } from '../data/lara.js';

const FX = ['affection_heart', 'belly_hearts', 'happy_bounce', 'pet_glow', 'magic_twinkle'];
const LARA_X = 360, LARA_Y = 610;

export class HomeScene extends Phaser.Scene {
  constructor() { super('Home'); }

  preload() {
    queue(this, ['rooms/bedroom_day', 'rooms/bedroom_night', ...Object.values(POSES).map((p) => p.img), ...FX.map((f) => `fx/${f}`)]);
  }

  create() {
    this.makeTextures();
    this.dayBg = this.add.image(360, 360, 'rooms/bedroom_day').setDisplaySize(720, 720);
    this.nightBg = this.add.image(360, 360, 'rooms/bedroom_night').setDisplaySize(720, 720);
    this.tint = this.add.rectangle(360, 360, 720, 720, 0xffffff).setBlendMode(Phaser.BlendModes.MULTIPLY);

    for (const f of FX) {
      this.anims.create({ key: f, frames: this.anims.generateFrameNumbers(`fx/${f}`), frameRate: 16, hideOnComplete: true });
    }

    // Ambient life: drifting petals by day, fireflies by night.
    this.petals = this.add.particles(0, 0, 'petal', {
      x: { min: -20, max: 740 }, y: -20, lifespan: 9000, speedY: { min: 25, max: 55 }, speedX: { min: -20, max: 25 },
      rotate: { start: 0, end: 360 }, scale: { min: 0.5, max: 1 }, alpha: { start: 0.9, end: 0.3 }, frequency: 900,
    });
    this.flies = this.add.particles(0, 0, 'glow', {
      x: { min: 40, max: 680 }, y: { min: 120, max: 640 }, lifespan: 4000, speed: { min: 4, max: 18 },
      scale: { start: 0.2, end: 0.6, ease: 'Sine.easeInOut', yoyo: true }, alpha: { start: 0, end: 1, yoyo: true }, frequency: 350,
      blendMode: 'ADD',
    });

    this.shadow = this.add.ellipse(LARA_X, LARA_Y - 4, 190, 34, 0x6b2f55, 0.22);
    // The box breathes; the image inside does poses and hops, so the two never fight.
    this.laraBox = this.add.container(LARA_X, LARA_Y);
    this.lara = this.add.image(0, 0, POSES.idle.img).setOrigin(0.5, 1);
    this.laraBox.add(this.lara);
    this.setPose('idle');
    this.lara.setInteractive();
    this.tweens.add({ targets: this.laraBox, scaleY: 1.025, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.setupPetting();
    this.scheduleBlink();
    this.scheduleIdleShift();
    this.applySky();
  }

  makeTextures() {
    if (this.textures.exists('petal')) return;
    const g = this.make.graphics({ add: false });
    g.fillStyle(0xffb7d0).fillEllipse(8, 5, 16, 9).generateTexture('petal', 16, 10).clear();
    g.fillStyle(0xfff3a8).fillCircle(16, 16, 6).fillStyle(0xfff3a8, 0.35).fillCircle(16, 16, 14).generateTexture('glow', 32, 32);
    g.destroy();
  }

  setPose(name) {
    const p = POSES[name];
    this.pose = name;
    this.lara.setTexture(p.img);
    const s = p.h / this.lara.height;
    this.baseScale = s;
    this.lara.setScale(s);
  }

  /** A squash-and-stretch hop used for reactions. */
  hop() {
    const s = this.baseScale;
    this.tweens.chain({ targets: this.lara, tweens: [
      { scaleX: s * 1.12, scaleY: s * 0.88, duration: 90, ease: 'Quad.easeOut' },
      { scaleX: s * 0.94, scaleY: s * 1.08, y: -40, duration: 160, ease: 'Quad.easeOut' },
      { scaleX: s, scaleY: s, y: 0, duration: 220, ease: 'Bounce.easeOut' },
    ] });
  }

  fx(name, x, y, scale = 1) {
    const s = this.add.sprite(x, y, `fx/${name}`).setScale(scale).setDepth(10);
    s.play(name);
    s.once('animationcomplete', () => s.destroy());
  }

  setupPetting() {
    let down = null, travelled = 0, last = null;
    this.lara.on('pointerdown', (p) => { down = this.time.now; travelled = 0; last = { x: p.x, y: p.y }; });
    this.input.on('pointermove', (p) => {
      if (down === null || !p.isDown) return;
      travelled += Phaser.Math.Distance.Between(last.x, last.y, p.x, p.y);
      last = { x: p.x, y: p.y };
      if (travelled > 70) {
        travelled = 0;
        if (this.pose !== 'happy') this.setPose('happy');
        this.fx('affection_heart', p.x, p.y - 20, 0.9);
        needs.add('affection', 2);
        navigator.vibrate?.(8);
      }
    });
    this.input.on('pointerup', (p) => {
      if (down === null) return;
      const quickTap = this.time.now - down < 220;
      down = null;
      if (quickTap) {
        this.setPose('celebrate');
        this.hop();
        this.fx('belly_hearts', LARA_X, LARA_Y - 200, 1.4);
        needs.add('affection', 3); needs.add('fun', 1);
        bus.emit('toast', 'Lara loves you, Daddy! 💗');
      }
      this.time.delayedCall(quickTap ? 900 : 500, () => this.setPose('idle'));
    });
  }

  scheduleBlink() {
    this.time.delayedCall(Phaser.Math.Between(2500, 6000), () => {
      if (this.pose === 'idle') {
        this.setPose('blink');
        this.time.delayedCall(140, () => { if (this.pose === 'blink') this.setPose('idle'); });
      }
      this.scheduleBlink();
    });
  }

  scheduleIdleShift() {
    this.time.delayedCall(Phaser.Math.Between(7000, 13000), () => {
      if (this.pose === 'idle') {
        const next = Phaser.Utils.Array.GetRandom(IDLE_POSES);
        if (next !== 'idle') { this.setPose(next); this.time.delayedCall(1800, () => { if (this.pose === next) this.setPose('idle'); }); }
      }
      this.scheduleIdleShift();
    });
  }

  applySky() {
    const { night, tint } = clock.sky();
    this.nightBg.setAlpha(night);
    this.tint.setFillStyle(tint, 1);
    this.petals.setAlpha?.(1 - night);
    this.petals.frequency = night > 0.6 ? -1 : 900;
    this.flies.frequency = night > 0.5 ? 350 : -1;
    this.lara.setTint(night > 0.5 ? 0xe6dcff : 0xffffff);
  }

  update() { this.applySky(); }
}
