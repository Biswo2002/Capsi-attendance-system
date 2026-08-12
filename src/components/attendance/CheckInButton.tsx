import React from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import BiswoText from '../biswo/BiswoText';
import BiswoView from '../biswo/BiswoView';
import { getHeight, getMargin, getWidth } from '$/components/helper';
import { BISWO_COLORS } from '$/styles';

type CheckInButtonProps = {
  disabled: boolean;
  loading?: boolean;
  onPress: () => void;
  label?: string;
};

export default function CheckInButton({
  disabled,
  loading,
  onPress,
  label = 'Check In',
}: CheckInButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.button, (disabled || loading) && styles.disabled]}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <BiswoView style={styles.row}>
          <Svg
            width={getWidth(18)}
            height={getHeight(18)}
            viewBox="0 0 24 24"
            fill="none"
          >
            <Path
              d="M20 6.5L9.5 17 4 11.5"
              stroke="#FFFFFF"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
          <BiswoText style={styles.label}>{label}</BiswoText>
        </BiswoView>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    height: getHeight(56),
    borderRadius: 999,
    backgroundColor: BISWO_COLORS.primary.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    backgroundColor: '#94A3B8',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: getMargin(8, true),
  },
  label: {
    color: '#FFFFFF',
    fontSize: getWidth(16),
    fontWeight: '700',
  },
});
