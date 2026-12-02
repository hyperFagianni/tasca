import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

import { CARD_RATIO, readableOn } from '@/lib/theme';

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
  const height = width / CARD_RATIO;
  const fg = readableOn(color);
  const small = width < 160;
  return (
    <View style={[styles.card, { width, height, backgroundColor: color, borderRadius: width * 0.06 }, style]}>
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      ) : (
        <>
          <View style={[styles.shine, { borderRadius: width }]} />
          <Text
            numberOfLines={2}
            adjustsFontSizeToFit
            style={[styles.name, { color: fg, fontSize: small ? (name.length > 10 ? 13 : 18) : 28 }]}>
            {name.length > 14 && small ? initials(name) : name || '?'}
          </Text>
        </>
      )}
      {favorite ? (
        <View style={styles.star}>
          <Ionicons name="star" size={small ? 10 : 14} color="#F59E0B" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  shine: {
    position: 'absolute',
    width: '120%',
    height: '160%',
    top: '-90%',
    left: '-30%',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  name: { fontWeight: '800', textAlign: 'center', paddingHorizontal: 8, letterSpacing: 0.3 },
  star: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 10,
    padding: 2,
  },
});
