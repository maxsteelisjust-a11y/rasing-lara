// Talking with a visitor (bus 'visitor:talk' from scenes/visitors.js): the dialogue panel with Chat, Gift, their
// activity, a trick they teach her (data/tricks.js), their quest and Bye; heart scenes play when a new heart is reached (their card gift is revealed by
// ui/cardReveal.js). Lara waits beside them while they talk. Logic in systems/friends.js, words in data/visitors.js.
// Card battles start here too: "Card battle" in the talk, or bus 'battle:open' { id, back } from the Journal (then a heart scene may follow, or it opens the Journal again).
import { bus } from '../core/bus.js';
import { state } from '../core/state.js';
import { scenes } from '../core/scenes.js';
import { fridge } from '../systems/fridge.js';
import { friends } from '../systems/friends.js';
import { jobHours } from '../systems/jobHours.js';
import { battles } from '../systems/battles.js';
import { presentJob } from '../systems/presentJob.js';
import { JOB_TEXT } from '../data/presentJob.js';
import { playGame, stageOf } from '../systems/playShow.js';
import { notices } from '../systems/notices.js';
import { atHome } from '../systems/atHome.js';
import { whereabouts } from '../systems/whereabouts.js';
import { presents } from '../systems/presents.js';
import { tricks } from '../systems/tricks.js';
import { TRICKS, TEACH, LESSONS } from '../data/tricks.js';
import { PRESENT_TEXT } from '../data/presents.js';
import { VISITORS, FRIENDSHIP, MOODS } from '../data/visitors.js';
import { ROOMS } from '../data/rooms.js';
import { LESSON, FOE_HEARTS } from '../data/duelFoes.js';
import { MENU } from '../data/duels.js';
import { FOODS } from '../data/food.js';
import { canUse, liveIds } from '../core/content.js';
import { openPanel, closePanel, say, choose, setHearts } from './dialogue.js';
import { openBattle, openLesson } from './duelMenu.js';
import { openJournal } from './journal.js';
import { openReel } from './reel.js';
import { addNote } from './notes.js';
import { news } from './toast.js';

const HOLD = { talk: true };   // brain plan owner while talking
const PARCEL_AFTER = 4200;     // ms after the room is up: the welcome comes first

export function initVisitorTalk() {
  bus.on('visitor:talk', ({ id, play, done }) => talk(id, play).finally(done));
  bus.on('battle:open', fromJournal);
  bus.on('meeting:done', ({ note }) => { if (note) addNote('✨', note); });
  bus.on('presents:owed', (list) => {
    addNote('💝', PRESENT_TEXT.parcel(list.map((p) => p.name)));
    const off = bus.on('room:ready', () => { off(); setTimeout(() => news(PRESENT_TEXT.parcelToast(list.length), 3400), PARCEL_AFTER); });
  });
  bus.on('friend:heart', ({ id, hearts }) => addNote('💗', `${VISITORS[id].name} and Lara: ${hearts} heart${hearts === 1 ? '' : 's'} of friendship!`));
}

/** Lara sits and listens while the panel is open. */
export function hold(on) {
  const room = scenes.room();
  if (!room) return;
  if (on) room.brain.setPlan([{ pose: 'look', ms: 1e9 }], HOLD);
  else if (room.brain.busyWith(HOLD)) room.brain.setPlan([{ pose: 'happy', ms: 600 }, { pose: 'idle', ms: 2500 }]);
}

/** Say every heart scene and present in the open panel; their gifts go onto `finds`. */
async function sayScenes(id, list, finds) {
  for (const s of list) {
    await say(s.lines, MOODS.heart);
    setHearts(friends.hearts(id), FRIENDSHIP.max);
    finds.push(...s.finds);
    if (s.present) news(PRESENT_TEXT.told(presents.item(s.present)), 2800);
  }
}

