// Tells Daddy once when something new opens (systems/openings.js): a message and a line in the Diary, a moment after whatever opened it.
import { bus } from '../core/bus.js';
import { openings } from '../systems/openings.js';
import { addNote } from './notes.js';
import { toast } from './toast.js';

const AFTER = 3200;   // ms
const EVENTS = ['clock:newDay', 'skill:up', 'friend:heart', 'quest:done', 'meeting:done', 'shift:paid', 'dig:done'];

export function initOpenings() {
  const look = () => openings().forEach(({ icon, text }, i) => { addNote(icon, text); setTimeout(() => toast(`${icon} ${text}`, 3400), AFTER * (i + 1)); });
  for (const event of EVENTS) bus.on(event, look);
  look();
}
