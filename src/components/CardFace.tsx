import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

import { CARD_RATIO, readableOn, useTheme } from '@/lib/theme';

interface Props {
  name: string;
  color: string;
  imageUri?: string;
  width: number;
  favorite?: boolean;
  style?: ViewStyle;
}

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/** Aspetto della tessera: foto del fronte, oppure tessera colorata con il nome del negozio. */
export function CardFace({ name, color, imageUri, width, favorite, style }: Props) {
  const th = useTheme();
  const height = width / CARD_RATIO;
  const fg = readableOn(color);
  const small = width < 160;
  const radius = Math.round(width * 0.09);
  return (
    <View
      style={[
        styles.card,
        { width, height, borderRadius: radius, boxShadow: small ? th.shadowMd : th.shadowLg },
        style,
      ]}>
      {/* Contenuto ritagliato agli angoli squircle; l'ombra resta fuori dal ritaglio */}
      <View style={[StyleSheet.absoluteFill, styles.clip, { borderRadius: radius, backgroundColor: color }]}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      ) : (
        <>
          <Text
            numberOfLines={2}
            adjustsFontSizeToFit
            style={[styles.name, { color: fg, fontSize: small ? (name.length > 10 ? 13 : 18) : 28 }]}>
            {name.length > 14 && small ? initials(name) : name || '?'}
          </Text>
        </>
      )}
      </View>
      {/* Riflesso speculare diagonale e bordo luminoso rifrangente */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, borderCurve: 'continuous', backgroundImage: SPECULAR }]} />
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          styles.edge,
          { borderRadius: radius },
        ]}
      />
      {favorite ? (
        <View style={styles.star}>
          <Ionicons name="star" size={small ? 10 : 14} color="#F59E0B" />
        </View>
      ) : null}
    </View>
  );
}

const SPECULAR = 'linear-gradient(135deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.06) 38%, rgba(255,255,255,0) 55%)';

const styles = StyleSheet.create({
  card: { borderCurve: 'continuous' },
  clip: { overflow: 'hidden', borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  edge: {
    borderCurve: 'continuous',
    borderWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.55)',
    borderLeftColor: 'rgba(255,255,255,0.40)',
    borderBottomColor: 'rgba(0,0,0,0.14)',
    borderRightColor: 'rgba(0,0,0,0.10)',
  },
  name: { fontWeight: '700', textAlign: 'center', paddingHorizontal: 8, letterSpacing: -0.2 },
  star: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 10,
    padding: 2,
    boxShadow: '0px 1px 3px rgba(0,0,0,0.2)',
  },
});
