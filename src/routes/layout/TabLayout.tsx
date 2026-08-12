import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Platform, StyleSheet } from 'react-native';
import React from 'react';
import { getHeight, getMargin, getWidth } from '$/components/helper';
import AttendanceScreen from '$/screens/private/attendance/AttendanceScreen';
import SettingsIcon from '$/assets/svg/components/SettingsIcon';
import HistoryIcon from '$/assets/svg/components/HistoryIcon';
import { SettingsScreen } from '$/screens/private/settings';
import HomeIcon from '$/assets/svg/components/HomeIcon';
import { HistoryScreen } from '$/private-history';
import type { TabRoutesTypes } from './types';
import { colors } from '$/shared/theme';

const Tab = createBottomTabNavigator<TabRoutesTypes>();

function HomeTabIcon({ color, focused }: { color: string; focused: boolean }) {
  return (
    <HomeIcon
      width={getWidth(24)}
      height={getHeight(24)}
      color={color}
      filled={focused}
    />
  );
}

function HistoryTabIcon({
  color,
  focused,
}: {
  color: string;
  focused: boolean;
}) {
  return (
    <HistoryIcon
      width={getWidth(24)}
      height={getHeight(24)}
      color={color}
      filled={focused}
    />
  );
}

function SettingsTabIcon({
  color,
  focused,
}: {
  color: string;
  focused: boolean;
}) {
  return (
    <SettingsIcon
      width={getWidth(24)}
      height={getHeight(24)}
      color={color}
      filled={focused}
    />
  );
}

export function TabLayout() {
  return (
    <SafeAreaView edges={['bottom']} style={styles.safe}>
      <Tab.Navigator
        initialRouteName="AttendanceTab"
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: styles.tabLabel,
          tabBarStyle: styles.tabBar,
          tabBarItemStyle: styles.tabItem,
        }}
      >
        <Tab.Screen
          name="AttendanceTab"
          component={AttendanceScreen}
          options={{
            tabBarLabel: 'Home',
            tabBarIcon: HomeTabIcon,
          }}
        />
        <Tab.Screen
          name="HistoryTab"
          component={HistoryScreen}
          options={{
            tabBarLabel: 'History',
            tabBarIcon: HistoryTabIcon,
          }}
        />
        <Tab.Screen
          name="SettingsTab"
          component={SettingsScreen}
          options={{
            tabBarLabel: 'Settings',
            tabBarIcon: SettingsTabIcon,
          }}
        />
      </Tab.Navigator>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  tabBar: {
    height: getHeight(Platform.OS === 'ios' ? 86 : 66),
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E8EEF5',
    paddingTop: getMargin(8),
    paddingBottom: getMargin(Platform.OS === 'ios' ? 16 : 8),
    ...Platform.select({
      ios: {
        shadowColor: 'rgba(24, 21, 56, 0.06)',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 1,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  tabItem: {
    paddingVertical: getMargin(4),
  },
  tabLabel: {
    fontSize: getWidth(11),
    fontWeight: '600',
    marginTop: getMargin(2),
    letterSpacing: 0.1,
  },
});
