// The friends' presents (DESIGN §18.3, §18.4): a house piece at 4 hearts, a costume at 6, each once and never missed. Which ones: `unlock: { visitor, hearts }` in data/furniture.js
// and data/accessories.js. systems/friends.js hands one over when the hearts are reached; a save that had the hearts already gets them all at once and quietly (catchUp: one
// message), and each friend says their words about it in the next chats. Data and state only, so plain Node can test it (tools/test_friend_rewards.mjs).
// Saved in state.presents ({ got: ids handed over, tell: ids whose words are still to be said }).
import { state } from '../core/state.js';
import { liveEntries, isOn } from '../core/content.js';
import { FURNITURE } from '../data/furniture.js';
import { ACCESSORIES } from '../data/accessories.js';
import { VISITORS, heartsOf } from '../data/visitors.js';

const LIST = Object.entries({ furniture: FURNITURE, accessories: ACCESSORIES })
  .flatMap(([bag, table]) => liveEntries(table).filter(([, it]) => it.unlock?.visitor).map(([id, it]) => ({ id, bag, name: it.name, img: it.img, who: it.unlock.visitor, hearts: it.unlock.hearts })))
  .sort((a, b) => a.hearts - b.hearts);

export const presents = {
  list: LIST,
  item: (id) => LIST.find((p) => p.id === id),

  /** Hand over what this friend owes her at their hearts now. Returns the new ones. */
  give(who) {
    const f = state.friends[who];
    if (!f?.met || !isOn(VISITORS[who])) return [];
    const due = LIST.filter((p) => p.who === who && p.hearts <= heartsOf(f.points) && !state.presents.got.includes(p.id));
    for (const p of due) {
      state.presents.got.push(p.id);
      if (!state.bag[p.bag].includes(p.id)) state.bag[p.bag].push(p.id);
    }
    return due;
  },

  /** Once after loading: everything a save's friends already owe her. Returns it for one message. */
  catchUp() {
    const all = Object.keys(state.friends).flatMap((who) => this.give(who));
    state.presents.tell.push(...all.map((p) => p.id));
    return all;
  },

  /** The next present this friend has not said anything about yet (taken off the list), or null. */
  tell(who) {
    const p = LIST.find((x) => x.who === who && state.presents.tell.includes(x.id)) || null;
    if (p) state.presents.tell = state.presents.tell.filter((id) => id !== p.id);
    return p;
  },
};
