import React, { useState } from 'react';
import {
  ChevronRight,
  Clock,
  Film,
  Flame,
  Gamepad2,
  History,
  Music,
  Pencil,
  Search,
  Telescope,
  ThumbsUp,
  Trash2,
  Upload,
} from 'lucide-react';
import { ProfileInfo, SidebarRoute, VideoItem } from '../types';
import { formatViews } from '../utils/formatters';
import { ChannelBadges } from './ChannelBadges';
import { UserAvatar } from './UserAvatar';
import { VideoThumbnail } from './VideoThumbnail';

interface HomeFeedProps {
  route: SidebarRoute;
  activeChannelId: string | null;
  activeChannelName: string | null;
  currentUserId: string | null;
  currentUserName: string;
  isCurrentUserAdmin: boolean;
  profilesMap: Record<string, ProfileInfo>;
  searchQuery: string;
  allVideos: VideoItem[];
  loading: boolean;
  subscribedChannelIds: string[];
  watchLaterIds: string[];
  historyIds: string[];
  likedVideoIds: string[];
  onOpenVideo: (videoId: string) => void;
  onSelectChannel: (channelId: string, channelName: string) => void;
  onToggleWatchLater: (e: React.MouseEvent, videoId: string) => void;
  onToggleSubscribe: (channelId: string, channelName: string) => void;
  onRequestDeleteVideo: (video: VideoItem) => void;
  onClearHistory: () => void;
  onOpenUpload: () => void;
  onOpenEditProfile: () => void;
  onRequireAuth: () => void;
}

const VideoGridCard: React.FC<{
  video: VideoItem;
  authorProfile?: ProfileInfo;
  authorDisplayName: string;
  isWatchLater: boolean;
  isCurrentUserAdmin: boolean;
  onOpenVideo: (videoId: string) => void;
  onSelectChannel: (channelId: string, channelName: string) => void;
  onToggleWatchLater: (e: React.MouseEvent, videoId: string) => void;
  onRequestDeleteVideo: (video: VideoItem) => void;
}> = ({
  video,
  authorProfile,
  authorDisplayName,
  isWatchLater,
  isCurrentUserAdmin,
  onOpenVideo,
  onSelectChannel,
  onToggleWatchLater,
  onRequestDeleteVideo,
}) => {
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

        <button
          type="button"
          onClick={() => onSelectChannel(video.authorId, authorDisplayName)}
          className="mt-1 flex items-center gap-1 text-[11px] text-[#767676] hover:text-[#222] text-left max-w-full"
        >
          <span className="truncate">{authorDisplayName}</span>
          <ChannelBadges
            isVerified={authorProfile?.isVerified}
            isAdmin={authorProfile?.isAdmin}
            size="sm"
          />
        </button>

        <div className="text-[11px] text-[#767676] leading-[1.35] truncate tabular-nums">
          <span>{formatViews(video.views)} vistas</span>
          <span aria-hidden="true"> · </span>
          <span>{video.publishedAgo}</span>
        </div>

        {isCurrentUserAdmin && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRequestDeleteVideo(video);
            }}
            className="mt-1.5 self-start inline-flex items-center gap-1 px-1.5 py-[2px] bg-[#c92a2a] hover:bg-[#b02525] border border-[#a61e1e] text-white text-[10px] font-bold rounded-[2px] transition-colors"
          >
            <Trash2 className="w-2.5 h-2.5" />
            Eliminar video (Admin)
          </button>
        )}
      </div>
    </article>
  );
};