/** Play every heart scene reached (several if more than one heart came at once), then show all their gifts together.
 *  Returns true when a reveal took over the screen (the talk ends there; `before` runs just before it). */
async function scenesOf(id, list, before, finds = []) {
  await sayScenes(id, list, finds);
  if (!finds.length) return false;
  closePanel();
  before?.();
  bus.emit('finds:show', finds);
  return true;
}

function panelFor(id) {
  const v = VISITORS[id], room = scenes.room(), img = room?.visitors?.list[id]?.img;
  openPanel({ name: v.name, portrait: v.portrait, head: v.head, bubble: v.bubble, hearts: friends.hearts(id), max: FRIENDSHIP.max, feet: img ? room.screenPoint(img).y : 0 });
}

/** A finished quest is handed in (from the talk, or at the end of its `found` scene): thanks, reward, heart scenes.
 *  The dialogue panel must be open. Returns true when a card reveal took over the screen. */
export async function handIn(id, before) {
  const v = VISITORS[id], room = scenes.room(), title = friends.quest(id).title;
  room?.visitors.pose(id, 'done', 2200);
  const r = friends.complete(id);
  await say(r.lines, MOODS.done);
  if (r.rewardText) news(`📜 ${title} done! ${r.rewardText}`, 2800);
  addNote('📜', `${v.name}'s quest "${title}" is done. ${r.rewardText}`);
  setHearts(friends.hearts(id), FRIENDSHIP.max);
  room?.visitors.sync();
  return scenesOf(id, r.scenes, before, r.finds);
}

/** A quest finished away from a talk (a bakery quest, at the end of the shift): the panel opens, it is handed in, it closes. */
export async function handInHere(id) {
  panelFor(id);
  if (!await handIn(id)) closePanel();
}

/** Heart scenes earned away from a talk (serving them at the bakery, a circus act): the panel opens, they play, it closes. first = a last word said before them, finds = cards that came with it. */
export async function heartScenes(id, list, first = null, mood = 'neutral', finds = []) {
  panelFor(id);
  if (first) await say([first], mood);
  if (!await scenesOf(id, list, null, finds)) closePanel();
}

/** After a get-together: everyone who reached something says it, one after another, then all their gifts are shown together. all = [[id, heart scenes]]. */
export async function partyScenes(all) {
  const finds = [];
  for (const [id, list] of all.filter(([, l]) => l.length)) {
    panelFor(id);
    await sayScenes(id, list, finds);
    closePanel();
  }
  if (finds.length) bus.emit('finds:show', finds);
}

// ---- card battles (ui/duelMenu.js) ----
const isLesson = (id) => id === 'lesson' || (id === LESSON.who && !battles.lessonDone());
const battle = (id) => (isLesson(id) ? openLesson() : openBattle(id));
/** The battle button in the talk: always there, so Daddy sees what comes with more hearts. */
function battleOption(id) {
  if (isLesson(id)) {
    const open = battles.lessonOpen();
    return { id: 'battle', label: '🃏 Learn card battles', off: !open, note: open ? 'New!' : MENU.blocked.lessonDay(LESSON.day), hot: open };
  }
  const why = battles.blocked(id);
  return { id: 'battle', label: '⚔️ Card battle', off: !!why, note: why === 'hearts' ? `${FOE_HEARTS} ♥` : why === 'lesson' ? MENU.blocked.lesson : '' };
}
async function fromJournal({ id, back }) {
  const reached = await battle(id);
  if (!reached.length) return openJournal(back);
  panelFor(id);
  if (!await scenesOf(id, reached)) closePanel();
}

