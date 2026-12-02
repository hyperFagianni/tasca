import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmbientBackground } from '@/components/glass';
import { Section } from '@/components/ui';
import { exportBackup, pickBackup } from '@/lib/backup';
import { t } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { TYPE, useTheme } from '@/lib/theme';

export default function Settings() {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const { cards, settings, updateSettings, importCards } = useStore();
  const [busy, setBusy] = useState(false);

  const doExport = async () => {
    setBusy(true);
    try {
      await exportBackup(cards);
    } catch {
      Alert.alert(t.error, t.exportError);
    } finally {
      setBusy(false);
    }
  };

  const doImport = async () => {
    setBusy(true);
    try {
      const imported = await pickBackup();
      if (imported) Alert.alert(t.done, t.importDone(importCards(imported)));
    } catch {
      Alert.alert(t.error, t.importInvalid);
    } finally {
      setBusy(false);
    }
  };

  const toggleRow = (title: string, hint: string, value: boolean, onChange: (v: boolean) => void, last = false) => (
    <View style={[styles.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: th.border }]}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={[styles.rowTitle, { color: th.text }]}>{title}</Text>
        <Text style={[styles.rowHint, { color: th.textSecondary }]}>{hint}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: th.accent }} />
    </View>
  );

  const actionRow = (icon: string, title: string, hint: string, onPress: () => void, last = false) => (
    <Pressable
      onPress={onPress}
      disabled={busy}
      style={({ pressed }) => [
        styles.row,
        { opacity: pressed ? 0.6 : 1 },
        !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: th.border },
      ]}>
      <View style={[styles.iconTile, { backgroundColor: th.accent }]}>
        <Ionicons name={icon as any} size={17} color={th.accentText} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, { color: th.text }]}>{title}</Text>
        <Text style={[styles.rowHint, { color: th.textSecondary }]}>{hint}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={th.textSecondary} />
    </Pressable>
  );

  return (
    <View style={{ flex: 1 }}>
      <AmbientBackground />
    <ScrollView
      contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 32 }}
      contentInsetAdjustmentBehavior="automatic">
      <Section title={t.display}>
        {toggleRow(t.maxBrightness, t.maxBrightnessHint, settings.maxBrightness, (v) => updateSettings({ maxBrightness: v }))}
        {toggleRow(t.haptics, t.hapticsHint, settings.haptics, (v) => updateSettings({ haptics: v }), true)}
      </Section>

      <Section title={t.backupSection} footer={Platform.OS === 'ios' ? t.autoBackupInfoIos : t.autoBackupInfoAndroid}>
        {actionRow('share-outline', t.exportBackup, t.exportBackupHint, doExport)}
        {actionRow('download-outline', t.importBackup, t.importBackupHint, doImport, true)}
      </Section>
      {busy ? <ActivityIndicator style={{ marginBottom: 16 }} /> : null}

      <Section title={t.about} footer={t.privacyText}>
        <View style={[styles.row, { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: th.border }]}>
          <Text style={[styles.rowTitle, { color: th.text, flex: 1 }]}>{t.version}</Text>
          <Text style={{ color: th.textSecondary }}>{Constants.expoConfig?.version ?? '-'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={[styles.rowTitle, { color: th.text, flex: 1 }]}>{t.appName}</Text>
          <Text style={{ color: th.textSecondary }}>{t.cardsCount(cards.length)}</Text>
        </View>
      </Section>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  rowTitle: { ...TYPE.body, fontWeight: '600' },
  rowHint: { ...TYPE.footnote, marginTop: 2, lineHeight: 18 },
  iconTile: { width: 30, height: 30, borderRadius: 8, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
});
