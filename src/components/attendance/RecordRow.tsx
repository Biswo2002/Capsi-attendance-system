import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import BiswoView from '../biswo/BiswoView';
import BiswoText from '../biswo/BiswoText';
import { getHeight, getMargin, getWidth } from '$/components/helper';
import { BISWO_COLORS } from '$/styles';
import type { AttendanceRecord } from '$/types/attendance';
import { formatCardDate, formatClockTime } from '$/utils/date';
import { formatAccuracy, formatDistance } from '$/utils/geo';

type RecordRowProps = {
  record: AttendanceRecord;
};

function Tag({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <BiswoView style={styles.tag}>
      {icon}
      <BiswoText style={styles.tagText}>{text}</BiswoText>
    </BiswoView>
  );
}

export default function RecordRow({ record }: RecordRowProps) {
  return (
    <BiswoView style={styles.card}>
      <BiswoView style={styles.top}>
        <BiswoText style={styles.date}>{formatCardDate(record.checkedInAt)}</BiswoText>
        <BiswoView style={styles.badge}>
          <BiswoText style={styles.badgeText}>Present</BiswoText>
        </BiswoView>
      </BiswoView>
      <BiswoView style={styles.timeRow}>
        <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="8.5" stroke="#64748B" strokeWidth={1.7} />
          <Path
            d="M12 8v4.2L14.6 14"
            stroke="#64748B"
            strokeWidth={1.7}
            strokeLinecap="round"
          />
        </Svg>
        <BiswoText style={styles.time}>
          Check-in {formatClockTime(record.checkedInAt)}
        </BiswoText>
      </BiswoView>
      <BiswoView style={styles.tags}>
        <Tag
          icon={
            <Svg width={12} height={12} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12 21s6-5 6-10a6 6 0 1 0-12 0c0 5 6 10 6 10z"
                stroke="#64748B"
                strokeWidth={1.8}
              />
            </Svg>
          }
          text="Inside Office"
        />
        <Tag
          icon={null}
          text={`${formatDistance(record.distanceMeters)} from office`}
        />
        {record.accuracyMeters != null ? (
          <Tag
            icon={null}
            text={formatAccuracy(record.accuracyMeters)}
          />
        ) : null}
      </BiswoView>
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
    marginBottom: getMargin(10),
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: getWidth(16),
    fontWeight: '800',
    color: BISWO_COLORS.INK,
  },
  badge: {
    backgroundColor: '#ECFDF5',
    borderRadius: 999,
    paddingHorizontal: getMargin(10, true),
    paddingVertical: getMargin(4),
  },
  badgeText: {
    color: BISWO_COLORS.SUCCESS,
    fontSize: getWidth(11),
    fontWeight: '700',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: getMargin(8),
    gap: getMargin(6, true),
  },
  time: {
    fontSize: getWidth(13),
    fontWeight: '500',
    color: BISWO_COLORS.MUTED,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: getMargin(12),
    gap: getMargin(8),
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: getMargin(5, true),
    backgroundColor: '#F1F5F9',
    borderRadius: 999,
    paddingHorizontal: getMargin(10, true),
    paddingVertical: getMargin(6),
  },
  tagText: {
    fontSize: getWidth(11),
    fontWeight: '600',
    color: '#475569',
  },
});
