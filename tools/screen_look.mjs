// What is wrong on the screen that is open: letters under so many px, buttons too small for a thumb, anything outside the screen, words cut off, buttons something else lies on. `await g.ev(look, [12, 40])` = a list of words, empty when all is fine.
// Used by test_screens.mjs (every screen) and play_weeks.mjs (while the game is played).
/** What is wrong on the screen just now (runs in the page). */
export const look = async ([LET, TH]) => {
  const moving = document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished);      // something still popping up is not its real size yet
  await Promise.race([Promise.allSettled(moving), new Promise((r) => setTimeout(r, 1200))]);
  const app = document.getElementById('app'), W = app.clientWidth, H = app.clientHeight, out = new Set(), left = app.getBoundingClientRect().left;
  const roots = [...app.children].filter((e) => e.id !== 'stage' && !e.classList.contains('sheet-back') && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.2);
  const tops = roots.map((e) => [e, +getComputedStyle(e).zIndex || 0]).sort((a, b) => a[1] - b[1]);
  const cover = tops.at(-1)?.[0];
  const name = (e) => { const c = e.closest('button, .item, li, p, small, b') || e; return `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? `.${e.className.trim().split(/\s+/).join('.')}` : ''}${e.id ? `#${e.id}` : ''} “${(e.textContent || c.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 26)}”`; };
  const shown = (e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > H) return null; for (let n = e; n && n !== app; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.2) return null; if (n !== e && /auto|scroll|hidden/.test(s.overflowY + s.overflowX)) { const q = n.getBoundingClientRect(); if (r.bottom <= q.top + 4 || r.top >= q.bottom - 4 || r.right <= q.left + 4 || r.left >= q.right - 4) return null; } } return r; };
  const inScroller = (e, axis) => { for (let n = e.parentElement; n && n !== app; n = n.parentElement) if (/auto|scroll/.test(getComputedStyle(n)[axis])) return n; return null; };
  for (const root of roots) for (const e of root.querySelectorAll('*')) {
    if (e.closest('svg, .card, textarea, #coinPop')) continue;                            // a small card shows its numbers; holding it shows the words
    const r = shown(e); if (!r) continue;
    const s = getComputedStyle(e), zoom = e.currentCSSZoom || 1;
    const words = [...e.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent));
    if (words) {
      if (parseFloat(s.fontSize) * zoom < LET - 0.01) out.add(`letters ${(parseFloat(s.fontSize) * zoom).toFixed(1)}: ${name(e)}`);
      if (!inScroller(e, 'overflowX') && (r.left < left - 1 || r.right > left + W + 1)) out.add(`outside: ${name(e)}`);
      if (s.overflow !== 'visible' && !/auto|scroll/.test(s.overflowX + s.overflowY) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 3)) out.add(`cut off: ${name(e)}`);
      const box = e.closest('button, .item, .pill'); if (box && s.display !== 'inline') { const range = document.createRange(); range.selectNodeContents(e); const t = range.getBoundingClientRect(), b = box.getBoundingClientRect(); if (t.width && (t.left < b.left - 1 || t.right > b.right + 1 || t.top < b.top - 3 || t.bottom > b.bottom + 3)) out.add(`over its edge: ${name(e)}`); }
    }
    if (e.matches('button, .item[data-id], input[type=checkbox], [role=button]') && s.pointerEvents !== 'none') {
      const real = e.closest('label')?.getBoundingClientRect() || r, pad = parseFloat(getComputedStyle(e, '::before').getPropertyValue('--reach')) || 0;
      if (Math.min(real.width, real.height) + pad * 2 < (e.closest('.journal .tabs') ? TH - 7 : TH) - 0.5) out.add(`button ${Math.round(real.width)}x${Math.round(real.height)}: ${name(e)}`);
      const x = r.left + r.width / 2, y = r.top + r.height / 2, on = document.elementFromPoint(x, y);
      if (cover === root && x > left && x < left + W && y > 0 && y < H && on && !e.contains(on) && !on.contains(e) && !inScroller(e, 'overflowY') && !root.querySelector('.leave')) out.add(`covered by ${name(on)}: ${name(e)}`);
    }
  }
  return [...out];
};
