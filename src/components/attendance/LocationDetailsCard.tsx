import React from 'react';
import { StyleSheet } from 'react-native';
import BiswoView from '../biswo/BiswoView';
import BiswoText from '../biswo/BiswoText';
import { getMargin, getWidth } from '$/components/helper';
import { BISWO_COLORS } from '$/styles';
import { LocationConfig } from '$/configs/config';
import { formatAccuracy, formatCoord, formatDistance } from '$/utils/geo';
import type { GeoCoordinates } from '$/utils/geo';
import type { LocationStatus } from '$/redux/slices/locationSlice';

type LocationDetailsCardProps = {
  coords: GeoCoordinates | null;
  status: LocationStatus;
  distanceMeters: number | null;
};

function gpsLabel(status: LocationStatus): string {
  switch (status) {
    case 'success':
      return 'Active';
    case 'loading':
    case 'idle':
      return 'Locating';
    case 'provider_disabled':
      return 'Off';
    case 'denied':
    case 'blocked':
      return 'No access';
    default:
      return 'Unavailable';
  }
}

function Row({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <BiswoView style={[styles.row, last && styles.rowLast]}>
      <BiswoText style={styles.label}>{label}</BiswoText>
      <BiswoText style={styles.value}>{value}</BiswoText>
    </BiswoView>
  );
}

export default function LocationDetailsCard({
  coords,
  status,
  distanceMeters,
}: LocationDetailsCardProps) {
  return (
    <BiswoView style={styles.card}>
      <BiswoText style={styles.title}>Location details</BiswoText>
      <Row
        label="Latitude"
        value={coords ? formatCoord(coords.latitude, 6) : '—'}
      />
      <Row
        label="Longitude"
        value={coords ? formatCoord(coords.longitude, 6) : '—'}
      />
      <Row label="Accuracy" value={formatAccuracy(coords?.accuracy)} />
      <Row
        label="Distance from office"
        value={
          distanceMeters == null ? '—' : formatDistance(distanceMeters)
        }
      />
      <Row
        label="Geofence"
        value={`${LocationConfig.RADIUS_METERS} m radius`}
      />
      <Row label="GPS status" value={gpsLabel(status)} last />
    </BiswoView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: BISWO_COLORS.WHITE,
    borderRadius: getWidth(22),
    paddingHorizontal: getMargin(18, true),
    paddingTop: getMargin(16),
    paddingBottom: getMargin(6),
    borderWidth: 1,
    borderColor: BISWO_COLORS.HAIRLINE,
    marginBottom: getMargin(16),
  },
  title: {
    fontSize: getWidth(17),
    fontWeight: '800',
    color: BISWO_COLORS.INK,
    marginBottom: getMargin(6),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: getMargin(12),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E8EEF5',
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  label: {
    fontSize: getWidth(13),
    fontWeight: '500',
    color: BISWO_COLORS.MUTED,
  },
  value: {
    fontSize: getWidth(14),
    fontWeight: '700',
    color: BISWO_COLORS.INK,
  },
});
