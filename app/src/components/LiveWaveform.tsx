import { useEffect, useRef } from 'react';

export type WaveformType = 'eeg' | 'ecg' | 'spo2' | 'respiration' | 'pressure';

interface LiveWaveformProps {
  color: string;
  waveType?: WaveformType;
  height?: number;
  speed?: number; // pixels per frame
}

// Generates one frame of sample for each wave type
function getSample(phase: number, type: WaveformType): number {
  switch (type) {
    case 'eeg': {
      // EEG-like brain wave: mix of delta, theta, alpha frequencies with organic noise
      const delta = Math.sin(phase * 0.5) * 0.45;
      const theta = Math.sin(phase * 1.1 + 1.2) * 0.25;
      const alpha = Math.sin(phase * 2.3 + 0.7) * 0.15;
      const spike = Math.sin(phase * 5.7) * 0.08;
      const micro = Math.sin(phase * 11.3 + 2.1) * 0.04;
      return delta + theta + alpha + spike + micro;
    }
    case 'ecg': {
      // Realistic ECG: P wave → QRS complex → T wave
      const mod = phase % (Math.PI * 2);
      if (mod < 0.25) return Math.sin(mod * Math.PI * 4) * 0.15;       // P wave
      if (mod < 0.35) return -Math.sin((mod - 0.25) * Math.PI * 10) * 0.12; // Q dip
      if (mod < 0.45) return Math.sin((mod - 0.35) * Math.PI * 10) * 0.95;  // R spike
      if (mod < 0.55) return -Math.sin((mod - 0.45) * Math.PI * 10) * 0.18; // S dip
      if (mod < 1.1)  return Math.sin((mod - 0.55) * Math.PI * 1.8) * 0.2 * Math.exp(-((mod - 0.82) ** 2) / 0.05); // T wave
      return 0;
    }
    case 'spo2': {
      // Smooth plethysmograph — rounded peaks
      const base = Math.sin(phase * 0.9);
      const harmonic = Math.sin(phase * 1.8) * 0.15;
      return base * 0.7 + harmonic;
    }
    case 'respiration': {
      // Slow, deep breathing wave
      const breathe = Math.sin(phase * 0.35) * 0.75;
      const micro = Math.sin(phase * 2.1) * 0.06;
      return breathe + micro;
    }
    case 'pressure': {
      // Arterial BP wave: sharp systolic, dicrotic notch, diastolic
      const mod = phase % (Math.PI * 2);
      if (mod < 0.4)  return Math.sin(mod * Math.PI * 2.5) * 0.85;         // Systolic rise
      if (mod < 0.6)  return 0.55 - (mod - 0.4) * 1.8;                     // Fall + notch
      if (mod < 0.75) return (0.19 + (mod - 0.6) * 0.6) * 0.4;            // Dicrotic notch
      return Math.max(0, 0.2 - (mod - 0.75) * 0.5);                        // Diastolic decay
    }
    default:
      return Math.sin(phase);
  }
}

export default function LiveWaveform({
  color,
  waveType = 'eeg',
  height = 56,
  speed = 1.5,
}: LiveWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef<number>(0);
  const phaseRef  = useRef(0);
  const bufferRef = useRef<number[]>([]);
  const sizeRef   = useRef({ w: 0, h: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width  = Math.floor(rect.width  * window.devicePixelRatio);
      canvas.height = Math.floor(rect.height * window.devicePixelRatio);
      sizeRef.current = { w: canvas.width, h: canvas.height };
      bufferRef.current = new Array(canvas.width).fill(canvas.height / 2);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const ctx = canvas.getContext('2d')!;

    const draw = () => {
      const { w, h } = sizeRef.current;
      if (!w || !h) { animRef.current = requestAnimationFrame(draw); return; }

      // Advance phase based on wave speed
      phaseRef.current += speed * 0.045;

      // Generate new sample
      const raw    = getSample(phaseRef.current, waveType);
      const mid    = h / 2;
      const amp    = h * 0.38;
      const newY   = mid - raw * amp;

      bufferRef.current.push(newY);
      // Keep buffer at canvas width
      while (bufferRef.current.length > w) bufferRef.current.shift();

      // ── Draw ───────────────────────────────────────────────────────────────
      ctx.clearRect(0, 0, w, h);

      const buf = bufferRef.current;
      const len = buf.length;

      // 1. Filled gradient area under curve
      const fillGrad = ctx.createLinearGradient(0, 0, 0, h);
      fillGrad.addColorStop(0, color + '28');
      fillGrad.addColorStop(1, color + '00');

      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < len; i++) ctx.lineTo(i, buf[i]);
      ctx.lineTo(len - 1, h);
      ctx.closePath();
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // 2. Main glowing waveform line — fades from left (dim) to right (bright)
      for (let i = 1; i < len; i++) {
        const t = i / len; // 0 = oldest, 1 = newest
        const alpha = Math.pow(t, 1.8); // fade older samples

        ctx.beginPath();
        ctx.moveTo(i - 1, buf[i - 1]);
        ctx.lineTo(i, buf[i]);

        ctx.strokeStyle = color + Math.round(alpha * 255).toString(16).padStart(2, '0');
        ctx.lineWidth   = 1.8 * window.devicePixelRatio;
        ctx.lineJoin    = 'round';
        ctx.lineCap     = 'round';

        // Glow on the leading portion
        if (t > 0.85) {
          ctx.shadowBlur  = 12 * window.devicePixelRatio;
          ctx.shadowColor = color;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.stroke();
      }

      // 3. Bright dot at the tip
      ctx.shadowBlur  = 20 * window.devicePixelRatio;
      ctx.shadowColor = color;
      ctx.beginPath();
      ctx.arc(len - 1, buf[len - 1], 2.5 * window.devicePixelRatio, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.shadowBlur = 0;

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      ro.disconnect();
    };
  }, [color, waveType, speed]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: `${height}px`, display: 'block' }}
    />
  );
}
