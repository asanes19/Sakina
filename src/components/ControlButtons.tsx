import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/colors';

type Props = {
  isMonitoring: boolean;
  available: boolean | null;
  onToggle: () => void;
  onReset: () => void;
  onIncSujood: () => void;
  onDecSujood: () => void;
};

export function ControlButtons({
  isMonitoring,
  available,
  onToggle,
  onReset,
  onIncSujood,
  onDecSujood,
}: Props) {
  const disabled = available === false;

  return (
    <View style={styles.wrap}>
      {/* Start/Pause (outlined) with Reset beside it */}
      <View style={styles.topRow}>
        <Pressable
          onPress={onToggle}
          disabled={disabled}
          style={({ pressed }) => [
            styles.start,
            disabled && styles.disabled,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.startText}>{isMonitoring ? 'Pause' : 'Start'}</Text>
        </Pressable>

        <Pressable
          onPress={onReset}
          style={({ pressed }) => [styles.reset, pressed && styles.pressed]}
        >
          <Text style={styles.resetText}>Reset</Text>
        </Pressable>
      </View>

      {/* Secondary: manual sujood correction only */}
      <Text style={styles.caption}>MANUAL CORRECTION</Text>
      <View style={styles.manualRow}>
        <SecondaryButton label="− Sujood" onPress={onDecSujood} />
        <SecondaryButton label="+ Sujood" onPress={onIncSujood} />
      </View>
    </View>
  );
}

function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
    >
      <Text style={styles.secondaryText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  start: {
    flex: 1,
    height: 54,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.text,
  },
  startText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  reset: {
    height: 54,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  caption: {
    color: colors.muted,
    fontSize: 11,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: -spacing.xs,
  },
  manualRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondary: {
    flex: 1,
    height: 48,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondaryBg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.secondaryBorder,
  },
  secondaryText: {
    color: colors.secondaryText,
    fontSize: 14,
    fontWeight: '500',
  },
  disabled: {
    opacity: 0.35,
  },
  pressed: {
    opacity: 0.6,
  },
});
