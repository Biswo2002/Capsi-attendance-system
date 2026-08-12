import React from 'react';
import { StyleSheet } from 'react-native';
import BiswoView from '../biswo/BiswoView';
import BiswoText from '../biswo/BiswoText';
import { getMargin, getWidth } from '$/components/helper';
import { BISWO_COLORS } from '$/styles';
import { formatClockTime } from '$/utils/date';

type TodayCardProps = {
  lastCheckedInAt: string | null;
  count: number;
};

export default function TodayCard({ lastCheckedInAt, count }: TodayCardProps) {
  return (
    <BiswoView style={styles.card}>
      <BiswoView style={styles.row}>
        <BiswoView>
          <BiswoText style={styles.kicker}>TODAY</BiswoText>
          <BiswoText style={styles.title}>
            {lastCheckedInAt ? 'Checked in' : 'No check-in yet'}
          </BiswoText>
        </BiswoView>
        <BiswoView style={styles.badge}>
          <BiswoText style={styles.badgeText}>
            {count} {count === 1 ? 'record' : 'records'}
          </BiswoText>
        </BiswoView>
      </BiswoView>
      <BiswoText style={styles.time}>
        {lastCheckedInAt
          ? `Last punch ${formatClockTime(lastCheckedInAt)}`
          : 'Step inside the 100 m office area to check in'}
      </BiswoText>
    </BiswoView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: BISWO_COLORS.WHITE,
    borderRadius: getWidth(20),
    padding: getMargin(16),
    borderWidth: 1,
    borderColor: BISWO_COLORS.HAIRLINE,
    marginBottom: getMargin(16),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  kicker: {
    fontSize: getWidth(11),
    fontWeight: '700',
    color: BISWO_COLORS.primary.DEFAULT,
    letterSpacing: 0.8,
    marginBottom: getMargin(4),
  },
  title: {
    fontSize: getWidth(18),
    fontWeight: '700',
    color: BISWO_COLORS.INK,
  },
  time: {
    marginTop: getMargin(8),
    fontSize: getWidth(13),
    fontWeight: '500',
    color: BISWO_COLORS.MUTED,
  },
  badge: {
    backgroundColor: '#EEF4FF',
    borderRadius: 999,
    paddingHorizontal: getMargin(10, true),
    paddingVertical: getMargin(5),
  },
  badgeText: {
    color: BISWO_COLORS.primary.DEFAULT,
    fontSize: getWidth(12),
    fontWeight: '700',
  },
});
