// What Lara does when Daddy talks to her (data/commands.js): naps, wakes, comes, plays, sits, gets praise.
import { bus } from '../core/bus.js';
import { UNKNOWN, ASLEEP, understand } from '../data/commands.js';
import { favouriteToy } from './toyPlay.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function hear(room, text) {
  const { brain, lara } = room;
  const cmd = understand(text);
  if (!cmd) { lara.say(pick(brain.sleeping ? ASLEEP : UNKNOWN)); return; }
  if (brain.sleeping && cmd.id === 'praise') { room.petting.praise(); return; }   // Daddy whispers it
  if (brain.sleeping && cmd.id !== 'wake') { lara.say(pick(ASLEEP), 1600); return; }
  const reply = pick(cmd.reply);
  switch (cmd.id) {
    case 'sleep': brain.goToBed(cmd.reply); break;
    case 'wake': if (brain.sleeping) brain.wake(true); else lara.say('I\'m already awake, Daddy!'); break;
    case 'come': lara.say(reply); brain.command(room.homePoint()); break;
    case 'play': {
      lara.say(reply);
      const id = favouriteToy();
      if (id) setTimeout(() => bus.emit('toy:play', { id, mode: 'fetch' }), 700);
      break;
    }
    case 'sit': lara.say(reply); brain.setPlan([{ pose: 'idle', ms: 7000 }]); break;
    case 'praise': room.petting.praise({ reply }); break;
  }
}
