import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme/colors';

type Props = {
  rakaa: number;
  sujood: number;
  sujoodPerRakaa: number;
};

/** The focal point: small RAK3A label, a huge number, a quiet sujood line. */
export function CounterDisplay({ rakaa, sujood, sujoodPerRakaa }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>RAK3A</Text>
      <Text style={styles.number} allowFontScaling={false}>
        {rakaa}
      </Text>
      <Text style={styles.sujood} allowFontScaling={false}>
        Sujood{'  '}
        <Text style={styles.sujoodValue}>
          {sujood}/{sujoodPerRakaa}
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    letterSpacing: 7,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  number: {
    color: colors.text,
    fontSize: 150,
    lineHeight: 160,
    fontWeight: '200',
    letterSpacing: -2,
  },
  sujood: {
    color: colors.muted,
    fontSize: 15,
    letterSpacing: 0.5,
    marginTop: spacing.md,
  },
  sujoodValue: {
    color: colors.text,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
