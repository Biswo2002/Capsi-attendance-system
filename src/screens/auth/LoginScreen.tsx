import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { getHeight, getMargin, getWidth } from '$/components/helper';
import { BiswoText, BiswoView, ScreenStatusBar } from '$/components';
import type { AuthNavigationProps } from '$/routes/public/types';
import CapsLogo from '$/assets/svg/components/CapsLogo';
import { BISWO_COLORS } from '$/styles';

const INK = '#07111F';

export default function LoginScreen() {
  const { navigate } = useNavigation<AuthNavigationProps>();
  const insets = useSafeAreaInsets();
  const [touched, setTouched] = useState(false);
  const [phone, setPhone] = useState('');

  const valid = useMemo(() => /^[6-9]\d{9}$/.test(phone), [phone]);
  const showError = touched && phone.length > 0 && !valid;

  const handleContinue = () => {
    setTouched(true);
    if (!valid) {
      return;
    }
    navigate('Otp', { phone });
  };

  return (
    <BiswoView style={styles.root}>
      <ScreenStatusBar backgroundColor={INK} barStyle="light-content" />
      <BiswoView
        style={[styles.hero, { paddingTop: insets.top + getMargin(28) }]}
      >
        <CapsLogo size={getWidth(64)} variant="onInk" />
        <BiswoText style={styles.kicker}>CAPS ATTENDANCE</BiswoText>
        <BiswoText style={styles.heroTitle}>
          The fence is{'\n'}100 metres.
        </BiswoText>
        <BiswoText style={styles.heroCopy}>
          Sign in with your mobile number. Check-in stays on this phone.
        </BiswoText>
      </BiswoView>

      <KeyboardAvoidingView
        style={styles.sheet}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <BiswoText style={styles.label}>Mobile number</BiswoText>
        <BiswoView style={[styles.ticket, showError && styles.ticketError]}>
          <BiswoView style={styles.cc}>
            <BiswoText style={styles.ccText}>+91</BiswoText>
          </BiswoView>
          <BiswoView style={styles.perforation} />
          <TextInput
            value={phone}
            onChangeText={value =>
              setPhone(value.replace(/\D/g, '').slice(0, 10))
            }
            onBlur={() => setTouched(true)}
            keyboardType="number-pad"
            maxLength={10}
            placeholder="10-digit number"
            placeholderTextColor="#94A3B8"
            style={styles.input}
          />
        </BiswoView>
        {showError ? (
          <BiswoText style={styles.error}>
            Enter a valid 10-digit Indian mobile number
          </BiswoText>
        ) : (
          <BiswoText style={styles.hint}>
            No password. A 4-digit passcode is next.
          </BiswoText>
        )}

        <TouchableOpacity
          activeOpacity={0.88}
          onPress={handleContinue}
          disabled={!valid}
          style={[styles.cta, !valid && styles.ctaDisabled]}
        >
          <BiswoText style={styles.ctaText}>Send passcode</BiswoText>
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
    paddingBottom: getMargin(36),
    borderBottomLeftRadius: getWidth(28),
    borderBottomRightRadius: getWidth(28),
  },
  kicker: {
    marginTop: getMargin(18),
    fontSize: getWidth(11),
    fontWeight: '700',
    letterSpacing: 2.4,
    color: '#93C5FD',
  },
  heroTitle: {
    marginTop: getMargin(10),
    fontSize: getWidth(32),
    fontWeight: '800',
    color: '#F8FAFC',
    lineHeight: getHeight(38),
  },
  heroCopy: {
    marginTop: getMargin(10),
    fontSize: getWidth(14),
    fontWeight: '500',
    color: '#94A3B8',
    lineHeight: getHeight(20),
    maxWidth: getWidth(280),
  },
  sheet: {
    flex: 1,
    paddingHorizontal: getMargin(24, true),
    paddingTop: getMargin(28),
  },
  label: {
    fontSize: getWidth(13),
    fontWeight: '700',
    color: BISWO_COLORS.INK,
    marginBottom: getMargin(10),
  },
  ticket: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BISWO_COLORS.WHITE,
    borderRadius: getWidth(18),
    borderWidth: 1,
    borderColor: BISWO_COLORS.HAIRLINE,
    overflow: 'hidden',
    minHeight: getHeight(58),
  },
  ticketError: {
    borderColor: '#FCA5A5',
  },
  cc: {
    width: getWidth(64),
    alignItems: 'center',
    justifyContent: 'center',
  },
  ccText: {
    fontSize: getWidth(16),
    fontWeight: '800',
    color: BISWO_COLORS.INK,
  },
  perforation: {
    width: 1,
    height: getHeight(28),
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  input: {
    flex: 1,
    paddingHorizontal: getMargin(14, true),
    fontSize: getWidth(18),
    fontWeight: '700',
    color: BISWO_COLORS.INK,
    letterSpacing: 1.2,
  },
  hint: {
    marginTop: getMargin(10),
    fontSize: getWidth(12),
    fontWeight: '500',
    color: BISWO_COLORS.MUTED,
  },
  error: {
    marginTop: getMargin(10),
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
});
