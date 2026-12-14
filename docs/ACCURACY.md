# Scientific Accuracy, Verification & Known Limitations

ATHEON Celestial is engineered for **visualization, sky-trail planning, and educational geometry** with transparent, independently verified mathematical models. It explicitly separates **implementation precision** (agreement with standard reference formulas) from **physical completeness** (phenomena intentionally omitted in v0.1).

---

## Mathematical Models Implemented

1. **Greenwich Mean Sidereal Time (`gmst`)**
   - Uses the **IAU 1982 GMST** expression:
     $$\text{GMST}_{0\text{h UT}} = 67310.54841 + 8640184.812866\,T + 0.093104\,T^2 - 6.2\times 10^{-6}\,T^3\text{ (seconds)}$$
     where $T$ is Julian centuries from J2000.0 (`2000-01-01T12:00:00Z`), combined with the exact sub-day rotation `(ms % 86400000) / 240000 - 180` degrees to avoid losing IEEE-754 mantissa bits.
   - Validated domain: `1900-01-01T00:00:00Z` through `2100-12-31T23:59:59.999Z`.

2. **Precession (`frame`)**
   - Uses the **IAU 1976 equatorial precession** angles $(\zeta_A, z_A, \theta_A)$ (Lieske et al., 1977) applied as three successive rotations from J2000.0 mean equator and equinox to mean equator and equinox of date.
   - Because the transform is constructed from orthonormal rotation matrices, `toHorizontal` and `toEquatorial` are exact transposes of one another.

3. **Camera Projections (`camera`)**
   - **Stereographic (`'stereo'`)**: $r = \frac{\sin\theta}{(1 + \cos\theta)\tan(\text{fov}/4)} = \frac{\tan(\theta/2)}{\tan(\text{fov}/4)}$, conformal across the hemisphere (`fov <= 180°`).
   - **Gnomonic (`'gnomonic'`)**: $r = \frac{\tan\theta}{\tan(\text{fov}/2)}$, rectilinear (`fov <= 170°`).
   - **Equidistant (`'equidistant'`)**: $r = \frac{\theta}{\text{fov}/2}$, linear angular radius (`fov <= 180°`).
   - **Orthographic (`'orthographic'`)**: $r = \frac{\sin\theta}{\sin(\text{fov}/2)}$, parallel orthographic hemisphere (`fov <= 180°`).
   - All four lenses share screen axes `+x` right (east when facing north along horizon), `+y` downward, normalized to `r <= 1`.

4. **Opt-In Atmospheric Refraction (`refract`)**
   - Applies the Meeus Ch. 16 / Saemundsson optical formula scaled by `(pressure / 1010) * (283 / (273 + temperature))` for `alt >= -1°` (`0` lift at zenith `90°`, passthrough below `-1°`).
   - Deliberately opt-in: `exposure()` and `renderSvg()` continue using geometric altitudes so straight lines across the horizon remain undistorted unless the caller applies `refract()` explicitly.

5. **Star-Trail Boundary Refinement (`exposure`)**
   - Samples the exposure at `step` intervals (`1 s` to `15 min`, capped at `10,000` intervals and `24 h` duration).
   - Every transition between visible and non-visible (below `minAlt` or outside the camera circle) is refined by bisection from the visible side until the bracket width is `<= 1` ms (`~0.015"` of diurnal motion at the celestial equator).

---

## Independent Reference Verification (PyERFA 2.0.1.5)

`scripts/reference.py` cross-checks `src/index.js` offline against **PyERFA 2.0.1.5** (Essential Routines for Fundamental Astronomy, derived from IAU SOFA algorithms) across **2,430 cases**:
- **9 epochs**: `1900-01-01`, `1950-06-30`, `2000-01-01T12:00:00`, `2000-02-29`, `2016-12-31T23:59:59.999`, `2024-02-29`, `2038-01-19T03:14:08`, `2100-03-01`, `2100-12-31T23:59:59.999`
- **9 latitudes**: `-90°`, `-89.99999°`, `-66.56°`, `-30°`, `0°`, `40°`, `66.56°`, `89.99999°`, `90°`
- **5 longitudes**: `-180°`, `-75°`, `0°`, `113°`, `180°`
- **6 declinations** (with deterministic PRNG right ascensions): `-90°`, `-70°`, `0°`, `12.3°`, `90°`, plus uniform `[-90°, 90°]`

