// Kairos chess board: smooth piece moves with landing/capture/check animations, drag or tap to move,
// right-click arrows and circles, swappable piece sets.
import { SYM as BADGE } from './coach.js?v=100';   // same move-label icons as the game review
const FILES = 'abcdefgh';
export const PIECE_SETS = {
  mpchess: 'Bold', kiwen: 'Kiwen', chessnut: 'Rounded', cburnett: 'Classic', merida: 'Merida', spatial: 'Glass',
  fantasy: 'Fantasy', celtic: 'Celtic', rhosgfx: 'Toy', shapes: 'Shapes', invisible: 'Invisible',
};
export const PREFS = { set: 'cburnett', coords: true, dots: true, last: true, autoQueen: false, ms: 220 };
// "Invisible" (blindfold): the pieces are still there to move, you just can't see them on the board.
export const pieceSvg = (t, c, cls = 'pc', set = PREFS.set) => `<img class="${cls} ${c}${set === 'invisible' ? ' inv' : ''}" src="pieces/${set === 'invisible' ? 'cburnett' : set}/${c}${t.toUpperCase()}.svg" alt="" draggable="false">`;
const COLORS = {
  mark: 'rgba(255,170,0,.82)', green: 'rgba(110,200,110,.85)', red: 'rgba(235,90,80,.85)', blue: 'rgba(80,170,230,.85)',
  best: 'rgba(120,210,160,.9)', hint: 'rgba(239,199,94,.95)', bad: 'rgba(240,120,110,.85)',
};
const dist = (a, b) => Math.abs(a.charCodeAt(0) - b.charCodeAt(0)) + Math.abs(+a[1] - +b[1]);
const boards = new Set();
export function refreshBoards() { boards.forEach(b => b.el.isConnected ? b.refresh() : boards.delete(b)); }

function parse(fen) {
  const m = new Map();
  fen.split(' ')[0].split('/').forEach((row, ri) => {
    let f = 0;
    for (const ch of row) {
      if (ch >= '1' && ch <= '8') f += +ch;
      else { m.set(FILES[f] + (8 - ri), (ch === ch.toUpperCase() ? 'w' : 'b') + ch.toLowerCase()); f++; }
    }
  });
  return m;
}
const W = .09, HW = .25, HL = .44;
const pts = p => p.map(q => q.map(v => v.toFixed(3)).join(',')).join(' ');
// One straight piece of an arrow from (ax,ay) to (bx,by); `head` adds the arrow tip, `cut` trims the start.
function seg(ax, ay, bx, by, col, head, cut, ext = 0) {
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy); if (!L) return '';
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, sx = ax + ux * cut, sy = ay + uy * cut;
  if (!head) { const ex = bx + ux * ext, ey = by + uy * ext; return `<polygon points="${pts([[sx + nx * W, sy + ny * W], [ex + nx * W, ey + ny * W], [ex - nx * W, ey - ny * W], [sx - nx * W, sy - ny * W]])}" fill="${col}"/>`; }
  const hx = bx - ux * HL, hy = by - uy * HL;
  return `<polygon points="${pts([[sx + nx * W, sy + ny * W], [hx + nx * W, hy + ny * W], [hx + nx * HW, hy + ny * HW], [bx, by], [hx - nx * HW, hy - ny * HW], [hx - nx * W, hy - ny * W], [sx - nx * W, sy - ny * W]])}" fill="${col}"/>`;
}
function arrow([x1, y1], [x2, y2], col) {
  const ax = x1 + .5, ay = y1 + .5, bx = x2 + .5, by = y2 + .5, adx = Math.abs(bx - ax), ady = Math.abs(by - ay);
  // Knight jumps bend like the knight moves: two squares one way, then one square to the side.
  if ((adx === 1 && ady === 2) || (adx === 2 && ady === 1)) {
    const cx = adx === 2 ? bx : ax, cy = adx === 2 ? ay : by;
    // The pieces meet edge to edge at the corner (no overlap), so see-through colours stay even.
    return seg(ax, ay, cx, cy, col, false, .22, W) + seg(cx, cy, bx, by, col, true, W);
  }
  return seg(ax, ay, bx, by, col, true, .22);
}

