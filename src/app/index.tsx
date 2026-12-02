import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, FlatList, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CardFace } from '@/components/CardFace';
import { Button, Chip } from '@/components/ui';
import { t } from '@/lib/i18n';
import { imageUri } from '@/lib/storage';
import { sortCards, useStore } from '@/lib/store';
import { CATEGORY_ICONS, CATEGORY_ORDER, useTheme } from '@/lib/theme';
import { CategoryId, LoyaltyCard, SortMode } from '@/lib/types';

const COLUMNS = 3;
const H_PAD = 16;
const GAP = 12;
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
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: H_PAD }}>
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
        <Text style={{ color: th.textSecondary, fontSize: 13 }}>{t.cardsCount(visible.length)}</Text>
        <View style={{ flexDirection: 'row' }}>
          {sortModes.map((m) => (
            <Pressable key={m.id} onPress={() => updateSettings({ sortMode: m.id })} hitSlop={6}>
              <Text
                style={{
                  marginLeft: 14,
                  fontSize: 13,
                  fontWeight: settings.sortMode === m.id ? '800' : '500',
                  color: settings.sortMode === m.id ? th.accent : th.textSecondary,
                }}>
                {m.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: th.background }}>
      <Stack.Screen
        options={{
          // Nessun titolo visibile nella Home (resta 'Tasca' come testo del tasto indietro)
          headerTitle: '',
          headerRight: () => (
            <Pressable onPress={() => router.push('/settings')} hitSlop={10} accessibilityLabel={t.settings}>
              <Ionicons name="settings-outline" size={24} color={th.accent} />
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
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: th.surfaceAlt }]}>
            <Ionicons name="wallet-outline" size={56} color={th.accent} />
          </View>
          <Text style={[styles.emptyTitle, { color: th.text }]}>{t.emptyTitle}</Text>
          <Text style={[styles.emptyText, { color: th.textSecondary }]}>{t.emptyText}</Text>
          <Button title={t.addFirstCard} icon="scan-outline" onPress={() => router.push('/scan')} style={{ marginTop: 24 }} />
        </View>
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
            <Pressable
              onPress={() => openCard(item)}
              onLongPress={() => cardMenu(item)}
              style={({ pressed }) => [{ width: tileWidth, marginBottom: 18, transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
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
            </Pressable>
          )}
        />
      )}

      {cards.length > 0 ? (
        <Pressable
          onPress={() => router.push('/scan')}
          accessibilityLabel={t.scanTitle}
          style={({ pressed }) => [
            styles.fab,
            { backgroundColor: th.accent, bottom: insets.bottom + (BOTTOM_SEARCH ? 72 : 24), opacity: pressed ? 0.85 : 1 },
          ]}>
          <Ionicons name="add" size={32} color={th.accentText} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sortRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, marginBottom: 14 },
  tileName: { fontSize: 13, fontWeight: '600', marginTop: 6, textAlign: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyIcon: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 22, fontWeight: '800', marginBottom: 8, textAlign: 'center' },
  emptyText: { fontSize: 16, textAlign: 'center', lineHeight: 22 },
  noResults: { textAlign: 'center', marginTop: 40, fontSize: 15 },
  fab: {
    position: 'absolute',
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
