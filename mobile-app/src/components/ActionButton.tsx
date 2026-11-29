import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/fonts';

export function ActionButton({ label, onPress, loading = false, disabled = false, secondary = false }: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  secondary?: boolean;
}) {
  return <Pressable onPress={onPress} disabled={loading || disabled} accessibilityRole="button" style={({ pressed }) => [styles.button, secondary && styles.secondary, (pressed || disabled || loading) && styles.muted]}>
    {loading ? <ActivityIndicator color={secondary ? colors.red : colors.paper} /> : <Text style={[styles.label, secondary && styles.secondaryLabel]}>{label}</Text>}
  </Pressable>;
}

const styles = StyleSheet.create({
  button: { minHeight: 50, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, borderRadius: 14, backgroundColor: colors.red },
  secondary: { borderWidth: 1, borderColor: colors.red, backgroundColor: 'transparent' },
  label: { color: colors.paper, fontFamily: fonts.ui.bold, fontSize: 14, textAlign: 'center' },
  secondaryLabel: { color: colors.red },
  muted: { opacity: 0.66 },
});
