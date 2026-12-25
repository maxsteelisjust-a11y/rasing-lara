// The 8 and 10 heart scenes, the rules (data/bigScenes.js, docs/FRIENDS_PLAN.md §2): one a game day for all friends together, each friend's in order, only after their 6-heart
// quest, and never missed: a save that already has the hearts gets them one by one on different days. A 6-heart quest finished today is today's big moment too.
// Data and state only, so plain Node can test it (tools/test_close_friends.mjs). Saved in state.stories ({ day: the last one's game day, seen: [ids] }).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { isOn } from '../core/content.js';
import { BIG_SCENES } from '../data/bigScenes.js';
import { CLOSE_QUESTS } from '../data/closeFriends.js';
import { VISITORS, heartsOf } from '../data/visitors.js';
import { ECONOMY } from '../data/economy.js';
import { friends } from './friends.js';
import { atHome } from './atHome.js';
import { questDone } from './guests.js';
import { HOUSE } from '../data/rooms.js';
import { wallet } from './wallet.js';

const closeIds = Object.values(CLOSE_QUESTS).map((q) => q.id);

export const bigScenes = {
  init() { bus.on('quest:done', ({ quest }) => { if (closeIds.includes(quest)) state.stories.day = state.clock.day; }); },

  /** Is this friend's 6-heart quest done? */
  close: (who) => questDone(who, CLOSE_QUESTS[who]?.id),
  seen: (id) => state.stories.seen.includes(id),
  /** A friend's next scene in order, whatever it still waits for (null = both played). */
  next(who) { return Object.keys(BIG_SCENES).filter((id) => BIG_SCENES[id].who === who && !this.seen(id)).sort((a, b) => BIG_SCENES[a].hearts - BIG_SCENES[b].hearts)[0] || null; },
  /** Earned and still to play: their next scene, or null. */
  owed(who) {
    const id = this.next(who), f = state.friends[who];
    return id && isOn(VISITORS[who]) && f?.met && this.close(who) && heartsOf(f.points) >= BIG_SCENES[id].hearts ? id : null;
  },
  /** Has today had its big scene? */
  spent: () => state.stories.day === state.clock.day,
  place(id) { return BIG_SCENES[id].place || VISITORS[BIG_SCENES[id].who].zone; },
  /** The scene this friend can play today, or null. */
  due(who) { return this.spent() ? null : this.owed(who); },
  /** The ones that can start in this place right now: the friend is there, or (a `mark` at Lara's house) can come by. */
  here(place) {
    return Object.keys(state.friends).map((who) => this.due(who)).filter(Boolean)
      .filter((id) => this.place(id) === place && (friends.here(BIG_SCENES[id].who, place) || (HOUSE.includes(place) && !!BIG_SCENES[id].mark && !atHome(BIG_SCENES[id].who))));
  },
  /** Is anybody waiting to play one today? (the What next? guide) */
  any() { return Object.keys(state.friends).some((who) => this.due(who)); },
  /** The friend whose 6-heart quest is there to be asked for, and: is there one? */
  asker() { return Object.keys(CLOSE_QUESTS).find((who) => state.friends[who]?.met && friends.quest(who)?.id === CLOSE_QUESTS[who].id && !state.friends[who].questOn); },
  asking() { return !!this.asker(); },

  /** The scene has played: written down, today is spent. Returns the coins. */
  finish(id) {
    if (this.seen(id)) return 0;
    const coins = ECONOMY.stories[BIG_SCENES[id].hearts];
    state.stories.seen.push(id);
    state.stories.day = state.clock.day;
    wallet.earn(coins);
    bus.emit('bigscene:done', { id });
    bus.emit('save:now');
    return coins;
  },
};
