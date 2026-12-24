// Where friends may stand and walk in the park and in town (`stroll` in data/zones.js): free spots clear of furniture, signs, cracks, lost things and each other, and straight
// ways that go round the furniture. Pure geometry on top of core/layout.js `standing`, so plain Node can test it (tools/test_whereabouts.mjs); scenes/strolls.js plays it.
import { SAFE } from '../data/roomFit.js';
import { STROLL as S } from '../data/strolls.js';
import { overlap } from '../core/layout.js';

const CLOSE = [0, 0.2, 0.4, 0.6, 0.8];

export class StrollPlan {
  /** st = standing(...) of the place (core/layout.js). */
  constructor(st) {
    this.st = st;
    this.close = 0;    // how far two friends may overlap: 0, or more (CLOSE, a share of their width) when the group there now has no room otherwise
    this.near = false; // may they stand right by a waiting "!" (a `soft` box)? Only when there is no room for everybody otherwise
    this.known = {};   // friend → every spot they may stand on, as long as nobody is in the way
    const { floor } = st.room, solid = (it) => (['prop', 'painted', 'scenery'].includes(it.kind));
    this.feet = st.still.filter(({ it }) => solid(it)).map(({ b }) => { const w = b.x1 - b.x0, h = b.y1 - b.y0; return { x0: b.x0 + w * 0.1, x1: b.x1 - w * 0.1, y0: b.y1 - Math.min(S.deep, h * 0.4), y1: b.y1 }; });
    this.grid = [];
    for (let y = floor.top; y <= floor.bottom; y += S.grid) for (let x = floor.left; x <= floor.right; x += S.grid) this.grid.push([x, y]);
  }

  /** [{ spot, box }] */
  spots(id) { return (this.known[id] ||= this.grid.filter((p) => this.st.alone(id, p)).map((spot) => ({ spot, box: this.st.boxOf(id, spot) }))); }

  /** Is this spot fine for them right now? others = [{ id, spot }], more = [boxes] that come and go (a `soft` one gives way before anybody has to stay out). */
  fine(id, spot, others = [], more = []) { return this.st.alone(id, spot) && this.clear(this.st.boxOf(id, spot), others.map((o) => this.st.boxOf(o.id, o.spot)), more); }
  clear(b, friends, more) {
    const gap = (f) => (this.close ? -this.close * Math.min(b.x1 - b.x0, f.x1 - f.x0) : SAFE.gap);
    return !friends.some((f) => overlap(b, f, gap(f))) && !more.some((m) => !(this.near && m.soft) && overlap(b, m, SAFE.gap));
  }

  /** Can they walk straight there without going through furniture or somebody's feet? */
  way(id, [ax, ay], [bx, by], others = []) {
    const far = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(far / 18));
    const feet = [...this.feet, ...others.map((o) => { const b = this.st.boxOf(o.id, o.spot), w = b.x1 - b.x0; return { x0: b.x0 + w * 0.25, x1: b.x1 - w * 0.25, y0: b.y1 - 22, y1: b.y1 }; })];
    for (let i = 1; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n, y = ay + ((by - ay) * i) / n, b = this.st.boxOf(id, [x, y]), w = (b.x1 - b.x0) * 0.3;
      if (feet.some((f) => x + w > f.x0 && x - w < f.x1 && y > f.y0 && y - 14 < f.y1)) return false;
    }
    return true;
  }

  /** The next stop of a walk: near enough for a stroll and a free way there. null = nowhere to go just now. */
  next(id, from, others, more, random = Math.random) {
    const [near, far] = S.far, friends = others.map((o) => this.st.boxOf(o.id, o.spot));
    const all = this.spots(id).filter(({ spot: p, box }) => { const d = Math.hypot(p[0] - from[0], p[1] - from[1]); return d >= near && d <= far && this.clear(box, friends, more); }).map((s) => s.spot);
    for (let i = 0; i < S.tries && all.length; i++) {
      const [p] = all.splice(Math.floor(random() * all.length), 1);
      if (this.way(id, from, p, others)) return p;
    }
    return null;
  }

  /** A spot for everybody in `ids`: whoever stands well (`at`: { id: spot }) stays if that leaves room for the others. Returns { id: spot }, without the ones nothing is left for. */
  arrange(ids, at = {}, more = [], random = Math.random) {
    let best = {};
    for ([this.near, this.close] of [false, true].flatMap((near) => CLOSE.map((close) => [near, close]))) {
      const free = Object.fromEntries(ids.map((id) => [id, this.spots(id).filter((s) => this.clear(s.box, [], more))])), stay = ids.filter((id) => at[id] && this.fine(id, at[id], [], more));
      const order = [...ids].sort((a, b) => free[a].length - free[b].length);   // whoever has the fewest spots first
      for (let t = 0; t < S.arrange; t++) {
        const out = {}, boxes = [], put = (id, spot, box) => { out[id] = spot; boxes.push(box); };
        if (t < S.arrange / 3) for (const id of stay) { const b = this.st.boxOf(id, at[id]); if (this.clear(b, boxes, [])) put(id, at[id], b); }
        for (const id of order) if (!out[id]) { const left = free[id].filter((f) => this.clear(f.box, boxes, [])), s = left[Math.floor(random() * left.length)]; if (s) put(id, s.spot, s.box); }
        if (Object.keys(out).length > Object.keys(best).length) best = out;
        if (Object.keys(best).length === ids.length) return best;
      }
    }
    return best;
  }
}
