import type { Playlist, RepeatMode, Track } from '../types/music';

/**
 * Formats seconds into mm:ss with zero-padded digits.
 */
export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Filters tracks by Korean or English title, artist, album, or genre.
 */
export function filterTracks(tracks: Track[], query: string): Track[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return tracks;
  }
  return tracks.filter(
    (track) =>
      track.title.toLowerCase().includes(normalized) ||
      track.artist.toLowerCase().includes(normalized) ||
      track.album.toLowerCase().includes(normalized) ||
      track.genre.toLowerCase().includes(normalized)
  );
}

/**
 * Computes the next track index given shuffle and repeat settings.
 * Returns -1 when playback should stop at the end of the queue.
 */
export function getNextTrackIndex(params: {
  currentIndex: number;
  total: number;
  shuffle: boolean;
  repeat: RepeatMode;
  manual?: boolean;
  rng?: () => number;
}): number {
  const { currentIndex, total, shuffle, repeat, manual = false, rng = Math.random } = params;
  if (total <= 0) {
    return -1;
  }
  if (total === 1) {
    return repeat === 'off' && !manual ? -1 : 0;
  }
  if (!manual && repeat === 'one') {
    return Math.max(0, Math.min(currentIndex, total - 1));
  }
  if (shuffle) {
    const candidates: number[] = [];
    for (let i = 0; i < total; i += 1) {
      if (i !== currentIndex) {
        candidates.push(i);
      }
    }
    const pick = Math.floor(rng() * candidates.length);
    return candidates[Math.max(0, Math.min(pick, candidates.length - 1))];
  }

  const next = currentIndex + 1;
  if (next < total) {
    return next;
  }
  if (repeat === 'all' || manual) {
    return 0;
  }
  return -1;
}

/**
 * Computes previous track navigation: restarts current track if > 3 seconds elapsed.
 */
export function getPrevTrackIndex(params: {
  currentIndex: number;
  total: number;
  currentTime: number;
  repeat: RepeatMode;
}): { index: number; restartCurrent: boolean } {
  const { currentIndex, total, currentTime, repeat } = params;
  if (total <= 0) {
    return { index: -1, restartCurrent: false };
  }
  if (currentTime > 3) {
    return { index: Math.max(0, Math.min(currentIndex, total - 1)), restartCurrent: true };
  }
  if (currentIndex > 0) {
    return { index: currentIndex - 1, restartCurrent: false };
  }
  if (repeat === 'all') {
    return { index: total - 1, restartCurrent: false };
  }
  return { index: 0, restartCurrent: true };
}

/**
 * Parses a local audio filename (e.g., "Artist - Song Title.mp3") into structured metadata.
 */
export function parseLocalFilename(filename: string): {
  title: string;
  artist: string;
  format: string;
} {
  const lastDot = filename.lastIndexOf('.');
  const ext = lastDot > 0 ? filename.slice(lastDot + 1).toUpperCase() : 'AUDIO';
  const baseName = (lastDot > 0 ? filename.slice(0, lastDot) : filename).trim() || '제목 없는 트랙';

  const separatorMatch = baseName.match(/^(.+?)\s*[-–—]\s*(.+)$/);
  if (separatorMatch) {
    return {
      artist: separatorMatch[1].trim() || '로컬 아티스트',
      title: separatorMatch[2].trim() || baseName,
      format: `${ext} · 로컬 파일`,
    };
  }

  return {
    title: baseName,
    artist: '로컬 음악',
    format: `${ext} · 로컬 파일`,
  };
}

/**
 * Creates a validated new playlist object or returns null if name is empty/duplicate.
 */
export function createPlaylistItem(
  rawName: string,
  existing: Playlist[],
  now: number = Date.now()
): Playlist | null {
  const name = rawName.trim();
  if (!name) {
    return null;
  }
  const duplicate = existing.some((p) => p.name.toLowerCase() === name.toLowerCase());
  if (duplicate) {
    return null;
  }
  return {
    id: `pl-${now}-${Math.floor(Math.random() * 1000)}`,
    name,
    trackIds: [],
    createdAt: now,
  };
}

export function addTrackToPlaylist(
  playlists: Playlist[],
  playlistId: string,
  trackId: string
): Playlist[] {
  return playlists.map((playlist) => {
    if (playlist.id !== playlistId) {
      return playlist;
    }
    if (playlist.trackIds.includes(trackId)) {
      return playlist;
    }
    return {
      ...playlist,
      trackIds: [...playlist.trackIds, trackId],
    };
  });
}

export function removeTrackFromPlaylist(
  playlists: Playlist[],
  playlistId: string,
  trackId: string
): Playlist[] {
  return playlists.map((playlist) => {
    if (playlist.id !== playlistId) {
      return playlist;
    }
    return {
      ...playlist,
      trackIds: playlist.trackIds.filter((id) => id !== trackId),
    };
  });
}

export function toggleFavoriteId(favoriteIds: string[], trackId: string): string[] {
  return favoriteIds.includes(trackId)
    ? favoriteIds.filter((id) => id !== trackId)
    : [...favoriteIds, trackId];
}

export function cycleRepeatMode(current: RepeatMode): RepeatMode {
  if (current === 'off') return 'all';
  if (current === 'all') return 'one';
  return 'off';
}

export function getTotalDuration(tracks: Track[]): number {
  return tracks.reduce((sum, track) => sum + (Number.isFinite(track.duration) ? track.duration : 0), 0);
}
