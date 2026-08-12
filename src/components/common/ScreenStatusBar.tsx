import React from 'react';
import { Platform, StatusBar, StatusBarStyle, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BiswoView from '../biswo/BiswoView';

type ScreenStatusBarProps = {
  backgroundColor: string;
  barStyle?: StatusBarStyle;
  translucent?: boolean;
};

const ScreenStatusBar: React.FC<ScreenStatusBarProps> = ({
  backgroundColor,
  barStyle = 'dark-content',
  translucent = false,
}) => {
  const insets = useSafeAreaInsets();
  const showIosOverlay =
    Platform.OS === 'ios' && !translucent && backgroundColor !== 'transparent';

  return (
    <>
      {showIosOverlay && (
        <BiswoView
          pointerEvents="none"
          style={[
            styles.iosOverlay,
            { height: insets.top, backgroundColor },
          ]}
        />
      )}
      <StatusBar barStyle={barStyle} />
    </>
  );
};

const styles = StyleSheet.create({
  iosOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 999,
  },
});

export default ScreenStatusBar;
