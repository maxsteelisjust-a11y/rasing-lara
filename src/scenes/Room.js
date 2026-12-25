// Room scene (any home room from data/rooms.js): the empty shell (roomBackdrop.js), furniture in its slots
// (roomProps.js), the big pieces painted into the picture (roomPainted.js) and what Lara does at them (cosySpots.js), perspective, Lara (rig + brain) steered by touch (roomInput.js), and the camera.
// Lara and every standing piece sort by how far forward they stand, so she can walk behind the bed.
// Toy games run in actors/toyPlay.js; eating, kitchen props and after-care moments in roomCare.js; bowls in
// roomBowls.js; dig spots outside in digSpots.js, a trail of paw prints in scentTrail.js; visitors in visitors.js, the two who run the circus in residents.js, a friend's visit to the house in roomVisit.js, Odin in roomOdin.js; meeting events in meetingScene.js; a quest's lost things in questItems.js; a shop's counter and customers in shopFloor.js; the town's signs in townSigns.js and noodleLantern.js; ways out to the next room in roomExits.js; Daddy's petting in actors/petting.js; lamp bedtime in roomBedtime.js + dreamBubble.js; the low-need bubble by her head in needBubble.js. The class runs as two scenes ('Room', 'RoomB') so
// the next room can slide in while this one slides away (core/scenes.js).
import { ensure } from '../core/assets.js';
import { clock } from '../core/clock.js';
import { bus } from '../core/bus.js';
import { hear } from '../actors/listen.js';
import { RoomLamp } from './roomLamp.js';
import { RoomBedtime } from './roomBedtime.js';
import { DreamBubble } from './dreamBubble.js';
import { RoomExits } from './roomExits.js';
import { RoomCare } from './roomCare.js';
import { RoomPotty } from './roomPotty.js';
import { RoomBowls } from './roomBowls.js';
import { NeedBubble } from './needBubble.js';
import { DigSpots, DIG_IMAGES } from './digSpots.js';
import { ScentTrail, TRAIL_IMAGES } from './scentTrail.js';
import { Visitors, visitorImages } from './visitors.js';
import { Residents, residentImages } from './residents.js';
import { DoorNote } from './doorNote.js';
import { BurrowDoor } from './burrowDoor.js';
import { RoomVisit } from './roomVisit.js';
import { RoomOdin, odinImages } from './roomOdin.js';
import { MeetingScenes } from './meetingScene.js';
import { QuestItems, itemImages } from './questItems.js';
import { ShopFloor, shopImages } from './shopFloor.js';
import { NoodleLantern, lanternImages } from './noodleLantern.js';
import { TownSigns, signImages } from './townSigns.js';
import { CupSign, cupSignImages } from './cupSign.js';
import { TownShops } from './townShops.js';
import { Strollers } from './strollers.js';
import { STEER } from '../data/behaviours.js';
import { state } from '../core/state.js';
import { cosy } from '../systems/cosy.js';
import { ROOMS } from '../data/rooms.js';
import { SCENTS } from '../data/scents.js';
import { LOOK } from '../data/lara.js';
import { TOYS } from '../data/toys.js';
import { isOn } from '../core/content.js';
import { Lara } from '../actors/Lara.js';
import { Brain } from '../actors/brain.js';
import { ToyPlay } from '../actors/toyPlay.js';
import { Petting } from '../actors/petting.js';
import { LaraTricks } from '../actors/tricks.js';
import { RoomCamera } from './roomCamera.js';
import { RoomInput } from './roomInput.js';
import { RoomBackdrop, wallsOn, nightDue } from './roomBackdrop.js';
import { RoomProps, propImages, FLOOR_DEPTH } from './roomProps.js';
import { RoomPainted, paintedImages } from './roomPainted.js';
import { CosySpots } from './cosySpots.js';
import { ClearView } from './clearView.js';
import { Creek } from './creek.js';
import { dryPoint, waypoint } from '../core/walk.js';

const FX_FRAMES = 16;
const ch = (c, s) => (c >> s) & 255;
const mix = (a, b, t) => Phaser.Display.Color.GetColor(...[16, 8, 0].map((s) => ch(a, s) + (ch(b, s) - ch(a, s)) * t));
const multiply = (a, b) => Phaser.Display.Color.GetColor(...[16, 8, 0].map((s) => (ch(a, s) * ch(b, s)) / 255));

