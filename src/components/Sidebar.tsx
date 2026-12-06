import { useState, type FormEvent } from 'react';
import {
  Disc3,
  Download,
  FolderPlus,
  Heart,
  Library,
  ListMusic,
  Plus,
  Upload,
  X,
} from 'lucide-react';
import type { NavSection, Playlist } from '../types/music';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  totalTrackCount: number;
  favoriteCount: number;
  playlists: Playlist[];
  onCreatePlaylist: (name: string) => { ok: boolean; error?: string };
  onTriggerFileImport: () => void;
  onExportBackup: () => void;
  onTriggerBackupImport: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeNav,
  onSelectNav,
  totalTrackCount,
  favoriteCount,
  playlists,
  onCreatePlaylist,
  onTriggerFileImport,
  onExportBackup,
  onTriggerBackupImport,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = onCreatePlaylist(newName);
    if (!result.ok) {
      setErrorMsg(result.error ?? '재생목록 이름을 입력해 주세요.');
      return;
    }
    setNewName('');
    setErrorMsg('');
    setCreating(false);
  };

  const handleNavClick = (nav: NavSection) => {
    onSelectNav(nav);
    onCloseMobile();
  };

  const isSelected = (kind: NavSection['kind'], playlistId?: string) => {
    if (activeNav.kind !== kind) return false;
    if (kind === 'playlist') {
      return activeNav.kind === 'playlist' && activeNav.playlistId === playlistId;
    }
    return true;
  };

  const navItemClass = (active: boolean) =>
    `w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-md text-[13.5px] transition-colors text-left whitespace-nowrap ${
      active
        ? 'bg-black/[0.07] dark:bg-white/[0.09] text-[#0067C0] dark:text-[#60CDFF] font-semibold'
        : 'text-[#2B2B2B] dark:text-[#E2E2E2] hover:bg-black/[0.045] dark:hover:bg-white/[0.05] font-medium'
    }`;

  const content = (
    <div className="h-full flex flex-col bg-[#F3F3F3] dark:bg-[#202020] select-none">
      <nav aria-label="음악 탐색" className="flex-1 overflow-y-auto fluent-scroll px-3 py-3 space-y-5">
        {/* Primary views */}
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => handleNavClick({ kind: 'library' })}
            aria-current={isSelected('library') ? 'page' : undefined}
            className={navItemClass(isSelected('library'))}
          >
            <span className="flex items-center gap-3 min-w-0">
              <Library size={17} strokeWidth={1.9} className="shrink-0" aria-hidden="true" />
              <span className="truncate">보관함</span>
            </span>
            <span className="text-[12px] text-[#6B6B6B] dark:text-[#9A9A9A] font-mono-tabular">
              {totalTrackCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick({ kind: 'now-playing' })}
            aria-current={isSelected('now-playing') ? 'page' : undefined}
            className={navItemClass(isSelected('now-playing'))}
          >
            <span className="flex items-center gap-3 min-w-0">
              <Disc3 size={17} strokeWidth={1.9} className="shrink-0" aria-hidden="true" />
              <span className="truncate">지금 재생 중</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick({ kind: 'favorites' })}
            aria-current={isSelected('favorites') ? 'page' : undefined}
            className={navItemClass(isSelected('favorites'))}
          >
            <span className="flex items-center gap-3 min-w-0">
              <Heart size={17} strokeWidth={1.9} className="shrink-0" aria-hidden="true" />
              <span className="truncate">즐겨찾기</span>
            </span>
            <span className="text-[12px] text-[#6B6B6B] dark:text-[#9A9A9A] font-mono-tabular">
              {favoriteCount}
            </span>
          </button>
        </div>

        {/* Hairline divider */}
        <div className="border-t border-black/8 dark:border-white/8" />

        {/* Playlists section */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-3 py-1">
            <span className="text-[12px] font-semibold text-[#616161] dark:text-[#A3A3A3]">
              재생목록
            </span>
            <button
              type="button"
              onClick={() => {
                setCreating((prev) => !prev);
                setErrorMsg('');
              }}
              aria-label="새 재생목록 만들기"
              title="새 재생목록 만들기"
              className="w-7 h-7 rounded-md flex items-center justify-center text-[#424242] dark:text-[#CFCFCF] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
            >
              {creating ? <X size={14} /> : <Plus size={15} />}
            </button>
          </div>

          {creating && (
            <form onSubmit={handleSubmit} className="px-1 pb-2 space-y-1.5">
              <input
                type="text"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="새 재생목록 이름"
                aria-label="새 재생목록 이름"
                autoFocus
                className="w-full h-8 px-2.5 text-[13px] rounded-md bg-white dark:bg-[#2C2C2C] text-[#1A1A1A] dark:text-[#F3F3F3] border border-black/15 dark:border-white/15 focus:outline-none focus:border-[#0067C0] dark:focus:border-[#60CDFF]"
              />
              {errorMsg && (
                <p role="alert" className="text-[11.5px] text-[#C42B1C] dark:text-[#FF99A4] px-1">
                  {errorMsg}
                </p>
              )}
              <div className="flex items-center gap-1.5">
                <button
                  type="submit"
                  className="flex-1 h-7 rounded-md text-[12px] font-medium bg-[#0067C0] dark:bg-[#60CDFF] text-white dark:text-[#111111] hover:opacity-90 transition-opacity"
                >
                  만들기
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreating(false);
                    setNewName('');
                    setErrorMsg('');
                  }}
                  className="h-7 px-2.5 rounded-md text-[12px] text-[#525252] dark:text-[#BDBDBD] hover:bg-black/6 dark:hover:bg-white/8 transition-colors"
                >
                  취소
                </button>
              </div>
            </form>
          )}

          {playlists.length === 0 ? (
            <p className="px-3 py-2 text-[12.5px] text-[#757575] dark:text-[#969696]">
              + 버튼을 눌러 재생목록을 만들어 보세요.
            </p>
          ) : (
            <div className="space-y-0.5">
              {playlists.map((playlist) => (
                <button
                  key={playlist.id}
                  type="button"
                  onClick={() => handleNavClick({ kind: 'playlist', playlistId: playlist.id })}
                  aria-current={isSelected('playlist', playlist.id) ? 'page' : undefined}
                  className={navItemClass(isSelected('playlist', playlist.id))}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <ListMusic size={16} strokeWidth={1.85} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{playlist.name}</span>
                  </span>
                  <span className="text-[12px] text-[#6B6B6B] dark:text-[#9A9A9A] font-mono-tabular">
                    {playlist.trackIds.length}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* Bottom local file import & drive backup actions */}
      <div className="p-3 border-t border-black/8 dark:border-white/8 space-y-2">
        <button
          type="button"
          onClick={onTriggerFileImport}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-md text-[13px] font-medium bg-white dark:bg-[#2C2C2C] text-[#1A1A1A] dark:text-[#F3F3F3] border border-black/10 dark:border-white/10 hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap"
        >
          <FolderPlus size={16} aria-hidden="true" />
          <span>로컬 음악 파일 열기</span>
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onExportBackup}
            title="즐겨찾기와 재생목록을 로컬 드라이브에 JSON 파일로 저장"
            className="h-8 px-2 rounded-md text-[12px] font-medium flex items-center justify-center gap-1.5 text-[#3B3B3B] dark:text-[#D4D4D4] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] border border-black/8 dark:border-white/8 transition-colors whitespace-nowrap"
          >
            <Download size={13} aria-hidden="true" />
            <span>백업 저장</span>
          </button>
          <button
            type="button"
            onClick={onTriggerBackupImport}
            title="로컬 드라이브에서 백업 JSON 파일 불러오기"
            className="h-8 px-2 rounded-md text-[12px] font-medium flex items-center justify-center gap-1.5 text-[#3B3B3B] dark:text-[#D4D4D4] hover:bg-black/[0.05] dark:hover:bg-white/[0.07] border border-black/8 dark:border-white/8 transition-colors whitespace-nowrap"
          >
            <Upload size={13} aria-hidden="true" />
            <span>백업 복원</span>
          </button>
        </div>

        <p className="text-[11px] text-center text-[#707070] dark:text-[#949494]">
          MP3 · WAV · FLAC · M4A 로컬 저장 지원
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:block w-[244px] shrink-0 border-r border-black/8 dark:border-white/8">
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div className="w-[260px] h-full shadow-2xl border-r border-black/10 dark:border-white/10">
            {content}
          </div>
          <button
            type="button"
            aria-label="탐색 메뉴 닫기"
            onClick={onCloseMobile}
            className="flex-1 bg-black/35"
          />
        </div>
      )}
    </>
  );
}
