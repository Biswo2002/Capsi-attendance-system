import React, { useMemo, useState } from 'react';
import { SectionList, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BiswoText,
  BiswoView,
  EmptyState,
  RecordRow,
  ScreenStatusBar,
} from '$/components';
import { getMargin, getWidth } from '$/components/helper';
import { useAttendance } from '$/hooks/useAttendance';
import { BISWO_COLORS } from '$/styles';
import {
  formatMonthHeading,
  monthKey,
} from '$/utils/date';
import type { AttendanceRecord } from '$/types/attendance';

type Filter = 'all' | 'week' | 'month';

function inThisWeek(iso: string): boolean {
  const date = new Date(iso);
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  start.setHours(0, 0, 0, 0);
  return date >= start && date <= now;
}

function inThisMonth(iso: string): boolean {
  const date = new Date(iso);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth()
  );
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { records } = useAttendance();
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(() => {
    if (filter === 'week') {
      return records.filter(record => inThisWeek(record.checkedInAt));
    }
    if (filter === 'month') {
      return records.filter(record => inThisMonth(record.checkedInAt));
    }
    return records;
  }, [filter, records]);

  const groups = useMemo(() => {
    const map = new Map<string, AttendanceRecord[]>();
    filtered.forEach(record => {
      const key = monthKey(record.checkedInAt);
      const list = map.get(key) ?? [];
      list.push(record);
      map.set(key, list);
    });
    return Array.from(map.entries()).map(([key, monthRecords]) => ({
      key,
      title: formatMonthHeading(monthRecords[0].checkedInAt),
      data: monthRecords,
    }));
  }, [filtered]);

  return (
    <BiswoView style={styles.root}>
      <ScreenStatusBar backgroundColor={BISWO_COLORS.PAGE} />
      <BiswoView
        style={[styles.header, { paddingTop: insets.top + getMargin(8) }]}
      >
        <BiswoText style={styles.title}>Attendance History</BiswoText>
        <BiswoView style={styles.filters}>
          {(
            [
              ['all', 'All'],
              ['week', 'This week'],
              ['month', 'This month'],
            ] as const
          ).map(([key, label]) => {
            const active = filter === key;
            return (
              <TouchableOpacity
                key={key}
                onPress={() => setFilter(key)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <BiswoText
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {label}
                </BiswoText>
              </TouchableOpacity>
            );
          })}
        </BiswoView>
      </BiswoView>

      <SectionList
        sections={groups}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <BiswoText style={styles.section}>{section.title}</BiswoText>
        )}
        renderItem={({ item }) => <RecordRow record={item} />}
        ListEmptyComponent={
          <EmptyState
            title="No check-ins yet"
            subtitle="Records appear here after you check in inside the 100 m office geofence."
          />
        }
      />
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
  filters: {
    flexDirection: 'row',
    marginTop: getMargin(14),
    gap: getMargin(8, true),
  },
  chip: {
    backgroundColor: '#EEF2F7',
    borderRadius: 999,
    paddingHorizontal: getMargin(14, true),
    paddingVertical: getMargin(8),
  },
  chipActive: {
    backgroundColor: BISWO_COLORS.primary.DEFAULT,
  },
  chipText: {
    fontSize: getWidth(13),
    fontWeight: '700',
    color: '#64748B',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  list: {
    paddingHorizontal: getMargin(16, true),
    paddingBottom: getMargin(32),
  },
  section: {
    marginTop: getMargin(12),
    marginBottom: getMargin(8),
    fontSize: getWidth(12),
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.8,
  },
});
