// Full screen: hides the browser bars so the room gets the whole phone. Button in the HUD, plus
// (if the setting is on) on Daddy's first tap. Falls back quietly where the browser refuses.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { toast } from './toast.js';

const doc = document;
const el = doc.documentElement;
const request = el.requestFullscreen || el.webkitRequestFullscreen;

export const fullscreen = {
  supported: () => !!request && doc.fullscreenEnabled !== false,
  active: () => !!(doc.fullscreenElement || doc.webkitFullscreenElement),

  async enter({ quiet = false } = {}) {
    if (this.active()) return true;
    if (!this.supported()) { if (!quiet) toast('Full screen isn\'t allowed here · open the game in its own tab, or add it to your home screen'); return false; }
    try {
      await request.call(el, { navigationUI: 'hide' });
      screen.orientation?.lock?.('portrait').catch(() => {});
      return true;
    } catch {
      if (!quiet) toast('Full screen was blocked here · try opening the game in its own tab');
      return false;
    }
  },

  exit() { (doc.exitFullscreen || doc.webkitExitFullscreen)?.call(doc); },

  toggle() { return this.active() ? this.exit() : this.enter(); },
};

export function initFullscreen() {
  const btn = doc.getElementById('fs');
  btn?.addEventListener('click', () => fullscreen.toggle());
  const mark = () => { btn?.classList.toggle('on', fullscreen.active()); bus.emit('view:resized'); };
  doc.addEventListener('fullscreenchange', mark);
  doc.addEventListener('webkitfullscreenchange', mark);
  // First tap anywhere goes full screen (browsers only allow it from a tap).
  const first = () => {
    doc.removeEventListener('pointerup', first, true);
    if (state.settings.fullscreen && fullscreen.supported()) fullscreen.enter({ quiet: true });
  };
  doc.addEventListener('pointerup', first, true);
}
