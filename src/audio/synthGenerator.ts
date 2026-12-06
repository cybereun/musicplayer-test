import type { SynthStyle } from '../types/music';

const SAMPLE_RATE = 22050;
const cachedBlobs = new Map<SynthStyle, Blob>();
const cachedBlobUrls = new Map<SynthStyle, string>();

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface TrackArrangement {
  bpm: number;
  duration: number;
  chords: number[][];
  melody: Array<{ step: number; note: number; len: number; vel: number }>;
  bassRoots: number[];
  timbre: 'rhodes' | 'acoustic' | 'synth' | 'piano' | 'epiano' | 'musicbox';
  pulsePercussion: boolean;
}

const ARRANGEMENTS: Record<SynthStyle, TrackArrangement> = {
  'lofi-rain': {
    bpm: 76,
    duration: 42,
    chords: [
      [53, 57, 60, 64], // Fmaj7
      [52, 55, 59, 62], // Em7
      [50, 53, 57, 60], // Dm7
      [48, 52, 55, 59], // Cmaj7
    ],
    bassRoots: [41, 40, 38, 36],
    melody: [
      { step: 0, note: 72, len: 3, vel: 0.45 },
      { step: 4, note: 76, len: 2, vel: 0.38 },
      { step: 6, note: 74, len: 2, vel: 0.4 },
      { step: 8, note: 71, len: 4, vel: 0.42 },
      { step: 14, note: 69, len: 2, vel: 0.35 },
      { step: 16, note: 69, len: 3, vel: 0.44 },
      { step: 20, note: 72, len: 2, vel: 0.4 },
      { step: 22, note: 74, len: 2, vel: 0.38 },
      { step: 24, note: 71, len: 6, vel: 0.42 },
    ],
    timbre: 'rhodes',
    pulsePercussion: true,
  },
  'morning-acoustic': {
    bpm: 92,
    duration: 40,
    chords: [
      [55, 59, 62, 66], // Gmaj7
      [52, 55, 59, 64], // Em7
      [48, 52, 55, 62], // Cadd9
      [50, 54, 57, 62], // D
    ],
    bassRoots: [43, 40, 36, 38],
    melody: [
      { step: 0, note: 74, len: 2, vel: 0.48 },
      { step: 2, note: 71, len: 2, vel: 0.4 },
      { step: 4, note: 74, len: 2, vel: 0.44 },
      { step: 6, note: 78, len: 2, vel: 0.46 },
      { step: 8, note: 76, len: 4, vel: 0.45 },
      { step: 12, note: 74, len: 2, vel: 0.38 },
      { step: 14, note: 71, len: 2, vel: 0.36 },
      { step: 16, note: 72, len: 3, vel: 0.45 },
      { step: 20, note: 71, len: 2, vel: 0.4 },
      { step: 24, note: 69, len: 6, vel: 0.44 },
    ],
    timbre: 'acoustic',
    pulsePercussion: false,
  },
  'midnight-synth': {
    bpm: 84,
    duration: 44,
    chords: [
      [45, 52, 57, 60], // Am7
      [41, 48, 53, 57], // Fmaj7
      [48, 55, 60, 64], // Cmaj7
      [43, 50, 55, 59], // G6
    ],
    bassRoots: [33, 29, 36, 31],
    melody: [
      { step: 0, note: 69, len: 4, vel: 0.42 },
      { step: 6, note: 72, len: 2, vel: 0.38 },
      { step: 8, note: 76, len: 4, vel: 0.44 },
      { step: 14, note: 74, len: 2, vel: 0.36 },
      { step: 16, note: 72, len: 4, vel: 0.42 },
      { step: 22, note: 71, len: 2, vel: 0.38 },
      { step: 24, note: 67, len: 6, vel: 0.4 },
    ],
    timbre: 'synth',
    pulsePercussion: true,
  },
  'autumn-piano': {
    bpm: 72,
    duration: 40,
    chords: [
      [50, 57, 62, 65], // Dm9
      [46, 53, 58, 62], // Bbmaj7
      [48, 55, 60, 64], // C
      [45, 52, 57, 60], // Am7
    ],
    bassRoots: [38, 34, 36, 33],
    melody: [
      { step: 0, note: 74, len: 3, vel: 0.46 },
      { step: 3, note: 76, len: 1, vel: 0.38 },
      { step: 4, note: 77, len: 4, vel: 0.48 },
      { step: 8, note: 74, len: 3, vel: 0.42 },
      { step: 12, note: 72, len: 4, vel: 0.44 },
      { step: 16, note: 69, len: 3, vel: 0.42 },
      { step: 20, note: 72, len: 2, vel: 0.4 },
      { step: 22, note: 74, len: 2, vel: 0.38 },
      { step: 24, note: 69, len: 6, vel: 0.44 },
    ],
    timbre: 'piano',
    pulsePercussion: false,
  },
  'ocean-epiano': {
    bpm: 78,
    duration: 44,
    chords: [
      [51, 55, 58, 62], // Ebmaj7
      [48, 51, 55, 58], // Cm7
      [44, 48, 51, 55], // Abmaj7
      [46, 50, 53, 58], // Bb6
    ],
    bassRoots: [39, 36, 32, 34],
    melody: [
      { step: 0, note: 70, len: 4, vel: 0.42 },
      { step: 4, note: 74, len: 4, vel: 0.4 },
      { step: 8, note: 75, len: 4, vel: 0.44 },
      { step: 12, note: 72, len: 4, vel: 0.38 },
      { step: 16, note: 70, len: 4, vel: 0.42 },
      { step: 20, note: 67, len: 4, vel: 0.36 },
      { step: 24, note: 65, len: 6, vel: 0.4 },
    ],
    timbre: 'epiano',
    pulsePercussion: false,
  },
  'attic-musicbox': {
    bpm: 80,
    duration: 38,
    chords: [
      [48, 55, 60, 64], // Cmaj7
      [45, 52, 57, 60], // Am7
      [41, 48, 53, 57], // Fmaj7
      [43, 50, 55, 59], // G
    ],
    bassRoots: [36, 33, 29, 31],
    melody: [
      { step: 0, note: 79, len: 2, vel: 0.4 },
      { step: 2, note: 76, len: 2, vel: 0.36 },
      { step: 4, note: 72, len: 4, vel: 0.42 },
      { step: 8, note: 76, len: 2, vel: 0.38 },
      { step: 10, note: 79, len: 2, vel: 0.42 },
      { step: 12, note: 81, len: 4, vel: 0.44 },
      { step: 16, note: 77, len: 2, vel: 0.4 },
      { step: 18, note: 76, len: 2, vel: 0.38 },
      { step: 20, note: 74, len: 4, vel: 0.42 },
      { step: 24, note: 72, len: 6, vel: 0.4 },
    ],
    timbre: 'musicbox',
    pulsePercussion: false,
  },
};