export const HomeFeed: React.FC<HomeFeedProps> = ({
  route,
  activeChannelId,
  activeChannelName,
  currentUserId,
  currentUserName,
  isCurrentUserAdmin,
  profilesMap,
  searchQuery,
  allVideos,
  loading,
  subscribedChannelIds,
  watchLaterIds,
  historyIds,
  likedVideoIds,
  onOpenVideo,
  onSelectChannel,
  onToggleWatchLater,
  onToggleSubscribe,
  onRequestDeleteVideo,
  onClearHistory,
  onOpenUpload,
  onOpenEditProfile,
  onRequireAuth,
}) => {
  const [expandedShelf, setExpandedShelf] = useState<string | null>(null);

  const renderShelf = (
    key: string,
    title: string,
    videos: VideoItem[],
    subtitle?: string,
    icon?: React.ReactNode
  ) => {
    if (videos.length === 0) return null;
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
              authorProfile={profilesMap[video.authorId]}
              authorDisplayName={profilesMap[video.authorId]?.displayName || video.authorName}
              isWatchLater={watchLaterIds.includes(video.id)}
              isCurrentUserAdmin={isCurrentUserAdmin}
              onOpenVideo={onOpenVideo}
              onSelectChannel={onSelectChannel}
              onToggleWatchLater={onToggleWatchLater}
              onRequestDeleteVideo={onRequestDeleteVideo}
            />
          ))}
        </div>
      </section>
    );
  };

  // HOME FEED (100% real Supabase videos)
  if (route === 'home') {
    if (loading) {
      return (
        <div className="max-w-[1280px] mx-auto">
          <section className="rg-card px-6 py-16 text-center text-[13px] text-[#767676]">
            Cargando videos desde Supabase...
          </section>
        </div>
      );
    }

    if (allVideos.length === 0) {
      return (
        <div className="max-w-[1280px] mx-auto">
          <section className="rg-card px-6 py-20 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-[4px] bg-[#fff9db] border border-[#e0a800] flex items-center justify-center text-[#a67400] mb-4">
              <Upload className="w-6 h-6" />
            </div>
            <h1 className="text-[18px] font-bold text-[#222] mb-2">
              No hay videos todavía
            </h1>
            <p className="text-[13px] text-[#767676] max-w-md mb-5">
              Los videos y miniaturas que subas se guardarán en Supabase y aparecerán aquí para
              toda la comunidad.
            </p>
            <button
              type="button"
              onClick={onOpenUpload}
              className="px-4 py-2 bg-[#ffcc00] hover:bg-[#f0b400] border border-[#e0a800] text-[#1a1a1a] text-[13px] font-bold rounded-[2px] flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Subir video
            </button>
          </section>
        </div>
      );
    }

    const recommended = allVideos;
    const recent = [...allVideos].slice(0, 6);
    const gaming = allVideos.filter((v) => v.category === 'Gaming');
    const musicCulture = allVideos.filter(
      (v) => v.category === 'Música' || v.category === 'Cine y Animación'
    );

    return (
      <div className="max-w-[1440px] mx-auto">
        {renderShelf('recommended', 'Recomendados', recommended)}
        {allVideos.length > 6 && renderShelf('newForYou', 'Nuevos para ti', recent)}
        {gaming.length > 0 &&
          renderShelf(
            'gaming',
            'Gaming',
            gaming,
            undefined,
            <span className="w-[20px] h-[20px] bg-[#333] text-white flex items-center justify-center rounded-[2px] shrink-0">
              <Gamepad2 className="w-3.5 h-3.5" />
            </span>
          )}
        {musicCulture.length > 0 &&
          renderShelf(
            'musicCulture',
            'Música y cultura',
            musicCulture,
            'Videos subidos en R&G Media'
          )}
      </div>
    );
  }

  // CHANNEL VIEW / MY CHANNEL
  if (route === 'my_channel' || (route === 'channel_view' && activeChannelId)) {
    const isMine = route === 'my_channel';

    if (isMine && !currentUserId) {
      return (
        <div className="max-w-[1280px] mx-auto">
          <section className="rg-card px-6 py-16 text-center space-y-3">
            <h1 className="text-[17px] font-bold text-[#222]">Mi canal</h1>
            <p className="text-[13px] text-[#767676]">
              Inicia sesión para ver tu canal y administrar los videos que has subido.
            </p>
            <button
              type="button"
              onClick={onRequireAuth}
              className="px-4 py-2 bg-[#ffcc00] hover:bg-[#f0b400] border border-[#e0a800] text-[#1a1a1a] text-[12px] font-bold rounded-[2px]"
            >
              Iniciar sesión
            </button>
          </section>
        </div>
      );
    }

    const targetId = isMine ? currentUserId! : activeChannelId!;
    const targetProfile = profilesMap[targetId];
    const channelVideos = allVideos.filter((v) => v.authorId === targetId);
    const displayChannelName =
      targetProfile?.displayName ||
      (isMine ? currentUserName : activeChannelName || channelVideos[0]?.authorName || 'Canal R&G');
    const channelDescription = targetProfile?.description || '';
    const isSubscribed = subscribedChannelIds.includes(targetId);
    const isOwnViewedChannel = Boolean(currentUserId && currentUserId === targetId);

    return (
      <div className="max-w-[1280px] mx-auto">
        <div className="rg-card mb-3 overflow-hidden">
          <div className="h-[110px] sm:h-[130px] w-full bg-gradient-to-r from-[#222] via-[#3a3210] to-[#111] flex items-end px-5 pb-3" />

          <div className="px-5 py-3 flex flex-wrap items-center justify-between gap-4 border-b border-[#e2e2e2]">
            <div className="flex items-center gap-3 min-w-0">
              <UserAvatar
                name={displayChannelName}
                avatarUrl={targetProfile?.avatarUrl}
                sizeClass="w-14 h-14"
                textClass="text-[20px]"
              />
              <div className="min-w-0">
                <h1 className="text-[19px] font-normal text-[#222] flex flex-wrap items-center gap-2">
                  <span className="truncate">{displayChannelName}</span>
                  <ChannelBadges
                    isVerified={targetProfile?.isVerified}
                    isAdmin={targetProfile?.isAdmin}
                    size="md"
                  />
                </h1>
                <p className="text-[12px] text-[#767676] tabular-nums">
                  {channelVideos.length} video{channelVideos.length === 1 ? '' : 's'}
                </p>
              </div>
            </div>

            {isOwnViewedChannel ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onOpenEditProfile}
                  className="rg-classic-btn px-3 py-1.5 text-[12px] font-medium rounded-[2px] flex items-center gap-1.5"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#555]" />
                  Editar canal
                </button>
                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="px-3.5 py-1.5 bg-[#ffcc00] hover:bg-[#f0b400] border border-[#e0a800] text-[#1a1a1a] text-[12px] font-bold rounded-[2px]"
                >
                  Subir video
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onToggleSubscribe(targetId, displayChannelName)}
                className={`h-[26px] px-3 text-[12px] font-medium rounded-[2px] transition-colors ${
                  isSubscribed
                    ? 'bg-[#e6e6e6] hover:bg-[#dcdcdc] text-[#555] border border-[#ccc]'
                    : 'bg-[#ffcc00] hover:bg-[#f0b400] text-[#1a1a1a] font-bold border border-[#e0a800]'
                }`}
              >
                {isSubscribed ? 'Suscrito' : 'Suscribirse'}
              </button>
            )}
          </div>

          {/* Channel Description */}
          <div className="px-5 py-3 border-b border-[#eee] bg-[#fafafa] flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 max-w-3xl">
              <h2 className="text-[11px] font-bold text-[#767676] mb-1">DESCRIPCIÓN DEL CANAL</h2>
              {channelDescription ? (
                <p className="text-[13px] text-[#333] whitespace-pre-line leading-relaxed">
                  {channelDescription}
                </p>
              ) : (
                <p className="text-[12px] text-[#767676]">
                  {isOwnViewedChannel
                    ? 'Aún no has escrito una descripción para tu canal.'
                    : 'Este canal aún no tiene descripción.'}
                </p>
              )}
            </div>
            {isOwnViewedChannel && !channelDescription && (
              <button
                type="button"
                onClick={onOpenEditProfile}
                className="text-[12px] font-bold text-[#167ac6] hover:underline shrink-0"
              >
                Añadir descripción
              </button>
            )}
          </div>

          <div className="px-5 py-4">
            <h2 className="text-[14px] font-bold text-[#222] mb-3">
              Videos subidos ({channelVideos.length})
            </h2>
            {channelVideos.length === 0 ? (
              <div className="py-10 text-center text-[#767676] text-[13px]">
                <p className="mb-3">Todavía no hay videos subidos en este canal.</p>
                {isOwnViewedChannel && (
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
                    authorProfile={profilesMap[v.authorId]}
                    authorDisplayName={profilesMap[v.authorId]?.displayName || v.authorName}
                    isWatchLater={watchLaterIds.includes(v.id)}
                    isCurrentUserAdmin={isCurrentUserAdmin}
                    onOpenVideo={onOpenVideo}
                    onSelectChannel={onSelectChannel}
                    onToggleWatchLater={onToggleWatchLater}
                    onRequestDeleteVideo={onRequestDeleteVideo}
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
      emptyText = 'No hay videos todavía.';
      break;
    case 'subscriptions':
      pageTitle = 'Suscripciones';
      filteredVideos = allVideos.filter((v) => subscribedChannelIds.includes(v.authorId));
      emptyText = currentUserId
        ? 'No hay videos de los canales a los que estás suscrito todavía.'
        : 'Inicia sesión para ver videos de tus suscripciones.';
      break;
    case 'history':
      pageTitle = 'Historial de reproducción';
      pageIcon = <History className="w-4 h-4 text-[#555]" />;
      filteredVideos = historyIds
        .map((id) => allVideos.find((v) => v.id === id))
        .filter((v): v is VideoItem => Boolean(v));
      emptyText = 'Aún no has reproducido ningún video.';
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
      emptyText = 'No tienes videos guardados en Ver más tarde.';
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
      emptyText = 'Aún no hay videos en la categoría Gaming.';
      break;
    case 'category_music':
      pageTitle = 'Música';
      pageIcon = <Music className="w-4 h-4 text-[#333]" />;
      filteredVideos = allVideos.filter((v) => v.category === 'Música');
      emptyText = 'Aún no hay videos en la categoría Música.';
      break;
    case 'category_cinema':
      pageTitle = 'Cine y Animación';
      pageIcon = <Film className="w-4 h-4 text-[#333]" />;
      filteredVideos = allVideos.filter((v) => v.category === 'Cine y Animación');
      emptyText = 'Aún no hay videos en la categoría Cine y Animación.';
      break;
    case 'category_science':
      pageTitle = 'Ciencia y Naturaleza';
      pageIcon = <Telescope className="w-4 h-4 text-[#333]" />;
      filteredVideos = allVideos.filter((v) => v.category === 'Ciencia y Tecnología');
      emptyText = 'Aún no hay videos en la categoría Ciencia y Naturaleza.';
      break;
    case 'search': {
      const q = searchQuery.trim().toLowerCase();
      pageTitle = q ? `Resultados para "${searchQuery.trim()}"` : 'Todos los videos';
      pageIcon = <Search className="w-4 h-4 text-[#666]" />;
      filteredVideos = allVideos.filter((v) => {
        if (!q) return true;
        return (
          v.title.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q) ||
          v.authorName.toLowerCase().includes(q)
        );
      });
      emptyText = `No encontramos videos que coincidan con "${searchQuery.trim()}".`;
      break;
    }
  }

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

        {loading ? (
          <div className="py-12 text-center text-[13px] text-[#767676]">
            Cargando videos desde Supabase...
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="py-12 text-center text-[13px] text-[#767676]">{emptyText}</div>
        ) : useHorizontalList ? (
          <div className="space-y-3.5">
            {filteredVideos.map((video) => (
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
                    <button
                      type="button"
                      onClick={() =>
                        onSelectChannel(
                          video.authorId,
                          profilesMap[video.authorId]?.displayName || video.authorName
                        )
                      }
                      className="inline-flex items-center gap-1 hover:text-[#222] font-medium"
                    >
                      <span>{profilesMap[video.authorId]?.displayName || video.authorName}</span>
                      <ChannelBadges
                        isVerified={profilesMap[video.authorId]?.isVerified}
                        isAdmin={profilesMap[video.authorId]?.isAdmin}
                        size="sm"
                      />
                    </button>
                    <span aria-hidden="true">·</span>
                    <span>{formatViews(video.views)} vistas</span>
                    <span aria-hidden="true">·</span>
                    <span>{video.publishedAgo}</span>
                  </div>
                  {video.description && (
                    <p className="mt-1.5 text-[12px] text-[#555] leading-[1.45] line-clamp-2 max-w-2xl">
                      {video.description}
                    </p>
                  )}
                  {isCurrentUserAdmin && (
                    <button
                      type="button"
                      onClick={() => onRequestDeleteVideo(video)}
                      className="mt-2 inline-flex items-center gap-1 px-2 py-[3px] bg-[#c92a2a] hover:bg-[#b02525] border border-[#a61e1e] text-white text-[10.5px] font-bold rounded-[2px] transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      Eliminar video (Admin)
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-x-2.5 gap-y-4">
            {filteredVideos.map((video) => (
              <VideoGridCard
                key={video.id}
                video={video}
                authorProfile={profilesMap[video.authorId]}
                authorDisplayName={profilesMap[video.authorId]?.displayName || video.authorName}
                isWatchLater={watchLaterIds.includes(video.id)}
                isCurrentUserAdmin={isCurrentUserAdmin}
                onOpenVideo={onOpenVideo}
                onSelectChannel={onSelectChannel}
                onToggleWatchLater={onToggleWatchLater}
                onRequestDeleteVideo={onRequestDeleteVideo}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
