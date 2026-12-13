import {check} from './geometry.js';
import {exposure} from './trails.js';

// Use only validated numbers and fixed colours in markup. Never include
// catalogue names, source files, observation metadata or external references.
export function renderSvg(stars,options) {
  const trace = exposure(options);
  const items = [];
  const fmt = v => +(check(v,'coordinate',-1.00000001,1.00000001)*480).toFixed(2);
  for (const star of stars) {
    const mag = check(star.mag === undefined ? 3 : star.mag,'mag',-30,40);
    const weight = Math.min(1,Math.max(0.08,(7-mag)/7));
    const color = mag < 1.7 ? '#ffcf8a' : mag < 3 ? '#b1edff' : '#92b9f7';
    for (const path of trace(star)) {
      if (path.length > 1) {
        const d = path.map(p => fmt(p.x)+','+fmt(p.y)).join(' ');
        items.push(`<polyline points="${d}" fill="none" stroke="${color}" stroke-width="${(0.6+weight).toFixed(2)}" opacity="${weight.toFixed(2)}"/>`);
      }
      const last = path.at(-1);
      if (last.ms === options.end) {
        items.push(`<circle cx="${fmt(last.x)}" cy="${fmt(last.y)}" r="${(0.55+weight*1.8).toFixed(2)}" fill="${color}"/>`);
      }
    }
  }
  const ticks = Array.from({length:120},(_,i) =>
    `<path transform="rotate(${i*3})" d="M0 -486v-${i%5 ? 4 : 11}" stroke="#59728e" stroke-width="1.5"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="-500 -500 1000 1000" style="height:auto">
<title>Projected star trails</title>
<circle r="480" fill="#0d1c31" stroke="#3a5975" stroke-width="1.5"/>
${ticks.join('')}
${items.join('')}
</svg>`;
}
