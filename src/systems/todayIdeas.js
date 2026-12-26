// Something for today, for the What next? list (words: IDEAS in data/nextSteps.js): worked out from the save, so each one is true and can be done now. A different one leads every day.
// Data and state only (tools/test_days.mjs).
import { state } from '../core/state.js';
import { DAY } from '../core/clock.js';
import { liveIds } from '../core/content.js';
import { IDEAS, NEXT } from '../data/nextSteps.js';
import { RECIPES } from '../data/recipes.js';
import { VISITORS } from '../data/visitors.js';
import { SKILLS } from '../data/skills.js';
import { CUPS } from '../data/cups.js';
import { GROUP_EVENTS } from '../data/groupEvents.js';
import { CARE_DAYS } from '../data/careDays.js';
import { stepName } from '../data/duelFoes.js';
import { knows } from './cooking.js';
import { careDays } from './careDays.js';
import { bakery } from './bakery.js';
import { battles } from './battles.js';
import { bloopers } from './bloopers.js';
import { bowShop } from './bowShop.js';
import { cardPages } from './cardPages.js';
import { cups } from './cups.js';
import { fridge } from './fridge.js';
import { friends } from './friends.js';
import { packs } from './packs.js';
import { groupEvents } from './groupEvents.js';
import { places } from './places.js';
import { puppetShows } from './puppetShows.js';
import { scents } from './scents.js';
import { skills } from './skills.js';
import { ticket } from './ticket.js';
import { tricks } from './tricks.js';
import { whereabouts } from './whereabouts.js';

const least = (list, by) => list.reduce((best, x) => (best === null || by(x) < by(best) ? x : best), null);

/** What Daddy can cook: he knows it, and it is in the fridge or he can pay for it. */
const cookable = () => liveIds(RECIPES).filter((r) => knows(r) && fridge.cost(fridge.missing(RECIPES[r].needs)) <= state.daddy.coins);

/** One per IDEAS entry: the words its text needs, or null while there is nothing to say. */
const about = {
  care() {
    const todo = CARE_DAYS.jobs.filter((j) => !careDays.today().includes(j.id)), [first] = todo;
    return careDays.over() || !first ? null : { n: careDays.good() + 1, of: CARE_DAYS.need, left: todo.map((j) => j.label.toLowerCase()).join(', '), job: first.id, short: `Good care day: ${first.label.toLowerCase()}` };
  },
  recipe() { const id = cookable().find((r) => !state.cooked[r]); return id ? { id, name: RECIPES[id].name } : null; },
  stars() { const id = cookable().find((r) => state.cooked[r] < 3); return id ? { id, name: RECIPES[id].name, n: state.cooked[id] } : null; },
  heart() {
    const near = Object.keys(state.friends).filter((id) => whereabouts.about(id) && friends.hearts(id) < 10 && friends.toNext(id) >= 0.5 && friends.of(id).talkDay !== state.clock.day);
    const id = least(near, (x) => -friends.toNext(x));
    return id ? { id, name: VISITORS[id].name, n: friends.hearts(id) + 1, where: whereabouts.brief(id) } : null;
  },
  battle() {
    const id = least(battles.ids().filter((x) => !battles.blocked(x) && battles.steps(x).some((s) => !s.beaten)), (x) => battles.of(x).best);
    return id ? { name: VISITORS[id].name, step: stepName(battles.of(id).best) } : null;
  },
  show() {
    const next = cups.skills().filter((s) => skills.level(s) > 0).map((skill) => ({ skill, cup: Object.keys(CUPS).find((c) => !cups.won(skill, c)) })).filter((x) => x.cup);
    const ready = next.find((x) => !cups.lock(x.skill, x.cup));
    return ready ? { id: ready.skill, cup: CUPS[ready.cup].name, skill: SKILLS[ready.skill].short } : null;
  },
  train() {
    if (state.guide.drill[0] === state.clock.day && state.guide.drill[1] >= NEXT.drills) return null;
    const next = cups.skills().map((skill) => ({ skill, cup: Object.keys(CUPS).find((c) => !cups.won(skill, c)) })).filter((x) => x.cup && !skills.atCap(x.skill) && cups.lock(x.skill, x.cup));
    const x = least(next, (y) => CUPS[y.cup].need - skills.level(y.skill));
    return x ? { trains: x.skill, skill: SKILLS[x.skill].short, now: skills.level(x.skill), need: CUPS[x.cup].need, cup: CUPS[x.cup].name } : null;
  },
  shop() {
    if (!bowShop.open() || !places.open('town')) return null;
    const id = bowShop.holding() || least(bowShop.shelf(), (x) => -bowShop.item(x).price), it = id && !bowShop.owns(id) && bowShop.item(id);
    if (it && state.daddy.coins < it.price && (!bakery.hired() || bakery.blocked())) return null;   // coins to save for: only while a shift can bring some
    return it ? { name: it.name, price: it.price, more: state.daddy.coins >= it.price ? '' : IDEAS.short(it.price - state.daddy.coins) } : null;
  },
  party() { const id = liveIds(GROUP_EVENTS).find((x) => groupEvents.of(x).count && groupEvents.ready(x)); return id ? { id, name: GROUP_EVENTS[id].name, icon: GROUP_EVENTS[id].icon } : null; },
  puppet() { return puppetShows.today() && puppetShows.from() < DAY ? { when: puppetShows.away() || '' } : null; },
  trick() {
    const id = tricks.offers().find((x) => whereabouts.about(x));
    return id ? { id, name: VISITORS[id].name, where: whereabouts.brief(id) } : null;
  },
  scent() { return scents.today() ? { where: scents.where() } : null; },
  ticket() { const { n, of } = ticket.card(); return ticket.ready() ? { n: n % of, of } : null; },
  reel() { return places.open('glitch_studio') && !bloopers.spent() && bloopers.tape().length ? {} : null; },
  page() {   // the fullest page she has started, on a day on which a pack can be opened
    const p = state.cards.starter && !packs.blocked() ? least(cardPages.list().filter((x) => x.own && !x.full), (x) => x.cards.length - x.own) : null;
    return p ? { name: p.name, n: p.cards.length - p.own } : null;
  },
};

/** What can be done today, the one whose turn it is first: [{ id, icon, short, text, go, trains: the skill it asks to train }]. */
export function todayIdeas() {
  const list = IDEAS.list.map((idea) => ({ idea, words: about[idea.id]() })).filter((x) => x.words)
    .map(({ idea, words }) => ({ id: idea.id, icon: words.icon || idea.icon, short: idea.short(words), text: idea.text(words), go: idea.go(words), trains: words.trains }));
  const at = list.length ? state.clock.day % list.length : 0;
  return [...list.slice(at), ...list.slice(0, at)];
}