function renderVoiceSample(
  phase: number,
  t: number,
  timbre: TrackArrangement['timbre']
): number {
  const w = 2 * Math.PI * phase;
  switch (timbre) {
    case 'rhodes': {
      const bell = Math.exp(-t * 9) * 0.25 * Math.sin(w * 3);
      return 0.72 * Math.sin(w) + 0.22 * Math.sin(w * 2) * Math.exp(-t * 2.4) + bell;
    }
    case 'acoustic': {
      const pluck = Math.exp(-t * 5.5);
      return (
        (0.62 * Math.sin(w) +
          0.26 * Math.sin(w * 2) * pluck +
          0.12 * Math.sin(w * 3) * Math.exp(-t * 10)) *
        Math.exp(-t * 1.9)
      );
    }
    case 'synth': {
      const detune = Math.sin(w * 1.004);
      return 0.55 * Math.sin(w) + 0.32 * detune + 0.14 * Math.sin(w * 2) * Math.exp(-t * 1.2);
    }
    case 'piano': {
      return (
        0.65 * Math.sin(w) +
        0.25 * Math.sin(w * 2) * Math.exp(-t * 2.5) +
        0.1 * Math.sin(w * 3) * Math.exp(-t * 4.5)
      );
    }
    case 'epiano': {
      const trem = 0.9 + 0.1 * Math.sin(2 * Math.PI * 3.8 * t);
      return trem * (0.76 * Math.sin(w) + 0.2 * Math.sin(w * 2) * Math.exp(-t * 2));
    }
    case 'musicbox': {
      return (
        (0.68 * Math.sin(w) + 0.32 * Math.sin(w * 3.98) * Math.exp(-t * 7)) *
        Math.exp(-t * 2.2)
      );
    }
  }
}

