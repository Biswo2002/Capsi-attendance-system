import { Animated, Easing, StyleSheet } from 'react-native';
import React, { useEffect, useRef } from 'react';
import { BiswoText, BiswoView, ScreenStatusBar } from '$/components';
import CapsLogo from '$/assets/svg/components/CapsLogo';
import { getHeight, getMargin, getWidth } from '$/components/helper';

const INK = '#07111F';

type SplashScreenProps = {
  onComplete: () => void;
};

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const mark = useRef(new Animated.Value(0)).current;
  const copy = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;
  const completedRef = useRef(false);

  useEffect(() => {
    const intro = Animated.sequence([
      Animated.timing(mark, {
        toValue: 1,
        duration: 620,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(copy, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }),
    ]);

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(ring, {
          toValue: 1,
          duration: 1600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(ring, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );

    intro.start();
    pulse.start();

    const hold = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
    }, 2400);

    return () => {
      intro.stop();
      pulse.stop();
      clearTimeout(hold);
    };
  }, [copy, mark, onComplete, ring]);

  const ringScale = ring.interpolate({
    inputRange: [0, 1],
    outputRange: [0.86, 1.55],
  });
  const ringOpacity = ring.interpolate({
    inputRange: [0, 0.55, 1],
    outputRange: [0.34, 0.16, 0],
  });

  return (
    <BiswoView style={styles.root}>
      <ScreenStatusBar
        backgroundColor={INK}
        translucent
        barStyle="light-content"
      />
      <BiswoView style={styles.stage}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pulse,
            { opacity: ringOpacity, transform: [{ scale: ringScale }] },
          ]}
        />
        <Animated.View
          style={{
            opacity: mark,
            transform: [
              {
                scale: mark.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.82, 1],
                }),
              },
            ],
          }}
        >
          <CapsLogo size={getWidth(92)} variant="onInk" />
        </Animated.View>
        <Animated.View style={[styles.copy, { opacity: copy }]}>
          <BiswoText style={styles.brand}>CAPS</BiswoText>
          <BiswoView style={styles.rule} />
          <BiswoText style={styles.sub}>ATTENDANCE</BiswoText>
          <BiswoText style={styles.tag}>Clock in inside 100 metres</BiswoText>
        </Animated.View>
      </BiswoView>
    </BiswoView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: INK,
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulse: {
    position: 'absolute',
    width: getWidth(168),
    height: getWidth(168),
    borderRadius: getWidth(84),
    borderWidth: 1.5,
    borderColor: '#5B9CFF',
  },
  copy: {
    alignItems: 'center',
    marginTop: getMargin(28),
  },
  brand: {
    fontSize: getWidth(34),
    fontWeight: '800',
    letterSpacing: 6,
    color: '#F8FAFC',
  },
  rule: {
    width: getWidth(36),
    height: getHeight(2),
    backgroundColor: '#0063E6',
    marginVertical: getMargin(10),
    borderRadius: 2,
  },
  sub: {
    fontSize: getWidth(12),
    fontWeight: '700',
    letterSpacing: 4.2,
    color: '#93C5FD',
  },
  tag: {
    marginTop: getMargin(14),
    fontSize: getWidth(13),
    fontWeight: '500',
    color: '#94A3B8',
  },
});
