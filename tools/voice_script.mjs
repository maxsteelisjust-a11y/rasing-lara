// The game's spoken lines as a script to read (docs/voices/script/), and new words put back safely: words only, never a quest, a condition, a price or a step.
//   node tools/voice_script.mjs make                 writes docs/voices/script/*.md and index.json (every line has a code, like MAH012)
//   node tools/voice_script.mjs check <file.md …>    reads new lines ("MAH012: …") and says what is wrong with them; changes nothing
//   node tools/voice_script.mjs compare <file.md …>  every new line under its old one: did it get softer?
//   node tools/voice_script.mjs apply <file.md …>    the same, then puts them into src/data, compares all data before and after, and undoes everything if anything but those words changed
// How the lines are written and handed in: docs/voices/README.md.
import fs from 'node:fs';
import { allSteps, spoken } from '../src/core/sceneSteps.js';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SELF = fileURLToPath(import.meta.url), ROOT = path.resolve(path.dirname(SELF), '..'), DATA = path.join(ROOT, 'src/data'), OUT = path.join(ROOT, 'docs/voices/script');
const [cmd, ...files] = process.argv.slice(2);
if (!process.execArgv.some((a) => a.includes('default-type'))) {   // src is plain ES modules without a package.json
  const r = spawnSync(process.execPath, ['--no-warnings', '--experimental-default-type=module', SELF, ...process.argv.slice(2)], { stdio: 'inherit' });
  process.exit(r.status ?? 1);
}
const mod = (f) => import(pathToFileURL(path.join(DATA, `${f}.js`)).href);

