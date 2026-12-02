import { Ionicons } from '@expo/vector-icons';
import * as Brightness from 'expo-brightness';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useKeepAwake } from 'expo-keep-awake';
import * as Linking from 'expo-linking';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, ScrollView, Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BarcodeView } from '@/components/BarcodeView';
import { CardFace } from '@/components/CardFace';
import { AmbientBackground, GlassSurface, PressableScale } from '@/components/glass';
import { t } from '@/lib/i18n';
import { imageUri } from '@/lib/storage';
import { useStore } from '@/lib/store';
import { CARD_RATIO, CATEGORY_ICONS, RADIUS, TYPE, useTheme } from '@/lib/theme';

/** Alza la luminosità mentre la schermata è visibile e la ripristina all'uscita. */
function useMaxBrightness(enabled: boolean) {
  const previous = useRef<number | null>(null);

  const raise = useCallback(async () => {
    try {
      if (previous.current === null) previous.current = await Brightness.getBrightnessAsync();
      await Brightness.setBrightnessAsync(1);
    } catch {
      // dispositivo senza supporto: ignora
    }
  }, []);

  const restore = useCallback(async () => {
    try {
      if (Platform.OS === 'android') await Brightness.restoreSystemBrightnessAsync();
      else if (previous.current !== null) await Brightness.setBrightnessAsync(previous.current);
    } catch {
      // ignora
    }
    previous.current = null;
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      raise();
      const sub = AppState.addEventListener('change', (s) => {
        if (s === 'active') raise();
        else restore();
      });
      return () => {
        sub.remove();
        restore();
      };
    }, [enabled, raise, restore]),
  );
}

