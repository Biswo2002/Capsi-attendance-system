import React, { FC, ReactNode } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getMargin } from '$/components/helper';

interface BiswoSafeAreaViewProps {
  children: ReactNode;
  style?: ViewStyle;
  padded?: boolean;
}

const BiswoSafeAreaView: FC<BiswoSafeAreaViewProps> = ({
  children,
  style,
  padded = true,
}) => {
  return (
    <SafeAreaView style={[styles.container, padded && styles.padded, style]}>
      {children}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  padded: {
    paddingHorizontal: getMargin(16, true),
    paddingVertical: getMargin(12),
    flex: 1,
  },
});

export default BiswoSafeAreaView;
