import React from 'react';
import {
  Clock,
  Film,
  Flame,
  Gamepad2,
  History,
  Home,
  LayoutList,
  Music,
  Shield,
  Telescope,
  ThumbsUp,
  User,
} from 'lucide-react';
import { ProfileInfo, SidebarRoute, SubscriptionItem } from '../types';
import { ChannelBadges } from './ChannelBadges';
import { UserAvatar } from './UserAvatar';

interface SidebarProps {
  activeRoute: SidebarRoute;
  activeChannelId: string | null;
  isSignedIn: boolean;
  isAdmin: boolean;
  subscriptions: SubscriptionItem[];
  profilesMap: Record<string, ProfileInfo>;
  isOpen: boolean;
  isOverlay: boolean;
  onNavigate: (route: SidebarRoute) => void;
  onSelectChannel: (channelId: string, channelName: string) => void;
  onCloseOverlay: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeRoute,
  activeChannelId,
  isSignedIn,
  isAdmin,
  subscriptions,
  profilesMap,
  isOpen,
  isOverlay,
  onNavigate,
  onSelectChannel,
  onCloseOverlay,
}) => {
  if (!isOpen) return null;

  const mainItems: { route: SidebarRoute; label: string; icon: React.ReactNode }[] = [
    { route: 'home', label: 'Inicio', icon: <Home className="w-4 h-4 shrink-0" /> },
    { route: 'my_channel', label: 'Mi canal', icon: <User className="w-4 h-4 shrink-0" /> },
    { route: 'trending', label: 'Tendencias', icon: <Flame className="w-4 h-4 shrink-0" /> },
    {
      route: 'subscriptions',
      label: 'Suscripciones',
      icon: <LayoutList className="w-4 h-4 shrink-0" />,
    },
  ];

  const libraryItems: { route: SidebarRoute; label: string; icon: React.ReactNode }[] = [
    { route: 'history', label: 'Historial', icon: <History className="w-4 h-4 shrink-0" /> },
    {
      route: 'watch_later',
      label: 'Ver más tarde',
      icon: <Clock className="w-4 h-4 shrink-0" />,
    },
    {
      route: 'liked',
      label: 'Videos que me gustan',
      icon: <ThumbsUp className="w-4 h-4 shrink-0" />,
    },
  ];

  const categoryItems: { route: SidebarRoute; label: string; icon: React.ReactNode }[] = [
    { route: 'category_gaming', label: 'Gaming', icon: <Gamepad2 className="w-4 h-4 shrink-0" /> },
    { route: 'category_music', label: 'Música', icon: <Music className="w-4 h-4 shrink-0" /> },
    {
      route: 'category_cinema',
      label: 'Cine y Animación',
      icon: <Film className="w-4 h-4 shrink-0" />,
    },
    {
      route: 'category_science',
      label: 'Ciencia y Naturaleza',
      icon: <Telescope className="w-4 h-4 shrink-0" />,
    },
  ];

  const handleNavClick = (route: SidebarRoute) => {
    onNavigate(route);
    if (isOverlay) onCloseOverlay();
  };

  const handleChannelClick = (channelId: string, channelName: string) => {
    onSelectChannel(channelId, channelName);
    if (isOverlay) onCloseOverlay();
  };

  const renderItem = (item: { route: SidebarRoute; label: string; icon: React.ReactNode }) => {
    const isActive = activeRoute === item.route;
    return (
      <button
        key={item.route}
        type="button"
        onClick={() => handleNavClick(item.route)}
        className={`group w-full h-[29px] px-3 flex items-center gap-3 text-[13px] transition-colors text-left whitespace-nowrap ${
          isActive
            ? 'bg-[#ffcc00] text-[#1a1a1a] font-bold'
            : 'text-[#444] hover:bg-[#444] hover:text-white'
        }`}
      >
        <span className={isActive ? 'text-[#1a1a1a]' : 'text-[#767676] group-hover:text-white'}>
          {item.icon}
        </span>
        <span className="truncate">{item.label}</span>
      </button>
    );
  };

  const navContent = (
    <nav
      aria-label="Menú principal"
      className="h-full overflow-y-auto bg-white border-r border-[#e2e2e2] py-3 px-2.5 select-none"
    >
      {/* Primary section */}
      <div className="space-y-0.5 pb-2.5 border-b border-[#e2e2e2]">
        {mainItems.map(renderItem)}
        {isAdmin &&
          renderItem({
            route: 'admin_panel',
            label: 'Panel Admin',
            icon: <Shield className="w-4 h-4 shrink-0" />,
          })}
      </div>

      {/* Library */}
      <div className="pt-2.5 pb-2.5 border-b border-[#e2e2e2]">
        <h3 className="px-3 pb-1 text-[11px] font-bold text-[#a67400] tracking-[0.02em]">
          BIBLIOTECA
        </h3>
        <div className="space-y-0.5">{libraryItems.map(renderItem)}</div>
      </div>

      {/* Subscriptions (100% real user subscriptions from Supabase) */}
      <div className="pt-2.5 pb-2.5 border-b border-[#e2e2e2]">
        <h3 className="px-3 pb-1.5 text-[11px] font-bold text-[#a67400] tracking-[0.02em]">
          SUSCRIPCIONES
        </h3>
        <div className="space-y-0.5">
          {!isSignedIn ? (
            <p className="px-3 py-1 text-[11px] text-[#767676] leading-snug">
              Inicia sesión para ver tus suscripciones.
            </p>
          ) : subscriptions.length === 0 ? (
            <p className="px-3 py-1 text-[11px] text-[#767676] leading-snug">
              Aún no tienes suscripciones.
            </p>
          ) : (
            subscriptions.map((sub) => {
              const subProfile = profilesMap[sub.channelId];
              const isActive = activeRoute === 'channel_view' && activeChannelId === sub.channelId;
              return (
                <button
                  key={sub.channelId}
                  type="button"
                  onClick={() =>
                    handleChannelClick(sub.channelId, subProfile?.displayName || sub.channelName)
                  }
                  className={`w-full h-[28px] px-3 flex items-center gap-2.5 text-[12px] transition-colors text-left ${
                    isActive
                      ? 'bg-[#ffcc00] text-[#1a1a1a] font-bold'
                      : 'text-[#444] hover:bg-[#444] hover:text-white'
                  }`}
                >
                  <UserAvatar
                    name={subProfile?.displayName || sub.channelName}
                    avatarUrl={subProfile?.avatarUrl || sub.avatarUrl}
                    sizeClass="w-[18px] h-[18px]"
                    textClass="text-[8px]"
                    bgColor={sub.avatarBg}
                    fgColor="#ffcc00"
                    bordered={false}
                  />
                  <span className="truncate flex-1">
                    {subProfile?.displayName || sub.channelName}
                  </span>
                  <ChannelBadges isVerified={subProfile?.isVerified} size="sm" />
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* More from R&G Media */}
      <div className="pt-2.5">
        <h3 className="px-3 pb-1 text-[11px] font-bold text-[#a67400] tracking-[0.02em]">
          MÁS DE R&G MEDIA
        </h3>
        <div className="space-y-0.5">{categoryItems.map(renderItem)}</div>
      </div>
    </nav>
  );

  if (isOverlay) {
    return (
      <>
        <div
          className="fixed inset-0 top-[50px] bg-black/25 z-30"
          onClick={onCloseOverlay}
          aria-hidden="true"
        />
        <aside className="fixed top-[50px] left-0 bottom-0 w-[225px] z-[35] shadow-[2px_0_12px_rgba(0,0,0,0.18)]">
          {navContent}
        </aside>
      </>
    );
  }

  return (
    <aside className="fixed top-[50px] left-0 bottom-0 w-[220px] z-20 hidden lg:block">
      {navContent}
    </aside>
  );
};
