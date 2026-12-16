# ATHEON Celestial

[![Validate](https://github.com/Atheon42/atheon-celestial/actions/workflows/ci.yml/badge.svg)](https://github.com/Atheon42/atheon-celestial/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/atheon-celestial)](https://www.npmjs.com/package/atheon-celestial)

[简体中文](docs/README-zh.md) · [API Reference](docs/API.md) · [Accuracy & Scope](docs/ACCURACY.md) · [Roadmap](ROADMAP.md)

Zero-dependency JavaScript ES module toolkit (with bundled TypeScript definitions) for offline J2000 sky coordinate transforms, bidirectional circular field projections, optional atmospheric refraction, boundary-refined star-trail segmentation, sanitized SVG charts, and streaming PPM frame generation across Node.js (`>=22`) and modern browsers.

> **Release `v0.2.1`**: Licensed under [Apache-2.0](LICENSE) · [GitHub](https://github.com/Atheon42/atheon-celestial) · [npm](https://www.npmjs.com/package/atheon-celestial) · [Live Star Map](https://stars.atheonyx.com/) · [Star Guide](https://atheonyx.com/sky).

---

## Why ATHEON Celestial?

Astronomical visualization tools often force a trade-off between heavyweight planetarium engines, restrictive non-commercial licenses, and ad-hoc projection scripts that suffer from horizon chord artifacts or coordinate frame drift. ATHEON Celestial focuses on one clean, composable computational layer:

1. **Exact J2000 ⇄ Horizontal Round-Trips**
   - Computes IAU 1982 GMST (`gmst`) and IAU 1976 equatorial precession (`frame`) with split fractional-day rotation arithmetic to preserve sub-millisecond precision across `1900–2100` UTC.
   - Bidirectional `toHorizontal` and `toEquatorial` methods stay invertible even at geographic poles (`±90°`) and the antimeridian (`±180°`).
2. **Bidirectional Circular Camera Projections**
   - Supports `stereo` (stereographic, up to `180°` FOV), `gnomonic` (rectilinear tangent-plane, up to `170°` FOV), `equidistant` (`r ∝ θ`, up to `180°` FOV), and `orthographic` (`r ∝ sin θ`, up to `180°` FOV) lenses inside a normalized unit circle (`[-1, 1]`, screen `y` downward).
   - Both `project` and `unproject` are exact inverses within the field boundary, enabling interactive sky-picker readouts in browsers without external dependencies.
3. **Opt-In Atmospheric Refraction (`refract`)**
   - `refract(alt, { pressure, temperature })` computes Meeus / Saemundsson optical atmospheric lift while keeping geometric `exposure` horizons undistorted by default.
4. **Horizon-Safe & Lens-Safe Star Trails**
   - Naive discrete sampling across long exposures produces long straight chords when a star crosses the horizon or field rim.
   - `exposure` precomputes sky frames once per catalogue and applies 1 ms binary-search refinement from the visible side at every visibility transition, guaranteeing every returned vertex lies inside the valid horizon (`alt >= minAlt`) and lens circle.
5. **Defensive, Typed & Offline by Design**
   - Zero runtime dependencies, bundled TypeScript declarations (`src/index.d.ts`), zero network calls, zero bundled proprietary star catalogues, and strict numeric domain checks (`RangeError` / `TypeError`).
   - `renderSvg` uses fixed geometry and palettes only—untrusted catalogue metadata (such as star names or notes) is never interpolated into SVG markup.

---

## Comparison with Existing JavaScript Libraries

| Library | License | Primary Focus | Key Difference vs. ATHEON Celestial |
|---|---|---|---|
| **ATHEON Celestial** | `Apache-2.0` | J2000 ⇄ horizontal, circular lenses, 1 ms bisected star trails, sanitized SVG | Zero deps, bidirectional `project`/`unproject`, horizon/rim bisected exposure paths, safe SVG & streaming PPM |
| [`cosinekitty/astronomy`](https://github.com/cosinekitty/astronomy) | MIT | High-precision Solar System ephemerides (VSOP87/JPL) | Broad ephemeris solver; does not provide camera lens `project`/`unproject`, trail bisection, or SVG rendering |
| [`ofrohn/d3-celestial`](https://github.com/ofrohn/d3-celestial) | BSD-3-Clause | D3-based all-sky map rendering with bundled GeoJSON data | Couples rendering to D3 v3 and bundled datasets; not a lightweight ESM lens + exposure-path kernel |
| [`slowe/VirtualSky`](https://github.com/slowe/VirtualSky) | Educational / non-commercial terms | Embeddable browser planetarium widget | Monolithic canvas widget with non-commercial license restrictions; not a general-purpose MIT library |
| [`stellarium-web-engine`](https://github.com/Stellarium/stellarium-web-engine) | AGPL-3.0 (+ CLA) | Full WebGL C++/WASM planetarium engine | Heavy WASM/WebGL stack and copyleft AGPL-3.0 license |

---

## Quickstart

### Installation (ESM & TypeScript)

```bash
npm install atheon-celestial
```

```js
import { gmst, frame, camera, refract, exposure, renderSvg } from 'atheon-celestial';

const end = Date.UTC(2025, 0, 1, 0, 0, 0);
const start = end - 3 * 3600_000; // 3-hour exposure

const view = camera({ az: 0, alt: 48, fov: 110, lens: 'stereo' });
const options = { view, start, end, lat: 48, lon: 0, step: 240_000, minAlt: 0 };

const stars = [
  { ra: 37.95, dec: 89.26, mag: 2.0 },
  { ra: 279.23, dec: 38.78, mag: 0.03 }
];

// 1. Transform J2000 coordinates at an instant (with optional refraction)
const sky = frame({ ms: end, lat: 48, lon: 0 });
const horizontal = sky.toHorizontal(stars[1]); // { az, alt }
const apparentAlt = refract(horizontal.alt);   // optional standard refraction
const screen = view.project(horizontal);     // { x, y } or null outside FOV

// 2. Compute horizon- and lens-clipped star-trail polylines
const trace = exposure(options);
const paths = trace(stars[1]); // Array of paths, each [{ ms, x, y }, ...]

// 3. Render a sanitized standalone SVG chart
const svg = renderSvg(stars, options);
```

### Included Examples & Interactive Trail Lab

Run from inside `celestial/` with Node.js `>=22`:

```bash
# Run unit & boundary test suite (node:test)
npm test

# Build single-file offline browser demo (trail-lab.html)
npm run demo

# Render an SVG chart from the deterministic synthetic field to stdout
node examples/chart.js > chart.svg

# Stream 96 raw 640x640 RGB PPM frames (pipe to ffmpeg to encode MP4/WebM)
node examples/frames.js | ffmpeg -y -f image2pipe -vcodec ppm -framerate 24 -i - out.mp4

# Run throughput & peak RSS benchmark
npm run bench

# Verify npm pack contents & clean offline consumer install
npm run smoke
```

---

## Use Cases

- **Astrophotography & Time-Lapse Planning**: Preview exact circular-lens star-trail arcs, pole offsets, and horizon clipping before heading into the field.
- **Science & Astronomy Education**: Demonstrate diurnal rotation, latitude effects (circumpolar vs. rising/setting arcs), and stereographic vs. gnomonic lens geometry in an offline browser lab (`trail-lab.html`).
- **Headless SVG & Video Pipelines**: Stream deterministic RGB PPM frames or pure SVG charts from Node.js without GPU/WebGL dependencies.
- **Custom Renderers & Catalogues**: Bring any public-domain or user-supplied J2000 star array (`{ ra, dec, mag }`) and plug `frame`, `camera`, and `exposure` directly into Canvas 2D, WebGL, or Metal/Blender renderers.

---

## Accuracy & Known Limitations

Cross-checked offline against **PyERFA 2.0.1.5** across `2,430` epoch/location/direction cases (`1900–2100`) and `703` in-field projections:

- **IAU 1982 GMST + IAU 1976 Precession (vs. ERFA `gmst82` + `pmat76`)**: max `2.55 × 10⁻⁶"` (`horizontal_arcsec`), RMS `5.84 × 10⁻⁷"`.
- **Vs. Modern IAU 2006 / GMST06 Mean Model (with simplified UTC≈UT1≈TT)**: max `0.143"`, RMS `0.073"`.
- **Lens Projections (vs. ERFA `tpxes` / `pas`)**: max `2.47 × 10⁻¹¹` normalized radius units (`gnomonic`), `1.39 × 10⁻¹¹` (`stereo`).

**Not included in v0.1 (by design)**:
- Earth orientation / time-scale offsets (`UT1−UTC`, `TT−UTC`), nutation (`~18"`), annual aberration (`~20.5"`), atmospheric refraction (up to `~34'` near the horizon), proper motion, and stellar parallax.
- Do not use for observatory telescope pointing or sub-arcminute astrometry without external time-scale and atmospheric corrections. See [docs/ACCURACY.md](docs/ACCURACY.md) for full details.

---

## Documentation

- [docs/API.md](docs/API.md) — Complete API reference, coordinate conventions, validation rules, and resource caps.
- [docs/ACCURACY.md](docs/ACCURACY.md) — Mathematical models, PyERFA cross-check metrics, and explicit physics boundaries.
- [docs/README-zh.md](docs/README-zh.md) — 中文说明文档。
- [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) · [CHANGELOG.md](CHANGELOG.md) · [ROADMAP.md](ROADMAP.md) · [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
