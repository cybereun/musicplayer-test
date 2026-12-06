export type RepeatMode = 'off' | 'all' | 'one';

export type NavSection =
  | { kind: 'library' }
  | { kind: 'now-playing' }
  | { kind: 'favorites' }
  | { kind: 'playlist'; playlistId: string };

export type SynthStyle =
  | 'lofi-rain'
  | 'morning-acoustic'
  | 'midnight-synth'
  | 'autumn-piano'
  | 'ocean-epiano'
  | 'attic-musicbox';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number; // seconds
  format: string;
  coverUrl?: string;
  source: 'builtin' | 'local';
  synthStyle?: SynthStyle;
  objectUrl?: string;
  accentTint: string;
  note?: string;
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
}

export interface EqBandConfig {
  id: string;
  frequency: number;
  label: string;
}

export interface EqPreset {
  id: string;
  name: string;
  gains: number[]; // 5 bands in dB (-12 to +12)
}
