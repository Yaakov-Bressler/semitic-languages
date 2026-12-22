// UPGMA clustering and a small SVG dendrogram. Used by the subgrouping lab.
import { esc } from './core.js';

/** d: symmetric matrix of distances. Returns a tree {i} | {kids:[a,b], h, leaves:[i…]}. */
export function upgma(d) {
  let nodes = d.map((_, i) => ({ i, h: 0, leaves: [i] }));
  const dist = (a, b) => { let s = 0; for (const x of a.leaves) for (const y of b.leaves) s += d[x][y]; return s / (a.leaves.length * b.leaves.length); };
  while (nodes.length > 1) {
    let best = [0, 1, Infinity];
    for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) { const v = dist(nodes[a], nodes[b]); if (v < best[2] - 1e-12) best = [a, b, v]; }
    const [a, b, v] = best, n = { kids: [nodes[a], nodes[b]], h: Math.max(v / 2, nodes[a].h, nodes[b].h), leaves: [...nodes[a].leaves, ...nodes[b].leaves] };
    nodes = nodes.filter((_, i) => i !== a && i !== b).concat(n);
  }
  return nodes[0];
}
export const clades = (t, out = []) => { if (t.kids) { out.push(t); t.kids.forEach(k => clades(k, out)); } return out; };
export const cladeKey = n => [...n.leaves].sort((a, b) => a - b).join(',');

/** Horizontal dendrogram. labels[i] = {name, color, href}. support: Map(cladeKey -> percent). */
export function dendro(tree, labels, { support, unit = '', max, W = 640, lab = 190, row = 24, axis: showAxis = true } = {}) {
  const n = tree.leaves.length, top = 8, H = n * row + top + (showAxis ? 26 : 4), x0 = 12, x1 = W - lab;
  const hmax = max ?? (tree.h || 1), X = h => x1 - (h / hmax) * (x1 - x0);
  let y = 0; const parts = [], pos = new Map();
  (function walk(t) {
    if (!t.kids) { const yy = top + y++ * row + row / 2; pos.set(t, yy); const l = labels[t.i];
      parts.push(`<circle cx="${x1 + 9}" cy="${yy}" r="5" style="fill:${l.color}"/><a href="${l.href || '#'}"><text x="${x1 + 20}" y="${yy + 4.5}">${esc(l.name)}</text></a>`); return yy; }
    const ys = t.kids.map(walk), yy = (ys[0] + ys[1]) / 2; pos.set(t, yy);
    t.kids.forEach((k, i) => parts.push(`<path d="M${X(t.h)},${ys[i]}H${X(k.h)}"/>`));
    parts.push(`<path d="M${X(t.h)},${ys[0]}V${ys[1]}"/>`);
    if (support && t !== tree) { const s = support.get(cladeKey(t)); if (s != null) parts.push(`<text class="sup" x="${X(t.h) - 4}" y="${yy - 4}" text-anchor="end">${s}</text>`); }
    return yy;
  })(tree);
  const ticks = [0, .25, .5, .75, 1].map(f => f * hmax);
  const axis = ticks.map(h => `<path class="ax" d="M${X(h)},${H - 22}v5"/><text class="sup" x="${X(h)}" y="${H - 4}" text-anchor="middle">${unit === '%' ? Math.round(100 - h * 200) + '%' : (h * 2).toFixed(2).replace(/\.?0+$/, '')}</text>`).join('');
  return `<svg class="dendro" viewBox="0 0 ${W} ${H}" style="width:100%;min-width:${Math.min(W, 480) - 140}px;max-width:${Math.round(W * 1.2)}px" role="img" aria-label="Tree diagram">${showAxis ? `<path class="ax" d="M${x0},${H - 22}H${x1}"/>${axis}` : ''}${parts.join('')}</svg>`;
}
