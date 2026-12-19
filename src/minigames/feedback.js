// Minigame feedback kit (lavender art in assets/ui): Daddy's praise bubbles with a random line from data/praise.js,
// lettered hero bubbles for some Perfects, combo badge, tap ripple, sparkle trail behind the finger, star burst,
// little notes ("Too fast!") and the results banner with stars, ribbon and rewards.
import { PRAISE, RESULT_WORDS } from '../data/praise.js';
import { RATING } from '../data/minigames.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const SHAPES = ['pill', 'cloud', 'rect'];
export const FONT = 'Georgia, "Times New Roman", serif';
export const PLUM = '#7a3b66';

export const FEEDBACK_IMAGES = [
  ...['perfect', 'great', 'good', 'almost'].flatMap((t) => SHAPES.map((s) => `ui/praise_${t}_${s}`)),
  'ui/fb_good_girl_hero', 'ui/fb_perfect', 'ui/fb_combo', 'ui/fb_star_burst', 'ui/fb_tap_ripple', 'ui/fb_ready', 'ui/fb_go',
  'ui/award_stars_1', 'ui/award_stars_2', 'ui/award_stars_3', 'ui/award_ribbon_recipe', 'ui/award_ribbon_blank',
  'ui/mg_btn_skip', 'ui/mg_btn_retry', 'ui/hand62', 'fx/confetti',
];

export function text(scene, x, y, str, size = 30, extra = {}) {
  return scene.add.text(x, y, str, {
    fontFamily: FONT, fontSize: `${size}px`, fontStyle: 'bold', color: PLUM, align: 'center',
    stroke: '#fff7fb', strokeThickness: Math.round(size / 6), ...extra,
  }).setOrigin(0.5);
}

export class Feedback {
  constructor(scene, depth = 1000) {
    this.scene = scene;
    this.depth = depth;
    this.trailAt = 0;
    this.sparks = scene.add.particles(0, 0, 'glow', {
      lifespan: 550, speed: { min: 10, max: 45 }, scale: { start: 0.9, end: 0 }, alpha: { start: 1, end: 0 },
      tint: [0xffe9a8, 0xe6c8ff, 0xffc4e1], blendMode: 'ADD', emitting: false,
    }).setDepth(depth + 2);
  }

  /** Keep a popup inside the screen. */
  clamp(at, halfW = 170, top = 130) {
    const W = this.scene.scale.width;
    return { x: Phaser.Math.Clamp(at.x, halfW + 10, W - halfW - 10), y: Math.max(top, at.y) };
  }

  /** Praise bubble for a hit: a blank tier bubble with a random line, or now and then a lettered hero bubble. */
  praise(tier, at, line = null) {
    const sc = this.scene, p = this.clamp(at);
    this.last?.active && sc.tweens.add({ targets: this.last, alpha: 0, duration: 120, onComplete: (_, [o]) => o.destroy() });
    const parts = [];
    if (!line && tier === 'perfect' && Math.random() < RATING.heroChance) {
      const img = sc.add.image(0, 0, Math.random() < 0.6 ? 'ui/fb_good_girl_hero' : 'ui/fb_perfect');
      parts.push(img.setScale(320 / img.width));
    } else {
      const img = sc.add.image(0, 0, `ui/praise_${tier}_${pick(SHAPES)}`);
      img.setScale(310 / img.width);
      const t = text(sc, 0, -6, line || pick(PRAISE[tier]), 38, { strokeThickness: 0 });
      t.setScale(Math.min(1, 240 / t.width));
      parts.push(img, t);
    }
    const c = sc.add.container(p.x, p.y, parts).setDepth(this.depth + 5).setScale(0.3);
    this.last = c;
    sc.tweens.add({ targets: c, scale: 1, duration: 260, ease: 'Back.easeOut' });
    sc.tweens.add({ targets: c, y: p.y - 70, alpha: 0, delay: 650, duration: 650, ease: 'Sine.easeIn', onComplete: () => c.destroy() });
  }

  /** Combo badge (x2, x3 …) in the top corner of the play area; grows a little with the combo. */
  combo(n, at) {
    const sc = this.scene;
    if (n < RATING.comboFrom) { this.badge?.setVisible(false); return; }
    if (!this.badge) {
      const img = sc.add.image(0, 0, 'ui/fb_combo');
      img.setScale(120 / img.width);
      this.badgeText = text(sc, 0, 4, '', 40, { strokeThickness: 0 });
      this.badge = sc.add.container(at.x, at.y, [img, this.badgeText]).setDepth(this.depth + 4);
    }
    this.badgeText.setText(`x${n}`);
    const s = Math.min(1.35, 0.9 + n * 0.06);
    this.badge.setVisible(true).setScale(s * 1.3);
    sc.tweens.add({ targets: this.badge, scale: s, duration: 220, ease: 'Back.easeOut' });
  }

