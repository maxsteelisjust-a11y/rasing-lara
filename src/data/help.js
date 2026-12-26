// How often help is shown (rules: systems/help.js). cards = help cards in minigames, per type of move; care = how often a hand shows a move in bath, brushing and cooking until it was done right once, wait = and it comes back when nothing right has happened for so many ms (the line stands there always); tips = every other little how-to line, per line;
// poor = this many bad goes at one move in a row bring its card back once.
export const HELP = { cards: 2, care: 3, wait: 4000, tips: 3, poor: 2 };
// The tip about the long sleep (ui/longSleep.js): in the first `days` days, `most` times in all; a save that is older hears it once.
export const SLEEP_TIP = { days: 3, most: 3, text: 'Done for today? Hold her bed for a long sleep 🌙' };
