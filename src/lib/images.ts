import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { Alert } from 'react-native';

import { t } from './i18n';
import { photoBus } from './photoBus';

/** Ridimensiona per non occupare spazio inutile (le foto del telefono pesano diversi MB). */
export async function shrink(uri: string): Promise<string> {
  try {
    const ref = await ImageManipulator.manipulate(uri).resize({ width: 1000 }).renderAsync();
    const out = await ref.saveAsync({ compress: 0.75, format: SaveFormat.JPEG });
    return out.uri;
  } catch {
    return uri;
  }
}

export async function pickImage(source: 'camera' | 'library'): Promise<string | null> {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t.cameraPermissionTitle, t.cameraPermissionText);
      return null;
    }
  }
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8 };
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled || !res.assets?.length) return null;
  return shrink(res.assets[0].uri);
}

/** Mostra la scelta fotocamera / galleria. */
export function askImageSource(onPick: (uri: string) => void, onRemove?: () => void) {
  const buttons: any[] = [
    {
      // Fotocamera di Tasca con il riquadro della carta: restituisce la foto già ritagliata
      text: t.takePhoto,
      onPress: () => {
        photoBus.request(onPick);
        router.push('/photo');
      },
    },
    { text: t.chooseFromLibrary, onPress: async () => { const u = await pickImage('library'); if (u) onPick(u); } },
  ];
  if (onRemove) buttons.push({ text: t.removePhoto, style: 'destructive', onPress: onRemove });
  buttons.push({ text: t.cancel, style: 'cancel' });
  Alert.alert(t.addPhoto, undefined, buttons);
}
