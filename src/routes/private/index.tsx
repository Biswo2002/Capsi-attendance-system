import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { TabLayout } from '../layout/TabLayout';
import type { PrivateRoutesTypes } from './types';

const Stack = createNativeStackNavigator<PrivateRoutesTypes>();

export default function PrivateRoutes() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TabLayout" component={TabLayout} />
    </Stack.Navigator>
  );
}
