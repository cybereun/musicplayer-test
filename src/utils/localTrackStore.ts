import type { Track } from '../types/music';

const DB_NAME = 'sorigyeol_local_tracks_db';
const DB_VERSION = 1;
const STORE_NAME = 'tracks';

interface StoredLocalTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number;
  format: string;
  accentTint: string;
  blob: Blob;
  savedAt: number;
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveLocalTrackToBrowserDb(track: Track, blob: Blob): Promise<void> {
  const db = await openDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record: StoredLocalTrack = {
        id: track.id,
        title: track.title,
        artist: track.artist,
        album: track.album,
        genre: track.genre,
        duration: track.duration,
        format: track.format,
        accentTint: track.accentTint,
        blob,
        savedAt: Date.now(),
      };
      store.put(record);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function loadLocalTracksFromBrowserDb(): Promise<
  Array<{ track: Track; blob: Blob }>
> {
  const db = await openDb();
  if (!db) return [];

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const records = (req.result as StoredLocalTrack[] | undefined) ?? [];
        records.sort((a, b) => b.savedAt - a.savedAt);
        const hydrated = records.map((rec) => {
          const objectUrl = URL.createObjectURL(rec.blob);
          const track: Track = {
            id: rec.id,
            title: rec.title,
            artist: rec.artist,
            album: rec.album,
            genre: rec.genre,
            duration: rec.duration,
            format: rec.format,
            source: 'local',
            objectUrl,
            accentTint: rec.accentTint,
          };
          return { track, blob: rec.blob };
        });
        db.close();
        resolve(hydrated);
      };
      req.onerror = () => {
        db.close();
        resolve([]);
      };
    } catch {
      db.close();
      resolve([]);
    }
  });
}

export async function deleteLocalTrackFromBrowserDb(trackId: string): Promise<void> {
  const db = await openDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(trackId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
