import React from 'react';
import { StyleSheet } from 'react-native';
import BiswoView from '../biswo/BiswoView';
import BiswoText from '../biswo/BiswoText';
import { getHeight, getMargin, getWidth } from '$/components/helper';

type NetworkOfflineBannerProps = {
  visible: boolean;
};

export default function NetworkOfflineBanner({
  visible,
}: NetworkOfflineBannerProps) {
  if (!visible) {
    return null;
  }

  return (
    <BiswoView style={styles.banner}>
      <BiswoText style={styles.title}>You are offline</BiswoText>
      <BiswoText style={styles.subtitle}>
        Map tiles need internet. Check-in still works and is saved on this
        device.
      </BiswoText>
    </BiswoView>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FDBA74',
    borderWidth: 1,
    borderRadius: getWidth(14),
    paddingHorizontal: getMargin(14, true),
    paddingVertical: getMargin(10),
    marginBottom: getMargin(12),
  },
  title: {
    color: '#9A3412',
    fontSize: getWidth(13),
    fontWeight: '700',
    marginBottom: getMargin(2),
  },
  subtitle: {
    color: '#C2410C',
    fontSize: getWidth(12),
    fontWeight: '500',
    lineHeight: getHeight(17),
  },
});
