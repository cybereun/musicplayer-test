import { EQ_BANDS } from '../data/library';

export class MusicAudioEngine {
  private audio: HTMLAudioElement;
  private ctx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private filters: BiquadFilterNode[] = [];
  private analyser: AnalyserNode | null = null;
  private gainNode: GainNode | null = null;
  private eqGains: number[] = [0, 0, 0, 0, 0];
  private frequencyBuffer = new Uint8Array(128);

  constructor() {
    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.audio.crossOrigin = 'anonymous';
  }

  public get element(): HTMLAudioElement {
    return this.audio;
  }

  private ensureGraph(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {
          // Ignore autoplay suspension until user gesture
        });
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return;
    }

    try {
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(this.audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.82;

      const gain = ctx.createGain();
      gain.gain.value = 1;

      const filters = EQ_BANDS.map((band, index) => {
        const filter = ctx.createBiquadFilter();
        filter.type =
          index === 0 ? 'lowshelf' : index === EQ_BANDS.length - 1 ? 'highshelf' : 'peaking';
        filter.frequency.value = band.frequency;
        filter.Q.value = 1.1;
        filter.gain.value = this.eqGains[index] ?? 0;
        return filter;
      });

      let currentNode: AudioNode = source;
      for (const filter of filters) {
        currentNode.connect(filter);
        currentNode = filter;
      }
      currentNode.connect(analyser);
      analyser.connect(gain);
      gain.connect(ctx.destination);

      this.ctx = ctx;
      this.sourceNode = source;
      this.filters = filters;
      this.analyser = analyser;
      this.gainNode = gain;
      this.frequencyBuffer = new Uint8Array(analyser.frequencyBinCount);
    } catch {
      // Fallback gracefully to direct HTMLAudioElement playback
    }
  }

  public loadSource(url: string): void {
    if (this.audio.src !== url) {
      this.audio.src = url;
      this.audio.load();
    }
  }

  public async play(): Promise<boolean> {
    this.ensureGraph();
    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        // Continue trying to play
      }
    }
    try {
      await this.audio.play();
      return true;
    } catch {
      return false;
    }
  }

  public pause(): void {
    this.audio.pause();
  }

  public seek(seconds: number): void {
    if (Number.isFinite(seconds) && seconds >= 0) {
      const max = Number.isFinite(this.audio.duration) ? this.audio.duration : seconds;
      this.audio.currentTime = Math.min(seconds, max);
    }
  }

  public setVolume(volume: number, muted: boolean): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.audio.volume = muted ? 0 : clamped;
    this.audio.muted = muted;
  }

  public setPlaybackRate(rate: number): void {
    this.audio.playbackRate = rate;
  }

  public setEqGains(gains: number[]): void {
    this.eqGains = [...gains];
    this.filters.forEach((filter, idx) => {
      const value = gains[idx] ?? 0;
      filter.gain.value = Math.max(-12, Math.min(12, value));
    });
  }

  public getFrequencyData(): Uint8Array {
    if (this.analyser) {
      this.analyser.getByteFrequencyData(this.frequencyBuffer);
    }
    return this.frequencyBuffer;
  }

  public dispose(): void {
    this.audio.pause();
    this.audio.src = '';
    if (this.sourceNode) {
      this.sourceNode.disconnect();
    }
    if (this.gainNode) {
      this.gainNode.disconnect();
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
    }
  }
}
