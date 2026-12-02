import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { is2D, renderBarcode } from '@/lib/barcode';
import { CodeFormat } from '@/lib/types';

interface Props {
  code: string;
  format: CodeFormat;
  /** larghezza massima disponibile */
  maxWidth: number;
}

/** Codice a barre / QR sempre nero su bianco, con margine bianco ("quiet zone") per la lettura alla cassa. */
export function BarcodeView({ code, format, maxWidth }: Props) {
  const rendered = useMemo(() => renderBarcode(format, code), [format, code]);
  if (!rendered) return null;

  const twoD = is2D(rendered.format);
  const pad = twoD ? 16 : 20;
  const inner = maxWidth - pad * 2;
  let w = inner;
  let h = (rendered.height / rendered.width) * w;
  if (twoD) {
    const side = Math.min(inner, 260);
    w = rendered.width >= rendered.height ? side : (rendered.width / rendered.height) * side;
    h = (rendered.height / rendered.width) * w;
  } else {
    h = Math.min(Math.max(h, 90), 140);
  }

  return (
    <View style={[styles.box, { padding: pad }]}>
      <SvgXml xml={rendered.svg} width={w} height={h} preserveAspectRatio={twoD ? 'xMidYMid meet' : 'none'} />
    </View>
  );
}

export function useBarcodeFallback(code: string, format: CodeFormat) {
  return useMemo(() => renderBarcode(format, code)?.fallback ?? false, [code, format]);
}


const styles = StyleSheet.create({
  box: { backgroundColor: '#FFFFFF', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
