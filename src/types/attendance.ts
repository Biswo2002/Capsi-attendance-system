import type { GeoCoordinates } from '$/utils/geo';

export type AttendanceRecord = {
  id: string;
  checkedInAt: string;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  insideGeofence: true;
  accuracyMeters?: number;
};

export type TodayAttendance = {
  lastCheckedInAt: string | null;
  count: number;
};

export type OfficeOverride = GeoCoordinates & {
  label: string;
  address: string;
};

export type AttendanceHistoryGroup = {
  key: string;
  title: string;
  records: AttendanceRecord[];
};
