// Content checker (docs/CONTENT_RULES.md section 3): plain Node, no browser, a few seconds. `node tools/check_content.mjs`
// Exit 1 + a plain list when something is wrong; NOTES (waiting things, off cards without art) never fail it.
// Off content is checked too (ids, uses, lines, rewards); it may point at live or off things, and may lack art. Live content may never point at off content.
// Checks: ids exist · duel decks legal, every visitor has a battle deck and banter, every card effect and word known to the duel engine, table mats + duel icons · every friend card has an effect and lines of its own, every rarity a reveal, Friend Packs sell only Commons and Rares (their rules: tools/test_cards.mjs) · live content never points at off content · items are used only where their `uses` allow · live art exists ·
// one-owner rewards (plushes, Legendary cards, cup prizes) have exactly one source · quests ask only for what can be had · no id shared ·
// the bakery: pictures, reachable stars, short lines, no visitor without a guest rule · the circus acts: guest rule, pictures, short lines · town guests (docs/TOWN_PLAN.md §4): a fresh save lets nobody in, town hours never meet park / circus hours, no line names a friend Lara may not have met ·
// room safe zone (docs/ROOM_LAYOUT.md): every tappable thing fully on screen, nothing tappable overlapping, clear of the bar and dock, for every Decorate option too.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { missingNames } from './check_names.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
globalThis.Phaser = { Scene: class {}, Math: {} };   // some rules import the minigame engine; nothing of it is started here
const load = async (p) => import(pathToFileURL(path.join(root, p)).href);
const { default: manifest } = await load('assets/manifest.js');
const { isOn, liveEntries } = await load('src/core/content.js');
const { FOODS } = await load('src/data/food.js');
const { RECIPES } = await load('src/data/recipes.js');
const { TOYS } = await load('src/data/toys.js');
const { FINDS, DIG_LOOT } = await load('src/data/loot.js');
const { CARDS, STARTER, RARITY } = await load('src/data/cards.js');
const { RULES, WORDS, POWERS, LEVELS, TEST_DUEL, MATS, ICONS, MARKS } = await load('src/data/duels.js');
const { KINDS, TARGETS } = await load('src/systems/duel.js');
const { FOES, STEPS, LESSON } = await load('src/data/duelFoes.js');
const { CARE_DAYS } = await load('src/data/careDays.js');
const { CARD_CUP } = await load('src/data/cardCup.js');
const { FRIEND_RULES } = await load('src/data/friendRules.js');
const { BANTER, BANTER_RULES } = await load('src/data/banter.js');
const { MOMENTS, LINE_MAX, BLOCK_MOMENT } = await load('src/data/cardMoments.js');
const { REVEAL, PACK } = await load('src/data/reveals.js');
const { packs } = await load('src/systems/packs.js');
const { BAKERY, STARS, BERRY } = await load('src/data/bakery.js');
const { NOODLE_BAR } = await load('src/data/noodleBar.js');
const { SYMBOLS } = await load('src/data/regulars.js');
const { FOLK } = await load('src/data/townsfolk.js');
const { VISITORS } = await load('src/data/visitors.js');
const { PRESENTS } = await load('src/data/presents.js');
const { presents } = await load('src/systems/presents.js');
const { GROUP_EVENTS } = await load('src/data/groupEvents.js');
const { VISITS, WAYS_IN } = await load('src/data/visits.js');
const { NOTICES } = await load('src/data/notices.js');
const JOB = await load('src/data/presentJob.js');
const DOG = /^(?:\[[a-z ]+\]|\*[^*]+\*|…|\s|Woof|woof|Arf|arf|Zzz|Grr|[!?.,♥])+$/i;   // Max: barks, [wag], *acts*, never a word
const { MEETINGS, QUEST_SCENES, ACTORS } = await load('src/data/meetings.js');
const { BIG_SCENES } = await load('src/data/bigScenes.js');
const { CLOSE_SCENES } = await load('src/data/closeScenes.js');
const { CLOSE_QUESTS } = await load('src/data/closeFriends.js');
const { ROOMS } = await load('src/data/rooms.js');
const { layoutProblems, decorateOptions, residentClashes } = await load('src/core/layout.js');
const { GUESTS, GUESTS_PER_SHIFT } = await load('src/data/guests.js');
const { QUEST_ITEMS } = await load('src/data/questItems.js');
const { guests } = await load('src/systems/guests.js');
const { JOBS } = await load('src/systems/jobs.js');
const { state, freshState, replaceState } = await load('src/core/state.js');
const { ZONES } = await load('src/data/zones.js');
const { CUPS } = await load('src/data/cups.js');
const { CIRCUS_CUPS, CIRCUS_SHOW } = await load('src/data/circusCups.js');
const { ACCESSORIES } = await load('src/data/accessories.js');
const { FURNITURE } = await load('src/data/furniture.js');
const { SKILLS, TIERS } = await load('src/data/skills.js');
const { ECONOMY } = await load('src/data/economy.js');
const { ACTS } = await load('src/data/acts.js');
const { PLAY_GAMES } = await load('src/data/playGames.js');
const { BLOOPERS } = await load('src/data/bloopers.js');
const { NEXT } = await load('src/data/nextSteps.js'), { WHEN } = await load('src/systems/when.js'), { GO } = await load('src/systems/wayTo.js');
const { TREATS } = await load('src/data/ring.js');
const { CRAFTS, CRAFTER, SHOP_TEXT } = await load('src/data/shops.js');

const errors = [], notes = [];
const err = (m) => errors.push(m), note = (m) => notes.push(m);
const USES = ['feed', 'gift', 'cook', 'quest', 'plant', 'sell', 'craft', 'wear', 'play'];
const has = (table, id) => !!table[id];
const live = (table, id) => isOn(table[id]);
/** A live thing pointing at `id` in `table`: it must exist and must not be off. */
function point(from, kind, table, id, on = true) {
  if (!has(table, id)) err(`${from} points at ${kind} "${id}", which does not exist`);
  else if (on && !live(table, id)) err(`${from} (live) points at ${kind} "${id}", which is off`);
}
const quests = [];   // [{ vid, q, on }]
for (const [vid, v] of Object.entries(VISITORS)) for (const q of v.quests || []) quests.push({ vid, q, on: isOn(v) && isOn(q) });

for (const m of missingNames(path.join(root, 'src'))) err(m);   // tools/check_names.mjs

// ---- 1 + 2. ids exist, live never points at off -----------------------------------------------------------------
for (const [vid, v] of Object.entries(VISITORS)) {
  const on = isOn(v);
  point(`visitor ${vid}`, 'zone', ZONES, v.zone, on);
  for (const f of [...(v.likes || []), ...(v.dislikes || [])]) point(`visitor ${vid} likes/dislikes`, 'food', FOODS, f, on);
  for (const [h, sc] of Object.entries(v.hearts || {})) {
    if (sc.reward?.card) point(`visitor ${vid} heart ${h}`, 'card', CARDS, sc.reward.card, on);
    if (sc.reward?.toy) point(`visitor ${vid} heart ${h}`, 'toy', TOYS, sc.reward.toy, on);
  }
}
for (const { vid, q, on } of quests) {
  if (q.need?.give) point(`quest ${q.id}`, 'food', FOODS, q.need.give, on);
  if (q.need?.skill) { if (!SKILLS[q.need.skill]) err(`quest ${q.id} needs skill "${q.need.skill}", which does not exist`); else if (q.need.level > TIERS[TIERS.length - 1]) err(`quest ${q.id} needs ${q.need.skill} level ${q.need.level}: the top level is ${TIERS[TIERS.length - 1]}`); }
  if (q.reward?.toy) point(`quest ${q.id}`, 'toy', TOYS, q.reward.toy, on);
  if (q.reward?.card) point(`quest ${q.id}`, 'card', CARDS, q.reward.card, on);
}
for (const [id, m] of Object.entries(MEETINGS)) {
  for (const w of [m.who, m.also].filter(Boolean)) point(`meeting ${id}`, 'visitor', VISITORS, w, isOn(m));
  if (m.result?.acc) point(`meeting ${id} result`, 'accessory', ACCESSORIES, m.result.acc, isOn(m));
}
for (const [id, r] of liveEntries(RECIPES)) for (const f of Object.keys(r.needs)) point(`recipe ${id}`, 'food', FOODS, f);
for (const f of TREATS) point('ring TREATS', 'food', FOODS, f);
for (const id of STARTER) point('Starter Deck', 'card', CARDS, id);
for (const [zone, L] of Object.entries(DIG_LOOT)) for (const f of L.forage) point(`dig loot (${zone})`, 'find', FINDS, f);
const cupTables = { CUPS, CIRCUS_CUPS };
for (const [tname, T] of Object.entries(cupTables)) for (const [id, c] of liveEntries(T)) {
  if (c.card) point(`${tname}.${id}`, 'card', CARDS, c.card);
  for (const p of c.prize ? (c.prize.acc || c.prize.deco ? [c.prize] : Object.values(c.prize)) : []) {
    if (p.acc) point(`${tname}.${id} prize`, 'accessory', ACCESSORIES, p.acc);
    if (p.deco) point(`${tname}.${id} prize`, 'furniture', FURNITURE, p.deco);
  }
}

