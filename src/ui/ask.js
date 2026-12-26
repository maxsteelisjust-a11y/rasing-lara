// A small card in the middle of the screen that asks one thing: a title, a few words and its buttons (the careful answer always left, the one that does it right). A tap beside it is the careful answer.
// `ask` = yes or no; `card` = any buttons, and it can stay open while something is done on it. Styles: the end of ui/style.css.
import { bus } from '../core/bus.js';

let open = null;

/** Show a card. buttons: [{ id, label, hot, danger, wide: a row of its own }]; onTap(id, el) may return true to keep it open; look = a class of its own (a tap beside such a card does nothing), shown(el) = it is up. Resolves with the last button's id (null = closed). */
export function card({ icon = '', title, text = '', html = '', buttons, onTap = null, look = '', shown = null }) {
  open?.(null);
  return new Promise((done) => {
    const el = document.createElement('div');
    el.className = `ask-card ${look}`;
    el.innerHTML = `<section role="dialog" aria-label="${title}"><h2>${icon}${title}</h2>${text ? `<p>${text}</p>` : ''}${html}<div class="btns">${buttons.map((b) => `<button data-id="${b.id}"${b.id === 'no' ? ' data-back' : ''} class="${b.danger ? 'danger' : b.hot ? 'hot' : ''}${b.wide ? ' wide' : ''}">${b.label}</button>`).join('')}</div></section>`;
    const close = (id) => {
      if (open !== close) return;
      open = null;
      el.remove(); off();
      done(id);
    };
    el.addEventListener('click', async (e) => {
      if (e.target === el) { if (!look) close(null); return; }
      const id = e.target.closest('button')?.dataset.id;
      if (id && !(await onTap?.(id, el))) close(id);
    });
    const off = bus.on('place:changed', () => close(null));
    open = close;
    document.getElementById('app').append(el);
    shown?.(el);
  });
}

/** One question. True = yes. */
export const ask = ({ title, text, yes, no, danger = false }) => card({ title, text, buttons: [{ id: 'no', label: no }, { id: 'yes', label: yes, hot: true, danger }] }).then((id) => id === 'yes');