/** Every picture a place needs before it can show (core/scenes.js loads them while the last room is still up). */
export function roomImages(place) {
  const room = ROOMS[place], toys = state.bag.toys.map((id) => (isOn(TOYS[id]) ? TOYS[id].img : null));
  return [room.day, nightDue(room) ? room.night : null, ...propImages(place, room), ...toys, 'fx/magic_twinkle', ...(room.digs ? DIG_IMAGES : []), ...(SCENTS.zones.includes(place) ? TRAIL_IMAGES : []), ...visitorImages(place), ...residentImages(place), ...odinImages(place), ...itemImages(room), ...shopImages(place), ...signImages(place), ...lanternImages(room), ...cupSignImages(room),
    ...wallsOn(room).map((w) => w.img), ...paintedImages(room)];
}

export class RoomScene extends Phaser.Scene {
  constructor(key = 'Room') { super(key); }

  init({ place, enter = null, slide = null, fade = 320 }) {
    this.place = place;
    this.room = ROOMS[place];
    this.enter = enter;     // { side, from, y }: she walks in from that side
    this.slide = slide;     // { side, ms, from }: slide in next to the room she came from
    this.fade = fade;       // else fade in, this long
    this.leaving = false;
    this.stayNo = (this.stayNo || 0) + 1;
    this.homing = null;
  }

  create() {
    const r = this.room;
    this.backdrop = new RoomBackdrop(this, r);
    this.painted = new RoomPainted(this);
    this.props = new RoomProps(this);
    this.lamp = new RoomLamp(this);
    this.exits = new RoomExits(this);
    this.digs = new DigSpots(this);
    this.visitors = new Visitors(this);
    this.residents = new Residents(this);
    this.meetings = new MeetingScenes(this);
    this.questItems = new QuestItems(this);
    this.visitors.sync();
    this.doorNote = new DoorNote(this);
    this.burrowDoor = new BurrowDoor(this);
    this.shop = new ShopFloor(this);
    this.townSigns = new TownSigns(this);
    this.cupSign = new CupSign(this);
    this.noodleLantern = new NoodleLantern(this);
    this.townShops = new TownShops(this);
    this.strollers = new Strollers(this);
    this.creek = new Creek(this);
    this.clearView = new ClearView(this);

    const start = state.place === this.place && !this.enter ? state.lara : r.home;
    const way = this.enter && this.exits.entry({ ...this.enter, y: state.lara.y });
    const at = way ? way.start : this.standPoint({ x: start.x ?? r.home.x, y: start.y ?? r.home.y });
    this.lara = new Lara(this, at.x, at.y);
    this.lara.face(state.lara.facing);
    this.lara.setWear(state.lara.wear);
    this.lara.setLaraSize(state.settings.laraSize);
    this.brain = new Brain(this, this.lara, this);
    this.petting = new Petting(this);
    this.tricks = new LaraTricks(this);
    this.bedtime = new RoomBedtime(this);
    this.dreams = new DreamBubble(this);
    this.touch = new RoomInput(this);
    this.cosy = new CosySpots(this);
    this.play = new ToyPlay(this);
    this.care = new RoomCare(this);
    this.potty = new RoomPotty(this);
    this.bowls = new RoomBowls(this);
    this.needBubble = new NeedBubble(this);
    this.visit = new RoomVisit(this);
    this.odin = new RoomOdin(this);
    this.scent = new ScentTrail(this);
    this.scent.sync();
    if (way) this.brain.setPlan([{ walk: way.to }, { pose: 'idle', ms: STEER.resumeMs }]);
    if (way?.door) { this.lara.setAlpha(0); this.tweens.add({ targets: this.lara, alpha: 1, duration: 350 }); }

    const offs = [
      bus.on('wear:changed', () => this.lara.setWear(state.lara.wear)),
      bus.on('game:resumed', () => { this.brain.sync(); this.brain.greet(); }),
      bus.on('lara:hold', (on) => this.brain.hold(on)),
      bus.on('lara:showoff', () => this.brain.showOff()),
      bus.on('view:cover', (el) => this.cam.setCover(el)),
      bus.on('view:zoom', () => this.cam.fit()),
      bus.on('view:focus', (slot) => this.cam.setFocus(slot && this.room.slots[slot])),
      bus.on('lara:size', () => this.lara.setLaraSize(state.settings.laraSize)),
      bus.on('view:effects', () => this.backdrop.drift()),
      bus.on('home:here', () => this.comeHome()),
      bus.on('daddy:say', (text) => hear(this, text)),
    ];
    const refit = () => this.cam.fit();
    this.scale.on('resize', refit);
    this.events.once('shutdown', () => { this.scale.off('resize', refit); offs.forEach((off) => off()); });
    this.cam = new RoomCamera(this, this.lara);
    this.applySky();
    if (this.slide) this.slideIn(); else this.cameras.main.fadeIn(this.fade, 251, 228, 239);
    this.exits.prefetch(roomImages);
    bus.emit('room:ready', this);
  }

