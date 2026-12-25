// What Lara does when Daddy talks to her (data/commands.js): naps, wakes, plays, gets praise, does a trick (actors/tricks.js).
import { bus } from '../core/bus.js';
import { pick } from '../core/random.js';
import { UNKNOWN, ASLEEP, understand } from '../data/commands.js';
import { favouriteToy } from './toyPlay.js';

export function hear(room, text) {
  const { brain, lara } = room;
  const cmd = understand(text);
  if (!cmd) { lara.say(pick(brain.sleeping ? ASLEEP : UNKNOWN)); return; }
  if (brain.sleeping && cmd.id === 'praise') { room.petting.praise(); return; }   // Daddy whispers it
  if (brain.sleeping && cmd.id !== 'wake') { lara.say(pick(ASLEEP), 1600); return; }
  switch (cmd.id) {
    case 'sleep': brain.goToBed(cmd.reply); break;
    case 'wake': if (brain.sleeping) brain.wake(true); else lara.say('I\'m already awake, Daddy!'); break;
    case 'play': {
      lara.say(pick(cmd.reply));
      const id = favouriteToy();
      if (id) setTimeout(() => bus.emit('toy:play', { id, mode: 'fetch' }), 700);
      break;
    }
    case 'trick': room.tricks.ask(cmd.trick); break;
    case 'praise': room.petting.praise({ reply: pick(cmd.reply) }); break;
  }
}
