# API Reference

All exports are pure ES modules from `atheon-celestial` (`src/index.js`).

## Conventions & Coordinate Systems

| Quantity | Unit / Convention | Domain / Bounds |
|---|---|---|
| Equatorial coordinates (`ra`, `dec`) | Degrees, **J2000.0** mean equator & equinox | `ra ∈ [0, 360]`, `dec ∈ [-90, 90]` |
| Geographic observer (`lat`, `lon`) | Degrees, **east-positive** longitude | `lat ∈ [-90, 90]`, `lon ∈ [-180, 180]` |
| Time (`ms`, `start`, `end`) | UTC milliseconds since Unix epoch | `[Date.UTC(1900, 0), Date.UTC(2101, 0) - 1]` |
| Horizontal coordinates (`az`, `alt`) | Degrees, **North = 0°, East = 90°**, geometric horizon | `az ∈ [0, 360]`, `alt ∈ [-90, 90]` |
| Normalized screen coordinates (`x`, `y`) | Unit disk (`hypot(x, y) <= 1`), `+x` right, **`+y` down** | Finite real numbers inside unit disk |

All numeric inputs are checked for finiteness and domain bounds; invalid inputs throw `RangeError` (or `TypeError` when a camera object is missing `project`).

---

## `gmst(ms)`

Computes Greenwich Mean Sidereal Time using the IAU 1982 polynomial, separating the sub-day UTC rotation from the multi-century polynomial to retain precision.

- **Parameters**:
  - `ms` (`number`): UTC timestamp in milliseconds (`1900-01-01T00:00:00Z` through `2100-12-31T23:59:59.999Z`).
- **Returns**: `number` — GMST in degrees, wrapped to `[0, 360)`.
- **Throws**: `RangeError` if `ms` is non-finite or outside `[1900, 2101)`.

---

## `frame({ ms, lat, lon })`

Builds an instantaneous sky transformation frame for an observer on Earth at `ms`, precessing J2000.0 vectors to mean equator and equinox of date (IAU 1976) before rotating to the local north–east–up horizontal frame.

- **Parameters**:
  - `ms` (`number`): UTC timestamp in milliseconds.
  - `lat` (`number`): Observer latitude in degrees (`[-90, 90]`).
  - `lon` (`number`): Observer longitude in degrees (`[-180, 180]`, east-positive).
- **Returns**: `Object`
  - `lst` (`number`): Local Mean Sidereal Time in degrees (`[0, 360)`).
  - `toHorizontal({ ra, dec })`: Converts a J2000 equatorial direction (`ra ∈ [0, 360]`, `dec ∈ [-90, 90]`) to `{ az, alt }` in degrees (`az ∈ [0, 360)`, `alt ∈ [-90, 90]`).
  - `toEquatorial({ az, alt })`: Inverse transform from horizontal direction (`az ∈ [0, 360]`, `alt ∈ [-90, 90]`) back to J2000 `{ ra, dec }` in degrees.

---

## `camera({ az, alt, fov = 110, lens = 'stereo' })`

Creates a circular field-of-view camera centered on horizontal direction `{ az, alt }` with radius `1` on the normalized image plane.

- **Parameters**:
  - `az` (`number`): Optical axis azimuth in degrees (`[0, 360]`).
  - `alt` (`number`): Optical axis altitude in degrees (`[-90, 90]`).
  - `fov` (`number`, default `110`): Full circular field-of-view diameter in degrees (`[1, 170]` for `'gnomonic'`, `[1, 180]` for `'stereo'`, `'equidistant'`, and `'orthographic'`).
  - `lens` (`'stereo' | 'gnomonic' | 'equidistant' | 'orthographic'`, default `'stereo'`):
    - `'stereo'`: Conformal stereographic projection (`r ∝ tan(θ/2)`), preserving local angles and mapping celestial circles to circles or lines.
    - `'gnomonic'`: Rectilinear tangent-plane projection (`r ∝ tan(θ)`), mapping great circles to straight lines.
    - `'equidistant'`: Linear angular-radius fisheye projection (`r ∝ θ`), mapping angular separation linearly to disk radius.
    - `'orthographic'`: Parallel orthographic projection (`r ∝ sin(θ)`), matching a distant celestial sphere view.
