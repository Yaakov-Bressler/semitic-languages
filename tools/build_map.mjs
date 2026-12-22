// Builds data/map.json: land outlines for the atlas, in a plain equirectangular projection
// (x = (lon - LON0) * K, y = (LAT0 - lat) * K) so the page can place points without a map library.
// Usage: node tools/build_map.mjs <path to node_modules holding world-atlas, topojson-client, d3-geo>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(path.resolve(process.argv[2], 'x.js'));
const topo = require('topojson-client');
const { geoEquirectangular, geoPath } = require('d3-geo');
const world = JSON.parse(fs.readFileSync(path.resolve(process.argv[2], 'world-atlas/countries-50m.json')));
const LON0 = -19, LON1 = 71, LAT0 = 46, LAT1 = -4, K = 10;
const W = (LON1 - LON0) * K, H = (LAT0 - LAT1) * K;
const proj = geoEquirectangular().scale(K * 180 / Math.PI).translate([0, 0]);
const [x0, y0] = proj([LON0, LAT0]);
proj.translate([-x0, -y0]).clipExtent([[0, 0], [W, H]]);
const p = geoPath(proj).digits(1);
const land = p(topo.merge(world, world.objects.countries.geometries));
const borders = p(topo.mesh(world, world.objects.countries, (a, b) => a !== b));
fs.writeFileSync(new URL('../data/map.json', import.meta.url), JSON.stringify({ LON0, LAT0, K, W, H, land, borders }));
console.log('map.json', W, H, land.length + borders.length, 'chars');
