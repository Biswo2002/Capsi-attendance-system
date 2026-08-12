import { ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import React from 'react';
import {
  BiswoText,
  BiswoView,
  CheckInButton,
  LeafletMapView,
  LocationDetailsCard,
  NetworkOfflineBanner,
  ScreenStatusBar,
  StatusBanner,
  TodayCard,
} from '$/components';
import { getHeight, getMargin, getWidth } from '$/components/helper';
import { formatLongDate, greetingForNow } from '$/utils/date';
import { useAttendanceHome } from '$/hooks/useAttendanceHome';
import { formatPhonePretty } from '$/services/authSession';
import CapsLogo from '$/assets/svg/components/CapsLogo';
import { useAuth } from '$/context/AuthContext';
import { LocationConfig } from '$/configs/config';
import { BISWO_COLORS } from '$/styles';

export default function AttendanceScreen() {
  const insets = useSafeAreaInsets();
  const home = useAttendanceHome();
  const { session } = useAuth();
  const checkInHint = !home.canCheckIn
    ? home.location.status !== 'success'
      ? 'Need a live GPS fix inside the office fence to check in.'
      : home.geofence.inside
      ? null
      : 'Check-in is allowed only inside the 100 m office geofence.'
    : null;

  return (
    <BiswoView style={styles.root}>
      <ScreenStatusBar backgroundColor={BISWO_COLORS.PAGE} />
      <BiswoView
        style={[styles.header, { paddingTop: insets.top + getMargin(10) }]}
      >
        <BiswoView style={styles.headerRow}>
          <CapsLogo size={getWidth(42)} />
          <BiswoView style={styles.headerCopy}>
            <BiswoText style={styles.kicker}>{formatLongDate()}</BiswoText>
            <BiswoText style={styles.title}>{greetingForNow()}</BiswoText>
            <BiswoText style={styles.subtitle}>
              {session ? formatPhonePretty(session.phone) : 'Caps Attendance'}
            </BiswoText>
          </BiswoView>
        </BiswoView>
      </BiswoView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.panelContent}
        showsVerticalScrollIndicator={false}
      >
        <BiswoView style={styles.mapWrap}>
          <LeafletMapView
            userLocation={home.location.coords}
            geofenceCenter={home.office}
            radiusMeters={LocationConfig.RADIUS_METERS}
            inside={home.geofence.inside}
          />
          {home.geofence.distanceLabel ? (
            <BiswoView style={styles.chip}>
              <BiswoText style={styles.chipText}>
                {home.geofence.inside
                  ? `Inside · ${home.geofence.distanceLabel}`
                  : `${home.geofence.distanceLabel} away`}
              </BiswoText>
            </BiswoView>
          ) : null}
        </BiswoView>

        <NetworkOfflineBanner visible={home.network.offline} />
        <StatusBanner banner={home.banner} />

        <TodayCard
          lastCheckedInAt={home.attendance.today.lastCheckedInAt}
          count={home.attendance.today.count}
        />

        <LocationDetailsCard
          coords={home.location.coords}
          status={home.location.status}
          distanceMeters={home.geofence.distanceMeters}
        />

        <CheckInButton
          disabled={!home.canCheckIn}
          loading={home.attendance.saving}
          onPress={() => {
            home.handleCheckIn().catch(() => {});
          }}
        />
        {checkInHint ? (
          <BiswoText style={styles.checkInHint}>{checkInHint}</BiswoText>
        ) : null}

        <TouchableOpacity
          onPress={() => {
            home.setOfficeHere().catch(() => {});
          }}
          style={styles.helper}
        >
          <BiswoText style={styles.helperText}>
            Use my location as office
          </BiswoText>
        </TouchableOpacity>
        {home.usingOverride ? (
          <TouchableOpacity
            onPress={() => {
              home.restoreDefaultOffice().catch(() => {});
            }}
            style={styles.helperSecondary}
          >
            <BiswoText style={styles.helperSecondaryText}>
              Restore default Caps HQ
            </BiswoText>
          </TouchableOpacity>
        ) : null}
      </ScrollView>

      {home.toast ? (
        <BiswoView style={styles.toast}>
          <BiswoText style={styles.toastText}>{home.toast}</BiswoText>
        </BiswoView>
      ) : null}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerCopy: {
    marginLeft: getMargin(12, true),
    flex: 1,
  },
  kicker: {
    fontSize: getWidth(11),
    fontWeight: '600',
    color: BISWO_COLORS.MUTED,
  },
  title: {
    marginTop: getMargin(2),
    fontSize: getWidth(24),
    fontWeight: '800',
    color: BISWO_COLORS.INK,
  },
  subtitle: {
    marginTop: getMargin(2),
    fontSize: getWidth(13),
    fontWeight: '600',
    color: BISWO_COLORS.primary.DEFAULT,
  },
  scroll: {
    flex: 1,
  },
  mapWrap: {
    height: getHeight(268),
    borderRadius: getWidth(22),
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
    marginBottom: getMargin(16),
  },
  chip: {
    position: 'absolute',
    top: getMargin(12),
    left: getMargin(12, true),
    right: getMargin(12, true),
    alignItems: 'center',
  },
  chipText: {
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    color: '#FFFFFF',
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: getMargin(12, true),
    paddingVertical: getMargin(6),
    fontSize: getWidth(12),
    fontWeight: '700',
  },
  panelContent: {
    paddingHorizontal: getMargin(16, true),
    paddingTop: getMargin(8),
    paddingBottom: getMargin(32),
  },
  checkInHint: {
    marginTop: getMargin(10),
    textAlign: 'center',
    fontSize: getWidth(12),
    fontWeight: '600',
    color: BISWO_COLORS.MUTED,
    lineHeight: getHeight(17),
  },
  helper: {
    alignItems: 'center',
    marginTop: getMargin(14),
    paddingVertical: getMargin(8),
  },
  helperText: {
    color: BISWO_COLORS.primary.DEFAULT,
    fontSize: getWidth(13),
    fontWeight: '700',
  },
  helperSecondary: {
    alignItems: 'center',
    paddingBottom: getMargin(8),
  },
  helperSecondaryText: {
    color: BISWO_COLORS.MUTED,
    fontSize: getWidth(12),
    fontWeight: '600',
  },
  toast: {
    position: 'absolute',
    left: getMargin(24, true),
    right: getMargin(24, true),
    bottom: getMargin(18),
    backgroundColor: '#0F172A',
    borderRadius: getWidth(14),
    paddingVertical: getMargin(12),
    paddingHorizontal: getMargin(16, true),
    alignItems: 'center',
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: getWidth(13),
    fontWeight: '600',
  },
});
