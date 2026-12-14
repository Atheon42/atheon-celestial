import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const cwd=mkdtempSync(join(tmpdir(),'celestial-'));
const env={...process.env,npm_config_cache:join(cwd,'cache'),NODE_PATH:''};
try {
  const [pack]=JSON.parse(execFileSync('npm',['pack','--json','--ignore-scripts','--offline','--pack-destination',cwd],{env}));
  const entries=pack.files.map(f=>f.path);
  for (const name of entries) assert(/^(src\/([a-z]+\.js|index\.d\.ts)|docs\/[A-Za-z-]+\.md|README.md|LICENSE|CHANGELOG.md|THIRD_PARTY_NOTICES.md|package.json)$/.test(name),name);
  writeFileSync(join(cwd,'package.json'),'{"private":true,"type":"module"}');
  execFileSync('npm',['install','--offline','--no-audit','--no-fund','--ignore-scripts','./'+pack.filename],{cwd,env});
  writeFileSync(join(cwd,'consumer.js'),`
    import {frame,camera,refract,exposure,gmst,renderSvg} from 'atheon-celestial';
    import assert from 'node:assert/strict';
    const ms=Date.UTC(2000,0,1,12);
    const view=camera({az:0,alt:90});
    const eq=camera({az:0,alt:90,lens:'equidistant'});
    const or=camera({az:0,alt:90,lens:'orthographic'});
    const opt={ms,lat:0,lon:0,view,start:ms,end:ms+60000};
    const star={ra:gmst(ms),dec:0};
    assert(frame(opt).toHorizontal(star).alt>89);
    assert(eq.project({az:0,alt:45}).y > 0);
    assert(or.project({az:0,alt:45}).y > 0);
    assert(refract(30) > 30);
    assert.equal(exposure(opt)(star).length,1);
    assert.match(renderSvg([star],opt),/<polyline/);
  `);
  execFileSync(process.execPath,['consumer.js'],{cwd,env});
  if (process.env.TSC_BIN) {
    writeFileSync(join(cwd,'consumer.ts'),`
      import {gmst,frame,camera,refract,exposure,renderSvg,type LensType,type Star} from 'atheon-celestial';
      const ms = Date.UTC(2025, 0, 1);
      const lens: LensType = 'equidistant';
      const view = camera({ az: 0, alt: 45, lens });
      const sky = frame({ ms, lat: 45, lon: 0 });
      const star: Star = { ra: gmst(ms), dec: 45, mag: 2 };
      const alt = refract(sky.toHorizontal(star).alt);
      const svg: string = renderSvg([star], { start: ms - 60000, end: ms, lat: 45, lon: 0, view });
      // @ts-expect-error invalid lens name
      const bad: LensType = 'fisheye';
      void [alt, svg, bad];
    `);
    execFileSync(process.env.TSC_BIN,['--noEmit','--strict','--target','es2022','--module','nodenext','--moduleResolution','nodenext','consumer.ts'],{cwd,env});
  }
  console.log('PASS offline consumer',pack.filename,pack.size,'bytes',pack.integrity,entries);
} finally {
  rmSync(cwd,{recursive:true,force:true});
}
