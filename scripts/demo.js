// Embed this small static ESM graph in a single HTML file for file:// use.
import {readFileSync,writeFileSync} from 'node:fs';
const read = url => readFileSync(url,'utf8');
function embed(url) {
  const js = read(url).replace(/from '([.][^']+)'/g,(_,path) =>
    "from '"+embed(new URL(path,url))+"'");
  return 'data:text/javascript;base64,'+Buffer.from(js).toString('base64');
}
const html = read(new URL('../examples/index.html',import.meta.url));
writeFileSync('trail-lab.html',html.replace('./lab.js',embed(new URL('../examples/lab.js',import.meta.url))));
