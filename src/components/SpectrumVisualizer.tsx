import { useEffect, useRef } from 'react';
import type { MusicAudioEngine } from '../audio/audioEngine';

interface SpectrumVisualizerProps {
  engine: MusicAudioEngine;
  isPlaying: boolean;
  isDark: boolean;
  barCount?: number;
  height?: number;
  className?: string;
}

export function SpectrumVisualizer({
  engine,
  isPlaying,
  isDark,
  barCount = 36,
  height = 88,
  className = '',
}: SpectrumVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const isDarkRef = useRef(isDark);
  const smoothedRef = useRef<Float32Array>(new Float32Array(barCount));

  isPlayingRef.current = isPlaying;
  isDarkRef.current = isDark;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;

    if (smoothedRef.current.length !== barCount) {
      smoothedRef.current = new Float32Array(barCount);
    }

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const cssWidth = Math.max(120, Math.floor(rect.width));
      const cssHeight = height;

      if (canvas.width !== cssWidth * dpr || canvas.height !== cssHeight * dpr) {
        canvas.width = cssWidth * dpr;
        canvas.height = cssHeight * dpr;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      const freqData = engine.getFrequencyData();
      const smoothed = smoothedRef.current;
      const active = isPlayingRef.current;
      const dark = isDarkRef.current;

      phase += active ? 0.065 : 0.015;

      // Measure real FFT energy to see if headless/browser audio data is active
      let totalEnergy = 0;
      for (let i = 0; i < Math.min(48, freqData.length); i += 1) {
        totalEnergy += freqData[i];
      }

      const gap = 4;
      const totalGap = gap * (barCount - 1);
      const barWidth = Math.max(3, (cssWidth - totalGap) / barCount);

      for (let i = 0; i < barCount; i += 1) {
        let target = 0.06;
        if (active) {
          if (totalEnergy > 20) {
            const norm = i / Math.max(1, barCount - 1);
            // Map bars logarithmically across musical frequency bins (1..46)
            const binStart = Math.max(1, Math.floor(1 + Math.pow(norm, 1.85) * 42));
            const binEnd = Math.min(freqData.length - 1, binStart + (norm > 0.5 ? 2 : 1));
            let sum = 0;
            let count = 0;
            for (let b = binStart; b <= binEnd; b += 1) {
              sum += freqData[b];
              count += 1;
            }
            const avg = count > 0 ? sum / count / 255 : 0;
            // Gentle perceptual high-frequency tilt so harmonics remain visually expressive
            const weighted = Math.pow(avg, 0.78) * (0.85 + norm * 0.65);
            target = Math.max(0.1, Math.min(0.95, weighted));
          } else {
            // Subtle organic fallback waveform while playing in environments with muted audio pipeline
            const wave =
              0.38 +
              0.24 * Math.sin(phase * 1.4 + i * 0.35) +
              0.18 * Math.cos(phase * 0.9 - i * 0.22);
            const arch = 1 - Math.abs((i / (barCount - 1)) * 2 - 1) * 0.45;
            target = Math.max(0.12, Math.min(0.9, wave * arch));
          }
        } else {
          // Gentle minimal idle baseline
          const arch = 1 - Math.abs((i / (barCount - 1)) * 2 - 1) * 0.55;
          target = 0.07 + 0.04 * arch;
        }

        smoothed[i] += (target - smoothed[i]) * (active ? 0.22 : 0.14);

        const barH = Math.max(4, smoothed[i] * (cssHeight - 8));
        const x = i * (barWidth + gap);
        const y = cssHeight - barH;

        ctx.fillStyle = active
          ? dark
            ? `rgba(96, 205, 255, ${0.42 + smoothed[i] * 0.54})`
            : `rgba(0, 103, 192, ${0.38 + smoothed[i] * 0.56})`
          : dark
            ? 'rgba(255, 255, 255, 0.14)'
            : 'rgba(0, 0, 0, 0.13)';

        const radius = Math.min(3, barWidth / 2);
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barH, [radius, radius, 1, 1]);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [engine, barCount, height]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="spectrum-visualizer"
      data-state={isPlaying ? 'playing' : 'paused'}
      aria-label="실시간 오디오 스펙트럼 비주얼라이저"
      style={{ height: `${height}px` }}
      className={`w-full block ${className}`}
    />
  );
}
