// Every day is a small chapter (docs/STORY_DAYS.md): the one main thing of a day, picked in the morning (systems/chapter.js), and its words: the card when she wakes (ui/dayCard.js), the first line of What next? and the diary line of the evening.
// KINDS, best first: big = a big moment (one a day). short / text / diary = its words ({who}, {title}, {place}); step = the hint of data/nextSteps.js whose words it borrows instead. go = where it leads (systems/wayTo.js).
// gone = done as soon as it is not there any more (so are the small ones).
// patient = so many days it lets the others go before it (last: a friend's 10-heart scene, so that everybody's first big one comes first). small = only when there is nothing else, in the order they stand here; among those of the same worth the one that has waited longest comes first.
export const CHAPTERS = {
  from: 2,        // the first day with a card: day 1 is hers alone
  tries: 2,       // so many mornings a thing may be the main one, then it lets others go first
  late: 180,      // what has to wait longer than this (game minutes) lets something of the same worth go first, and stands second in What next?
  slow: 2 / 3,    // her needs go down at this pace while the main thing is open
  title: (day) => `Day ${day}`,
  go: 'Go', later: 'Later',
  done: '📖 That was today’s chapter. Play on, or hold her bed: good night whenever you like 🌙',
  evening: { icon: '🌙', short: 'Done for today? Her bed is warm', text: 'Today’s chapter is told. Play on as long as you like, or hold her bed: a nap, or a long sleep until tomorrow.' },
  diary: (day, text) => `Day ${day}: ${text}`,
  kinds: {
    meet: { big: true, icon: '👋', short: 'Somebody new is about', text: 'Somebody new is about: {place}. Look for the “!”.', diary: 'Lara met {who}.' },
    circus: { big: true, patient: 4, step: 'circus', diary: 'a night at the circus, “{title}”.' },
    big: { big: true, last: 6, icon: '💗', short: '{who} has something to tell', text: '{who} has something to tell her today. Look for the 💗.', diary: '“{title}”, with {who}.' },
    cross: { big: true, patient: 4, icon: '👀', short: 'Her friends are up to something', text: 'Her friends are up to something: {place}. Go and look.', diary: 'her friends and “{title}”.' },
    place: { big: true, patient: 1, icon: '🚪', short: '{place} is open now', text: '{place} is open. Go and have a look around.', diary: 'the first time at {place}.' },
    own: { big: true, icon: '💗', short: '{who}: {title}', text: '{hint}', diary: '“{title}”, with {who}.' },
    party: { big: true, icon: '{icon}', short: '{title} today!', text: '{title}! Her friends come along. Look for the {icon}.', diary: '{title} with her friends.' },
    keep: { step: 'scent', diary: 'paw prints, followed to their end.' },
    close: { icon: '💗', short: '{who} wants to ask something', text: '{who} has something to ask. Look for the “!” over their head.', diary: '{who} asked for something: “{title}”.' },
    done: { icon: '📜', short: '{who}: {title}', text: '“{title}” is done. {who} would love to hear about it.', diary: '“{title}”, done for {who}.' },
    quest: { icon: '📜', short: '{who}: {title}', text: '{hint}', diary: '“{title}”, for {who}.' },
    again: { icon: '{icon}', short: '{title} today!', text: '{title}! Her friends come along. Look for the {icon}.', diary: '{title} with her friends.' },
    ask: { icon: '❗', short: '{who} has something to ask', text: '{who} has something to ask. Look for the “!” over their head.', diary: '{who} asked for something: “{title}”.' },
    talk: { icon: '💬', short: '{who} wants a chat', text: '{who} has a story for her: {place}.', diary: 'a long chat with {who}.' },
    newcup: { gone: true, step: 'card_cup', diary: 'the first Card Cup on the circus stage.' },
    puppet: { small: true, icon: '🎭', short: 'A new puppet story', text: 'Pierrot has a new puppet story on the circus stage.', diary: 'a puppet story from Pierrot.' },
    cardcup: { small: true, step: 'card_cup', diary: 'cards on the circus stage.' },
    act: { small: true, icon: '🎪', short: 'A show with {who}', text: '{who} is up for “{title}” on the circus stage. Tap Acts.', diary: 'on the circus stage with {who}.' },
    cup: { small: true, icon: '🏆', short: 'Ready for the {title}', text: 'She is ready for the {title} ({place}). Tap Cups in the park.', diary: 'the {title}.' },
    battle: { small: true, icon: '🃏', short: 'A battle with {who}', text: '{who} is up for a card battle. Open the Journal: Cards.', diary: 'cards with {who}.' },
    walk: { small: true, icon: '🐾', short: 'Say hello to {who}', text: '{who} is out today: {place}.', diary: 'an easy day, with {who}.' },
  },
  /** Places of their own that are worth a first look. */
  places: ['noodle_bar', 'mahito_burrow', 'gojo_academy', 'lara_live', 'glitch_studio', 'grinch_ledge'],
  /** A running quest is a thing for today when so much is still missing at most. */
  near: { skill: 1, count: 4 },
};