  /** Walked in through a side: this room slides in while the last one slides out the other way. */
  slideIn() {
    const { side, ms, from } = this.slide, W = this.scale.width, cam = this.cameras.main;
    cam.x = side * W;
    this.tweens.add({ targets: cam, x: 0, duration: ms, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: from.cameras.main, x: -side * W, duration: ms, ease: 'Sine.easeInOut' });   // core/scenes.js stops it once it is out of sight
  }

  /** Walking out through a side: stop thinking, keep trotting out of the room while it slides away. */
  leave(side, ms) {
    this.leaving = true;
    this.input.enabled = false;
    this.brain.stopWalk();
    this.lara.face(side);
    this.lara.setPose('walk');
    this.lara.trot(true);
    this.tweens.add({ targets: this.lara, x: this.lara.x + side * 170, duration: ms });
  }

  // ---- helpers the brain and input use ---------------------------------------------------
  scaleAt(y) {
    const d = this.room.depth;
    const t = Phaser.Math.Clamp((y - d.top) / (d.bottom - d.top), 0, 1);
    return d.topScale + (d.bottomScale - d.topScale) * t;
  }

  /** A random free spot on the floor (not inside the bed or basket). */
  randomPoint() {
    const f = this.room.floor;
    let p;
    for (let i = 0; i < 10; i++) {
      p = this.clampToFloor({ x: Phaser.Math.Between(f.left, f.right), y: Phaser.Math.Between(f.top, f.bottom) });
      if (!this.props.blocks(p) && !this.painted.blocks(p) && !this.visitors.hider(p)) break;
    }
    return p;
  }

  /** Things she does on her own that need the room (behaviours with `act`). */
  canAct(kind) { return kind === 'toy' ? this.play.canSolo() : kind === 'cosy' ? this.cosy.canGo() : kind === 'door' ? this.cosy.canAsk() : kind === 'trick' ? this.tricks.canSolo() : this.bowls.canGo(kind); }
  act(kind) { if (kind === 'toy') this.play.solo(); else if (kind === 'cosy') this.cosy.goOwn(); else if (kind === 'door') this.cosy.askDoor(); else if (kind === 'trick') this.tricks.solo(); else this.bowls.goTo(kind); }

  homePoint() { return { ...this.room.home }; }
  /** Where she sleeps: the bed, or in a room without one its cosy den (by the lounge fire). */
  denPoint() {
    const bed = this.props.denPoint(), den = !bed && cosy.den(this.place);
    return den ? { x: den[0], y: den[1], depth: FLOOR_DEPTH + den[1] + 0.5 } : bed;
  }

  /** Nearest walkable point (taps on the wall send her to the floor below, taps in water to the bank or the bridge). */
  clampToFloor(p) { return dryPoint(this.room.floor, this.room.creek, p, this.room.blocks); }

  /** The same, but never inside a standing piece: she stops just in front of it (or behind it, where there is no floor in front). */
  standPoint(p) {
    const at = this.clampToFloor(p), taken = (y) => this.props.blocks({ x: at.x, y }) || this.painted.blocks({ x: at.x, y });
    if (!taken(at.y)) return at;
    const { top, bottom } = this.room.floor;
    for (let d = 6; d < bottom - top; d += 6) for (const y of [at.y + d, at.y - d]) if (y >= top && y <= bottom && !taken(y)) return this.clampToFloor({ x: at.x, y });
    return at;
  }

  /** Where she goes when Daddy points at p: never into a piece, and beside a friend who would hide her there. */
  openPoint(p) { return this.visitors.outOfShade(this.standPoint(p)); }

  /** The next step on the way to `to` (round water: over the bridge; round what stands on the floor). */
  via(from, to) { return waypoint(this.room, from, to); }

  /** Where a room point shows on the page (CSS px from the app's top-left), for HTML pieces that follow Lara. */
  screenPoint({ x, y }) {
    const cam = this.cameras.main, cv = this.game.canvas.getBoundingClientRect();
    const app = document.getElementById('app').getBoundingClientRect(), k = cv.width / this.scale.width;
    return { x: cv.left - app.left + (cam.x + (x - cam.worldView.x) * cam.zoom) * k, y: cv.top - app.top + (cam.y + (y - cam.worldView.y) * cam.zoom) * k };
  }

