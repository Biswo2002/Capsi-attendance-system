type AppEnvironment = 'development' | 'production';

const ENV: AppEnvironment = __DEV__ ? 'development' : 'production';

export const AuthConfig = {
  DEMO_OTP: '2468',
} as const;

export const AppConfig = {
  APP_NAME: 'Caps Attendance',
  APP_VERSION: '1.0.0',
  BUILD_NUMBER: '1',
  DEFAULT_LOCALE: 'en' as const,
  LOG_LEVEL: (ENV === 'production' ? 'error' : 'debug') as
    | 'debug'
    | 'info'
    | 'warn'
    | 'error',
  ENVIRONMENT: ENV,
} as const;

export type OfficeLocation = {
  latitude: number;
  longitude: number;
  label: string;
  address: string;
};

/**
 * Fixed office geofence. Change OFFICE coords here, or use
 * "Set office to my location" on the Home screen for local demos.
 */
export const LocationConfig = {
  OFFICE: {
    latitude: 22.5726,
    longitude: 88.3639,
    label: 'Caps HQ',
    address: 'Park Street, Kolkata, India',
  } satisfies OfficeLocation,
  RADIUS_METERS: 100,
  MAP: {
    TILE_URL: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    ATTRIBUTION: '© OpenStreetMap contributors',
    DEFAULT_ZOOM: 16,
  },
  POSITION_OPTIONS: {
    FAST: {
      enableHighAccuracy: false,
      timeout: 4_000,
      maximumAge: 300_000,
    },
    HIGH_ACCURACY: {
      enableHighAccuracy: true,
      timeout: 8_000,
      maximumAge: 30_000,
    },
    FALLBACK: {
      enableHighAccuracy: false,
      timeout: 8_000,
      maximumAge: 120_000,
    },
    WATCH: {
      enableHighAccuracy: true,
      distanceFilter: 1,
      interval: 2_000,
      fastestInterval: 1_000,
      timeout: 15_000,
      maximumAge: 3_000,
    },
  },
  CACHE_TTL_MS: 5 * 60 * 1000,
} as const;