export default function CardDetail() {
  useKeepAwake();
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getCard, markUsed, toggleFavorite, settings } = useStore();
  const card = getCard(id);
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [copied, setCopied] = useState(false);

  useMaxBrightness(settings.maxBrightness);

  useEffect(() => {
    if (id) markUsed(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!card) {
    return (
      <View style={{ flex: 1 }}>
        <AmbientBackground />
      </View>
    );
  }

  const contentWidth = Math.min(width, 520) - 32;
  const hasPhotos = !!(card.frontImage || card.backImage);
  const shownImage = side === 'back' && card.backImage ? card.backImage : card.frontImage;

  const copy = async () => {
    await Clipboard.setStringAsync(card.code);
    if (settings.haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const share = () => {
    const link = Linking.createURL('add', {
      queryParams: { name: card.name, code: card.code, format: card.format, color: card.color, category: card.category },
    });
    Share.share({ message: t.shareMessage(card.name, card.code, link) });
  };

  const action = (icon: string, label: string, onPress: () => void, color?: string) => (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ flex: 1 }}>
      <GlassSurface radius={20} style={styles.action}>
        <Ionicons name={icon as any} size={22} color={color ?? th.accent} />
        <Text style={[TYPE.caption, { color: th.text, marginTop: 5 }]}>{label}</Text>
      </GlassSurface>
    </PressableScale>
  );

  return (
    <View style={{ flex: 1 }}>
      <AmbientBackground />
      <Stack.Screen options={{ title: card.name }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ alignItems: 'center', padding: 16, paddingBottom: insets.bottom + 32 }}>
        {/* Codice: riquadro BIANCO PURO (massimo contrasto per il lettore della cassa) in una cornice di vetro.
            Compare con una semplice dissolvenza, senza rimbalzo. */}
        <Animated.View entering={FadeIn.duration(180)}>
          <GlassSurface radius={RADIUS.code + 8} elevation="lg" style={[styles.codeFrame, { width: contentWidth }]}>
            <View style={styles.codeCard}>
              <View style={styles.codeHeader}>
                <View style={[styles.dot, { backgroundColor: card.color }]} />
                <Text style={styles.storeName} numberOfLines={1}>
                  {card.name}
                </Text>
              </View>
              {card.format !== 'none' ? <BarcodeView code={card.code} format={card.format} maxWidth={contentWidth - 20} /> : null}
              <Pressable onPress={copy} hitSlop={8}>
                <Text style={[styles.code, card.format === 'none' && styles.codeBig]} selectable>
                  {card.code}
                </Text>
              </Pressable>
              <View style={styles.copyRow}>
                <Ionicons name={copied ? 'checkmark-circle' : 'copy-outline'} size={13} color={copied ? '#16A34A' : '#8E8E93'} />
                <Text style={[styles.copyHint, copied && { color: '#16A34A' }]}>{copied ? t.copied : t.tapToCopy}</Text>
              </View>
              {card.cardholder ? <Text style={styles.holder}>{card.cardholder}</Text> : null}
            </View>
          </GlassSurface>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(260)} style={[styles.actions, { width: contentWidth }]}>
          {action(card.favorite ? 'star' : 'star-outline', t.favorite, () => toggleFavorite(card.id), th.star)}
          {action('share-outline', t.share, share)}
          {action('create-outline', t.edit, () => router.push({ pathname: '/edit', params: { id: card.id } }))}
        </Animated.View>

        {hasPhotos ? (
          <View style={{ width: contentWidth, marginTop: 8 }}>
            <Pressable onPress={() => card.backImage && card.frontImage && setSide(side === 'front' ? 'back' : 'front')}>
              <View style={{ width: contentWidth, height: contentWidth / CARD_RATIO, borderRadius: 22, borderCurve: 'continuous', boxShadow: th.shadowLg }}>
                <View style={[styles.photo, StyleSheet.absoluteFill]}>
                  <Image source={{ uri: imageUri(shownImage) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
                </View>
              </View>
            </Pressable>
            {card.frontImage && card.backImage ? (
              <GlassSurface radius={18} style={styles.segment}>
                {(['front', 'back'] as const).map((sd) => (
                  <Pressable
                    key={sd}
                    onPress={() => setSide(sd)}
                    style={[styles.segBtn, side === sd && { backgroundColor: th.accent, boxShadow: th.shadowAccent }]}>
                    <Text style={[TYPE.caption, { fontSize: 13, color: side === sd ? th.accentText : th.text }]}>
                      {sd === 'front' ? t.front : t.back}
                    </Text>
                  </Pressable>
                ))}
              </GlassSurface>
            ) : null}
          </View>
        ) : (
          <CardFace name={card.name} color={card.color} width={Math.min(contentWidth, 260)} style={{ marginTop: 8 }} />
        )}

        <View style={[styles.meta, { width: contentWidth }]}>
          <View style={styles.metaRow}>
            <Ionicons name={CATEGORY_ICONS[card.category] as any} size={16} color={th.textSecondary} />
            <Text style={[styles.metaText, { color: th.textSecondary }]}>{t.categories[card.category]}</Text>
            <Text style={[styles.metaText, { color: th.textSecondary }]}> · {t.usedTimes(card.usageCount)}</Text>
          </View>
          {card.notes ? (
            <GlassSurface radius={RADIUS.panel} style={styles.notes}>
              <Text style={[TYPE.body, { color: th.text, lineHeight: 22 }]} selectable>
                {card.notes}
              </Text>
            </GlassSurface>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  codeFrame: { padding: 8 },
  codeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.code,
    borderCurve: 'continuous',
    paddingTop: 16,
    paddingBottom: 18,
    paddingHorizontal: 2,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  codeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, paddingHorizontal: 16, maxWidth: '100%' },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  storeName: { color: '#0B0B0F', fontSize: 19, fontWeight: '700', letterSpacing: -0.3, flexShrink: 1 },
  code: {
    color: '#0B0B0F',
    fontSize: 21,
    fontWeight: '600',
    letterSpacing: 2.5,
    marginTop: 8,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  codeBig: { fontSize: 32, marginVertical: 24 },
  copyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  copyHint: { color: '#8E8E93', fontSize: 12, fontWeight: '500' },
  holder: { color: '#3A3A3C', fontSize: 14, fontWeight: '500', marginTop: 8 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 18, gap: 12 },
  action: { alignItems: 'center', paddingVertical: 14 },
  photo: { borderRadius: 22, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: '#ddd' },
  segment: { flexDirection: 'row', alignSelf: 'center', marginTop: 14, padding: 3 },
  segBtn: { paddingHorizontal: 20, paddingVertical: 7, borderRadius: 15, borderCurve: 'continuous' },
  meta: { marginTop: 20 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  metaText: { ...TYPE.footnote, marginLeft: 4 },
  notes: { marginTop: 14, padding: 16 },
});