/** first = 'play' when the talk only starts their game (no hello). */
/** They show her their trick: a word, her first go (all wrong), a word, and then she has it. The panel steps aside while she tries. */
async function teach(id, trick) {
  const room = scenes.room(), words = LESSONS[id], line = (list) => friends.voice(id, list);
  const go = async (how) => { closePanel(); await room?.tricks.perform(trick, how); hold(true); panelFor(id); };
  room?.visitors.pose(id, 'chat', 3000);
  await say(line(words.show), MOODS.chat);
  await go({ wrong: true });
  await say(line(words.oops), MOODS.chat);
  await go({ talk: true });
  if (tricks.learn(trick)) {
    addNote('🎓', TEACH.note(VISITORS[id].name, TRICKS[trick].name));
    news(TEACH.learned(TRICKS[trick].name), 3200);
  }
  room?.visitors.pose(id, 'liked', 2600);
  await say(line(words.done), MOODS.heart);
}

async function talk(id, play = false) {
  const v = VISITORS[id];
  hold(true);
  panelFor(id);
  const room = scenes.room();
  let first = play ? 'play' : null;
  try {
    room?.visitors.pose(id, 'wave', 1500);
    const n = state.lara.needs;
    const pool = n.hunger < 30 && v.lines.hungry ? 'hungry' : n.energy < 25 && v.lines.sleepy ? 'sleepy' : 'greet';
    if (pool !== 'greet') room?.visitors.pose(id, pool, 2600);
    if (!first) await say([(pool === 'greet' && notices.line(id)) || friends.line(id, pool)], MOODS[pool]);
    for (;;) {
      const home = atHome(id), qs = friends.questState(id), q = friends.quest(id), fits = friends.fits(id), at = stageOf(id);   // fits: a quest that ends in a scene waits for its own place
      const options = [
        { id: 'chat', label: '💬 Chat' },
        { id: 'gift', label: '🎁 Gift', off: !friends.canGift(id) },
        v.play && (v.play.kind === 'orb' || (!home && (at || [v.zone, v.den?.zone].includes(state.place)))) && { id: 'play', label: `${v.play.icon} ${v.play.label}`, off: !friends.canPlay(id) },
        tricks.offer(id) && { id: 'trick', label: TEACH.label, hot: true },
        id === 'smg4' && state.place === v.den.zone && { id: 'reel', label: '🎞️ Blooper reel' },
        id === 'grinch' && presentJob.ask().length && { id: 'job', label: JOB_TEXT.label },
        battles.ids().includes(id) && battleOption(id),
        q && { id: 'quest', label: `📜 ${q.title}`, note: !fits ? `Done! → ${ROOMS[friends.sceneAt(id)].name}` : qs === 'new' ? 'New!' : qs === 'ready' ? 'Done!' : 'In progress', hot: fits && qs !== 'active', off: !fits },
        { id: 'bye', label: '👋 Bye' },
      ].filter(Boolean);
      const pick = first || await choose(options, { prompt: `What shall we do with ${v.name}?` });
      first = null;
      if (pick === 'reel') { closePanel(); openReel(); return; }
      if (pick === 'bye') { room?.visitors.pose(id, 'bye', 2600); await say([friends.line(id, 'bye')], MOODS.bye); break; }
      if (pick === 'job') await say(presentJob.ask());
      if (pick === 'trick') await teach(id, tricks.offer(id));
      if (pick === 'chat') {
        const r = friends.chat(id);
        room?.visitors.pose(id, r.again ? 'again' : 'chat', 3000);
        await say(r.lines, r.again ? MOODS.again : MOODS.chat);
        setHearts(friends.hearts(id), FRIENDSHIP.max);
        if (await scenesOf(id, r.scenes)) return;
      }
      if (pick === 'gift') {
        if (!friends.canGift(id)) { room?.visitors.pose(id, 'giftAgain', 2200); await say([friends.line(id, 'giftAgain')], MOODS.giftAgain); continue; }
        const foods = liveIds(FOODS).filter((f) => canUse(FOODS[f], 'gift') && fridge.count(f) > 0);
        if (!foods.length) { await say(['(The fridge is empty. Buy something at the Market first!)']); continue; }
        const gifts = [...foods.map((f) => ({ id: f, label: FOODS[f].name, img: FOODS[f].img, note: `×${fridge.count(f)}${friends.of(id).given[f] === 'liked' || FOODS[f].for === id ? ' ♥' : ''}` })), { id: 'back', label: '↩ Back' }];
        const food = await choose(gifts, { grid: true, prompt: `Pick a gift for ${v.name} (♥ = loves it)` });
        if (food === 'back') continue;
        const r = friends.gift(id, food);
        if (!r) continue;
        const taste = friends.taste(id, food);
        if (taste !== 'ok') room?.visitors.pose(id, taste === 'treat' ? 'liked' : taste, 2200);
        await say(r.lines, MOODS[taste]);
        setHearts(friends.hearts(id), FRIENDSHIP.max);
        if (await scenesOf(id, r.scenes)) return;
      }
      if (pick === 'play') {
        if (!friends.canPlay(id)) { await say([friends.line(id, 'playAgain')], MOODS.playAgain); continue; }
        if (at && state.place !== at.zone) {   // their game has its own place now: off they go together, and it starts there
          await say([at.words], MOODS.playStart);
          closePanel();
          whereabouts.takeAlong(id, at.zone);
          scenes.goThen(at.zone, () => scenes.room()?.visitors.tap(id, true));
          return;
        }
        await say([friends.line(id, 'playStart')], MOODS.playStart);
        closePanel();
        const orb = v.play.kind === 'orb', r = orb ? null : await playGame(id);
        if (orb) await room?.visitors.playOrb(id);
        else if (r?.end) await room?.meetings.stage(r.end.id, { who: id, steps: r.end.steps }, () => {});   // who was on the string, or two dogs playing
        const s = orb ? friends.played(id) : typeof r?.scenes === 'function' ? r.scenes() : r?.scenes || [];
        hold(true);
        panelFor(id);
        if (!orb && !r) continue;   // she walked off
        room?.visitors.pose(id, 'playDone', 2400);
        await say([r?.last || friends.line(id, 'playDone')], MOODS.playDone);
        if (await scenesOf(id, s)) return;
      }
      if (pick === 'battle') {
        if (isLesson(id) && !battles.lessonOpen()) { await say([MENU.blocked.lessonSoon]); continue; }
        const why = isLesson(id) ? null : battles.blocked(id);
        if (why) { await say([why === 'hearts' ? MENU.blocked.heartsLine(FOE_HEARTS) : MENU.blocked.lessonLine]); continue; }
        closePanel();
        const reached = await battle(id);
        hold(true);
        panelFor(id);
        if (await scenesOf(id, reached)) return;
      }
      if (pick === 'quest') {
        if (!fits) {
          await say([`(This one is handed in here: ${ROOMS[friends.sceneAt(id)].name}.)`]);
        } else if (qs === 'new') {
          await say(friends.voice(id, q.ask), MOODS.ask);
          const yes = await choose([{ id: 'no', label: 'Maybe later' }, { id: 'yes', label: '✨ Okay!', hot: true }]);
          if (yes === 'yes') {
            friends.accept(id);
            const comes = jobHours.comes(id);   // when they come in, for a quest that waits for them in town
            news(`📜 New quest: ${q.title}${comes ? `. ${comes}` : ''}`, comes ? 3800 : 2200);
            room?.visitors.sync();
            if (q.need.visit === state.place && room) { closePanel(); await room.meetings.playQuest(id); return; }   // they asked her to come where she already is
          }
        } else if (qs === 'active') {
          await say(friends.voice(id, [(friends.done(id) && q.later) || q.nudge || q.hint]), MOODS.hint);   // later = all done, but not with the others here
        } else if (q.found && room) { closePanel(); await room.meetings.playQuest(id); return; }   // its little scene ends in the hand-in
        else if (await handIn(id)) return;
      }
    }
  } finally {
    closePanel();
    hold(false);
  }
}
