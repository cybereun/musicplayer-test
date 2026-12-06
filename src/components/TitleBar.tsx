import {
  Menu,
  Minus,
  Maximize2,
  Minimize2,
  Moon,
  PictureInPicture2,
  Search,
  Sun,
  X,
} from 'lucide-react';

interface TitleBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isWindowed: boolean;
  onToggleWindowed: () => void;
  onEnterMiniPlayer: () => void;
  onToggleMobileMenu: () => void;
}

export function TitleBar({
  searchQuery,
  onSearchChange,
  isDark,
  onToggleTheme,
  isWindowed,
  onToggleWindowed,
  onEnterMiniPlayer,
  onToggleMobileMenu,
}: TitleBarProps) {
  return (
    <header className="h-12 shrink-0 flex items-center justify-between gap-4 px-3 sm:px-4 bg-[#F3F3F3] dark:bg-[#202020] border-b border-black/8 dark:border-white/8 select-none">
      {/* Left: Mobile nav toggle + Windows App Title */}
      <div className="flex items-center gap-2.5 min-w-0 shrink-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label="탐색 메뉴 열기"
          className="md:hidden w-9 h-9 rounded-md flex items-center justify-center text-[#1A1A1A] dark:text-[#F3F3F3] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
        >
          <Menu size={18} />
        </button>

        <div className="flex items-center gap-2.5 pl-1">
          <div
            aria-hidden="true"
            className="w-6 h-6 rounded-[6px] bg-[#0067C0] dark:bg-[#60CDFF] text-white dark:text-[#111111] flex items-center justify-center shrink-0"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <rect x="2" y="7" width="2.2" height="6" rx="1.1" fill="currentColor" />
              <rect x="6.9" y="3" width="2.2" height="10" rx="1.1" fill="currentColor" />
              <rect x="11.8" y="5.5" width="2.2" height="7.5" rx="1.1" fill="currentColor" />
            </svg>
          </div>
          <span className="text-[14px] font-semibold tracking-tight text-[#1A1A1A] dark:text-[#F3F3F3] whitespace-nowrap">
            소리결
          </span>
        </div>
      </div>

      {/* Center: Windows 11 integrated search bar */}
      <div className="flex-1 max-w-md mx-auto">
        <div className="relative flex items-center">
          <Search
            size={15}
            aria-hidden="true"
            className="absolute left-3 text-[#616161] dark:text-[#A3A3A3] pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="곡, 아티스트, 앨범 검색"
            aria-label="음악 검색"
            className="w-full h-8 pl-9 pr-8 text-[13px] rounded-md bg-white dark:bg-[#2C2C2C] text-[#1A1A1A] dark:text-[#F3F3F3] placeholder:text-[#757575] dark:placeholder:text-[#999999] border border-black/10 dark:border-white/10 border-b-black/20 dark:border-b-white/15 focus:outline-none focus:border-[#0067C0] dark:focus:border-[#60CDFF] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="검색어 지우기"
              className="absolute right-1.5 w-6 h-6 rounded flex items-center justify-center text-[#616161] dark:text-[#A3A3A3] hover:bg-black/6 dark:hover:bg-white/10 transition-colors"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Right: Theme toggle & Native Windows Caption Controls */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
          title={isDark ? '라이트 모드' : '다크 모드'}
          className="w-9 h-8 rounded-md flex items-center justify-center text-[#424242] dark:text-[#D4D4D4] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <button
          type="button"
          onClick={onEnterMiniPlayer}
          aria-label="미니 플레이어로 전환"
          title="미니 플레이어 (항상 위 모드)"
          className="w-9 h-8 rounded-md flex items-center justify-center text-[#424242] dark:text-[#D4D4D4] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
        >
          <PictureInPicture2 size={16} />
        </button>

        <div className="hidden sm:flex items-center ml-1 pl-1 border-l border-black/10 dark:border-white/10">
          <button
            type="button"
            onClick={onEnterMiniPlayer}
            aria-label="최소화 (미니 플레이어)"
            title="최소화 (미니 플레이어)"
            className="w-10 h-8 rounded-md flex items-center justify-center text-[#424242] dark:text-[#D4D4D4] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
          >
            <Minus size={15} />
          </button>
          <button
            type="button"
            onClick={onToggleWindowed}
            aria-label={isWindowed ? '창 최대화' : '창 크기 복원'}
            title={isWindowed ? '최대화' : '창 모드 보기'}
            className="w-10 h-8 rounded-md flex items-center justify-center text-[#424242] dark:text-[#D4D4D4] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
          >
            {isWindowed ? <Maximize2 size={13} /> : <Minimize2 size={13} />}
          </button>
        </div>
      </div>
    </header>
  );
}