- **Returns**: `Object`
  - `project({ az, alt })`: Projects a horizontal direction to `{ x, y }` inside the unit circle, or returns `null` when outside the angular rim (`dot(ray, forward) < cos(fov / 2) - 1e-14`).
  - `unproject({ x, y })`: Maps normalized screen coordinates back to `{ az, alt }` in degrees, or returns `null` if `hypot(x, y) > 1 + 1e-11`.

---

## `refract(alt, { pressure = 1010, temperature = 10 } = {})`

Applies standard optical atmospheric refraction (Meeus Ch. 16 / Saemundsson) to lift a true geometric altitude `alt` toward its apparent altitude.

- **Parameters**:
  - `alt` (`number`): True geometric altitude in degrees (`[-90, 90]`).
  - `options` (`Object`, optional):
    - `pressure` (`number`, default `1010`): Atmospheric pressure in hPa (`[100, 1200]`).
    - `temperature` (`number`, default `10`): Ambient air temperature in °C (`[-100, 100]`).
- **Behavior & Bounds**:
  - Returns `alt` unchanged when `alt < -1` or `alt >= 90`.
  - Throws `RangeError` for out-of-range or non-finite numbers, and `TypeError` if `options` is `null` or non-object.
- **Returns**: `number` — Refracted apparent altitude in degrees, clamped to `90`.

---

## `exposure({ start, end, lat, lon, view, step = 120000, minAlt = 0 })`

Precomputes horizontal frames across `[start, end]` once per exposure window and returns a `trace(star)` function for tracing a catalogue of J2000 objects.

- **Parameters**:
  - `start` (`number`): Exposure start UTC ms.
  - `end` (`number`): Exposure end UTC ms (`end - start` must be in `[0, 86400000]`, max 24 hours).
  - `lat` (`number`), `lon` (`number`): Observer coordinates in degrees.
  - `view` (`Object`): Camera instance providing `project({ az, alt })`.
  - `step` (`number`, default `120000`): Sampling interval in ms (`[1000, 900000]`).
  - `minAlt` (`number`, default `0`): Geometric altitude cutoff in degrees (`[-90, 90]`).
- **Resource Caps**:
  - Throws `RangeError` if `end < start`, duration exceeds `86400000` ms (24 h), `step` is outside `[1000, 900000]` ms, or `Math.ceil((end - start) / step) > 10000`.
  - Throws `TypeError` if `typeof view?.project !== 'function'`.
- **Returns**: `trace(star)`
  - `star`: `{ ra, dec }` in J2000 degrees.
  - Returns `Array<Array<{ ms, x, y }>>`: contiguous visible segments. Whenever visibility enters or exits between sample steps, `trace` refines the boundary by binary search from the visible side to `<= 1` ms precision so every emitted vertex is strictly visible (`alt >= minAlt` and inside `view`).
  - If `start === end` and the star is visible, returns a single one-point path `[[{ ms: start, x, y }]]`.

---

## `renderSvg(stars, options)`

Generates a self-contained `1000 × 1000` SVG (`viewBox="-500 -500 1000 1000"`) with a circular sky disk (`r = 480`), 120 perimeter ticks, `<polyline>` trails, and `<circle>` markers for stars visible at `options.end`.

- **Parameters**:
  - `stars` (`Iterable<{ ra, dec, mag? }>`): Star records. `mag` defaults to `3` and must be finite in `[-30, 40]`.
  - `options` (`Object`): Passed directly to `exposure(options)`.
- **Security & Sanitization Guarantees**:
  - Never mutates input arrays or objects.
  - Only validated finite numbers (rounded to 2 decimal places) and fixed hex palette colors (`#ffcf8a` for `mag < 1.7`, `#b1edff` for `mag < 3`, `#92b9f7` otherwise) are emitted.
  - Extra properties such as `name`, `id`, or notes are completely ignored and never enter the SVG string.
- **Returns**: `string` — Valid UTF-8 SVG document.

---

## Extension Points

- **Custom Star Catalogues**: Pass any iterable of `{ ra, dec, mag }` objects in J2000 degrees to `renderSvg`, or iterate `trace(star)` directly from `exposure(options)` without touching SVG.
- **Custom Renderers (Canvas / WebGL / PPM)**: Consume `trace(star)` segments (`{ ms, x, y }`) directly—see `examples/frames.js` for a streaming binary RGB PPM pipeline.
- **External Pointing / Refraction Wrappers**: Apply your own atmospheric lift or pointing model to `{ az, alt }` before calling `view.project` or after `view.unproject`.