And **703 in-field lens projections** (`az = 20°`, `alt = 40°`, `fov = 120°`) checked against `erfa.tpxes` and `erfa.pas`:

| Metric | Comparison Target | Sample Size (`n`) | Max Error | RMS Error | CI Threshold |
|---|---|---:|---:|---:|---:|
| `gmst_arcsec` | `erfa.gmst82` (same model) | 2,430 | `2.554 × 10⁻⁶"` | `8.912 × 10⁻⁷"` | `< 10⁻⁴"` |
| `horizontal_arcsec` | `erfa.pmat76` + `erfa.gmst82` + `erfa.hd2ae` (same model) | 2,430 | `2.554 × 10⁻⁶"` | `5.842 × 10⁻⁷"` | `< 10⁻⁴"` |
| `modern_mean_arcsec` | `erfa.pmat06` + `erfa.gmst06` (modern IAU 2006 mean model, same simplified time scale) | 2,430 | `0.1432"` | `0.0733"` | Reported (model diff) |
| `gnomonic_radius_units` | `erfa.tpxes` normalized by `tan(60°)` | 703 | `2.468 × 10⁻¹¹` | `2.399 × 10⁻¹²` | `< 10⁻⁹` |
| `stereo_radius_units` | `tan(sep/2) / tan(30°)` via `erfa.seps` & `erfa.pas` | 703 | `1.393 × 10⁻¹¹` | `2.255 × 10⁻¹²` | `< 10⁻⁹` |
| `equidistant_radius_units` | `(sep / rad(60°))` via `erfa.seps` & `erfa.pas` | 703 | `1.334 × 10⁻¹¹` | `2.261 × 10⁻¹²` | `< 10⁻⁹` |
| `orthographic_radius_units` | `(sin(sep) / sin(60°))` via `erfa.seps` & `erfa.pas` | 703 | `1.424 × 10⁻¹¹` | `2.313 × 10⁻¹²` | `< 10⁻⁹` |
| `refract_15_90_arcsec` | `erfa.refco(1010, 10, 0.5, 0.55)` (`15°–89°`) | 7 | `8.338"` | `4.678"` | `< 10"` |

> **Important distinction**: The `2.55 × 10⁻⁶"` figure measures **floating-point consistency against the IAU 1976 / GMST 1982 equations**, not real-sky astrometric accuracy. Real-sky apparent positions differ by the unmodeled physical effects listed below.

---

## Known Limitations & Unmodeled Physics

The following effects remain **intentionally omitted** in `0.2.0` to keep the core small, zero-dependency, and offline:

1. **Simplified Time Scales (`UTC ≈ UT1 ≈ TT`)**:
   - Does not ingest IERS `DUT1` (`|UT1 − UTC| < 0.9 s`, up to `~13.5"` in hour angle) or `ΔT` (`TT − UTC ≈ 69 s` near 2025, `~0.03"` in precession over 1 century).
2. **Nutation & Frame Bias**:
   - Uses mean equator/equinox of date (`IAU 1976`) without IAU 1980/2000 nutation (`~18"` periodic) or ICRS frame bias (`~0.02"`).
3. **Annual & Diurnal Aberration**:
   - Not applied (annual aberration up to `~20.5"`).
4. **Atmospheric Refraction in `exposure()` / `renderSvg()`**:
   - `exposure()` and `renderSvg()` use geometric altitude (`minAlt = 0` is the geometric horizon) so straight geometric lines across the horizon remain undistorted. Callers who want apparent atmospheric lift can apply `refract(alt, options)` directly.
5. **Stellar Proper Motion, Parallax & Solar System Bodies**:
   - Assumes static J2000 catalogue coordinates provided by the caller; no built-in planetary/lunar ephemerides or star catalogue.
6. **Time Window (`1900–2100`)**:
   - Clamped to `1900–2100` UTC because IAU 1976 polynomial accuracy degrades over multi-millennium spans.

Because of these omissions, **ATHEON Celestial must not be used as an observatory telescope control or astrometric reduction library** without external time-scale, apparent-place, and atmospheric-refraction corrections.
