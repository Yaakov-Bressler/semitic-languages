// Draws the pre-projected base map (data/map.json) and places points on it.
import { DB, esc } from './core.js';
export const xy = (lon, lat) => { const m = DB.map; return [(lon - m.LON0) * m.K, (m.LAT0 - lat) * m.K]; };
/** box: [lonW, latN, lonE, latS] to crop to; inner: extra SVG markup. */
export function mapSvg(inner, box, label = 'Map of the Near East and north-east Africa') {
  const m = DB.map; let vb = `0 0 ${m.W} ${m.H}`;
  if (box) { const [x0, y0] = xy(box[0], box[1]), [x1, y1] = xy(box[2], box[3]); vb = `${x0} ${y0} ${x1 - x0} ${y1 - y0}`; }
  return `<svg class="map" viewBox="${vb}" role="img" aria-label="${esc(label)}"><path class="land" d="${m.land}"/><path class="bord" d="${m.borders}"/>${inner}</svg>`;
}
