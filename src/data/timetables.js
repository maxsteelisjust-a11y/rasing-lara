// Where every friend is through the day (rules: systems/whereabouts.js; walking about in the park and in town: scenes/strolls.js; test: tools/test_whereabouts.mjs).
// PLANS = the day plans, one a game day for everybody together, in turn: the days differ a little, and nobody is ever in each other's way.
// TIMETABLES: per friend and plan the blocks of a day, [from hour, where, or]:
//   own = their own place (`den` in data/visitors.js) | park | town | noodle (in town, and a guest at the Noodle Bar only) | away (out of sight: AWAY has the words).
//   or = where they are instead while their own place is still shut to Lara, or while they may not come to town yet (data/guests.js). Without it: at home.
// SEASON_TIMES = one timetable for every day of a season, in place of the plans.
// Keep to this (the test looks): never more than MOST friends in one place, whatever is open yet; everyone met can be found every day; at least TOWN_HOURS in a row in town while the bakery is open,
// for everybody who can want to be served there, and at the hour their own words name (Jax says between noon and four).
export const PLANS = ['a', 'b', 'c'];
export const MOST = 3;
export const TOWN_HOURS = 5;

export const TIMETABLES = {
  gojo: {
    a: [[0, 'own'], [9, 'park'], [13, 'own'], [16, 'park'], [19, 'town']],
    b: [[0, 'own'], [10, 'park'], [14, 'own'], [17, 'park'], [19, 'town']],
    c: [[0, 'own'], [9, 'park'], [12, 'own'], [15, 'park'], [18, 'own'], [19, 'town']],
  },
  vox: {   // a longer show in the park until the studio is open
    a: [[0, 'own'], [10, 'park'], [14, 'own', 'park'], [16, 'own'], [18, 'town']],
    b: [[0, 'own'], [10, 'park'], [14, 'own', 'park'], [15, 'own'], [18, 'town']],
    c: [[0, 'own'], [11, 'park'], [15, 'own'], [18, 'town']],
  },
  smg4: {   // dinner at the Noodle Bar once the filming is done
    a: [[0, 'own'], [8, 'town'], [13, 'park'], [17, 'own'], [20, 'noodle'], [21, 'own']],
    b: [[0, 'own'], [8, 'town'], [13, 'own'], [14, 'park'], [18, 'own'], [20, 'noodle'], [21, 'own']],
    c: [[0, 'own'], [8, 'town'], [13, 'own'], [15, 'park'], [19, 'own'], [20, 'noodle'], [21, 'own']],
  },
  mahito: {   // until Lara is asked in he spends those hours in the park, and the evening down in his burrow
    a: [[0, 'away'], [6, 'own', 'park'], [10, 'town'], [15, 'park'], [17, 'own', 'park'], [19, 'own', 'away'], [22, 'away']],
    b: [[0, 'away'], [7, 'own', 'park'], [10, 'town'], [15, 'park'], [17, 'own', 'park'], [19, 'own', 'away'], [22, 'away']],
    c: [[0, 'away'], [6, 'own', 'park'], [9, 'town'], [14, 'park'], [19, 'own', 'away'], [22, 'away']],
  },
  pierrot: {   // own = the empty Stage, where he practises; until it is open, a look round the park before noon
    a: [[0, 'away'], [8, 'own'], [11, 'own', 'park'], [13, 'town'], [18, 'park'], [22, 'away']],
    b: [[0, 'away'], [9, 'own'], [11, 'own', 'park'], [13, 'own'], [15, 'town'], [20, 'park'], [22, 'away']],
    c: [[0, 'away'], [8, 'own'], [11, 'own', 'park'], [13, 'town'], [18, 'park'], [22, 'away']],
  },
  pomni: {
    a: [[0, 'own'], [15, 'town'], [19, 'own']],
    b: [[0, 'own'], [8, 'park'], [10, 'own'], [13, 'town'], [17, 'own']],
    c: [[0, 'own'], [15, 'town'], [19, 'own']],
  },
  jax: {
    a: [[0, 'own'], [12, 'town'], [17, 'own']],
    b: [[0, 'own'], [8, 'park'], [10, 'own'], [12, 'town'], [17, 'own']],
    c: [[0, 'own'], [9, 'park'], [11, 'own'], [12, 'town'], [17, 'own']],
  },
  // Never in town. Until the mountain is open the park is where to find them, in the evening.
  grinch: {
    a: [[0, 'own'], [20, 'park'], [22, 'own', 'park']],
    b: [[0, 'own'], [20, 'own', 'park']],
    c: [[0, 'own'], [20, 'own', 'park'], [21, 'park'], [22, 'own', 'park']],
  },
};
TIMETABLES.max = TIMETABLES.grinch;   // where one is, the other is

export const SEASON_TIMES = {
  christmas: { grinch: [[0, 'own'], [19, 'park']], max: [[0, 'own'], [19, 'park']] },
};

/** What a friend who is out of sight is doing, for the note on the door. */
export const AWAY = { mahito: 'asleep under the armchair', pierrot: 'asleep backstage' };

// Words: the note on a friend's door (scenes/doorNote.js), the Friends page, the Map.
export const WHERE_TEXT = {
  now: (place, until) => `📍 ${place} until ${until}`,
  next: (place, from) => `${place} from ${from}`,
  house: '🏠 At Lara’s house',
  out: { park: 'in the park', town: 'in town', house: 'at Lara’s house', home: 'at home' },
  note: (names, many, where) => `${names} ${many ? 'are' : 'is'} ${where}`,
  back: (time) => `Back at ${['0:00', '24:00'].includes(time) ? 'midnight' : time}`,
  playOut: (name, where, time) => `${name} is ${where}. Back at ${time} ✨`,
};
