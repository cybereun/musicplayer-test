import { RotateCcw, X } from 'lucide-react';
import { EQ_BANDS, EQ_PRESETS } from '../data/library';

interface EqualizerPopoverProps {
  open: boolean;
  gains: number[];
  activePresetId: string;
  onSelectPreset: (presetId: string) => void;
  onChangeBand: (index: number, gain: number) => void;
  onReset: () => void;
  onClose: () => void;
}

export function EqualizerPopover({
  open,
  gains,
  activePresetId,
  onSelectPreset,
  onChangeBand,
  onReset,
  onClose,
}: EqualizerPopoverProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="5밴드 이퀄라이저"
      className="fixed bottom-[92px] right-4 sm:right-6 z-40 w-[330px] sm:w-[360px] rounded-xl bg-white dark:bg-[#2C2C2C] border border-black/12 dark:border-white/12 shadow-2xl p-4 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[14px] font-semibold text-[#1A1A1A] dark:text-[#F3F3F3]">
          이퀄라이저
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onReset}
            aria-label="이퀄라이저 초기화"
            title="초기화"
            className="h-7 px-2 rounded-md text-[12px] flex items-center gap-1 text-[#525252] dark:text-[#BDBDBD] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>초기화</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="이퀄라이저 닫기"
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#525252] dark:text-[#BDBDBD] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        {EQ_PRESETS.map((preset) => {
          const active = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset.id)}
              className={`px-2.5 py-1.5 rounded-md text-[12px] font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#0067C0] dark:bg-[#60CDFF] text-white dark:text-[#111111]'
                  : 'bg-black/[0.05] dark:bg-white/[0.07] text-[#333333] dark:text-[#DCDCDC] hover:bg-black/[0.09] dark:hover:bg-white/[0.12]'
              }`}
            >
              {preset.name}
            </button>
          );
        })}
      </div>

      {/* 5-band sliders */}
      <div className="space-y-3 pt-1">
        {EQ_BANDS.map((band, index) => {
          const value = gains[index] ?? 0;
          const pct = ((value + 12) / 24) * 100;
          return (
            <div key={band.id} className="grid grid-cols-[52px_1fr_44px] items-center gap-3">
              <label
                htmlFor={`eq-band-${band.id}`}
                className="text-[12px] font-mono-tabular text-[#555555] dark:text-[#B5B5B5]"
              >
                {band.label}
              </label>
              <input
                id={`eq-band-${band.id}`}
                type="range"
                min={-12}
                max={12}
                step={1}
                value={value}
                onChange={(e) => onChangeBand(index, Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, var(--fluent-accent) ${pct}%, rgba(128,128,128,0.25) ${pct}%)`,
                }}
                className="fluent-slider w-full h-1 rounded-full"
              />
              <span className="text-[12px] text-right font-mono-tabular text-[#1A1A1A] dark:text-[#EDEDED]">
                {value > 0 ? `+${value}` : value}dB
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
