// Seasonal events from the real calendar (DESIGN §18.5). `from` / `to` = [month, day] (a season may cross New Year), `scene` = the first day
// its meeting scene can play. CHRISTMAS_OFF is the ONE switch for the whole Christmas batch (the Grinch + Max, their cards, plush, quests, the
// meetings, the lounge tree, the festive dress-up pieces, the park snow): while it is true none of it shows anywhere (docs/CONTENT_RULES.md).
export const CHRISTMAS_OFF = true;

export const SEASONS = {
  christmas: { name: 'Christmas', from: [12, 20], to: [1, 6], scene: [12, 24], off: CHRISTMAS_OFF },
};
