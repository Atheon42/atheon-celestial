# Third-Party Notices

## Runtime & Distributed Package

**ATHEON Celestial (`0.1.0-rc.1`) has zero third-party runtime dependencies.**

The distributed package (`src/`, `docs/`, `README.md`, `CHANGELOG.md`, `THIRD_PARTY_NOTICES.md`) does **not** bundle or redistribute any external star catalogues, constellation artwork, deep-sky images, fonts, audio files, or third-party JavaScript libraries.

`examples/field.js` generates a deterministic synthetic star field purely from an inline linear congruential PRNG (`seed = 93`) for reproducible testing and offline demos.

## Optional Development & Verification Tools (Not Distributed)

When running the optional numerical cross-validation script (`scripts/reference.py` / `npm run verify`) locally or in CI, the following external Python packages are invoked outside the JavaScript package:

- **PyERFA** (`2.0.1.5`) — Python wrapper for the ERFA (Essential Routines for Fundamental Astronomy) C library, distributed under the **BSD 3-Clause License**.
- **NumPy** (`2.3.5`) — Numerical array runtime required by PyERFA, distributed under the **BSD 3-Clause License**.

Neither PyERFA nor NumPy is bundled with `atheon-celestial` or required at runtime.
