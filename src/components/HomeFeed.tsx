import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Film,
  Flame,
  Gamepad2,
  History,
  Music,
  Search,
  Telescope,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { CHANNEL_MAP } from '../data/mockData';
import { SidebarRoute, VideoItem } from '../types';
import { formatSubscribers, formatViews } from '../utils/formatters';
import { VideoThumbnail } from './VideoThumbnail';

interface HomeFeedProps {
  route: SidebarRoute;
  activeChannelId: string | null;
  searchQuery: string;
  allVideos: VideoItem[];
  subscribedChannelIds: string[];
  watchLaterIds: string[];
  historyIds: string[];
  likedVideoIds: string[];
  onOpenVideo: (videoId: string) => void;
  onSelectChannel: (channelId: string) => void;
  onToggleWatchLater: (e: React.MouseEvent, videoId: string) => void;
  onToggleSubscribe: (channelId: string) => void;
  onClearHistory: () => void;
  onOpenUpload: () => void;
}

const VideoGridCard: React.FC<{
  video: VideoItem;
  isWatchLater: boolean;
  onOpenVideo: (videoId: string) => void;
  onSelectChannel: (channelId: string) => void;
  onToggleWatchLater: (e: React.MouseEvent, videoId: string) => void;
}> = ({ video, isWatchLater, onOpenVideo, onSelectChannel, onToggleWatchLater }) => {
  const channel = CHANNEL_MAP[video.channelId];

  return (
    <article className="group flex flex-col min-w-0">
      <VideoThumbnail
        video={video}
        isWatchLater={isWatchLater}
        onToggleWatchLater={onToggleWatchLater}
        onClick={() => onOpenVideo(video.id)}
      />

      <div className="pt-1.5 flex flex-col min-w-0">
        <button
          type="button"
          onClick={() => onOpenVideo(video.id)}
          className="text-left text-[13px] font-bold leading-[1.28] text-[#167ac6] hover:underline line-clamp-2 focus-visible:outline-2 focus-visible:outline-[#167ac6]"
          title={video.title}
        >
          {video.title}
        </button>

        {channel && (
          <button
            type="button"
            onClick={() => onSelectChannel(channel.id)}
            className="mt-1 flex items-center gap-1 text-[11px] text-[#767676] hover:text-[#222] text-left truncate max-w-full"
          >
            <span className="truncate">{video.authorName || channel.name}</span>
            {channel.verified && (
              <CheckCircle2
                className="w-3 h-3 text-[#767676] shrink-0 fill-[#e5e5e5]"
                aria-label="Canal verificado"
              />
            )}
          </button>
        )}

        <div className="text-[11px] text-[#767676] leading-[1.35] truncate tabular-nums">
          <span>{formatViews(video.views)} vistas</span>
          <span aria-hidden="true"> · </span>
          <span>{video.publishedAgo}</span>
        </div>
      </div>
    </article>
  );
};