// ---- 3. items only where their `uses` allow ---------------------------------------------------------------------
const needUses = { FOODS, FINDS, TOYS };
for (const [tname, T] of Object.entries(needUses)) for (const [id, it] of liveEntries(T)) {
  if (!Array.isArray(it.uses) || !it.uses.length) err(`${tname}.${id} has no \`uses\``);
  else for (const u of it.uses) if (!USES.includes(u)) err(`${tname}.${id} lists an unknown use "${u}"`);
}
const mustUse = (from, table, id, use) => { if (has(table, id) && !(table[id].uses || []).includes(use)) err(`${from} uses "${id}" for "${use}", but its uses are [${(table[id].uses || []).join(', ')}]`); };
for (const { q } of quests) if (q.need?.give) mustUse(`quest ${q.id}`, FOODS, q.need.give, 'quest');
// Signature treats: one present for one visitor, sold at the bakery counter for 25 to 35 coins, with their own words for it.
for (const [id, f] of liveEntries(FOODS)) if (f.kind === 'treat') {
  mustUse('the bakery counter', FOODS, id, 'gift');
  if (!VISITORS[f.for]) err(`treat ${id} is for "${f.for}", who is not a visitor`);
  else if (!VISITORS[f.for].lines.treat?.length) err(`visitor ${f.for} has a treat but no "treat" line`);
  if (!(ECONOMY.prices[id] >= 25 && ECONOMY.prices[id] <= 35)) err(`treat ${id} should cost 25 to 35 coins (ECONOMY.prices)`);
}
for (const [vid, v] of liveEntries(VISITORS)) for (const f of [...(v.likes || []), ...(v.dislikes || [])]) mustUse(`visitor ${vid} gift taste`, FOODS, f, 'gift');
for (const f of TREATS) mustUse('ring Treat button', FOODS, f, 'feed');
for (const [id, r] of liveEntries(RECIPES)) for (const f of Object.keys(r.needs)) mustUse(`recipe ${id}`, FOODS, f, 'cook');
// A line that names a food must name the one the quest really needs (e.g. not "bone biscuit" for the Chew bone).
for (const { q } of quests) if (q.need?.give) {
  const want = FOODS[q.need.give]?.name.toLowerCase();
  const text = [...(q.ask || []), ...(q.done || []), q.hint || ''].join(' ').toLowerCase();
  for (const [fid, f] of liveEntries(FOODS)) {
    const n = f.name.toLowerCase();
    if (fid !== q.need.give && n !== want && text.includes(n) && !want.includes(n)) err(`quest ${q.id}: the text says "${f.name}" but the quest needs "${FOODS[q.need.give].name}"`);
  }
}

// A gift line may name a food only if that is true for every food in its pool (the game picks a random line). Spoken lines stay short (docs/VOICES.md).
const wordCount = (l) => l.trim().split(/\s+/).filter((w) => w !== '/').length;
// How long a line may be (docs/PLAYTEST_1.md §5): 35 words in a bubble one can read in peace; where a bubble passes by while something goes on, it must fit its bubble and its time.
// Letters, not words: that is what fills a bubble. Measured with the longest lines on a 360 wide phone.
const LONGEST = 35, BUSY = { battle: 95, stage: 85, shift: 95, walk: 110 };
const clean = (l) => (l.text ?? l).replace(/^\[\w+\]\s*/, ''), spokenParts = (l) => [clean(l), ...[l.words || []].flat()];
const size = (from, l, where) => { for (const t of spokenParts(l)) if (wordCount(t) > LONGEST) err(`${from}: over ${LONGEST} words: "${t}"`); else if (where && t.length > BUSY[where]) err(`${from}: too long to read in passing (${t.length} letters, ${BUSY[where]} fit): "${t}"`); };
// Who never swears (docs/VOICES.md).
const POLITE = ['gojo', 'pierrot', 'max', 'ticket_master'], SWEARS = /\b(damn|damned|goddamn|hell|shit\w*|ass|arse|bastard|bloody|dick\w*|\w*fuck\w*|piss\w*|crap)\b/i;
const polite = (from, who, l) => { if (POLITE.includes(who)) for (const t of spokenParts(l)) if (SWEARS.test(t)) err(`${from}: ${who} never swears: "${t}"`); };
for (const [vid, v] of Object.entries(VISITORS)) {
  const pools = { liked: v.likes, disliked: v.dislikes, ok: Object.keys(FOODS).filter((f) => !v.likes.includes(f) && !v.dislikes.includes(f)) };
  for (const [pool, foods] of Object.entries(pools)) for (const line of (v.lines[pool] || []).map((l) => l.text ?? l)) for (const [fid, f] of Object.entries(FOODS)) {
    if (new RegExp(`\\b${f.name.toLowerCase()}s?\\b`).test(line.toLowerCase()) && !(foods.length === 1 && foods[0] === fid)) { err(`visitor ${vid} "${pool}" gift line names "${f.name}", but not every food in that pool is one: "${line}"`); break; }
  }
  const spoken = [...Object.values(v.lines).flat(), ...Object.values(v.hearts || {}).flatMap((h) => h.lines || []), ...(v.quests || []).flatMap((q) => [...q.ask, ...q.done, q.nudge].filter(Boolean))];
  for (const l of spoken) { size(`visitor ${vid}`, l); polite(`visitor ${vid}`, vid, l); }
}

// ---- 4. live art exists -----------------------------------------------------------------------------------------
const hasImg = (key) => { const [g, ...r] = String(key).split('/'); return !!manifest[g]?.[r.join('/')]; };
const art = (from, key) => { if (key && !hasImg(key)) err(`${from}: picture "${key}" is missing (fine only while it is off)`); };
for (const [tname, T] of Object.entries({ FOODS, RECIPES, TOYS, FINDS })) for (const [id, it] of liveEntries(T)) art(`${tname}.${id}`, it.img);
for (const [id, c] of liveEntries(CARDS)) art(`card ${id}`, c.art);
// off visitors must still have their pictures (the Grinch + Max art is in); only live ones are errors for the other tables
for (const [id, v] of Object.entries(VISITORS)) { art(`visitor ${id} portrait`, v.portrait); for (const [k, s] of Object.entries(v.sprites || {})) art(`visitor ${id} sprite ${k}`, s); }
for (const [id, z] of liveEntries(ZONES)) { art(`zone ${id} day`, z.day); art(`zone ${id} night`, z.night); }
for (const [id, a] of liveEntries(ACCESSORIES)) art(`accessory ${id}`, a.img);
for (const [id, f] of liveEntries(FURNITURE)) art(`furniture ${id}`, f.img);
const noArt = Object.entries(CARDS).filter(([, c]) => !isOn(c) && !hasImg(c.art)).map(([id]) => id);
const offNoArt = [];   // off things whose picture is not in yet (allowed while off)
for (const [tname, T] of Object.entries({ FOODS, RECIPES, TOYS, FINDS, ACCESSORIES, FURNITURE })) for (const [id, it] of Object.entries(T)) if (!isOn(it) && it.img && !hasImg(it.img)) offNoArt.push(`${tname}.${id}`);
if (offNoArt.length) note(`off things with a placeholder or missing picture (allowed while off): ${offNoArt.join(', ')}`);
if (noArt.length) note(`${noArt.length} off cards have no art yet (allowed while off): ${noArt.join(', ')}`);

// ---- 5. one-owner rewards: exactly one source -------------------------------------------------------------------
const sources = {};   // 'toy:plush_gojo' -> ['quest gojo_friend', ...]
const add = (key, from) => (sources[key] ||= []).push(from);
for (const [vid, v] of Object.entries(VISITORS)) for (const [h, sc] of Object.entries(v.hearts || {})) {
  if (sc.reward?.card) add(`card:${sc.reward.card}`, `${vid} heart ${h}`);
  if (sc.reward?.toy) add(`toy:${sc.reward.toy}`, `${vid} heart ${h}`);
}
for (const { q } of quests) { if (q.reward?.toy) add(`toy:${q.reward.toy}`, `quest ${q.id}`); if (q.reward?.card) add(`card:${q.reward.card}`, `quest ${q.id}`); if (q.reward?.recipe) add(`recipe:${q.reward.recipe}`, `quest ${q.id}`); }
for (const [tname, T] of Object.entries(cupTables)) for (const [id, c] of liveEntries(T)) {
  if (c.card) add(`card:${c.card}`, `${tname}.${id} first win`);
  for (const p of c.prize ? (c.prize.acc || c.prize.deco ? [c.prize] : Object.values(c.prize)) : []) { if (p.acc) add(`acc:${p.acc}`, `${tname}.${id}`); if (p.deco) add(`deco:${p.deco}`, `${tname}.${id}`); }
}
add(`card:${CARE_DAYS.card}`, 'seven good care days');
const owned = [
  ...liveEntries(TOYS).filter(([, t]) => t.plush || t.quest).map(([id, t]) => ['toy', id, t]),
  ...liveEntries(CARDS).filter(([, c]) => c.rarity === 'legendary').map(([id, c]) => ['card', id, c]),
  ...liveEntries(RECIPES).filter(([, r]) => r.learn).map(([id, r]) => ['recipe', id, r]),
];
for (const [kind, id, it] of owned) {
  const s = sources[`${kind}:${id}`] || [];
  if (s.length > 1) err(`${kind} "${id}" is a one-owner reward but has ${s.length} sources: ${s.join(', ')}`);
  else if (s.length === 0 && !it.pending) err(`${kind} "${id}" has no source (add one, or mark it \`pending: 'why'\` while it is waiting)`);
  else if (s.length === 0) note(`WAITING ${kind} "${id}" has no source yet: ${it.pending}`);
  else if (it.pending) err(`${kind} "${id}" still says pending but now has a source (${s[0]}): remove \`pending\``);
}
for (const [key, s] of Object.entries(sources)) if ((key.startsWith('acc:') || key.startsWith('deco:')) && s.length > 1) err(`cup prize ${key} is given by ${s.length} cups: ${s.join(', ')}`);
for (const [id, t] of liveEntries(TOYS)) if (t.quest && !t.pending) {
  const q = quests.find((x) => x.q.id === t.quest);
  if (!q) err(`toy ${id} says it comes from quest "${t.quest}", which does not exist`);
  else if (q.q.reward?.toy !== id) err(`toy ${id} says it comes from quest "${t.quest}", but that quest gives ${q.q.reward?.toy || 'no toy'}`);
}

