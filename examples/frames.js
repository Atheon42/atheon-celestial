// Binary PPM stream, one frame in memory. Pipe stdout to an image encoder.
import {once} from 'node:events';
import {exposure} from '../src/index.js';
import {field,setup,end} from './field.js';
const stars=field(), size=640;
const header=Buffer.from('P6\n'+size+' '+size+'\n255\n');
for(let i=0;i<96;i++) {
  const time = end-(95-i)*180000;
  const trace = exposure({...setup(),start:time-2700000,end:time,step:30000});
  const pixels = Buffer.alloc(size*size*3,Buffer.from([8,15,25]));
  for (const star of stars) {
    for (const path of trace(star)) {
      for (const {x,y,ms} of path) {
        const col=Math.round(319.5+300*x), row=Math.round(319.5+300*y);
        const k=(row*size+col)*3;
        const light=(1-(time-ms)/3000000)*(1-star.mag/8);
        for (let c=0;c<3;c++) pixels[k+c]=Math.max(pixels[k+c],light*[170,225,255][c]);
      }
    }
  }
  if (!process.stdout.write(Buffer.concat([header,pixels]))) await once(process.stdout,'drain');
}
