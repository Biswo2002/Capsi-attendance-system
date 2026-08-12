import { useMemo } from 'react';
import type { OfficeLocation } from '$/configs/config';
import { LocationConfig } from '$/configs/config';
import {
  formatDistance,
  haversineDistanceMeters,
  isWithinRadius,
  type GeoCoordinates,
} from '$/utils/geo';

export function useGeofence(
  coords: GeoCoordinates | null,
  office: OfficeLocation,
) {
  return useMemo(() => {
    const distanceMeters = coords
      ? haversineDistanceMeters(coords, office)
      : null;
    const inside =
      coords !== null &&
      isWithinRadius(coords, office, LocationConfig.RADIUS_METERS);

    return {
      office,
      radiusMeters: LocationConfig.RADIUS_METERS,
      distanceMeters,
      distanceLabel:
        distanceMeters === null ? null : formatDistance(distanceMeters),
      inside,
    };
  }, [coords, office]);
}
