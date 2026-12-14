/** J2000.0 mean equatorial coordinates in degrees. */
export interface EquatorialDirection {
  /** Right ascension in degrees, `[0, 360]`. */
  ra: number;
  /** Declination in degrees, `[-90, 90]`. */
  dec: number;
}

/** Star record accepted by {@link renderSvg}. */
export interface Star extends EquatorialDirection {
  /** Visual magnitude in `[-30, 40]` (defaults to `3`). */
  mag?: number;
}

/** Local horizontal coordinates in degrees (North = `0`, East = `90`). */
export interface HorizontalDirection {
  /** Azimuth in degrees, `[0, 360]`. */
  az: number;
  /** Altitude in degrees, `[-90, 90]`. */
  alt: number;
}

/** Normalized screen point inside the unit disk (`hypot(x, y) <= 1`, `+y` down). */
export interface ScreenPoint {
  x: number;
  y: number;
}

/** Projected trail vertex tagged with its UTC timestamp in milliseconds. */
export interface TrailPoint extends ScreenPoint {
  ms: number;
}

/** Observer location and UTC instant for building a {@link SkyFrame}. */
export interface FrameOptions {
  /** UTC timestamp in milliseconds (`1900–2100`). */
  ms: number;
  /** Observer latitude in degrees, `[-90, 90]`. */
  lat: number;
  /** Observer east-positive longitude in degrees, `[-180, 180]`. */
  lon: number;
}

/** Bidirectional J2000 ⇄ horizontal transformation frame at a fixed instant and location. */
export interface SkyFrame {
  /** Local Mean Sidereal Time in degrees, `[0, 360)`. */
  readonly lst: number;
  /** Transforms J2000 equatorial coordinates to horizontal `{ az, alt }` in degrees. */
  toHorizontal(direction: EquatorialDirection): HorizontalDirection;
  /** Transforms horizontal `{ az, alt }` back to J2000 equatorial `{ ra, dec }` in degrees. */
  toEquatorial(direction: HorizontalDirection): EquatorialDirection;
}

/** Supported circular projection lens models. */
export type LensType = 'stereo' | 'gnomonic' | 'equidistant' | 'orthographic';

/** Circular field-of-view camera configuration. */
export interface CameraOptions {
  /** Optical axis azimuth in degrees, `[0, 360]`. */
  az: number;
  /** Optical axis altitude in degrees, `[-90, 90]`. */
  alt: number;
  /** Full circular field-of-view diameter in degrees (`[1, 170]` for `'gnomonic'`, `[1, 180]` otherwise; default `110`). */
  fov?: number;
  /** Projection lens model (default `'stereo'`). */
  lens?: LensType;
}

/** Bidirectional circular field-of-view camera. */
export interface SkyCamera {
  /** Projects horizontal coordinates onto the unit disk, or returns `null` if outside FOV. */
  project(direction: HorizontalDirection): ScreenPoint | null;
  /** Unprojects normalized unit-disk coordinates back to `{ az, alt }`, or returns `null` if outside the disk. */
  unproject(point: ScreenPoint): HorizontalDirection | null;
}

/** Optional atmospheric parameters for {@link refract}. */
export interface RefractionOptions {
  /** Atmospheric pressure in hPa (`[100, 1200]`, default `1010`). */
  pressure?: number;
  /** Ambient air temperature in °C (`[-100, 100]`, default `10`). */
  temperature?: number;
}

/** Exposure window and camera settings for {@link exposure} and {@link renderSvg}. */
export interface ExposureOptions {
  /** Exposure start UTC timestamp in milliseconds. */
  start: number;
  /** Exposure end UTC timestamp in milliseconds (`end - start` in `[0, 86400000]`). */
  end: number;
  /** Observer latitude in degrees, `[-90, 90]`. */
  lat: number;
  /** Observer east-positive longitude in degrees, `[-180, 180]`. */
  lon: number;
  /** Camera providing `project(direction)`. */
  view: Pick<SkyCamera, 'project'>;
  /** Sampling interval in milliseconds (`[1000, 900000]`, default `120000`). */
  step?: number;
  /** Geometric altitude cutoff in degrees (`[-90, 90]`, default `0`). */
  minAlt?: number;
}

/** Traces one J2000 star across an exposure window into contiguous visible segments. */
export type StarTracer = (star: EquatorialDirection) => TrailPoint[][];

/** Computes IAU 1982 Greenwich Mean Sidereal Time in degrees (`[0, 360)`) for a UTC timestamp (`1900–2100`). */
export function gmst(ms: number): number;

/** Builds an instantaneous J2000 ⇄ horizontal transformation frame (IAU 1982 GMST + IAU 1976 precession). */
export function frame(options: FrameOptions): SkyFrame;

/** Creates a bidirectional circular sky projection camera (`stereo`, `gnomonic`, `equidistant`, or `orthographic`). */
export function camera(options: CameraOptions): SkyCamera;

/** Applies standard optical atmospheric refraction (Meeus / Saemundsson) to a geometric altitude (`alt >= -1°`). */
export function refract(alt: number, options?: RefractionOptions): number;

/** Precomputes exposure time frames and returns a tracer that bisects horizon/lens crossings to <= 1 ms. */
export function exposure(options: ExposureOptions): StarTracer;

/** Renders a sanitized, self-contained `1000 × 1000` star-trail SVG chart. */
export function renderSvg(stars: Iterable<Star>, options: ExposureOptions): string;
