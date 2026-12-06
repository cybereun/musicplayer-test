import { Pause, Play, X } from 'lucide-react';
import type { Track } from '../types/music';
import { formatTime } from '../utils/playerLogic';
import { CoverArt } from './CoverArt';

interface QueueDrawerProps {
  open: boolean;
  queue: Track[];
  currentTrackId: string | null;
  isPlaying: boolean;
  onSelectTrack: (track: Track) => void;
  onClose: () => void;
}

export function QueueDrawer({
  open,
  queue,
  currentTrackId,
  isPlaying,
  onSelectTrack,
  onClose,
}: QueueDrawerProps) {
  if (!open) return null;

  return (
    <>
      <button
        type="button"
        aria-label="재생 대기열 배경 닫기"
        onClick={onClose}
        className="lg:hidden fixed inset-0 z-30 bg-black/35"
      />
      <aside
        aria-label="재생 대기열"
        className="fixed lg:static top-12 bottom-[84px] right-0 z-30 w-[300px] max-w-[85vw] shrink-0 border-l border-black/10 dark:border-white/10 bg-[#F7F7F7] dark:bg-[#232323] shadow-2xl lg:shadow-none flex flex-col min-h-0"
      >
      <div className="px-4 py-3.5 border-b border-black/8 dark:border-white/8 flex items-center justify-between">
        <div>
          <h2 className="text-[14px] font-semibold text-[#1A1A1A] dark:text-[#F3F3F3]">
            재생 대기열
          </h2>
          <p className="text-[12px] text-[#666666] dark:text-[#9A9A9A] font-mono-tabular">
            {queue.length}곡
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="재생 대기열 닫기"
          className="w-8 h-8 rounded-md flex items-center justify-center text-[#525252] dark:text-[#BDBDBD] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      <ul className="flex-1 overflow-y-auto fluent-scroll p-2 space-y-0.5">
        {queue.map((track) => {
          const isCurrent = track.id === currentTrackId;
          return (
            <li key={track.id}>
              <button
                type="button"
                onClick={() => onSelectTrack(track)}
                className={`w-full px-2.5 py-2 rounded-md flex items-center gap-3 text-left transition-colors ${
                  isCurrent
                    ? 'bg-[#0067C0]/[0.1] dark:bg-[#60CDFF]/[0.14]'
                    : 'hover:bg-black/[0.045] dark:hover:bg-white/[0.06]'
                }`}
              >
                <CoverArt
                  src={track.coverUrl}
                  alt={`${track.title} 앨범 커버`}
                  accentTint={track.accentTint}
                  sizeClass="w-9 h-9"
                  roundedClass="rounded"
                  iconSize={15}
                />
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-[13px] truncate ${
                      isCurrent
                        ? 'font-semibold text-[#0067C0] dark:text-[#60CDFF]'
                        : 'font-medium text-[#1A1A1A] dark:text-[#F3F3F3]'
                    }`}
                  >
                    {track.title}
                  </div>
                  <div className="text-[11.5px] text-[#666666] dark:text-[#9E9E9E] truncate">
                    {track.artist}
                  </div>
                </div>
                <div className="shrink-0 flex items-center gap-1.5 text-[11.5px] font-mono-tabular text-[#6B6B6B] dark:text-[#9E9E9E]">
                  {isCurrent ? (
                    isPlaying ? (
                      <Pause size={13} fill="currentColor" className="text-[#0067C0] dark:text-[#60CDFF]" />
                    ) : (
                      <Play size={13} fill="currentColor" className="text-[#0067C0] dark:text-[#60CDFF]" />
                    )
                  ) : (
                    formatTime(track.duration)
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
      </aside>
    </>
  );
}
