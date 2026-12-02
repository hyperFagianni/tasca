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
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BarcodeView } from '@/components/BarcodeView';
import { CardFace } from '@/components/CardFace';
import { t } from '@/lib/i18n';
import { imageUri } from '@/lib/storage';
import { useStore } from '@/lib/store';
import { CARD_RATIO, CATEGORY_ICONS, useTheme } from '@/lib/theme';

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
    return <View style={{ flex: 1, backgroundColor: th.background }} />;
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
    <Pressable onPress={onPress} style={({ pressed }) => [styles.action, { backgroundColor: th.surface, opacity: pressed ? 0.7 : 1 }]}>
      <Ionicons name={icon as any} size={22} color={color ?? th.accent} />
      <Text style={[styles.actionText, { color: th.text }]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: th.background }}>
      <Stack.Screen
        options={{
          title: card.name,
          headerRight: () => (
            <Pressable onPress={() => router.push({ pathname: '/edit', params: { id: card.id } })} hitSlop={10}>
              <Text style={{ color: th.accent, fontSize: 17 }}>{t.edit}</Text>
            </Pressable>
          ),
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ alignItems: 'center', padding: 16, paddingBottom: insets.bottom + 32 }}>
        {/* Codice: sempre su riquadro bianco per la lettura alla cassa */}
        <View style={[styles.codeCard, { width: contentWidth }]}>
          <Text style={styles.storeName} numberOfLines={1}>
            {card.name}
          </Text>
          {card.format !== 'none' ? <BarcodeView code={card.code} format={card.format} maxWidth={contentWidth - 16} /> : null}
          <Pressable onPress={copy} hitSlop={8}>
            <Text style={[styles.code, card.format === 'none' && styles.codeBig]} selectable>
              {card.code}
            </Text>
          </Pressable>
          <Text style={styles.copyHint}>{copied ? t.copied : t.tapToCopy}</Text>
          {card.cardholder ? <Text style={styles.holder}>{card.cardholder}</Text> : null}
        </View>

        <View style={[styles.actions, { width: contentWidth }]}>
          {action(card.favorite ? 'star' : 'star-outline', t.favorite, () => toggleFavorite(card.id), th.star)}
          {action('share-outline', t.share, share)}
          {action('create-outline', t.edit, () => router.push({ pathname: '/edit', params: { id: card.id } }))}
        </View>

        {hasPhotos ? (
          <View style={{ width: contentWidth, marginTop: 8 }}>
            <Pressable onPress={() => card.backImage && card.frontImage && setSide(side === 'front' ? 'back' : 'front')}>
              <View style={[styles.photo, { width: contentWidth, height: contentWidth / CARD_RATIO }]}>
                <Image source={{ uri: imageUri(shownImage) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
              </View>
            </Pressable>
            {card.frontImage && card.backImage ? (
              <View style={styles.segment}>
                {(['front', 'back'] as const).map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => setSide(s)}
                    style={[styles.segBtn, { backgroundColor: side === s ? th.accent : th.surface }]}>
                    <Text style={{ color: side === s ? th.accentText : th.text, fontWeight: '600' }}>
                      {s === 'front' ? t.front : t.back}
                    </Text>
                  </Pressable>
                ))}
              </View>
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
            <View style={[styles.notes, { backgroundColor: th.surface }]}>
              <Text style={{ color: th.text, fontSize: 15, lineHeight: 21 }} selectable>
                {card.notes}
              </Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  codeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  storeName: { color: '#111', fontSize: 20, fontWeight: '800', marginBottom: 8, paddingHorizontal: 12 },
  code: { color: '#111', fontSize: 20, fontWeight: '700', letterSpacing: 2, marginTop: 10, textAlign: 'center', fontVariant: ['tabular-nums'] },
  codeBig: { fontSize: 32, marginVertical: 24 },
  copyHint: { color: '#888', fontSize: 12, marginTop: 4 },
  holder: { color: '#444', fontSize: 14, marginTop: 8 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 16, gap: 10 },
  action: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 14 },
  actionText: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  photo: { borderRadius: 16, overflow: 'hidden', backgroundColor: '#ddd' },
  segment: { flexDirection: 'row', justifyContent: 'center', marginTop: 10, gap: 8 },
  segBtn: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 18 },
  meta: { marginTop: 18 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  metaText: { fontSize: 13, marginLeft: 4 },
  notes: { marginTop: 14, padding: 14, borderRadius: 14 },
});
