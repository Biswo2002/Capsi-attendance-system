import { Platform, PermissionsAndroid, Linking } from 'react-native';
import type GeolocationType from '@react-native-community/geolocation';
import { LocationConfig } from '$/configs/config';
import { Logger } from '$/utils/logger';
import type { GeoCoordinates } from '$/utils/geo';

export type LocationPermissionStatus = 'granted' | 'denied' | 'blocked';

export type LocationErrorCode =
  | 'permission_denied'
  | 'position_unavailable'
  | 'provider_disabled'
  | 'timeout'
  | 'unavailable'
  | 'unknown';

type PositionOptions = {
  enableHighAccuracy: boolean;
  timeout: number;
  maximumAge: number;
};

type LocationCacheEntry = {
  coords: GeoCoordinates;
  fetchedAt: number;
};

let locationCache: LocationCacheEntry | null = null;

function getGeolocation(): typeof GeolocationType | null {
  try {
    const mod = require('@react-native-community/geolocation');
    return (mod?.default ?? mod) as typeof GeolocationType;
  } catch (error) {
    Logger.warn('Geolocation native module unavailable', error);
    return null;
  }
}

export class LocationError extends Error {
  code: LocationErrorCode;

  constructor(code: LocationErrorCode, message: string) {
    super(message);
    this.name = 'LocationError';
    this.code = code;
  }
}

let configured = false;

function configureOnce(): void {
  if (configured) {
    return;
  }
  const Geolocation = getGeolocation();
  if (!Geolocation) {
    return;
  }
  try {
    Geolocation.setRNConfiguration({
      skipPermissionRequests: true,
      authorizationLevel: 'whenInUse',
      locationProvider: Platform.OS === 'android' ? 'android' : 'auto',
      enableBackgroundLocationUpdates: false,
    });
    configured = true;
  } catch (error) {
    Logger.warn('Geolocation configuration failed', error);
  }
}

function readCache(): GeoCoordinates | null {
  if (!locationCache) {
    return null;
  }
  if (Date.now() - locationCache.fetchedAt > LocationConfig.CACHE_TTL_MS) {
    locationCache = null;
    return null;
  }
  return locationCache.coords;
}

function writeCache(coords: GeoCoordinates): void {
  locationCache = { coords, fetchedAt: Date.now() };
}

export function getCachedPosition(): GeoCoordinates | null {
  return readCache();
}

export async function ensureLocationPermission(): Promise<LocationPermissionStatus> {
  configureOnce();

  if (Platform.OS === 'android') {
    try {
      const alreadyFine = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );
      const alreadyCoarse = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
      );
      if (alreadyFine || alreadyCoarse) {
        return 'granted';
      }

      const results = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
      ]);

      const fine = results[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];
      const coarse =
        results[PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION];

      if (
        fine === PermissionsAndroid.RESULTS.GRANTED ||
        coarse === PermissionsAndroid.RESULTS.GRANTED
      ) {
        return 'granted';
      }

      if (
        fine === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN ||
        coarse === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
      ) {
        return 'blocked';
      }

      return 'denied';
    } catch (error) {
      Logger.warn('Location permission request failed', error);
      return 'denied';
    }
  }

  const Geolocation = getGeolocation();
  if (!Geolocation) {
    return 'denied';
  }
  return new Promise<LocationPermissionStatus>(resolve => {
    Geolocation.requestAuthorization(
      () => resolve('granted'),
      () => resolve('denied'),
    );
  });
}

function isProviderDisabledMessage(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('no location provider') ||
    lower.includes('location provider') ||
    lower.includes('provider disabled') ||
    lower.includes('location services are disabled') ||
    lower.includes('location is currently disabled') ||
    lower.includes('settings are inadequate')
  );
}

function mapNativeError(code: number, message: string): LocationError {
  if (code === 1) {
    return new LocationError(
      'permission_denied',
      'Location permission was denied.',
    );
  }
  if (code === 2 || isProviderDisabledMessage(message)) {
    return new LocationError(
      'provider_disabled',
      'Device location is turned off. Please turn on Location / GPS and try again.',
    );
  }
  if (code === 3) {
    return new LocationError(
      'timeout',
      'Timed out while waiting for GPS. Move outdoors or try again.',
    );
  }
  return new LocationError(
    'unknown',
    message || 'Unable to fetch your location. Please try again.',
  );
}

function requestPositionOnce(
  Geolocation: typeof GeolocationType,
  options: PositionOptions,
): Promise<GeoCoordinates> {
  return new Promise<GeoCoordinates>((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy ?? undefined,
        });
      },
      error => reject(mapNativeError(error.code, error.message)),
      options,
    );
  });
}

function racePositions(
  promises: Array<Promise<GeoCoordinates>>,
): Promise<GeoCoordinates> {
  return new Promise((resolve, reject) => {
    if (!promises.length) {
      reject(
        new LocationError('unavailable', 'No location strategies available.'),
      );
      return;
    }

    let rejections = 0;
    let lastError: unknown;
    promises.forEach(promise => {
      promise.then(resolve).catch(error => {
        lastError = error;
        rejections += 1;
        if (rejections === promises.length) {
          reject(lastError);
        }
      });
    });
  });
}

async function resolveFreshPosition(
  Geolocation: typeof GeolocationType,
): Promise<GeoCoordinates> {
  try {
    return await racePositions([
      requestPositionOnce(Geolocation, LocationConfig.POSITION_OPTIONS.FAST),
      requestPositionOnce(
        Geolocation,
        LocationConfig.POSITION_OPTIONS.HIGH_ACCURACY,
      ),
    ]);
  } catch (error) {
    const code = error instanceof LocationError ? error.code : 'unknown';
    if (code === 'permission_denied' || code === 'provider_disabled') {
      throw error;
    }
    Logger.warn('Fast location strategies failed, using fallback', error);
    return requestPositionOnce(
      Geolocation,
      LocationConfig.POSITION_OPTIONS.FALLBACK,
    );
  }
}

export async function getCurrentPosition(): Promise<GeoCoordinates> {
  configureOnce();

  const Geolocation = getGeolocation();
  if (!Geolocation) {
    throw new LocationError(
      'unavailable',
      'Location module not available. Please rebuild the app.',
    );
  }

  const cached = readCache();
  if (cached) {
    return cached;
  }

  const coords = await resolveFreshPosition(Geolocation);
  writeCache(coords);
  return coords;
}

export function watchPosition(
  onUpdate: (coords: GeoCoordinates) => void,
  onError: (error: LocationError) => void,
): number | null {
  configureOnce();
  const Geolocation = getGeolocation();
  if (!Geolocation) {
    onError(
      new LocationError(
        'unavailable',
        'Location module not available. Please rebuild the app.',
      ),
    );
    return null;
  }

  return Geolocation.watchPosition(
    position => {
      const coords = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy ?? undefined,
      };
      writeCache(coords);
      onUpdate(coords);
    },
    error => onError(mapNativeError(error.code, error.message)),
    LocationConfig.POSITION_OPTIONS.WATCH,
  );
}

export function clearWatch(watchId: number): void {
  const Geolocation = getGeolocation();
  Geolocation?.clearWatch(watchId);
}

export function openAppSettings(): Promise<void> {
  return Linking.openSettings();
}

export async function openLocationSettings(): Promise<void> {
  try {
    if (Platform.OS === 'android') {
      await Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS');
      return;
    }
  } catch (error) {
    Logger.warn('Could not open location settings intent', error);
  }

  await Linking.openSettings();
}
