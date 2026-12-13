import {renderSvg,frame} from '../src/index.js';
import {field,setup} from './field.js';

const el = id => document.getElementById(id);
const map = el('map'), file = el('file');
const original = field();
let stars = original, svg, settings, pending, request = 0;
const cursor = {x:0,y:0};

function inspect() {
  const h = settings.view.unproject(cursor);
  const label = el('readout');
  if (!h) label.textContent = 'Outside field';
  else if (h.alt<0) label.textContent = 'Below horizon';
  else {
    const eq = frame({...settings,ms:settings.end}).toEquatorial(h);
    label.textContent = 'RA '+eq.ra.toFixed(2)+'° · Dec '+eq.dec.toFixed(2)+'°';
  }
}
function draw() {
  const lat = Number(el('lat').value), hours = Number(el('hours').value);
  const next = setup(lat,hours,el('lens').value);
  svg = renderSvg(stars,next);
  settings = next;
  map.innerHTML = svg;
  el('latitude').value = lat+'°';
  el('duration').value = hours+' h';
  el('source').textContent = (stars===original?'Synthetic':'Local')+' · '+stars.length;
  inspect();
}
const form = document.querySelector('form');
form.oninput = () => {
  cancelAnimationFrame(pending);
  pending = requestAnimationFrame(draw);
};
form.onreset = () => {
  request++;
  stars = original;
  el('note').textContent = 'Restored the synthetic sky.';
  form.oninput();
};
map.onpointermove = map.onpointerdown = e => {
  const box = map.getBoundingClientRect();
  cursor.x = ((e.clientX-box.left)/box.width-0.5)/0.48;
  cursor.y = ((e.clientY-box.top)/box.height-0.5)/0.48;
  inspect();
};
map.onkeydown = e => {
  const delta = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],Home:[0,0]}[e.key];
  if (!delta) return;
  e.preventDefault();
  for (const [i,axis] of ['x','y'].entries())
    cursor[axis] = e.key==='Home'?0:Math.max(-1,Math.min(1,cursor[axis]+delta[i]*0.02));
  inspect();
};
el('save').onclick = () => {
  const url = URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'trails.svg';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
};
el('load').onclick = () => file.click();
file.onchange = async () => {
  const input = file.files[0];
  if (!input) return;
  const token = ++request;
  file.value = '';
  try {
    if (input.size>500000) throw new Error();
    const data = JSON.parse(await input.text());
    if (request!==token) return;
    if (!Array.isArray(data) || !data.length || data.length>3000) throw new Error();
    const previous = stars;
    stars = data;
    try { draw(); }
    catch (e) { stars = previous; throw e; }
    el('note').textContent = 'Local J2000 directions loaded. Reset to restore the synthetic field.';
  } catch {
    if (token===request) el('note').textContent = 'Invalid file. Use 1–3000 objects with ra and dec in degrees, optional mag, up to 500 kB.';
  }
};
draw();