// ---- 6. quests ask only for what can be had ---------------------------------------------------------------------
const NEEDS_KNOWN = ['skill', 'give', 'dig', 'find', 'serve', 'great', 'clean', 'goose', 'craft', 'visit', 'act'];
for (const { vid, q } of quests) {
  if (!NEEDS_KNOWN.some((k) => q.need?.[k] !== undefined)) err(`quest ${q.id} has no need the game knows`);
  for (const k of Object.keys(q.gate || {})) if (!['hearts', 'day', 'hired', 'earned', 'met'].includes(k)) err(`quest ${q.id} has an unknown gate "${k}"`);
  if ((q.gate?.earned || q.need?.serve) && !GUESTS[vid]) err(`quest ${q.id} needs ${vid} at the bakery, who has no guest rule`);
  for (const id of q.need?.order || []) if (!BAKERY.pieces[id]) err(`quest ${q.id} orders "${id}", which is not on the shelf`);
  if (q.gate?.met && !VISITORS[q.gate.met]) err(`quest ${q.id} waits for "${q.gate.met}", who is not a visitor`);
  if (q.need?.act) { if (ACTS[q.need.game]?.who !== vid) err(`quest ${q.id} needs the act "${q.need.game}", which is not ${vid}'s`); if (!(q.need.stars >= 1 && q.need.stars <= 3)) err(`quest ${q.id} needs ${q.need.stars} stars`); if (!q.gate?.earned) err(`quest ${q.id}: an act quest needs gate earned, or the act may still be shut`); }
  if (q.need?.visit && isOn(q)) { if (!ROOMS[q.need.visit]) err(`quest ${q.id} asks to visit "${q.need.visit}", which is not a place`); if (!q.found) err(`quest ${q.id}: a visit quest plays a \`found\` scene`); }
  if (q.reward?.food) point(`quest ${q.id}`, 'food', FOODS, q.reward.food, true);
  if (q.reward?.recipe) { point(`quest ${q.id}`, 'recipe', RECIPES, q.reward.recipe, true); if (!RECIPES[q.reward.recipe]?.learn) err(`quest ${q.id} teaches "${q.reward.recipe}", which needs no learning`); }
}
for (const { q } of quests) if (q.need?.give && !ECONOMY.prices[q.need.give]) err(`quest ${q.id} asks for "${q.need.give}", which the Market does not sell`);
for (const [id, v] of liveEntries(VISITORS)) for (const f of [...(v.likes || [])]) if (FOODS[f] && !ECONOMY.prices[f]) err(`visitor ${id} likes "${f}", which the Market does not sell`);

for (const { q, on } of quests) {
  if (q.after && !MEETINGS[q.after]) err(`quest ${q.id} waits for meeting "${q.after}", which does not exist`);
  if (q.found && !QUEST_SCENES[q.found]) err(`quest ${q.id} plays scene "${q.found}", which does not exist`);
  if (!q.need?.find) continue;
  if (!QUEST_ITEMS[q.need.find]) { err(`quest ${q.id} asks to find "${q.need.find}", which is not in data/questItems.js`); continue; }
  const zones = Object.entries(ZONES).filter(([, z]) => (z.finds?.[q.need.find]?.length || 0) >= q.need.count);
  if (!zones.length) err(`quest ${q.id} needs ${q.need.count} ${q.need.find}, but no zone has that many spots for them`);
  else if (on && !zones.some(([, z]) => isOn(z))) err(`quest ${q.id} (live): the zone its things lie in is off`);
}
for (const [id, item] of Object.entries(QUEST_ITEMS)) if (item.img) art(`quest item ${id}`, item.img);
for (const [id, s] of Object.entries(QUEST_SCENES)) point(`quest scene ${id}`, 'visitor', VISITORS, s.who);

// The "What next?" guide: known rules, and it only ever points at things that are in the game.
const { OPENINGS } = await load('src/data/openings.js');
for (const s of [...NEXT.steps, ...Object.entries(OPENINGS).map(([id, o]) => ({ id: `opening ${id}`, done: o.when, ...o }))]) {
  const from = `next step "${s.id}"`;
  if (s.id === 'quests') continue;   // stands for the running quests
  if (!s.id.startsWith('opening ')) {
    if (!s.short || s.short.length > 32) err(`${from} needs a short line (32 letters at most)`);
    if (s.go && !GO.includes(Object.keys(s.go)[0])) err(`${from}: unknown way "${Object.keys(s.go)[0]}"`);
    if (!s.go && !s.waits) err(`${from} leads nowhere`);
  }
  if (NEXT.steps.filter((x) => x.id === s.id).length > 1) err(`${from} is there twice`);
  if (!s.text || !s.icon || !Object.keys(s.done || {}).length) err(`${from} needs an icon, a text and a "done"`);
  for (const rules of [s.when || {}, s.done || {}]) for (const [k, v] of Object.entries(rules)) {
    if (!WHEN.includes(k)) err(`${from}: unknown rule "${k}"`);
    if (k === 'skill') point(from, 'skill', SKILLS, v.skill);
    if (k === 'met') point(from, 'visitor', VISITORS, v);
    if (k === 'due') point(from, 'meeting', MEETINGS, v);
    if (k === 'open') point(from, 'place', ZONES, v);
    if (k === 'cup') point(from, 'cup', CUPS, v);
    if (k === 'quest' && (VISITORS[v[0]]?.quests || []).filter(isOn).length < v[1]) err(`${from}: ${v[0]} has no ${v[1]} quests`);
    if (k === 'asked' && !quests.some((x) => x.q.id === v && x.on)) err(`${from}: quest "${v}" does not exist or is off`);
  }
}

// ---- 6b. town guests: nobody before they are earned ------------------------------------------------------------
const TOWN = ['town', 'bakery', 'noodle_bar'];
for (const [id, v] of Object.entries(VISITORS)) if (TOWN.includes(v.zone)) err(`visitor ${id} stands in the town by zone: town visitors only come through data/guests.js`);
for (const [id, g] of Object.entries(GUESTS)) {
  const v = VISITORS[id];
  if (!v) { err(`guest "${id}" is not a visitor`); continue; }
}
if (GUESTS_PER_SHIFT !== 2) err('at most 2 visitors may come in one shift');
replaceState(freshState());
for (let day = 1; day <= 30; day++) for (let m = 0; m < 24 * 60; m += 30) {
  state.clock.day = day; state.clock.minutes = m;
  const early = Object.keys(VISITORS).filter((id) => guests.may(id));
  if (early.length) { err(`a fresh save lets ${early.join(', ')} into town`); day = 99; break; }
}
for (const [id, m] of Object.entries(MEETINGS)) if (m.trigger.zone && TOWN.includes(m.trigger.zone) && m.who !== 'pierrot') err(`meeting ${id}: only Pierrot may first appear in town`);

// A line that names another visitor waits until Lara has met them (`needs`), unless the speaker can only be met after them.
// Silent visitors (Pierrot): outside *actions* a line holds picture symbols only, never a word. Their hint and `away` line are narration.
for (const [vid, v] of liveEntries(VISITORS)) {
  if (!v.silent) continue;
  const { away, ...pools } = v.lines;
  if (v.speaks && !v.quests.some((q) => q.id === v.speaks)) err(`visitor ${vid} speaks from "${v.speaks}", which is not their quest`);
  const said = [...Object.values(pools).flat(), ...Object.values(v.hearts || {}).flatMap((h) => h.lines || []), ...(v.quests || []).flatMap((q) => [...q.ask, ...(q.id === v.speaks ? [] : q.done), q.nudge].filter(Boolean)),
    ...Object.values(BANTER[vid] || {}).flat(), ...(MOMENTS[vid]?.lines || []), ...(CIRCUS_SHOW.judge.name === v.name ? [CIRCUS_SHOW.open, CIRCUS_SHOW.round, ...Object.values(CIRCUS_SHOW.after), ...Object.values(CIRCUS_SHOW.verdict)].flat() : [])];
  for (const l of said.map((x) => x.text ?? x)) if (/\p{L}/u.test(l.replace(/\*[^*]*\*|\[[a-z]+\]/g, ''))) err(`silent visitor ${vid} speaks: "${l}"`);
}

