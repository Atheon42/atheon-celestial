# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0-rc.1] - Unreleased (Local Candidate)

### Added
- `gmst(ms)` implementing IAU 1982 GMST with split sub-day rotation across `1900–2100` UTC.
- `frame({ ms, lat, lon })` implementing IAU 1976 precession and invertible `toHorizontal` / `toEquatorial` transforms.
- `camera({ az, alt, fov, lens })` implementing bidirectional `'stereo'` and `'gnomonic'` circular projections (`project` / `unproject`).
- `exposure({ start, end, lat, lon, view, step, minAlt })` implementing precomputed catalogue frames and `<= 1 ms` visible-side binary-search trail segmentation across horizon and lens boundaries.
- `renderSvg(stars, options)` implementing sanitized SVG star-trail rendering with strict numeric bounds and fixed palettes.
- Offline interactive browser demo (`examples/index.html`, `examples/lab.js`, `npm run demo` -> `trail-lab.html`), CLI SVG chart (`examples/chart.js`), streaming binary RGB PPM generator (`examples/frames.js`), and deterministic synthetic sky field (`examples/field.js`).
- Unit/boundary test suite (`test/*.test.js`), clean-consumer `npm pack` smoke test (`scripts/smoke.js`), throughput/RSS benchmark (`scripts/bench.js`), PyERFA 2.0.1.5 numerical cross-check (`scripts/reference.py`), and GitHub Actions CI workflow (`.github/workflows/ci.yml`).
- Full English and Chinese documentation, Apache-2.0 license, governance templates, and accuracy/limitation specifications.
