// Habits (docs/REFINE_PLAN.md §5): what Daddy did most with Lara in the last DAYS game days on which something was done tints what she does by herself (`habit` in data/behaviours.js) and what she says about it. Rules: systems/habits.js.
// Nothing is lost or locked: it drifts back as the days go by. On the save: state.habits = { game day: { cuddle, train, dig, play, cook: points } }.
// KINDS: on = [[bus event, points]]; label = the line on her Journal page. most = points one kind can get on one day, so one long evening does not turn her into somebody else;
// sure = that many points in all before she has a habit; share = how big a part of them the top one needs.
export const HABITS = {
  days: 7, most: 12, sure: 14, share: 0.32,
  kinds: {
    cuddle: { icon: '💗', on: [['lara:petted', 2], ['lara:cuddled', 3], ['lara:rolled', 1]], label: 'Lately: a cuddle bug, full time' },
    train: { icon: '🏅', on: [['train:done', 3]], label: 'Lately: a very serious student' },
    dig: { icon: '⛏️', on: [['dig:done', 3], ['scent:found', 3]], label: 'Lately: a proper little digger' },
    play: { icon: '🎾', on: [['toy:played', 3]], label: 'Lately: toys first, questions later' },
    cook: { icon: '🍳', on: [['cook:end', 4]], label: 'Lately: the kitchen’s official taster' },
  },
  mixed: 'Lately: a bit of everything',
};