const NAMES = { gojo: /\bGojo\b/, mahito: /\bMahito\b/, vox: /\bVox\b/, pierrot: /\bPierrot\b/, smg4: /\bSMG4\b/, pomni: /\bPomni\b/, jax: /\bJax\b/, grinch: /\bGrinch\b/, max: /\bMax\b/ };
for (const id of Object.keys(VISITORS)) if (!NAMES[id]) err(`visitor ${id} has no name pattern in the line-leak check (tools/check_content.mjs)`);
/** Everyone Lara is sure to know once she knows `who`: their meeting partner and whoever their meeting waits for. */
function surely(who, out = new Set([who])) {
  for (const m of Object.values(MEETINGS)) {
    if (m.who !== who && m.also !== who) continue;
    for (const other of [m.who, m.also, m.trigger.friend?.id].filter(Boolean)) if (!out.has(other)) { out.add(other); surely(other, out); }
  }
  return out;
}
function leaks(from, who, lines) {
  for (const line of lines) {
    const text = line.text ?? line, known = surely(who);
    for (const k of [line.needs, line.unless].filter(Boolean)) if (!VISITORS[k]) err(`${from}: a line waits for "${k}", who is not a visitor`);
    for (const [other, re] of Object.entries(NAMES)) if (re.test(text) && !known.has(other) && line.needs !== other) err(`${from} names ${other} before Lara may have met them (write { text, needs: '${other}' }): "${text}"`);
  }
}
for (const [vid, v] of Object.entries(VISITORS)) leaks(`visitor ${vid}`, vid, [...Object.values(v.lines).flat(), ...Object.values(v.hearts || {}).flatMap((h) => h.lines || []), ...(v.quests || []).flatMap((q) => [...q.ask, ...q.done, q.hint, q.nudge].filter(Boolean))]);
// Hello, chat and goodbye by hearts (data/friendLines.js) and the small talks (data/talks.js): enough of them at every stage, real people, moods with a face, three to eight steps, Lara says little, nobody named too early.
{
  const { FRIEND_LINES } = await load('src/data/friendLines.js'), { TALKS } = await load('src/data/talks.js'), { ASIDES } = await load('src/data/groupEvents.js'), { RESIDENTS } = await load('src/data/residents.js');
  for (const [vid] of liveEntries(VISITORS)) for (const [pool, least] of Object.entries(vid === 'max' ? { greet: 2, chat: 4, bye: 1 } : { greet: 3, chat: 8, bye: 2 })) {
    const stages = FRIEND_LINES[vid]?.[pool] || [];
    if (stages.length !== 3 || stages.some((l) => l.length < least)) err(`visitor ${vid} "${pool}": needs ${least} lines for each of the three stages of hearts`);
  }
  const talkers = Object.fromEntries(Object.values(TALKS).map((t) => [t.who, (Object.values(TALKS).filter((x) => x.who === t.who)).length]));
  for (const [vid, v] of liveEntries(VISITORS)) if (!v.loner && vid !== 'max' && !(talkers[vid] >= 3)) err(`visitor ${vid} has fewer than three talks`);
  for (const [id, t] of Object.entries(TALKS)) {
    const from = `talk ${id}`, who = VISITORS[t.who] || RESIDENTS[t.who];
    if (!who) { err(`${from}: nobody is called "${t.who}"`); continue; }
    if (VISITORS[t.who] ? !(t.from >= 0 && t.from <= 10) : !(t.story >= 1)) err(`${from}: from how many hearts (or scenes of the circus story)?`);
    if (t.steps.length < 3 || t.steps.length > 9) err(`${from}: ${t.steps.length} steps, three to nine make a talk`);
    for (const s of t.steps) {
      const text = typeof s === 'string' ? s : s.lara ?? s.does, mood = /^\[(\w+)\]/.exec(text || '')?.[1];
      if (!text) { err(`${from}: a step without words`); continue; }
      if (s.lara && wordCount(s.lara) > 12) err(`${from}: Lara says too much: "${s.lara}"`);
      if (typeof s === 'string') { size(from, s); polite(from, t.who, s); if (mood && !(mood === 'staff' && t.who === 'jester') && !hasImg(`${who.head}_${mood}`)) err(`${from}: ${t.who} has no face "${mood}"`); }
      if (VISITORS[t.who]) leaks(from, t.who, [text]); else for (const [other, re] of Object.entries(NAMES)) if (other !== 'pierrot' && re.test(text)) err(`${from} names ${other}, whom Lara may not know: "${text}"`);
    }
  }
  for (const a of ASIDES) {
    if (new Set(a.map((s) => s.say)).size !== 2) err(`an aside at a get-together is between two of them: "${a[0].lines[0]}"`);
    for (const s of a) for (const l of s.lines) { size('aside', l); polite('aside', s.say, l); if (VISITORS[s.say].silent && /\p{L}/u.test(l.replace(/\*[^*]*\*/g, ''))) err(`aside: silent visitor speaks: "${l}"`); }
  }
}
// The friends' presents: every friend gives one house piece at 4 hearts and one costume at 6, once, with their own words (short, leaking nobody, Pierrot miming).
for (const [vid, v] of liveEntries(VISITORS).filter(([, x]) => !x.loner)) {
  const mine = presents.list.filter((p) => p.who === vid), at = mine.map((p) => `${p.bag} ${p.hearts}`).join(', ');
  if (at !== 'furniture 4, accessories 6') err(`visitor ${vid} gives "${at}", not a house piece at 4 hearts and a costume at 6`);
  for (const p of mine) {
    const said = PRESENTS[vid]?.[p.hearts] || [], from = `present ${p.id}`;
    if (!said.length) err(`${from} has no words in data/presents.js`);
    for (const l of said) { size(from, l); polite(from, vid, l); }
    if (v.silent) for (const l of said) if (!l.text || /\p{L}/u.test(l.text.replace(/\*[^*]*\*/g, ''))) err(`${from}: silent visitor speaks: "${l.text ?? l}"`);
    leaks(from, vid, said);
  }
}
for (const [id, it] of [...Object.entries(FURNITURE), ...Object.entries(ACCESSORIES)]) if (it.unlock?.visitor) point(`present ${id}`, 'visitor', VISITORS, it.unlock.visitor);
// The get-togethers (data/groupEvents.js): known places, pictures and people, a seat for everybody, lines that fit, Pierrot mimes, a line names only friends its step has
// there (`if`), and with ANY three friends at least three bubbles are left in every version.
const EVENT_KEYS = ['say', 'actor', 'move', 'leave', 'mime', 'at'];
for (const [id, e] of liveEntries(GROUP_EVENTS)) {
  const from0 = `get-together ${id}`, live = liveEntries(VISITORS).filter(([, v]) => !v.loner).map(([v]) => v);
  if (!ROOMS[e.place]) err(`${from0}: no place "${e.place}"`);
  if (!(e.hours[0] < e.hours[1])) err(`${from0}: its hours are wrong`);
  if (e.seats.length < live.filter((v) => v !== e.screen).length) err(`${from0}: not enough seats`);
  if (!e.invite || !e.note?.first || !e.note?.again || !e.again.length) err(`${from0}: words or later versions are missing`);
  [e.first, ...e.again].forEach((steps, n) => {
    const from = `${from0} (${n ? `again ${n}` : 'first'})`, said = steps.filter((s) => s.say).flatMap((s) => s.lines);
    for (const s of steps) {
      for (const who of [s.if ?? [], s.unless ?? [], s.over ?? []].flat()) point(from, 'visitor', VISITORS, who);
      for (const k of EVENT_KEYS) if (typeof s[k] === 'string' && s[k] !== 'lara' && !VISITORS[s[k]] && !ACTORS[s[k]]) err(`${from}: nobody is called "${s[k]}"`);
      for (const p of [s.img, s.lay, s.toss].filter(Boolean)) art(from, p);
      if (s.sprite?.actor && !(VISITORS[s.sprite.actor] || ACTORS[s.sprite.actor])?.sprites[s.sprite.name]) err(`${from}: ${s.sprite.actor} has no picture "${s.sprite.name}"`);
      for (const pose of [s.seats, s.everyone].filter(Boolean)) for (const v of live) if (v !== e.screen && !VISITORS[v].sprites[pose]) err(`${from}: ${v} has no picture "${pose}"`);
      if (!s.say) continue;
      for (const l of s.lines) {
        if (typeof l !== 'string') { err(`${from}: lines are plain text here`); continue; }
        size(from, l); polite(from, s.say, l);
        if (VISITORS[s.say]?.silent && /\p{L}/u.test(l.replace(/\*[^*]*\*|\[[a-z]+\]/g, ''))) err(`${from}: silent visitor speaks: "${l}"`);
        for (const [other, re] of Object.entries(NAMES)) if (other !== s.say && re.test(l) && ![s.if ?? []].flat().includes(other)) err(`${from}: names ${other} without \`if: '${other}'\`: "${l}"`);
      }
    }
    for (const a of live) for (const b of live) for (const c of live) if (a < b && b < c) {
      const cast = [a, b, c], left = steps.filter((s) => s.say && [s.say, s.if ?? []].flat().every((w) => cast.includes(w)) && ![s.unless ?? []].flat().some((w) => cast.includes(w)));
      if (left.length < 3) err(`${from}: only ${left.length} bubbles with ${cast.join(', ')}`);
    }
  });
}
// Visits to the house (data/visits.js) and what friends notice (data/notices.js): real rooms, pictures, poses and people, two versions each, lines that fit, nobody named too early,
// Pierrot mimes, Max barks; two lines for every thing a friend can notice.
{
  const LARA = (await load('src/data/lara.js')).POSES;
  const check = (from, who, l, where) => {
    const v = VISITORS[who];
    size(from, l, where); polite(from, who, l);
    if (v.silent && /\p{L}/u.test((l.text ?? l).replace(/\*[^*]*\*/g, ''))) err(`${from}: silent visitor speaks: "${l.text ?? l}"`);
    if (who === 'max' && !DOG.test(l)) err(`${from}: Max only barks: "${l}"`);
    leaks(from, who, [l]);
  };
  for (const [id, lines] of Object.entries((await load('src/data/strolls.js')).WORDS)) for (const l of lines) check(`words on a walk`, id, l, 'walk');   // walks in the park and in town
  for (const [i, chat] of (await load('src/data/strolls.js')).CHATS.entries()) for (const [who, l] of chat) check(`chat ${i + 1}`, who, chat.reduce((t, [other]) => (other === who ? t : t.replaceAll(VISITORS[other].name, 'friend')), l), 'walk');   // they may name each other: both are there
  for (const [id, d] of liveEntries(VISITS)) {
    point(`visit ${id}`, 'visitor', VISITORS, id);
    if (!ROOMS[d.room]?.floor || !WAYS_IN[d.room]) err(`visit ${id}: no way into the room "${d.room}"`);
    if (d.versions.length < 2) err(`visit ${id}: fewer than two versions`);
    for (const l of [d.knock, d.later]) check(`visit ${id}, at the door`, id, l);
    for (const v of d.versions) {
      const from = `visit ${v.id}`, room = ROOMS[d.room], cast = v.cast.map((c) => c.who), first = cast[0];
      const say = (who, l) => { if (who === 'tv') size(from, l); else if (!cast.includes(who)) err(`${from}: ${who} speaks but is not there`); else check(from, who, l); };
      for (const c of v.cast) if (!VISITORS[c.who]?.sprites[c.sprite]) err(`${from}: ${c.who} has no picture "${c.sprite}"`);
      for (const [p, look] of Object.entries(v.state || {})) if (!room.painted?.[p]?.looks?.[look] && p !== 'tv') err(`${from}: ${p} has no look "${look}"`);
      if (!v.note || !v.join?.length || !(v.idle?.length >= 3 || v.tour?.length >= 3) || v.thing.taps.length < 3) err(`${from}: something is missing (diary line, join, three idle lines, three taps)`);
      if (v.thing.img) art(from, v.thing.img); else if (!room.painted?.[v.thing.painted]) err(`${from}: nothing painted is called "${v.thing.painted}"`);
      for (const s of [...v.hello, ...v.thing.taps.flat(), ...v.bye]) {
        if (s.fx) art(from, `fx/${s.fx}`);
        if (s.thing?.img) art(from, s.thing.img);
        if (s.pose && !VISITORS[s.say]?.sprites[s.pose] && !['liked', 'laugh', 'bye', 'play', 'talk', 'sleepy', 'disliked'].includes(s.pose)) err(`${from}: ${s.say} has no picture "${s.pose}"`);
        if (s.lara && !LARA[s.lara]) err(`${from}: Lara has no pose "${s.lara}"`);
        if (s.say) say(s.say, s.line); else if (s.line && wordCount(s.line) > 8) err(`${from}: Lara says too much: "${s.line}"`);
      }
      for (const s of v.join) if (!LARA[s.pose]) err(`${from}: Lara has no pose "${s.pose}"`);
      for (const l of v.idle || []) say(l.who || first, l.who ? l.line : l);
      for (const t of [...(v.tour || []), ...(v.way ? [v.way] : [])]) { if (!VISITORS[first].sprites[t.sprite]) err(`${from}: ${first} has no picture "${t.sprite}"`); say(first, t.line); for (const l of t.idle || []) say(first, l); }
    }
  }
  for (const [id, v] of liveEntries(VISITORS)) for (const k of [...(v.loner ? [] : ['placed', 'worn']), 'trick', 'cup', 'dirty']) {
    const lines = NOTICES[id]?.[k] || [];
    if (lines.length !== 2) err(`${id} notices "${k}" with ${lines.length} lines, not two`);
    for (const l of lines) check(`${id} notices ${k}`, id, l);
  }
}
// The Present Job (data/presentJob.js): a job for every friend who can have one, scenes that work for any three of them, lines that fit and leak nobody, Pierrot mimes, pictures exist.
{
  const who = liveEntries(VISITORS).filter(([, v]) => !v.loner).map(([v]) => v), J = JOB;
  for (const id of who) if (!J.JOBS[id]) err(`the Present Job has nothing for ${id}`);
  for (const id of Object.keys(J.JOBS)) point('the Present Job', 'visitor', VISITORS, id);
  if (J.PROUD.length < who.length) err('the Present Job: the Grinch runs out of proud lines');
  const scenes = [...Object.entries(J.JOBS).map(([id, j]) => [`job ${id}`, id, j.gag]), ['job turn', 'grinch', [...J.TURN.start, ...J.TURN.count, ...J.TURN.end]], ['job home', 'grinch', [...J.HOME.start, ...J.HOME.drop, ...J.HOME.baker, ...J.HOME.gifts]], ['job hired', 'grinch', MEETINGS.grinch_job.steps]];
  for (const [from, main, steps] of scenes) {
    for (const s of steps) {
      for (const n of [s.actor, s.say, s.sprite?.actor, s.leave, s.move, s.mime, s.bag, s.hand].filter(Boolean)) if (!VISITORS[n] && !ACTORS[n]) err(`${from}: nobody is called "${n}"`);
      for (const [n, pic] of [[s.actor, s.actor && s.sprite], [s.sprite?.actor, s.sprite?.name]]) if (n && pic && !(VISITORS[n] || ACTORS[n]).sprites[pic]) err(`${from}: ${n} has no picture "${pic}"`);
      if (s.fx) art(from, `fx/${s.fx}`);
      if (s.lay || (s.img && s.img !== 'toy')) art(from, s.lay || s.img);
      for (const l of s.say ? s.lines : []) {
        size(from, l); polite(from, s.say, l);
        if (VISITORS[s.say].silent && /\p{L}/u.test(clean(l).replace(/\*[^*]*\*/g, ''))) err(`${from}: silent visitor speaks: "${clean(l)}"`);
        if (s.say === 'max' && !DOG.test(l.text ?? l)) err(`${from}: Max only barks: "${l}"`);
      }
    }
    for (const n of [main, 'grinch', 'max']) leaks(from, n, steps.filter((s) => s.say === n).flatMap((s) => s.lines));
  }
  for (const [id, j] of Object.entries(J.JOBS)) { leaks(`job ${id} back`, id, [j.back]); size(`job ${id}, its last line`, j.back); }
  leaks('job proud lines', 'grinch', J.PROUD);
  for (const l of J.PROUD) size('job, proud line', l);
}
// The scenes of the close-friend update (data/closeScenes.js, data/bigScenes.js): everyone in them exists and has the picture, spoken lines fit and leak nobody,
// Pierrot only mimes in `text`, and nobody has more than one scene per heart step.
const { SCENES: TWISTS, BEATS } = await load('src/data/questTwists.js'), { allSteps, spoken } = await load('src/core/sceneSteps.js');
const MOMENTS_AT_CRACKS = Object.entries(BEATS).flatMap(([q, b]) => [1, 2].map((n) => [`${q} ${n}`, { who: b.who, steps: b[n]([450, 1240]) }]));
for (const q of Object.keys(BEATS)) { const own = Object.values(VISITORS).flatMap((v) => v.quests || []).find((x) => x.id === q); if (!own?.beats || own.need.dig !== 2) err(`BEATS ${q}: no such digging quest with "beats"`); }
for (const v of Object.values(VISITORS)) for (const q of v.quests || []) if (q.beats && !BEATS[q.id]) err(`quest ${q.id} has "beats", but data/questTwists.js has none`);
for (const [id, s] of Object.entries(TWISTS)) for (const p of s.places) point(`scene ${id}`, 'place', ROOMS, p, true);
for (const [id, s] of [...Object.entries(CLOSE_SCENES), ...Object.entries(TWISTS), ...MOMENTS_AT_CRACKS, ...Object.entries(BIG_SCENES)]) {
  const from = `scene ${id}`, there = new Set(), cast = [];
  point(from, 'visitor', VISITORS, s.who);
  for (const step of allSteps(s.steps)) {
    if (step.rock) there.add(step.rock);
    if (step.bait) { there.add('bait'); if (step.string) there.add('line'); }
    if (step.with) there.add('lure');
    if (step.actor) { cast.push(step.actor); there.add(step.as || step.actor); const sp = (VISITORS[step.actor] || ACTORS[step.actor])?.sprites; if (!sp) err(`${from}: nobody is called "${step.actor}"`); else if (step.sprite && !sp[step.sprite]) err(`${from}: ${step.actor} has no picture "${step.sprite}"`); }
    if (step.sprite?.actor) { if (!there.has(step.sprite.actor)) err(`${from}: ${step.sprite.actor} changes picture before appearing`); if (!VISITORS[step.sprite.actor]?.sprites[step.sprite.name]) err(`${from}: ${step.sprite.actor} has no picture "${step.sprite.name}"`); }
    for (const who of [step.move, step.leave, step.mime, step.tumble, step.twirl, ...(step.over || [])].filter(Boolean)) if (!there.has(who)) err(`${from}: ${who} is not there yet`);
    for (const who of [step.eyes, step.squeeze, step.bring, step.stride, step.lie, step.on, step.dizzy, step.cover, step.by, step.thing, step.blink, step.lead, ...(step.shove || [])].filter((w) => w && w !== 'lara')) if (!there.has(who)) err(`${from}: ${who} is not there yet`);
    if (['hold', 'breaths', 'quiet', 'taps', 'either', 'dash', 'shove', 'mounds', 'bait', 'tiptoe', 'blink', 'trail', 'tug', 'offer'].some((k) => k in step) && !step.tip) err(`${from}: a game without its tip line`);
    if (step.toss) art(from, step.toss);
    if (step.fx) art(from, `fx/${step.fx}`);
    for (const pic of [step.img, ...(step.with || []).map((w) => w.img)].filter(Boolean)) art(from, pic);
    for (const { who, lines } of spoken(step)) for (const l of lines) {
      size(from, l); polite(from, who, l);
      if (VISITORS[who]?.silent && /\p{L}/u.test((l.text ?? l).replace(/\*[^*]*\*|\[[a-z]+\]/g, ''))) err(`${from}: silent visitor speaks: "${l.text ?? l}"`);
    }
  }
  for (const who of new Set([s.who, ...cast.filter((c) => VISITORS[c])])) leaks(from, who, allSteps(s.steps).flatMap(spoken).filter((x) => x.who === who).flatMap((x) => x.lines));
}
for (const [id, s] of Object.entries(BIG_SCENES)) {
  if (![8, 10].includes(s.hearts) || !(ECONOMY.stories[s.hearts] > 0)) err(`big scene ${id}: hearts must be 8 or 10, with coins in ECONOMY.stories`);
  if (Object.values(BIG_SCENES).filter((x) => x.who === s.who && x.hearts === s.hearts).length > 1) err(`big scene ${id}: ${s.who} has two scenes at ${s.hearts} hearts`);
  if (s.place && !ROOMS[s.place]) err(`big scene ${id}: "${s.place}" is not a place`);
  if (!s.title || !s.note) err(`big scene ${id} needs a title and a diary note`);
  const bubbles = s.steps.flatMap((x) => (x.say ? x.lines : [])).length;
  if (bubbles > (s.hearts === 8 ? 4 : 6)) err(`big scene ${id}: ${bubbles} bubbles are too many`);
}

