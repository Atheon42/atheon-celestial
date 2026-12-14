import {
  gmst,
  frame,
  camera,
  refract,
  exposure,
  renderSvg,
  type CameraOptions,
  type EquatorialDirection,
  type ExposureOptions,
  type HorizontalDirection,
  type LensType,
  type ScreenPoint,
  type SkyCamera,
  type SkyFrame,
  type Star,
  type TrailPoint
} from '../src/index.js';

const ms: number = Date.UTC(2025, 0, 1);
const sidereal: number = gmst(ms);
const sky: SkyFrame = frame({ ms, lat: 48, lon: 0 });
const star: Star = { ra: sidereal, dec: 45, mag: 1.5 };
const horiz: HorizontalDirection = sky.toHorizontal(star);
const refractedAlt: number = refract(horiz.alt, { pressure: 1013, temperature: 15 });
const eq: EquatorialDirection = sky.toEquatorial({ az: horiz.az, alt: refractedAlt });

const lenses: LensType[] = ['stereo', 'gnomonic', 'equidistant', 'orthographic'];
const camOpts: CameraOptions = { az: 0, alt: 48, fov: 120, lens: lenses[2] };
const view: SkyCamera = camera(camOpts);
const projected: ScreenPoint | null = view.project(horiz);
const unprojected: HorizontalDirection | null = projected ? view.unproject(projected) : null;

const expOpts: ExposureOptions = {
  start: ms - 3600_000,
  end: ms,
  lat: 48,
  lon: 0,
  view,
  step: 60_000,
  minAlt: 0
};
const trace = exposure(expOpts);
const paths: TrailPoint[][] = trace(eq);
const svg: string = renderSvg([star], expOpts);

void [unprojected, paths, svg];

// @ts-expect-error unsupported lens literal must fail typecheck
const badLens: LensType = 'fisheye';
// @ts-expect-error missing dec property must fail typecheck
sky.toHorizontal({ ra: 10 });
// @ts-expect-error non-numeric alt must fail typecheck
refract('10');
void badLens;
