import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import type { GeoPermissibleObjects } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import landTopology from 'world-atlas/land-110m.json';

export const MAP_WIDTH = 960;
export const MAP_HEIGHT = 520;

/** The airline's network spans North America to East Asia: frame that region, not the whole globe. */
const NETWORK_BOUNDS: GeoPermissibleObjects = {
  type: 'MultiPoint',
  coordinates: [
    [-92, 0],
    [146, 0],
    [-92, 60],
    [146, 60],
    [27, 66],
  ],
};

/**
 * Map geometry is computed once at module load: the land outline never changes,
 * so it is not state and does not belong in Redux or React.
 */
const topology = landTopology as unknown as Topology<{ land: GeometryCollection }>;
const land = feature(topology, topology.objects.land);

export const projection = geoNaturalEarth1().fitExtent(
  [
    [24, 24],
    [MAP_WIDTH - 24, MAP_HEIGHT - 24],
  ],
  NETWORK_BOUNDS,
);

const path = geoPath(projection);

export const LAND_PATH = path(land) ?? '';
export const GRATICULE_PATH = path(geoGraticule10()) ?? '';

/** Great-circle route between two points as an SVG path. */
export function routePath(from: { lat: number; lon: number }, to: { lat: number; lon: number }): string {
  const line: GeoPermissibleObjects = {
    type: 'LineString',
    coordinates: [
      [from.lon, from.lat],
      [to.lon, to.lat],
    ],
  };
  return path(line) ?? '';
}

export function project(lat: number, lon: number): [number, number] {
  return projection([lon, lat]) ?? [0, 0];
}

/** Hand-placed label offsets so close airports (LHR, CDG, FRA…) do not overlap. */
export const LABEL_OFFSET: Record<string, { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' }> = {
  LHR: { dx: -7, dy: -4, anchor: 'end' },
  CDG: { dx: -7, dy: 11, anchor: 'end' },
  FRA: { dx: 7, dy: -4, anchor: 'start' },
  MAD: { dx: -7, dy: 4, anchor: 'end' },
  ATH: { dx: 0, dy: 15, anchor: 'middle' },
  IST: { dx: 7, dy: -4, anchor: 'start' },
  JFK: { dx: 7, dy: 10, anchor: 'start' },
  YYZ: { dx: -7, dy: -4, anchor: 'end' },
};
export const DEFAULT_LABEL_OFFSET = { dx: 7, dy: -4, anchor: 'start' as const };
