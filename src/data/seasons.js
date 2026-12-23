// Seasonal events from the real calendar (DESIGN §18.5). `from` / `to` = [month, day] (a season may cross New Year), `scene` = the first day of its big scene
// (Christmas: the end of The Present Job, data/presentJob.js). `off: true` would hide a season again (docs/CONTENT_RULES.md).
// What a season shows: the park and town snow (zones `ambient.seasonal`), the lounge tree (rooms `slots.tree.season`), where and in what the Grinch and Max stand (visitors `festive`).
export const SEASONS = {
  christmas: { name: 'Christmas', from: [12, 20], to: [1, 6], scene: [12, 24] },
};
