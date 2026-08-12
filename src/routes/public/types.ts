import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type AuthRoutesTypes = {
  Login: undefined;
  Otp: { phone: string };
};

export type AuthNavigationProps = NativeStackNavigationProp<AuthRoutesTypes>;
