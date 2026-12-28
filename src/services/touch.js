/** A tick under the finger, where the phone can do it. */
export const buzz = (ms = 8) => navigator.vibrate?.(ms)
