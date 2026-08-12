import React from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, { Circle, Path } from 'react-native-svg';
import BiswoView from '../biswo/BiswoView';
import BiswoText from '../biswo/BiswoText';
import { getHeight, getMargin, getWidth } from '$/components/helper';

export type StatusBannerModel = {
  colors: string[];
  title: string;
  subtitle: string;
  cta: null | { label: string; onPress: () => void };
  loading?: boolean;
};

type StatusBannerProps = {
  banner: StatusBannerModel;
};

export default function StatusBanner({ banner }: StatusBannerProps) {
  return (
    <LinearGradient
      colors={banner.colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.banner}
    >
      <BiswoView style={styles.text}>
        <BiswoText style={styles.title}>{banner.title}</BiswoText>
        <BiswoText style={styles.subtitle}>{banner.subtitle}</BiswoText>
        {banner.cta ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={banner.cta.onPress}
            style={styles.cta}
          >
            <BiswoText style={styles.ctaText}>{banner.cta.label}</BiswoText>
          </TouchableOpacity>
        ) : null}
      </BiswoView>
      {banner.loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Svg
          width={getWidth(48)}
          height={getHeight(48)}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.5"
        >
          <Circle cx="12" cy="12" r="8" />
          <Path d="M12 7v5l3 2" />
          <Path d="M4 4l3 1M20 4l-3 1M2 12h2M20 12h2" />
        </Svg>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: getWidth(18),
    padding: getMargin(16),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: getMargin(16),
  },
  text: {
    flex: 1,
    paddingRight: getMargin(12, true),
  },
  title: {
    color: '#FFFFFF',
    fontSize: getWidth(16),
    fontWeight: '700',
    marginBottom: getMargin(4),
  },
  subtitle: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: getWidth(13),
    fontWeight: '500',
    lineHeight: getHeight(18),
  },
  cta: {
    alignSelf: 'flex-start',
    marginTop: getMargin(10),
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 999,
    paddingHorizontal: getMargin(12, true),
    paddingVertical: getMargin(6),
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: getWidth(12),
    fontWeight: '700',
  },
});