export const HomeFeed: React.FC<HomeFeedProps> = ({
  route,
  activeChannelId,
  searchQuery,
  allVideos,
  subscribedChannelIds,
  watchLaterIds,
  historyIds,
  likedVideoIds,
  onOpenVideo,
  onSelectChannel,
  onToggleWatchLater,
  onToggleSubscribe,
  onClearHistory,
  onOpenUpload,
}) => {
  const [expandedShelf, setExpandedShelf] = useState<string | null>(null);

  const renderShelf = (
    key: string,
    title: string,
    videos: VideoItem[],
    subtitle?: string,
    icon?: React.ReactNode
  ) => {
    const isExpanded = expandedShelf === key;
    const shown = isExpanded ? videos : videos.slice(0, 6);

    return (
      <section className="rg-card px-4 py-3.5 mb-3 relative">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            {icon}
            <h2 className="text-[15px] font-bold text-[#222] truncate">{title}</h2>
            {subtitle && (
              <span className="text-[12px] text-[#767676] hidden sm:inline truncate">
                {subtitle}
              </span>
            )}
          </div>
          {videos.length > 6 && (
            <button
              type="button"
              onClick={() => setExpandedShelf(isExpanded ? null : key)}
              className="text-[11px] font-bold text-[#767676] hover:text-[#167ac6] flex items-center gap-0.5 shrink-0"
            >
              {isExpanded ? 'Ver menos' : 'Ver más'}
              <ChevronRight
                className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
              />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-x-2.5 gap-y-4">
          {shown.map((video) => (
            <VideoGridCard
              key={video.id}
              video={video}
              isWatchLater={watchLaterIds.includes(video.id)}
              onOpenVideo={onOpenVideo}
              onSelectChannel={onSelectChannel}
              onToggleWatchLater={onToggleWatchLater}
            />
          ))}
        </div>
      </section>
    );
  };

  // HOME FEED (Exact Photo 1 Structure)
  if (route === 'home') {
    const recommended = allVideos.filter((v) => v.shelf === 'recommended');
    const newForYou = allVideos.filter((v) => v.shelf === 'newForYou');
    const gaming = allVideos.filter((v) => v.shelf === 'gaming');
    const musicCulture = allVideos.filter((v) => v.shelf === 'musicCulture');

    return (
      <div className="max-w-[1440px] mx-auto">
        {renderShelf('recommended', 'Recomendados', recommended)}
        {renderShelf('newForYou', 'Nuevos para ti', newForYou)}
        {renderShelf(
          'gaming',
          'Gaming',
          gaming,
          undefined,
          <span className="w-[20px] h-[20px] bg-[#333] text-white flex items-center justify-center rounded-[2px] shrink-0">
            <Gamepad2 className="w-3.5 h-3.5" />
          </span>
        )}
        {renderShelf(
          'musicCulture',
          'Música y cultura',
          musicCulture,
          'Videos recomendados para ti'
        )}
      </div>
    );
  }

  // CHANNEL VIEW / MY CHANNEL
  if (route === 'my_channel' || (route === 'channel_view' && activeChannelId)) {
    const targetId = route === 'my_channel' ? 'ch-my-channel' : activeChannelId!;
    const channel = CHANNEL_MAP[targetId] || CHANNEL_MAP['ch-my-channel'];
    const channelVideos = allVideos.filter((v) => v.channelId === channel.id);
    const isSubscribed = subscribedChannelIds.includes(channel.id);
    const isMine = channel.id === 'ch-my-channel';

    return (
      <div className="max-w-[1280px] mx-auto">
        <div className="rg-card mb-3 overflow-hidden">
          <div
            className="h-[110px] sm:h-[140px] w-full flex items-end px-5 pb-3"
            style={{
              background: `linear-gradient(120deg, ${channel.bannerColor} 0%, #111 100%)`,
            }}
          >
            <div className="text-white/90 text-[12px] max-w-xl hidden sm:block">
              {channel.description}
            </div>
          </div>

          <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-4 border-b border-[#e2e2e2]">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-[2px] flex items-center justify-center text-white text-[18px] font-bold shrink-0"
                style={{ backgroundColor: channel.avatarBg, color: channel.avatarFg }}
              >
                {channel.initials}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className="text-[19px] font-normal text-[#222]">{channel.name}</h1>
                  {channel.verified && (
                    <CheckCircle2 className="w-4 h-4 text-[#767676] fill-[#e5e5e5]" />
                  )}
                </div>
                <p className="text-[12px] text-[#767676]">{channel.handle}</p>
              </div>
            </div>

            {isMine ? (
              <button
                type="button"
                onClick={onOpenUpload}
                className="px-3.5 py-1.5 bg-[#167ac6] hover:bg-[#126bb0] text-white text-[12px] font-bold rounded-[2px]"
              >
                Subir video
              </button>
            ) : (
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => onToggleSubscribe(channel.id)}
                  className={`h-[26px] px-3 text-[12px] font-medium rounded-l-[2px] transition-colors ${
                    isSubscribed
                      ? 'bg-[#e6e6e6] hover:bg-[#dcdcdc] text-[#555] border border-[#ccc]'
                      : 'bg-[#ffcc00] hover:bg-[#f0b400] text-[#1a1a1a] font-bold border border-[#e0a800]'
                  }`}
                >
                  {isSubscribed ? 'Suscrito' : 'Suscribirse'}
                </button>
                <span className="h-[26px] px-2 border border-l-0 border-[#ccc] bg-[#fafafa] text-[#737373] text-[11px] flex items-center rounded-r-[2px] tabular-nums">
                  {formatSubscribers(channel.baseSubscribers + (isSubscribed ? 1 : 0))}
                </span>
              </div>
            )}
          </div>

          <div className="px-5 py-4">
            <h2 className="text-[14px] font-bold text-[#222] mb-3">
              Videos subidos ({channelVideos.length})
            </h2>
            {channelVideos.length === 0 ? (
              <div className="py-10 text-center text-[#767676] text-[13px]">
                <p className="mb-3">Todavía no has subido ningún video a tu canal.</p>
                {isMine && (
                  <button
                    type="button"
                    onClick={onOpenUpload}
                    className="rg-classic-btn px-3.5 py-1.5 text-[12px] font-medium rounded-[2px]"
                  >
                    Subir tu primer video
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-3 gap-y-4">
                {channelVideos.map((v) => (
                  <VideoGridCard
                    key={v.id}
                    video={v}
                    isWatchLater={watchLaterIds.includes(v.id)}
                    onOpenVideo={onOpenVideo}
                    onSelectChannel={onSelectChannel}
                    onToggleWatchLater={onToggleWatchLater}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // FILTERED COLLECTION VIEWS
  let pageTitle = '';
  let pageIcon: React.ReactNode = null;
  let filteredVideos: VideoItem[] = [];
  let emptyText = 'No hay videos para mostrar en esta sección.';
  let headerAction: React.ReactNode = null;

  switch (route) {
    case 'trending':
      pageTitle = 'Tendencias';
      pageIcon = <Flame className="w-4 h-4 text-[#d99b00]" />;
      filteredVideos = [...allVideos].sort((a, b) => b.views - a.views);
      break;
    case 'subscriptions':
      pageTitle = 'Suscripciones';
      filteredVideos = allVideos.filter((v) => subscribedChannelIds.includes(v.channelId));
      emptyText = 'Suscríbete a algún canal para ver sus últimos videos aquí.';
      break;
    case 'history':
      pageTitle = 'Historial de reproducción';
      pageIcon = <History className="w-4 h-4 text-[#555]" />;
      filteredVideos = historyIds
        .map((id) => allVideos.find((v) => v.id === id))
        .filter((v): v is VideoItem => Boolean(v));
      emptyText = 'Aún no has reproducido ningún video. Haz clic en cualquier miniatura para empezar.';
      if (filteredVideos.length > 0) {
        headerAction = (
          <button
            type="button"
            onClick={onClearHistory}
            className="rg-classic-btn px-2.5 py-1 text-[11px] rounded-[2px] flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            Borrar historial
          </button>
        );
      }
      break;
    case 'watch_later':
      pageTitle = 'Ver más tarde';
      pageIcon = <Clock className="w-4 h-4 text-[#555]" />;
      filteredVideos = watchLaterIds
        .map((id) => allVideos.find((v) => v.id === id))
        .filter((v): v is VideoItem => Boolean(v));
      emptyText = 'No tienes videos guardados. Pasa el cursor sobre una miniatura y pulsa el icono de reloj.';
      break;
    case 'liked':
      pageTitle = 'Videos que me gustan';
      pageIcon = <ThumbsUp className="w-4 h-4 text-[#2b9e38]" />;
      filteredVideos = likedVideoIds
        .map((id) => allVideos.find((v) => v.id === id))
        .filter((v): v is VideoItem => Boolean(v));
      emptyText = 'Aún no has marcado ningún video con "Me gusta".';
      break;
    case 'category_gaming':
      pageTitle = 'Gaming';
      pageIcon = <Gamepad2 className="w-4 h-4 text-[#333]" />;
      filteredVideos = allVideos.filter((v) => v.category === 'Gaming');
      break;
    case 'category_music':
      pageTitle = 'Música';
      pageIcon = <Music className="w-4 h-4 text-[#333]" />;
      filteredVideos = allVideos.filter((v) => v.category === 'Música');
      break;
    case 'category_cinema':
      pageTitle = 'Cine y Animación';
      pageIcon = <Film className="w-4 h-4 text-[#333]" />;
      filteredVideos = allVideos.filter((v) => v.category === 'Cine y Animación');
      break;
    case 'category_science':
      pageTitle = 'Ciencia y Naturaleza';
      pageIcon = <Telescope className="w-4 h-4 text-[#333]" />;
      filteredVideos = allVideos.filter((v) => v.category === 'Ciencia y Tecnología');
      break;
    case 'search': {
      const q = searchQuery.trim().toLowerCase();
      pageTitle = q ? `Resultados para "${searchQuery.trim()}"` : 'Todos los videos';
      pageIcon = <Search className="w-4 h-4 text-[#666]" />;
      filteredVideos = allVideos.filter((v) => {
        if (!q) return true;
        const ch = CHANNEL_MAP[v.channelId]?.name.toLowerCase() || '';
        return (
          v.title.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q) ||
          ch.includes(q)
        );
      });
      emptyText = `No encontramos videos que coincidan con "${searchQuery.trim()}".`;
      break;
    }
  }

  // Search and Trending/History use classic horizontal list feel for variety while remaining authentic
  const useHorizontalList = route === 'search' || route === 'trending' || route === 'history';

  return (
    <div className="max-w-[1280px] mx-auto">
      <section className="rg-card px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-[#e2e2e2]">
          <div className="flex items-center gap-2">
            {pageIcon}
            <h1 className="text-[16px] font-bold text-[#222]">{pageTitle}</h1>
            <span className="text-[12px] text-[#767676] tabular-nums">
              ({filteredVideos.length})
            </span>
          </div>
          {headerAction}
        </div>

        {filteredVideos.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-[#767676]">{emptyText}</div>
        ) : useHorizontalList ? (
          <div className="space-y-3.5">
            {filteredVideos.map((video) => {
              const ch = CHANNEL_MAP[video.channelId];
              return (
                <article
                  key={video.id}
                  className="group flex flex-col sm:flex-row gap-3 pb-3.5 border-b border-[#f0f0f0] last:border-b-0 last:pb-0"
                >
                  <div className="w-full sm:w-[210px] shrink-0">
                    <VideoThumbnail
                      video={video}
                      isWatchLater={watchLaterIds.includes(video.id)}
                      onToggleWatchLater={onToggleWatchLater}
                      onClick={() => onOpenVideo(video.id)}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onOpenVideo(video.id)}
                      className="text-left text-[15px] font-bold text-[#167ac6] hover:underline leading-[1.3] line-clamp-2"
                    >
                      {video.title}
                    </button>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-[#767676] tabular-nums">
                      {ch && (
                        <button
                          type="button"
                          onClick={() => onSelectChannel(ch.id)}
                          className="hover:text-[#222] font-medium"
                        >
                          {ch.name}
                        </button>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{formatViews(video.views)} vistas</span>
                      <span aria-hidden="true">·</span>
                      <span>{video.publishedAgo}</span>
                    </div>
                    <p className="mt-1.5 text-[12px] text-[#555] leading-[1.45] line-clamp-2 max-w-2xl">
                      {video.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-x-2.5 gap-y-4">
            {filteredVideos.map((video) => (
              <VideoGridCard
                key={video.id}
                video={video}
                isWatchLater={watchLaterIds.includes(video.id)}
                onOpenVideo={onOpenVideo}
                onSelectChannel={onSelectChannel}
                onToggleWatchLater={onToggleWatchLater}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
