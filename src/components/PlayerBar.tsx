import {
  Heart,
  ListMusic,
  Pause,
  PictureInPicture2,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { RepeatMode, Track } from '../types/music';
import { formatTime } from '../utils/playerLogic';
import { CoverArt } from './CoverArt';

interface PlayerBarProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  isFavorite: boolean;
  eqOpen: boolean;
  queueOpen: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleFavorite: (trackId: string) => void;
  onToggleEq: () => void;
  onToggleQueue: () => void;
  onOpenNowPlaying: () => void;
  onEnterMiniPlayer: () => void;
}

export function PlayerBar({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  muted,
  shuffle,
  repeat,
  isFavorite,
  eqOpen,
  queueOpen,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onCycleRepeat,
  onToggleFavorite,
  onToggleEq,
  onToggleQueue,
  onOpenNowPlaying,
  onEnterMiniPlayer,
}: PlayerBarProps) {
  const safeDuration = duration > 0 ? duration : currentTrack?.duration ?? 0;
  const progressPct = safeDuration > 0 ? Math.min(100, (currentTime / safeDuration) * 100) : 0;
  const effectiveVolume = muted ? 0 : volume;
  const volPct = Math.round(effectiveVolume * 100);

  const repeatLabel =
    repeat === 'off' ? '반복 끄기' : repeat === 'all' ? '전체 반복' : '한 곡 반복';

  return (
    <footer
      aria-label="음악 재생 컨트롤"
      className="shrink-0 bg-[#F3F3F3] dark:bg-[#202020] border-t border-black/8 dark:border-white/8 px-3 sm:px-5 py-2.5 md:py-0 md:h-[84px] flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-6 select-none"
    >
      {/* Mobile-only compact top row: track info + primary transport */}
      <div className="flex md:hidden items-center justify-between gap-2 w-full min-w-0">
        {currentTrack ? (
          <button
            type="button"
            onClick={onOpenNowPlaying}
            aria-label="지금 재생 중 화면 보기"
            className="flex items-center gap-2.5 min-w-0 flex-1 text-left rounded-md"
          >
            <CoverArt
              src={currentTrack.coverUrl}
              alt={`${currentTrack.title} 앨범 커버`}
              accentTint={currentTrack.accentTint}
              sizeClass="w-10 h-10"
              roundedClass="rounded-md"
              iconSize={18}
            />
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-[#1A1A1A] dark:text-[#F5F5F5] truncate">
                {currentTrack.title}
              </div>
              <div className="text-[11.5px] text-[#616161] dark:text-[#A3A3A3] truncate">
                {currentTrack.artist}
              </div>
            </div>
          </button>
        ) : (
          <div className="text-[13px] text-[#666666] dark:text-[#9E9E9E] truncate">
            재생할 곡을 선택하세요
          </div>
        )}

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            disabled={!currentTrack}
            aria-label="모바일 이전 곡"
            className="w-8 h-8 rounded-md flex items-center justify-center text-[#1A1A1A] dark:text-[#F3F3F3] hover:bg-black/6 dark:hover:bg-white/8 disabled:opacity-35"
          >
            <SkipBack size={16} fill="currentColor" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={!currentTrack}
            aria-label={isPlaying ? '모바일 일시정지' : '모바일 재생'}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#0067C0] dark:bg-[#60CDFF] text-white dark:text-[#111111] disabled:opacity-40 shadow-sm"
          >
            {isPlaying ? (
              <Pause size={16} fill="currentColor" />
            ) : (
              <Play size={16} fill="currentColor" className="ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!currentTrack}
            aria-label="모바일 다음 곡"
            className="w-8 h-8 rounded-md flex items-center justify-center text-[#1A1A1A] dark:text-[#F3F3F3] hover:bg-black/6 dark:hover:bg-white/8 disabled:opacity-35"
          >
            <SkipForward size={16} fill="currentColor" />
          </button>
        </div>
      </div>

      {/* Desktop Left: Active track summary */}
      <div className="hidden md:flex items-center gap-3 min-w-0 md:w-[230px] lg:w-[290px]">
        {currentTrack ? (
          <>
            <button
              type="button"
              onClick={onOpenNowPlaying}
              aria-label="지금 재생 중 화면 보기"
              className="flex items-center gap-3 min-w-0 text-left rounded-md p-1 -m-1 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-colors"
            >
              <CoverArt
                src={currentTrack.coverUrl}
                alt={`${currentTrack.title} 앨범 커버`}
                accentTint={currentTrack.accentTint}
                sizeClass="w-12 h-12"
                roundedClass="rounded-md"
                iconSize={20}
              />
              <div className="min-w-0">
                <div
                  data-testid="active-track-title"
                  className="text-[13.5px] font-semibold text-[#1A1A1A] dark:text-[#F5F5F5] truncate"
                >
                  {currentTrack.title}
                </div>
                <div className="text-[12px] text-[#616161] dark:text-[#A3A3A3] truncate">
                  {currentTrack.artist}
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onToggleFavorite(currentTrack.id)}
              aria-label={isFavorite ? '현재 곡 즐겨찾기 해제' : '현재 곡 즐겨찾기 추가'}
              className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                isFavorite
                  ? 'text-[#D13438] dark:text-[#FF7885]'
                  : 'text-[#666666] dark:text-[#A3A3A3] hover:bg-black/6 dark:hover:bg-white/8'
              }`}
            >
              <Heart size={15} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
          </>
        ) : (
          <div className="text-[13px] text-[#666666] dark:text-[#9E9E9E]">재생할 곡을 선택하세요</div>
        )}
      </div>

      {/* Center: Transport buttons (desktop) + Seek bar (all viewports) */}
      <div className="w-full md:flex-1 md:max-w-xl flex flex-col items-center gap-1.5 min-w-0">
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleShuffle}
            aria-label={shuffle ? '셔플 끄기' : '셔플 켜기'}
            aria-pressed={shuffle}
            title="셔플"
            className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
              shuffle
                ? 'text-[#0067C0] dark:text-[#60CDFF] bg-[#0067C0]/10 dark:bg-[#60CDFF]/15'
                : 'text-[#525252] dark:text-[#BDBDBD] hover:bg-black/6 dark:hover:bg-white/8'
            }`}
          >
            <Shuffle size={15} />
          </button>

          <button
            type="button"
            onClick={onPrev}
            disabled={!currentTrack}
            aria-label="이전 곡"
            title="이전 곡 (P)"
            className="w-8 h-8 rounded-md flex items-center justify-center text-[#1A1A1A] dark:text-[#F3F3F3] hover:bg-black/6 dark:hover:bg-white/8 disabled:opacity-35 transition-colors"
          >
            <SkipBack size={17} fill="currentColor" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            disabled={!currentTrack}
            aria-label={isPlaying ? '일시정지' : '재생'}
            title={isPlaying ? '일시정지 (Space)' : '재생 (Space)'}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-[#0067C0] dark:bg-[#60CDFF] text-white dark:text-[#111111] hover:opacity-92 active:scale-95 disabled:opacity-40 transition-all shadow-sm"
          >
            {isPlaying ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" className="ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!currentTrack}
            aria-label="다음 곡"
            title="다음 곡 (N)"
            className="w-8 h-8 rounded-md flex items-center justify-center text-[#1A1A1A] dark:text-[#F3F3F3] hover:bg-black/6 dark:hover:bg-white/8 disabled:opacity-35 transition-colors"
          >
            <SkipForward size={17} fill="currentColor" />
          </button>

          <button
            type="button"
            onClick={onCycleRepeat}
            aria-label={`반복 모드: ${repeatLabel}`}
            title={repeatLabel}
            className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
              repeat !== 'off'
                ? 'text-[#0067C0] dark:text-[#60CDFF] bg-[#0067C0]/10 dark:bg-[#60CDFF]/15'
                : 'text-[#525252] dark:text-[#BDBDBD] hover:bg-black/6 dark:hover:bg-white/8'
            }`}
          >
            {repeat === 'one' ? <Repeat1 size={15} /> : <Repeat size={15} />}
          </button>
        </div>

        {/* Seek bar row */}
        <div className="w-full flex items-center gap-2.5">
          <span
            data-testid="elapsed-time"
            className="text-[11px] sm:text-[11.5px] font-mono-tabular text-[#616161] dark:text-[#A3A3A3] w-9 sm:w-10 text-right shrink-0"
          >
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(1, safeDuration)}
            step={0.5}
            value={Math.min(currentTime, Math.max(1, safeDuration))}
            disabled={!currentTrack}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="재생 위치 조절"
            style={{
              background: `linear-gradient(to right, var(--fluent-accent) ${progressPct}%, rgba(128,128,128,0.28) ${progressPct}%)`,
            }}
            className="fluent-slider flex-1 h-1 rounded-full min-w-0"
          />
          <span className="text-[11px] sm:text-[11.5px] font-mono-tabular text-[#616161] dark:text-[#A3A3A3] w-9 sm:w-10 shrink-0">
            {formatTime(safeDuration)}
          </span>
        </div>
      </div>

      {/* Right: Equalizer, Queue, Volume, Mini-player */}
      <div className="hidden md:flex items-center justify-end gap-1.5 md:w-[230px] lg:w-[290px] shrink-0">
        <button
          type="button"
          onClick={onToggleEq}
          aria-label="이퀄라이저 열기"
          aria-expanded={eqOpen}
          title="이퀄라이저"
          className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
            eqOpen
              ? 'text-[#0067C0] dark:text-[#60CDFF] bg-[#0067C0]/10 dark:bg-[#60CDFF]/15'
              : 'text-[#525252] dark:text-[#BDBDBD] hover:bg-black/6 dark:hover:bg-white/8'
          }`}
        >
          <SlidersHorizontal size={16} />
        </button>

        <button
          type="button"
          onClick={onToggleQueue}
          aria-label="재생 대기열 열기"
          aria-expanded={queueOpen}
          title="재생 대기열"
          className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
            queueOpen
              ? 'text-[#0067C0] dark:text-[#60CDFF] bg-[#0067C0]/10 dark:bg-[#60CDFF]/15'
              : 'text-[#525252] dark:text-[#BDBDBD] hover:bg-black/6 dark:hover:bg-white/8'
          }`}
        >
          <ListMusic size={16} />
        </button>

        <div className="flex items-center gap-1.5 pl-1">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted || volume === 0 ? '음소거 해제' : '음소거'}
            title={muted || volume === 0 ? '음소거 해제 (M)' : '음소거 (M)'}
            className="w-8 h-8 rounded-md flex items-center justify-center text-[#525252] dark:text-[#BDBDBD] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
          >
            {muted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={effectiveVolume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="음량 조절"
            style={{
              background: `linear-gradient(to right, var(--fluent-accent) ${volPct}%, rgba(128,128,128,0.28) ${volPct}%)`,
            }}
            className="fluent-slider w-20 lg:w-22 h-1 rounded-full"
          />
        </div>

        <button
          type="button"
          onClick={onEnterMiniPlayer}
          aria-label="미니 플레이어 모드"
          title="미니 플레이어"
          className="w-8 h-8 rounded-md flex items-center justify-center text-[#525252] dark:text-[#BDBDBD] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
        >
          <PictureInPicture2 size={16} />
        </button>
      </div>
    </footer>
  );
}
