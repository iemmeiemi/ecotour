import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { theme } from '../../theme/tokens';

// Call sites import only the glyphs they use; there is no whole-library icon registry.
export function Icon({ icon: Glyph, size = theme.icon.size, color = theme.icon.color, strokeWidth = theme.icon.strokeWidth }: {
  icon: LucideIcon; size?: number; color?: string; strokeWidth?: number;
}) {
  return <Glyph size={size} color={color} strokeWidth={strokeWidth} accessible={false} />;
}

export function IconButton({ icon, label, onPress, disabled = false, style, color, size = theme.icon.compactSize }: {
  icon: LucideIcon; label: string; onPress: () => void; disabled?: boolean;
  style?: StyleProp<ViewStyle>; color?: string; size?: number;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
    disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, style, pressed && styles.pressed]}>
    <Icon icon={icon} size={size} color={color} />
  </Pressable>;
}

const styles = StyleSheet.create({ button: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }, pressed: { opacity: 0.6 } });
