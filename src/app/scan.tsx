import { Ionicons } from '@expo/vector-icons';
import { BarcodeScanningResult, BarcodeType, CameraView, scanFromURLAsync, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import { normalizeScannedType } from '@/lib/barcode';
import { t } from '@/lib/i18n';
import { pickImage } from '@/lib/images';
import { scanBus } from '@/lib/scanBus';
import { useStore } from '@/lib/store';

const TYPES: BarcodeType[] = [
  'qr', 'ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'code93', 'itf14', 'codabar', 'pdf417', 'aztec', 'datamatrix',
];

/**
 * Scanner.
 *  - default: dopo la lettura apre il modulo "Nuova carta" con codice e formato
 *  - mode=pick: chiamato dal modulo di modifica, restituisce il codice tramite scanBus e torna indietro
 */
export default function Scan() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ mode?: string }>();
  const { settings } = useStore();
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const handled = useRef(false);

  const finish = (code: string, rawType: string | undefined) => {
    if (handled.current || !code) return;
    handled.current = true;
    if (settings.haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const format = normalizeScannedType(rawType, code);
    if (params.mode === 'pick') {
      scanBus.emit({ code, format });
      router.back();
      return;
    }
    router.replace({ pathname: '/edit', params: { code, format } });
  };

  const onScanned = (r: BarcodeScanningResult) => finish(r.data, String(r.type));

  const fromPhoto = async () => {
    const uri = await pickImage('library');
    if (!uri) return;
    try {
      const results = await scanFromURLAsync(uri, TYPES);
      if (results.length) finish(results[0].data, String(results[0].type));
      else Alert.alert(t.noCodeInPhoto);
    } catch {
      Alert.alert(t.noCodeInPhoto);
    }
  };

  const manual = () => (params.mode === 'pick' ? router.back() : router.replace('/edit'));

  if (!permission) return <View style={styles.black} />;

  if (!permission.granted) {
    return (
      <View style={[styles.black, styles.center, { padding: 32 }]}>
        <Ionicons name="camera-outline" size={64} color="#fff" />
        <Text style={styles.permTitle}>{t.cameraPermissionTitle}</Text>
        <Text style={styles.permText}>{t.cameraPermissionText}</Text>
        {permission.canAskAgain ? (
          <Button title={t.allowCamera} onPress={requestPermission} style={{ marginTop: 24, alignSelf: 'stretch' }} />
        ) : (
          <Button title={t.openSettings} onPress={() => Linking.openSettings()} style={{ marginTop: 24, alignSelf: 'stretch' }} />
        )}
        <Button title={t.manualEntry} variant="secondary" onPress={manual} style={{ marginTop: 12, alignSelf: 'stretch' }} />
        <Pressable onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: '#aaa', fontSize: 16 }}>{t.cancel}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.black}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: TYPES }}
        onBarcodeScanned={onScanned}
      />

      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.roundBtn} accessibilityLabel={t.cancel}>
          <Ionicons name="close" size={26} color="#fff" />
        </Pressable>
        <Text style={styles.title}>{t.scanTitle}</Text>
        <Pressable onPress={() => setTorch((v) => !v)} hitSlop={12} style={styles.roundBtn} accessibilityLabel={t.torch}>
          <Ionicons name={torch ? 'flashlight' : 'flashlight-outline'} size={22} color="#fff" />
        </Pressable>
      </View>

      <View style={styles.center} pointerEvents="none">
        <View style={styles.frame} />
        <Text style={styles.hint}>{t.scanHint}</Text>
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 20 }]}>
        <Pressable onPress={fromPhoto} style={styles.bottomBtn}>
          <Ionicons name="image-outline" size={22} color="#fff" />
          <Text style={styles.bottomText}>{t.fromPhoto}</Text>
        </Pressable>
        <Pressable onPress={manual} style={styles.bottomBtn}>
          <Ionicons name="keypad-outline" size={22} color="#fff" />
          <Text style={styles.bottomText}>{t.manualEntry}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  black: { flex: 1, backgroundColor: '#000' },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  top: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  title: { color: '#fff', fontSize: 17, fontWeight: '700' },
  roundBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  frame: { width: '78%', aspectRatio: 1.586, borderRadius: 18, borderWidth: 3, borderColor: 'rgba(255,255,255,0.9)' },
  hint: { color: '#fff', marginTop: 18, fontSize: 15, textAlign: 'center', paddingHorizontal: 40, textShadowColor: '#000', textShadowRadius: 6 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', justifyContent: 'space-evenly' },
  bottomBtn: { alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 16, minWidth: 130 },
  bottomText: { color: '#fff', marginTop: 4, fontSize: 14, fontWeight: '600' },
  permTitle: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 16 },
  permText: { color: '#ccc', fontSize: 15, textAlign: 'center', marginTop: 8, lineHeight: 21 },
});
