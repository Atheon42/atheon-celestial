# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.1] - 2026-12-14

### Added
- Automated GitHub Actions OIDC Trusted Publishing workflow (`.github/workflows/publish.yml`) with SLSA provenance attestation.
- npm package badge and registry links in `README.md` and `docs/README-zh.md`.

## [0.2.0] - 2026-12-14

### Added
- Bundled strict TypeScript declarations (`src/index.d.ts`) exported via `package.json` `types` and `exports` conditions, verified with `tsc --noEmit --strict` and clean-consumer smoke checks.
- `'equidistant'` (`r ∝ θ`) and `'orthographic'` (`r ∝ sin θ`) circular camera projections in `camera()`, with interactive lens options in Trail Lab (`examples/index.html`) and PyERFA cross-validation.
- `refract(alt, { pressure, temperature })` implementing opt-in Meeus / Saemundsson standard optical atmospheric refraction without altering default geometric horizon rendering.
- Configured `package.json` for public npm distribution (`sideEffects: false`, `keywords`, `repository`, `homepage`, `bugs`).

## [0.1.0] - 2026-12-13

### Added
- `gmst(ms)` implementing IAU 1982 GMST with split sub-day rotation across `1900–2100` UTC.
- `frame({ ms, lat, lon })` implementing IAU 1976 precession and invertible `toHorizontal` / `toEquatorial` transforms.
- `camera({ az, alt, fov, lens })` implementing bidirectional `'stereo'` and `'gnomonic'` circular projections (`project` / `unproject`).
- `exposure({ start, end, lat, lon, view, step, minAlt })` implementing precomputed catalogue frames and `<= 1 ms` visible-side binary-search trail segmentation across horizon and lens boundaries.
- `renderSvg(stars, options)` implementing sanitized SVG star-trail rendering with strict numeric bounds and fixed palettes.
- Offline interactive browser demo (`examples/index.html`, `examples/lab.js`, `npm run demo` -> `trail-lab.html`), CLI SVG chart (`examples/chart.js`), streaming binary RGB PPM generator (`examples/frames.js`), and deterministic synthetic sky field (`examples/field.js`).
- Unit/boundary test suite (`test/*.test.js`), clean-consumer `npm pack` smoke test (`scripts/smoke.js`), throughput/RSS benchmark (`scripts/bench.js`), PyERFA 2.0.1.5 numerical cross-check (`scripts/reference.py`), and GitHub Actions CI workflow (`.github/workflows/ci.yml`).
- Full English and Chinese documentation, Apache-2.0 license, governance templates, and accuracy/limitation specifications.
