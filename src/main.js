// Boots the game: loads the save, starts the clock, needs and autosave, creates Phaser and the UI (top bar, dock,
// tap-Lara ring, sheets).
import { state } from './core/state.js';
import { bus } from './core/bus.js';
import { loadGame, startAutosave, saveGame } from './core/save.js';
import { clock } from './core/clock.js';
import { settings } from './core/settings.js';
import { scenes } from './core/scenes.js';
import { sound } from './core/sound.js';
import { needs } from './systems/needs.js';
import { BootScene } from './scenes/Boot.js';
import { LoaderScene } from './core/assets.js';
import { RoomScene, roomImages } from './scenes/Room.js';
import { MinigameScene, initMinigames, startMinigame } from './minigames/engine.js';
import { initHud } from './ui/hud.js';
import { initDock } from './ui/dock.js';
import { initNotes } from './ui/notes.js';
import { initFullscreen } from './ui/fullscreen.js';
import { initWaiting } from './ui/waiting.js';
import { initBack } from './ui/back.js';
import { initMorningOffer } from './ui/morningOffer.js';
import { initLongSleep } from './ui/longSleep.js';
import { initDayCard } from './ui/dayCard.js';
import { initGoThere } from './ui/goThere.js';
import { initGuide } from './ui/guide.js';
import { initPropTaps } from './ui/propTaps.js';
import { initToys } from './ui/toys.js';
import { initTrophies } from './ui/trophySheet.js';
import { initKeepsakes } from './ui/keepsakeSheet.js';
import { initRing } from './ui/ring.js';
import { initDecorate } from './ui/decorate.js';
import { initMap } from './ui/map.js';
import { initKitchen } from './ui/kitchen.js';
import { initBowls } from './ui/bowls.js';
import { initCare } from './ui/care.js';
import { initPotty } from './systems/potty.js';
import { initTraining } from './ui/training.js';
import { initCardReveal } from './ui/cardReveal.js';
import { initBigMoments } from './ui/bigMoment.js';
import { initVisitorTalk } from './ui/visitorTalk.js';
import { initResidentTalk } from './ui/residentTalk.js';
import { ticket } from './systems/ticket.js';
import { friends } from './systems/friends.js';
import { bigScenes } from './systems/bigScenes.js';
import { groupEvents } from './systems/groupEvents.js';
import { initPartyNews } from './ui/partyNews.js';
import { initWallet } from './systems/wallet.js';
import { initBakery } from './systems/shiftPay.js';
import { initBakerySheet } from './ui/bakerySheet.js';
import { initNoodleSheet } from './ui/noodleSheet.js';
import { initOpenings } from './ui/openingNews.js';
import { initPuppets } from './ui/puppetTheatre.js';
import { initCardCup } from './ui/cardCup.js';
import { initVisits } from './ui/visitSign.js';
import { notices } from './systems/notices.js';
import { habits } from './systems/habits.js';
import { odin } from './systems/odin.js';
import { initMemories } from './systems/memories.js';
import { chapter } from './systems/chapter.js';
import { needsPace } from './systems/needsPace.js';
import { visitNow } from './systems/atHome.js';
import { screenBusy } from './ui/toast.js';
import { noteRead } from './ui/welcomeNote.js';
import { careDays } from './systems/careDays.js';
import { initSounds } from './systems/sounds.js';

const away = loadGame();
noteRead();
initHud();
initDock();
initNotes(away);
initFullscreen();
initWaiting();
initBack();
initMorningOffer();
initLongSleep();
initGoThere();
initGuide();
initPropTaps();
initToys();
initTrophies();
initKeepsakes();
initRing();
initDecorate();
initMap();
initKitchen();
initBowls();
initCare();
initPotty();
initTraining();
initCardReveal();
initBigMoments();
initVisitorTalk();
initResidentTalk();
ticket.init(away);
friends.init();
bigScenes.init();
initPartyNews();
groupEvents.init();
initWallet();
initBakerySheet();
initNoodleSheet();
initOpenings();
initPuppets();
initCardCup();
initBakery();
initMemories();
chapter.init();
initDayCard();
careDays.init();
notices.init();
habits.init();
odin.init();
initVisits();
initSounds();
startAutosave();

// The canvas has the same shape as the screen (720 wide, as tall as needed) so the room fills it.
const gameEl = document.getElementById('game');
const screenHeight = () => {
  const r = gameEl.getBoundingClientRect();
  return Math.round(Math.min(1800, Math.max(560, (720 * r.height) / Math.max(1, r.width))));
};

/** A scene, a talk, a page, a visit, a job, a battle or a lesson: her needs wait. */
const busy = () => screenBusy() || !!visitNow() || scenes.moving || !!scenes.room()?.meetings?.running;
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 720,
  height: screenHeight(),
  transparent: true,
  // True time on a slow phone too. Phaser's own numbers play the first 120 pictures after every start and every return as if each took 1/60 s, and everything below 5 pictures a second: slow motion.
  fps: { panicMax: 0, min: 3 },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, LoaderScene, new RoomScene('Room'), new RoomScene('RoomB'), MinigameScene],
  callbacks: {
    postBoot: (g) => {
      // One simulation tick for the whole game, whichever scene is showing.
      g.events.on('step', (t, dt) => state.welcomed && needs.tick(clock.advance(Math.min(dt, 250)), { pace: needsPace(busy, t) }));
    },
  },
});
settings.init(game);
scenes.init(game, roomImages);
initMinigames(game);
let resizeTimer;
const refit = () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { const h = screenHeight(); if (Math.abs(h - game.scale.height) > 2) game.scale.setGameSize(720, h); }, 120);
};
window.addEventListener('resize', refit);
bus.on('view:resized', refit);

// Lara says hello when Daddy comes back after a while.
const offReady = bus.on('room:ready', (room) => {
  offReady();
  if (away.awayMin > 3) setTimeout(() => room.brain.greet(), 1200);
});

window.__lara = { state, clock, needs, scenes, saveGame, game, startMinigame, sound }; // handy for debugging in the console
