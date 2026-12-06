import { useState } from 'react';
import {
  Download,
  FolderPlus,
  Heart,
  ListPlus,
  Pause,
  Play,
  Shuffle,
  Trash2,
  Music,
} from 'lucide-react';
import type { Playlist, Track } from '../types/music';
import { formatTime, getTotalDuration } from '../utils/playerLogic';
import { CoverArt } from './CoverArt';

interface TrackListViewProps {
  heading: string;
  subtitle: string;
  tracks: Track[];
  currentTrackId: string | null;
  isPlaying: boolean;
  favoriteIds: string[];
  playlists: Playlist[];
  activePlaylistId?: string;
  searchQuery: string;
  onClearSearch: () => void;
  onPlayTrack: (track: Track, listContext: Track[]) => void;
  onPlayAll: (shuffle: boolean) => void;
  onToggleFavorite: (trackId: string) => void;
  onSaveTrackToLocal: (track: Track) => void;
  onAddTrackToPlaylist: (playlistId: string, trackId: string) => void;
  onRemoveTrackFromPlaylist?: (playlistId: string, trackId: string) => void;
  onDeletePlaylist?: (playlistId: string) => void;
  onDeleteLocalTrack: (trackId: string) => void;
  onTriggerFileImport: () => void;
}

export function TrackListView({
  heading,
  subtitle,
  tracks,
  currentTrackId,
  isPlaying,
  favoriteIds,
  playlists,
  activePlaylistId,
  searchQuery,
  onClearSearch,
  onPlayTrack,
  onPlayAll,
  onToggleFavorite,
  onSaveTrackToLocal,
  onAddTrackToPlaylist,
  onRemoveTrackFromPlaylist,
  onDeletePlaylist,
  onDeleteLocalTrack,
  onTriggerFileImport,
}: TrackListViewProps) {
  const [openMenuTrackId, setOpenMenuTrackId] = useState<string | null>(null);
  const totalSec = getTotalDuration(tracks);

  return (
    <section className="flex-1 flex flex-col min-w-0 min-h-0">
      {/* Header banner */}
      <div className="px-6 sm:px-8 pt-7 pb-5 border-b border-black/8 dark:border-white/8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <h1 className="text-[26px] sm:text-[28px] font-bold tracking-tight text-[#1A1A1A] dark:text-[#F5F5F5] leading-tight">
            {heading}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#616161] dark:text-[#A3A3A3]">
            <span>{subtitle}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{tracks.length}곡</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">총 {formatTime(totalSec)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={tracks.length === 0}
            onClick={() => onPlayAll(false)}
            className="h-9 px-4 rounded-md text-[13px] font-semibold flex items-center gap-2 bg-[#0067C0] dark:bg-[#60CDFF] text-white dark:text-[#111111] hover:opacity-92 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity whitespace-nowrap shrink-0"
          >
            <Play size={14} fill="currentColor" aria-hidden="true" />
            <span>전체 재생</span>
          </button>

          <button
            type="button"
            disabled={tracks.length === 0}
            onClick={() => onPlayAll(true)}
            className="h-9 px-3.5 rounded-md text-[13px] font-medium flex items-center gap-2 bg-white dark:bg-[#2F2F2F] text-[#1A1A1A] dark:text-[#F3F3F3] border border-black/10 dark:border-white/10 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Shuffle size={14} aria-hidden="true" />
            <span>셔플</span>
          </button>

          {activePlaylistId && onDeletePlaylist && (
            <button
              type="button"
              onClick={() => onDeletePlaylist(activePlaylistId)}
              aria-label="현재 재생목록 삭제"
              title="재생목록 삭제"
              className="h-9 px-3 rounded-md text-[13px] font-medium flex items-center gap-1.5 text-[#B42318] dark:text-[#FF99A4] hover:bg-[#B42318]/8 dark:hover:bg-[#FF99A4]/12 transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 size={14} aria-hidden="true" />
              <span className="hidden sm:inline">삭제</span>
            </button>
          )}
        </div>
      </div>

      {/* Track table or empty state */}
      <div className="flex-1 overflow-y-auto fluent-scroll px-4 sm:px-8 py-4">
        {tracks.length === 0 ? (
          <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-6 py-12 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-black/[0.05] dark:bg-white/[0.06] flex items-center justify-center text-[#616161] dark:text-[#A3A3A3]">
              <Music size={22} aria-hidden="true" />
            </div>
            <div className="space-y-1 max-w-sm">
              <p className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#F3F3F3]">
                {searchQuery
                  ? `'${searchQuery}'에 맞는 곡이 없습니다`
                  : activePlaylistId
                    ? '아직 재생목록에 담긴 곡이 없습니다'
                    : '표시할 음악이 없습니다'}
              </p>
              <p className="text-[13px] text-[#666666] dark:text-[#9E9E9E]">
                {searchQuery
                  ? '다른 제목이나 아티스트 이름으로 다시 검색해 보세요.'
                  : activePlaylistId
                    ? '보관함에서 각 곡 오른쪽의 재생목록 추가 버튼으로 곡을 담아 보세요.'
                    : '즐겨찾기 하트를 누르거나 PC에 있는 음악 파일을 불러와 감상할 수 있습니다.'}
              </p>
            </div>
            {searchQuery ? (
              <button
                type="button"
                onClick={onClearSearch}
                className="h-9 px-4 rounded-md text-[13px] font-medium bg-white dark:bg-[#2F2F2F] text-[#1A1A1A] dark:text-[#F3F3F3] border border-black/12 dark:border-white/12 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] transition-colors"
              >
                검색 초기화
              </button>
            ) : !activePlaylistId ? (
              <button
                type="button"
                onClick={onTriggerFileImport}
                className="h-9 px-4 rounded-md text-[13px] font-medium flex items-center gap-2 bg-[#0067C0] dark:bg-[#60CDFF] text-white dark:text-[#111111] hover:opacity-92 transition-opacity"
              >
                <FolderPlus size={15} aria-hidden="true" />
                <span>로컬 음악 불러오기</span>
              </button>
            ) : null}
          </div>
        ) : (
          <div className="w-full">
            {/* Table column header */}
            <div className="grid grid-cols-[40px_minmax(0,1fr)_auto] lg:grid-cols-[40px_minmax(0,1.6fr)_minmax(0,1fr)_88px_142px] items-center gap-3 px-3 pb-2 text-[12px] font-medium text-[#6B6B6B] dark:text-[#9A9A9A] border-b border-black/8 dark:border-white/8 select-none">
              <span className="text-center">#</span>
              <span>제목 · 아티스트</span>
              <span className="hidden lg:block">앨범 · 장르</span>
              <span className="hidden lg:block text-right">시간</span>
              <span className="text-right">작업</span>
            </div>

            {/* Rows */}
            <ul className="divide-y divide-black/[0.045] dark:divide-white/[0.05] mt-1">
              {tracks.map((track, idx) => {
                const isCurrent = currentTrackId === track.id;
                const isTrackPlaying = isCurrent && isPlaying;
                const isFav = favoriteIds.includes(track.id);
                const menuOpen = openMenuTrackId === track.id;

                return (
                  <li
                    key={track.id}
                    className={`group relative grid grid-cols-[40px_minmax(0,1fr)_auto] lg:grid-cols-[40px_minmax(0,1.6fr)_minmax(0,1fr)_88px_142px] items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
                      isCurrent
                        ? 'bg-[#0067C0]/[0.08] dark:bg-[#60CDFF]/[0.11]'
                        : 'hover:bg-black/[0.035] dark:hover:bg-white/[0.045]'
                    }`}
                  >
                    {/* Index / Play button */}
                    <div className="flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => onPlayTrack(track, tracks)}
                        aria-label={`${track.title} ${isTrackPlaying ? '일시정지' : '재생'}`}
                        className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                          isCurrent
                            ? 'text-[#0067C0] dark:text-[#60CDFF]'
                            : 'text-[#666666] dark:text-[#A0A0A0] hover:text-[#1A1A1A] dark:hover:text-white'
                        }`}
                      >
                        {isTrackPlaying ? (
                          <Pause size={15} fill="currentColor" />
                        ) : (
                          <>
                            <span
                              className={`text-[12.5px] font-mono-tabular ${
                                isCurrent ? 'hidden' : 'group-hover:hidden'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <Play
                              size={15}
                              fill="currentColor"
                              className={isCurrent ? 'block' : 'hidden group-hover:block'}
                            />
                          </>
                        )}
                      </button>
                    </div>

                    {/* Artwork + Title + Artist (clickable button to play) */}
                    <button
                      type="button"
                      onClick={() => onPlayTrack(track, tracks)}
                      className="flex items-center gap-3 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-[#0067C0] dark:focus-visible:outline-[#60CDFF] rounded"
                    >
                      <CoverArt
                        src={track.coverUrl}
                        alt={`${track.title} 앨범 커버`}
                        accentTint={track.accentTint}
                        sizeClass="w-10 h-10"
                        roundedClass="rounded"
                        iconSize={18}
                      />
                      <div className="min-w-0">
                        <div
                          className={`text-[14px] font-medium truncate ${
                            isCurrent
                              ? 'text-[#0067C0] dark:text-[#60CDFF] font-semibold'
                              : 'text-[#1A1A1A] dark:text-[#F3F3F3]'
                          }`}
                        >
                          {track.title}
                        </div>
                        <div className="text-[12.5px] text-[#666666] dark:text-[#A3A3A3] truncate">
                          {track.artist}
                          <span className="lg:hidden"> · {formatTime(track.duration)}</span>
                        </div>
                      </div>
                    </button>

                    {/* Album & genre metadata (unboxed text with ·) */}
                    <div className="hidden lg:flex items-center gap-1.5 min-w-0 text-[13px] text-[#5C5C5C] dark:text-[#A3A3A3]">
                      <span className="truncate">{track.album}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0 text-[12px] text-[#787878] dark:text-[#8E8E8E]">
                        {track.genre}
                      </span>
                    </div>

                    {/* Duration */}
                    <div className="hidden lg:block text-right text-[12.5px] font-mono-tabular text-[#616161] dark:text-[#A3A3A3]">
                      {formatTime(track.duration)}
                    </div>

                    {/* Row actions */}
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(track.id)}
                        aria-label={`${track.title} ${isFav ? '즐겨찾기 해제' : '즐겨찾기 추가'}`}
                        title={isFav ? '즐겨찾기 해제' : '즐겨찾기'}
                        className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                          isFav
                            ? 'text-[#D13438] dark:text-[#FF7885]'
                            : 'text-[#737373] dark:text-[#999999] hover:bg-black/6 dark:hover:bg-white/8 hover:text-[#1A1A1A] dark:hover:text-white'
                        }`}
                      >
                        <Heart size={15} fill={isFav ? 'currentColor' : 'none'} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onSaveTrackToLocal(track)}
                        aria-label={`${track.title} 로컬 드라이브에 저장`}
                        title="로컬 드라이브에 저장"
                        className="w-8 h-8 rounded-md flex items-center justify-center text-[#737373] dark:text-[#999999] hover:bg-black/6 dark:hover:bg-white/8 hover:text-[#0067C0] dark:hover:text-[#60CDFF] transition-colors"
                      >
                        <Download size={15} />
                      </button>

                      {/* Add to playlist dropdown */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenuTrackId((prev) => (prev === track.id ? null : track.id))
                          }
                          aria-label={`${track.title} 재생목록에 추가`}
                          aria-expanded={menuOpen}
                          title="재생목록에 추가"
                          className="w-8 h-8 rounded-md flex items-center justify-center text-[#737373] dark:text-[#999999] hover:bg-black/6 dark:hover:bg-white/8 hover:text-[#1A1A1A] dark:hover:text-white transition-colors"
                        >
                          <ListPlus size={15} />
                        </button>

                        {menuOpen && (
                          <div
                            role="menu"
                            className="absolute right-0 top-9 z-30 w-48 py-1.5 rounded-lg bg-white dark:bg-[#2C2C2C] border border-black/12 dark:border-white/12 shadow-lg"
                          >
                            <div className="px-3 py-1 text-[11.5px] font-semibold text-[#666666] dark:text-[#A3A3A3]">
                              재생목록에 추가
                            </div>
                            {playlists.length === 0 ? (
                              <div className="px-3 py-2 text-[12px] text-[#757575] dark:text-[#9A9A9A]">
                                왼쪽 메뉴에서 재생목록을 먼저 만들어 주세요.
                              </div>
                            ) : (
                              playlists.map((pl) => {
                                const alreadyIn = pl.trackIds.includes(track.id);
                                return (
                                  <button
                                    key={pl.id}
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      onAddTrackToPlaylist(pl.id, track.id);
                                      setOpenMenuTrackId(null);
                                    }}
                                    className="w-full px-3 py-1.5 text-left text-[13px] flex items-center justify-between gap-2 text-[#1A1A1A] dark:text-[#F3F3F3] hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                                  >
                                    <span className="truncate">{pl.name}</span>
                                    {alreadyIn && (
                                      <span className="text-[11px] text-[#0067C0] dark:text-[#60CDFF] shrink-0">
                                        추가됨
                                      </span>
                                    )}
                                  </button>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>

                      {/* Remove from playlist or delete local track */}
                      {activePlaylistId && onRemoveTrackFromPlaylist ? (
                        <button
                          type="button"
                          onClick={() => onRemoveTrackFromPlaylist(activePlaylistId, track.id)}
                          aria-label={`${track.title} 재생목록에서 제거`}
                          title="재생목록에서 제거"
                          className="w-8 h-8 rounded-md flex items-center justify-center text-[#737373] dark:text-[#999999] hover:text-[#B42318] dark:hover:text-[#FF99A4] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : track.source === 'local' ? (
                        <button
                          type="button"
                          onClick={() => onDeleteLocalTrack(track.id)}
                          aria-label={`${track.title} 보관함에서 삭제`}
                          title="보관함에서 삭제"
                          className="w-8 h-8 rounded-md flex items-center justify-center text-[#737373] dark:text-[#999999] hover:text-[#B42318] dark:hover:text-[#FF99A4] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
