import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CardFace } from '@/components/CardFace';
import { AmbientBackground, GlassButton, GlassSurface, PressableScale } from '@/components/glass';
import { Button, Chip } from '@/components/ui';
import { t } from '@/lib/i18n';
import { imageUri } from '@/lib/storage';
import { sortCards, useStore } from '@/lib/store';
import { CATEGORY_ICONS, CATEGORY_ORDER, MOTION, TYPE, useTheme } from '@/lib/theme';
import { CategoryId, LoyaltyCard, SortMode } from '@/lib/types';

const COLUMNS = 3;
const H_PAD = 16;
const GAP = 14;
// Su iOS 26+ la barra di ricerca sta in basso: il pulsante + va sopra di essa
const BOTTOM_SEARCH = Platform.OS === 'ios' && parseInt(String(Platform.Version), 10) >= 26;

type Filter = 'all' | 'fav' | CategoryId;

export default function Home() {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { cards, settings, updateSettings, toggleFavorite, deleteCard } = useStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const tileWidth = Math.floor((width - H_PAD * 2 - GAP * (COLUMNS - 1)) / COLUMNS);

  const usedCategories = useMemo(
    () => CATEGORY_ORDER.filter((c) => cards.some((card) => card.category === c)),
    [cards],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = cards;
    if (filter === 'fav') list = list.filter((c) => c.favorite);
    else if (filter !== 'all') list = list.filter((c) => c.category === filter);
    if (q) list = list.filter((c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || (c.notes ?? '').toLowerCase().includes(q));
    return sortCards(list, settings.sortMode);
  }, [cards, query, filter, settings.sortMode]);

  const openCard = (card: LoyaltyCard) => {
    if (settings.haptics) Haptics.selectionAsync().catch(() => {});
    router.push({ pathname: '/card/[id]', params: { id: card.id } });
  };

  const cardMenu = (card: LoyaltyCard) => {
    if (settings.haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    Alert.alert(card.name, undefined, [
      { text: card.favorite ? t.removeFavorite : t.addFavorite, onPress: () => toggleFavorite(card.id) },
      { text: t.edit, onPress: () => router.push({ pathname: '/edit', params: { id: card.id } }) },
      {
        text: t.delete,
        style: 'destructive',
        onPress: () =>
          Alert.alert(t.deleteConfirmTitle, t.deleteConfirmText, [
            { text: t.cancel, style: 'cancel' },
            { text: t.delete, style: 'destructive', onPress: () => deleteCard(card.id) },
          ]),
      },
      { text: t.cancel, style: 'cancel' },
    ]);
  };

  const sortModes: { id: SortMode; label: string }[] = [
    { id: 'smart', label: t.sortSmart },
    { id: 'name', label: t.sortName },
    { id: 'recent', label: t.sortRecent },
  ];

  const header = (
    <View style={{ paddingTop: 8 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: H_PAD, paddingVertical: 6 }}>
        <Chip label={t.all} selected={filter === 'all'} onPress={() => setFilter('all')} />
        {cards.some((c) => c.favorite) ? (
          <Chip label={t.favorites} icon="star" selected={filter === 'fav'} onPress={() => setFilter('fav')} />
        ) : null}
        {usedCategories.map((c) => (
          <Chip
            key={c}
            label={t.categories[c]}
            icon={CATEGORY_ICONS[c]}
            selected={filter === c}
            onPress={() => setFilter(filter === c ? 'all' : c)}
          />
        ))}
      </ScrollView>
      <View style={[styles.sortRow, { paddingHorizontal: H_PAD }]}>
        <Text style={[TYPE.footnote, { color: th.textSecondary, fontWeight: '500' }]}>{t.cardsCount(visible.length)}</Text>
        <GlassSurface radius={16} style={styles.segment}>
          {sortModes.map((m) => {
            const on = settings.sortMode === m.id;
            return (
              <Pressable
                key={m.id}
                onPress={() => updateSettings({ sortMode: m.id })}
                hitSlop={4}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                style={[styles.segBtn, on && { backgroundColor: th.accent, boxShadow: th.shadowAccent }]}>
                <Text style={[TYPE.caption, { color: on ? th.accentText : th.textSecondary }]}>{m.label}</Text>
              </Pressable>
            );
          })}
        </GlassSurface>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <AmbientBackground />
      <Stack.Screen
        options={{
          // Nessun titolo visibile nella Home (resta 'Tasca' come testo del tasto indietro)
          headerTitle: '',
          headerRight: () => (
            <Pressable onPress={() => router.push('/settings')} hitSlop={10} accessibilityLabel={t.settings}>
              <Ionicons name="settings-outline" size={22} color={th.text} />
            </Pressable>
          ),
          headerSearchBarOptions: cards.length
            ? {
                placeholder: t.searchPlaceholder,
                onChangeText: (e) => setQuery(e.nativeEvent.text),
                hideWhenScrolling: true,
              }
            : undefined,
        }}
      />

      {cards.length === 0 ? (
        <Animated.View entering={FadeIn.duration(MOTION.fade)} style={styles.empty}>
          <GlassSurface radius={56} elevation="lg" style={styles.emptyIcon}>
            <Ionicons name="wallet-outline" size={52} color={th.accent} />
          </GlassSurface>
          <Text style={[styles.emptyTitle, { color: th.text }]}>{t.emptyTitle}</Text>
          <Text style={[styles.emptyText, { color: th.textSecondary }]}>{t.emptyText}</Text>
          <Button title={t.addFirstCard} icon="scan-outline" onPress={() => router.push('/scan')} style={{ marginTop: 28 }} />
        </Animated.View>
      ) : (
        <FlatList
          contentInsetAdjustmentBehavior="automatic"
          data={visible}
          keyExtractor={(c) => c.id}
          numColumns={COLUMNS}
          ListHeaderComponent={header}
          ListEmptyComponent={<Text style={[styles.noResults, { color: th.textSecondary }]}>{t.noResults}</Text>}
          columnWrapperStyle={{ paddingHorizontal: H_PAD, gap: GAP }}
          contentContainerStyle={{ paddingBottom: insets.bottom + (BOTTOM_SEARCH ? 150 : 100) }}
          renderItem={({ item }) => (
            <PressableScale
              onPress={() => openCard(item)}
              onLongPress={() => cardMenu(item)}
              accessibilityRole="button"
              accessibilityLabel={item.name}
              style={{ width: tileWidth, marginBottom: 20 }}>
              <CardFace
                name={item.name}
                color={item.color}
                imageUri={imageUri(item.frontImage)}
                width={tileWidth}
                favorite={item.favorite}
              />
              <Text numberOfLines={1} style={[styles.tileName, { color: th.text }]}>
                {item.name}
              </Text>
            </PressableScale>
          )}
        />
      )}

      {cards.length > 0 ? (
        <GlassButton
          onPress={() => router.push('/scan')}
          accessibilityLabel={t.scanTitle}
          icon="add"
          iconSize={32}
          size={62}
          variant="tinted"
          style={[styles.fab, { bottom: insets.bottom + (BOTTOM_SEARCH ? 72 : 24) }]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sortRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, marginBottom: 18 },
  segment: { flexDirection: 'row', padding: 3 },
  segBtn: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 13, borderCurve: 'continuous' },
  tileName: { ...TYPE.caption, fontSize: 12.5, marginTop: 8, textAlign: 'center', paddingHorizontal: 2 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyIcon: { width: 112, height: 112, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  emptyTitle: { ...TYPE.title, fontSize: 24, marginBottom: 8, textAlign: 'center' },
  emptyText: { ...TYPE.body, textAlign: 'center', lineHeight: 22 },
  noResults: { ...TYPE.callout, textAlign: 'center', marginTop: 40 },
  fab: { position: 'absolute', right: 22 },
});
