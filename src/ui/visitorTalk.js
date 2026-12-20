// Talking with a visitor (bus 'visitor:talk' from scenes/visitors.js): the dialogue panel with Chat, Gift, their
// activity, their quest and Bye; heart scenes play when a new heart is reached (their card gift is revealed by
// ui/cardReveal.js). Lara waits beside them while they talk. Logic in systems/friends.js, words in data/visitors.js.
import { bus } from '../core/bus.js';
import { state } from '../core/state.js';
import { scenes } from '../core/scenes.js';
import { fridge } from '../systems/fridge.js';
import { friends } from '../systems/friends.js';
import { VISITORS, FRIENDSHIP } from '../data/visitors.js';
import { FOODS } from '../data/food.js';
import { openPanel, closePanel, say, choose, setHearts } from './dialogue.js';
import { addNote } from './notes.js';
import { toast } from './toast.js';

const HOLD = { talk: true };   // brain plan owner while talking

export function initVisitorTalk() {
  bus.on('visitor:talk', ({ id, done }) => talk(id).finally(done));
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
    await say(s.lines);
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
  openPanel({ name: v.name, portrait: v.portrait, bubble: v.bubble, hearts: friends.hearts(id), max: FRIENDSHIP.max });
  const room = scenes.room();
  try {
    if (!friends.of(id).met) {
      room?.visitors.pose(id, 'wave', 2500);
      const r = friends.chat(id);
      await say(r.lines);
      if (await scenesOf(id, r.scenes)) return;
    } else {
      room?.visitors.pose(id, 'wave', 1500);
      const n = state.lara.needs;
      await say([friends.line(id, n.hunger < 30 && VISITORS[id].lines.hungry ? 'hungry' : n.energy < 25 && VISITORS[id].lines.sleepy ? 'sleepy' : 'greet')]);
    }
    for (;;) {
      const q = friends.quest(id), qs = friends.questState(id);
      const options = [
        { id: 'chat', label: '💬 Chat', off: friends.of(id).talkDay === state.clock.day },
        { id: 'gift', label: '🎁 Gift', off: !friends.canGift(id) },
        { id: 'play', label: `🔮 ${v.play?.label || 'Play'}`, off: !friends.canPlay(id) },
        q && { id: 'quest', label: `📜 ${q.title}`, note: qs === 'new' ? 'New!' : qs === 'ready' ? 'Done!' : 'In progress', hot: qs !== 'active' },
        { id: 'bye', label: '👋 Bye' },
      ].filter(Boolean);
      const pick = await choose(options, { prompt: `What shall we do with ${v.name}?` });
      if (pick === 'bye') { await say([friends.line(id, 'bye')]); break; }
      if (pick === 'chat') {
        const r = friends.chat(id);
        await say(r.lines);
        setHearts(friends.hearts(id), FRIENDSHIP.max);
        if (await scenesOf(id, r.scenes)) return;
      }
      if (pick === 'gift') {
        if (!friends.canGift(id)) { await say([friends.line(id, 'giftAgain')]); continue; }
        const foods = Object.keys(FOODS).filter((f) => fridge.count(f) > 0);
        if (!foods.length) { await say(['(The fridge is empty. Buy something at the Market first!)']); continue; }
        const gifts = [...foods.map((f) => ({ id: f, label: FOODS[f].name, img: FOODS[f].img, note: `×${fridge.count(f)}${friends.of(id).given[f] === 'liked' ? ' ♥' : ''}` })), { id: 'back', label: '↩ Back' }];
        const food = await choose(gifts, { grid: true, prompt: `Pick a gift for ${v.name} (♥ = loves it)` });
        if (food === 'back') continue;
        const r = friends.gift(id, food);
        if (!r) continue;
        if (friends.taste(id, food) === 'liked') room?.visitors.pose(id, 'celebrate', 1600);
        await say(r.lines);
        setHearts(friends.hearts(id), FRIENDSHIP.max);
        if (await scenesOf(id, r.scenes)) return;
      }
      if (pick === 'play') {
        if (!friends.canPlay(id)) { await say([friends.line(id, 'playAgain')]); continue; }
        await say([friends.line(id, 'playStart')]);
        closePanel();
        await room?.visitors.playOrb(id);
        const s = friends.played(id);
        hold(true);
        openPanel({ name: v.name, portrait: v.portrait, bubble: v.bubble, hearts: friends.hearts(id), max: FRIENDSHIP.max });
        await say([friends.line(id, 'playDone')]);
        if (await scenesOf(id, s)) return;
      }
      if (pick === 'quest') {
        if (qs === 'new') {
          await say(q.ask);
          const yes = await choose([{ id: 'yes', label: '✨ Okay!', hot: true }, { id: 'no', label: 'Maybe later' }]);
          if (yes === 'yes') { friends.accept(id); toast(`📜 New quest: ${q.title}`, 2200); room?.visitors.sync(); }
        } else if (qs === 'active') {
          await say([q.hint]);
        } else {
          room?.visitors.pose(id, 'celebrate', 1800);
          const r = friends.complete(id);
          await say(r.lines);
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
