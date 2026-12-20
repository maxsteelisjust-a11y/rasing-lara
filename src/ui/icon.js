// Button icon from data: the picture (img, from assets) if there is one, else the emoji (icon).
import { url } from '../core/assets.js';

export const iconHtml = (s) => (s.img ? `<img src="${url(s.img)}" alt="" draggable="false">` : s.icon);
