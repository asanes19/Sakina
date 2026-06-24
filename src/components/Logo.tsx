import { View } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  size?: number;
};

/**
 * Abstract sujood / arch mark — the top half of a thin ring sitting on a baseline.
 * Built from plain Views so we don't pull in an SVG dependency.
 */
export function Logo({ size = 44 }: Props) {
  const stroke = Math.max(2, Math.round(size / 16));
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: size / 2, overflow: 'hidden' }}>
        <View
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: stroke,
            borderColor: colors.text,
          }}
        />
      </View>
      <View
        style={{
          width: size * 0.92,
          height: stroke,
          marginTop: 3,
          borderRadius: stroke,
          backgroundColor: colors.text,
        }}
      />
    </View>
  );
}
