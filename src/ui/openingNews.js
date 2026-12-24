// Tells Daddy once when something new opens (systems/openings.js): a message, once nothing else is going on, and a line in the Diary.
import { bus } from '../core/bus.js';
import { openings } from '../systems/openings.js';
import { addNote } from './notes.js';
import { news } from './toast.js';

const EVENTS = ['clock:newDay', 'skill:up', 'friend:heart', 'quest:done', 'meeting:done', 'shift:paid', 'dig:done'];

export function initOpenings() {
  const look = () => openings().forEach(({ icon, text }) => { addNote(icon, text); news(`${icon} ${text}`, 3400); });
  for (const event of EVENTS) bus.on(event, look);
  look();
}
