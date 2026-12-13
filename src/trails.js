import {frame, check} from './geometry.js';

// Precompute time samples once for an entire catalogue. A visibility change
// is refined from its visible side so every returned point can be drawn.
export function exposure({start,end,lat,lon,view,step=120000,minAlt=0}) {
  check(start,'start',-Infinity,Infinity);
  check(end,'end',-Infinity,Infinity);
  check(end-start,'duration',0,86400000);
  check(step,'step',1000,900000);
  check(minAlt,'minAlt',-90,90);
  if (typeof view?.project !== 'function') throw new TypeError('Expected a camera');
  const at = ms => ({ms,sky:frame({ms,lat,lon})});
  const count = Math.ceil((end-start)/step);
  if (count > 10000) throw new RangeError('Too many exposure intervals');
  const samples = Array.from({length:count+1},(_,i) => at(i===count ? end : start+i*step));

  return function trace(star) {
    function position({ms,sky}) {
      const h = sky.toHorizontal(star);
      const p = h.alt >= minAlt ? view.project(h) : null;
      return p && {ms,x:p.x,y:p.y};
    }
    function boundary(inside,outside) {
      while (Math.abs(inside.ms-outside) > 1) {
        const mid = (inside.ms+outside)/2;
        const p = position(at(mid));
        if (p) inside = p;
        else outside = mid;
      }
      return inside;
    }
    const paths = [];
    let prev = null;
    for (let i=0;i<samples.length;i++) {
      const p = position(samples[i]);
      if (p && !prev) {
        const edge = i ? boundary(p,samples[i-1].ms) : p;
        paths.push(edge === p ? [p] : [edge,p]);
      } else if (p) {
        paths.at(-1).push(p);
      } else if (prev) {
        const edge = boundary(prev,samples[i].ms);
        if (edge !== prev) paths.at(-1).push(edge);
      }
      prev = p;
    }
    return paths;
  };
}
