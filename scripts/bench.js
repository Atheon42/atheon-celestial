import {performance} from 'node:perf_hooks';
import {frame,exposure,renderSvg} from '../src/index.js';
import {field,setup,end} from '../examples/field.js';
const stars=field(10000), sample=stars.slice(0,1500);
const options=setup(), sky=frame({...options,ms:end});
function measure(name,fn) {
  const run=()=>{
    const t=performance.now();
    const result=fn();
    return {ms:performance.now()-t,result};
  };
  run();
  const runs=Array.from({length:7},run).sort((a,b)=>a.ms-b.ms);
  console.log(name,JSON.stringify({medianMs:runs[3].ms,maxMs:runs.at(-1).ms,result:runs[3].result}));
}
console.log(process.version,process.platform,process.arch);
measure('project 10000',()=>stars.reduce((n,s)=>n+Number(!!options.view.project(sky.toHorizontal(s))),0));
measure('trace 1500',()=>{
  const trace=exposure(options);
  return sample.reduce((n,s)=>n+trace(s).length,0);
});
measure('SVG bytes',()=>Buffer.byteLength(renderSvg(sample,options)));
console.log('process peak RSS (KiB)',process.resourceUsage().maxRSS);
