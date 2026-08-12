/**
 * @format
 */

import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar, StyleSheet } from 'react-native';
import { Provider } from 'react-redux';
import React from 'react';
import { ErrorBoundary } from '$/components/core';
import {
  flushNavigationQueue,
  navigationRef,
  isReadyRef,
} from '$/routes/private/navigationService';
import { store } from '$/redux/store';
import { AuthProvider } from '$/context/AuthContext';
import Routes from '$/Routes';

function App() {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={styles.root}>
        <Provider store={store}>
          <AuthProvider>
            <SafeAreaProvider>
              <NavigationContainer
                ref={navigationRef}
                onReady={() => {
                  isReadyRef.current = true;
                  flushNavigationQueue();
                }}
              >
                <StatusBar barStyle="dark-content" />
                <Routes />
              </NavigationContainer>
            </SafeAreaProvider>
          </AuthProvider>
        </Provider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

export default App;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
