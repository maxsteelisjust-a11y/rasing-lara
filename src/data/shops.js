// The town's two shops (docs/TOWN_PLAN.md §6): when the Bow Shop opens, Mahito's reshaping recipes and every word the shops show. Item prices live with
// each item (accessories.js, toys.js, furniture.js: `stock` marks the town's own goods); shelf size and buy-back prices = ECONOMY.shops.
export const BOW_SHIFTS = 1;          // finished bakery shifts before the Bow Shop opens (the Curio Shop opens on the first dig find)

export const CRAFTER = 'mahito';      // the visitor who reshapes finds, once they qualify (data/guests.js)
export const CRAFTS = {               // charm (data/accessories.js, its price = what a reshaping costs): the finds it uses up
  charm_feather: { forage_feather: 3 },
  charm_rose:    { forage_rose: 3 },
  charm_moon:    { forage_moonstone: 3 },
  charm_locket:  { forage_feather: 1, forage_rose: 1, forage_moonstone: 1 },
};

export const SHOP_TEXT = {
  bow: {
    name: 'Bow Shop', icon: '🎀',
    shut: 'The Bow Shop opens after Lara’s first shift at the bakery. 🎀',
    opened: 'The Bow Shop in town is open! Tap its window.',
    hint: 'New things every day. 📌 keeps one here until you buy it.',
    bare: 'You bought the lot! Fresh things tomorrow. 💗',
    bought: { wear: 'It’s in Lara’s dress-up box!', toy: 'It’s in her toy basket!', home: 'Put it out with Decorate.' },
    poor: 'Not enough coins yet.',
  },
  // A visitor's own rack in the Bow Shop, by visitor id (the accessory's `stock`).
  racks: {
    vox: { title: '📺 Vox’s Premium rack', note: 'It is the Cream bow with his logo on it. He insists it is different.' },
  },
  curio: {
    name: 'Curio Shop', icon: '🔮',
    shut: 'The shutter is down. It opens once Lara has dug something up. ✨',
    sell: 'Spare finds', sellNone: 'Nothing spare to sell. Go digging!',
    seeds: 'Keep those. You’ll want a garden.',
    bench: 'Mahito’s reshaping bench', benchLine: '“Bring me bits, little one. I’ll make them pretty.”',
    done: '“Hee hee. It didn’t want to be a charm.”',
    packs: 'Friend Packs', packsNote: 'The same pack as in your binder: one a day, here or there.',
  },
  away: (from, to) => `Back ${from} to ${to}`,
};
