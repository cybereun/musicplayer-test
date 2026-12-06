import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { FolderPlus } from 'lucide-react';
import { MusicAudioEngine } from './audio/audioEngine';
import { getOrCreateSynthTrackBlob, getOrCreateSynthTrackUrl } from './audio/synthGenerator';
import { EqualizerPopover } from './components/EqualizerPopover';
import { MiniPlayer } from './components/MiniPlayer';
import { NowPlayingView } from './components/NowPlayingView';
import { PlayerBar } from './components/PlayerBar';
import { QueueDrawer } from './components/QueueDrawer';
import { Sidebar } from './components/Sidebar';
import { TitleBar } from './components/TitleBar';
import { TrackListView } from './components/TrackListView';
import { BUILTIN_TRACKS, EQ_PRESETS } from './data/library';
import type { NavSection, Playlist, RepeatMode, Track } from './types/music';
import {
  buildTrackDownloadFilename,
  parseLibraryBackup,
  saveBlobToLocalDrive,
  serializeLibraryBackup,
} from './utils/localSave';
import {
  deleteLocalTrackFromBrowserDb,
  loadLocalTracksFromBrowserDb,
  saveLocalTrackToBrowserDb,
} from './utils/localTrackStore';
import {
  addTrackToPlaylist,
  createPlaylistItem,
  cycleRepeatMode,
  filterTracks,
  getNextTrackIndex,
  getPrevTrackIndex,
  parseLocalFilename,
  removeTrackFromPlaylist,
  toggleFavoriteId,
} from './utils/playerLogic';

