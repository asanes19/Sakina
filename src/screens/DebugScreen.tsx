import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/colors';
import type { ProximitySensorApi } from '../hooks/useProximitySensor';
import type { SujoodCounterApi } from '../hooks/useSujoodCounter';

type Props = {
  sensor: ProximitySensorApi;
  counter: SujoodCounterApi;
  onBack: () => void;
};

function formatTime(at: number | null): string {
  if (!at) return '—';
  try {
    return `${new Date(at).toLocaleTimeString()} (+${at % 1000}ms)`;
  } catch {
    return String(at);
  }
}

export function DebugScreen({ sensor, counter, onBack }: Props) {
  const { decision } = counter;

  const simulate = (covered: boolean) => {
    // Mock backend only emits while monitoring — make sure it's on first.
    if (!sensor.isMonitoring) sensor.start();
    sensor.mockSetCovered(covered);
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={12}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Sensor Debug</Text>
        <View style={{ width: 48 }} />
      </View>

      <View style={styles.card}>
        <Row
          label="Proximity available"
          value={sensor.available === null ? 'checking…' : sensor.available ? 'yes' : 'no'}
          color={sensor.available ? colors.success : colors.danger}
        />
        <Row label="Backend" value={sensor.isNative ? 'native (iOS)' : 'mock'} />
        <Row label="Monitoring" value={sensor.isMonitoring ? 'on' : 'off'} />
        <Row label="Sensor status" value={sensor.status} />
        <Row label="Raw covered" value={String(sensor.covered)} />
        <Row label="Last event" value={formatTime(sensor.lastEventAt)} />
      </View>

      <View style={styles.card}>
        <Row label="Last decision" value={decision.outcome ?? '—'} color={outcomeColor(decision.outcome)} />
        <Row label="Reason" value={decision.reason ?? '—'} />
        <Row label="Decision time" value={formatTime(decision.at)} />
        <Row label="Counted on" value={decision.covered === null ? '—' : decision.covered ? 'covered' : 'uncovered'} />
      </View>

      <View style={styles.card}>
        <Row label="Rak3a" value={String(counter.rakaa)} color={colors.accent} />
        <Row label="Sujood" value={`${counter.sujood}/${counter.sujoodPerRakaa}`} color={colors.accent} />
      </View>

      {!sensor.isNative ? (
        <View style={styles.simWrap}>
          <Text style={styles.simCaption}>Mock simulation</Text>
          <View style={styles.simRow}>
            <Pressable
              onPress={() => simulate(true)}
              style={({ pressed }) => [styles.simBtn, { borderColor: colors.success }, pressed && styles.pressed]}
            >
              <Text style={[styles.simText, { color: colors.success }]}>Simulate covered</Text>
            </Pressable>
            <Pressable
              onPress={() => simulate(false)}
              style={({ pressed }) => [styles.simBtn, { borderColor: colors.muted }, pressed && styles.pressed]}
            >
              <Text style={[styles.simText, { color: colors.muted }]}>Simulate uncovered</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <Text style={styles.note}>
        Verify everything here on a physical iPhone before trusting the counter. On web or
        without the native build the backend is a mock and proximity is simulated.
      </Text>
    </ScrollView>
  );
}

function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, color ? { color } : null]}>{value}</Text>
    </View>
  );
}

function outcomeColor(outcome: string | null): string {
  switch (outcome) {
    case 'counted':
      return colors.success;
    case 'ignored':
      return colors.danger;
    case 'pending':
      return colors.accent;
    default:
      return colors.text;
  }
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  container: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  back: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: '600',
    width: 48,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  rowLabel: {
    color: colors.muted,
    fontSize: 14,
  },
  rowValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    maxWidth: '60%',
    textAlign: 'right',
  },
  simWrap: {
    gap: spacing.sm,
  },
  simCaption: {
    color: colors.muted,
    fontSize: 12,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  simRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  simBtn: {
    flex: 1,
    height: 48,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
  },
  simText: {
    fontSize: 14,
    fontWeight: '600',
  },
  note: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
});
