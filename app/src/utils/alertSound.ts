/**
 * Plays an alert beep using the Web Audio API.
 * Works without any external files or dependencies.
 */
export function playAlertSound(type: 'critical' | 'high' | 'info' = 'critical') {
  try {
    const AudioCtx = window.AudioContext ?? (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    // Frequency / duration patterns per severity
    const patterns: Record<string, { freq: number; duration: number }[]> = {
      critical: [
        { freq: 880, duration: 0.18 },
        { freq: 660, duration: 0.12 },
        { freq: 880, duration: 0.18 },
      ],
      high: [
        { freq: 660, duration: 0.20 },
        { freq: 550, duration: 0.15 },
      ],
      info: [
        { freq: 440, duration: 0.15 },
      ],
    };

    let startTime = ctx.currentTime;
    (patterns[type] ?? patterns.info).forEach(({ freq, duration }) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'sine';
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.45, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.start(startTime);
      osc.stop(startTime + duration);

      startTime += duration + 0.06; // gap between beeps
    });
  } catch {
    // Silently fail if AudioContext is not available
  }
}
