import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { useTheme } from '@/lib/theme';

export function Chip({
  label,
  selected,
  onPress,
  icon,
  color,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: string;
  color?: string;
}) {
  const th = useTheme();
  const bg = selected ? (color ?? th.accent) : th.surface;
  const fg = selected ? th.accentText : th.text;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: bg, borderColor: selected ? bg : th.border, opacity: pressed ? 0.7 : 1 },
      ]}>
      {icon ? <Ionicons name={icon as any} size={14} color={fg} style={{ marginRight: 4 }} /> : null}
      <Text style={{ color: fg, fontSize: 14, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  icon,
  variant = 'primary',
  style,
  disabled,
}: {
  title: string;
  onPress: () => void;
  icon?: string;
  variant?: 'primary' | 'secondary' | 'danger';
  style?: ViewStyle;
  disabled?: boolean;
}) {
  const th = useTheme();
  const bg = variant === 'primary' ? th.accent : th.surface;
  const fg = variant === 'primary' ? th.accentText : variant === 'danger' ? th.danger : th.text;
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.75 : 1 },
        variant !== 'primary' && { borderWidth: StyleSheet.hairlineWidth, borderColor: th.border },
        style,
      ]}>
      {icon ? <Ionicons name={icon as any} size={18} color={fg} style={{ marginRight: 8 }} /> : null}
      <Text style={{ color: fg, fontSize: 16, fontWeight: '700' }}>{title}</Text>
    </Pressable>
  );
}

export function Section({ title, children, footer }: { title?: string; children: ReactNode; footer?: string }) {
  const th = useTheme();
  return (
    <View style={{ marginBottom: 22 }}>
      {title ? <Text style={[styles.sectionTitle, { color: th.textSecondary }]}>{title}</Text> : null}
      <View style={[styles.sectionBody, { backgroundColor: th.surface }]}>{children}</View>
      {footer ? <Text style={[styles.footer, { color: th.textSecondary }]}>{footer}</Text> : null}
    </View>
  );
}

export function Label({ children }: { children: ReactNode }) {
  const th = useTheme();
  return <Text style={[styles.sectionTitle, { color: th.textSecondary }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    marginRight: 8,
    marginBottom: 8,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  sectionBody: { borderRadius: 14, overflow: 'hidden' },
  footer: { fontSize: 13, marginTop: 6, marginHorizontal: 4, lineHeight: 18 },
});
