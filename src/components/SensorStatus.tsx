import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme/colors';
import type { SensorStatus as Status } from '../types';

type Props = {
  status: Status;
  /** false => running on the mock sensor (web / no native build). */
  isNative: boolean;
};

const LABEL: Record<Status, string> = {
  off: 'SENSOR OFF',
  uncovered: 'UNCOVERED',
  covered: 'COVERED',
  unavailable: 'NOT AVAILABLE',
};

export function SensorStatus({ status, isNative }: Props) {
  const showDot = status === 'covered' || status === 'uncovered';
  const dotColor = status === 'covered' ? colors.text : colors.muted;
  const label =
    LABEL[status] + (!isNative && status !== 'unavailable' ? ' · MOCK' : '');

  return (
    <View style={styles.row}>
      {showDot ? <View style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  text: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 2,
  },
});
