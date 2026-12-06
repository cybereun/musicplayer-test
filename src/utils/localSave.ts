import type { Playlist, Track } from '../types/music';

export interface LibraryBackupPayload {
  version: 1;
  exportedAt: string;
  favoriteIds: string[];
  playlists: Playlist[];
}

/**
 * Removes characters forbidden in Windows/macOS/Linux filenames.
 */
export function sanitizeFilename(raw: string): string {
  const cleaned = raw
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || 'sorigyeol-audio';
}

/**
 * Builds a clean Windows-safe download filename for a track.
 */
export function buildTrackDownloadFilename(track: Pick<Track, 'title' | 'artist' | 'format' | 'source'>): string {
  const extMatch = track.format.match(/^([A-Za-z0-9]+)/);
  const ext = track.source === 'builtin' ? 'wav' : (extMatch?.[1]?.toLowerCase() ?? 'audio');
  const safeBase = sanitizeFilename(`${track.artist} - ${track.title}`);
  return `${safeBase}.${ext}`;
}

/**
 * Serializes favorites and playlists into a versioned JSON backup string.
 */
export function serializeLibraryBackup(
  favoriteIds: string[],
  playlists: Playlist[],
  nowIso: string = new Date().toISOString()
): string {
  const payload: LibraryBackupPayload = {
    version: 1,
    exportedAt: nowIso,
    favoriteIds: Array.from(new Set(favoriteIds)),
    playlists: playlists.map((p) => ({
      id: p.id,
      name: p.name,
      trackIds: Array.from(new Set(p.trackIds)),
      createdAt: p.createdAt,
    })),
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Parses and validates a JSON library backup file.
 * Returns null if the file is malformed or unsupported.
 */
export function parseLibraryBackup(rawJson: string): LibraryBackupPayload | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<LibraryBackupPayload>;
    if (!parsed || parsed.version !== 1) {
      return null;
    }
    if (!Array.isArray(parsed.favoriteIds) || !Array.isArray(parsed.playlists)) {
      return null;
    }

    const favoriteIds = parsed.favoriteIds.filter((id): id is string => typeof id === 'string');
    const playlists: Playlist[] = [];

    for (const item of parsed.playlists) {
      if (
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        item.name.trim().length > 0 &&
        Array.isArray(item.trackIds)
      ) {
        playlists.push({
          id: item.id,
          name: item.name.trim(),
          trackIds: item.trackIds.filter((id): id is string => typeof id === 'string'),
          createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        });
      }
    }

    return {
      version: 1,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
      favoriteIds: Array.from(new Set(favoriteIds)),
      playlists,
    };
  } catch {
    return null;
  }
}

/**
 * Saves a Blob directly to the user's local drive as a file download.
 * Works reliably across desktop Windows browsers (Edge/Chrome/Firefox/Safari),
 * GitHub Pages, and embedded preview iframes without blocking dialogs.
 */
export async function saveBlobToLocalDrive(
  blob: Blob,
  filename: string
): Promise<'download'> {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'download';
}
