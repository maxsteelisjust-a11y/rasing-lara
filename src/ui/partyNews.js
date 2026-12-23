// News about the get-togethers (systems/groupEvents.js): the invitation once enough friends are close, and their lines on the Friends page (when, where, or how many friends are missing).
import { bus } from '../core/bus.js';
import { state } from '../core/state.js';
import { liveEntries } from '../core/content.js';
import { GROUP_EVENTS, EVENT_TEXT as T } from '../data/groupEvents.js';
import { ECONOMY } from '../data/economy.js';
import { ROOMS } from '../data/rooms.js';
import { clock } from '../core/clock.js';
import { groupEvents } from '../systems/groupEvents.js';
import { addNote } from './notes.js';
import { toast } from './toast.js';

const TOAST_AFTER = 3200;   // ms: the talk that brought the heart is still on screen

export function initPartyNews() {
  bus.on('party:invited', ({ ids, quiet }) => {
    for (const id of ids) addNote(GROUP_EVENTS[id].icon, GROUP_EVENTS[id].invite);
    if (!quiet) setTimeout(() => toast(`${ids.map((id) => GROUP_EVENTS[id].icon).join(' ')} Her friends want to get together! The Diary knows more`, 3200), TOAST_AFTER);
  });
}

function status(id, e) {
  const left = groupEvents.missing(), next = groupEvents.nextDay(id);
  if (left) return T.need(left, ECONOMY.groupEvents.hearts);
  return next > state.clock.day ? T.later(next) : T.ready(ROOMS[e.place].name, e.hours.map((m) => clock.time(m)).join('–'));
}

/** The card on the Friends page. */
export const partyCard = () => `<div class="scrap friend party"><div><h3>${T.title}</h3>${liveEntries(GROUP_EVENTS).map(([id, e]) => `<p class="quest">${e.icon} <b>${e.name}</b> · ${status(id, e)}</p>`).join('')}</div></div>`;
