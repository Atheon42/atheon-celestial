# 6-Month Development Roadmap

This roadmap outlines the planned evolution of ATHEON Celestial across three two-month phases following public launch approval.

## Months 1–2: Public v0.1 Release & Developer Foundations
- **Milestone**: Formal license approval (proposed MIT), public GitHub repository creation, and optional npm package publish (`0.1.0`).
- **Deliverables**:
  - Publish bundled TypeScript type definitions (`.d.ts`) validated with `tsc --noEmit` in CI while keeping zero runtime dependencies.
  - Enable GitHub Actions matrix validation (`Node 22 / 24 / 26`, headless Chrome DOM check, PyERFA cross-check).
  - Gather real-world developer bug reports, documentation feedback, and downstream integration patterns.

## Months 3–4: Physical & Projection Extensions (`v0.2.0`)
- **Milestone**: Expand astronomical fidelity and camera projection options while preserving v0.1 geometric defaults.
- **Deliverables**:
  - **Optional Atmospheric Refraction (`refraction` hook)**: Opt-in Saemundsson standard-atmosphere altitude adjustment (explicitly off by default so straight geometric horizon lines remain exact).
  - **Optional Long-Term Precession Module**: Separate ESM subpath export implementing Vondrák–Capitaine–Wallace (2011/2012) long-term precession (`±200,000` years) cross-checked against published IAU/paper reference vectors, keeping the v0.1 core tiny.
  - **Additional Circular Projections**: Equidistant (`r ∝ θ`) and orthographic circular camera modes sharing the same `{ project, unproject }` contract and PyERFA/analytical round-trip tests.

## Months 5–6: Pipeline Adapters & Audited Catalogue Recipes (`v0.3.0`)
- **Milestone**: Smooth integration with external renderers and clean public-domain datasets without bundling restricted data.
- **Deliverables**:
  - Lightweight Canvas 2D / WebGL polyline buffer helpers and optional `Float64Array` batch transform entrypoints for 50k+ star workloads.
  - Documented, reproducible scripts and recipes showing users how to load external public-domain catalogues (such as NASA HEASARC Yale Bright Star Catalogue) without redistributing mixed-license assets in the npm tarball.
  - Expand automated regression coverage for multi-day polar loops, refraction boundary continuity, and batch memory budgets.