  ripple(at) {
    const r = this.scene.add.image(at.x, at.y, 'ui/fb_tap_ripple').setDepth(this.depth + 1).setScale(0.12);
    this.scene.tweens.add({ targets: r, scale: 0.42, alpha: 0, duration: 380, ease: 'Quad.easeOut', onComplete: () => r.destroy() });
  }

  trail(at) {
    const now = this.scene.time.now;
    if (now - this.trailAt < 30) return;
    this.trailAt = now;
    this.sparks.emitParticleAt(at.x, at.y, 2);
  }

  burst(at) {
    const b = this.scene.add.image(at.x, at.y, 'ui/fb_star_burst').setDepth(this.depth + 3).setScale(0.2);
    this.scene.tweens.add({ targets: b, scale: 0.55, alpha: 0, angle: 25, duration: 520, ease: 'Quad.easeOut', onComplete: () => b.destroy() });
  }

  /** A small floating word, e.g. "Too fast!". */
  note(str, at) {
    const now = this.scene.time.now;
    if (now - (this.noteAt || 0) < 700) return;
    this.noteAt = now;
    const t = text(this.scene, at.x, at.y, str, 30).setDepth(this.depth + 4);
    this.scene.tweens.add({ targets: t, y: at.y - 50, alpha: 0, duration: 900, ease: 'Sine.easeOut', onComplete: () => t.destroy() });
  }

  /** "Ready?" then "Go!" bubbles, then onGo(). */
  readyGo(at, onGo) {
    const sc = this.scene;
    const show = (key, delay, done) => {
      const img = sc.add.image(at.x, at.y, key).setDepth(this.depth + 6).setScale(0.2);
      sc.tweens.add({ targets: img, scale: 300 / img.width, duration: 240, delay, ease: 'Back.easeOut' });
      sc.tweens.add({ targets: img, alpha: 0, scale: 0.9, delay: delay + 520, duration: 160, onComplete: () => { img.destroy(); done?.(); } });
    };
    show('ui/fb_ready', 0);
    show('ui/fb_go', 680, onGo);
  }

  /** Results banner: ribbon, 1–3 stars, a result word, reward lines and a Done button. */
  results({ stars, tier, title, ribbon = 'blank', lines = [], onDone }) {
    const sc = this.scene, W = sc.scale.width, H = sc.scale.height, d = this.depth + 20;
    const cy = H * 0.46;
    const veil = sc.add.rectangle(W / 2, H / 2, W, H, 0x7a3b66, 0.25).setDepth(d).setInteractive();
    const card = sc.add.graphics().setDepth(d).fillStyle(0xfff7fb, 0.98).fillRoundedRect(70, cy - 250, W - 140, 540, 42)
      .lineStyle(6, 0xe6c8ff, 1).strokeRoundedRect(70, cy - 250, W - 140, 540, 42);
    const rib = sc.add.image(W / 2, cy - 250, `ui/award_ribbon_${ribbon}`).setDepth(d);
    rib.setScale(470 / rib.width);
    const parts = [veil, card, rib];
    if (ribbon === 'blank') parts.push(text(sc, W / 2, cy - 256, title, 30, { strokeThickness: 0 }).setDepth(d));
    const st = sc.add.image(W / 2, cy - 66, `ui/award_stars_${stars}`).setDepth(d).setScale(0.2);
    sc.tweens.add({ targets: st, scale: 420 / st.width, duration: 420, delay: 150, ease: 'Back.easeOut' });
    parts.push(st, text(sc, W / 2, cy + 42, pick(RESULT_WORDS[tier]), 44).setDepth(d));
    lines.forEach((l, i) => parts.push(text(sc, W / 2, cy + 100 + i * 40, l, 29, { strokeThickness: 0 }).setDepth(d)));
    const by = cy + 228;
    const btn = sc.add.graphics().setDepth(d).fillStyle(0xd9789f, 1).fillRoundedRect(W / 2 - 130, by - 38, 260, 76, 38);
    const bt = text(sc, W / 2, by, 'Done ✨', 34, { color: '#ffffff', strokeThickness: 0 }).setDepth(d);
    const hit = sc.add.zone(W / 2, by, 260, 76).setDepth(d + 1).setInteractive();
    parts.push(btn, bt, hit);
    hit.once('pointerup', () => { parts.forEach((o) => o.destroy()); onDone?.(); });
    this.confetti(W / 2, cy - 200);
    return parts;
  }

  confetti(x, y) {
    const sc = this.scene;
    if (!sc.anims.exists('mg-confetti')) sc.anims.create({ key: 'mg-confetti', frames: sc.anims.generateFrameNumbers('fx/confetti'), frameRate: 14, hideOnComplete: true });
    for (const dx of [-160, 0, 160]) {
      const s = sc.add.sprite(x + dx, y + Math.abs(dx) * 0.3, 'fx/confetti').setScale(2.4).setDepth(this.depth + 30);
      s.play('mg-confetti');
      s.once('animationcomplete', () => s.destroy());
    }
  }
}
