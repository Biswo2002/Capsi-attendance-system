import { Alert, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import React from 'react';
import { BiswoText, BiswoView, ScreenStatusBar } from '$/components';
import { getHeight, getMargin, getWidth } from '$/components/helper';
import { useAttendanceHome } from '$/hooks/useAttendanceHome';
import { formatPhonePretty } from '$/services/authSession';
import { formatCoord, formatDistance } from '$/utils/geo';
import { LocationConfig } from '$/configs/config';
import { useAuth } from '$/context/AuthContext';
import { BISWO_COLORS } from '$/styles';

function StatusRow({
  label,
  value,
  on,
}: {
  label: string;
  value: string;
  on: boolean;
}) {
  return (
    <BiswoView style={styles.statusRow}>
      <BiswoView>
        <BiswoText style={styles.statusLabel}>{label}</BiswoText>
        <BiswoText style={styles.statusValue}>{value}</BiswoText>
      </BiswoView>
      <BiswoView style={[styles.pill, on ? styles.pillOn : styles.pillOff]}>
        <BiswoView style={styles.knob} />
      </BiswoView>
    </BiswoView>
  );
}

function MetaRow({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <BiswoView style={[styles.metaRow, last && styles.metaLast]}>
      <BiswoText style={styles.metaLabel}>{label}</BiswoText>
      <BiswoText style={styles.metaValue}>{value}</BiswoText>
    </BiswoView>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const home = useAttendanceHome();
  const { session, signOut } = useAuth();
  const permissionOn =
    home.location.status === 'success' || home.location.status === 'loading';
  const gpsOn = home.location.status === 'success';

  const confirmClear = () => {
    Alert.alert(
      'Clear local attendance data',
      'This removes check-in history stored on this phone. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            home.attendance.clearAll().catch(() => {});
          },
        },
      ],
    );
  };

  const confirmSignOut = () => {
    Alert.alert(
      'Sign out',
      'You will need your mobile number and passcode again.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign out',
          style: 'destructive',
          onPress: () => {
            signOut().catch(() => {});
          },
        },
      ],
    );
  };

  return (
    <BiswoView style={styles.root}>
      <ScreenStatusBar backgroundColor={BISWO_COLORS.PAGE} />
      <BiswoView
        style={[styles.header, { paddingTop: insets.top + getMargin(8) }]}
      >
        <BiswoText style={styles.title}>Settings</BiswoText>
        <BiswoText style={styles.subtitle}>
          {session ? formatPhonePretty(session.phone) : 'Local session'}
        </BiswoText>
      </BiswoView>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <BiswoView style={styles.card}>
          <BiswoView style={styles.cardHead}>
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12 21s7-5.3 7-11a7 7 0 1 0-14 0c0 5.7 7 11 7 11z"
                stroke={BISWO_COLORS.primary.DEFAULT}
                strokeWidth={1.8}
              />
              <Path
                d="M12 12.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z"
                fill={BISWO_COLORS.primary.DEFAULT}
              />
            </Svg>
            <BiswoText style={styles.cardTitle}>Device</BiswoText>
          </BiswoView>
          <StatusRow
            label="Location permission"
            value={permissionOn ? 'Granted' : 'Not granted'}
            on={permissionOn}
          />
          <StatusRow
            label="GPS status"
            value={gpsOn ? 'Enabled' : 'Inactive'}
            on={gpsOn}
          />
          <StatusRow
            label="Connectivity"
            value={home.network.offline ? 'Offline' : 'Online'}
            on={!home.network.offline}
          />
        </BiswoView>

        <BiswoView style={styles.card}>
          <BiswoView style={styles.cardHead}>
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12 21s7-5.3 7-11a7 7 0 1 0-14 0c0 5.7 7 11 7 11z"
                stroke={BISWO_COLORS.primary.DEFAULT}
                strokeWidth={1.8}
              />
            </Svg>
            <BiswoText style={styles.cardTitle}>Geofence</BiswoText>
          </BiswoView>
          <MetaRow label="Office" value={home.office.label} />
          <MetaRow label="Address" value={home.office.address} />
          <MetaRow
            label="Coordinates"
            value={`${formatCoord(home.office.latitude)}, ${formatCoord(
              home.office.longitude,
            )}`}
          />
          <MetaRow
            label="Radius"
            value={formatDistance(LocationConfig.RADIUS_METERS)}
            last
          />
        </BiswoView>

        <BiswoView style={styles.card}>
          <BiswoText style={styles.cardTitle}>Storage</BiswoText>
          <MetaRow
            label="Locally stored records"
            value={String(home.attendance.records.length)}
            last
          />
          <TouchableOpacity onPress={confirmClear} style={styles.dangerBtn}>
            <BiswoText style={styles.dangerText}>
              Clear local attendance data
            </BiswoText>
          </TouchableOpacity>
        </BiswoView>

        <TouchableOpacity onPress={confirmSignOut} style={styles.signOut}>
          <BiswoText style={styles.signOutText}>Sign out</BiswoText>
        </TouchableOpacity>
      </ScrollView>
    </BiswoView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BISWO_COLORS.PAGE,
  },
  header: {
    paddingHorizontal: getMargin(20, true),
    paddingBottom: getMargin(8),
  },
  title: {
    fontSize: getWidth(26),
    fontWeight: '800',
    color: BISWO_COLORS.INK,
  },
  subtitle: {
    marginTop: getMargin(4),
    fontSize: getWidth(13),
    fontWeight: '600',
    color: BISWO_COLORS.MUTED,
  },
  content: {
    paddingHorizontal: getMargin(16, true),
    paddingBottom: getMargin(32),
  },
  card: {
    backgroundColor: BISWO_COLORS.WHITE,
    borderRadius: getWidth(22),
    padding: getMargin(16),
    borderWidth: 1,
    borderColor: BISWO_COLORS.HAIRLINE,
    marginBottom: getMargin(14),
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: getMargin(8, true),
    marginBottom: getMargin(8),
  },
  cardTitle: {
    fontSize: getWidth(16),
    fontWeight: '800',
    color: BISWO_COLORS.INK,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: getMargin(10),
  },
  statusLabel: {
    fontSize: getWidth(14),
    fontWeight: '700',
    color: BISWO_COLORS.INK,
  },
  statusValue: {
    marginTop: getMargin(2),
    fontSize: getWidth(12),
    fontWeight: '500',
    color: BISWO_COLORS.MUTED,
  },
  pill: {
    width: getWidth(44),
    height: getHeight(26),
    borderRadius: 999,
    padding: 3,
    justifyContent: 'center',
  },
  pillOn: {
    backgroundColor: BISWO_COLORS.primary.DEFAULT,
    alignItems: 'flex-end',
  },
  pillOff: {
    backgroundColor: '#E2E8F0',
    alignItems: 'flex-start',
  },
  knob: {
    width: getWidth(20),
    height: getWidth(20),
    borderRadius: getWidth(10),
    backgroundColor: '#FFFFFF',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: getMargin(10),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E8EEF5',
    gap: getMargin(12, true),
  },
  metaLast: {
    borderBottomWidth: 0,
  },
  metaLabel: {
    fontSize: getWidth(13),
    fontWeight: '500',
    color: BISWO_COLORS.MUTED,
  },
  metaValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: getWidth(13),
    fontWeight: '700',
    color: BISWO_COLORS.INK,
  },
  dangerBtn: {
    marginTop: getMargin(8),
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 999,
    paddingVertical: getMargin(12),
    alignItems: 'center',
  },
  dangerText: {
    color: '#DC2626',
    fontSize: getWidth(13),
    fontWeight: '700',
  },
  signOut: {
    marginTop: getMargin(4),
    alignItems: 'center',
    paddingVertical: getMargin(14),
  },
  signOutText: {
    color: BISWO_COLORS.MUTED,
    fontSize: getWidth(14),
    fontWeight: '700',
  },
});