function addNote(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  durSec: number,
  freq: number,
  amp: number,
  pan: number, // -1 to 1
  timbre: TrackArrangement['timbre']
): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const length = Math.floor((durSec + 0.55) * SAMPLE_RATE);
  const endIdx = Math.min(left.length, startIdx + length);

  const lGain = amp * Math.cos(((pan + 1) * Math.PI) / 4);
  const rGain = amp * Math.sin(((pan + 1) * Math.PI) / 4);

  const attackSec = timbre === 'synth' ? 0.14 : timbre === 'epiano' ? 0.04 : 0.014;

  for (let i = startIdx; i < endIdx; i += 1) {
    if (i < 0) continue;
    const t = (i - startIdx) / SAMPLE_RATE;
    let env = 1;
    if (t < attackSec) {
      env = t / attackSec;
    } else if (t > durSec) {
      env = Math.exp(-(t - durSec) * 5.2);
    } else {
      env = Math.exp(-(t - attackSec) * (timbre === 'synth' ? 0.45 : 0.95));
    }
    const sample = renderVoiceSample(freq * t, t, timbre) * env;
    left[i] += sample * lGain;
    right[i] += sample * rGain;
  }
}

function addSoftKick(left: Float32Array, right: Float32Array, startSec: number, amp: number): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const length = Math.floor(0.22 * SAMPLE_RATE);
  const endIdx = Math.min(left.length, startIdx + length);
  let phase = 0;

  for (let i = startIdx; i < endIdx; i += 1) {
    if (i < 0) continue;
    const t = (i - startIdx) / SAMPLE_RATE;
    const freq = 48 + 75 * Math.exp(-t * 28);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 16);
    const val = Math.sin(phase) * env * amp;
    left[i] += val;
    right[i] += val;
  }
}

function addSoftBrush(
  left: Float32Array,
  right: Float32Array,
  startSec: number,
  amp: number,
  seed: number
): void {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const length = Math.floor(0.08 * SAMPLE_RATE);
  const endIdx = Math.min(left.length, startIdx + length);
  let s = seed | 1;
  let prev = 0;

  for (let i = startIdx; i < endIdx; i += 1) {
    if (i < 0) continue;
    s = (s * 1664525 + 1013904223) >>> 0;
    const white = (s / 0xffffffff) * 2 - 1;
    // High-passed gentle brush texture
    const hp = (white - prev) * 0.4;
    prev = white;
    const t = (i - startIdx) / SAMPLE_RATE;
    const env = Math.exp(-t * 42) * amp;
    left[i] += hp * env * 0.85;
    right[i] += hp * env * 1.15;
  }
}