  /** Soft ring on the floor where Daddy tapped. */
  tapMark({ x, y }) {
    const s = this.scaleAt(y);
    const g = this.add.graphics({ x, y }).setDepth(6);
    g.lineStyle(4, 0xffffff, 0.9).strokeEllipse(0, 0, 72, 26).lineStyle(3, 0xd9789f, 0.8).strokeEllipse(0, 0, 52, 18);
    g.setScale(0.5 * s);
    this.tweens.add({ targets: g, scale: 1.25 * s, alpha: 0, duration: 520, ease: 'Quad.easeOut', onComplete: () => g.destroy() });
  }

  /** A prop with a tap action was tapped (roomProps sets the handler), at this room point. */
  tapProp(obj, at) { bus.emit('tap'); this.odin.lastProp = obj; if (!obj.getData('exit')) this.exits.letGo(); obj.getData('tap')?.(at); }

  /** Home button while already home: the camera glides to the home spot while Lara trots over to Daddy. */
  comeHome() {
    if (this.brain.sleeping) { this.cam.setFocus(null); return; }
    const home = this.homePoint();
    this.brain.command(home);
    this.homing = home;
    this.cam.setFocus(home);
  }

  /** For whatever waits (a picture on its way, a pause): a question to ask afterwards, whether this is still the same stay here. The two room scenes take turns, so an active scene may show another place by then. */
  still() { const n = this.stayNo; return () => this.stayNo === n && this.sys.isActive(); }

  /** Play an fx sheet at a point, or above Lara's head when given the rig. oy = the sheet's anchor (1 = rises from the point). */
  fx(name, at, scale = 1, oy = 0.5) {
    const key = `fx/${name}`, here = this.still();
    bus.emit('fx', { name, laps: this.lara?.pose === 'lap' });
    ensure([key]).then(() => {
      if (!here()) return;
      if (!this.anims.exists(name)) this.anims.create({ key: name, frames: this.anims.generateFrameNumbers(key), frameRate: FX_FRAMES, hideOnComplete: true });
      const p = at === this.lara ? this.lara.headPoint() : at;
      const s = this.add.sprite(p.x, p.y, key).setOrigin(0.5, oy).setScale(scale * (at === this.lara ? this.lara.scaleX * 1.3 : 1)).setDepth(3000);
      s.play(name);
      s.once('animationcomplete', () => s.destroy());
    });
  }

  applySky() {
    const sky = this.room.sky || clock.sky();   // a zone with one fixed lighting (the circus) skips the clock
    const { night, tint, hush } = this.bedtime.light(sky);   // lights out in the bedroom
    this.backdrop.applySky(night, tint, hush);
    this.props.tint(tint);
    this.painted.tint(tint);
    this.painted.shell(this.backdrop.shown, this.backdrop.light);
    this.lamp.update(sky.night);
    this.scent?.tint(tint);
    this.shop.applySky(this.backdrop.shown, tint);
    // Lara gets part of the room's light (LOOK.roomTint) times the room's own colour, plus a warm rim.
    const lit = mix(0xffffff, tint, LOOK.roomTint);
    const rim = LOOK.rim.day + (LOOK.rim.night - LOOK.rim.day) * night;
    this.lara.setLight(multiply(lit, this.room.light ?? 0xffffff), rim);
  }

  update(_t, dt) {
    if (this.leaving) return;
    this.bedtime.update(dt);
    this.applySky();
    this.touch.update();
    this.exits.update();
    this.brain.update(dt);
    this.cosy.update();
    this.petting.update(dt);
    this.dreams.update(dt);
    this.play.update();
    this.bowls.update(dt);
    this.potty.update();
    this.needBubble.update(_t);
    // Homing: the camera shows the home spot until she gets there (or Daddy sends her elsewhere).
    const g = this.brain.goal;
    if (this.homing && !(g && g.x === this.homing.x && g.y === this.homing.y)) { this.homing = null; this.cam.setFocus(null); }
    const L = this.lara;
    L.setDepthScale(this.scaleAt(L.y));
    // In front of everything at her spot; curled up in the bed she lies on top of its cushion.
    const den = this.denPoint();
    const inDen = den && Math.abs(L.x - den.x) < 40 && Math.abs(L.y - den.y) < 30;
    L.setDepth(inDen ? den.depth : Math.max(FLOOR_DEPTH + L.y + 0.5, (!this.brain.hopping && this.cosy.seat?.depth) || 0));
    this.odin.update(dt);
    this.clearView.update(dt);
    this.cam.update(dt);
  }
}
