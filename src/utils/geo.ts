export interface GeoCoordinates {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

const EARTH_RADIUS_METERS = 6_371_000;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function haversineDistanceMeters(
  from: GeoCoordinates,
  to: GeoCoordinates,
): number {
  const dLat = toRadians(to.latitude - from.latitude);
  const dLng = toRadians(to.longitude - from.longitude);

  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  return EARTH_RADIUS_METERS * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function isWithinRadius(
  point: GeoCoordinates,
  center: GeoCoordinates,
  radiusMeters: number,
): boolean {
  return haversineDistanceMeters(point, center) <= radiusMeters;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatCoord(value: number, digits = 5): string {
  return Number.isFinite(value) ? value.toFixed(digits) : '—';
}

export function formatAccuracy(meters?: number): string {
  if (meters == null || !Number.isFinite(meters)) {
    return '—';
  }
  return `± ${Math.round(meters)} m`;
}
