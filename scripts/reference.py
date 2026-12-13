"""Offline numerical comparison. Run from the repository root."""
import json
import math
import random
import subprocess
import datetime as dt
import erfa

rng = random.Random(765)
rad = math.radians
deg = math.degrees
epochs = ["1900-01-01", "1950-06-30", "2000-01-01T12:00:00", "2000-02-29",
          "2016-12-31T23:59:59.999", "2024-02-29", "2038-01-19T03:14:08",
          "2100-03-01", "2100-12-31T23:59:59.999"]
cases = []
for epoch in epochs:
    ms = round(dt.datetime.fromisoformat(epoch).replace(tzinfo=dt.timezone.utc).timestamp()*1000)
    for lat in [-90, -89.99999, -66.56, -30, 0, 40, 66.56, 89.99999, 90]:
        for lon in [-180, -75, 0, 113, 180]:
            for dec in [-90, -70, 0, 12.3, 90, rng.uniform(-90, 90)]:
                cases.append(dict(ms=ms, lat=lat, lon=lon, ra=rng.random()*360, dec=dec))

program = """
import {readFileSync} from 'node:fs';
import {frame,gmst,camera} from './src/index.js';
const g = camera({az:20,alt:40,fov:120,lens:'gnomonic'});
const s = camera({az:20,alt:40,fov:120});
const rows = JSON.parse(readFileSync(0,'utf8')).map(c => {
 const h = frame(c).toHorizontal(c);
 return [gmst(c.ms),h,g.project(h),s.project(h)];
});
process.stdout.write(JSON.stringify(rows));
"""
rows = json.loads(subprocess.run(["node", "--input-type=module", "-e", program],
                  input=json.dumps(cases), capture_output=True, text=True, check=True).stdout)
errors = {k: [] for k in ["gmst_arcsec","horizontal_arcsec","modern_mean_arcsec",
                          "gnomonic_radius_units","stereo_radius_units"]}
for c, (gmst,h,g,s) in zip(cases, rows, strict=True):
    jd = (2451545., (c['ms']-946728000000)/86400000)
    sid = erfa.gmst82(*jd)
    errors["gmst_arcsec"].append(abs(deg(erfa.anpm(rad(gmst)-sid)))*3600)
    v = erfa.s2c(rad(c["ra"]),rad(c["dec"]))
    def horizon(matrix, sidereal):
        ra, dec = erfa.c2s(matrix @ v)
        return erfa.hd2ae(sidereal+rad(c["lon"])-ra, dec, rad(c["lat"]))
    a,b = horizon(erfa.pmat76(*jd),sid)
    # Modern mean model, including frame bias. Same simplified time scales.
    m,n = horizon(erfa.pmat06(*jd),erfa.gmst06(*jd,*jd))
    for key,x,y in [("horizontal_arcsec",a,b),("modern_mean_arcsec",m,n)]:
        errors[key].append(deg(erfa.seps(x,y,rad(h['az']),rad(h['alt'])))*3600)
    distance = erfa.seps(rad(20),rad(40),a,b)
    if distance > rad(60):
        assert g is None and s is None
        continue
    east,north = erfa.tpxes(a,b,rad(20),rad(40))
    angle = erfa.pas(rad(20),rad(40),a,b)
    radius = math.tan(distance/2)/math.tan(rad(30))
    errors['gnomonic_radius_units'].append(math.hypot(g['x']-east/math.sqrt(3),g['y']+north/math.sqrt(3)))
    errors['stereo_radius_units'].append(math.hypot(s['x']-radius*math.sin(angle),s['y']+radius*math.cos(angle)))
print("PyERFA",erfa.__version__)
for name, values in errors.items():
    print(f"{name}: n={len(values)} max={max(values):.9g} rms={math.sqrt(sum(x*x for x in values)/len(values)):.9g}")
for name,limit in [('horizontal_arcsec',1e-4),('gmst_arcsec',1e-4),
                   ('gnomonic_radius_units',1e-9),('stereo_radius_units',1e-9)]:
    assert max(errors[name]) < limit, name
