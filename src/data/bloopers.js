// SMG4's Blooper reel (docs/FRIENDS_PLAN.md §4): one still a game day of something Lara did, printed in his Edit Bay and kept in the Journal's Collection.
// Rules: systems/bloopers.js, frame and strip: ui/reel.js. Each: img = one of her pose pictures, text = SMG4's caption (at most 12 words, nobody else's name but Mario's), did = the memories
// (systems/memories.js) that put it on today's tape; without it = something she does every day. A new still = one line here.
export const REEL = {
  title: 'Blooper reel',
  hint: 'SMG4 films everything. One still a day, from what Lara really did.',
  print: '🎞️ Print today’s still',
  tomorrow: 'Today’s still is printed. New tape tomorrow!',
  empty: 'Nothing new on tape. Play, cook, dig or cuddle, then come back.',
  full: 'That’s the whole reel, legend. It’s going on a wall. All of them.',
  locked: 'SMG4 prints these in his Edit Bay.',
};

export const BLOOPERS = {
  yawn:     { img: 'lara/yawn', text: 'Take one. She yawned through my entire speech.' },
  tilt:     { img: 'lara/tilt', text: 'Me explaining the plot. That’s her face.' },
  sleep:    { img: 'lara/sleep_smile', text: 'Asleep on set. Still the best actor here.' },
  stretch:  { img: 'lara/stretch', text: 'Does her own stunts. And her own yoga.' },
  run:      { img: 'lara/run', text: 'I said ACTION. I did not say where.' },
  startled: { img: 'lara/startled', text: 'The moment she saw our budget.' },
  look:     { img: 'lara/look', text: 'Continuity error. The fluff moved.' },
  eat:      { img: 'lara/eat', did: ['meal', 'snack'], text: 'She ate the prop. We only had one prop.' },
  shake:    { img: 'lara/shake', did: ['bath'], text: 'The water scene. My camera is also wet now.' },
  sniff:    { img: 'lara/sniff', did: ['dig'], text: 'Detective Lara and the Case of the Smell.' },
  pounce:   { img: 'lara/pounce', did: ['toy'], text: 'Attack of the Fluff. Rated W, for woof.' },
  tug:      { img: 'lara/tug', did: ['toy'], text: 'Negotiating with the costume department.' },
  carry:    { img: 'lara/carry', did: ['toy'], text: 'She stole the microphone. It’s hers now.' },
  paw:      { img: 'lara/paw', did: ['train'], text: 'High five! Wasn’t filming. High five again!' },
  bow:      { img: 'lara/bow', did: ['train', 'cup'], text: 'She bowed before the show. That’s confidence.' },
  celebrate: { img: 'lara/celebrate', did: ['cup', 'praise'], text: 'And the award goes to… I made the award.' },
  belly:    { img: 'lara/belly', did: ['belly'], text: 'Lead actress won’t get up. Union rules.' },
  pet:      { img: 'lara/pet', did: ['pet'], text: 'Make-up took three hours. Worth it.' },
  lap:      { img: 'lara/lap', did: ['cuddle'], text: 'Between takes. Do NOT disturb the star.' },
  howl:     { img: 'lara/howl', did: ['friend'], text: 'Sound check. The neighbours checked too.' },
};
