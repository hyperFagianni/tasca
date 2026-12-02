import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BarcodeView, useBarcodeFallback } from '@/components/BarcodeView';
import { CardFace } from '@/components/CardFace';
import { AmbientBackground, GlassButton, GlassSurface, PressableScale } from '@/components/glass';
import { Button, Chip, Label } from '@/components/ui';
import { formatLabel, FORMATS, guessFormat, reconcile } from '@/lib/barcode';
import { t } from '@/lib/i18n';
import { askImageSource } from '@/lib/images';
import { scanBus } from '@/lib/scanBus';
import { deleteImage, imageUri, persistImage } from '@/lib/storage';
import { KNOWN_STORES } from '@/lib/stores';
import { useStore } from '@/lib/store';
import { CARD_COLORS, CARD_RATIO, CATEGORY_ICONS, CATEGORY_ORDER, RADIUS, readableOn, TYPE, useTheme } from '@/lib/theme';
import { CategoryId, CodeFormat } from '@/lib/types';

/** Un'immagine nel modulo: o un file già salvato (name) o una foto nuova non ancora salvata (tempUri). */
type ImgState = { name?: string; tempUri?: string } | null;

const VALID_FORMATS = new Set(FORMATS.map((f) => f.id));

export default function Edit() {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ id?: string; code?: string; format?: string; name?: string; color?: string; category?: string }>();
  const { cards, getCard, addCard, updateCard, deleteCard } = useStore();
  const existing = params.id ? getCard(params.id) : undefined;

  const initialFormat = (VALID_FORMATS.has(params.format as CodeFormat) ? params.format : undefined) as CodeFormat | undefined;

  const [name, setName] = useState(existing?.name ?? params.name ?? '');
  const [code, setCode] = useState(existing?.code ?? params.code ?? '');
  const [format, setFormat] = useState<CodeFormat>(existing?.format ?? initialFormat ?? (params.code ? guessFormat(params.code) : 'code128'));
  const [formatTouched, setFormatTouched] = useState(!!existing || !!initialFormat);
  const [color, setColor] = useState(existing?.color ?? (params.color && /^#[0-9a-f]{6}$/i.test(params.color) ? params.color : CARD_COLORS[0]));
  const [colorTouched, setColorTouched] = useState(!!existing || !!params.color);
  const [category, setCategory] = useState<CategoryId>(
    existing?.category ?? (CATEGORY_ORDER.includes(params.category as CategoryId) ? (params.category as CategoryId) : 'other'),
  );
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [cardholder, setCardholder] = useState(existing?.cardholder ?? '');
  const [front, setFront] = useState<ImgState>(existing?.frontImage ? { name: existing.frontImage } : null);
  const [back, setBack] = useState<ImgState>(existing?.backImage ? { name: existing.backImage } : null);
  const [saving, setSaving] = useState(false);
  // Il formato è automatico: la scelta manuale resta nascosta finché l'utente non tocca "Cambia"
  const [showFormats, setShowFormats] = useState(false);

  // Risultato dello scanner aperto da questo modulo
  useEffect(
    () =>
      scanBus.subscribe(({ code: c, format: f }) => {
        setCode(c);
        setFormat(f as CodeFormat);
        setFormatTouched(true);
      }),
    [],
  );

  const suggestions = useMemo(() => {
    const q = name.trim().toLowerCase();
    if (!q || existing) return [];
    return KNOWN_STORES.filter((s) => s.name.toLowerCase().startsWith(q) && s.name.toLowerCase() !== q).slice(0, 5);
  }, [name, existing]);

  const applySuggestion = (s: (typeof KNOWN_STORES)[number]) => {
    setName(s.name);
    if (!colorTouched) setColor(s.color);
    setCategory(s.category);
  };

  const onCodeChange = (v: string) => {
    setCode(v);
    if (!formatTouched) setFormat(guessFormat(v));
  };

  const fallback = useBarcodeFallback(code.trim(), format);
  const imgUri = (s: ImgState) => s?.tempUri ?? imageUri(s?.name);
  const contentWidth = Math.min(width, 600) - 32;

  const save = async () => {
    if (!name.trim()) return Alert.alert(t.nameRequired);
    if (!code.trim()) return Alert.alert(t.codeRequired);
    // Stesso numero già salvato in un'altra carta (ignora spazi e maiuscole)
    const norm = (v: string) => v.replace(/\s+/g, '').toLowerCase();
    const dups = cards.filter((c) => c.id !== existing?.id && norm(c.code) === norm(code));
    if (dups.length) {
      return Alert.alert(t.duplicateTitle, t.duplicateText(dups.map((c) => c.name).join(', ')), [
        { text: t.cancel, style: 'cancel' },
        { text: t.saveAnyway, onPress: () => doSave() },
      ]);
    }
    return doSave();
  };

  const doSave = async () => {
    setSaving(true);
    try {
      const resolve = async (state: ImgState, old: string | undefined, side: string) => {
        if (state?.tempUri) {
          const n = await persistImage(state.tempUri, side);
          if (old) deleteImage(old);
          return n;
        }
        if (!state && old) deleteImage(old);
        return state?.name;
      };
      const frontImage = await resolve(front, existing?.frontImage, 'front');
      const backImage = await resolve(back, existing?.backImage, 'back');
      const data = {
        name: name.trim(),
        code: code.trim(),
        format: reconcile(format, code.trim()),
        color,
        category,
        notes: notes.trim() || undefined,
        cardholder: cardholder.trim() || undefined,
        frontImage,
        backImage,
      };
      if (existing) updateCard(existing.id, data);
      else addCard(data);
      router.back();
    } catch (e: any) {
      Alert.alert(t.error, String(e?.message ?? e));
    } finally {
      setSaving(false);
    }
  };

  const remove = () =>
    Alert.alert(t.deleteConfirmTitle, t.deleteConfirmText, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.delete,
        style: 'destructive',
        onPress: () => {
          if (!existing) return;
          deleteCard(existing.id);
          router.dismissTo('/');
        },
      },
    ]);

  const photoSlot = (label: string, state: ImgState, set: (s: ImgState) => void) => {
    const uri = imgUri(state);
    const w = (contentWidth - 32 - 12) / 2;
    return (
      <PressableScale
        onPress={() => askImageSource((u) => set({ tempUri: u }), state ? () => set(null) : undefined)}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={{ width: w }}>
        <View style={[styles.photo, { width: w, height: w / CARD_RATIO, backgroundColor: th.inputFill }]}>
          {uri ? (
            <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <Ionicons name="camera-outline" size={26} color={th.textSecondary} />
          )}
        </View>
        <Text style={[TYPE.caption, { color: th.textSecondary, textAlign: 'center', marginTop: 6 }]}>{label}</Text>
      </PressableScale>
    );
  };

  const input = [styles.input, { backgroundColor: th.inputFill, color: th.text }];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AmbientBackground />
      <Stack.Screen
        options={{
          title: existing ? t.editCard : t.newCard,
          headerLeft: () => (
            <Pressable onPress={() => router.back()} hitSlop={10}>
              <Text style={{ color: th.text, fontSize: 17 }}>{t.cancel}</Text>
            </Pressable>
          ),
          headerRight: () => (
            <Pressable onPress={save} disabled={saving} hitSlop={10}>
              <Text style={{ color: th.accent, fontSize: 17, fontWeight: '700' }}>{t.save}</Text>
            </Pressable>
          ),
        }}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40, alignSelf: 'center', width: Math.min(width, 600) }}
        keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center', marginTop: 4, marginBottom: 24 }}>
          <CardFace name={name || t.storeName} color={color} imageUri={imgUri(front)} width={Math.min(contentWidth, 280)} />
        </View>

        {/* Nome e numero */}
        <GlassSurface radius={RADIUS.panel} style={styles.panel}>
          <Label>{t.storeName}</Label>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t.storeNamePlaceholder}
            placeholderTextColor={th.textTertiary}
            style={input}
            autoCapitalize="words"
            returnKeyType="next"
          />
          {suggestions.length ? (
            <View style={[styles.row, { marginTop: -6, marginBottom: 6 }]}>
              {suggestions.map((s) => (
                <Chip key={s.name} label={s.name} onPress={() => applySuggestion(s)} />
              ))}
            </View>
          ) : null}

          <Label>{t.cardNumber}</Label>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput
              value={code}
              onChangeText={onCodeChange}
              placeholder={t.cardNumberPlaceholder}
              placeholderTextColor={th.textTertiary}
              style={[input, { flex: 1, marginBottom: 0, fontVariant: ['tabular-nums'] }]}
              autoCapitalize="characters"
              autoCorrect={false}
            />
            <GlassButton
              onPress={() => router.push({ pathname: '/scan', params: { mode: 'pick' } })}
              accessibilityLabel={t.scan}
              icon="scan-outline"
              iconSize={22}
              size={48}
              variant="tinted"
              style={{ marginLeft: 10 }}
            />
          </View>

          {code.trim() ? (
            <View style={{ marginTop: 14, alignItems: 'center' }}>
              <View style={styles.barcodeBox}>
                <BarcodeView code={code.trim()} format={format} maxWidth={Math.min(contentWidth - 32, 360)} />
              </View>
              {fallback ? <Text style={[styles.warn]}>{t.fallbackWarning}</Text> : null}
            </View>
          ) : null}

          {code.trim() ? (
            <View style={styles.formatRow}>
              <Text style={[TYPE.footnote, { color: th.textSecondary, flexShrink: 1 }]}>
                {t.format}: <Text style={{ color: th.text, fontWeight: '600' }}>{formatLabel(reconcile(format, code.trim()))}</Text>
                {showFormats ? '' : ` · ${t.formatAuto}`}
              </Text>
              {!showFormats ? (
                <Pressable onPress={() => setShowFormats(true)} hitSlop={8}>
                  <Text style={[TYPE.footnote, { color: th.accent, fontWeight: '600', marginLeft: 12 }]}>{t.formatChange}</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
          {showFormats ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginTop: 10, marginHorizontal: -16 }}
              contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 4 }}>
              {FORMATS.map((f) => (
                <Chip
                  key={f.id}
                  label={f.id === 'none' ? '123' : f.label}
                  selected={format === f.id}
                  onPress={() => {
                    setFormat(f.id);
                    setFormatTouched(true);
                  }}
                />
              ))}
            </ScrollView>
          ) : null}
        </GlassSurface>

        {/* Aspetto */}
        <GlassSurface radius={RADIUS.panel} style={styles.panel}>
          <Label>{t.color}</Label>
          <View style={[styles.row, { marginBottom: 8 }]}>
            {CARD_COLORS.map((c) => {
              const on = color === c;
              return (
                <PressableScale
                  key={c}
                  scaleTo={0.88}
                  onPress={() => {
                    setColor(c);
                    setColorTouched(true);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={c}
                  style={[
                    styles.swatch,
                    { backgroundColor: c, boxShadow: on ? `0px 0px 0px 3px ${th.glassFillStrong}, 0px 0px 0px 5px ${c}` : th.shadowSm },
                  ]}>
                  {on ? <Ionicons name="checkmark" size={18} color={readableOn(c)} /> : null}
                </PressableScale>
              );
            })}
          </View>

          <Label>{t.category}</Label>
          <View style={styles.row}>
            {CATEGORY_ORDER.map((c) => (
              <Chip key={c} label={t.categories[c]} icon={CATEGORY_ICONS[c]} selected={category === c} onPress={() => setCategory(c)} />
            ))}
          </View>
        </GlassSurface>

        {/* Foto */}
        <GlassSurface radius={RADIUS.panel} style={styles.panel}>
          <Label>{t.photos}</Label>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            {photoSlot(t.front, front, setFront)}
            {photoSlot(t.back, back, setBack)}
          </View>
        </GlassSurface>

        {/* Dettagli */}
        <GlassSurface radius={RADIUS.panel} style={styles.panel}>
          <Label>{t.cardholder}</Label>
          <TextInput value={cardholder} onChangeText={setCardholder} style={input} placeholderTextColor={th.textTertiary} autoCapitalize="words" />

          <Label>{t.notes}</Label>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder={t.notesPlaceholder}
            placeholderTextColor={th.textTertiary}
            style={[input, { minHeight: 96, textAlignVertical: 'top', marginBottom: 0 }]}
            multiline
          />
        </GlassSurface>

        <Button title={t.save} icon="checkmark" onPress={save} disabled={saving} style={{ marginTop: 6 }} />
        {existing ? <Button title={t.delete} icon="trash-outline" variant="danger" onPress={remove} style={{ marginTop: 12 }} /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  panel: { padding: 16, paddingTop: 14, marginBottom: 16 },
  input: {
    borderRadius: RADIUS.input,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    paddingVertical: 13,
    ...TYPE.body,
    fontSize: 17,
    marginBottom: 16,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  formatRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  barcodeBox: { borderRadius: 16, borderCurve: 'continuous', boxShadow: '0px 1px 2px rgba(0,0,0,0.06), 0px 6px 18px rgba(0,0,0,0.10)' },
  swatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginRight: 11,
    marginBottom: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: { borderRadius: 16, borderCurve: 'continuous', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  warn: { color: '#B45309', fontSize: 13, textAlign: 'center', marginTop: 8, paddingHorizontal: 12 },
});
