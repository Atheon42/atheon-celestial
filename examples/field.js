import {camera} from '../src/index.js';

// Isotropic directions and invented magnitudes, identical on every run.
export function field(count=1500) {
  let seed = 93;
  function random() {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
    return seed / 2**32;
  }
  return Array.from({length:count},() => ({
    ra:360*random(),dec:Math.asin(2*random()-1)*180/Math.PI,mag:6.6*Math.sqrt(random())
  }));
}

export const end = Date.UTC(2025,0,1);
export function setup(lat=48,hours=3,lens='stereo') {
  const view = camera({az:lat<0 ? 180 : 0,alt:Math.abs(lat),lens});
  return {view,start:end-hours*3600000,end,lat,lon:0,step:240000};
}