const WHO = { gojo: 'Gojo', mahito: 'Mahito', vox: 'Vox', pierrot: 'Pierrot', pomni: 'Pomni', jax: 'Jax', smg4: 'SMG4', grinch: 'The Grinch', max: 'Max', jester: 'The Jester', ticket_master: 'The Ticket Master', staff: 'The puppet staff', tv: 'Vox on the television', lara: 'Lara', baker: 'B.', yuji: 'Yuji', panda: 'Panda' };
const BOOK = [   // file, prefix, title, friend
  ['01_mahito', 'MAH', 'mahito'], ['02_pomni', 'POM', 'pomni'], ['03_vox', 'VOX', 'vox'], ['04_smg4', 'SMG', 'smg4'], ['05_jax', 'JAX', 'jax'], ['06_gojo', 'GOJ', 'gojo'],
  ['07_pierrot', 'PIE', 'pierrot'], ['08_grinch', 'GRI', 'grinch'], ['09_max', 'MAX', 'max'], ['10_jester', 'JES', 'jester'], ['11_ticket_master', 'TIC', 'ticket_master'],
];
const NO_SWEAR = ['gojo', 'pierrot', 'max', 'ticket_master'], SWEAR = /\b(damn\w*|hell|shit\w*|ass|asshole|fuck\w*|bastard|crap)\b/i;
const TAG = /^\[([\w ]+)\]\s*/, BUSY = 'BUSY';
const LOCKED = new Set(['hint', 'hintNow', 'nudge', 'tip', 'title', 'sub', 'label', 'name', 'locked', 'sign', 'smell']);
const FACTS = ['gate', 'need', 'hearts', 'here', 'hours', 'place', 'room', 'if', 'unless', 'needs', 'after', 'trigger', 'when', 'quiet', 'alone', 'news', 'met', 'day', 'n', 'with'];
const SKIP = new Set(['id', 'img', 'sprite', 'sprites', 'pose', 'fx', 'picture', 'card', 'at', 'to', 'icon', 'act', 'state', 'before', 'look', 'who', 'by', 'say', 'cast', 'found', 'reward', 'glint', 'mechanic', 'sheet', 'game', 'dish', 'jokeAt', 'zone', 'kind', 'screen', 'mark', 'poster', 'held', 'actor', 'tint', 'mood', 'text_', 'offSeason', 'season', 'move', 'about', 'ticket', 'prop', 'from', ...FACTS]);
const brief = (v) => JSON.stringify(v, (k, x) => (typeof x === 'function' ? undefined : x))?.replace(/"/g, '').slice(0, 160);

// ---- write the script ------------------------------------------------------------------------------------------------
async function make() {
  const [V, M, CF, CS, BS, VI, ST, NO, PR, TR, BA, FR, CM, TF, NL, RG, SC, BU, HS, PG, PU, XS, GE, CI, MO, RL, PJ, AC, CC, DF, OD, FL, TK, QT] = await Promise.all(
    ['visitors', 'meetings', 'closeFriends', 'closeScenes', 'bigScenes', 'visits', 'strolls', 'notices', 'presents', 'tricks', 'banter', 'friendRules', 'cardMoments', 'townsfolk', 'noodleLines', 'regulars', 'scents', 'burrow', 'homeSpots', 'playGames', 'puppetShows', 'crossScenes', 'groupEvents', 'circusStory', 'circusMoments', 'residentLines', 'presentJob', 'acts', 'cardCup', 'duelFoes', 'odinLines', 'friendLines', 'talks', 'questTwists'].map(mod));
  const index = {}, seen = new Map();
  let out, n, prefix;
  const p = (s = '') => out.push(s);
  /** One spoken text: its code, and where it lives. */
  const code = (text, file, at, who, busy, words) => {
    const old = seen.get(text + '|' + file + '|' + who); if (old && prefix === old.slice(0, 3)) return old;
    const c = words ? words + 'w' : `${prefix}${String(++n).padStart(3, '0')}`;
    index[c] = { file, at, who, text, ...(busy ? { busy: 1 } : {}) }; seen.set(text + '|' + file + '|' + who, c); return c;
  };
  const raw = {}, literal = (file, t) => { const src = raw[file] ||= fs.readFileSync(path.join(DATA, `${file}.js`), 'utf8'); return ["'", '"', '`'].some((q) => src.includes(quote(t, q))); };   // does the text stand in this very file?
  const extra = (o) => { const b = FACTS.filter((k) => o[k] !== undefined && typeof o[k] !== 'function').map((k) => `${k}: ${brief(o[k])}`); return b.length ? ` _(${b.join(' · ')})_` : ''; };
  /** A line (text, or { text, words }) somebody says. */
  const line = (l, file, at, who, o = {}) => {
    if (l === undefined || l === null) return;
    const lead = o.name ? `**${WHO[who] || who}:** ` : '', t = typeof l === 'string' ? l : l.text ?? l.line;
    if (typeof t === 'object' && t) return line(t, file, `${at}.line`, who, o);
    if (typeof t !== 'string' || !t.trim()) return;
    if (who === 'lara') { p(`- 🔒 **Lara:** ${t}`); return; }
    const c = code(t, file, typeof l === 'string' ? at : `${at}.text`, who, o.busy);
    p(`- \`${c}\` ${lead}${t}${typeof l === 'object' ? extra(l) : ''}`);
    if (typeof l === 'object' && l.words) p(`- \`${code(l.words, file, `${at}.words`, who, o.busy, c)}\` ${lead}(alone with Lara, he says instead) ${l.words}`);
  };
  const list = (ls, file, at, who, o) => (Array.isArray(ls) ? ls.forEach((l, i) => (Array.isArray(l) ? (p('- _together:_'), list(l, file, `${at}.${i}`, who, o)) : line(l, file, `${at}.${i}`, who, o))) : line(ls, file, at, who, o));
  const act = (t) => p(`- _(${t})_`);
  /** A scene: steps in order, with who speaks and what happens. */
  const scene = (steps, file, at, o = {}) => steps.forEach((s, i) => {
    const here = `${at}.${i}`;
    if (Array.isArray(s)) return scene(s, file, here, o);
    if (!s || typeof s !== 'object') return;
    const cond = s.if || s.unless ? extra({ if: s.if, unless: s.unless }) : '', who = s.by && typeof s.say === 'string' ? s.by : s.say;
    if (s.by && typeof s.say === 'string') line(s.say, file, `${here}.say`, who, { ...o, name: true });
    else if (s.say && !WHO[s.say]) list(s.say, file, `${here}.say`, o.host || s.who, { ...o, name: true });
    else if (s.say) { if (cond) act('only' + cond.replace(/_/g, '')); list(s.lines ?? s.line, file, `${here}.${s.lines ? 'lines' : 'line'}`, who, { ...o, name: true }); }
    if (s.lara || s.pose) act(`Lara: ${s.lara || s.pose}${typeof s.line === 'string' && !s.say ? `, “${s.line}”` : Array.isArray(s.line) ? `, one of: ${s.line.join(' / ')}` : ''}`);
    if (!s.say && !s.lara && !s.pose && typeof s.line === 'string' && o.host) line(s.line, file, `${here}.line`, s.who || o.host, { ...o, name: true });
    if (typeof s.last === 'string' && o.host) line(s.last, file, `${here}.last`, o.host, { ...o, name: true });
    if (s.shout || s.sub && !s.title) act(`${s.shout ? `“${s.shout}” ` : ''}${s.sub || ''}`);
    if (s.host) list(s.host, file, `${here}.host`, o.host, { ...o, name: true });
    if (s.sprite?.actor) act(`${WHO[s.sprite.actor] || s.sprite.actor}: ${s.sprite.name}`); else if (s.actor) act(`${WHO[s.actor] || s.actor} appears${s.sprite ? `: ${s.sprite}` : ''}${cond.replace(/_/g, '')}`);
    if (s.mime) act(`${WHO[s.mime]} shows ${s.show}`);
    if (s.leave) act(`${WHO[s.leave] || s.leave} leaves`);
    if (s.held) act(`${s.by ? WHO[s.by] || s.by : 'somebody'} holds up: ${String(s.held).split('/').pop()}`);
    if (s.give) act(`gives ${String(s.give).split('/').pop()} to ${WHO[s.to] || s.to}`);
    if (s.call) act(`a voice out of nowhere: “${s.call}”`);
    if (s.title && !s.steps) act(`on the screen: “${s.title}”${s.sub ? `, ${s.sub}` : ''}`);
    if (s.tip) act(`🔒 what Daddy must do: ${s.tip}`);
    if (s.ask && typeof s.ask === 'object') for (const [w, ls] of Object.entries(s.ask)) list(ls, file, `${here}.ask.${w}`, w, { ...o, name: true });
    for (const k of ['done', 'steps']) if (Array.isArray(s[k])) scene(s[k], file, `${here}.${k}`, o);
    if (Array.isArray(s.pick)) s.pick.forEach((c, j) => { act(`Daddy chooses: “${c.label}”`); scene(c.steps, file, `${here}.pick.${j}.steps`, o); });
    for (const k of ['early', 'between', 'right', 'wrong', 'caught']) if (s[k]?.lines) { act({ early: 'let go too soon', between: 'on the way', right: 'the right one', wrong: 'the wrong one', caught: 'caught' }[k]); list(s[k].lines, file, `${here}.${k}.lines`, s.by, { ...o, name: true }); }
    if (Array.isArray(s.either)) s.either.forEach((c, j) => { act(`Daddy taps: ${c.label}`); scene(c.steps, file, `${here}.either.${j}.steps`, o); });
    if (Array.isArray(s.taps)) s.taps.forEach((x, j) => scene(x, file, `${here}.taps.${j}`, o));
    if (s.after && typeof s.after === 'object') for (const [k, x] of Object.entries(s.after)) if (Array.isArray(x)) scene(x, file, `${here}.after.${k}`, o);
  });
  const head = (t, o) => { p(); p(`### ${t}${o ? extra(o) : ''}`); };
  const note = (t, file, at) => { const s = Array.isArray(t) ? t[1] : t, a = Array.isArray(t) ? `${at}.1` : at; if (typeof s === 'string') p(literal(file, s) ? `- \`${code(s, file, a, 'diary')}\` **Diary:** ${s}` : `- 🔒 **Diary:** ${s}`); };
  /** Anything else: walks down and prints what is spoken. */
  const rest = (v, file, at, who, o = {}) => {
    if (typeof v === 'string') return line(v, file, at, who, o);
    if (Array.isArray(v)) return v.every((x) => x && typeof x === 'object' && !Array.isArray(x) && !x.text && !(x.say && !WHO[x.say] && !x.by)) ? scene(v, file, at, { ...o, host: who }) : v.forEach((x, i) => rest(x, file, `${at}.${i}`, who, o));
    if (!v || typeof v !== 'object') return;
    if (typeof v.text === 'string') return line(v, file, at, who, o);
    if (v.say && !WHO[v.say]) { const m = out.length; list(v.say, file, `${at}.say`, who, o); if (out.length > m) out[out.length - 1] += extra(v); return; }
    for (const [k, x] of Object.entries(v)) {
      if (SKIP.has(k) || typeof x === 'function') continue;
      if (LOCKED.has(k)) { if (typeof x === 'string') p(`- 🔒 ${k}: ${x}`); continue; }
      if (k === 'note') { note(x, file, `${at}.note`); continue; }
      if (x && (typeof x === 'object' || typeof x === 'string')) { const m = out.length; p(`- _${k}:_`); const len = out.length; rest(x, file, `${at}.${k}`, who, o); if (out.length === len) out.length = m; }
    }
  };
  const quests = (qs, file, at, f) => qs.forEach((q, i) => { if (!q) return; head(`Quest: ${q.title}`, { gate: q.gate, need: q.need, after: q.after }); p(`- 🔒 hint for Daddy: ${q.hint}`); p(`- 🔒 she gets: ${brief(q.reward)}`); p('- _asks:_'); list(q.ask, file, `${at}.${i}.ask`, f); if (q.nudge) p(`- 🔒 reminder: ${q.nudge}`); if (QT.BEATS[q.id]) for (const k of [1, 2]) { p(`- _find ${k}, ${QT.BEATS[q.id].before ? 'before she digs' : 'when it is up'}:_`); for (const s of allSteps(QT.BEATS[q.id][k](QT.SPOT))) for (const { who, lines } of spoken(s)) for (const l of lines) p(`- 🔒 **${WHO[who] || who}:** ${l.text ?? l} _(data/questTwists.js)_`); } if (QT.SCENES[q.found]) { p(`- _then this scene plays:_`); scene(QT.SCENES[q.found].steps, 'questTwists', `SCENES.${q.found}.steps`); } if (q.found && CS.CLOSE_SCENES[q.found]) { p(`- _then this scene plays:_`); scene(CS.CLOSE_SCENES[q.found].steps, 'closeScenes', `CLOSE_SCENES.${q.found}.steps`); } p('- _at the end:_'); list(q.done, file, `${at}.${i}.done`, f); });
  /** Their small conversations: the first Chat of a day is one she has not heard. */
  const talksOf = (f) => {
    const mine = Object.entries(TK.TALKS).filter(([, t]) => t.who === f); if (!mine.length) return;
    p(); p('## Talks (each told once, one a day, with the first Chat)');
    for (const [id, t] of mine) {
      head(`“${t.title}”`); p(`- 🔒 ${t.story ? `after scene ${t.story} of “One little star”` : `from ${t.from} hearts`}`);
      t.steps.forEach((x, i) => { const at = `TALKS.${id}.steps.${i}`; if (typeof x === 'string') line(x, 'talks', at, f, { name: true }); else p(`- \`${code(x.lara ?? x.does, 'talks', `${at}.${x.lara ? 'lara' : 'does'}`, x.lara ? 'lara' : 'tells')}\` ${x.lara ? '**Lara:**' : '_(what happens)_'} ${x.lara ?? x.does}`); });
    }
  };
  const start = (title, pre) => { out = []; n = 0; prefix = pre; p(`# ${title}`); p('_Made by `node tools/voice_script.mjs make`. Don’t edit this file: new lines go into docs/voices/new/ (see docs/voices/README.md). 🔒 = only to understand it, can’t be changed._'); };
  const files = {};

  for (const [name, pre, f] of BOOK) {
    start(`${WHO[f]}: every line, in the order Daddy meets them`, pre);
    const v = V.VISITORS[f];
    if (v) {
      for (const [id, m] of Object.entries(M.MEETINGS)) if (m.who === f && m.steps) { head(`First meeting (${id})`, { trigger: m.trigger }); scene(m.steps, 'meetings', `MEETINGS.${id}.steps`); if (m.result?.note) note(m.result.note, 'meetings', `MEETINGS.${id}.result.note`); }
      const L = { greet: 'Hello', chat: 'Chat (Daddy taps Chat; none twice a day)', bye: 'Goodbye', hungry: 'Lara is hungry', sleepy: 'Lara is sleepy', again: 'Enough chat for today', liked: 'Gets a present they like', ok: 'Gets an ordinary present', disliked: 'Gets a present they don’t like', giftAgain: 'Second present on one day', playStart: 'A game together starts', playDone: 'The game is over', playAgain: 'Already played today', treat: 'Gets the treat from the bakery made just for them', jealous: 'Somebody else is with Lara' };
      p(); p('## Every day');
      for (const pool of ['greet', 'chat', 'bye']) FL.FRIEND_LINES[f][pool].forEach((ls, i) => { head(`${L[pool]}, ${['0 to 3', '4 to 7', '8 to 10'][i]} hearts`); list(ls, 'friendLines', `FRIEND_LINES.${f}.${pool}.${i}`, f); });
      for (const [k, ls] of Object.entries(v.lines)) if (!['away', 'greet', 'chat', 'bye'].includes(k)) { head(L[k] || k); list(ls, 'visitors', `VISITORS.${f}.lines.${k}`, f); }
      if (CF.CLOSER[f]) { head('More chat, once they know each other better (from = hearts, needs = only if she has met them)'); CF.CLOSER[f].forEach((l, i) => { line(l, 'closeFriends', `CLOSER.${f}.${i}`, f); if (l.from) out[out.length - 1] += ` _(from ${l.from} hearts)_`; }); }
      talksOf(f);
      p(); p('## Quests');
      const own = [CF.CLOSE_QUESTS[f], CF.LATER_QUESTS[f]].flat().map((q) => q?.id);          // those stand in closeFriends.js
      quests((v.quests || []).map((q) => (own.includes(q.id) ? null : q)), 'visitors', `VISITORS.${f}.quests`, f);
      for (const T of ['CLOSE_QUESTS', 'LATER_QUESTS']) if (CF[T][f]) { const q = CF[T][f]; Array.isArray(q) ? quests(q, 'closeFriends', `${T}.${f}`, f) : (quests([q], 'closeFriends', `${T}.${f}`, f), Object.values(index).forEach((x) => { x.at = x.at.replace(`${T}.${f}.0.`, `${T}.${f}.`); })); }
      p(); p('## Hearts: the friendship');
      for (const [h, s] of Object.entries(v.hearts || {})) { head(`${h} hearts`); p(`- 🔒 she gets: ${brief(s.reward) || 'nothing'}`); list(s.lines, 'visitors', `VISITORS.${f}.hearts.${h}.lines`, f); }
      for (const [id, s] of Object.entries(BS.BIG_SCENES)) if (s.who === f) { head(`${s.hearts} hearts, scene “${s.title}”`, { place: s.place }); scene(s.steps, 'bigScenes', `BIG_SCENES.${id}.steps`); note(s.note, 'bigScenes', `BIG_SCENES.${id}.note`); }
      if (PR.PRESENTS[f]) for (const h of [4, 6]) if (PR.PRESENTS[f][h]) { head(`${h} hearts: gives a present (${h === 4 ? 'a piece for the house' : 'something to wear'})`); list(PR.PRESENTS[f][h], 'presents', `PRESENTS.${f}.${h}`, f); }
      p(); p('## Out and about');
      if (f === 'mahito') { head('Through the curtain of his burrow (before 4 hearts), and his hello inside'); rest(BU.CURTAIN, 'burrow', 'CURTAIN', f); rest(BU.HELLO, 'burrow', 'HELLO', f); }
      if (ST.WORDS[f]) { head('On a walk (a small bubble, passing by)'); list(ST.WORDS[f], 'strolls', `WORDS.${f}`, f, { busy: BUSY }); }
      if (ST.OPINIONS.park.lines[f]) { head('About the training ring (small bubble)'); list(ST.OPINIONS.park.lines[f], 'strolls', `OPINIONS.park.lines.${f}`, f, { busy: BUSY }); }
      if (NO.NOTICES[f]) { head('What they notice about her'); rest(NO.NOTICES[f], 'notices', `NOTICES.${f}`, f); }
      if (TR.LESSONS[f]) { head('Teaches her a trick (show, she gets it wrong, she can do it)'); rest(TR.LESSONS[f], 'tricks', `LESSONS.${f}`, f); }
      if (TR.REACT[f]) { head('Sees her do a trick (mine = the one they taught; others = by trick)'); rest(TR.REACT[f], 'tricks', `REACT.${f}`, f, { busy: BUSY }); }
      if (SC.KEEPSAKES[f]) { head(`She finds a keepsake of theirs: ${SC.KEEPSAKES[f].name}`); rest(SC.KEEPSAKES[f], 'scents', `KEEPSAKES.${f}`, f); }
      for (const [id, g] of Object.entries(PG.PLAY_GAMES)) if (g.who === f) { head(`Their own game: ${g.game?.title || id}`); rest(g, 'playGames', `PLAY_GAMES.${id}`, f); }
      if (f === 'mahito') for (const [id, s] of Object.entries(HS.HOME_SPOTS)) if (id.startsWith('burrow_')) { const m = out.length; head(`In his burrow: ${id.slice(7)}`); scene(s.daddy || [], 'homeSpots', `HOME_SPOTS.${id}.daddy`, { host: f }); if (!out.slice(m).some((l) => l.includes('**Mahito:**'))) out.length = m; }
      if (f === 'pierrot') { head('His puppet stories (only the last line is his)'); PU.PUPPET_SHOWS.shows.forEach((s, i) => { p(`- 🔒 story: ${s.title}`); line(s.last, 'puppetShows', `PUPPET_SHOWS.shows.${i}.last`, f); }); }
      const vi = VI.VISITS[f]; if (vi) { p(); p('## A visit at Lara’s house'); head('At the door', { room: vi.room }); for (const k of ['knock', 'later']) line(vi[k], 'visits', `VISITS.${f}.${k}`, f); vi.versions.forEach((x, i) => { head(`Visit ${i + 1} (${x.id})`); rest(x, 'visits', `VISITS.${f}.versions.${i}`, f); }); }
      if (OD.ODIN_SEEN[f]) { head('About Odin, the small, calm French bulldog who lives with Lara and never changes his face'); list(OD.ODIN_SEEN[f].lines, 'odinLines', `ODIN_SEEN.${f}.lines`, f); }
      if (OD.BEGS[f]) { head('Odin begs from them'); p(`- 🔒 ${OD.BEGS[f].gives ? 'he gets something' : 'he gets nothing'}`); line(OD.BEGS[f].line, 'odinLines', `BEGS.${f}.line`, f); }
      p(); p('## At Lara’s work');
      for (const [T, file, t] of [[TF.GUEST_LINES, 'townsfolk', 'Customer in the bakery'], [NL.NOODLE_LINES, 'noodleLines', 'Customer in the Noodle Bar']]) if (T[f]) { head(`${t} (order, right, wrong, a joke; small bubble)`); rest(T[f], file, `${file === 'townsfolk' ? 'GUEST_LINES' : 'NOODLE_LINES'}.${f}`, f, { busy: BUSY }); }
      const twist = Object.entries({ gojo: ['more'], pomni: ['change'], jax: ['swap'], smg4: ['retake'], vox: ['liveGood', 'liveBad'] }[f] || []);
      if (twist.length) { head('As a customer they change their mind or make trouble (small bubble)'); for (const [, k] of twist) list(RG.TWIST_LINES[k], 'regulars', `TWIST_LINES.${k}`, f, { busy: BUSY }); }
      p(); p('## Card battles (short: the game goes on)');
      if (f === 'gojo') { head('Teaches Daddy to play cards (★ and what to tap must stay)'); line(DF.LESSON.intro, 'duelFoes', 'LESSON.intro', f); rest(DF.LESSON.tips, 'duelFoes', 'LESSON.tips', f); for (const k of ['won', 'lost']) line(DF.LESSON[k], 'duelFoes', `LESSON.${k}`, f); }
      if (BA.BANTER[f]) { head('Banter (start, they hit, they knock a card out, they are hit, lose a card, win, lose …)'); rest(BA.BANTER[f], 'banter', `BANTER.${f}`, f, { busy: BUSY }); }
      if (FR.FRIEND_RULES[f]) { head('Their own rule'); p(`- 🔒 the rule: ${FR.FRIEND_RULES[f].text}`); line(FR.FRIEND_RULES[f].say, 'friendRules', `FRIEND_RULES.${f}.say`, f, { busy: BUSY }); }
      if (CM.MOMENTS[f]?.lines) { head('Their card is played (32 letters at most)'); list(CM.MOMENTS[f].lines, 'cardMoments', `MOMENTS.${f}.lines`, f, { busy: BUSY }); }
    } else {
      p(); p('## Every day at the circus');
      const names = { hello: 'Hello', idle: 'Chat', after: 'Chat after the story “One little star”', before: 'Before a show', bye: 'Goodbye', kind: 'Kind, filed as something else', people: 'About the others', staff: 'The puppet staff speaks' };
      for (const [k, ls] of Object.entries(RL.RESIDENT_LINES[f])) { head(names[k] || k); rest(ls, 'residentLines', `RESIDENT_LINES.${f}.${k}`, f); }
      talksOf(f);
      if (f === 'ticket_master') { head('What he wrote down (only said when it is true; {…} is filled in and must stay)'); for (const [k, x] of Object.entries(RL.NOTES)) { p(`- _${k}:_`); list(x.lines, 'residentLines', `NOTES.${k}.lines`, f); } head('He punches her ticket, once a day'); rest(RL.PUNCH, 'residentLines', 'PUNCH', f); rest(RL.PUNCH_AGAIN, 'residentLines', 'PUNCH_AGAIN', f); }
      if (f === 'jester') { head('In his tent: the circus acts and the Card Cup'); for (const [id, a] of Object.entries(AC.ACTS)) { const who = { juggle: 'pomni', hats: 'jax' }[id] || f; p(`- _the act of ${WHO[who]}, who speaks here:_`); rest(a.lines, 'acts', `ACTS.${id}.lines`, who, { busy: BUSY, name: true }); } p('- _the Card Cup, Pierrot hosts it in mime:_'); rest(CC.CARD_CUP.says, 'cardCup', 'CARD_CUP.says', 'pierrot', { name: true }); }
    }
    files[name] = out;
  }

  start('Scenes with more than one of them', 'TOG');
  p(); p('## First meeting: Pomni and Jax'); scene(M.MEETINGS.pomni_jax.steps, 'meetings', 'MEETINGS.pomni_jax.steps');
  p(); p('## The friends and each other (five little scenes, from day 7, 4 hearts each)');
  for (const [id, s] of Object.entries(XS.CROSS_SCENES)) { head(s.title, { place: s.place, after: s.after, hours: s.hours }); scene(s.steps, 'crossScenes', `CROSS_SCENES.${id}.steps`); note(s.note, 'crossScenes', `CROSS_SCENES.${id}.note`); }
  p(); p('## Movie night and picnic (whoever Lara knows is there; the others’ lines are left out)');
  for (const [id, g] of Object.entries(GE.GROUP_EVENTS)) { head(`${g.name}, the first time`); scene(g.first, 'groupEvents', `GROUP_EVENTS.${id}.first`); g.again.forEach((s, i) => { head(`${g.name}, later (${i + 1})`); scene(Array.isArray(s) ? s : s.steps || [], 'groupEvents', `GROUP_EVENTS.${id}.again.${i}`); }); }
  head('A few words while everybody sits down (one each time, only when both are there)'); GE.ASIDES.forEach((x, i) => { p(); scene(x, 'groupEvents', `ASIDES.${i}`); });
  p(); p('## A few words between friends on a walk (small bubbles; only while both are there)');
  ST.CHATS.forEach((c, i) => { p(); c.forEach((l, j) => line(l[1], 'strolls', `CHATS.${i}.${j}.1`, l[0], { name: true, busy: BUSY })); });
  files['12_together'] = out;

  start('The circus: “One little star” and the little moments', 'CIR');
  for (const [i, s] of CI.STORY.entries()) { p(); p(`## Scene ${i + 1}: ${s.title}${extra(s)}`); s.parts.forEach((x, j) => { head(`Part ${j + 1}`, { place: x.place }); if (x.hint) p(`- 🔒 hint: ${x.hint}`); scene(x.steps, 'circusStory', `STORY.${i}.parts.${j}.steps`); }); note(s.note, 'circusStory', `STORY.${i}.note`); }
  p(); p('## Little moments (one a day, small bubbles)');
  for (const [id, m] of Object.entries(MO.MOMENTS)) { head(id.replace(/_/g, ' '), { place: m.place }); scene(m.steps, 'circusMoments', `MOMENTS.${id}.steps`); }
  head('Pierrot is jealous'); scene(MO.JEALOUS.map((x) => ({ by: 'pierrot', ...x })), 'circusMoments', 'JEALOUS'); list(MO.SOOTHED, 'circusMoments', 'SOOTHED', 'pierrot');
  head('The two of them tease him'); for (const [k, x] of Object.entries(MO.TEASING)) x.forEach((s, i) => scene(s, 'circusMoments', `TEASING.${k}.${i}`));
  files['13_circus'] = out;

  start('The Present Job (20 December to 6 January)', 'PRE');
  p(); p('The Grinch’s first meeting is in 08_grinch.md. Everybody is in on it; it all goes back.');
  for (const [k, j] of Object.entries(PJ.JOBS)) { head(`Taking ${WHO[k] || k}’s present`); scene(j.gag, 'presentJob', `JOBS.${k}.gag`); p('- _gets it back:_'); line(j.back, 'presentJob', `JOBS.${k}.back`, k, { name: true }); }
  head('The Grinch is proud'); list(PJ.PROUD, 'presentJob', 'PROUD', 'grinch'); head('He changes his mind'); rest(PJ.TURN, 'presentJob', 'TURN', 'grinch'); head('Christmas evening at home'); rest(PJ.HOME, 'presentJob', 'HOME', 'grinch');
  files['14_present_job'] = out;

  // every code must point at the very text it shows
  const cache = {}, bad = [];
  for (const [c, x] of Object.entries(index)) { const m = cache[x.file] ||= await mod(x.file); if (x.at.split('.').reduce((o, k) => o?.[k], m) !== x.text || !literal(x.file, x.text)) bad.push(`${c} ${x.file} ${x.at}: ${x.text.slice(0, 50)}`); }
  if (bad.length) { console.log(`Wrong places (${bad.length}):\n${bad.slice(0, 20).join('\n')}`); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  for (const [f, o] of Object.entries(files)) fs.writeFileSync(path.join(OUT, `${f}.md`), o.join('\n') + '\n');
  fs.writeFileSync(path.join(OUT, 'index.json'), '{\n' + Object.entries(index).map(([c, x]) => `${JSON.stringify(c)}:${JSON.stringify(x)}`).join(',\n') + '\n}\n');
  for (const [f, o] of Object.entries(files)) console.log(`${f}: ${o.filter((l) => l.startsWith('- `')).length} lines, ${o.join(' ').split(/\s+/).length} words`);
  console.log(`${Object.keys(index).length} codes, all at the right place`);
}

// ---- read new lines ---------------------------------------------------------------------------------------------------
const tidy = (s) => s.trim().replace(/^["“](.*)["”]$/s, '$1').replace(/\.\.\./g, '…').replace(/(\w)'(\w)/g, '$1’$2').replace(/(\w)'/g, '$1’').replace(/ {2,}/g, ' ').trim();
const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
const count = (s) => s.replace(TAG, '').split(/\s+/).filter(Boolean).length;
const mimeOnly = (s) => !/[A-Za-z]/.test(s.replace(TAG, '').replace(/\*[^*]*\*/g, '').replace(/\b(woof|zzz|arf|ruff)\b/gi, '').replace(/\[[\w ]+\]/g, ''));
function read() {
  const index = JSON.parse(fs.readFileSync(path.join(OUT, 'index.json'), 'utf8')), todo = new Map(), wrong = [], look = [];
  const tags = new Set(Object.values(index).map((x) => TAG.exec(x.text)?.[1]).filter(Boolean)); tags.add('neutral');
  let fresh = 0;
  for (const f of files) for (const raw of fs.readFileSync(f, 'utf8').split('\n')) {
    const add = /^\s*[-*]?\s*`?NEW\s+(hello|chat|goodbye)\s+(0-3|4-7|8-10)`?\s*:\s*(.+)$/i.exec(raw), who = BOOK.find(([, , w]) => path.basename(f).includes(w))?.[2];
    if (/^\s*[-*]?\s*`?NEW\b/.test(raw)) { fresh++; if (!add) wrong.push(`NEW line not understood: ${raw.slice(0, 60)}`); else { if (count(tidy(add[3])) > 35) wrong.push(`NEW, over 35 words: ${raw.slice(0, 60)}`); if (NO_SWEAR.includes(who) && SWEAR.test(add[3])) wrong.push(`NEW, ${WHO[who]} never swears: ${raw.slice(0, 60)}`); } continue; }
    if (/^\s*[-*]?\s*`?STAGE\b/.test(raw)) { (raw.match(/[A-Z]{3}\d{3}/g) || []).filter((c) => !index[c]).forEach((c) => wrong.push(`STAGE: there is no ${c}`)); continue; }
    const m = /^\s*(?:[-*]\s+)?[`*]*([A-Z]{3}\d{3}w?)[`*]*\s*:\s*(?:\*\*\s+)?`?\s*(.+)$/.exec(raw); if (!m) continue;
    const c = m[1], x = index[c]; let s = tidy(m[2]);
    if (!x) { wrong.push(`${c}: there is no line with this code`); continue; }
    if (todo.has(c)) { wrong.push(`${c}: twice in the files`); continue; }
    const was = TAG.exec(x.text)?.[1], now = TAG.exec(s)?.[1];
    if (was && !now) s = `[${was}] ${s}`;                                   // a mood left out = the mood stays
    if (now && !tags.has(now)) wrong.push(`${c}: there is no face for the mood [${now}]`);
    if (holes(s) !== holes(x.text)) wrong.push(`${c}: must keep ${holes(x.text) || 'no {…}'}`);
    if (['pierrot', 'max'].includes(x.who) && !c.endsWith('w') && mimeOnly(x.text) && !mimeOnly(s)) wrong.push(`${c}: only mime here (*…* and little pictures), no spoken words`);
    if (NO_SWEAR.includes(x.who) && SWEAR.test(s)) wrong.push(`${c}: ${WHO[x.who]} never swears`);
    if (x.file === 'cardMoments' && s.replace(TAG, '').length > 32) wrong.push(`${c}: ${s.length} letters, 32 fit on the card`);
    if (count(s) > 35) wrong.push(`${c}: ${count(s)} words in one bubble, 35 fit`);
    else if (x.busy && count(s) > 16) look.push(`${c}: ${count(s)} words in a small bubble that passes by`);
    const lost = [...new Set(x.text.match(/\d+/g) || [])].filter((d) => !s.includes(d)); if (lost.length) look.push(`${c}: the number ${lost.join(', ')} is gone`);
    if (s !== x.text) todo.set(c, { ...x, to: s });
  }
  console.log(`${todo.size} new lines, ${fresh} marked NEW (those are built in by hand), ${wrong.length} wrong, ${look.length} to look at`);
  wrong.forEach((w) => console.log('  WRONG ' + w)); look.forEach((w) => console.log('  look  ' + w));
  return { todo, wrong };
}

// ---- put them in ------------------------------------------------------------------------------------------------------
/** Every value of every data module, as "file export.path" → value; functions by their source. */
const SNAP = `import fs from 'node:fs';const D=process.argv[2],o={};const w=(v,p,s)=>{if(typeof v==='function'){o[p]='fn:'+v;return}if(v&&typeof v==='object'){if(s.includes(v))return;const e=v instanceof Map?[...v]:v instanceof Set?[...v].entries():Object.entries(v);o[p]=Array.isArray(v)?'['+v.length:'{';for(const [k,x] of e)w(x,p+'.'+k,[...s,v]);return}o[p]=v===undefined?null:v};for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.js'))){const m=await import('file://'+D+'/'+f);for(const [k,v] of Object.entries(m))w(v,f+' '+k,[])}console.log(JSON.stringify(o))`;
function snapshot() {
  const tmp = path.join(fs.mkdtempSync('/tmp/voice-'), 'snap.mjs'); fs.writeFileSync(tmp, SNAP);
  const r = spawnSync(process.execPath, ['--no-warnings', '--experimental-default-type=module', tmp, DATA], { maxBuffer: 1 << 28, encoding: 'utf8' });
  if (r.status) throw new Error(r.stderr.slice(0, 600)); return JSON.parse(r.stdout);
}
const quote = (s, q) => q + s.replace(/\\/g, '\\\\').replaceAll(q, '\\' + q) + q;
function apply() {
  const { todo, wrong } = read();
  if (wrong.length) { console.log('Nothing changed: put the wrong ones right first.'); process.exit(1); }
  const before = snapshot(), kept = {}, src = {}, changes = new Map(), missed = [];
  for (const [c, x] of todo) {
    if (/^[\w-]+$/.test(x.text)) { missed.push(`${c}: one single word, change it by hand ('${x.text}' could be a name in the code too)`); continue; }
    const f = path.join(DATA, `${x.file}.js`); kept[f] ??= fs.readFileSync(f, 'utf8'); src[f] ??= kept[f];
    const hit = ["'", '"', '`'].map((q) => [quote(x.text, q), quote(x.to, q)]).find(([a]) => src[f].includes(a));
    if (!hit) { missed.push(`${c}: the line in the game is not the one in the script any more ("${x.text}")`); continue; }
    src[f] = src[f].split(hit[0]).join(hit[1]);                             // the same line twice in one file is one line for the player too
    changes.set(x.text, new Set([...(changes.get(x.text) || []), x.to]));
  }
  for (const [f, s] of Object.entries(src)) fs.writeFileSync(f, s);
  const undo = (why) => { for (const [f, s] of Object.entries(kept)) fs.writeFileSync(f, s); console.log(`Everything put back as it was: ${why}`); process.exit(1); };
  let after; try { after = snapshot(); } catch (e) { undo(e.message); }
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]); let words = 0;
  for (const k of keys) if (before[k] !== after[k]) { if (changes.get(before[k])?.has(after[k])) words++; else undo(`something else would change too: ${k}`); }
  missed.forEach((m) => console.log('  LEFT OUT ' + m));
  console.log(`${todo.size - missed.length} lines put in (${words} places). Nothing else in the data changed. Now: node tools/check_content.mjs, node tools/test_quests.mjs`);
}

if (cmd === 'make') await make();
else if (cmd === 'check' && files.length) process.exit(read().wrong.length ? 1 : 0);
else if (cmd === 'compare' && files.length) for (const [c, x] of read().todo) console.log(`${c} ${WHO[x.who] || x.who}\n   old  ${x.text}\n   new  ${x.to}`);
else if (cmd === 'apply' && files.length) apply();
else console.log('make | check <files> | compare <files> | apply <files>  (see the top of this file)');
