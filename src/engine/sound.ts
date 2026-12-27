/**
 * Subtle studio bell chime for timer expiration ("Время вышло!").
 * Pure Web Audio API — 100% offline, zero audio files needed.
 */
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTimeoutSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [
      { freq: 659.25, start: 0, dur: 0.36, gain: 0.16 }, // E5
      { freq: 493.88, start: 0.14, dur: 0.52, gain: 0.18 }, // B4
    ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      env.gain.setValueAtTime(0.0001, now + n.start);
      env.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);

      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.03);
    }
  } catch {
    // Ignore audio playback errors in restricted environments
  }
}
