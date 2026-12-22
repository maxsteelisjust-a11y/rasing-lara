// Daddy's hands on Lara: which spot the finger is on (head, ears, chin, belly, tail), what she does about it, Daddy's praise and the
// cuddle while she sleeps. Numbers and spots in data/petting.js, lines in data/speech.js. roomInput.js calls this.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { needs } from '../systems/needs.js';
import { ZONE_ORDER, ZONE_SHAPES, ZONE_REACTIONS, STARTLE_MS, PRAISE, SLEEP_CUDDLE } from '../data/petting.js';
import { SPEECH } from '../data/speech.js';
import { toast } from '../ui/toast.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const gain = (table, mul = 1) => { for (const [k, v] of Object.entries(table)) needs.add(k, v * mul); };
const BUSY = ['bed', 'potty'];     // plans a stroke may not knock her out of

export class Petting {
  constructor(room) {
    this.room = room;
    this.session = null;      // { strokes, zone, at } while Daddy is petting
    this.startledAt = -Infinity;
    this.praisedAt = -Infinity;
    this.gainedAt = -Infinity;
    this.cuddle = null;       // { ms, beat } while a finger rests on the sleeping Lara
    this.cuddled = false;     // the cuddle bonus of this sleep is taken
    this.smileUntil = 0;      // she keeps smiling in her sleep until then
    this.arc = room.add.graphics().setDepth(2990);
  }

  get lara() { return this.room.lara; }
  get brain() { return this.room.brain; }
  get now() { return this.room.time.now; }

  /** The spot of her body at a room point, in whatever pose she is drawn in. */
  zoneAt({ x, y }) {
    const img = this.lara.img;
    const p = img.getWorldTransformMatrix().applyInverse(x, y);
    const u = p.x / img.width + img.originX, v = p.y / img.height + img.originY;
    const shapes = ZONE_SHAPES[this.lara.shown] || ZONE_SHAPES.idle;
    const inside = ([cu, cv, ru, rv]) => ((u - cu) / ru) ** 2 + ((v - cv) / rv) ** 2 <= 1;
    return ZONE_ORDER.find((z) => shapes[z].some(inside)) || (v < 0.6 ? 'head' : 'belly');
  }

  /** One stroke's worth of finger travel on a spot. */
  stroke(zone, x, y) {
    const r = ZONE_REACTIONS[zone], { lara: L, brain, room } = this;
    state.stats.pets++;
    if (zone === 'tail') { this.tail(); return; }
    room.fx(r.fx, { x, y: y - 20 }, 0.9);
    navigator.vibrate?.(8);
    if (brain.sleeping) { gain({ affection: r.amount / 2 }); L.squish(); return; }   // gentle strokes don't wake her
    gain({ affection: r.amount, ...r.also });
    if (this.startled() || BUSY.some((o) => brain.busyWith(o))) { L.squish(); return; }
    const s = this.session ||= { strokes: 0, zone: null, at: 0 };
    s.strokes++;
    s.at = this.now;
    const fresh = s.zone !== zone;
    s.zone = zone;
    brain.stopWalk();
    const rolling = r.roll && L.pose !== r.pose;
    if (L.pose !== r.pose) L.setPose(r.pose);
    if (rolling) { L.roll(); bus.emit('lara:rolled'); }
    else if (r.lean) L.lean(r.lean * (s.strokes % 2 ? 1 : -1));
    else L.squish();
    if (fresh) L.say(pick(SPEECH.zone[zone]), 1500);
    brain.setPlan([{ pose: r.pose, ms: r.holdMs }, { pose: 'happy', ms: 700 }], 'petting');
  }

  startled() { return this.now - this.startledAt < STARTLE_MS; }

  /** A touch on the tail: she jumps, looks round, then forgives. Asleep she only twitches. */
  tail() {
    const r = ZONE_REACTIONS.tail, { lara: L, brain, room } = this;
    if (this.startled()) return;
    this.startledAt = this.now;
    this.session = null;
    navigator.vibrate?.(25);
    if (brain.sleeping) { L.squish(); L.say(pick(SPEECH.zone.tailAsleep), 1400); return; }
    gain(r.also);
    if (BUSY.some((o) => brain.busyWith(o))) { L.hop(24); return; }
    brain.stopWalk();
    L.setPose(r.pose);
    L.hop(56);
    room.fx(r.fx, L, 1.1);
    L.say(pick(SPEECH.zone.tail), 1600);
    brain.setPlan([{ pose: r.pose, ms: r.holdMs }, { pose: 'tilt', ms: 1000 }], 'petting');
  }

