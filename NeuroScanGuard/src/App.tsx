import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {StatusBar} from 'react-native';

import HomeScreen from '@screens/HomeScreen';
import ScanScreen from '@screens/ScanScreen';
import ProcessingScreen from '@screens/ProcessingScreen';
import ResultsScreen from '@screens/ResultsScreen';
import HistoryScreen from '@screens/HistoryScreen';

export type RootStackParamList = {
  Home: undefined;
  Scan: undefined;
  Processing: {imageUri: string; imageBase64: string};
  Results: {scanId: string; results: ScanResult};
  History: undefined;
};

export interface ScanResult {
  scanId: string;
  timestamp: string;
  imageUri: string;
  tumorDetected: boolean;
  confidence: number;
  diagnosis: string;
  tumorArea: number;
  riskLevel: 'low' | 'medium' | 'high';
  overlayUri: string;
  features: {
    area: number;
    perimeter: number;
    eccentricity: number;
    meanIntensity: number;
    contrast: number;
    homogeneity: number;
  };
  compressionStats: {
    originalSize: number;
    compressedSize: number;
    ratio: number;
    psnr: number;
  };
  stages: ProcessingStage[];
}

export interface ProcessingStage {
  name: string;
  status: 'pending' | 'running' | 'done' | 'error';
  durationMs?: number;
  outputUri?: string;
}

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor="#0a0a0f" />
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerShown: false,
              cardStyle: {backgroundColor: '#0a0a0f'},
              animationEnabled: true,
            }}>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Scan" component={ScanScreen} />
            <Stack.Screen name="Processing" component={ProcessingScreen} />
            <Stack.Screen name="Results" component={ResultsScreen} />
            <Stack.Screen name="History" component={HistoryScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
