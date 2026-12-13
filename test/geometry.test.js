import test from 'node:test';
import assert from 'node:assert/strict';
import {camera,frame,gmst} from '../src/index.js';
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
for (const lens of ['stereo','gnomonic']) {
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
      const c=camera({az:359.5,alt,fov:lens==='stereo'?180:170,lens});
      for (let i=-10;i<=10;i++) for(let j=-10;j<=10;j++) {
        if(i*i+j*j>100)continue;
        const p=c.project(c.unproject({x:i/10,y:j/10}));
        near(p.x,i/10);near(p.y,j/10);
      }
    }
  });
}
test('invalid units and out-of-domain inputs fail explicitly',()=>{
  const f=frame({ms,lat:0,lon:0});
  for (const x of [null,undefined,'12',NaN,Infinity,-Infinity]) {
    assert.throws(()=>gmst(x),RangeError);
    assert.throws(()=>f.toHorizontal({ra:x,dec:20}),RangeError);
    assert.throws(()=>f.toEquatorial({az:20,alt:x}),RangeError);
  }
  for(const x of [Date.UTC(1899,11,31),Date.UTC(2101,0)]) assert.throws(()=>gmst(x));
  for(const patch of [{fov:181},{lens:'gnomonic',fov:180},{az:-1},{alt:91},{lens:'other'}])
    assert.throws(()=>camera({az:0,alt:0,...patch}),RangeError);
  assert.throws(()=>frame({ms,lat:91,lon:0}));
  assert.throws(()=>frame({ms,lat:0,lon:181}));
});
