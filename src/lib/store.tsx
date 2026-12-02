import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';

import { deleteImage, loadData, newId, saveData } from './storage';
import { AppData, LoyaltyCard, Settings } from './types';

export type CardInput = Omit<LoyaltyCard, 'id' | 'usageCount' | 'lastUsedAt' | 'createdAt' | 'updatedAt' | 'favorite'> & {
  favorite?: boolean;
};

interface StoreValue {
  cards: LoyaltyCard[];
  settings: Settings;
  getCard: (id: string) => LoyaltyCard | undefined;
  addCard: (input: CardInput) => LoyaltyCard;
  updateCard: (id: string, patch: Partial<LoyaltyCard>) => void;
  deleteCard: (id: string) => void;
  markUsed: (id: string) => void;
  toggleFavorite: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  importCards: (cards: LoyaltyCard[]) => number;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData());
  const dataRef = useRef(data);

  const commit = useCallback((updater: (d: AppData) => AppData) => {
    const next = updater(dataRef.current);
    dataRef.current = next;
    setData(next);
    try {
      saveData(next);
    } catch (e) {
      console.warn('saveData failed', e);
    }
  }, []);

  const value = useMemo<StoreValue>(() => {
    const getCard = (id: string) => data.cards.find((c) => c.id === id);
    return {
      cards: data.cards,
      settings: data.settings,
      getCard,
      addCard: (input) => {
        const now = Date.now();
        const card: LoyaltyCard = {
          ...input,
          id: newId(),
          favorite: input.favorite ?? false,
          usageCount: 0,
          createdAt: now,
          updatedAt: now,
        };
        commit((d) => ({ ...d, cards: [...d.cards, card] }));
        return card;
      },
      updateCard: (id, patch) =>
        commit((d) => ({
          ...d,
          cards: d.cards.map((c) => (c.id === id ? { ...c, ...patch, updatedAt: Date.now() } : c)),
        })),
      deleteCard: (id) => {
        const card = dataRef.current.cards.find((c) => c.id === id);
        commit((d) => ({ ...d, cards: d.cards.filter((c) => c.id !== id) }));
        if (card) {
          deleteImage(card.frontImage);
          deleteImage(card.backImage);
        }
      },
      markUsed: (id) =>
        commit((d) => ({
          ...d,
          cards: d.cards.map((c) =>
            c.id === id ? { ...c, usageCount: c.usageCount + 1, lastUsedAt: Date.now() } : c,
          ),
        })),
      toggleFavorite: (id) =>
        commit((d) => ({
          ...d,
          cards: d.cards.map((c) => (c.id === id ? { ...c, favorite: !c.favorite } : c)),
        })),
      updateSettings: (patch) => commit((d) => ({ ...d, settings: { ...d.settings, ...patch } })),
      importCards: (incoming) => {
        const existing = dataRef.current.cards;
        const fresh = incoming.filter(
          (n) => !existing.some((e) => e.id === n.id || (e.code === n.code && e.name.toLowerCase() === n.name.toLowerCase())),
        );
        if (fresh.length) commit((d) => ({ ...d, cards: [...d.cards, ...fresh] }));
        return fresh.length;
      },
    };
  }, [data, commit]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

/** Ordinamento "intelligente": preferite prima, poi per frequenza d'uso pesata sulla recenza. */
export function sortCards(cards: LoyaltyCard[], mode: Settings['sortMode']): LoyaltyCard[] {
  const list = [...cards];
  if (mode === 'name') return list.sort((a, b) => a.name.localeCompare(b.name));
  if (mode === 'recent') return list.sort((a, b) => b.createdAt - a.createdAt);
  const now = Date.now();
  const score = (c: LoyaltyCard) => {
    if (!c.lastUsedAt) return c.usageCount;
    const days = (now - c.lastUsedAt) / 86_400_000;
    return c.usageCount + 10 / (1 + days);
  };
  return list.sort((a, b) => {
    if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
    const d = score(b) - score(a);
    return d !== 0 ? d : a.name.localeCompare(b.name);
  });
}
