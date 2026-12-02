import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, LayoutChangeEvent, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassButton, GlassSurface, PressableScale } from '@/components/glass';
import { Button } from '@/components/ui';
import { t } from '@/lib/i18n';
import { photoBus } from '@/lib/photoBus';
import { useStore } from '@/lib/store';
import { CARD_RATIO } from '@/lib/theme';

const SIDE = 20; // margine laterale del riquadro (pt)
const SHADE = 'rgba(0,0,0,0.55)';

/**
 * Foto della carta: fotocamera con il contorno di una tessera (proporzioni ID-1).
 * Dopo lo scatto ritaglia la foto esattamente al riquadro, così resta solo la carta senza lo sfondo.
 */
export default function Photo() {
  const insets = useSafeAreaInsets();
  const { settings } = useStore();
  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const [view, setView] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) requestPermission();
  }, [permission, requestPermission]);

  // Riquadro della carta, centrato (leggermente più in alto per lasciare spazio al pulsante)
  const fw = Math.max(0, view.w - SIDE * 2);
  const fh = fw / CARD_RATIO;
  const fx = SIDE;
  const fy = Math.max(insets.top + 80, (view.h - fh) / 2 - 40);

  const close = () => {
    photoBus.cancel();
    router.back();
  };

  const shoot = async () => {
    if (!camera.current || busy || !ready) return;
    setBusy(true);
    try {
      if (settings.haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      const pic = await camera.current.takePictureAsync({ quality: 0.9 });
      // L'anteprima riempie lo schermo ("cover"): calcola quale parte della foto corrisponde al riquadro
      const scale = Math.max(view.w / pic.width, view.h / pic.height);
      const offX = (view.w - pic.width * scale) / 2;
      const offY = (view.h - pic.height * scale) / 2;
      const originX = Math.max(0, Math.round((fx - offX) / scale));
      const originY = Math.max(0, Math.round((fy - offY) / scale));
      const width = Math.min(pic.width - originX, Math.round(fw / scale));
      const height = Math.min(pic.height - originY, Math.round(fh / scale));
      const ref = await ImageManipulator.manipulate(pic.uri)
        .crop({ originX, originY, width, height })
        .resize({ width: 1000 })
        .renderAsync();
      const out = await ref.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
      photoBus.resolve(out.uri);
      router.back();
    } catch (e: any) {
      setBusy(false);
      Alert.alert(t.error, String(e?.message ?? e));
    }
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setView({ w: width, h: height });
  };

  if (!permission) return <View style={styles.black} />;

  if (!permission.granted) {
    return (
      <View style={[styles.black, styles.center, { padding: 32 }]}>
        <Ionicons name="camera-outline" size={64} color="#fff" />
        <Text style={styles.permTitle}>{t.cameraPermissionTitle}</Text>
        {permission.canAskAgain ? (
          <Button title={t.allowCamera} onPress={requestPermission} style={{ marginTop: 24, alignSelf: 'stretch' }} />
        ) : (
          <Button title={t.openSettings} onPress={() => Linking.openSettings()} style={{ marginTop: 24, alignSelf: 'stretch' }} />
        )}
        <Pressable onPress={close} style={{ marginTop: 20 }}>
          <Text style={{ color: '#aaa', fontSize: 16 }}>{t.cancel}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.black} onLayout={onLayout}>
      <CameraView ref={camera} style={StyleSheet.absoluteFill} facing="back" onCameraReady={() => setReady(true)} />

      {view.w > 0 ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {/* Oscura tutto tranne il riquadro della carta */}
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: fy, backgroundColor: SHADE }} />
          <View style={{ position: 'absolute', left: 0, right: 0, top: fy + fh, bottom: 0, backgroundColor: SHADE }} />
          <View style={{ position: 'absolute', left: 0, width: fx, top: fy, height: fh, backgroundColor: SHADE }} />
          <View style={{ position: 'absolute', right: 0, width: fx, top: fy, height: fh, backgroundColor: SHADE }} />
          <View style={[styles.frame, { left: fx, top: fy, width: fw, height: fh }]} />
          <Text style={[styles.hint, { top: fy + fh + 18 }]}>{t.photoHint}</Text>
        </View>
      ) : null}

      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <GlassButton onPress={close} icon="close" iconSize={24} iconColor="#fff" accessibilityLabel={t.cancel} />
        <GlassSurface radius={18} elevation="none" style={styles.titlePill}>
          <Text style={styles.title}>{t.photoTitle}</Text>
        </GlassSurface>
        <View style={{ width: 44 }} />
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 28 }]}>
        <PressableScale
          onPress={shoot}
          disabled={busy || !ready}
          scaleTo={0.9}
          accessibilityRole="button"
          accessibilityLabel={t.shutter}
          style={{ opacity: ready ? 1 : 0.6 }}>
          <GlassSurface radius={40} elevation="lg" style={styles.shutter}>
            {busy ? <ActivityIndicator color="#000" /> : <View style={styles.shutterInner} />}
          </GlassSurface>
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  black: { flex: 1, backgroundColor: '#000' },
  center: { alignItems: 'center', justifyContent: 'center' },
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
  title: { color: '#fff', fontSize: 16, fontWeight: '600', letterSpacing: -0.2 },
  titlePill: { paddingHorizontal: 16, paddingVertical: 9 },
  frame: {
    position: 'absolute',
    borderRadius: 18,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.95)',
    boxShadow: '0px 0px 24px rgba(255,255,255,0.35)',
  },
  hint: { position: 'absolute', left: 0, right: 0, color: '#fff', fontSize: 15, textAlign: 'center', paddingHorizontal: 32 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  shutter: { width: 80, height: 80, alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#fff', boxShadow: '0px 2px 8px rgba(0,0,0,0.25)' },
  permTitle: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 16, textAlign: 'center' },
});
