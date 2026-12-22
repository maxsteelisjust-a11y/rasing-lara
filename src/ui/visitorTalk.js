// Talking with a visitor (bus 'visitor:talk' from scenes/visitors.js): the dialogue panel with Chat, Gift, their
// activity, their quest and Bye; heart scenes play when a new heart is reached (their card gift is revealed by
// ui/cardReveal.js). Lara waits beside them while they talk. Logic in systems/friends.js, words in data/visitors.js.
import { bus } from '../core/bus.js';
import { state } from '../core/state.js';
import { scenes } from '../core/scenes.js';
import { fridge } from '../systems/fridge.js';
import { friends } from '../systems/friends.js';
import { VISITORS, FRIENDSHIP, MOODS } from '../data/visitors.js';
import { FOODS } from '../data/food.js';
import { canUse, liveIds } from '../core/content.js';
import { openPanel, closePanel, say, choose, setHearts } from './dialogue.js';
import { addNote } from './notes.js';
import { toast } from './toast.js';

const HOLD = { talk: true };   // brain plan owner while talking

export function initVisitorTalk() {
  bus.on('visitor:talk', ({ id, done }) => talk(id).finally(done));
  bus.on('meeting:done', ({ note }) => { if (note) addNote('✨', note); });
  bus.on('friend:heart', ({ id, hearts }) => addNote('💗', `${VISITORS[id].name} and Lara: ${hearts} heart${hearts === 1 ? '' : 's'} of friendship!`));
}

/** Lara sits and listens while the panel is open. */
function hold(on) {
  const room = scenes.room();
  if (!room) return;
  if (on) room.brain.setPlan([{ pose: 'look', ms: 1e9 }], HOLD);
  else if (room.brain.busyWith(HOLD)) room.brain.setPlan([{ pose: 'happy', ms: 600 }, { pose: 'idle', ms: 2500 }]);
}

/** Play every heart scene reached (several if more than one heart came at once), then show all their gifts together.
 *  Returns true when a reveal took over the screen (the talk ends there). */
async function scenesOf(id, list) {
  const finds = [];
  for (const s of list) {
    await say(s.lines, MOODS.heart);
    setHearts(friends.hearts(id), FRIENDSHIP.max);
    finds.push(...friends.rewardScene(s));
  }
  if (!finds.length) return false;
  closePanel();
  bus.emit('finds:show', finds);
  return true;
}

async function talk(id) {
  const v = VISITORS[id];
  hold(true);
  openPanel({ name: v.name, portrait: v.portrait, head: v.head, bubble: v.bubble, hearts: friends.hearts(id), max: FRIENDSHIP.max });
  const room = scenes.room();
  try {
    room?.visitors.pose(id, 'wave', 1500);
    const n = state.lara.needs;
    const pool = n.hunger < 30 && v.lines.hungry ? 'hungry' : n.energy < 25 && v.lines.sleepy ? 'sleepy' : 'greet';
    if (pool !== 'greet') room?.visitors.pose(id, pool, 2600);
    await say([friends.line(id, pool)], MOODS[pool]);
    for (;;) {
      const q = friends.quest(id), qs = friends.questState(id);
      const options = [
        { id: 'chat', label: '💬 Chat', off: friends.of(id).talkDay === state.clock.day },
        { id: 'gift', label: '🎁 Gift', off: !friends.canGift(id) },
        v.play && { id: 'play', label: `🔮 ${v.play.label}`, off: !friends.canPlay(id) },
        q && { id: 'quest', label: `📜 ${q.title}`, note: qs === 'new' ? 'New!' : qs === 'ready' ? 'Done!' : 'In progress', hot: qs !== 'active' },
        { id: 'bye', label: '👋 Bye' },
      ].filter(Boolean);
      const pick = await choose(options, { prompt: `What shall we do with ${v.name}?` });
      if (pick === 'bye') { room?.visitors.pose(id, 'bye', 2600); await say([friends.line(id, 'bye')], MOODS.bye); break; }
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
        const gifts = [...foods.map((f) => ({ id: f, label: FOODS[f].name, img: FOODS[f].img, note: `×${fridge.count(f)}${friends.of(id).given[f] === 'liked' ? ' ♥' : ''}` })), { id: 'back', label: '↩ Back' }];
        const food = await choose(gifts, { grid: true, prompt: `Pick a gift for ${v.name} (♥ = loves it)` });
        if (food === 'back') continue;
        const r = friends.gift(id, food);
        if (!r) continue;
        const taste = friends.taste(id, food);
        if (taste === 'liked' || taste === 'disliked') room?.visitors.pose(id, taste, 2200);
        await say(r.lines, MOODS[taste]);
        setHearts(friends.hearts(id), FRIENDSHIP.max);
        if (await scenesOf(id, r.scenes)) return;
      }
      if (pick === 'play') {
        if (!friends.canPlay(id)) { await say([friends.line(id, 'playAgain')], MOODS.playAgain); continue; }
        await say([friends.line(id, 'playStart')], MOODS.playStart);
        closePanel();
        await room?.visitors.playOrb(id);
        const s = friends.played(id);
        hold(true);
        openPanel({ name: v.name, portrait: v.portrait, head: v.head, bubble: v.bubble, hearts: friends.hearts(id), max: FRIENDSHIP.max });
        room?.visitors.pose(id, 'playDone', 2400);
        await say([friends.line(id, 'playDone')], MOODS.playDone);
        if (await scenesOf(id, s)) return;
      }
      if (pick === 'quest') {
        if (qs === 'new') {
          await say(q.ask, MOODS.ask);
          const yes = await choose([{ id: 'yes', label: '✨ Okay!', hot: true }, { id: 'no', label: 'Maybe later' }]);
          if (yes === 'yes') { friends.accept(id); toast(`📜 New quest: ${q.title}`, 2200); room?.visitors.sync(); }
        } else if (qs === 'active') {
          await say([q.hint], MOODS.hint);
        } else {
          room?.visitors.pose(id, 'done', 2200);
          const r = friends.complete(id);
          await say(r.lines, MOODS.done);
          if (r.rewardText) toast(`📜 ${q.title} done! ${r.rewardText}`, 2800);
          addNote('📜', `${v.name}'s quest "${q.title}" is done. ${r.rewardText}`);
          setHearts(friends.hearts(id), FRIENDSHIP.max);
          room?.visitors.sync();
          if (await scenesOf(id, r.scenes)) return;
        }
      }
    }
  } finally {
    closePanel();
    hold(false);
  }
}
