import {
  Maximize2,
  Moon,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { MusicAudioEngine } from '../audio/audioEngine';
import type { Track } from '../types/music';
import { formatTime } from '../utils/playerLogic';
import { CoverArt } from './CoverArt';
import { SpectrumVisualizer } from './SpectrumVisualizer';

interface MiniPlayerProps {
  track: Track | null;
  isPlaying: boolean;
  isDark: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  engine: MusicAudioEngine;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onToggleMute: () => void;
  onToggleTheme: () => void;
  onExitMiniPlayer: () => void;
}

export function MiniPlayer({
  track,
  isPlaying,
  isDark,
  currentTime,
  duration,
  volume,
  muted,
  engine,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onToggleMute,
  onToggleTheme,
  onExitMiniPlayer,
}: MiniPlayerProps) {
  const safeDuration = duration > 0 ? duration : track?.duration ?? 0;
  const progressPct = safeDuration > 0 ? Math.min(100, (currentTime / safeDuration) * 100) : 0;

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-[#EAEAEA] dark:bg-[#141414]">
      <div
        role="region"
        aria-label="미니 플레이어 창"
        className="w-full max-w-[368px] rounded-xl overflow-hidden bg-[#F9F9F9] dark:bg-[#242424] border border-black/12 dark:border-white/12 shadow-2xl"
      >
        {/* Mini Window Title Bar */}
        <div className="h-10 px-3 flex items-center justify-between bg-[#F0F0F0] dark:bg-[#1E1E1E] border-b border-black/8 dark:border-white/8 select-none">
          <span className="text-[12.5px] font-semibold text-[#1A1A1A] dark:text-[#EFEFEF]">
            소리결 · 미니 플레이어
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
              className="w-7 h-7 rounded flex items-center justify-center text-[#525252] dark:text-[#C4C4C4] hover:bg-black/6 dark:hover:bg-white/10 transition-colors"
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <button
              type="button"
              onClick={onExitMiniPlayer}
              aria-label="전체 창으로 복원"
              title="전체 창으로 복원"
              className="h-7 px-2 rounded flex items-center gap-1 text-[12px] font-medium text-[#0067C0] dark:text-[#60CDFF] hover:bg-[#0067C0]/10 dark:hover:bg-[#60CDFF]/15 transition-colors whitespace-nowrap"
            >
              <Maximize2 size={13} aria-hidden="true" />
              <span>전체 화면</span>
            </button>
          </div>
        </div>

        {/* Cover & info */}
        <div className="p-4 space-y-4">
          <div className="flex items-center gap-3.5">
            <CoverArt
              src={track?.coverUrl}
              alt={track ? `${track.title} 앨범 커버` : '기본 앨범 커버'}
              accentTint={track?.accentTint}
              sizeClass="w-16 h-16"
              roundedClass="rounded-lg"
              iconSize={28}
            />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#F5F5F5] truncate">
                {track?.title ?? '재생 중인 곡 없음'}
              </div>
              <div className="text-[13px] text-[#616161] dark:text-[#A3A3A3] truncate">
                {track?.artist ?? '곡을 선택해 주세요'}
              </div>
              <div className="text-[11.5px] text-[#7A7A7A] dark:text-[#8E8E8E] truncate">
                {track?.album ?? ''}
              </div>
            </div>
          </div>

          {/* Mini live visualizer */}
          <div className="px-2 py-2 rounded-md bg-black/[0.035] dark:bg-white/[0.04]">
            <SpectrumVisualizer
              engine={engine}
              isPlaying={isPlaying}
              isDark={isDark}
              barCount={24}
              height={40}
            />
          </div>

          {/* Seek bar */}
          <div className="space-y-1">
            <input
              type="range"
              min={0}
              max={Math.max(1, safeDuration)}
              step={0.5}
              value={Math.min(currentTime, Math.max(1, safeDuration))}
              disabled={!track}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="미니 플레이어 재생 위치"
              style={{
                background: `linear-gradient(to right, var(--fluent-accent) ${progressPct}%, rgba(128,128,128,0.28) ${progressPct}%)`,
              }}
              className="fluent-slider w-full h-1 rounded-full"
            />
            <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[#666666] dark:text-[#9E9E9E]">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(safeDuration)}</span>
            </div>
          </div>

          {/* Transport buttons */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted || volume === 0 ? '음소거 해제' : '음소거'}
              className="w-9 h-9 rounded-md flex items-center justify-center text-[#525252] dark:text-[#BDBDBD] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
            >
              {muted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPrev}
                disabled={!track}
                aria-label="이전 곡"
                className="w-9 h-9 rounded-md flex items-center justify-center text-[#1A1A1A] dark:text-[#F3F3F3] hover:bg-black/6 dark:hover:bg-white/8 disabled:opacity-35 transition-colors"
              >
                <SkipBack size={18} fill="currentColor" />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                disabled={!track}
                aria-label={isPlaying ? '일시정지' : '재생'}
                className="w-11 h-11 rounded-full flex items-center justify-center bg-[#0067C0] dark:bg-[#60CDFF] text-white dark:text-[#111111] hover:opacity-92 transition-opacity shadow-sm"
              >
                {isPlaying ? (
                  <Pause size={19} fill="currentColor" />
                ) : (
                  <Play size={19} fill="currentColor" className="ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={onNext}
                disabled={!track}
                aria-label="다음 곡"
                className="w-9 h-9 rounded-md flex items-center justify-center text-[#1A1A1A] dark:text-[#F3F3F3] hover:bg-black/6 dark:hover:bg-white/8 disabled:opacity-35 transition-colors"
              >
                <SkipForward size={18} fill="currentColor" />
              </button>
            </div>

            <div className="w-9" aria-hidden="true" />
          </div>
        </div>
      </div>
    </main>
  );
}
