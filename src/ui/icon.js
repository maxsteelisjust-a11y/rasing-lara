// Pictures instead of emoji: `iconHtml` for a button of the dock or the ring (img, else icon), `pic` for a thing in a page (`pic`, its painted icon in data/skills.js, rooms.js, zones.js, meetings.js or careMenu.js, else its emoji `icon`).
// Inside running text the emoji stays.
import { url } from '../core/assets.js';

export const iconHtml = (s) => (s.img ? `<img src="${url(s.img)}" alt="" draggable="false">` : s.icon);
export const pic = (it, cls = 'big') => (it.pic && url(it.pic) ? `<img class="${cls} pic" src="${url(it.pic)}" alt="">` : `<span class="${cls}">${it.icon || '🏠'}</span>`);
