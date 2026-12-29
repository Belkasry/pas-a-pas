"use client";

let ctx: AudioContext | null = null;

/** Must be called from a tap: phones refuse sound otherwise. */
export function unlockSound() {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
  } catch {
    /* no audio on this device */
  }
}

function tone(freq: number, at: number, len: number, vol: number) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + len + 0.05);
}

export const tick = () => tone(440, 0, 0.14, 0.14);
export const start = () => tone(660, 0, 0.5, 0.2);
export const finish = () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.16, 0.8, 0.16));

export function say(text: string) {
  try {
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    const fr = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("fr"));
    // Prefer a voice stored on the phone, so nothing goes over the network.
    const voice = fr.find((v) => v.localService) ?? null;
    if (voice) u.voice = voice;
    u.lang = "fr-FR";
    u.rate = 0.95;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch {
    /* no voice available */
  }
}

export function hush() {
  try {
    speechSynthesis.cancel();
  } catch {
    /* nothing to stop */
  }
}
