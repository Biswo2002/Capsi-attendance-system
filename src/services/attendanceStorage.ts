import type { AttendanceRecord } from '$/types/attendance';
import type { OfficeLocation } from '$/configs/config';
import AppStorage, { appStorageReady } from '$/utils/AppStorage';
import { STORAGE_KEYS } from '$/utils/storageKeys';
import { Logger } from '$/utils/logger';

function isRecord(value: unknown): value is AttendanceRecord {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const record = value as AttendanceRecord;
  return (
    typeof record.id === 'string' &&
    typeof record.checkedInAt === 'string' &&
    typeof record.latitude === 'number' &&
    typeof record.longitude === 'number' &&
    typeof record.distanceMeters === 'number' &&
    record.insideGeofence === true
  );
}

export async function loadAttendanceRecords(): Promise<AttendanceRecord[]> {
  await appStorageReady;
  const raw = AppStorage.getItem(STORAGE_KEYS.ATTENDANCE_RECORDS);
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter(isRecord);
}

export async function saveAttendanceRecords(
  records: AttendanceRecord[],
): Promise<void> {
  await AppStorage.setItem(
    STORAGE_KEYS.ATTENDANCE_RECORDS,
    records as unknown as Record<string, unknown>[],
  );
}

export async function loadOfficeOverride(): Promise<OfficeLocation | null> {
  await appStorageReady;
  const raw = AppStorage.getItem(STORAGE_KEYS.OFFICE_OVERRIDE);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const office = raw as Partial<OfficeLocation>;
  if (
    typeof office.latitude !== 'number' ||
    typeof office.longitude !== 'number' ||
    typeof office.label !== 'string' ||
    typeof office.address !== 'string'
  ) {
    return null;
  }
  return office as OfficeLocation;
}

export async function saveOfficeOverride(
  office: OfficeLocation,
): Promise<void> {
  await AppStorage.setItem(
    STORAGE_KEYS.OFFICE_OVERRIDE,
    office as unknown as Record<string, unknown>,
  );
}

export async function clearAttendanceRecords(): Promise<void> {
  await AppStorage.setItem(STORAGE_KEYS.ATTENDANCE_RECORDS, []);
}

export async function clearOfficeOverride(): Promise<void> {
  try {
    await AppStorage.removeItem(STORAGE_KEYS.OFFICE_OVERRIDE);
  } catch (error) {
    Logger.warn('Failed to clear office override', error);
  }
}
