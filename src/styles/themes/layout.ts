import { StyleSheet } from 'react-native';
import { getMargin } from '$/components/helper';

export const layout = StyleSheet.create({
  padded: {
    paddingHorizontal: getMargin(16, true),
    paddingVertical: getMargin(12),
    flex: 1,
  },
});