  /** Daddy praises her and she is delighted. auto = he does it by himself after a good petting. */
  praise({ auto = false, reply = null } = {}) {
    const { lara: L, brain, room } = this;
    if (auto && this.now - this.praisedAt < PRAISE.autoEveryMs) return;
    this.praisedAt = this.now;
    this.session = null;
    const line = pick(SPEECH.daddyPraise);
    bus.emit('lara:praised');
    if (brain.sleeping) { L.say(pick(SPEECH.daddyWhisper), 1900, true); room.fx('affection_heart', L); return; }
    const love = () => {
      if (this.now - this.gainedAt < PRAISE.gainEveryMs) return;
      this.gainedAt = this.now;
      gain(PRAISE.gain);
    };
    const joy = () => { L.hop(34); room.fx('belly_hearts', L, 1.1); love(); navigator.vibrate?.(14); };
    if (BUSY.some((o) => brain.busyWith(o))) { L.say(line, 1700, true); joy(); return; }
    brain.setPlan([
      { pose: 'tilt', ms: 1300, call: () => L.say(line, 1500, true) },
      { pose: 'celebrate', ms: 1400, call: () => { L.say(reply || pick(SPEECH.praised), 1800); joy(); } },
      { pose: 'happy', ms: 1300, call: () => L.hop(20) },
    ], 'praise');
  }

  // ---- the sleeping cuddle ----------------------------------------------------------------
  holdStart() {
    if (!this.brain.sleeping) return false;
    this.cuddle = { ms: SLEEP_CUDDLE.startMs, beat: SLEEP_CUDDLE.beatMs };
    this.lara.setPose('sleep_smile');
    navigator.vibrate?.(12);
    return true;
  }

  holdEnd() {
    this.cuddle = null;
    this.arc.clear();
    this.smileUntil = this.now + (this.cuddled ? SLEEP_CUDDLE.smileMs : 0);
  }

  update(dt) {
    const s = this.session;
    if (s && this.now - s.at > PRAISE.quietMs) {
      this.session = null;
      if (s.strokes >= PRAISE.strokes) { bus.emit('lara:petted'); this.praise({ auto: true }); }
    }
    if (!this.brain.sleeping) { this.cuddled = false; if (this.cuddle) this.holdEnd(); return; }
    const c = this.cuddle;
    if (!c) {
      if (this.lara.pose === 'sleep_smile' && this.now >= this.smileUntil) this.lara.setPose('sleep');
      return;
    }
    c.ms += dt;
    c.beat += dt;
    if (c.beat >= SLEEP_CUDDLE.beatMs) {
      c.beat = 0;
      gain(SLEEP_CUDDLE.beat);
      this.room.fx('affection_heart', this.lara, 0.8);
      this.lara.squish();
    }
    this.drawArc(this.cuddled ? 1 : Math.min(1, c.ms / SLEEP_CUDDLE.bonusMs));
    if (!this.cuddled && c.ms >= SLEEP_CUDDLE.bonusMs) {
      this.cuddled = true;
      gain(SLEEP_CUDDLE.bonus);
      this.room.fx('belly_hearts', this.lara, 1.2);
      navigator.vibrate?.([20, 60, 20]);
      bus.emit('lara:cuddled');
      toast('Cuddle bonus! 💗 Sweet dreams, Lara', 2200);
    }
  }

  /** A little ring beside her head that fills up while Daddy holds still (above it is the dream cloud). */
  drawArc(share) {
    const head = this.lara.headPoint(), x = Math.max(this.room.cameras.main.worldView.x + 34, head.x - 78), y = head.y;
    this.arc.clear()
      .lineStyle(9, 0xffffff, 0.55).strokeCircle(x, y, 24)
      .lineStyle(9, 0xff7aa8, 0.95).beginPath();
    this.arc.arc(x, y, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * share, false).strokePath();
  }
}
