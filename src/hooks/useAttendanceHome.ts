import { useCallback, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Alert } from 'react-native';
import type { StatusBannerModel } from '$/components/attendance/StatusBanner';
import { useNetworkStatus } from './useNetworkStatus';
import { useLiveLocation } from './useLiveLocation';
import { LocationConfig } from '$/configs/config';
import { useAttendance } from './useAttendance';
import { useGeofence } from './useGeofence';
import { formatCoord } from '$/utils/geo';
import {
  resetOffice,
  selectOffice,
  selectUsingOfficeOverride,
  setOffice,
} from '$/redux/slices/officeSlice';
import {
  clearOfficeOverride,
  saveOfficeOverride,
} from '$/services/attendanceStorage';

export function useAttendanceHome() {
  const dispatch = useDispatch();
  const office = useSelector(selectOffice);
  const usingOverride = useSelector(selectUsingOfficeOverride);
  const location = useLiveLocation();
  const geofence = useGeofence(location.coords, office);
  const attendance = useAttendance();
  const network = useNetworkStatus();
  const [toast, setToast] = useState<string | null>(null);

  const canCheckIn =
    location.status === 'success' &&
    !!location.coords &&
    geofence.inside &&
    !attendance.saving;

  const banner = useMemo<StatusBannerModel>(() => {
    switch (location.status) {
      case 'idle':
      case 'loading':
        return {
          colors: ['#2563EB', '#1D4ED8'],
          title: 'Locating you…',
          subtitle: 'Tracking your live GPS position',
          cta: null,
          loading: true,
        };
      case 'denied':
        return {
          colors: ['#F59E0B', '#D97706'],
          title: 'Location permission needed',
          subtitle: 'Allow location access to check in inside the office area',
          cta: { label: 'Grant permission', onPress: location.request },
        };
      case 'blocked':
        return {
          colors: ['#EF4444', '#DC2626'],
          title: 'Location is blocked',
          subtitle: 'Enable location permission in settings to continue',
          cta: { label: 'Open settings', onPress: location.openSettings },
        };
      case 'provider_disabled':
        return {
          colors: ['#EF4444', '#DC2626'],
          title: 'Turn on device location',
          subtitle:
            location.error ??
            'Location / GPS is off. Turn it on, then return to the app.',
          cta: {
            label: 'Turn on location',
            onPress: () => {
              location.openLocationSettings().catch(() => {});
            },
          },
        };
      case 'error':
        return {
          colors: ['#EF4444', '#DC2626'],
          title: 'Could not get your location',
          subtitle: location.error ?? 'Please try again',
          cta: { label: 'Retry', onPress: location.request },
        };
      case 'success':
      default:
        return geofence.inside
          ? {
              colors: ['#059669', '#047857'],
              title: 'You are inside the office',
              subtitle: `Within ${LocationConfig.RADIUS_METERS} m of ${office.label}. You can check in now.`,
              cta: null,
            }
          : {
              colors: ['#EF4444', '#DC2626'],
              title: 'Outside the geofence',
              subtitle:
                geofence.distanceLabel != null
                  ? `You are ${geofence.distanceLabel} from ${office.label}. Move closer to check in.`
                  : 'Enter the 100 m office area to check in.',
              cta: null,
            };
    }
  }, [geofence.distanceLabel, geofence.inside, location, office.label]);

  const handleCheckIn = useCallback(async () => {
    if (!location.coords || geofence.distanceMeters == null) {
      Alert.alert(
        'Location required',
        'Wait for a live GPS fix before checking in.',
      );
      return;
    }
    if (!geofence.inside) {
      Alert.alert(
        'Outside the geofence',
        `You are ${
          geofence.distanceLabel ?? 'too far'
        } from the office. Check-in is allowed only within ${
          LocationConfig.RADIUS_METERS
        } m.`,
      );
      return;
    }
    try {
      await attendance.checkIn({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        distanceMeters: geofence.distanceMeters,
        accuracyMeters: location.coords.accuracy,
      });
      setToast('Checked in successfully');
      setTimeout(() => setToast(null), 2400);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Could not save this record. Try again.';
      Alert.alert('Check-in failed', message);
    }
  }, [
    attendance,
    geofence.distanceLabel,
    geofence.distanceMeters,
    geofence.inside,
    location.coords,
  ]);

  const setOfficeHere = useCallback(async () => {
    if (!location.coords) {
      Alert.alert(
        'No GPS fix',
        'Wait until your location is available, then try again.',
      );
      return;
    }
    const next = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      label: 'Demo office (current location)',
      address: `${formatCoord(location.coords.latitude)}, ${formatCoord(
        location.coords.longitude,
      )}`,
    };
    dispatch(setOffice(next));
    await saveOfficeOverride(next);
    setToast('Office set to your current location');
    setTimeout(() => setToast(null), 2400);
  }, [dispatch, location.coords]);

  const restoreDefaultOffice = useCallback(async () => {
    dispatch(resetOffice());
    await clearOfficeOverride();
    setToast('Restored default Caps HQ office');
    setTimeout(() => setToast(null), 2400);
  }, [dispatch]);

  return {
    location,
    office,
    usingOverride,
    geofence,
    attendance,
    network,
    canCheckIn,
    banner,
    toast,
    handleCheckIn,
    setOfficeHere,
    restoreDefaultOffice,
  };
}