function encodeStereoWav(left: Float32Array, right: Float32Array): Blob {
  const numFrames = left.length;
  const buffer = new ArrayBuffer(44 + numFrames * 4);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numFrames * 4, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 2, true); // stereo
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numFrames * 4, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i += 1) {
    // Soft saturation limiter so sound stays warm and never clips
    const l = Math.tanh(left[i] * 0.92);
    const r = Math.tanh(right[i] * 0.92);
    view.setInt16(offset, Math.max(-32768, Math.min(32767, Math.round(l * 32000))), true);
    view.setInt16(offset + 2, Math.max(-32768, Math.min(32767, Math.round(r * 32000))), true);
    offset += 4;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

/**
 * Generates (and caches) a warm, stereo melodic WAV Blob for a built-in track.
 */
export function getOrCreateSynthTrackBlob(style: SynthStyle): Blob {
  const existing = cachedBlobs.get(style);
  if (existing) {
    return existing;
  }

  const cfg = ARRANGEMENTS[style];
  const totalSamples = Math.floor(cfg.duration * SAMPLE_RATE);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const beatSec = 60 / cfg.bpm;
  const stepSec = beatSec / 2; // eighth-note steps
  const barSec = beatSec * 4;
  const cycleSec = barSec * cfg.chords.length;

  let cycleStart = 0.25;
  let cycleIndex = 0;

  while (cycleStart < cfg.duration - 1.5) {
    // Chords and warm bass
    cfg.chords.forEach((chord, barIdx) => {
      const barStart = cycleStart + barIdx * barSec;
      if (barStart >= cfg.duration - 0.8) return;

      const bassFreq = midiToFreq(cfg.bassRoots[barIdx]);
      addNote(left, right, barStart, barSec * 0.95, bassFreq, 0.24, -0.08, 'synth');

      chord.forEach((midi, voiceIdx) => {
        const strumDelay =
          cfg.timbre === 'acoustic'
            ? voiceIdx * 0.065
            : cfg.timbre === 'piano'
              ? voiceIdx * 0.025
              : voiceIdx * 0.015;
        const pan = (voiceIdx - (chord.length - 1) / 2) * 0.24;
        addNote(
          left,
          right,
          barStart + strumDelay,
          barSec * 0.92,
          midiToFreq(midi),
          0.145,
          pan,
          cfg.timbre
        );

        // Gentle arpeggio ornament on off-beats for acoustic & musicbox
        if ((cfg.timbre === 'acoustic' || cfg.timbre === 'musicbox') && voiceIdx > 0) {
          const arpTime = barStart + beatSec * (voiceIdx * 0.75 + 0.5);
          if (arpTime < cfg.duration - 0.8) {
            addNote(
              left,
              right,
              arpTime,
              beatSec * 1.1,
              midiToFreq(midi + 12),
              0.085,
              -pan,
              cfg.timbre
            );
          }
        }
      });

      // Soft lo-fi rhythm pulse
      if (cfg.pulsePercussion) {
        addSoftKick(left, right, barStart, 0.22);
        addSoftKick(left, right, barStart + beatSec * 2.5, 0.16);
        addSoftBrush(left, right, barStart + beatSec, 0.12, barIdx * 17 + cycleIndex);
        addSoftBrush(left, right, barStart + beatSec * 3, 0.13, barIdx * 31 + cycleIndex);
      }
    });

    // Lead melody (varies slightly on even cycles for musical freshness)
    const transpose = cycleIndex % 2 === 1 && cfg.timbre === 'piano' ? 12 : 0;
    cfg.melody.forEach((m) => {
      const noteStart = cycleStart + m.step * stepSec;
      if (noteStart >= cfg.duration - 1.2) return;
      addNote(
        left,
        right,
        noteStart,
        m.len * stepSec * 1.15,
        midiToFreq(m.note + transpose),
        m.vel * 0.34,
        0.18,
        cfg.timbre
      );
    });

    cycleStart += cycleSec;
    cycleIndex += 1;
  }

  // Gentle stereo delay reflection (warm room ambience)
  const delaySamples = Math.floor(0.28 * SAMPLE_RATE);
  for (let i = delaySamples; i < totalSamples; i += 1) {
    left[i] += right[i - delaySamples] * 0.22;
    right[i] += left[i - delaySamples] * 0.19;
  }

  // Smooth fade-in and fade-out
  const fadeIn = Math.floor(0.35 * SAMPLE_RATE);
  const fadeOut = Math.floor(2.2 * SAMPLE_RATE);
  for (let i = 0; i < fadeIn && i < totalSamples; i += 1) {
    const g = i / fadeIn;
    left[i] *= g;
    right[i] *= g;
  }
  for (let i = 0; i < fadeOut && i < totalSamples; i += 1) {
    const idx = totalSamples - 1 - i;
    const g = i / fadeOut;
    left[idx] *= g;
    right[idx] *= g;
  }

  const blob = encodeStereoWav(left, right);
  cachedBlobs.set(style, blob);
  return blob;
}

/**
 * Generates (and caches) a warm, stereo melodic WAV Blob URL for a built-in track.
 */
export function getOrCreateSynthTrackUrl(style: SynthStyle): string {
  const existing = cachedBlobUrls.get(style);
  if (existing) {
    return existing;
  }
  const blob = getOrCreateSynthTrackBlob(style);
  const url = URL.createObjectURL(blob);
  cachedBlobUrls.set(style, url);
  return url;
}
