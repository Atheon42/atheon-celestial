# 6-Month Development Roadmap

This roadmap tracks the evolution of ATHEON Celestial across three two-month phases.

## Months 1–2: Public Launch & Developer Foundations (`v0.1.0` → `v0.2.0`)
- **Status**: Public GitHub repository live under Apache-2.0 (`v0.1.0` & `v0.2.0`).
- **Completed**:
  - Zero-dependency ESM core (`gmst`, `frame`, `camera`, `exposure`, `renderSvg`).
  - Bundled TypeScript type definitions (`src/index.d.ts`) validated with `tsc --noEmit --strict` in CI.
  - GitHub Actions matrix validation (`Node 22 / 24 / 26`, headless Chrome DOM check, PyERFA cross-check).
  - Public npm package readiness (`atheon-celestial`).

## Months 3–4: Physical & Projection Extensions (`v0.2.0` → `v0.2.x`)
- **Completed in `v0.2.0`**:
  - **Opt-In Atmospheric Refraction (`refract`)**: Meeus / Saemundsson standard optical altitude adjustment (explicitly opt-in so straight geometric horizon lines remain exact).
  - **Additional Circular Projections**: Equidistant (`r ∝ θ`) and orthographic (`r ∝ sin θ`) circular camera modes sharing the same `{ project, unproject }` contract and PyERFA round-trip tests.
- **Next**:
  - **Optional Long-Term Precession Module**: Separate ESM subpath export implementing Vondrák–Capitaine–Wallace (2011/2012) long-term precession (`±200,000` years) cross-checked against published IAU/paper reference vectors, keeping the core tiny.

## Months 5–6: Pipeline Adapters & Audited Catalogue Recipes (`v0.3.0`)
- **Milestone**: Smooth integration with external renderers and clean public-domain datasets without bundling restricted data.
- **Deliverables**:
  - Lightweight Canvas 2D / WebGL polyline buffer helpers and optional `Float64Array` batch transform entrypoints for 50k+ star workloads.
  - Documented, reproducible scripts and recipes showing users how to load external public-domain catalogues (such as NASA HEASARC Yale Bright Star Catalogue) without redistributing mixed-license assets in the npm tarball.
  - Expand automated regression coverage for multi-day polar loops, refraction boundary continuity, and batch memory budgets.
