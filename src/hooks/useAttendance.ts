import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { LocationConfig } from '$/configs/config';
import { Logger } from '$/utils/logger';
import {
  selectAttendanceHydrated,
  selectAttendanceRecords,
  clearRecords,
  setRecords,
  addRecord,
} from '$/redux/slices/attendanceSlice';
import {
  clearAttendanceRecords,
  loadAttendanceRecords,
  saveAttendanceRecords,
} from '$/services/attendanceStorage';
import type {
  AttendanceHistoryGroup,
  AttendanceRecord,
} from '$/types/attendance';
import {
  formatMonthHeading,
  isSameDay,
  createId,
  monthKey,
} from '$/utils/date';

export function useAttendance() {
  const dispatch = useDispatch();
  const records = useSelector(selectAttendanceRecords);
  const hydrated = useSelector(selectAttendanceHydrated);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (hydrated) {
      return;
    }
    let cancelled = false;
    loadAttendanceRecords()
      .then(loaded => {
        if (!cancelled) {
          dispatch(setRecords(loaded));
        }
      })
      .catch(error => {
        Logger.error('Failed to load attendance records', error);
        if (!cancelled) {
          dispatch(setRecords([]));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [dispatch, hydrated]);

  const checkIn = useCallback(
    async (input: {
      latitude: number;
      longitude: number;
      distanceMeters: number;
      accuracyMeters?: number;
    }) => {
      if (input.distanceMeters > LocationConfig.RADIUS_METERS) {
        throw new Error(
          `Check-in is allowed only inside the ${LocationConfig.RADIUS_METERS} m office geofence.`,
        );
      }
      setSaving(true);
      try {
        const record: AttendanceRecord = {
          id: createId(),
          checkedInAt: new Date().toISOString(),
          latitude: input.latitude,
          longitude: input.longitude,
          distanceMeters: input.distanceMeters,
          insideGeofence: true,
          accuracyMeters: input.accuracyMeters,
        };
        const next = [record, ...records];
        await saveAttendanceRecords(next);
        dispatch(addRecord(record));
        return record;
      } finally {
        setSaving(false);
      }
    },
    [dispatch, records],
  );

  const today = useMemo(() => {
    const now = new Date();
    const todays = records.filter(record =>
      isSameDay(new Date(record.checkedInAt), now),
    );
    return {
      lastCheckedInAt: todays[0]?.checkedInAt ?? null,
      count: todays.length,
    };
  }, [records]);

  const groups = useMemo<AttendanceHistoryGroup[]>(() => {
    const map = new Map<string, AttendanceRecord[]>();
    records.forEach(record => {
      const key = monthKey(record.checkedInAt);
      const list = map.get(key) ?? [];
      list.push(record);
      map.set(key, list);
    });

    return Array.from(map.entries()).map(([key, monthRecords]) => ({
      key,
      title: formatMonthHeading(monthRecords[0].checkedInAt),
      records: monthRecords,
    }));
  }, [records]);

  const clearAll = useCallback(async () => {
    await clearAttendanceRecords();
    dispatch(clearRecords());
  }, [dispatch]);

  return {
    records,
    hydrated,
    saving,
    today,
    groups,
    checkIn,
    clearAll,
  };
}