const STORAGE_KEYS = {
  favorites: 'sorigyeol_favorites_v1',
  playlists: 'sorigyeol_playlists_v1',
  theme: 'sorigyeol_theme_v1',
  volume: 'sorigyeol_volume_v1',
};

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const engineRef = useRef<MusicAudioEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new MusicAudioEngine();
  }
  const engine = engineRef.current;

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const localBlobsRef = useRef<Map<string, Blob>>(new Map());

  // Core library & user data
  const [tracks, setTracks] = useState<Track[]>(BUILTIN_TRACKS);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readJsonStorage<string[]>(STORAGE_KEYS.favorites, [])
  );
  const [playlists, setPlaylists] = useState<Playlist[]>(() =>
    readJsonStorage<Playlist[]>(STORAGE_KEYS.playlists, [])
  );

  // Navigation & UI state
  const [activeNav, setActiveNav] = useState<NavSection>({ kind: 'library' });
  const [searchQuery, setSearchQuery] = useState('');
  const [isDark, setIsDark] = useState<boolean>(() =>
    readJsonStorage<boolean>(STORAGE_KEYS.theme, false)
  );
  const [isWindowed, setIsWindowed] = useState(false);
  const [isMiniPlayer, setIsMiniPlayer] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [eqOpen, setEqOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Playback state
  const [queueIds, setQueueIds] = useState<string[]>(() => BUILTIN_TRACKS.map((t) => t.id));
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(BUILTIN_TRACKS[0]?.id ?? null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(BUILTIN_TRACKS[0]?.duration ?? 0);
  const [volume, setVolume] = useState<number>(() =>
    readJsonStorage<number>(STORAGE_KEYS.volume, 0.8)
  );
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('all');
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [eqGains, setEqGains] = useState<number[]>([0, 0, 0, 0, 0]);
  const [eqPresetId, setEqPresetId] = useState<string>('flat');

  // Keep refs for event listeners
  const queueIdsRef = useRef(queueIds);
  const currentTrackIdRef = useRef(currentTrackId);
  const tracksRef = useRef(tracks);
  const shuffleRef = useRef(shuffle);
  const repeatRef = useRef(repeat);

  queueIdsRef.current = queueIds;
  currentTrackIdRef.current = currentTrackId;
  tracksRef.current = tracks;
  shuffleRef.current = shuffle;
  repeatRef.current = repeat;

  // Hydrate previously imported local tracks from IndexedDB on startup
  useEffect(() => {
    let active = true;
    void loadLocalTracksFromBrowserDb().then((stored) => {
      if (!active || stored.length === 0) return;
      stored.forEach(({ track, blob }) => {
        localBlobsRef.current.set(track.id, blob);
      });
      const restoredTracks = stored.map((item) => item.track);
      setTracks((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const unique = restoredTracks.filter((t) => !existingIds.has(t.id));
        return [...unique, ...prev];
      });
      setQueueIds((prev) => {
        const existingIds = new Set(prev);
        const uniqueIds = restoredTracks.map((t) => t.id).filter((id) => !existingIds.has(id));
        return [...uniqueIds, ...prev];
      });
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(isDark));
    } catch {
      // Ignore storage quota errors
    }
  }, [isDark]);

  // Persist favorites & playlists
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
    } catch {
      // Ignore
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.playlists, JSON.stringify(playlists));
    } catch {
      // Ignore
    }
  }, [playlists]);

  useEffect(() => {
    engine.setVolume(volume, muted);
    try {
      window.localStorage.setItem(STORAGE_KEYS.volume, JSON.stringify(volume));
    } catch {
      // Ignore
    }
  }, [engine, volume, muted]);

  useEffect(() => {
    engine.setPlaybackRate(playbackRate);
  }, [engine, playbackRate]);

  useEffect(() => {
    engine.setEqGains(eqGains);
  }, [engine, eqGains]);

  const showNotice = useCallback((message: string) => {
    setStatusNotice(message);
  }, []);

  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => setStatusNotice(null), 3000);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  // Resolve playable URL for any track
  const resolveTrackUrl = useCallback((track: Track): string | null => {
    if (track.source === 'local') {
      return track.objectUrl ?? null;
    }
    if (track.synthStyle) {
      return getOrCreateSynthTrackUrl(track.synthStyle);
    }
    return null;
  }, []);

  const startTrackById = useCallback(
    async (trackId: string, autoPlay: boolean) => {
      const target = tracksRef.current.find((t) => t.id === trackId);
      if (!target) return;

      setCurrentTrackId(target.id);
      setCurrentTime(0);
      setDuration(target.duration);

      const url = resolveTrackUrl(target);
      if (!url) return;

      engine.loadSource(url);
      engine.setPlaybackRate(playbackRate);
      if (autoPlay) {
        const started = await engine.play();
        setIsPlaying(started);
      } else {
        engine.pause();
        setIsPlaying(false);
      }
    },
    [engine, playbackRate, resolveTrackUrl]
  );

  // Audio element listeners
  useEffect(() => {
    const audio = engine.element;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const handleLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };

    const handleEnded = () => {
      const list = queueIdsRef.current;
      const curIdx = list.indexOf(currentTrackIdRef.current ?? '');
      const nextIdx = getNextTrackIndex({
        currentIndex: curIdx,
        total: list.length,
        shuffle: shuffleRef.current,
        repeat: repeatRef.current,
        manual: false,
      });

      if (nextIdx === -1) {
        setIsPlaying(false);
        return;
      }

      if (nextIdx === curIdx && repeatRef.current === 'one') {
        engine.seek(0);
        void engine.play();
        return;
      }

      const nextId = list[nextIdx];
      if (nextId) {
        void startTrackById(nextId, true);
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, [engine, startTrackById]);

  const currentTrack = useMemo(
    () => tracks.find((t) => t.id === currentTrackId) ?? null,
    [tracks, currentTrackId]
  );

  const queueTracks = useMemo(() => {
    const byId = new Map(tracks.map((t) => [t.id, t]));
    return queueIds.map((id) => byId.get(id)).filter((t): t is Track => Boolean(t));
  }, [tracks, queueIds]);

  const upNextTracks = useMemo(() => {
    if (!currentTrackId) return queueTracks;
    const idx = queueTracks.findIndex((t) => t.id === currentTrackId);
    if (idx === -1) return queueTracks;
    return [...queueTracks.slice(idx + 1), ...queueTracks.slice(0, idx)];
  }, [queueTracks, currentTrackId]);

  const handleTogglePlay = useCallback(async () => {
    if (!currentTrack) {
      if (tracks.length > 0) {
        await startTrackById(tracks[0].id, true);
      }
      return;
    }

    if (isPlaying) {
      engine.pause();
      setIsPlaying(false);
      return;
    }

    if (!engine.element.src) {
      await startTrackById(currentTrack.id, true);
    } else {
      const ok = await engine.play();
      setIsPlaying(ok);
    }
  }, [currentTrack, tracks, isPlaying, engine, startTrackById]);

  const handleNext = useCallback(() => {
    const list = queueIdsRef.current;
    if (list.length === 0) return;
    const curIdx = list.indexOf(currentTrackIdRef.current ?? '');
    const nextIdx = getNextTrackIndex({
      currentIndex: curIdx,
      total: list.length,
      shuffle: shuffleRef.current,
      repeat: repeatRef.current,
      manual: true,
    });
    if (nextIdx >= 0 && list[nextIdx]) {
      void startTrackById(list[nextIdx], true);
    }
  }, [startTrackById]);

  const handlePrev = useCallback(() => {
    const list = queueIdsRef.current;
    if (list.length === 0) return;
    const curIdx = list.indexOf(currentTrackIdRef.current ?? '');
    const { index, restartCurrent } = getPrevTrackIndex({
      currentIndex: curIdx,
      total: list.length,
      currentTime: engine.element.currentTime || 0,
      repeat: repeatRef.current,
    });
    if (restartCurrent) {
      engine.seek(0);
      setCurrentTime(0);
      return;
    }
    if (index >= 0 && list[index]) {
      void startTrackById(list[index], true);
    }
  }, [engine, startTrackById]);

  const handleSeek = useCallback(
    (seconds: number) => {
      engine.seek(seconds);
      setCurrentTime(seconds);
    },
    [engine]
  );

  // Native desktop keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        void handleTogglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSeek((engine.element.currentTime || 0) + 5);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSeek(Math.max(0, (engine.element.currentTime || 0) - 5));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMuted(false);
        setVolume((v) => Math.min(1, Number((v + 0.05).toFixed(2))));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setVolume((v) => Math.max(0, Number((v - 0.05).toFixed(2))));
      } else if (e.key.toLowerCase() === 'm') {
        setMuted((m) => !m);
      } else if (e.key.toLowerCase() === 'n') {
        handleNext();
      } else if (e.key.toLowerCase() === 'p') {
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [engine, handleTogglePlay, handleSeek, handleNext, handlePrev]);

  // Local audio file import (file picker & drag-and-drop)
  const importAudioFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter(
        (file) =>
          file.type.startsWith('audio/') ||
          /\.(mp3|wav|ogg|flac|m4a|aac|opus)$/i.test(file.name)
      );

      if (files.length === 0) {
        showNotice('지원되는 오디오 파일(MP3, WAV, FLAC, M4A, OGG)을 선택해 주세요.');
        return;
      }

      const accents = ['#2D5A7B', '#6B5344', '#3E6259', '#5A4A78', '#7A5434'];
      const importedEntries = await Promise.all(
        files.map(
          (file, idx) =>
            new Promise<{ track: Track; file: File }>((resolve) => {
              const objectUrl = URL.createObjectURL(file);
              const meta = parseLocalFilename(file.name);
              const probe = new Audio();
              probe.preload = 'metadata';
              probe.src = objectUrl;

              const finish = (dur: number) => {
                resolve({
                  file,
                  track: {
                    id: `local-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
                    title: meta.title,
                    artist: meta.artist,
                    album: '내 컴퓨터 음악',
                    genre: '로컬 파일',
                    duration: Number.isFinite(dur) && dur > 0 ? Math.round(dur) : 180,
                    format: meta.format,
                    source: 'local',
                    objectUrl,
                    accentTint: accents[idx % accents.length],
                  },
                });
              };

              probe.onloadedmetadata = () => finish(probe.duration);
              probe.onerror = () => finish(180);
            })
        )
      );

      const imported = importedEntries.map((entry) => entry.track);
      importedEntries.forEach(({ track, file }) => {
        localBlobsRef.current.set(track.id, file);
        void saveLocalTrackToBrowserDb(track, file);
      });

      setTracks((prev) => [...imported, ...prev]);
      setQueueIds((prev) => [...imported.map((t) => t.id), ...prev]);
      setActiveNav({ kind: 'library' });
      showNotice(`로컬 음악 ${imported.length}곡을 보관함에 추가하고 저장했습니다.`);

      if (imported[0]) {
        void startTrackById(imported[0].id, true);
      }
    },
    [showNotice, startTrackById]
  );

  // Save any built-in or imported audio track directly to the user's local drive
  const handleSaveTrackToLocal = useCallback(
    async (track: Track) => {
      let blob: Blob | null = null;
      if (track.source === 'builtin' && track.synthStyle) {
        blob = getOrCreateSynthTrackBlob(track.synthStyle);
      } else if (track.source === 'local') {
        blob = localBlobsRef.current.get(track.id) ?? null;
        if (!blob && track.objectUrl) {
          try {
            const res = await fetch(track.objectUrl);
            blob = await res.blob();
          } catch {
            blob = null;
          }
        }
      }

      if (!blob) {
        showNotice('저장할 오디오 데이터를 찾지 못했습니다.');
        return;
      }

      const filename = buildTrackDownloadFilename(track);
      await saveBlobToLocalDrive(blob, filename);
      showNotice(`'${filename}' 파일을 로컬 드라이브에 저장했습니다.`);
    },
    [showNotice]
  );

  // Export favorites & playlists as a JSON backup file on the local drive
  const handleExportBackup = useCallback(async () => {
    const json = serializeLibraryBackup(favoriteIds, playlists);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    await saveBlobToLocalDrive(blob, 'sorigyeol-backup.json');
    showNotice('즐겨찾기와 재생목록 백업을 로컬 드라이브에 저장했습니다.');
  }, [favoriteIds, playlists, showNotice]);

  // Restore favorites & playlists from a local JSON backup file
  const handleImportBackupFile = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = parseLibraryBackup(text);
        if (!parsed) {
          showNotice('올바른 소리결 백업 JSON 파일이 아닙니다.');
          return;
        }
        setFavoriteIds(parsed.favoriteIds);
        setPlaylists(parsed.playlists);
        showNotice(
          `백업을 복원했습니다. (즐겨찾기 ${parsed.favoriteIds.length}곡 · 재생목록 ${parsed.playlists.length}개)`
        );
      } catch {
        showNotice('백업 파일을 읽지 못했습니다.');
      }
    },
    [showNotice]
  );

  const handlePlayTrackFromList = useCallback(
    (track: Track, listContext: Track[]) => {
      if (currentTrackId === track.id) {
        void handleTogglePlay();
        return;
      }
      setQueueIds(listContext.map((t) => t.id));
      void startTrackById(track.id, true);
    },
    [currentTrackId, handleTogglePlay, startTrackById]
  );

  const handlePlayAll = useCallback(
    (list: Track[], shouldShuffle: boolean) => {
      if (list.length === 0) return;
      setShuffle(shouldShuffle);
      setQueueIds(list.map((t) => t.id));
      const firstIndex = shouldShuffle ? Math.floor(Math.random() * list.length) : 0;
      void startTrackById(list[firstIndex].id, true);
    },
    [startTrackById]
  );

  const handleCreatePlaylist = useCallback(
    (name: string): { ok: boolean; error?: string } => {
      const trimmed = name.trim();
      if (!trimmed) {
        return { ok: false, error: '재생목록 이름을 입력해 주세요.' };
      }
      const created = createPlaylistItem(trimmed, playlists);
      if (!created) {
        return { ok: false, error: '같은 이름의 재생목록이 이미 있습니다.' };
      }
      setPlaylists((prev) => [...prev, created]);
      setActiveNav({ kind: 'playlist', playlistId: created.id });
      showNotice(`'${created.name}' 재생목록을 만들었습니다.`);
      return { ok: true };
    },
    [playlists, showNotice]
  );

  const handleAddTrackToPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      setPlaylists((prev) => addTrackToPlaylist(prev, playlistId, trackId));
      const pl = playlists.find((p) => p.id === playlistId);
      if (pl) {
        showNotice(`'${pl.name}' 재생목록에 곡을 추가했습니다.`);
      }
    },
    [playlists, showNotice]
  );

  const handleRemoveTrackFromPlaylist = useCallback((playlistId: string, trackId: string) => {
    setPlaylists((prev) => removeTrackFromPlaylist(prev, playlistId, trackId));
  }, []);

  const handleDeletePlaylist = useCallback((playlistId: string) => {
    setPlaylists((prev) => prev.filter((p) => p.id !== playlistId));
    setActiveNav({ kind: 'library' });
  }, []);

  const handleDeleteLocalTrack = useCallback(
    (trackId: string) => {
      const target = tracks.find((t) => t.id === trackId);
      if (target?.objectUrl) {
        URL.revokeObjectURL(target.objectUrl);
      }
      localBlobsRef.current.delete(trackId);
      void deleteLocalTrackFromBrowserDb(trackId);
      setTracks((prev) => prev.filter((t) => t.id !== trackId));
      setQueueIds((prev) => prev.filter((id) => id !== trackId));
      setFavoriteIds((prev) => prev.filter((id) => id !== trackId));
      setPlaylists((prev) =>
        prev.map((pl) => ({ ...pl, trackIds: pl.trackIds.filter((id) => id !== trackId) }))
      );
      if (currentTrackId === trackId) {
        engine.pause();
        setIsPlaying(false);
        setCurrentTrackId(null);
      }
    },
    [tracks, currentTrackId, engine]
  );

  const handleSelectEqPreset = useCallback((presetId: string) => {
    const preset = EQ_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setEqPresetId(preset.id);
    setEqGains([...preset.gains]);
  }, []);

  const handleChangeEqBand = useCallback((index: number, value: number) => {
    setEqPresetId('custom');
    setEqGains((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  }, []);

  // Drag & drop handlers
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void importAudioFiles(e.dataTransfer.files);
    }
  };

  // Compute currently visible tracks for TrackListView
  const activePlaylist =
    activeNav.kind === 'playlist'
      ? playlists.find((p) => p.id === activeNav.playlistId) ?? null
      : null;

  const displayedTracks = useMemo(() => {
    let base: Track[] = tracks;
    if (activeNav.kind === 'favorites') {
      base = tracks.filter((t) => favoriteIds.includes(t.id));
    } else if (activeNav.kind === 'playlist' && activePlaylist) {
      const byId = new Map(tracks.map((t) => [t.id, t]));
      base = activePlaylist.trackIds
        .map((id) => byId.get(id))
        .filter((t): t is Track => Boolean(t));
    }
    return filterTracks(base, searchQuery);
  }, [tracks, favoriteIds, activeNav, activePlaylist, searchQuery]);

  const currentTrackIsFav = currentTrack ? favoriteIds.includes(currentTrack.id) : false;

  // Compact Mini-Player Overlay Mode
  if (isMiniPlayer) {
    return (
      <MiniPlayer
        track={currentTrack}
        isPlaying={isPlaying}
        isDark={isDark}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        muted={muted}
        engine={engine}
        onTogglePlay={() => void handleTogglePlay()}
        onPrev={handlePrev}
        onNext={handleNext}
        onSeek={handleSeek}
        onToggleMute={() => setMuted((m) => !m)}
        onToggleTheme={() => setIsDark((d) => !d)}
        onExitMiniPlayer={() => setIsMiniPlayer(false)}
      />
    );
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`h-screen w-screen overflow-hidden flex items-center justify-center bg-[#E4E6EB] dark:bg-[#121212] transition-all ${
        isWindowed ? 'p-4 sm:p-8' : 'p-0'
      }`}
    >
      {/* Hidden local file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.flac,.ogg,.m4a"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            void importAudioFiles(e.target.files);
            e.target.value = '';
          }
        }}
        className="hidden"
        aria-hidden="true"
      />

      {/* Hidden local backup JSON restore input */}
      <input
        ref={backupInputRef}
        type="file"
        accept="application/json,.json"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void handleImportBackupFile(file);
            e.target.value = '';
          }
        }}
        className="hidden"
        aria-hidden="true"
      />

      {/* Main Windows 11 App Window Shell */}
      <div
        className={`relative flex flex-col w-full h-full overflow-hidden bg-[#FBFBFB] dark:bg-[#272727] text-[#1A1A1A] dark:text-[#F3F3F3] ${
          isWindowed
            ? 'max-w-[1280px] max-h-[820px] rounded-xl border border-black/14 dark:border-white/14 shadow-2xl'
            : ''
        }`}
      >
        <TitleBar
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (q.trim() && activeNav.kind === 'now-playing') {
              setActiveNav({ kind: 'library' });
            }
          }}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          isWindowed={isWindowed}
          onToggleWindowed={() => setIsWindowed((w) => !w)}
          onEnterMiniPlayer={() => {
            setEqOpen(false);
            setQueueOpen(false);
            setIsMiniPlayer(true);
          }}
          onToggleMobileMenu={() => {
            setEqOpen(false);
            setQueueOpen(false);
            setMobileMenuOpen((o) => !o);
          }}
        />

        {/* Workspace body: Navigation Rail + Main Content + Optional Queue Drawer */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          <Sidebar
            activeNav={activeNav}
            onSelectNav={(nav) => {
              setActiveNav(nav);
              setSearchQuery('');
            }}
            totalTrackCount={tracks.length}
            favoriteCount={favoriteIds.length}
            playlists={playlists}
            onCreatePlaylist={handleCreatePlaylist}
            onTriggerFileImport={() => fileInputRef.current?.click()}
            onExportBackup={() => void handleExportBackup()}
            onTriggerBackupImport={() => backupInputRef.current?.click()}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />

          <main className="flex-1 flex min-w-0 min-h-0 bg-[#FBFBFB] dark:bg-[#272727]">
            {activeNav.kind === 'now-playing' ? (
              <NowPlayingView
                track={currentTrack}
                isPlaying={isPlaying}
                isDark={isDark}
                isFavorite={currentTrackIsFav}
                playbackRate={playbackRate}
                engine={engine}
                upNext={upNextTracks}
                onToggleFavorite={(id) => setFavoriteIds((prev) => toggleFavoriteId(prev, id))}
                onSaveTrackToLocal={(t) => void handleSaveTrackToLocal(t)}
                onChangePlaybackRate={setPlaybackRate}
                onOpenEqualizer={() => setEqOpen(true)}
                onSelectTrack={(t) => void startTrackById(t.id, true)}
              />
            ) : (
              <TrackListView
                heading={
                  activeNav.kind === 'favorites'
                    ? '즐겨찾기'
                    : activePlaylist
                      ? activePlaylist.name
                      : '보관함'
                }
                subtitle={
                  activeNav.kind === 'favorites'
                    ? '하트를 눌러 저장한 좋아하는 음악'
                    : activePlaylist
                      ? '사용자 재생목록'
                      : '내장 트랙 및 로컬 오디오 파일'
                }
                tracks={displayedTracks}
                currentTrackId={currentTrackId}
                isPlaying={isPlaying}
                favoriteIds={favoriteIds}
                playlists={playlists}
                activePlaylistId={activePlaylist?.id}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
                onPlayTrack={handlePlayTrackFromList}
                onPlayAll={(shuf) => handlePlayAll(displayedTracks, shuf)}
                onToggleFavorite={(id) => setFavoriteIds((prev) => toggleFavoriteId(prev, id))}
                onSaveTrackToLocal={(t) => void handleSaveTrackToLocal(t)}
                onAddTrackToPlaylist={handleAddTrackToPlaylist}
                onRemoveTrackFromPlaylist={handleRemoveTrackFromPlaylist}
                onDeletePlaylist={handleDeletePlaylist}
                onDeleteLocalTrack={handleDeleteLocalTrack}
                onTriggerFileImport={() => fileInputRef.current?.click()}
              />
            )}

            <QueueDrawer
              open={queueOpen}
              queue={queueTracks}
              currentTrackId={currentTrackId}
              isPlaying={isPlaying}
              onSelectTrack={(t) => void startTrackById(t.id, true)}
              onClose={() => setQueueOpen(false)}
            />
          </main>
        </div>

        <PlayerBar
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
          muted={muted}
          shuffle={shuffle}
          repeat={repeat}
          isFavorite={currentTrackIsFav}
          eqOpen={eqOpen}
          queueOpen={queueOpen}
          onTogglePlay={() => void handleTogglePlay()}
          onPrev={handlePrev}
          onNext={handleNext}
          onSeek={handleSeek}
          onVolumeChange={(v) => {
            setMuted(false);
            setVolume(v);
          }}
          onToggleMute={() => setMuted((m) => !m)}
          onToggleShuffle={() => setShuffle((s) => !s)}
          onCycleRepeat={() => setRepeat((r) => cycleRepeatMode(r))}
          onToggleFavorite={(id) => setFavoriteIds((prev) => toggleFavoriteId(prev, id))}
          onToggleEq={() => setEqOpen((o) => !o)}
          onToggleQueue={() => setQueueOpen((o) => !o)}
          onOpenNowPlaying={() => setActiveNav({ kind: 'now-playing' })}
          onEnterMiniPlayer={() => {
            setEqOpen(false);
            setQueueOpen(false);
            setIsMiniPlayer(true);
          }}
        />

        {/* Equalizer flyout */}
        <EqualizerPopover
          open={eqOpen}
          gains={eqGains}
          activePresetId={eqPresetId}
          onSelectPreset={handleSelectEqPreset}
          onChangeBand={handleChangeEqBand}
          onReset={() => handleSelectEqPreset('flat')}
          onClose={() => setEqOpen(false)}
        />

        {/* Brief unobtrusive feedback toast */}
        {statusNotice && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-[96px] left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg text-[13px] font-medium bg-[#1F1F1F] dark:bg-[#F3F3F3] text-white dark:text-[#1A1A1A] shadow-lg whitespace-nowrap"
          >
            {statusNotice}
          </div>
        )}

        {/* Drag-and-drop overlay for local audio files */}
        {isDragOver && (
          <div className="absolute inset-0 z-50 bg-[#0067C0]/12 dark:bg-[#60CDFF]/15 backdrop-blur-xs flex items-center justify-center p-6 pointer-events-none">
            <div className="px-8 py-6 rounded-xl bg-white dark:bg-[#2C2C2C] border-2 border-dashed border-[#0067C0] dark:border-[#60CDFF] shadow-xl flex flex-col items-center gap-2 text-center">
              <FolderPlus size={28} className="text-[#0067C0] dark:text-[#60CDFF]" />
              <p className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#F3F3F3]">
                음악 파일을 여기에 놓으세요
              </p>
              <p className="text-[12.5px] text-[#666666] dark:text-[#A3A3A3]">
                MP3, WAV, FLAC, M4A, OGG 파일을 바로 재생할 수 있습니다.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
