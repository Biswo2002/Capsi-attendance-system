import React, { FC } from 'react';
import { View, ViewProps, StyleProp, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getMargin } from '$/components/helper';

type PaddingSize = 'none' | 'small' | 'medium' | 'large';

interface BiswoViewProps extends ViewProps {
  padded?: boolean | PaddingSize | number;
  safe?: boolean;
}

const getResponsivePadding = (size: PaddingSize): StyleProp<ViewStyle> => {
  switch (size) {
    case 'small':
      return {
        paddingHorizontal: getMargin(12, true),
        paddingVertical: getMargin(8),
      };
    case 'medium':
      return {
        paddingHorizontal: getMargin(16, true),
        paddingVertical: getMargin(12),
      };
    case 'large':
      return {
        paddingHorizontal: getMargin(24, true),
        paddingVertical: getMargin(20),
      };
    case 'none':
    default:
      return {};
  }
};

const BiswoView: FC<BiswoViewProps> = ({
  style,
  padded = 'none',
  safe = false,
  ...props
}) => {
  let paddingStyle: StyleProp<ViewStyle> = {};

  if (typeof padded === 'number') {
    paddingStyle = {
      paddingHorizontal: getMargin(padded, true),
      paddingVertical: getMargin(padded),
    };
  } else if (typeof padded === 'boolean') {
    paddingStyle = padded ? getResponsivePadding('medium') : {};
  } else {
    paddingStyle = getResponsivePadding(padded);
  }

  const Container = safe ? SafeAreaView : View;

  return <Container style={[paddingStyle, style]} {...props} />;
};

export default BiswoView;
