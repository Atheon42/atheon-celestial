# Contributing to ATHEON Celestial

Thank you for your interest in contributing to ATHEON Celestial.

## Scope & Design Guardrails

- **Zero runtime dependencies**: `src/` must remain dependency-free pure ES modules runnable in Node.js (`>=22`) and modern browsers without a bundler.
- **Strict data & asset hygiene**: Do not commit third-party star catalogues, images, fonts, audio, brand assets, personal information, or datasets with incompatible or unclear licenses.
- **Explicit error semantics**: All public numeric inputs must validate finiteness and domain bounds (`RangeError` / `TypeError`).
- **Accuracy transparency**: Any new astronomical model must document its reference formula, domain, known omissions, and independent cross-check against PyERFA or an equivalent authoritative reference.

## Local Development Workflow

Run all checks from `celestial/`:

```bash
npm test            # Node.js built-in test runner (node --test)
npm run smoke       # Verify npm pack whitelist & clean offline consumer install
npm run demo        # Rebuild single-file offline trail-lab.html
npm run bench       # Run throughput and peak RSS benchmarks
```

To run the optional PyERFA numerical cross-check (`npm run verify`), use Python 3.12+ with `pyerfa==2.0.1.5` and `numpy==2.3.5`.

## Pull Request Expectations

1. Keep changes focused and modular; avoid bundling unrelated refactors.
2. Add unit and boundary tests in `test/` for every behavioral change (including edge latitudes, antimeridian wrap, and invalid-input rejections).
3. Update `docs/API.md`, `docs/ACCURACY.md`, and `CHANGELOG.md` when public behavior or mathematical guarantees change.
4. Ensure `npm test` and `npm run smoke` pass cleanly on Node.js 22+.