export class Board {
  // o: { movable(): 'w'|'b'|'both'|null, dests(sq): [{to, promotion}], onMove(from, to, promotion), static }
  constructor(el, o = {}) {
    Object.assign(this, { el, o, flip: false, fen: null, pieces: new Map(), sel: null, dests: [], marks: [], arrows: [], last: null, check: null, badge: null, hover: null });
    el.classList.add('cb');
    el.innerHTML = '<div class="cb-sq"></div><div class="cb-pcs"></div><svg class="cb-svg" viewBox="0 0 8 8"></svg><div class="cb-badge"></div>';
    [this.sqL, this.pcL, this.svg, this.bdg] = el.children;
    this.sqL.innerHTML = '<div></div>'.repeat(64);
    this.sqs = [...this.sqL.children];
    if (!o.static) this.bind();
    boards.add(this);
  }
  name(x, y) { return this.flip ? FILES[7 - x] + (y + 1) : FILES[x] + (8 - y); }
  xy(sq) { const f = FILES.indexOf(sq[0]), r = +sq[1]; return this.flip ? [7 - f, r - 1] : [f, 8 - r]; }
  at(cx, cy) {
    const b = this.el.getBoundingClientRect(), x = Math.floor((cx - b.left) / b.width * 8), y = Math.floor((cy - b.top) / b.height * 8);
    return x < 0 || x > 7 || y < 0 || y > 7 ? null : this.name(x, y);
  }
  place(el, sq, anim) {
    const [x, y] = this.xy(sq);
    if (!anim) el.style.transition = 'none';
    el.style.transform = `translate(${x * 100}%,${y * 100}%)`;
    if (!anim) { void el.offsetWidth; el.style.transition = ''; }
  }
  make(p) {
    const d = document.createElement('div');
    d.className = 'pw'; d.dataset.p = p; d.innerHTML = pieceSvg(p[1], p[0]);
    return d;
  }
  fx(el, cls, ms = 420) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); }
  setFlip(f) {
    f = !!f; if (f === this.flip) return;
    this.flip = f; this.pieces.forEach((el, sq) => this.place(el, sq, false)); this.paint();
  }
  refresh() { const f = this.fen, sel = this.sel; this.pieces.forEach(el => el.remove()); this.pieces = new Map(); this.fen = null; if (f) this.set(f, { last: this.last, check: this.check, animate: false }); if (sel && this.canPick(this.pieces.get(sel)?.dataset.p)) this.select(sel); }
  deal() { let i = 0; this.pieces.forEach(el => { el.style.animationDelay = (i++ * 14) + 'ms'; this.fx(el, 'deal', 900); }); }
  set(fen, { last = null, check = null, animate = true } = {}) {
    // Your drawn arrows and circles stay when the position changes (e.g. the bot replies); a left click on the board clears them.
    // A piece you're holding (dragging or picked up) stays in your hand when the other side moves, so you can still play it.
    const held = this.sel, heldEl = held && this.pieces.get(held);
    if (fen !== this.fen) { this.sel = null; this.dests = []; }
    const oldCheck = this.check;
    this.fen = fen; this.last = last; this.check = check;
    const want = parse(fen), next = new Map(), free = [], moved = [];
    for (const [sq, el] of this.pieces) { if (want.get(sq) === el.dataset.p) next.set(sq, el); else free.push([sq, el]); }
    for (const [sq, p] of want) {
      if (next.has(sq)) continue;
      let bi = -1, bd = 99;
      free.forEach(([osq, el], i) => { if (el && el.dataset.p === p) { const d = dist(osq, sq); if (d < bd) { bd = d; bi = i; } } });
      let el;
      if (bi >= 0) { el = free[bi][1]; free[bi][1] = null; this.place(el, sq, animate); if (animate) moved.push(el); }
      else { el = this.make(p); this.place(el, sq, false); this.pcL.append(el); if (animate) this.fx(el, 'in', 400); }
      next.set(sq, el);
    }
    for (const [, el] of free) if (el) { if (animate) { el.classList.add('cap'); setTimeout(() => el.remove(), 380); } else el.remove(); }
    this.pieces = next;
    if (held && !this.sel && this.pieces.get(held) === heldEl && this.canPick(heldEl.dataset.p)) this.select(held);
    else if (this.drag && this.pieces.get(this.drag.sq) !== this.drag.el) this.drag = null;   // your held piece was taken
    this.paint();
    if (animate && PREFS.ms) {
      moved.forEach(el => { el.classList.add('moving'); setTimeout(() => { el.classList.remove('moving'); this.fx(el, 'land', 300); }, PREFS.ms); });
      if (check && check !== oldCheck) setTimeout(() => { const k = this.pieces.get(check); if (k) this.fx(k, 'shake', 520); }, PREFS.ms);
    }
  }
  paint() {
    for (let i = 0; i < 64; i++) {
      const x = i & 7, y = i >> 3, sq = this.name(x, y), f = FILES.indexOf(sq[0]), r = +sq[1];
      let c = (f + r) % 2 ? 'd' : 'l'; // a1 (f0 + r1 = odd) is a dark square
      if (PREFS.last && this.last && (this.last.from === sq || this.last.to === sq)) c += ' lm';
      if (this.sel === sq) c += ' sel';
      if (this.pre && this.pre.some(p => p.from === sq || p.to === sq)) c += " pre";
      if (this.check === sq) c += ' chk';
      if (this.hover === sq) c += ' hov';
      if (PREFS.dots && this.dests.some(d => d.to === sq)) c += this.pieces.has(sq) ? ' dst cap' : ' dst';
      const s = this.sqs[i];
      if (s.className !== c) s.className = c;
      const lab = PREFS.coords ? (x === 0 ? `<i class="rk">${r}</i>` : '') + (y === 7 ? `<i class="fl">${sq[0]}</i>` : '') : '';
      if (s._l !== lab) { s.innerHTML = lab; s._l = lab; }
    }
    this.pieces.forEach((el, sq) => el.classList.toggle('lift', sq === this.sel && !this.drag?.moved));
    this.drawSvg(); this.drawBadge();
  }
  setArrows(a) { this.arrows = a || []; this.drawSvg(); }
  setBadge(b) { this.badge = b; this.drawBadge(); }
  clearMarks() { if (this.marks.length) { this.marks = []; this.drawSvg(); } }
  drawBadge() {
    const b = this.badge;
    // Only redraw when the label (or where it sits) changes, so it doesn't blink on every board update.
    const key = b ? `${b.sq}|${b.cls}|${this.flip}` : '';
    if (key === this.bdgKey) return;
    this.bdgKey = key;
    if (!b) { this.bdg.innerHTML = ''; return; }
    const [x, y] = this.xy(b.sq);
    this.bdg.innerHTML = `<span class="bd t-${b.cls}" style="left:${(x + 1) * 12.5}%;top:${y * 12.5}%">${BADGE[b.cls] || ''}</span>`;
  }
  drawSvg() {
    let h = '';
    const all = [...this.arrows, ...this.marks];
    if (this.preview) all.push(this.preview);
    for (const a of all) {
      const col = COLORS[a.color] || a.color;
      if (a.sq) { const [x, y] = this.xy(a.sq); h += `<circle cx="${x + .5}" cy="${y + .5}" r=".44" fill="none" stroke="${col}" stroke-width=".08"/>`; }
      else h += arrow(this.xy(a.from), this.xy(a.to), col);
    }
    this.svg.innerHTML = h;
  }
  bind() {
    const el = this.el;
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('pointerdown', e => {
      const sq = this.at(e.clientX, e.clientY); if (!sq) return;
      if (e.button === 2) {
        e.preventDefault();
        this.rd = { from: sq, color: e.shiftKey ? 'green' : e.ctrlKey ? 'red' : e.altKey ? 'blue' : 'mark' };
        el.setPointerCapture(e.pointerId); return;
      }
      if (e.button !== 0) return;
      this.clearMarks();
      this.down(sq, e);
    });
    el.addEventListener('pointermove', e => this.mv(e));
    el.addEventListener('pointerup', e => this.up(e));
    el.addEventListener('pointercancel', () => this.cancel());
  }
  // Premove: while it's the other side's turn you can queue one move (opts.premovable() gives your colour).
  preMode() { return !this.o.movable?.() && this.o.premovable?.() || null; }
  canPick(p) { const m = this.o.movable?.() || this.preMode(); return !!p && !!m && (m === 'both' || p[0] === m); }
  setPremove(pm) { this.pre = pm ? (Array.isArray(pm) ? pm : [pm]) : null; this.paint(); }
  down(sq, e) {
    const p = this.pieces.get(sq)?.dataset.p;
    if (this.sel && this.dests.some(d => d.to === sq)) { this.tryMove(this.sel, sq, false); return; }
    if (this.canPick(p)) {
      const was = this.sel === sq;
      if (!was) this.select(sq);
      this.drag = { sq, el: this.pieces.get(sq), x: e.clientX, y: e.clientY, moved: false, was };
      try { this.el.setPointerCapture(e.pointerId); } catch {}
    } else { if (this.pre && !this.sel) this.o.onPremove?.(null); this.select(null); }
  }
  select(sq) {
    this.sel = sq; this.dests = sq ? [...((this.preMode() ? this.o.preDests : this.o.dests)?.(sq) || [])] : [];
    // A king that can castle may also be dropped on its own rook (a1/h1/a8/h8), like on most chess sites.
    const p = sq && this.pieces.get(sq)?.dataset.p;
    if (p && p[1] === 'k') for (const d of [...this.dests]) {
      const df = FILES.indexOf(d.to[0]) - FILES.indexOf(sq[0]);
      if (Math.abs(df) === 2 && d.to[1] === sq[1]) { const rook = (df > 0 ? 'h' : 'a') + sq[1]; if (this.pieces.get(rook)?.dataset.p === p[0] + 'r') this.dests.push({ to: rook, alias: d.to }); }
    }
    this.paint();
  }
  lift(e) { return e.pointerType === 'touch' ? this.el.getBoundingClientRect().width / 8 * .45 : 0; }
  mv(e) {
    if (this.rd) {
      const sq = this.at(e.clientX, e.clientY);
      const pv = sq && sq !== this.rd.from ? { from: this.rd.from, to: sq, color: this.rd.color } : null;
      if (pv?.to !== this.preview?.to) { this.preview = pv; this.drawSvg(); }
      return;
    }
    const d = this.drag; if (!d) return;
    if (!d.moved) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return; d.moved = true; d.el.classList.remove('lift'); d.el.classList.add('drag'); }
    const b = this.el.getBoundingClientRect(), s = b.width / 8, lift = this.lift(e);
    d.el.style.transform = `translate(${e.clientX - b.left - s / 2}px,${e.clientY - b.top - s / 2 - lift}px)`;
    const h = this.at(e.clientX, e.clientY - lift);
    if (h !== this.hover) { this.hover = h; this.paint(); }
  }
  up(e) {
    if (this.rd && e.button === 2) {
      const sq = this.at(e.clientX, e.clientY), r = this.rd; this.rd = null; this.preview = null;
      if (sq) {
        const item = sq === r.from ? { sq, color: r.color } : { from: r.from, to: sq, color: r.color };
        const i = this.marks.findIndex(m => sq === r.from ? m.sq === sq : m.from === r.from && m.to === sq);
        if (i >= 0) { const same = this.marks[i].color === r.color; this.marks.splice(i, 1); if (!same) this.marks.push(item); }
        else this.marks.push(item);
      }
      this.drawSvg(); return;
    }
    const d = this.drag; if (!d) return;
    this.drag = null; this.hover = null;
    if (d.moved) {
      d.el.classList.remove('drag');
      const to = this.at(e.clientX, e.clientY - this.lift(e));
      if (to && to !== d.sq && this.dests.some(x => x.to === to)) this.tryMove(d.sq, to, true);
      else { this.place(d.el, d.sq, true); this.paint(); }
    } else if (d.was) this.select(null);
  }
  cancel() {
    if (this.drag) { const d = this.drag; this.drag = null; d.el.classList.remove('drag'); this.place(d.el, d.sq, true); }
    this.rd = null; this.preview = null; this.hover = null; this.paint();
  }
  tryMove(from, to, dropped) {
    let ds = this.dests.filter(x => x.to === to); const el = this.pieces.get(from);
    if (!ds.length || !el) return;
    // Castling by moving the king onto its own rook: play it as the normal two-square king move.
    if (ds[0].alias) { to = ds[0].alias; ds = this.dests.filter(x => x.to === to && !x.alias); }
    if (this.preMode()) {
      // Queue it: the piece stays put until it's your turn. Pawns reaching the end become queens.
      if (dropped) this.place(el, from, false);
      this.sel = null; this.dests = [];
      this.o.onPremove?.({ from, to, promotion: ds.some(x => x.promotion) ? 'q' : undefined });
      this.paint(); return;
    }
    if (dropped) {
      const cap = this.pieces.get(to);
      if (cap && cap !== el) { cap.classList.add('cap'); setTimeout(() => cap.remove(), 380); }
      this.pieces.delete(from); this.pieces.set(to, el); this.place(el, to, false); this.fx(el, 'land', 300);
    }
    this.sel = null; this.dests = []; this.paint();
    if (ds.some(x => x.promotion)) {
      if (PREFS.autoQueen) { this.o.onMove?.(from, to, 'q'); return; }
      this.promote(to, el.dataset.p[0]).then(pr => {
        if (pr) this.o.onMove?.(from, to, pr);
        else this.set(this.fen, { last: this.last, check: this.check });
      });
      return;
    }
    this.o.onMove?.(from, to);
  }
  promote(to, color) {
    return new Promise(res => {
      const [x, y] = this.xy(to), top = y === 0;
      const box = document.createElement('div'), scrim = document.createElement('div');
      box.className = 'cb-promo'; scrim.className = 'cb-pscrim';
      box.style.left = x * 12.5 + '%'; box.style.top = top ? '0' : '50%';
      box.innerHTML = (top ? ['q', 'n', 'r', 'b'] : ['b', 'r', 'n', 'q']).map(t => `<button data-t="${t}" aria-label="Promote to ${t}">${pieceSvg(t, color)}</button>`).join('');
      const done = v => { box.remove(); scrim.remove(); res(v); };
      scrim.addEventListener('pointerdown', e => { e.stopPropagation(); done(null); });
      box.addEventListener('pointerdown', e => e.stopPropagation());
      box.querySelectorAll('button').forEach(b => b.onclick = () => done(b.dataset.t));
      this.el.append(scrim, box);
    });
  }
}