// The friends and each other (data/crossScenes.js): lines that fit, Pierrot mimes and Max barks; they may name whoever is in the scene. People and pictures: tools/test_crossover.mjs.
for (const [id, s] of Object.entries((await load('src/data/crossScenes.js')).CROSS_SCENES)) {
  const from = `scene ${id}`, cast = [...s.here, ...s.over], said = s.steps.filter((x) => x.say);
  point(from, 'place', ROOMS, s.place, true);
  for (const { say: who, lines } of said) for (const l of lines) {
    size(from, l); polite(from, who, l);
    if (VISITORS[who]?.silent && /\p{L}/u.test(l.replace(/\*[^*]*\*|\[[a-z]+\]/g, ''))) err(`${from}: silent visitor speaks: "${l}"`);
    if (who === 'max' && !DOG.test(l)) err(`${from}: Max only barks: "${l}"`);
    if (VISITORS[who]) leaks(from, who, [cast.reduce((t, other) => (other === who ? t : t.replaceAll(VISITORS[other].name, 'friend')), l)]);
  }
  if (wordCount(s.note[1]) > 30) err(`${from}: its diary page is too long`);
}

// SMG4's Blooper reel: her own pictures, short captions without friends' names, and only memories the game keeps.
const KEPT = [...readFileSync(new URL('../src/systems/memories.js', import.meta.url), 'utf8').matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
for (const [id, b] of Object.entries(BLOOPERS)) {
  art(`blooper ${id}`, b.img);
  size(`blooper ${id}`, b.text, 'stage');
  for (const d of b.did || []) if (!KEPT.includes(d)) err(`blooper ${id}: "${d}" is not a memory the game keeps`);
  leaks(`blooper ${id}`, 'smg4', [b.text]);
}
for (const [id, p] of Object.entries(PLAY_GAMES)) if (p.place) { point(`play game ${id}`, 'place', ZONES, p.place.zone, true); art(`play game ${id}`, p.place.back || p.place.picture); size(`play game ${id}`, p.place.words); }
for (const [vid, v] of Object.entries(VISITORS)) if (v.den) { point(`visitor ${vid}`, 'den', ZONES, v.den.zone, true); const o = ZONES[v.den.zone]?.opens, way = o?.place ? ZONES[o.place]?.opens : o; if (way && !way.quest && !way.asked && !way.friend) err(`visitor ${vid}: their own place must open with a quest or a friendship`); if (!v.den.spot && !ZONES[v.den.zone]?.stroll) err(`visitor ${vid}: no spot in their own place, and nobody walks about there`); }
for (const [zid, z] of Object.entries(ZONES)) for (const want of [z.opens?.quest, z.opens?.asked].filter(Boolean)) if (!Object.values(VISITORS).some((v) => v.quests?.some((q) => q.id === want))) err(`zone ${zid} opens with "${want}", which is no quest`);
for (const [zid, z] of Object.entries(ROOMS)) { if (z.ambient?.snow && !ZONES[zid]) err(`${zid}: it never snows indoors`); for (const w of z.walls || []) art(`room ${zid} wall`, w.img); }
// The friends' own games (data/playGames.js): known mechanics, pictures, short lines that leak nobody, an ending for every result.
for (const [vid, v] of liveEntries(VISITORS)) if (v.play && v.play.kind !== 'orb' && PLAY_GAMES[v.play.kind]?.who !== vid) err(`visitor ${vid} plays "${v.play.kind}", which is not their game`);
for (const [id, p] of Object.entries(PLAY_GAMES)) {
  const from = `play game ${id}`, stage = p.game?.stage, said = [...Object.values(p.lines || {}).flat(), ...(p.ends ? p.ends.map((e) => e.last) : Object.values(p.last))];
  if (!p.game && !p.ends) err(`${from}: neither a game nor scenes`);
  for (const s of p.ends?.flatMap((e) => e.steps) || []) { if (s.img) art(from, s.img); for (const n of [s.actor, s.say, s.chase, s.tug, s.leave].filter(Boolean)) if (!VISITORS[n] && !ACTORS[n]) err(`${from}: nobody is called "${n}"`); }
  for (const s of p.game?.steps || []) for (const n of [s.needs, s.unless].filter(Boolean)) point(from, 'visitor', VISITORS, n);
  for (const k of ['back', 'picture']) if (stage?.[k]) art(from, stage[k]);
  if (stage) for (const k of ['rest', 'hit', 'miss']) if (!VISITORS[p.who].sprites[stage.guest[k]]) err(`${from}: ${p.who} has no picture "${stage.guest[k]}"`);
  if (!p.ends && ![1, 2, 3].every((n) => p.last[n])) err(`${from}: needs a last word for 1, 2 and 3 stars`);
  for (const l of said) size(from, l);
  for (const l of Object.values(p.lines || {}).flat()) size(from, l, 'stage');
  for (const pool of ['playStart', 'playAgain']) if (!VISITORS[p.who].lines[pool]?.length) err(`visitor ${p.who} has a game but no "${pool}" line`);
  leaks(from, p.who, said);
}
// Circus acts: a friend with a guest rule, known mechanics and cheats, all pictures there, short lines that name nobody she may not know.
for (const [id, act] of Object.entries(ACTS)) {
  const from = `act ${id}`, { stage, steps } = act.game;
  point(from, 'visitor', VISITORS, act.who);
  if (!GUESTS[act.who]) err(`${from}: ${act.who} has no guest rule, so it can never open`);
  if (act.levels.length !== 3) err(`${from} needs three levels`);
  for (const key of [stage.picture, ...steps.flatMap((s) => s.odd || [])]) { const [g, n] = key.split('/'); if (!manifest[g]?.[n]) err(`${from}: picture ${key} is missing`); }
  for (const s of steps) {
    if (!['juggle', 'hats'].includes(s.mechanic)) err(`${from}: unknown mechanic "${s.mechanic}"`);
    for (const k of s.cheats || []) if (!['fake', 'point', 'duck', 'sneak'].includes(k)) err(`${from}: unknown cheat "${k}"`); else if (k !== 'point' && !act.lines[k]) err(`${from}: no lines for the cheat "${k}"`);
  }
  for (const pool of ['start', 'end1', 'end2', 'end3']) if (!(act.lines[pool]?.length > 1)) err(`${from}: needs at least two "${pool}" lines`);
  const said = Object.values(act.lines).flat();
  for (const l of said) size(from, l, 'stage');
  leaks(from, act.who, said);
}
for (const [vid, pools] of Object.entries(BANTER)) leaks(`banter ${vid}`, vid, Object.values(pools).flat());
for (const [cid, m] of Object.entries(MOMENTS)) if (VISITORS[cid]) leaks(`card moment ${cid}`, cid, m.lines || []);

// ---- the town's shops (docs/TOWN_PLAN.md §6) --------------------------------------------------------------------
if (!GUESTS[CRAFTER]) err(`the reshaping bench belongs to "${CRAFTER}", who has no guest rule`);
for (const [id, needs] of Object.entries(CRAFTS)) {
  const a = ACCESSORIES[id];
  if (!a?.made || !(a.price > 0)) err(`reshaping recipe "${id}" needs an accessory with made: true and a price`);
  for (const f of Object.keys(needs)) if (!FINDS[f]?.uses.includes('craft')) err(`reshaping ${id} uses "${f}", which is not a find with use 'craft'`);
}
for (const [id, a] of liveEntries(ACCESSORIES)) {
  if (a.made && !CRAFTS[id]) err(`accessory ${id} says it is reshaped, but has no recipe`);
  if (a.stock && a.stock !== 'bow' && !(GUESTS[a.stock] && SHOP_TEXT.racks[a.stock])) err(`accessory ${id} is on the rack of "${a.stock}", who has no guest rule or rack words`);
}
for (const [id, it] of [...liveEntries(ACCESSORIES), ...liveEntries(TOYS), ...liveEntries(FURNITURE)].filter(([, it]) => it.stock || it.unlock?.shop)) {
  if (!((it.unlock?.shop ?? it.price) > 0)) err(`shop item ${id} has no price`);
  if (sources[`acc:${id}`] || sources[`deco:${id}`] || sources[`toy:${id}`]) err(`shop item ${id} is also a prize or reward: prizes are never sold`);
  if (it.empty && !hasImg(it.empty)) err(`shop item ${id}: missing its empty picture`);
}
for (const [id, f] of liveEntries(FINDS)) {
  const price = ECONOMY.shops.sell[id];
  if (f.uses.includes('sell') !== price > 0) err(`find ${id}: 'sell' use and a price in ECONOMY.shops.sell must go together`);
}

// ---- 7. no shared ids -------------------------------------------------------------------------------------------
const seen = {};
for (const [tname, T] of Object.entries({ FOODS, RECIPES, TOYS, FINDS, ACCESSORIES, FURNITURE })) for (const id of Object.keys(T)) { (seen[id] ||= []).push(tname); }
for (const [id, t] of Object.entries(seen)) if (t.length > 1) err(`id "${id}" is used by more than one item table: ${t.join(', ')}`);
const qs = {}; for (const [vid, v] of Object.entries(VISITORS)) for (const q of v.quests || []) (qs[q.id] ||= []).push(vid);
for (const [id, v] of Object.entries(qs)) if (v.length > 1) err(`quest id "${id}" appears ${v.length} times (${v.join(', ')})`);
const names = {}; for (const [id, c] of Object.entries(CARDS)) (names[c.name] ||= []).push(id);
for (const [n, ids] of Object.entries(names)) if (ids.length > 1) err(`card name "${n}" is on more than one card: ${ids.join(', ')}`);

// ---- 8. duels: decks are legal, and the engine knows every effect, target and word -------------------------------
for (const [name, d] of [...Object.entries(TEST_DUEL.decks), ...Object.entries(TEST_DUEL.foes)]) {
  if (d.level) { art(`duel opponent ${name}`, d.img); if (!LEVELS[d.level]) err(`duel opponent ${name} has unknown level "${d.level}"`); if (!POWERS[d.power]) err(`duel opponent ${name} has unknown hero power "${d.power}"`); }
  if (d.cards.length !== RULES.deck) err(`duel deck ${name} has ${d.cards.length} cards, not ${RULES.deck}`);
  for (const id of new Set(d.cards)) { point(`duel deck ${name}`, 'card', CARDS, id); if (CARDS[id] && d.cards.filter((x) => x === id).length > RARITY[CARDS[id].rarity].limit) err(`duel deck ${name} has too many "${id}"`); }
}
if (!MATS.quilt?.free) err('the pillow quilt mat ("quilt") must exist and be free: it is what every save starts with');
for (const [id, m] of Object.entries(MATS)) {
  art(`table mat ${id}`, m.img); art(`table mat ${id} preview`, m.thumb);
  if (!m.free && !m.win?.length) err(`table mat ${id} is not free and nobody's defeat wins it`);
  for (const v of m.win || []) point(`table mat ${id}`, 'visitor', VISITORS, v);
}
for (const [id, key] of Object.entries(ICONS)) art(`duel icon ${id}`, key);
for (const [mark, id] of Object.entries(MARKS)) if (!ICONS[id]) err(`duel mark ${mark} points at icon "${id}", which does not exist`);
// the visitors as opponents: every live one has a deck and all their banter, and nobody talks too long for a bubble
const legal = (from, list, size) => {
  if (list.length !== size) err(`${from} has ${list.length} cards, not ${size}`);
  for (const id of new Set(list)) { point(from, 'card', CARDS, id); if (CARDS[id] && list.filter((x) => x === id).length > RARITY[CARDS[id].rarity].limit) err(`${from} has too many "${id}"`); }
};
for (const [id] of liveEntries(VISITORS)) { if (!FOES[id] && !Object.values(FOES).some((f) => f.pal === id)) err(`visitor ${id} has no deck in data/duelFoes.js`); if (!BANTER[id]) err(`visitor ${id} has no lines in data/banter.js`); }
for (const [id, f] of Object.entries(FOES)) { point('data/duelFoes.js', 'visitor', VISITORS, id); legal(`${id}'s battle deck`, f.cards, RULES.deck); if (!POWERS[f.power]) err(`${id}'s battle deck has unknown hero power "${f.power}"`); if (CARDS[id] && !f.cards.includes(id)) err(`${id}'s battle deck lacks their own card`); }
for (const [id, f] of Object.entries(FOES)) {
  const fits = [(c) => c.rarity === 'common', (c) => c.rarity === 'rare', (c) => c.rarity === 'epic' || (c.type === 'gift' && !c.shop)];   // step 3: an Epic or a world's famous thing
  if (f.prizes?.length !== STEPS.length) err(`${id} needs three cards to choose from for each of the ${STEPS.length} battle steps (prizes in data/duelFoes.js)`);
  for (const [i, ids] of (f.prizes || []).entries()) {
    if (new Set(ids).size !== 3) err(`${id}'s prizes for step ${i + 1} must be three different cards`);
    for (const c of ids) { point(`${id}'s prizes`, 'card', CARDS, c); if (CARDS[c] && !fits[Math.min(i, 2)](CARDS[c])) err(`${id}'s prize "${c}" does not fit step ${i + 1}`); }
    if (!ids.some((c) => f.cards.includes(c)) && i < 1) err(`none of ${id}'s prizes for step ${i + 1} is in their own deck`);
  }
}
for (const [id, f] of Object.entries(FOES)) if (f.pal) { point(`${id}'s battle`, 'visitor', VISITORS, f.pal); if (FOES[f.pal]) err(`${f.pal} fights beside ${id} and may not have a deck too`); if (!f.cards.includes(f.pal)) err(`${id}'s battle deck lacks ${f.pal}'s card`); }
for (const l of [...Object.values(BANTER.max), ...Object.entries(VISITORS.max.lines).filter(([k]) => k !== 'away').map(([, l]) => l)].flat().concat(Object.values(VISITORS.max.hearts).flatMap((h) => h.lines))) if (!DOG.test(l.text ?? l)) err(`Max only barks: "${l.text ?? l}"`);
if (CARD_CUP.ranks.length !== STEPS.length) err('the Card Cup needs one rank per battle step');
for (const r of CARD_CUP.ranks) { art(`Card Cup ${r.id}`, r.trophy); if (!STEPS[r.step]) err(`Card Cup ${r.id}: no battle step ${r.step}`); }
for (const [kind, lines] of Object.entries(CARD_CUP.says)) for (const l of lines) { size(`Card Cup, ${kind}`, l, 'battle'); if (!l.startsWith('*')) err(`Card Cup, ${kind}: Pierrot mimes (*…*): "${l}"`); }
// The binder: every live card on exactly one page, and everybody can get every card (a new game, before anything is known).
const { liveIds } = await load('src/core/content.js'), { CARD_PAGES } = await load('src/data/cardPages.js'), { lostCards, waysTo } = await load('src/systems/cardWays.js');
for (const id of liveIds(CARDS)) { const n = Object.values(CARD_PAGES).filter((p) => p.cards.includes(id)).length; if (n !== 1) err(`card "${id}" is on ${n} pages of the binder (data/cardPages.js)`); }
for (const [id, p] of Object.entries(CARD_PAGES)) for (const c of p.cards) if (!CARDS[c]) err(`binder page "${id}": no card "${c}"`);
for (const id of lostCards()) err(`card "${id}" can't be got anywhere`);
for (const id of liveIds(CARDS)) for (const [who, v] of Object.entries(VISITORS)) for (const w of waysTo(id)) if (`${w.short} ${w.long}`.includes(v.name) && !w.long.includes('hasn’t met yet')) err(`how to get "${id}" names ${v.name} before Lara has met them`);
const KNOWN_RULES = ['dodge', 'mix', 'loud', 'cheaper', 'steal', 'takeTwo', 'noHeal', ...Object.keys(RULES)];
for (const id of Object.keys(FOES)) {
  const r = FRIEND_RULES[id];
  if (!r?.name || !r.icon || !r.text || !r.say) { err(`${id} has no Friend's rule for the last battle step (data/friendRules.js)`); continue; }
  for (const k of Object.keys(r.rules)) if (!KNOWN_RULES.includes(k)) err(`${id}'s rule uses "${k}", which the battle engine does not know`);
  size(`${id}'s rule line`, r.say, 'battle'); polite(`${id}'s rule line`, id, r.say);
  if (FOES[id].ruleCards) legal(`${id}'s deck for Friend's rules`, FOES[id].ruleCards, RULES.deck);
}
for (const s of [...STEPS, LESSON]) if (!LEVELS[s.level]) err(`battle step has unknown level "${s.level}"`);
legal('the lesson deck lent to Lara', LESSON.deck, RULES.deck); legal('Gojo’s lesson deck', LESSON.cards, LESSON.cards.length);
for (const t of ['start', 'picked', 'placed', 'hurt', 'late', ...LESSON.order]) if (!LESSON.tips[t]) err(`Gojo's lesson has no tip "${t}"`);
for (const [id, pools] of Object.entries(BANTER)) for (const moment of Object.keys(BANTER_RULES.mood)) {
  const min = BANTER_RULES.once.includes(moment) ? 2 : 3;
  if (!(pools[moment]?.length >= min)) err(`banter ${id}.${moment} needs at least ${min} lines`);
  for (const line of pools[moment] || []) { size(`banter ${id}.${moment}`, line, 'battle'); polite(`banter ${id}.${moment}`, id, line); }
}
const checkEffects = (from, effects = []) => { for (const e of effects) {
  const k = KINDS[e.kind];
  if (!k) err(`${from}: the duel engine does not know the effect "${e.kind}"`);
  else if (!k.free && !TARGETS[e.target]) err(`${from}: the duel engine does not know the target "${e.target}"`);
  if (!['onPlay', 'startTurn', 'whileInPlay'].includes(e.when)) err(`${from}: unknown moment "${e.when}"`);
} };
for (const [id, p] of Object.entries(POWERS)) { checkEffects(`hero power ${id}`, p.effects); art(`hero power ${id}`, p.img); }
for (const [id, c] of Object.entries(CARDS)) {
  checkEffects(`card ${id}`, c.effects);
  for (const w of c.keywords || []) if (!WORDS[w]) err(`card ${id}: the word "${w}" is not in data/duels.js WORDS`);
  if (isOn(c) && c.cost > RULES.stars) err(`card ${id} costs ${c.cost} Stars, but nobody ever has more than ${RULES.stars}`);
  if (c.keywords?.includes('Duo') && CARDS[c.duo]?.duo !== id) err(`card ${id} is a Duo, but its partner "${c.duo}" does not point back`);
  if (c.type !== 'friend' && !c.effects?.length) err(`card ${id} is a ${c.type} without an effect`);
}

// ---- 8b. card moments, reveals and Friend Packs -------------------------------------------------------------------
const looks = {};
const bitArt = (from, m) => { if (m.sheet) art(from, `fx/${m.sheet}`); for (const b of [m.bits, m.fall, ...(m.bursts || [])].filter(Boolean)) { for (const p of b[0]) if (p.includes('/')) art(from, p); } };
for (const [id, c] of Object.entries(CARDS)) {
  const m = MOMENTS[id], from = `card moment ${id}`;
  if (!m) { if (c.type !== 'move') err(`${from}: every friend and gift needs an entry in data/cardMoments.js`); continue; }
  bitArt(from, m);
  if ((m.bits?.[1] || 0) > 8) err(`${from}: at most 8 flying things (light for the Wave 10)`);
  if (c.type !== 'friend') continue;
  if (!m.enter || !(m.lines?.length >= 2)) err(`${from} needs \`enter\` and at least 2 lines`);
  for (const l of m.lines || []) if (l.length > LINE_MAX) err(`${from}: line is ${l.length} letters, ${LINE_MAX} is the most: "${l}"`);
  (looks[JSON.stringify([m.enter, m.sheet, m.bits?.[0], m.bits?.[2]])] ||= []).push(id);
}
for (const ids of Object.values(looks)) if (ids.length > 1) err(`these friends have the same effect: ${ids.join(', ')}`);
for (const id of Object.keys(MOMENTS)) if (!CARDS[id]) err(`card moment "${id}" belongs to no card`);
bitArt('blocked hit', BLOCK_MOMENT);
for (const r of Object.keys(RARITY)) { if (!REVEAL[r]) err(`rarity ${r} has no reveal in data/reveals.js`); else bitArt(`reveal ${r}`, { bursts: REVEAL[r].bits, fall: REVEAL[r].fall }); }
art('Friend Pack', PACK.closed); art('Friend Pack', PACK.open);
for (const id of packs.stock()) { const c = CARDS[id]; if (!['common', 'rare'].includes(c.rarity) || c.wave !== 1) err(`card ${id} is for sale: only Commons and Rares that dig spots know too`); }
for (const r of ['common', 'rare']) if (!(ECONOMY.packs.odds[r] > 0) || !packs.stock().some((id) => CARDS[id].rarity === r)) err(`Friend Packs need ${r} cards and odds for them`);

// ---- her jobs in town (docs/TOWN_PLAN.md §5, §8): pictures, stars that can be had, customers with short lines, a visitor only with a guest rule -------
for (const [n, s] of STARS.entries()) {
  if (s.need.skill && !SKILLS[s.need.skill.skill]) err(`bakery star ${n + 1}: unknown skill`);
  if (s.need.cup && !CUPS[s.need.cup]) err(`bakery star ${n + 1}: unknown cup`);
}
for (const k of ['pay', 'customers', 'points']) if (ECONOMY.bakery[k].length !== STARS.length) err(`ECONOMY.bakery.${k} needs ${STARS.length} numbers`);
if (!FINDS[BERRY]?.uses?.includes('cook')) err(`the wild berry (${BERRY}) can not be cooked with`);
for (const [who] of Object.entries(FOLK)) {
  if (VISITORS[who]) err(`townsfolk ${who} is a visitor: visitors only come through data/guests.js`);
  for (const m of ['waiting', 'happy', 'grumpy']) art(`townsfolk ${who} ${m}`, `townsfolk/${who}_${m}`);
}
for (const job of [BAKERY, NOODLE_BAR]) {
  const at = job.id, P = job.pieces;
  for (const [id, p] of Object.entries(P)) {
    art(`${at} piece ${id}`, p.img);
    if (!['base', 'topping', 'extra'].includes(p.kind) || !(p.star >= 1 && p.star <= STARS.length)) err(`${at} piece ${id}: kind or star is wrong`);
    if (!SYMBOLS[id]) err(`${at} piece ${id} has no symbol for Pierrot to mime (data/regulars.js)`);
  }
  for (const kind of ['base', 'topping']) if (Object.values(P).filter((p) => p.kind === kind && p.star === 1).length < 2) err(`the first ${at} shift needs two of kind ${kind}`);
  if (P[job.cheapest]?.kind !== 'base') err(`${at}: cheapest "${job.cheapest}" is not a base`);
  if (new Set(job.touches.map((t) => t.step.mechanic)).size < 2) err(`${at} needs two different touches`);
  for (const k of ['sold', 'shut', 'asleep', 'tired', 'first', 'sign']) if (!job.notes[k]?.length) err(`${at}: B. has no note "${k}"`);
  for (const who of [...Object.keys(FOLK), ...Object.keys(GUESTS)]) if (!job.lines[who]) err(`${who} may come to ${at} but has no lines there`);
  for (const [who, f] of Object.entries(job.lines)) {
    const lines = ['order', 'happy', 'wrong', ...(FOLK[who] ? ['hello'] : [])].flatMap((k) => { if (!f[k]?.length) err(`${at} customer ${who} has no "${k}" line`); return f[k] || []; });
    if (f.joke) { lines.push(f.joke); if (!['in', 'out'].includes(f.jokeAt)) err(`${at} customer ${who}: the joke needs jokeAt 'in' or 'out'`); }
    for (const l of lines) { size(`${at} customer ${who}`, l, 'shift'); polite(`${at} customer ${who}`, who, l); }
    if (FOLK[who]?.extra && P[FOLK[who].extra]?.kind !== 'extra') err(`townsfolk ${who}: ${at} has no extra ${FOLK[who].extra}`);
    if (!FOLK[who] && (!GUESTS[who] || !VISITORS[who])) err(`${at} lines for ${who}, who has no guest rule`);
    if (VISITORS[who]?.silent) for (const l of lines) if (/\p{L}/u.test(l.replace(/\*[^*]*\*/g, ''))) err(`silent visitor ${who} speaks in ${at}: "${l}"`);
    leaks(`${at} customer ${who}`, who, lines);
  }
}

// ---- the two who run the circus (data/residents.js, residentLines.js, circusMoments.js, circusStory.js): lines that fit, faces and pictures that exist, Pierrot has words only where nobody else is, the Ticket
// Master never swears, nobody is named too early, and they stand on the screen, on no sign, thing or friend.
{
  const { RESIDENTS, GUESTS: OVER, personOf } = await load('src/data/residents.js'), { RESIDENT_LINES, CHAT, NOTES, PUNCH, PUNCH_AGAIN } = await load('src/data/residentLines.js');
  const { MOMENTS: LITTLE, JEALOUS, SOOTHED, TEASING, WORK } = await load('src/data/circusMoments.js'), { STORY, POSTERS } = await load('src/data/circusStory.js'), { IFS, partsOf } = await load('src/systems/residents.js');
  const tag = /^\[([a-z]+)\]\s*/, known = new Set(['pierrot', ...Object.keys(RESIDENTS)]);
  /** One thing somebody says: alone = nobody of the circus hears it. */
  const line = (from, who, l, { alone = false, met = [] } = {}) => {
    const mood = tag.exec(l)?.[1], text = l.replace(tag, '');
    size(from, l); polite(from, who, l);
    if (mood === 'staff' ? who !== 'jester' : mood && !hasImg(`${personOf(who).head}_${mood === 'sad' ? 'shy' : mood}`)) err(`${from}: ${who} has no face "${mood}"`);
    if (who === 'pierrot' && !alone && /\p{L}/u.test(text.replace(/\*[^*]*\*|\[[^\]]*\]/g, ''))) err(`${from}: Pierrot speaks in company: "${l}"`);
    for (const [other, re] of Object.entries(NAMES)) if (re.test(text) && other !== who && !known.has(other) && !met.includes(other)) err(`${from} names ${other} before Lara may have met them: "${l}"`);
  };
  for (const [id, v] of Object.entries(RESIDENTS)) { art(`${id} portrait`, v.portrait); for (const k of Object.values(v.sprites)) art(`${id}`, k); for (const m of ['neutral', 'happy', 'annoyed', 'laugh', 'surprised']) art(`${id} head`, `${v.head}_${m}`); }
  for (const [id, pools] of Object.entries(RESIDENT_LINES)) {
    for (const [p, list] of Object.entries(pools)) for (const l of list) { if (l.if && !IFS[l.if]) err(`${id} ${p}: no condition "${l.if}"`); if (l.met) point(`${id} ${p}`, 'visitor', VISITORS, l.met); for (const t of partsOf(l)) line(`${id} ${p}`, id, t, { met: [l.met] }); }
    for (const p of [CHAT[id].pools, CHAT[id].urgent, CHAT[id].after, CHAT[id].morning || []].flat()) if (!pools[p]?.length) err(`${id}: a chat asks for "${p}", which has no lines`);
  }
  for (const [k, n] of Object.entries(NOTES)) for (const l of n.lines) line(`ticket note ${k}`, 'ticket_master', l);
  for (const l of [...PUNCH.flatMap(partsOf), ...PUNCH_AGAIN]) line('ticket punch', 'ticket_master', l);
  for (const w of WORK) if (!RESIDENTS.ticket_master.sprites[w.look] || /\p{L}/u.test(w.sign)) err(`the Ticket Master's work: "${w.sign}" (${w.look})`);
  const small = (from, steps, met = []) => { for (const s of steps) { if (s.by && s.look && !personOf(s.by)?.sprites[s.look]) err(`${from}: ${s.by} has no picture "${s.look}"`); if (s.say) line(from, s.by, s.say, { met }); } };
  for (const [id, m] of Object.entries(LITTLE)) {
    if (!OVER[m.place]) err(`circus moment ${id}: no such place "${m.place}"`);
    for (const s of m.steps) for (const who of [s.by, s.near, ...(s.bows || [])].filter(Boolean)) if (![...m.cast, ...(m.needs || [])].includes(who)) err(`circus moment ${id}: ${who} is in it but not in its cast`);
    small(`circus moment ${id}`, m.steps, m.needs);
  }
  for (const j of JEALOUS) line('Pierrot is jealous', 'pierrot', j.say);
  for (const l of SOOTHED) line('Pierrot is happy again', 'pierrot', l);
  for (const list of Object.values(TEASING)) for (const steps of list) small('Pierrot teases', steps);
  for (const sc of STORY) {
    if (sc.needs.quest && !VISITORS.pierrot.quests.some((q) => q.id === sc.needs.quest)) err(`circus story ${sc.id}: Pierrot has no quest "${sc.needs.quest}"`);
    sc.parts.forEach((p, i) => {
      const from = `circus story ${sc.id} ${i + 1}`, all = p.steps.flatMap((s) => [s, ...(s.pick || []).flatMap((x) => x.steps)]), who = new Set(all.filter((s) => s.actor).map((s) => s.actor)), met = all.filter((s) => VISITORS[s.if]).map((s) => s.if);
      if (!OVER[p.place] || !p.hint) err(`${from}: its place or its hint is missing`);
      if (i < sc.parts.length - 1 && !p.done) err(`${from}: says nothing about where to go next`);
      for (const s of all) {
        const act = s.actor || s.sprite?.actor, v = act && (personOf(act) || ACTORS[act]);
        if (act && !v?.sprites[s.actor ? s.sprite : s.sprite.name]) err(`${from}: ${act} has no picture "${s.actor ? s.sprite : s.sprite.name}"`);
        for (const x of [s.sprite?.actor, s.say, s.leave, s.move, s.pull, s.about, s.by, s.to].filter((x) => typeof x === 'string' && x !== 'lara')) if (!who.has(x)) err(`${from}: ${x} is not on the stage`);
        for (const k of [s.held, s.give, s.poster, s.lay].filter(Boolean)) art(from, k);
        if (s.if && s.if !== 'flyers' && s.if !== 'noFlyers') point(from, 'visitor', VISITORS, s.if);
        if (s.say) for (const l of s.lines) line(from, s.say, l, { alone: p.quiet || sc.id === 'star', met });   // on the last evening he says it in front of everybody
        if (s.call) size(from, s.call, 'stage');
        for (const [x, lines] of Object.entries(s.ask || {})) for (const l of lines) line(from, x, l, { met });
      }
    });
  }
  for (const p of POSTERS) { art('poster', p.img); for (const k of [p.from, p.to].filter(Boolean)) if (!STORY.some((x) => x.id === k)) err(`poster ${p.img}: no scene "${k}"`); }
  for (const p of residentClashes(manifest)) err(p);
}

