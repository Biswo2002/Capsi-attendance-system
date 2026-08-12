import { useSafeAreaInsets } from 'react-native-safe-area-context';
import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  Platform,
  TextInput,
} from 'react-native';
import {
  type RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { BiswoText, BiswoView, ScreenStatusBar } from '$/components';
import { getHeight, getMargin, getWidth } from '$/components/helper';
import type { AuthRoutesTypes } from '$/routes/public/types';
import CapsLogo from '$/assets/svg/components/CapsLogo';
import { maskPhone } from '$/services/authSession';
import { useAuth } from '$/context/AuthContext';
import { AuthConfig } from '$/configs/config';
import { BISWO_COLORS } from '$/styles';

const INK = '#07111F';
const LENGTH = 4;

export default function OtpScreen() {
  const insets = useSafeAreaInsets();
  const { goBack } = useNavigation();
  const { params } = useRoute<RouteProp<AuthRoutesTypes, 'Otp'>>();
  const { signIn } = useAuth();
  const hiddenRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(30);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(value => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const verify = async (value: string) => {
    if (value !== AuthConfig.DEMO_OTP) {
      setError('That passcode does not match. Use 2468 for this local build.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signIn(params.phone);
    } finally {
      setBusy(false);
    }
  };

  const onChange = (value: string) => {
    const next = value.replace(/\D/g, '').slice(0, LENGTH);
    setCode(next);
    setError(null);
    if (next.length === LENGTH) {
      verify(next).catch(() => {});
    }
  };

  return (
    <BiswoView style={styles.root}>
      <ScreenStatusBar backgroundColor={INK} barStyle="light-content" />
      <BiswoView
        style={[styles.hero, { paddingTop: insets.top + getMargin(16) }]}
      >
        <TouchableOpacity onPress={goBack} style={styles.back}>
          <BiswoText style={styles.backText}>Back</BiswoText>
        </TouchableOpacity>
        <CapsLogo size={getWidth(52)} variant="onInk" />
        <BiswoText style={styles.heroTitle}>Enter the passcode</BiswoText>
        <BiswoText style={styles.heroCopy}>
          Sent to {maskPhone(params.phone)}
        </BiswoText>
      </BiswoView>

      <KeyboardAvoidingView
        style={styles.sheet}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => hiddenRef.current?.focus()}
          style={styles.boxes}
        >
          {Array.from({ length: LENGTH }).map((_, index) => {
            const filled = code[index];
            const active = code.length === index;
            return (
              <BiswoView
                key={String(index)}
                style={[
                  styles.box,
                  active && styles.boxActive,
                  Boolean(filled) && styles.boxFilled,
                ]}
              >
                <BiswoText style={styles.digit}>{filled ?? ''}</BiswoText>
              </BiswoView>
            );
          })}
        </TouchableOpacity>
        <TextInput
          ref={hiddenRef}
          value={code}
          onChangeText={onChange}
          keyboardType="number-pad"
          maxLength={LENGTH}
          autoFocus
          caretHidden
          style={styles.hidden}
        />

        <BiswoView style={styles.stamp}>
          <BiswoText style={styles.stampLabel}>LOCAL PASSCODE</BiswoText>
          <BiswoText style={styles.stampValue}>{AuthConfig.DEMO_OTP}</BiswoText>
        </BiswoView>

        {error ? <BiswoText style={styles.error}>{error}</BiswoText> : null}

        <TouchableOpacity
          activeOpacity={0.88}
          disabled={code.length !== LENGTH || busy}
          onPress={() => {
            verify(code).catch(() => {});
          }}
          style={[
            styles.cta,
            (code.length !== LENGTH || busy) && styles.ctaDisabled,
          ]}
        >
          {busy ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <BiswoText style={styles.ctaText}>Verify & continue</BiswoText>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          disabled={seconds > 0}
          onPress={() => {
            setCode('');
            setError(null);
            setSeconds(30);
            hiddenRef.current?.focus();
          }}
          style={styles.resend}
        >
          <BiswoText
            style={[styles.resendText, seconds === 0 && styles.resendReady]}
          >
            {seconds > 0 ? `Resend in ${seconds}s` : 'Resend passcode'}
          </BiswoText>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </BiswoView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BISWO_COLORS.PAGE,
  },
  hero: {
    backgroundColor: INK,
    paddingHorizontal: getMargin(24, true),
    paddingBottom: getMargin(28),
    borderBottomLeftRadius: getWidth(28),
    borderBottomRightRadius: getWidth(28),
  },
  back: {
    alignSelf: 'flex-start',
    marginBottom: getMargin(16),
    paddingVertical: getMargin(4),
  },
  backText: {
    color: '#93C5FD',
    fontSize: getWidth(14),
    fontWeight: '700',
  },
  heroTitle: {
    marginTop: getMargin(14),
    fontSize: getWidth(28),
    fontWeight: '800',
    color: '#F8FAFC',
  },
  heroCopy: {
    marginTop: getMargin(8),
    fontSize: getWidth(14),
    fontWeight: '500',
    color: '#94A3B8',
  },
  sheet: {
    flex: 1,
    paddingHorizontal: getMargin(24, true),
    paddingTop: getMargin(32),
  },
  boxes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  box: {
    width: getWidth(68),
    height: getHeight(72),
    borderRadius: getWidth(16),
    backgroundColor: BISWO_COLORS.WHITE,
    borderWidth: 1.5,
    borderColor: BISWO_COLORS.HAIRLINE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderColor: BISWO_COLORS.primary.DEFAULT,
  },
  boxFilled: {
    backgroundColor: '#F8FAFF',
  },
  digit: {
    fontSize: getWidth(28),
    fontWeight: '800',
    color: BISWO_COLORS.INK,
  },
  hidden: {
    position: 'absolute',
    opacity: 0,
    height: 0,
    width: 0,
  },
  stamp: {
    marginTop: getMargin(22),
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderColor: '#93C5FD',
    borderStyle: 'dashed',
    borderRadius: getWidth(12),
    paddingHorizontal: getMargin(12, true),
    paddingVertical: getMargin(8),
  },
  stampLabel: {
    fontSize: getWidth(10),
    fontWeight: '800',
    letterSpacing: 1.4,
    color: '#64748B',
  },
  stampValue: {
    marginTop: getMargin(2),
    fontSize: getWidth(18),
    fontWeight: '800',
    letterSpacing: 4,
    color: BISWO_COLORS.primary.DEFAULT,
  },
  error: {
    marginTop: getMargin(14),
    fontSize: getWidth(12),
    fontWeight: '600',
    color: BISWO_COLORS.DANGER,
  },
  cta: {
    marginTop: getMargin(28),
    height: getHeight(56),
    borderRadius: 999,
    backgroundColor: BISWO_COLORS.primary.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaDisabled: {
    backgroundColor: '#94A3B8',
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: getWidth(16),
    fontWeight: '700',
  },
  resend: {
    alignItems: 'center',
    marginTop: getMargin(18),
    paddingVertical: getMargin(8),
  },
  resendText: {
    fontSize: getWidth(13),
    fontWeight: '600',
    color: '#94A3B8',
  },
  resendReady: {
    color: BISWO_COLORS.primary.DEFAULT,
  },
});
