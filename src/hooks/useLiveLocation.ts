import { AppState, type AppStateStatus } from 'react-native';
import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { GeoCoordinates } from '$/utils/geo';
import {
  clearWatch,
  ensureLocationPermission,
  getCachedPosition,
  getCurrentPosition,
  LocationError,
  openAppSettings,
  openLocationSettings,
  watchPosition,
} from '$/services/locationService';
import {
  selectLocation,
  setLocationCoords,
  setLocationError,
  setLocationStatus,
  type LocationStatus,
} from '$/redux/slices/locationSlice';

export function useLiveLocation() {
  const dispatch = useDispatch();
  const location = useSelector(selectLocation);
  const watchIdRef = useRef<number | null>(null);
  const statusRef = useRef<LocationStatus>(location.status);
  const startRef = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    statusRef.current = location.status;
  }, [location.status]);

  const stopWatch = useCallback(() => {
    if (watchIdRef.current != null) {
      clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const applyError = useCallback(
    (error: unknown) => {
      if (
        error instanceof LocationError &&
        error.code === 'permission_denied'
      ) {
        dispatch(
          setLocationError({
            status: 'denied',
            error: error.message,
          }),
        );
        return;
      }
      if (
        error instanceof LocationError &&
        error.code === 'provider_disabled'
      ) {
        dispatch(
          setLocationError({
            status: 'provider_disabled',
            error: error.message,
          }),
        );
        return;
      }
      const message =
        error instanceof LocationError
          ? error.message
          : 'Unable to fetch your location. Please try again.';
      dispatch(setLocationError({ status: 'error', error: message }));
    },
    [dispatch],
  );

  const start = useCallback(async () => {
    const cached = getCachedPosition();
    if (cached) {
      dispatch(setLocationCoords(cached));
    } else {
      dispatch(setLocationStatus('loading'));
    }

    try {
      const permission = await ensureLocationPermission();
      if (permission !== 'granted') {
        stopWatch();
        dispatch(
          setLocationError({
            status: permission === 'blocked' ? 'blocked' : 'denied',
            error: null,
          }),
        );
        return;
      }

      const first = cached ?? (await getCurrentPosition());
      dispatch(setLocationCoords(first));

      stopWatch();
      watchIdRef.current = watchPosition(
        (coords: GeoCoordinates) => {
          dispatch(setLocationCoords(coords));
        },
        error => {
          applyError(error);
        },
      );
    } catch (error) {
      applyError(error);
    }
  }, [applyError, dispatch, stopWatch]);

  startRef.current = start;

  useEffect(() => {
    start().catch(() => {});
    return () => {
      stopWatch();
    };
  }, [start, stopWatch]);

  useEffect(() => {
    const onChange = (next: AppStateStatus) => {
      if (next !== 'active') {
        return;
      }
      if (
        statusRef.current === 'provider_disabled' ||
        statusRef.current === 'denied' ||
        statusRef.current === 'blocked' ||
        statusRef.current === 'error'
      ) {
        startRef.current().catch(() => {});
      }
    };
    const sub = AppState.addEventListener('change', onChange);
    return () => sub.remove();
  }, []);

  return {
    coords: location.coords,
    status: location.status,
    error: location.error,
    request: start,
    openSettings: openAppSettings,
    openLocationSettings,
  };
}
