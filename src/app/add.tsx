import { Redirect, useLocalSearchParams } from 'expo-router';

/**
 * Deep link per le carte condivise: tasca://add?name=...&code=...&format=...&color=...&category=...
 * Apre il modulo "Nuova carta" precompilato (l'utente conferma con Salva).
 */
export default function AddFromLink() {
  const p = useLocalSearchParams<{ name?: string; code?: string; format?: string; color?: string; category?: string }>();
  const params: Record<string, string> = {};
  for (const k of ['name', 'code', 'format', 'color', 'category'] as const) {
    const v = p[k];
    if (typeof v === 'string' && v) params[k] = v.slice(0, 500);
  }
  return <Redirect href={{ pathname: '/edit', params }} />;
}