// ---- 9. room safe zone (core/layout.js, docs/ROOM_LAYOUT.md) -----------------------------------------------------
const { seasons } = await load('src/systems/seasons.js');
const { SEASONS } = await load('src/data/seasons.js');
for (const day of [new Date(2026, 5, 1), new Date(2026, SEASONS.christmas.from[0] - 1, SEASONS.christmas.from[1])]) for (const place of Object.keys(ROOMS)) {   // an ordinary day, and Christmas (other furniture)
  seasons.today = () => day;
  const base = layoutProblems(manifest, place);
  for (const p of base) err(p);
  // every Decorate option, one slot at a time: only what that option newly breaks is reported
  for (const { slotId, pieceId } of decorateOptions(place)) {
    if (pieceId === ROOMS[place].slots[slotId].default) continue;
    for (const p of layoutProblems(manifest, place, { [slotId]: pieceId })) if (!base.includes(p)) err(`${p} [Decorate option ${pieceId} in slot ${slotId}]`);
  }
}

const off = [CARDS, VISITORS, FOODS, TOYS, RECIPES, FINDS].map((T) => Object.values(T).filter((x) => x.off).length).reduce((a, b) => a + b, 0);
for (const n of notes) console.log('note:', n);
if (errors.length) { console.log(`\n${errors.length} problem${errors.length === 1 ? '' : 's'}:`); for (const e of errors) console.log(' ✗', e); process.exit(1); }
console.log(`Content check passed (${off} things are off and waiting; ${notes.length} notes).`);
