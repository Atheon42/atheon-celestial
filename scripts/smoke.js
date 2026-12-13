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
  for (const name of entries) assert(/^(src\/[a-z]+\.js|docs\/[A-Za-z-]+\.md|README.md|LICENSE|CHANGELOG.md|THIRD_PARTY_NOTICES.md|package.json)$/.test(name),name);
  writeFileSync(join(cwd,'package.json'),'{"private":true,"type":"module"}');
  execFileSync('npm',['install','--offline','--no-audit','--no-fund','--ignore-scripts','./'+pack.filename],{cwd,env});
  writeFileSync(join(cwd,'consumer.js'),`
    import {frame,camera,exposure,gmst,renderSvg} from 'atheon-celestial';
    import assert from 'node:assert/strict';
    const ms=Date.UTC(2000,0,1,12);
    const view=camera({az:0,alt:90});
    const opt={ms,lat:0,lon:0,view,start:ms,end:ms+60000};
    const star={ra:gmst(ms),dec:0};
    assert(frame(opt).toHorizontal(star).alt>89);
    assert.equal(exposure(opt)(star).length,1);
    assert.match(renderSvg([star],opt),/<polyline/);
  `);
  execFileSync(process.execPath,['consumer.js'],{cwd,env});
  console.log('PASS offline consumer',pack.filename,pack.size,'bytes',pack.integrity,entries);
} finally {
  rmSync(cwd,{recursive:true,force:true});
}
