// The one content switch (docs/CONTENT_RULES.md): an item with `off: true` is finished but invisible everywhere, and `uses` says what an item may be used for.
// Every list a screen builds from a data table goes through liveIds()/liveEntries()/isOn(), never its own `if (!off)`.
export const isOn = (item) => !!item && !item.off;
export const liveIds = (table) => Object.keys(table).filter((id) => isOn(table[id]));
export const liveEntries = (table) => Object.entries(table).filter(([, item]) => isOn(item));
export const liveValues = (table) => Object.values(table).filter(isOn);
/** Is this item switched on AND listed for this use? (uses: 'feed' | 'gift' | 'cook' | 'quest' | 'plant' | 'sell' | 'craft' | 'wear' | 'place' | 'play') */
export const canUse = (item, use) => isOn(item) && !!item.uses?.includes(use);
