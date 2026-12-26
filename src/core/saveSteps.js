// The steps that bring an old save up to date (core/save.js runs them): one per version, never changed afterwards.
import { FURNITURE } from '../data/furniture.js';
import { TOYS } from '../data/toys.js';
import { ECONOMY } from '../data/economy.js';
import { ZOOM } from '../data/camera.js';
import { SKILLS } from '../data/skills.js';
import { FOES } from '../data/duelFoes.js';

// "Everything owned while testing" in the old steps below never means the town's later goods (`stock`), a friend's present or the Present Job's tree.
const owned = (table) => Object.keys(table).filter((id) => !table[id].stock && !table[id].unlock?.visitor && !table[id].unlock?.job);

// One function per version bump: MIGRATIONS[1] turns a v1 save into v2, etc.
export const MIGRATIONS = {
  1: (d) => {
    const old = d.lara?.accessories || {};
    d.settings = { speed: d.clock?.speed || 10 };
    if (d.clock) delete d.clock.speed;
    if (d.lara) { delete d.lara.accessories; d.lara.wear = { fur: null, neck: old.neck || 'collar12', charm: null, head: old.head || null }; }
    d.version = 2;
    return d;
  },
  // v3: the bedroom was rebuilt on the empty shell with furniture slots, so her old spot may be off the floor.
  2: (d) => {
    if (d.lara) { d.lara.x = 360; d.lara.y = 640; }
    d.version = 3;
    return d;
  },
  // v4: plushies (all owned while testing).
  3: (d) => {
    d.bag = d.bag || {};
    d.bag.toys = [...new Set([...(d.bag.toys || []), ...owned(TOYS)])];
    d.version = 4;
    return d;
  },
  // v5: more beds + the plush shelf (all owned while testing).
  4: (d) => {
    d.bag = d.bag || {};
    d.bag.furniture = [...new Set([...(d.bag.furniture || []), ...owned(FURNITURE)])];
    d.version = 5;
    return d;
  },
  // v6: bedroom lamps + wall art (all owned while testing).
  5: (d) => {
    d.bag = d.bag || {};
    d.bag.furniture = [...new Set([...(d.bag.furniture || []), ...owned(FURNITURE)])];
    d.version = 6;
    return d;
  },
  // v7: kitchen (fridge stock, best cooking stars, morning coins).
  6: (d) => {
    d.fridge = d.fridge || { ...ECONOMY.starterFridge };
    d.cooked = d.cooked || {};
    d.daddy = { ...(d.daddy || {}), giftDay: d.clock?.day || 1 };
    d.version = 7;
    return d;
  },
  // v8: bowls empty and refill (both start full); fresh water in the fridge.
  7: (d) => {
    d.bowls = { food_bowl: 0, water_bowl: 0 };
    d.fridge = { ...(d.fridge || {}), water: (d.fridge?.water || 0) + 1 };
    d.version = 8;
    return d;
  },
  // v9: the plush display moved from the bedroom to the lounge (collection area) with a card binder spot.
  8: (d) => {
    const home = d.home || {};
    if (home.bedroom?.plush_shelf) { (home.lounge ||= {}).plush_shelf = home.bedroom.plush_shelf; delete home.bedroom.plush_shelf; }
    d.home = home;
    d.bag = d.bag || {};
    d.bag.furniture = [...new Set([...(d.bag.furniture || []), ...owned(FURNITURE)])];
    d.version = 9;
    return d;
  },
  // v10: Zoom is a slider (share of the room's width on screen) instead of Close / Normal / Wide.
  9: (d) => {
    const steps = { close: 0.56, normal: 0.7, wide: 0.86 };
    d.settings = { ...(d.settings || {}), zoom: steps[d.settings?.zoom] ?? (Number(d.settings?.zoom) || ZOOM.default) };
    d.version = 10;
    return d;
  },
  // v11: lounge + bathroom shells (Session D): the lounge gets sofa + TV slots and a pink-lilac plush bookcase, the
  // placeholder card binder becomes the real moon binder. Everything stays owned while testing.
  10: (d) => {
    const lounge = d.home?.lounge;
    if (lounge?.card_binder === 'binder_rose') lounge.card_binder = 'binder_moon';
    d.bag = d.bag || {};
    d.bag.furniture = [...new Set([...(d.bag.furniture || []).filter((id) => FURNITURE[id]), ...owned(FURNITURE)])];
    d.version = 11;
    return d;
  },
  // v12: skills (Park Stage E2): every skill starts not learned; the park training kit is owned like all furniture.
  11: (d) => {
    d.skills = Object.fromEntries(Object.keys(SKILLS).map((id) => [id, { level: 0, xp: 0 }]));
    d.bag = d.bag || {};
    d.bag.furniture = [...new Set([...(d.bag.furniture || []).filter((id) => FURNITURE[id]), ...owned(FURNITURE)])];
    d.version = 12;
    return d;
  },
  // v13: cards + dig spots (Park Stage E3): no cards yet (the first dig gives the Starter Deck), an empty finds bag. The Dig
  // skill is added by sanitize like any new skill.
  12: (d) => {
    d.cards = { owned: {}, seen: [], pity: 0, starter: false };
    d.digs = {};
    d.bag = { ...(d.bag || {}), finds: d.bag?.finds || {} };
    d.version = 13;
    return d;
  },
  // v14: Lara's favourite toy can be picked (toy sheet in the house); none picked = the most loved one, as before.
  13: (d) => {
    if (d.lara) d.lara.favToy = null;
    d.version = 14;
    return d;
  },
  // v15: visitors (Park Stage E4): no friends met yet; digs are counted for quests.
  14: (d) => {
    d.friends = {};
    d.stats = { ...(d.stats || {}), digs: d.stats?.digs || 0 };
    d.version = 15;
    return d;
  },
  // v16: meeting events (Park Stage E4b). Visitors now visit only once met. A Gojo met before this (he used to just be in
  // the park) counts as met at the meadow gate, so nothing is lost.
  15: (d) => {
    const done = [];
    if (d.friends?.gojo?.met) { done.push('gojo'); d.friends.gojo.from = 0; }
    d.meetings = { done };
    d.version = 16;
    return d;
  },
  // v17: dog-show cups (Park Stage E5): no cups tried yet, every skill is capped at its tier top until its Cup is won.
  16: (d) => {
    d.cups = {};
    d.version = 17;
    return d;
  },
  // v18: the animal cards became characters: owned copies and "already looked at" move to the new card. A visitor gift
  // that was already claimed stays claimed, so Daddy keeps the swapped card.
  17: (d) => {
    const to = { meadow_bunny: 'tari', fluttery_butterfly: 'niffty', little_hedgehog: 'gangle', pond_duckling: 'luigi',
      garden_mouse: 'megumi', cheeky_fox: 'meggy', wise_owl: 'toge', starlight_stag: 'alastor' };
    const owned = d.cards?.owned || {};
    for (const [old, id] of Object.entries(to)) {
      if (!(old in owned)) continue;
      owned[id] = (owned[id] || 0) + owned[old];
      delete owned[old];
    }
    if (Array.isArray(d.cards?.seen)) d.cards.seen = d.cards.seen.map((id) => to[id] || id);
    d.version = 18;
    return d;
  },
  // v19: a visitor gift claimed before the swap gave the old animal's character, not the visitor's new gift card. Hand
  // out the new one once (only if it is not owned yet); everything else is kept.
  18: (d) => {
    const gifts = { gojo: { 2: 'panda', 6: 'alastor' }, mahito: { 2: 'toge' }, vox: { 2: 'husk' }, smg4: { 2: 'meggy' }, pierrot: { 2: 'caine' } };
    for (const [who, byHeart] of Object.entries(gifts)) {
      const claimed = d.friends?.[who]?.scenes;
      if (!Array.isArray(claimed)) continue;
      for (const [hearts, id] of Object.entries(byHeart)) {
        if (claimed.includes(+hearts) && d.cards?.owned && !(d.cards.owned[id] > 0)) d.cards.owned[id] = 1;
      }
    }
    d.version = 19;
    return d;
  },
  // v20: the card duel table mat can be picked; everyone starts on the pillow quilt.
  19: (d) => {
    d.settings = { ...(d.settings || {}), duelMat: 'quilt' };
    d.version = 20;
    return d;
  },
  // v21: card battles in the real game: three auto decks, no battles yet, Gojo's lesson waiting.
  20: (d) => {
    d.duels = { lesson: false, foes: {} };
    d.version = 21;
    return d;
  },
  // v22: Friend Packs: none opened yet.
  21: (d) => {
    d.cards = { ...(d.cards || {}), packs: { day: 0, today: 0, opened: 0 } };
    d.version = 22;
    return d;
  },
  // v23: bedtime with the lamp and dreams: lights on, nothing remembered yet.
  22: (d) => {
    if (d.lara) d.lara.lightsOut = false;
    d.memories = [];
    d.version = 23;
    return d;
  },
  // v24: the town. Pierrot's first meeting moved there: a save that already knows him keeps everything (hearts, cards, the circus)
  // and sees the town scene once, as the goose coming back.
  23: (d) => {
    const done = d.meetings?.done || [];
    const known = !!d.friends?.pierrot?.met || done.includes('pierrot');
    d.meetings = { done: known && !done.includes('pierrot') ? [...done, 'pierrot'] : done, again: known ? ['pierrot'] : [] };
    d.version = 24;
    return d;
  },
  // v25: the bakery job. Only new fields (freshState fills them in): nobody has worked yet, so the morning coins stay as they were.
  24: (d) => { d.version = 25; return d; },
  // v26: the town's shops. Only new fields: she keeps everything she already owns.
  25: (d) => { d.version = 26; return d; },
  // v27: the Visitor size test slider. Only a new setting (null = default).
  26: (d) => { d.version = 27; return d; },
  // v28: Town T4: new quests count in each friend's `count`, learned recipes in bag.recipes. Only new fields; everything owned stays.
  27: (d) => { d.version = 28; return d; },
  // v29: the Circus Acts. Only a new, empty record.
  28: (d) => { d.version = 29; return d; },
  // v30: the Noodle Bar. Only a new, empty work sheet; the bakery's stars (which open it) stay as they are.
  29: (d) => { d.version = 30; return d; },
  // v31: Pierrot's puppet stories. Only a new, empty count.
  30: (d) => { d.version = 31; return d; },
  // v32: the circus tent waits for day 4. A save that already had it (Pierrot at 2 hearts, or Pomni met) keeps it.
  31: (d) => {
    if ((d.friends?.pierrot?.points || 0) >= 20 || d.friends?.pomni?.met) d.unlocked = { ...d.unlocked, rooms: [...new Set([...(d.unlocked?.rooms || ['bedroom']), 'circus_gate'])] };
    d.version = 32;
    return d;
  },
  // v33: Willow Bridge and Lantern Lane. Only a new flag (the skill gate hint); an open circus stays open, since both open with the Tent Gate.
  32: (d) => { d.version = 33; return d; },
  // v34: the 8 and 10 heart scenes (state.stories). Nobody has seen one, so a save that already has the hearts gets them one by one.
  33: (d) => { d.version = 34; return d; },
  // v35: SMG4's Blooper reel (state.reel) and the friends' places, which open by themselves from the quests already done.
  34: (d) => { d.version = 35; return d; },
  // v36: the friends' presents (state.presents; hearts reached before get theirs once the game is up, systems/presents.js catchUp) and the get-togethers (state.events).
  35: (d) => { d.version = 36; return d; },
  // v37: Christmas is on: the Present Job (state.job), nothing of it owned yet. The Grinch's quest gives Max's chewed sock now, not a plush without a picture.
  36: (d) => {
    const sock = (id) => (id === 'plush_grinch' ? 'chewed_sock' : id);
    if (Array.isArray(d.bag?.toys)) d.bag.toys = [...new Set(d.bag.toys.map(sock))];
    if (d.lara) {
      d.lara.favToy = sock(d.lara.favToy);
      if (d.lara.toyLove?.plush_grinch) { d.lara.toyLove.chewed_sock = d.lara.toyLove.plush_grinch; delete d.lara.toyLove.plush_grinch; }
    }
    d.version = 37;
    return d;
  },
  // v38: the lounge repaint: sofa, TV and card binder are part of the room now, so they are no longer pieces in the bag. Everything else stays where it was put; the cosy spots (state.cosy) start empty.
  37: (d) => {
    const painted = ['sofa_lilac', 'tv_rose', 'binder_moon'];
    if (Array.isArray(d.bag?.furniture)) d.bag.furniture = d.bag.furniture.filter((id) => !painted.includes(id));
    for (const slot of ['sofa', 'tv', 'card_binder']) delete d.home?.lounge?.[slot];
    d.version = 38;
    return d;
  },
  // v39: the kitchen repaint: fridge, stove, table and a cushion are part of the room now, so the loose pieces and stools leave the bag. The rose stool came from the Bow Shop: its 40 coins come back.
  38: (d) => {
    const gone = ['fridge_rose', 'stove_cream', 'kitchen_table', 'stool_sage', 'stool_rose'];
    if (Array.isArray(d.bag?.furniture)) {
      if (d.bag.furniture.includes('stool_rose') && Number.isFinite(d.daddy?.coins)) d.daddy.coins += 40;
      d.bag.furniture = d.bag.furniture.filter((id) => !gone.includes(id));
    }
    for (const slot of ['fridge', 'stove', 'table', 'stool']) delete d.home?.kitchen?.[slot];
    d.version = 39;
    return d;
  },
  // v39 -> v40: the tub and the toilet are part of the bathroom's picture now, so they leave the bag and the picks.
  39: (d) => {
    if (Array.isArray(d.bag?.furniture)) d.bag.furniture = d.bag.furniture.filter((id) => id !== 'tub_rose' && id !== 'toilet_rose');
    for (const slot of ['tub', 'toilet']) delete d.home?.bathroom?.[slot];
    d.version = 40;
    return d;
  },
  // v40 -> v41: the cream bow rug lies in the bathroom now and belongs to everyone; whoever owned it since the Bow Shop opened (v26) gets its 60 coins back.
  40: (d, from) => {
    if (Array.isArray(d.bag?.furniture)) {
      if (!d.bag.furniture.includes('carpet_cream')) d.bag.furniture.push('carpet_cream');
      else if (from >= 26 && Number.isFinite(d.daddy?.coins)) d.daddy.coins += 60;
    }
    d.version = 41;
    return d;
  },
  // v42: the kitchen's cookie jar (state.cookie). Only a new field; the new cosy spots start without habits.
  41: (d) => { d.version = 42; return d; },
  // v42 -> v43: friends come to the house and notice things: both start empty (core/state.js fills them in).
  42: (d) => { d.version = 43; return d; },
  // v43 -> v44: the bedroom has no wall art any more. Bought pieces give their coins back (the bakery picture 160; the rose cloud 70, sold since the Bow Shop opened in v26).
  43: (d, from) => {
    const paid = { bakery_wall_art: 160, bedroom_art_roses: from >= 26 ? 70 : 0 }, gone = ['bedroom_art_moon', 'bedroom_art_paw', ...Object.keys(paid)];
    if (Array.isArray(d.bag?.furniture)) {
      for (const [id, coins] of Object.entries(paid)) if (d.bag.furniture.includes(id) && Number.isFinite(d.daddy?.coins)) d.daddy.coins += coins;
      d.bag.furniture = d.bag.furniture.filter((id) => !gone.includes(id));
    }
    delete d.home?.bedroom?.wall_art;
    d.version = 44;
    return d;
  },
  // v44 -> v45: help stops after a few times (state.help). Whoever has played plenty starts without it; the circus tricks and the card duel only when she did those.
  44: (d) => {
    const n = (v) => (Number.isFinite(v) ? v : 0), plenty = Object.values(d.skills || {}).reduce((t, s) => t + n(s?.level), 0) + n(d.bakery?.shifts) + n(d.noodle?.shifts) >= 4;
    d.help = { cards: {}, poor: {}, tips: {} };
    if (plenty) {
      for (const move of ['ring', 'stir', 'rub', 'hold', 'trace']) d.help.cards[move] = 2;
      for (const line of ['throw', 'tug', 'cuddle', 'wake', 'bowl', 'potty', 'dig', 'map', 'toys', 'care', 'training', 'cups']) d.help.tips[line] = 3;
      if (n(d.bakery?.shifts) >= 4) for (const line of ['dark', 'goose']) d.help.tips[line] = 3;
    }
    for (const act of ['juggle', 'hats']) if (d.acts?.[act]) d.help.cards[act] = 2;
    if (Object.keys(d.duels?.foes || {}).length) d.help.tips.duel = 3;
    d.version = 45;
    return d;
  },
  // v45 -> v46: one Friend Pack a day, out of 18 cards. The old packs promised an Epic in every tenth one: whoever has opened some towards the next gets one she is missing, to choose (or the 20 coins a spare one is worth).
  45: (d) => {
    if ((d.cards?.packs?.opened || 0) % 10 > 0) {
      const missing = ['vaggie', 'wishing_star', 'alastor', 'caine'].filter((id) => !(d.cards.owned?.[id] > 0));
      if (missing.length) d.cards.picks = [{ why: 'promise', ids: missing }];
      else if (Number.isFinite(d.daddy?.coins)) d.daddy.coins += 20;
    }
    d.version = 46;
    return d;
  },
  // v46 -> v47: beating a step gives a card to choose. Every step beaten before gets its choice now, once (data/duelFoes.js `prizes`).
  46: (d) => {
    const won = Object.entries(d.duels?.foes || {}).flatMap(([who, f]) => (FOES[who]?.prizes || []).slice(0, Math.max(0, Math.floor(f?.best) || 0)).map((ids, step) => ({ why: 'step', ids: [...ids], who, step })));
    if (won.length) (d.cards ||= {}).picks = [...(d.cards.picks || []), ...won];
    if (d.duels) d.duels.cards = { day: 0, today: 0 };
    d.version = 47;
    return d;
  },
  // v47 -> v48: good care days are counted from now on (nobody wrote them down before).
  47: (d) => { d.careDays = { day: 0, did: [], good: 0 }; d.version = 48; return d; },
  // v48 -> v49: the Card Cup, and cards that shimmer. Nothing to carry over: nobody has either yet.
  48: (d) => { d.version = 49; return d; },
  // v49 -> v50: the third copy of a card makes it shiny. Whoever has three or more already has shiny ones; every copy stays.
  49: (d) => {
    const three = Object.entries(d.cards?.owned || {}).filter(([, n]) => n >= 3).map(([id]) => id);
    if (d.cards) d.cards.shiny = [...new Set([...(d.cards.shiny || []), ...three])];
    d.version = 50;
    return d;
  },
  // v50 -> v51: things that open are told once. What an older save has open already counts as told ('*', systems/openings.js).
  50: (d) => { d.told = ['*']; d.version = 51; return d; },
  // v51 -> v52: eight new cards. Whoever had emptied the shop finds it open again for the new ones alone. A page of the binder that was full pays (if it hadn't yet) and stays paid. A step beaten before whose
  // prize has a new card in it now can be won once more for that prize (data/duelFoes.js `prizes`).
  51: (d) => {
    const c = d.cards, n = (id) => c?.owned?.[id] || 0;
    if (c) {
      const sold = ['tari', 'niffty', 'gangle', 'yuji', 'luigi', 'megumi', 'ragatha', 'kinger', 'happy_hop', 'cosy_bow', 'warm_cuddle', 'jingle_bell', 'meggy', 'toge', 'charlie', 'zooble', 'tickle_time', 'golden_collar'];
      const { done, ...packs } = c.packs || {};
      c.packs = { ...packs, gone: done || sold.every((id) => n(id) >= 2) ? sold : [] };
      const pages = { jujutsu: ['yuji', 'megumi', 'toge', 'panda', 'gojo_blindfold', 'gojo', 'mahito'], smg4: ['tari', 'luigi', 'meggy', 'smg4_blue_cap', 'smg4'], grinch: ['grinch', 'max'],
        lara: ['happy_hop', 'cosy_bow', 'warm_cuddle', 'jingle_bell', 'tickle_time', 'golden_collar', 'wishing_star', 'moon_sprite', 'goose_attack', 'daddys_hug', 'pierrot'] };
      for (const [page, ids] of Object.entries(pages)) if (!c.pages?.includes(page) && ids.every(n)) {
        c.pages = [...(c.pages || []), page];
        if (Number.isFinite(d.daddy?.coins)) d.daddy.coins += ids.length * 5;
      }
      if (c.starter) d.notes = [{ t: Date.now(), icon: '🃏', text: 'Eight new cards are out! The binder says how to get each one.', when: `Day ${d.clock?.day || 1}` }, ...(Array.isArray(d.notes) ? d.notes : [])];
    }
    const fresh = { gojo: [0, 2], mahito: [3], vox: [3], pomni: [3], pierrot: [1, 2], smg4: [2], grinch: [0, 1] };
    // (A save from before the prizes were chosen has just been given its choices out of today's lists: those steps are done.)
    const news = ['gojo_day_off', 'nanami', 'smg3', 'jester', 'ticket_master', 'golden_ticket', 'stolen_sack', 'cindy_lou'];
    const waits = (who, step) => (Array.isArray(c?.picks) ? c.picks : []).some((p) => p?.why === 'step' && p.who === who && p.step === step && p.ids?.some((id) => news.includes(id)));
    for (const [who, f] of Object.entries(d.duels?.foes || {})) if (f) f.again = (fresh[who] || []).filter((step) => step < f.best && !waits(who, step));
    d.version = 52;
    return d;
  },
  // v52 -> v53: the Jester and the Ticket Master. The tent now also asks for Pierrot's flyers: one that stands already stays up. Their story starts on the next visit to the Tent Gate.
  52: (d) => {
    const hearts = Math.floor((d.friends?.pierrot?.points || 0) / 10), rooms = Array.isArray(d.unlocked?.rooms) ? d.unlocked.rooms : ['bedroom'];
    if (hearts >= 2 && (d.clock?.day || 1) >= 4 && !rooms.includes('circus_gate')) d.unlocked = { ...d.unlocked, rooms: [...rooms, 'circus_gate'] };
    d.version = 53;
    return d;
  },
  // v53 -> v54: the park's training ring and Mahito's new front door. The seven loose pieces that stood there cost nothing and are gone; whatever was chosen in the park goes with them.
  53: (d) => {
    const old = ['burrow_prank', 'train_mat', 'train_hurdle', 'train_poles', 'train_tunnel', 'train_cones', 'train_signpost'], had = Array.isArray(d.bag?.furniture) ? d.bag.furniture : [];
    if (d.bag) d.bag.furniture = had.filter((id) => !old.includes(id));
    if (d.home) delete d.home.park;
    const t = d.circus?.ticket;
    if (Number.isFinite(t?.room)) t.room = Math.max(0, t.room - had.filter((id) => old.includes(id)).length);   // the Ticket Master counted them too
    d.burrow = { n: 0, day: 0 };
    d.version = 54;
    return d;
  },
  // v54 -> v55: the friends and each other. Nothing seen, nothing heard yet: a save that is far along gets the little scenes one a day.
  54: (d) => {
    d.cross = { day: 0, seen: [], heard: {} };
    d.version = 55;
    return d;
  },
  // v55 -> v56: tracking and the keepsakes. Nothing followed yet. Whoever bought the lilac moon rug keeps it; the shop doesn't sell it any more, it is a prize now.
  55: (d) => {
    d.scents = { n: 0, last: 0, now: null, zone: null, found: [], rug: false };
    if (d.shop?.hold === 'carpet_lilac') d.shop.hold = null;
    if (Array.isArray(d.shop?.shelf)) d.shop.shelf = d.shop.shelf.filter((id) => id !== 'carpet_lilac');
    d.version = 56;
    return d;
  },
  // v56 -> v57: tricks and habits. Her lessons count at once (a skill's trick goes by its level); the friends' tricks and her habit start empty.
  56: (d) => {
    d.tricks = {};
    d.habits = {};
    d.version = 57;
    return d;
  },
  // v57 -> v58: Odin lives in the house. He was always there, so nobody meets him: his first needs come a few days from now.
  57: (d) => {
    d.odin = { room: 'lounge', day: 0, next: {}, need: null, ill: null, well: 0, fed: 0, bite: 0, stared: 0, sweet: 0, thanked: 0, told: 0, cares: 0, met: false, last: [], heard: {} };
    d.version = 58;
    return d;
  },
  // v58 -> v59: morning coins come after a day on which something was done: today counts. The doll stand has left the lounge, the dolls live on their own page of the Collection. Nobody loses a doll; whoever bought the bookcase for them gets its 150 coins back.
  58: (d) => {
    const stands = ['plush_shelf_rose', 'plush_shelf_lilac'], had = Array.isArray(d.bag?.furniture) ? d.bag.furniture : [], paid = had.includes('plush_shelf_lilac') && Number.isFinite(d.daddy?.coins);
    if (paid) d.daddy.coins += 150;
    if (d.daddy) d.daddy.busyDay = d.clock?.day || 1;
    if (d.bag) d.bag.furniture = had.filter((id) => !stands.includes(id));
    delete d.home?.lounge?.plush_shelf;
    if (d.shop?.hold === 'plush_shelf_lilac') d.shop.hold = null;
    if (Array.isArray(d.shop?.shelf)) d.shop.shelf = d.shop.shelf.filter((id) => id !== 'plush_shelf_lilac');
    const t = d.circus?.ticket;
    if (Number.isFinite(t?.room)) t.room = Math.max(0, t.room - had.filter((id) => stands.includes(id)).length);   // the Ticket Master counted them too
    if (paid || d.bag?.toys?.some?.((id) => String(id).startsWith('plush_'))) d.notes = [{ t: Date.now(), icon: '🎀', text: `Her dolls have moved: they live in the Collection now, tap one and she plays with it.${paid ? ' You got 150 🪙 back for the stand.' : ''}`, when: `Day ${d.clock?.day || 1}` }, ...(Array.isArray(d.notes) ? d.notes : [])];
    d.version = 59;
    return d;
  },
  // v59 -> v60: friends have real conversations now and don't repeat themselves: nothing told and nothing heard yet. Whoever knows Lara well starts with the first ones, one a day
  59: (d) => {
    d.talks = { told: [], heard: {}, today: {} };
    d.version = 60;
    return d;
  },
  // v60 -> v61: no more seeds. Every one in the bag becomes 6 coins, told once
  60: (d) => {
    const finds = d.bag?.finds || {}, seeds = ['seed_blossom', 'seed_sprout', 'seed_lavender'].reduce((n, id) => n + (finds[id] > 0 ? Math.floor(finds[id]) : 0), 0);
    if (d.bag) d.bag.finds = Object.fromEntries(Object.entries(finds).filter(([id]) => !id.startsWith('seed_')));
    if (seeds && Number.isFinite(d.daddy?.coins)) {
      d.daddy.coins += seeds * 6;
      d.notes = [{ t: Date.now(), icon: '🪙', text: `There are no seeds in the ground any more. Hers became ${seeds * 6} 🪙, and she digs up more cards now.`, when: `Day ${d.clock?.day || 1}` }, ...(Array.isArray(d.notes) ? d.notes : [])];
    }
    d.version = 61;
    return d;
  },
  // v61 -> v62: whoever loses again and again to the same friend finds them a little easier: nobody has a row of losses yet (systems/battles.js)
  61: (d) => {
    for (const f of Object.values(d.duels?.foes || {})) if (f) f.lost = {};
    d.version = 62;
    return d;
  },
  // v62 -> v63: the little guide (systems/nextSteps.js): the first ten minutes are long over, but for a game that has only just begun
  62: (d) => {
    const day = d.clock?.day || 1;
    d.guide = { first: day <= 1 && !(d.stats?.digs > 0), fed: day > 1 || Object.keys(d.cooked || {}).length > 0, lead: {} };
    d.version = 63;
    return d;
  },
  // v63 -> v64: digging quests have a little moment at each find (systems/questBeats.js): whoever has dug already sees the second one only
  63: (d) => {
    for (const f of Object.values(d.friends || {})) if (f) f.questBeat = f.questOn && (d.stats?.digs || 0) - (f.questDigs || 0) > 0 ? 1 : 0;
    d.version = 64;
    return d;
  },
  // v64 -> v65: every day has a main thing (systems/chapter.js). been = null: the places that are open already are no news (filled in when the game starts)
  64: (d) => {
    d.chapter = { day: 0, key: null, done: null, line: null, card: 1, told: 0, since: {}, led: {}, been: null };
    d.version = 65;
    return d;
  },
  // v65 -> v66: a dish done with three stars twice can be cooked in one short step: a dish that has its three stars has done it once
  65: (d) => {
    d.threes = Object.fromEntries(Object.entries(d.cooked || {}).filter(([, stars]) => stars === 3).map(([id]) => [id, 1]));
    d.version = 66;
    return d;
  },
  // v66 -> v67: a new game begins with a love letter; whoever plays already never sees it
  66: (d) => {
    d.welcomed = true;
    d.version = 67;
    return d;
  },
};
