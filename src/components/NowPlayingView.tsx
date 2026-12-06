import { Download, Heart, SlidersHorizontal, Play } from 'lucide-react';
import type { MusicAudioEngine } from '../audio/audioEngine';
import { PLAYBACK_RATES } from '../data/library';
import type { Track } from '../types/music';
import { formatTime } from '../utils/playerLogic';
import { CoverArt } from './CoverArt';
import { SpectrumVisualizer } from './SpectrumVisualizer';

interface NowPlayingViewProps {
  track: Track | null;
  isPlaying: boolean;
  isDark: boolean;
  isFavorite: boolean;
  playbackRate: number;
  engine: MusicAudioEngine;
  upNext: Track[];
  onToggleFavorite: (trackId: string) => void;
  onSaveTrackToLocal: (track: Track) => void;
  onChangePlaybackRate: (rate: number) => void;
  onOpenEqualizer: () => void;
  onSelectTrack: (track: Track) => void;
}

export function NowPlayingView({
  track,
  isPlaying,
  isDark,
  isFavorite,
  playbackRate,
  engine,
  upNext,
  onToggleFavorite,
  onSaveTrackToLocal,
  onChangePlaybackRate,
  onOpenEqualizer,
  onSelectTrack,
}: NowPlayingViewProps) {
  if (!track) {
    return (
      <section className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <p className="text-[16px] font-semibold text-[#1A1A1A] dark:text-[#F3F3F3]">
          재생 중인 곡이 없습니다
        </p>
        <p className="text-[13px] text-[#666666] dark:text-[#9E9E9E] mt-1">
          보관함에서 듣고 싶은 음악을 선택해 주세요.
        </p>
      </section>
    );
  }

  return (
    <section className="flex-1 overflow-y-auto fluent-scroll px-6 sm:px-10 py-8">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
        {/* Left: Focal album artwork */}
        <div className="flex flex-col items-center lg:items-start">
          <div className="w-full max-w-[300px] lg:max-w-[320px] shadow-xl rounded-xl overflow-hidden">
            <CoverArt
              src={track.coverUrl}
              alt={`${track.title} 앨범 커버`}
              accentTint={track.accentTint}
              sizeClass="w-full aspect-square"
              roundedClass="rounded-xl"
              iconSize={64}
            />
          </div>
        </div>

        {/* Right: Track details, live visualizer, and audio settings */}
        <div className="space-y-6 min-w-0">
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-[#1A1A1A] dark:text-[#F5F5F5] leading-snug text-balance">
                  {track.title}
                </h1>
                <p className="text-[16px] font-medium text-[#4A4A4A] dark:text-[#CCCCCC]">
                  {track.artist}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleFavorite(track.id)}
                aria-label={isFavorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
                className={`w-10 h-10 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                  isFavorite
                    ? 'border-[#D13438]/30 bg-[#D13438]/10 text-[#D13438] dark:text-[#FF7885]'
                    : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#2F2F2F] text-[#525252] dark:text-[#CFCFCF] hover:bg-black/[0.04] dark:hover:bg-white/[0.08]'
                }`}
              >
                <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#666666] dark:text-[#A3A3A3]">
              <span>{track.album}</span>
              <span aria-hidden="true">·</span>
              <span>{track.genre}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{track.format}</span>
            </div>

            {track.note && (
              <p className="text-[14px] leading-relaxed text-[#525252] dark:text-[#BDBDBD] pt-1 max-w-2xl">
                {track.note}
              </p>
            )}
          </div>

          {/* Live audio spectrum visualizer */}
          <div className="p-4 rounded-lg bg-[#F5F5F5] dark:bg-[#222222] border border-black/8 dark:border-white/8 space-y-3">
            <div className="flex items-center justify-between text-[12px] text-[#616161] dark:text-[#9E9E9E]">
              <span>오디오 스펙트럼</span>
              <span className="font-mono-tabular">
                {isPlaying ? '재생 중' : '일시정지됨'}
              </span>
            </div>
            <SpectrumVisualizer
              engine={engine}
              isPlaying={isPlaying}
              isDark={isDark}
              barCount={40}
              height={96}
            />
          </div>

          {/* Playback speed & Equalizer quick controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1 border-t border-black/8 dark:border-white/8">
            <div className="flex items-center gap-2">
              <span className="text-[12.5px] font-medium text-[#616161] dark:text-[#A3A3A3] mr-1">
                재생 속도
              </span>
              <div className="flex items-center gap-1 p-1 rounded-md bg-black/[0.045] dark:bg-white/[0.06]">
                {PLAYBACK_RATES.map((rate) => {
                  const active = playbackRate === rate;
                  return (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => onChangePlaybackRate(rate)}
                      className={`px-2.5 py-1 rounded text-[12px] font-mono-tabular transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-[#3A3A3A] text-[#0067C0] dark:text-[#60CDFF] font-semibold shadow-xs'
                          : 'text-[#525252] dark:text-[#BDBDBD] hover:text-[#1A1A1A] dark:hover:text-white'
                      }`}
                    >
                      {rate}x
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSaveTrackToLocal(track)}
                className="h-9 px-3.5 rounded-md text-[13px] font-medium flex items-center gap-2 bg-white dark:bg-[#2F2F2F] text-[#1A1A1A] dark:text-[#F3F3F3] border border-black/10 dark:border-white/10 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] transition-colors whitespace-nowrap"
              >
                <Download size={14} aria-hidden="true" />
                <span>로컬에 저장</span>
              </button>

              <button
                type="button"
                onClick={onOpenEqualizer}
                className="h-9 px-3.5 rounded-md text-[13px] font-medium flex items-center gap-2 bg-white dark:bg-[#2F2F2F] text-[#1A1A1A] dark:text-[#F3F3F3] border border-black/10 dark:border-white/10 hover:bg-black/[0.04] dark:hover:bg-white/[0.07] transition-colors whitespace-nowrap"
              >
                <SlidersHorizontal size={14} aria-hidden="true" />
                <span>이퀄라이저 설정</span>
              </button>
            </div>
          </div>

          {/* Up next preview */}
          {upNext.length > 0 && (
            <div className="pt-2 space-y-2.5">
              <h2 className="text-[13.5px] font-semibold text-[#1A1A1A] dark:text-[#EFEFEF]">
                다음 재생 대기열
              </h2>
              <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06] border-t border-black/8 dark:border-white/8">
                {upNext.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTrack(item)}
                    className="w-full py-2.5 px-3 rounded-md flex items-center justify-between gap-3 text-left hover:bg-black/[0.035] dark:hover:bg-white/[0.05] transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CoverArt
                        src={item.coverUrl}
                        alt={`${item.title} 앨범 커버`}
                        accentTint={item.accentTint}
                        sizeClass="w-9 h-9"
                        roundedClass="rounded"
                        iconSize={16}
                      />
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-medium text-[#1A1A1A] dark:text-[#F3F3F3] truncate">
                          {item.title}
                        </div>
                        <div className="text-[12px] text-[#666666] dark:text-[#9E9E9E] truncate">
                          {item.artist}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-[#666666] dark:text-[#A3A3A3]">
                      <span className="text-[12px] font-mono-tabular">
                        {formatTime(item.duration)}
                      </span>
                      <Play
                        size={13}
                        fill="currentColor"
                        className="opacity-0 group-hover:opacity-100 text-[#0067C0] dark:text-[#60CDFF] transition-opacity"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
