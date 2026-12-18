import '@expo/metro-runtime';
import { registerRootComponent } from 'expo';
import React from 'react';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import App from './src/App';
function Root() {
  return <SafeAreaProvider initialMetrics={initialWindowMetrics} style={{ flex: 1 }}><App /></SafeAreaProvider>;
}

registerRootComponent(Root);
