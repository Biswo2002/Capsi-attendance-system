import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import BiswoView from '../biswo/BiswoView';
import BiswoText from '../biswo/BiswoText';
import { getHeight, getMargin, getWidth } from '$/components/helper';
import { BISWO_COLORS } from '$/styles';

type EmptyStateProps = {
  title: string;
  subtitle: string;
};

export default function EmptyState({ title, subtitle }: EmptyStateProps) {
  return (
    <BiswoView style={styles.wrap}>
      <BiswoView style={styles.iconWell}>
        <Svg
          width={getWidth(36)}
          height={getHeight(36)}
          viewBox="0 0 24 24"
          fill="none"
        >
          <Circle cx="12" cy="12" r="9" stroke="#0063E6" strokeWidth={1.8} />
          <Path
            d="M12 7v5l3 2"
            stroke="#0063E6"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </Svg>
      </BiswoView>
      <BiswoText style={styles.title}>{title}</BiswoText>
      <BiswoText style={styles.subtitle}>{subtitle}</BiswoText>
    </BiswoView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: getMargin(32, true),
    paddingVertical: getMargin(48),
  },
  iconWell: {
    width: getWidth(72),
    height: getHeight(72),
    borderRadius: getWidth(24),
    backgroundColor: '#EEF4FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: getMargin(16),
  },
  title: {
    fontSize: getWidth(18),
    fontWeight: '700',
    color: BISWO_COLORS.INK,
    textAlign: 'center',
    marginBottom: getMargin(8),
  },
  subtitle: {
    fontSize: getWidth(14),
    fontWeight: '500',
    color: BISWO_COLORS.MUTED,
    textAlign: 'center',
    lineHeight: getHeight(20),
  },
});
