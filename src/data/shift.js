// What every job in town shares (Lara's Bakery = data/bakery.js, the Noodle Bar = data/noodleBar.js): how often an order grows, a visitor turns up or something
// goes wrong. The rules are systems/shiftJob.js, pay and stars are ECONOMY.bakery for both, so neither job is worth more than the other.
// A JOB is { id (= its place in data/zones.js), save (its part of the save), hours [open, shut) in game minutes, pieces, touches, surprises, goosePays, notes (B.'s),
//   text, lines { who: what they say }, cheapest (the base Vox wants) }.
// pieces: kind 'base' (one per tray), 'topping' (any number) or 'extra' (on the shelf only while a customer wants it); star = the bakery star that opens it;
//   lay = where toppings lie on that base when it is not flat: { y, size, spread } on the counter, room units.
export const EXTRA_FROM = 3;                   // from this star an order may ask for a second topping…
export const EXTRA_CHANCE = 0.45;              // …this often
export const GUEST_CHANCE = 0.6;               // a visitor who may come (systems/guests.js) turns up this often
export const SURPRISE_CHANCE = 0.35;           // at most one surprise per shift, from the second shift on

// When a job is open and who comes when (systems/jobHours.js): on the door in the street, on the Jobs page, on the Map and beside a running quest. Every time comes from the data.
export const HOURS = {
  open: (hours) => `Open ${hours}`, shut: (at) => `Closed · opens at ${at}`, sold: (at) => `Sold out · opens at ${at}`,                       // the door
  until: (at) => `Open until ${at}`, opens: (at) => `Opens at ${at}`,                                                                       // the Map
  now: (time, what) => `🕐 ${time} · ${what}`, closes: (at) => `Closes at ${at}`,                                                           // the Jobs page
  comes: (name, hours, when) => `${name} comes ${hours} · ${when}`,                                                                          // a running quest
  here: 'here now', minutes: (n) => `in ${n} minutes`, hours: (n) => `in ${n} hour${n > 1 ? 's' : ''}`, tomorrow: (at) => `tomorrow from ${at}`,
};
