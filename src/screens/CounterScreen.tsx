import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { CounterDisplay } from '../components/CounterDisplay';
import { ControlButtons } from '../components/ControlButtons';
import { Logo } from '../components/Logo';
import { SensorStatus } from '../components/SensorStatus';
import { colors, spacing } from '../theme/colors';
import type { ProximitySensorApi } from '../hooks/useProximitySensor';
import type { SujoodCounterApi } from '../hooks/useSujoodCounter';

type Props = {
  sensor: ProximitySensorApi;
  counter: SujoodCounterApi;
  onOpenDebug: () => void;
};

export function CounterScreen({ sensor, counter, onOpenDebug }: Props) {
  const onToggle = () => {
    if (sensor.isMonitoring) sensor.stop();
    else sensor.start();
  };

  const onReset = () => {
    const doReset = () => {
      counter.resetCounter();
    };

    // Alert.alert button callbacks don't fire on react-native-web, so the
    // destructive action never runs there. Use a platform-safe confirmation.
    if (Platform.OS === 'web') {
      const g = globalThis as { confirm?: (msg: string) => boolean };
      const confirmed = g.confirm
        ? g.confirm('Reset counter? This clears the current rak3a and sujood counts.')
        : true;
      if (confirmed) doReset();
      return;
    }

    Alert.alert('Reset counter?', 'This clears the current rak3a and sujood counts.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: doReset },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Logo size={38} />
        <Text style={styles.title}>SAKINA</Text>
        <Text style={styles.subtitle}>SUJOOD COUNTER</Text>
      </View>

      <View style={styles.statusRow}>
        <SensorStatus status={sensor.status} isNative={sensor.isNative} />
      </View>

      <View style={styles.display}>
        <CounterDisplay
          rakaa={counter.rakaa}
          sujood={counter.sujood}
          sujoodPerRakaa={counter.sujoodPerRakaa}
        />
      </View>

      <Text style={styles.note}>
        Place your iPhone face-up under your sujood position. Sakina uses the proximity
        sensor only.
      </Text>

      <ControlButtons
        isMonitoring={sensor.isMonitoring}
        available={sensor.available}
        onToggle={onToggle}
        onReset={onReset}
        onIncSujood={counter.incSujood}
        onDecSujood={counter.decSujood}
      />

      <Pressable onPress={onOpenDebug} style={styles.debugLink} hitSlop={12}>
        <Text style={styles.debugText}>Sensor debug</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  header: {
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '500',
    letterSpacing: 5,
    marginTop: spacing.md,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 11,
    letterSpacing: 2,
    marginTop: spacing.sm,
  },
  statusRow: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  display: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  debugLink: {
    alignSelf: 'center',
    marginTop: spacing.lg,
  },
  debugText: {
    color: colors.muted,
    fontSize: 11,
    letterSpacing: 1,
  },
});
