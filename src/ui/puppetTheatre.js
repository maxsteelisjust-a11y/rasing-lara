// Pierrot's puppet stories in the Acts sheet (circus dock): one card that says what plays today, or what it waits for; a tap takes Lara to the Stage and the
// show starts (scenes/meetingScene.js). Rules: systems/puppetShows.js, stories + words: data/puppetShows.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { url } from '../core/assets.js';
import { PUPPET_SHOWS as P } from '../data/puppetShows.js';
import { VISITORS } from '../data/visitors.js';
import { puppetShows } from '../systems/puppetShows.js';
import { goButton } from './goButton.js';
import { toast } from './toast.js';

const T = P.text;

/** The card for the sheet; its button carries data-puppets. */
export function puppetRow() {
  const met = !!state.friends[P.who]?.met, open = puppetShows.open(), show = puppetShows.today(), away = open && puppetShows.away();
  const face = met ? `<img class="face" src="${url(`${VISITORS[P.who].head}_${show && !away ? 'happy' : 'neutral'}`)}" alt="">` : '<span class="face">❔</span>';
  const head = `<header>${face}<div class="mid"><b>🎭 ${met ? T.title : '???'}</b>`;
  if (!open) return `<section class="act locked">${head}<small>🔒 ${met ? T.locked(puppetShows.quest().title) : T.unmet}</small></div>${goButton({ quest: P.who })}</header></section>`;
  const status = away ? T.town(away) : show ? T.now(`${show.icon} ${show.title}`) : T.seen;
  return `<section class="act${away || !show ? ' away' : ''}">${head}<small>${T.hint}</small><small class="st">${status}</small></div></header>
    <div class="lv"><button data-puppets class="${show && !away ? '' : 'shut'}"><b>${T.go}</b></button></div></section>`;
}

/** To the Stage, then the story. */
export function enterPuppets(close) {
  const away = puppetShows.away();
  if (away || !puppetShows.today()) { toast(away ? T.town(away) : T.seen, 2400); return; }
  close();
  scenes.goThen(P.place, () => {
    const room = scenes.room();
    if (state.place !== P.place || !room) return;
    if (room.brain.sleeping) { toast(T.sleeping, 2400); return; }
    room.meetings.playShow();
  });
}

/** Tell Daddy once that there are stories now. */
export function initPuppets() {
  bus.on('quest:done', ({ quest }) => { if (quest !== P.after) return; puppetShows.begin(); });
}
