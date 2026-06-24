import { useState } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useProximitySensor } from './src/hooks/useProximitySensor';
import { useSujoodCounter } from './src/hooks/useSujoodCounter';
import { CounterScreen } from './src/screens/CounterScreen';
import { DebugScreen } from './src/screens/DebugScreen';
import { colors } from './src/theme/colors';

type Screen = 'counter' | 'debug';

export default function App() {
  // Hooks live at the root so both screens share one sensor + one counter.
  const sensor = useProximitySensor();
  const counter = useSujoodCounter({
    covered: sensor.covered,
    monitoring: sensor.isMonitoring,
  });
  const [screen, setScreen] = useState<Screen>('counter');

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      {screen === 'counter' ? (
        <CounterScreen
          sensor={sensor}
          counter={counter}
          onOpenDebug={() => setScreen('debug')}
        />
      ) : (
        <DebugScreen
          sensor={sensor}
          counter={counter}
          onBack={() => setScreen('counter')}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
