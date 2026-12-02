/** Passa il risultato dello scanner al modulo di modifica aperto (modalità "pick"). */
type Listener = (r: { code: string; format: string }) => void;
let listener: Listener | null = null;

export const scanBus = {
  subscribe(l: Listener) {
    listener = l;
    return () => {
      if (listener === l) listener = null;
    };
  },
  emit(r: { code: string; format: string }) {
    listener?.(r);
  },
};
