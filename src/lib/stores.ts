import { CategoryId } from './types';

/**
 * Suggerimenti per il nome del negozio con colore e categoria proposti.
 * Solo nomi testuali (nessun logo), usati per precompilare il modulo.
 */
export const KNOWN_STORES: { name: string; color: string; category: CategoryId }[] = [
  { name: 'Esselunga', color: '#0055A5', category: 'grocery' },
  { name: 'Coop', color: '#E30613', category: 'grocery' },
  { name: 'Conad', color: '#E2001A', category: 'grocery' },
  { name: 'Carrefour', color: '#1E4FA0', category: 'grocery' },
  { name: 'Lidl', color: '#0050AA', category: 'grocery' },
  { name: 'Eurospin', color: '#1F4E9C', category: 'grocery' },
  { name: 'Pam', color: '#D7141A', category: 'grocery' },
  { name: 'Despar', color: '#E1261C', category: 'grocery' },
  { name: 'Bennet', color: '#E4032E', category: 'grocery' },
  { name: 'Iper', color: '#E30613', category: 'grocery' },
  { name: 'Famila', color: '#E30613', category: 'grocery' },
  { name: 'Penny', color: '#CD1719', category: 'grocery' },
  { name: 'MD', color: '#E30613', category: 'grocery' },
  { name: 'Crai', color: '#E30613', category: 'grocery' },
  { name: 'Tigotà', color: '#E4007C', category: 'beauty' },
  { name: 'Acqua & Sapone', color: '#00A0E0', category: 'beauty' },
  { name: 'Sephora', color: '#111111', category: 'beauty' },
  { name: 'Douglas', color: '#3A8D8C', category: 'beauty' },
  { name: 'Kiko', color: '#111111', category: 'beauty' },
  { name: 'MediaWorld', color: '#DF0000', category: 'electronics' },
  { name: 'Unieuro', color: '#F39200', category: 'electronics' },
  { name: 'Euronics', color: '#0D3C8C', category: 'electronics' },
  { name: 'Decathlon', color: '#0082C3', category: 'sport' },
  { name: 'IKEA', color: '#0058A3', category: 'home' },
  { name: 'Leroy Merlin', color: '#78BE20', category: 'home' },
  { name: 'Brico', color: '#E30613', category: 'home' },
  { name: 'OVS', color: '#111111', category: 'fashion' },
  { name: 'Coin', color: '#111111', category: 'fashion' },
  { name: 'Feltrinelli', color: '#D52B1E', category: 'books' },
  { name: 'Mondadori', color: '#E30613', category: 'books' },
  { name: 'Giunti', color: '#E30613', category: 'books' },
  { name: 'Eni', color: '#FFD200', category: 'fuel' },
  { name: 'Q8', color: '#0033A0', category: 'fuel' },
  { name: 'IP', color: '#0A3E8C', category: 'fuel' },
  { name: 'Trenitalia', color: '#C8102E', category: 'travel' },
  { name: 'Italo', color: '#8B1E3F', category: 'travel' },
];
