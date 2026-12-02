/** Passa la foto scattata nella schermata /photo a chi l'ha richiesta (il modulo della carta). */
type Callback = (uri: string) => void;
let pending: Callback | null = null;

export const photoBus = {
  request(cb: Callback) {
    pending = cb;
  },
  resolve(uri: string) {
    const cb = pending;
    pending = null;
    cb?.(uri);
  },
  cancel() {
    pending = null;
  },
};
