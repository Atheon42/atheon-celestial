import test from 'node:test';
import assert from 'node:assert/strict';
import {camera,frame,gmst,refract} from '../src/index.js';
import {field} from '../examples/field.js';

const ms = Date.UTC(2000,0,1,12);
const near = (a,b,t=1e-9) => assert.ok(Math.abs(a-b) < t, a+' ≠ '+b);
const diff = (a,b) => ((a-b+540)%360)-180;

test('J2000 noon and UT midnight continuity',()=>{
  near(gmst(ms),280.460618375);
  for (const t of [Date.UTC(2000,1,29),Date.UTC(2017,0),Date.UTC(2038,0,19),Date.UTC(2100,2,1)]) {
    near(diff(gmst(t),gmst(t-1000)),360.98564736629/86400,1e-8);
  }
});
test('hour angle, east-positive longitude and meridian',()=>{
  const f = frame({lat:0,lon:20,ms});
  near(f.lst,300.460618375);
  const east=f.toHorizontal({ra:(f.lst+90)%360,dec:0});
  near(east.az,90); near(east.alt,0);
  near(f.toHorizontal({ra:f.lst,dec:0}).alt,90);
  near(f.toHorizontal({ra:f.lst-90,dec:0}).az,270);
  near(f.toHorizontal({ra:0,dec:90}).az,0);
  near(frame({lat:50,lon:180,ms}).lst,frame({lat:50,lon:-180,ms}).lst);
});
test('round trip at both geographic poles, date line and time limits',()=>{
  for (const lat of [-90,-89.999,0,15,90])
    for (const time of [Date.UTC(1900,0),ms,Date.UTC(2101,0)-1]) {
      const f=frame({lat,lon:-180,ms:time});
      for (const star of [...field(120),{ra:360,dec:90},{ra:0,dec:-90}]) {
        const eq=f.toEquatorial(f.toHorizontal(star));
        near(eq.dec,star.dec);
        if(Math.abs(star.dec)<90) near(diff(eq.ra,star.ra),0);
      }
    }
});
for (const lens of ['stereo','gnomonic','equidistant','orthographic']) {
  test(lens+' optical axis, orientation, edge and rejection',()=>{
    const c=camera({az:0,alt:0,fov:120,lens});
    near(c.project({az:60,alt:0}).x,1);
    near(c.project({az:300,alt:0}).x,-1);
    near(c.project({az:0,alt:60}).y,-1);
    near(c.project({az:0,alt:0}).x,0);
    assert.equal(c.project({az:61,alt:0}),null);
    assert.equal(c.project({az:180,alt:0}),null);
    assert.equal(c.unproject({x:1,y:1}),null);
  });
  test(lens+' arbitrary centres round trip through screen',()=>{
    for (const alt of [-90,-45,0,80,90]) {
      const c=camera({az:359.5,alt,fov:lens==='gnomonic'?170:180,lens});
      for (let i=-10;i<=10;i++) for(let j=-10;j<=10;j++) {
        if(i*i+j*j>100)continue;
        const p=c.project(c.unproject({x:i/10,y:j/10}));
        near(p.x,i/10,lens==='orthographic'?1e-7:1e-9);
        near(p.y,j/10,lens==='orthographic'?1e-7:1e-9);
      }
    }
  });
}
test('equidistant radial linearity and orthographic foreshortening',()=>{
  const eq=camera({az:0,alt:0,fov:180,lens:'equidistant'});
  near(eq.project({az:30,alt:0}).x,1/3);
  near(eq.project({az:60,alt:0}).x,2/3);
  const or=camera({az:0,alt:0,fov:180,lens:'orthographic'});
  near(or.project({az:30,alt:0}).x,0.5);
  near(or.project({az:60,alt:0}).x,Math.sqrt(3)/2);
});
test('refract handles zenith, horizon, pressure/temperature scaling and limits',()=>{
  assert.equal(refract(90),90);
  assert.equal(refract(-2),-2);
  const horizon=refract(0);
  assert(horizon>0.48 && horizon<0.49);
  let prev=-1;
  for (let a=-1;a<=90;a+=0.5) {
    const r=refract(a);
    assert(r>=a && r<=90 && r>prev);
    prev=r;
  }
  assert(refract(5,{pressure:1050,temperature:-10}) > refract(5,{pressure:900,temperature:30}));
});
test('invalid units and out-of-domain inputs fail explicitly',()=>{
  const f=frame({ms,lat:0,lon:0});
  for (const x of [null,undefined,'12',NaN,Infinity,-Infinity]) {
    assert.throws(()=>gmst(x),RangeError);
    assert.throws(()=>f.toHorizontal({ra:x,dec:20}),RangeError);
    assert.throws(()=>f.toEquatorial({az:20,alt:x}),RangeError);
    assert.throws(()=>refract(x),RangeError);
  }
  for(const x of [Date.UTC(1899,11,31),Date.UTC(2101,0)]) assert.throws(()=>gmst(x));
  for(const patch of [{fov:181},{lens:'gnomonic',fov:180},{az:-1},{alt:91},{lens:'other'}])
    assert.throws(()=>camera({az:0,alt:0,...patch}),RangeError);
  assert.throws(()=>frame({ms,lat:91,lon:0}));
  assert.throws(()=>frame({ms,lat:0,lon:181}));
  assert.throws(()=>refract(10,null),TypeError);
  assert.throws(()=>refract(10,{pressure:50}),RangeError);
  assert.throws(()=>refract(10,{temperature:200}),RangeError);
});
