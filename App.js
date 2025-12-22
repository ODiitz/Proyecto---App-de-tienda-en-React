import React from 'react';
import { Appearance, LogBox } from 'react-native';
import * as eva from '@eva-design/eva';
import { ApplicationProvider } from '@ui-kitten/components';
import Navigation from './src/routes/Navigation';

/* 🔕 OCULTAR WARNING DE EXPO-NOTIFICATIONS */
LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications',
]);

export default function App() {
  const scheme = Appearance.getColorScheme(); 

  return (
    <ApplicationProvider
      {...eva}
      theme={scheme === 'dark' ? eva.dark : eva.light}
    >
      <Navigation />
    </ApplicationProvider>
  );
}
