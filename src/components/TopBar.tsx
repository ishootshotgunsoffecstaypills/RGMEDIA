import React, { useState, useRef, useEffect } from 'react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import {
  Bell,
  Clock,
  LogIn,
  LogOut,
  Menu,
  Pencil,
  Search,
  ThumbsUp,
  Upload,
  User,
  Video,
} from 'lucide-react';
import { SidebarRoute, VideoItem } from '../types';
import { ChannelBadges } from './ChannelBadges';
import { UserAvatar } from './UserAvatar';

interface TopBarProps {
  searchQuery: string;
  currentUser: SupabaseUser | null;
  displayName: string;
  currentAvatarUrl?: string;
  isVerified?: boolean;
  isAdmin?: boolean;
  recentVideos: VideoItem[];
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onToggleSidebar: () => void;
  onGoHome: () => void;
  onOpenUpload: () => void;
  onOpenEditProfile: () => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onSignOut: () => void;
  onOpenVideo: (videoId: string) => void;
  onNavigate: (route: SidebarRoute) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  searchQuery,
  currentUser,
  displayName,
  currentAvatarUrl,
  isVerified,
  isAdmin,
  recentVideos,
  onSearchChange,
  onSearchSubmit,
  onToggleSidebar,
  onGoHome,
  onOpenUpload,
  onOpenEditProfile,
  onOpenAuth,
  onSignOut,
  onOpenVideo,
  onNavigate,
}) => {
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifSeen, setNotifSeen] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setShowAccount(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
  };

  const notifItems = recentVideos.slice(0, 5);
  const unreadCount = notifSeen ? 0 : notifItems.length;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-[50px] bg-white border-b border-[#e8e8e8] flex items-center justify-between px-3 md:px-5 gap-3">
      {/* Left: Hamburger + R&G Media Logo */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Mostrar u ocultar menú lateral"
          title="Guía"
          className="w-8 h-8 flex items-center justify-center text-[#666] hover:text-[#222] hover:bg-[#f2f2f2] rounded-[2px] transition-colors focus-visible:outline-2 focus-visible:outline-[#167ac6]"
        >
          <Menu className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onGoHome}
          aria-label="Inicio de R&G Media"
          className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#167ac6] rounded-[2px]"
        >
          <img
            src="/assets/aistudio/image_ed365997.png"
            alt="R&G Media"
            className="h-[26px] md:h-[28px] w-auto object-contain block"
          />
        </button>
      </div>

      {/* Center: Classic Rectangular Search Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex-1 max-w-[600px] flex items-center min-w-0 mx-2"
        role="search"
      >
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar"
          aria-label="Buscar videos"
          className="flex-1 min-w-0 h-[30px] px-2.5 text-[14px] text-[#222] bg-white border border-[#ccc] border-r-0 rounded-l-[2px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.07)] focus:outline-none focus:border-[#1c62b9] focus:z-10 placeholder:text-[#888]"
        />
        <button
          type="submit"
          aria-label="Buscar"
          title="Buscar"
          className="w-[62px] h-[30px] flex items-center justify-center bg-[#f8f8f8] hover:bg-[#f0f0f0] active:bg-[#e8e8e8] border border-[#d3d3d3] rounded-r-[2px] text-[#666] hover:text-[#222] shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#167ac6]"
        >
          <Search className="w-[15px] h-[15px]" />
        </button>
      </form>

      {/* Right: Upload Button + Notifications + Auth/Avatar */}
      <div className="flex items-center gap-2 md:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenUpload}
          className="rg-classic-btn h-[28px] px-2.5 md:px-3 text-[12px] font-medium rounded-[2px] flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#167ac6]"
        >
          <Upload className="w-3.5 h-3.5 text-[#555]" />
          <span className="hidden sm:inline">Subir video</span>
        </button>

        {/* Notifications (Yellow Theme, 100% real uploads) */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifs((v) => !v);
              setShowAccount(false);
              setNotifSeen(true);
            }}
            aria-label="Notificaciones"
            title="Notificaciones"
            className="relative w-8 h-8 flex items-center justify-center text-[#666] hover:text-[#222] hover:bg-[#f2f2f2] rounded-[2px] transition-colors"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute top-[2px] right-[2px] min-w-[15px] h-[14px] px-[3px] bg-[#ffcc00] border border-[#e0a800] text-[#1a1a1a] text-[9px] font-bold leading-[12px] text-center rounded-[1px] tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-1 w-[300px] bg-white border border-[#e0a800] shadow-[0_2px_8px_rgba(0,0,0,0.18)] z-50">
              <div className="px-3 py-2 border-b border-[#f0d050] text-[12px] font-bold text-[#1a1a1a] bg-[#ffcc00]">
                Notificaciones
              </div>
              {notifItems.length === 0 ? (
                <div className="px-3 py-4 text-[12px] text-[#767676] text-center">
                  No tienes notificaciones nuevas.
                </div>
              ) : (
                <div className="divide-y divide-[#eee]">
                  {notifItems.map((vid) => (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => {
                        setShowNotifs(false);
                        onOpenVideo(vid.id);
                      }}
                      className="w-full text-left px-3 py-2.5 hover:bg-[#fff9db] transition-colors block"
                    >
                      <p className="text-[12px] text-[#222] leading-[1.35]">
                        <span className="font-bold">{vid.authorName}</span> subió: {vid.title}
                      </p>
                      <span className="text-[11px] text-[#767676] mt-0.5 block">
                        {vid.publishedAgo}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Auth Button or User Avatar */}
        {!currentUser ? (
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="h-[28px] px-2.5 md:px-3 bg-[#ffcc00] hover:bg-[#f0b400] border border-[#e0a800] text-[#1a1a1a] text-[12px] font-bold rounded-[2px] flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Iniciar sesión</span>
          </button>
        ) : (
          <div className="relative" ref={accountRef}>
            <button
              type="button"
              onClick={() => {
                setShowAccount((v) => !v);
                setShowNotifs(false);
              }}
              aria-label="Menú de cuenta"
              title={displayName}
              className="rounded-[2px] shrink-0 hover:opacity-90 transition-opacity"
            >
              <UserAvatar
                name={displayName}
                avatarUrl={currentAvatarUrl}
                sizeClass="w-[28px] h-[28px]"
                textClass="text-[11px]"
              />
            </button>

            {showAccount && (
              <div className="absolute right-0 mt-1 w-[235px] bg-white border border-[#ccc] shadow-[0_2px_8px_rgba(0,0,0,0.18)] z-50">
                <div className="px-3 py-2.5 border-b border-[#e8e8e8] flex items-center gap-2.5 bg-[#fafafa]">
                  <UserAvatar
                    name={displayName}
                    avatarUrl={currentAvatarUrl}
                    sizeClass="w-9 h-9"
                    textClass="text-[13px]"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="text-[12px] font-bold text-[#222] truncate">
                        {displayName}
                      </span>
                      <ChannelBadges isVerified={isVerified} isAdmin={isAdmin} size="sm" />
                    </div>
                    <div className="text-[11px] text-[#767676] truncate">
                      {currentUser.email || 'Cuenta conectada'}
                    </div>
                  </div>
                </div>
                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccount(false);
                      onNavigate('my_channel');
                    }}
                    className="w-full px-3 py-2 text-left text-[12px] text-[#333] hover:bg-[#f0f0f0] flex items-center gap-2"
                  >
                    <User className="w-3.5 h-3.5 text-[#666]" />
                    Mi canal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccount(false);
                      onOpenEditProfile();
                    }}
                    className="w-full px-3 py-2 text-left text-[12px] text-[#333] hover:bg-[#f0f0f0] flex items-center gap-2"
                  >
                    <Pencil className="w-3.5 h-3.5 text-[#666]" />
                    Editar canal y foto
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccount(false);
                      onNavigate('watch_later');
                    }}
                    className="w-full px-3 py-2 text-left text-[12px] text-[#333] hover:bg-[#f0f0f0] flex items-center gap-2"
                  >
                    <Clock className="w-3.5 h-3.5 text-[#666]" />
                    Ver más tarde
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccount(false);
                      onNavigate('liked');
                    }}
                    className="w-full px-3 py-2 text-left text-[12px] text-[#333] hover:bg-[#f0f0f0] flex items-center gap-2"
                  >
                    <ThumbsUp className="w-3.5 h-3.5 text-[#666]" />
                    Videos que me gustan
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccount(false);
                      onOpenUpload();
                    }}
                    className="w-full px-3 py-2 text-left text-[12px] text-[#333] hover:bg-[#f0f0f0] flex items-center gap-2 border-t border-[#eee]"
                  >
                    <Video className="w-3.5 h-3.5 text-[#666]" />
                    Subir nuevo video
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAccount(false);
                      onSignOut();
                    }}
                    className="w-full px-3 py-2 text-left text-[12px] text-[#991b1b] hover:bg-[#fef2f2] flex items-center gap-2 border-t border-[#eee]"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Cerrar sesión
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
