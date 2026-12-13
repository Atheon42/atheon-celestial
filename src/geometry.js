// All public angles use degrees. Internal horizontal axes are north, east, up.
const rad = Math.PI / 180;
const {sin, cos, atan2, hypot} = Math;
const wrap = angle => ((angle % 360) + 360) % 360;
const dot = (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const apply = (rows,v) => rows.map(row => dot(row,v));
const transpose = rows => rows.map((_,i) => rows.map(row => row[i]));

export function check(value, name, low, high) {
  if (!Number.isFinite(value) || value < low || value > high)
    throw new RangeError(name + ' must be finite in [' + low + ', ' + high + ']');
  return value;
}

function unit(a,b) {
  return [cos(b)*cos(a),cos(b)*sin(a),sin(b)];
}
function angles([x,y,z]) {
  const r = hypot(x,y);
  return [r < 1e-14 ? 0 : wrap(atan2(y,x)/rad), atan2(z,r)/rad];
}
function horizontal({az,alt}) {
  return unit(check(az,'az',0,360)*rad,check(alt,'alt',-90,90)*rad);
}

// The fractional rotation is split from the polynomial to keep low bits.
function centuries(ms) {
  return (check(ms,'ms',Date.UTC(1900,0),Date.UTC(2101,0)-1) - Date.UTC(2000,0,1,12)) / 86400000 / 36525;
}
export function gmst(ms) {
  const t = centuries(ms);
  const seconds = 67310.54841 + t*(8640184.812866 + t*(0.093104 - 0.0000062*t));
  return wrap(seconds / 240 + (ms % 86400000) / 240000 - 180);
}

// IAU 1976 precession from J2000 via three successive rotations.
function precess(v,t) {
  const k = rad*t/3600;
  const a = k*(2306.2181 + t*(0.30188 + 0.017998*t));
  const b = k*(2004.3109 - t*(0.42665 + 0.041833*t));
  const c = k*(2306.2181 + t*(1.09468 + 0.018203*t));
  const x = v[0]*cos(a) - v[1]*sin(a), y = v[0]*sin(a) + v[1]*cos(a);
  const u = x*cos(b) - v[2]*sin(b);
  return [u*cos(c)-y*sin(c),u*sin(c)+y*cos(c),x*sin(b)+v[2]*cos(b)];
}

export function frame({ms,lat,lon}) {
  const phi = check(lat,'lat',-90,90)*rad;
  const lst = wrap(gmst(ms) + check(lon,'lon',-180,180));
  const l = lst*rad;
  const basis = [unit(l,phi+Math.PI/2),unit(l+Math.PI/2,0),unit(l,phi)];
  const t = centuries(ms);
  const columns = [[1,0,0],[0,1,0],[0,0,1]].map(v => apply(basis,precess(v,t)));
  const rows = transpose(columns);
  return {
    lst,
    toHorizontal({ra,dec}) {
      const star = unit(check(ra,'ra',0,360)*rad,check(dec,'dec',-90,90)*rad);
      const [az,alt] = angles(apply(rows,star));
      return {az,alt};
    },
    toEquatorial(direction) {
      const [ra,dec] = angles(apply(columns,horizontal(direction)));
      return {ra,dec};
    }
  };
}

export function camera({az,alt,fov=110,lens='stereo'}) {
  if (!['stereo','gnomonic'].includes(lens)) throw new RangeError('Unknown lens');
  const forward = horizontal({az,alt});
  const right = unit((az+90)*rad,0), up = unit(az*rad,(alt+90)*rad);
  const stereo = lens === 'stereo';
  const half = check(fov,'fov',1,stereo ? 180 : 170)*rad/2;
  const scale = stereo ? 1/Math.tan(half/2) : 1/Math.tan(half);
  const rim = cos(half);
  return {
    project(direction) {
      const ray = horizontal(direction);
      const z = dot(ray,forward);
      if (z < rim - 1e-14) return null;
      const k = scale / (stereo ? 1+z : z);
      return {x:k*dot(ray,right),y:-k*dot(ray,up)};
    },
    unproject({x,y}) {
      check(x,'x',-Infinity,Infinity);
      check(y,'y',-Infinity,Infinity);
      const r = hypot(x,y);
      if (r > 1+1e-11) return null;
      if (r === 0) return {az:wrap(az),alt};
      const theta = Math.atan(r/scale)*(stereo ? 2 : 1);
      const v = forward.map((f,i) => f*cos(theta)+(right[i]*x-up[i]*y)*(sin(theta)/r));
      const [a,h] = angles(v);
      return {az:a,alt:h};
    }
  };
}
