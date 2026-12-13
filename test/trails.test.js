import test from 'node:test';
import assert from 'node:assert/strict';
import {camera,frame,exposure,renderSvg} from '../src/index.js';
import {field,setup} from '../examples/field.js';
const start = Date.UTC(2000,0,1,12);
const sky = frame({ms:start,lat:0,lon:0});
const star = {ra:sky.lst,dec:0};
const view=camera({az:0,alt:90,fov:180});
const options={view,lat:0,lon:0,start,end:start+86400000,step:300000};

test('24 hours split at the horizon, both crossings resolved to 1 ms',()=>{
  const paths=exposure(options)(star);
  assert.equal(paths.length,2);
  assert.equal(paths[0][0].ms,start);
  assert.equal(paths[1].at(-1).ms,options.end);
  for(const p of [paths[0].at(-1),paths[1][0]]) {
    const h=frame({...options,ms:p.ms}).toHorizontal(star);
    assert(h.alt>=0 && h.alt<0.0000043);
  }
  for(const path of paths) for(const [i,p] of path.entries()) {
    assert(Math.hypot(p.x,p.y)<=1+1e-12);
    if(i) assert(p.ms>path[i-1].ms && p.ms-path[i-1].ms<=options.step);
  }
});
test('lens clipping independent of horizon and step convergence',()=>{
  const narrow=camera({az:0,alt:90,fov:40,lens:'gnomonic'});
  const trace=step=>exposure({...options,view:narrow,minAlt:-90,step})(star);
  const a=trace(310000), b=trace(30000);
  assert.equal(a.length,2);
  assert(Math.abs(a[0].at(-1).ms-b[0].at(-1).ms)<=1);
  assert(Math.abs(Math.hypot(a[1][0].x,a[1][0].y)-1)<1e-6);
});
test('instant, empty exposure and non-divisible intervals',()=>{
  const trace=exposure({...options,end:start});
  assert.equal(trace(star)[0].length,1);
  assert.deepEqual(trace({ra:star.ra-180,dec:0}),[]);
  const short=exposure({...options,end:start+300001})(star);
  assert.deepEqual(short[0].map(p=>p.ms-start),[0,300000,300001]);
});
test('an exposure cannot exceed the sample or duration budget',()=>{
  for (const patch of [{step:0},{step:1000},{minAlt:-91},{end:start-1},{end:start+86400001},{start:String(start)},{end:NaN},{view:null}])
    assert.throws(()=>exposure({...options,...patch}));
});
test('untrusted names never appear in SVG, input is unchanged',()=>{
  const data=[Object.freeze({...star,name:'<script>alert(1)</script>'})];
  const svg=renderSvg(data,options);
  assert(!/script|alert|href=/.test(svg));
  assert.equal((svg.match(/<polyline/g)||[]).length,2);
  assert.equal(svg,renderSvg(data,options));
  assert.throws(()=>renderSvg([{...star,mag:'0'}],options));
  assert.throws(()=>renderSvg([star],{...options,view:{project:()=>({x:'"',y:2})}}));
});
test('reproducible catalogue chart supports zero duration and either hemisphere',()=>{
  for (const lat of [-90,0,90]) {
    const svg=renderSvg(field(),setup(lat,0));
    assert(!/polyline|NaN|Infinity/.test(svg));
    assert(svg.includes('<circle cx='));
  }
});
