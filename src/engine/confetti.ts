import confetti from 'canvas-confetti';

const STUDIO_COLORS = ['#e5a93b', '#4cc38a', '#ededed', '#f5c76b'];

export function fireCorrectConfetti(): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  try {
    void confetti({
      particleCount: 42,
      spread: 64,
      startVelocity: 42,
      gravity: 1.05,
      ticks: 150,
      scalar: 0.9,
      origin: { x: 0.5, y: 0.72 },
      colors: STUDIO_COLORS,
      disableForReducedMotion: true,
      zIndex: 120,
    });
  } catch {
    // Graceful no-op if canvas is unavailable
  }
}
