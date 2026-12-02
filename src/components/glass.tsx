import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { BLUR, MOTION, Theme, TYPE, useTheme } from '@/lib/theme';

/** Vetro nativo di iOS 26 ("Liquid Glass"): calcolato una volta sola. */
const NATIVE_GLASS = Platform.OS === 'ios' && isLiquidGlassAvailable();

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Sfondo ambientale: gradiente morbido con due aloni di luce, chiaro o scuro. */
export function AmbientBackground() {
  const th = useTheme();
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: th.background, backgroundImage: th.ambient }]} />;
}

/** Bordo "rifrangente" da 1px: più chiaro in alto/sinistra, più scuro in basso/destra. */
export function GlassEdge({ radius, th, bright }: { radius: number; th: Theme; bright?: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          borderRadius: radius,
          borderCurve: 'continuous',
          borderWidth: 1,
          borderTopColor: th.glassEdgeLight,
          borderLeftColor: th.glassEdgeLight,
          borderBottomColor: th.glassEdgeDark,
          borderRightColor: th.glassEdgeDark,
          opacity: bright ? 1 : 0.85,
        },
      ]}
    />
  );
}

/** Riflesso speculare diagonale, molto tenue. */
export function Specular({ radius, th }: { radius: number; th: Theme }) {
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { borderRadius: radius, borderCurve: 'continuous', backgroundImage: th.specular }]}
    />
  );
}

/** Materiale di fondo: vetro nativo (iOS 26), sfocatura (iOS precedenti) o vetro "statico" (Android, per restare a 60fps). */
function Material({
  radius,
  th,
  intensity,
  tint,
  strong,
  interactive,
}: {
  radius: number;
  th: Theme;
  intensity: number;
  tint?: string;
  strong?: boolean;
  interactive?: boolean;
}) {
  const shape = { borderRadius: radius, borderCurve: 'continuous' as const, overflow: 'hidden' as const };
  if (NATIVE_GLASS) {
    return (
      <GlassView
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, shape]}
        glassEffectStyle="regular"
        tintColor={tint}
        isInteractive={interactive}
        colorScheme={th.isDark ? 'dark' : 'light'}
      />
    );
  }
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, shape]}>
      {Platform.OS === 'ios' ? (
        <BlurView
          style={StyleSheet.absoluteFill}
          intensity={intensity}
          tint={th.isDark ? 'systemUltraThinMaterialDark' : 'systemUltraThinMaterialLight'}
        />
      ) : null}
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: tint ?? (strong || Platform.OS !== 'ios' ? th.glassFillStrong : th.glassFill) },
        ]}
      />
    </View>
  );
}

type SurfaceProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  /** ombra: nessuna, piccola, media, grande */
  elevation?: 'none' | 'sm' | 'md' | 'lg';
  intensity?: number;
  /** colore di tinta del vetro (es. accento) */
  tint?: string;
  strong?: boolean;
};

/** Pannello in vetro: materiale + riflesso + bordo rifrangente + ombra morbida a più livelli. */
export function GlassSurface({ children, style, radius = 22, elevation = 'sm', intensity = BLUR.panel, tint, strong }: SurfaceProps) {
  const th = useTheme();
  const shadow = elevation === 'none' ? undefined : elevation === 'sm' ? th.shadowSm : elevation === 'md' ? th.shadowMd : th.shadowLg;
  return (
    <View style={[{ borderRadius: radius, borderCurve: 'continuous', boxShadow: shadow }, style]}>
      <Material radius={radius} th={th} intensity={intensity} tint={tint} strong={strong} />
      <Specular radius={radius} th={th} />
      <GlassEdge radius={radius} th={th} />
      {children}
    </View>
  );
}

type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  /** scala alla pressione (default 0.96) */
  scaleTo?: number;
};

/** Pressable con effetto "scale-down" fluido (molla sul thread UI). */
export function PressableScale({ style, children, scaleTo = MOTION.pressScale, onPressIn, onPressOut, ...rest }: PressableScaleProps) {
  const pressed = useSharedValue(0);
  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(pressed.value ? scaleTo : 1, MOTION.spring) }],
  }));
  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e) => {
        pressed.value = 1;
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        pressed.value = 0;
        onPressOut?.(e);
      }}
      style={[style, anim]}>
      {children}
    </AnimatedPressable>
  );
}

type GlassButtonProps = {
  onPress?: () => void;
  onLongPress?: () => void;
  icon?: string;
  iconSize?: number;
  label?: string;
  /** glass = vetro neutro; tinted = vetro corallo (azione principale); danger = testo rosso */
  variant?: 'glass' | 'tinted' | 'danger';
  shape?: 'circle' | 'pill';
  size?: number;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  accessibilityLabel?: string;
  iconColor?: string;
  children?: ReactNode;
  elevation?: 'none' | 'sm' | 'md' | 'lg';
};

/** Pulsante in vetro liquido, tondo o a pillola, con scale-down e bordo che si illumina alla pressione. */
export function GlassButton({
  onPress,
  onLongPress,
  icon,
  iconSize,
  label,
  variant = 'glass',
  shape = label ? 'pill' : 'circle',
  size = 44,
  style,
  disabled,
  accessibilityLabel,
  iconColor,
  children,
  elevation = 'sm',
}: GlassButtonProps) {
  const th = useTheme();
  const glow = useSharedValue(0);
  const glowStyle = useAnimatedStyle(() => ({ opacity: withTiming(glow.value, { duration: 120 }) }));
  const radius = size / 2;
  const tinted = variant === 'tinted';
  const fg = iconColor ?? (tinted ? th.accentText : variant === 'danger' ? th.danger : th.text);
  const shadow =
    elevation === 'none' ? undefined : tinted ? th.shadowAccent : elevation === 'lg' ? th.shadowLg : elevation === 'md' ? th.shadowMd : th.shadowSm;

  return (
    <PressableScale
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={6}
      onPressIn={() => (glow.value = 1)}
      onPressOut={() => (glow.value = 0)}
      style={[
        {
          height: size,
          minWidth: size,
          borderRadius: radius,
          borderCurve: 'continuous',
          paddingHorizontal: shape === 'pill' ? Math.round(size * 0.42) : 0,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: shadow,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}>
      {tinted ? (
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: radius,
              borderCurve: 'continuous',
              backgroundColor: th.accent,
              backgroundImage: 'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 55%)',
            },
          ]}
        />
      ) : (
        <Material radius={radius} th={th} intensity={BLUR.button} interactive />
      )}
      <Specular radius={radius} th={th} />
      <GlassEdge radius={radius} th={th} />
      {/* Bordo che si illumina alla pressione */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { borderRadius: radius, borderCurve: 'continuous', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.9)' },
          glowStyle,
        ]}
      />
      {icon ? (
        <Ionicons name={icon as any} size={iconSize ?? Math.round(size * 0.5)} color={fg} style={label ? { marginRight: 8 } : undefined} />
      ) : null}
      {label ? <Text style={[TYPE.headline, { color: fg }]}>{label}</Text> : null}
      {children}
    </PressableScale>
  );
}
