import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

import { RADIUS, TYPE, useTheme } from '@/lib/theme';

import { GlassButton, GlassEdge, GlassSurface, PressableScale, Specular } from './glass';

/** Chip a pillola in vetro; selezionata diventa corallo pieno. */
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
  const fill = selected ? (color ?? th.accent) : th.glassFillStrong;
  const fg = selected ? th.accentText : th.text;
  const r = 18;
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        { backgroundColor: fill, borderRadius: r, boxShadow: selected ? th.shadowAccent : th.shadowSm },
      ]}>
      <Specular radius={r} th={th} />
      <GlassEdge radius={r} th={th} />
      {icon ? <Ionicons name={icon as any} size={14} color={fg} style={{ marginRight: 5 }} /> : null}
      <Text style={[TYPE.callout, { color: fg, fontWeight: selected ? '600' : '500' }]}>{label}</Text>
    </PressableScale>
  );
}

/** Pulsante a pillola: primary = corallo, secondary = vetro, danger = vetro con testo rosso. */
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
  return (
    <GlassButton
      label={title}
      icon={icon}
      iconSize={19}
      onPress={onPress}
      disabled={disabled}
      size={52}
      shape="pill"
      variant={variant === 'primary' ? 'tinted' : variant === 'danger' ? 'danger' : 'glass'}
      style={style}
    />
  );
}

/** Gruppo di righe (stile Impostazioni di iOS) su pannello di vetro. */
export function Section({ title, children, footer }: { title?: string; children: ReactNode; footer?: string }) {
  const th = useTheme();
  return (
    <View style={{ marginBottom: 26 }}>
      {title ? <Text style={[styles.sectionTitle, { color: th.textSecondary }]}>{title}</Text> : null}
      <GlassSurface radius={RADIUS.panel}>{children}</GlassSurface>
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
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderCurve: 'continuous',
    marginRight: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    ...TYPE.section,
    marginBottom: 8,
    marginLeft: 6,
  },
  footer: { ...TYPE.footnote, marginTop: 8, marginHorizontal: 6, lineHeight: 18 },
});
