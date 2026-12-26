import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Flag,
  MoreHorizontal,
  Plus,
  Share2,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { CommentItem, PlaylistItem, ProfileInfo, VideoItem, WatchTab } from '../types';
import { formatSubscribers, formatViews } from '../utils/formatters';
import { ChannelBadges } from './ChannelBadges';
import { ClassicPlayer } from './ClassicPlayer';
import { UserAvatar } from './UserAvatar';
import { VideoThumbnail } from './VideoThumbnail';

interface WatchViewProps {
  video: VideoItem;
  allVideos: VideoItem[];
  currentUserId: string | null;
  currentUserName: string;
  isCurrentUserAdmin: boolean;
  profilesMap: Record<string, ProfileInfo>;
  subscribedChannelIds: string[];
  channelSubscriberCount: number;
  likedVideoIds: string[];
  dislikedVideoIds: string[];
  watchLaterIds: string[];
  customPlaylists: PlaylistItem[];
  comments: CommentItem[];
  autoplay: boolean;
  onToggleAutoplay: () => void;
  onOpenVideo: (videoId: string) => void;
  onSelectChannel: (channelId: string, channelName: string) => void;
  onToggleSubscribe: (channelId: string, channelName: string) => void;
  onToggleLike: (videoId: string) => void;
  onToggleDislike: (videoId: string) => void;
  onToggleWatchLater: (e: React.MouseEvent, videoId: string) => void;
  onAddComment: (videoId: string, text: string) => void;
  onCreatePlaylist: (name: string, videoId: string) => void;
  onTogglePlaylistVideo: (playlistId: string, videoId: string) => void;
  onRequestDeleteVideo: (video: VideoItem) => void;
  onRequireAuth: () => void;
  onNotify: (msg: string) => void;
}

export const WatchView: React.FC<WatchViewProps> = ({
  video,
  allVideos,
  currentUserId,
  currentUserName,
  isCurrentUserAdmin,
  profilesMap,
  subscribedChannelIds,
  channelSubscriberCount,
  likedVideoIds,
  dislikedVideoIds,
  watchLaterIds,
  customPlaylists,
  comments,
  autoplay,
  onToggleAutoplay,
  onOpenVideo,
  onSelectChannel,
  onToggleSubscribe,
  onToggleLike,
  onToggleDislike,
  onToggleWatchLater,
  onAddComment,
  onCreatePlaylist,
  onTogglePlaylistVideo,
  onRequestDeleteVideo,
  onRequireAuth,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<WatchTab>('about');
  const [descExpanded, setDescExpanded] = useState(false);
  const [theaterMode, setTheaterMode] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentFocused, setCommentFocused] = useState(false);
  const [commentSort, setCommentSort] = useState<'top' | 'recent'>('recent');
  const [commentVotes, setCommentVotes] = useState<Record<string, 'like' | 'dislike'>>({});
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareStartAt, setShareStartAt] = useState(false);
  const [reported, setReported] = useState(false);

  React.useEffect(() => {
    setActiveTab('about');
    setDescExpanded(false);
    setReported(false);
    setCommentText('');
    setCommentFocused(false);
  }, [video.id]);

  const isSubscribed = subscribedChannelIds.includes(video.authorId);
  const isLiked = likedVideoIds.includes(video.id);
  const isDisliked = dislikedVideoIds.includes(video.id);
  const isWatchLater = watchLaterIds.includes(video.id);
  const isOwnVideo = Boolean(currentUserId && currentUserId === video.authorId);

  const totalLikes = video.baseLikes;
  const totalDislikes = video.baseDislikes;
  const likeTotal = totalLikes + totalDislikes;
  const likePct = likeTotal > 0 ? Math.round((totalLikes / likeTotal) * 100) : 50;

  const recommendedVideos = useMemo(() => {
    const others = allVideos.filter((v) => v.id !== video.id);
    const sameCategory = others.filter((v) => v.category === video.category);
    const rest = others.filter((v) => v.category !== video.category);
    return [...sameCategory, ...rest].slice(0, 12);
  }, [allVideos, video.id, video.category]);

  const sortedComments = useMemo(() => {
    if (commentSort === 'recent') {
      return [...comments].sort((a, b) => b.timestamp - a.timestamp);
    }
    return [...comments].sort((a, b) => b.likes - a.likes);
  }, [comments, commentSort]);

  const shareUrl = `${window.location.origin}/?v=${encodeURIComponent(video.id)}${
    shareStartAt ? '&t=0m09s' : ''
  }`;

  const handleCopyShare = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedLink(true);
    onNotify('Enlace copiado al portapapeles.');
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId) {
      onRequireAuth();
      return;
    }
    if (!commentText.trim()) return;
    onAddComment(video.id, commentText.trim());
    setCommentText('');
    setCommentFocused(false);
    setCommentSort('recent');
  };

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    onCreatePlaylist(newPlaylistName.trim(), video.id);
    setNewPlaylistName('');
  };

  const handleCommentVote = (commentId: string, type: 'like' | 'dislike') => {
    setCommentVotes((prev) => {
      const next = { ...prev };
      if (next[commentId] === type) delete next[commentId];
      else next[commentId] = type;
      return next;
    });
  };

  const nextVideo = recommendedVideos[0] || video;

  return (
    <div className="max-w-[1280px] mx-auto px-3 sm:px-5 py-3 sm:py-4">
      {theaterMode && (
        <div className="mb-3">
          <ClassicPlayer
            video={video}
            theaterMode={theaterMode}
            onToggleTheater={() => setTheaterMode((t) => !t)}
            onNextVideo={() => onOpenVideo(nextVideo.id)}
          />
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-3 items-start">
        {/* LEFT MAIN COLUMN */}
        <div className="w-full lg:flex-1 min-w-0">
          {!theaterMode && (
            <ClassicPlayer
              video={video}
              theaterMode={theaterMode}
              onToggleTheater={() => setTheaterMode((t) => !t)}
              onNextVideo={() => onOpenVideo(nextVideo.id)}
            />
          )}

          {/* VIDEO HEADER CARD */}
          <section className={`rg-card px-4 pt-3.5 pb-1 ${theaterMode ? '' : 'mt-2.5'}`}>
            <h1 className="text-[20px] font-normal text-[#222] leading-[1.3] mb-3">
              {video.title}
            </h1>

            <div className="flex flex-wrap items-end justify-between gap-4 pb-3 border-b border-[#e2e2e2]">
              <div className="flex items-start gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() =>
                    onSelectChannel(
                      video.authorId,
                      profilesMap[video.authorId]?.displayName || video.authorName
                    )
                  }
                  className="rounded-[2px] shrink-0 hover:opacity-90"
                  aria-label={`Ir al canal ${
                    profilesMap[video.authorId]?.displayName || video.authorName
                  }`}
                >
                  <UserAvatar
                    name={profilesMap[video.authorId]?.displayName || video.authorName}
                    avatarUrl={profilesMap[video.authorId]?.avatarUrl}
                    sizeClass="w-[48px] h-[48px]"
                    textClass="text-[17px]"
                  />
                </button>

                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectChannel(
                        video.authorId,
                        profilesMap[video.authorId]?.displayName || video.authorName
                      )
                    }
                    className="flex flex-wrap items-center gap-1.5 text-[13px] font-bold text-[#333] hover:text-[#167ac6]"
                  >
                    <span className="truncate">
                      {profilesMap[video.authorId]?.displayName || video.authorName}
                    </span>
                    <ChannelBadges
                      isVerified={profilesMap[video.authorId]?.isVerified}
                      isAdmin={profilesMap[video.authorId]?.isAdmin}
                      size="md"
                    />
                  </button>

                  {!isOwnVideo && (
                    <div className="mt-1 flex items-center">
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSubscribe(
                            video.authorId,
                            profilesMap[video.authorId]?.displayName || video.authorName
                          )
                        }
                        className={`h-[24px] px-2.5 text-[11px] font-medium flex items-center gap-1.5 rounded-l-[2px] transition-colors ${
                          isSubscribed
                            ? 'bg-[#e6e6e6] hover:bg-[#dadada] text-[#555] border border-[#ccc]'
                            : 'bg-[#ffcc00] hover:bg-[#f0b400] text-[#1a1a1a] font-bold border border-[#e0a800]'
                        }`}
                      >
                        {!isSubscribed && (
                          <span className="inline-block w-0 h-0 border-y-[3.5px] border-y-transparent border-l-[5px] border-l-[#1a1a1a]" />
                        )}
                        {isSubscribed ? 'Suscrito' : 'Suscribirse'}
                      </button>
                      <span className="h-[24px] px-2 border border-l-0 border-[#ccc] bg-[#fafafa] text-[#737373] text-[11px] flex items-center rounded-r-[2px] tabular-nums">
                        {formatSubscribers(channelSubscriberCount)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Big View Count + Green/Gray Like-Dislike Ratio Bar */}
              <div className="text-right min-w-[165px] ml-auto">
                <div className="text-[19px] text-[#666] leading-tight tabular-nums">
                  {formatViews(video.views)}{' '}
                  <span className="text-[12px] text-[#767676]">vistas</span>
                </div>

                <div
                  className="w-[165px] h-[3px] bg-[#ccc] mt-1.5 ml-auto overflow-hidden flex"
                  aria-label={`${likePct}% de Me gusta`}
                >
                  <div
                    className="h-full bg-[#2b9e38] transition-[width] duration-200"
                    style={{ width: `${likePct}%` }}
                  />
                </div>

                <div className="mt-1 flex items-center justify-end gap-3 text-[11px] text-[#666] tabular-nums">
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="w-3 h-3 text-[#2b9e38]" />
                    {formatViews(totalLikes)}
                  </span>
                  <span className="flex items-center gap-1">
                    <ThumbsDown className="w-3 h-3 text-[#888]" />
                    {formatViews(totalDislikes)}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Bar: Tabs + Like/Dislike Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
                {(
                  [
                    { id: 'about', label: 'Acerca de', icon: null },
                    { id: 'addTo', label: 'Añadir a', icon: <Plus className="w-3.5 h-3.5" /> },
                    { id: 'share', label: 'Compartir', icon: <Share2 className="w-3.5 h-3.5" /> },
                    { id: 'more', label: 'Más', icon: <MoreHorizontal className="w-3.5 h-3.5" /> },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-2.5 sm:px-3 py-2 text-[12px] font-bold flex items-center gap-1.5 whitespace-nowrap border-b-[3px] transition-colors ${
                        active
                          ? 'border-[#ffcc00] text-[#222]'
                          : 'border-transparent text-[#666] hover:text-[#222]'
                      }`}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 pb-1">
                <button
                  type="button"
                  onClick={() => onToggleLike(video.id)}
                  className={`h-[28px] px-2.5 text-[11px] font-bold rounded-[2px] flex items-center gap-1.5 border transition-colors ${
                    isLiked
                      ? 'bg-[#e9f5eb] border-[#2b9e38] text-[#1f7a29]'
                      : 'bg-white border-transparent hover:border-[#ccc] hover:bg-[#f8f8f8] text-[#666] hover:text-[#222]'
                  }`}
                >
                  <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-[#2b9e38]' : ''}`} />
                  Me gusta
                </button>

                <button
                  type="button"
                  onClick={() => onToggleDislike(video.id)}
                  className={`h-[28px] px-2.5 text-[11px] font-bold rounded-[2px] flex items-center gap-1.5 border transition-colors ${
                    isDisliked
                      ? 'bg-[#f3f3f3] border-[#666] text-[#222]'
                      : 'bg-white border-transparent hover:border-[#ccc] hover:bg-[#f8f8f8] text-[#666] hover:text-[#222]'
                  }`}
                  aria-label="No me gusta"
                >
                  <ThumbsDown className={`w-3.5 h-3.5 ${isDisliked ? 'fill-[#555]' : ''}`} />
                  <span className="hidden sm:inline">No me gusta</span>
                </button>
              </div>
            </div>

            {isCurrentUserAdmin && (
              <div className="pt-2 pb-2 border-t border-[#eee] flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#767676]">
                  Controles de moderación (Administrador)
                </span>
                <button
                  type="button"
                  onClick={() => onRequestDeleteVideo(video)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#c92a2a] hover:bg-[#b02525] border border-[#a61e1e] text-white text-[11px] font-bold rounded-[2px] transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  Eliminar video (Admin)
                </button>
              </div>
            )}
          </section>

          {/* ACTIVE TAB PANEL CARD */}
          <section className="rg-card mt-2.5 px-4 py-3 text-[13px] text-[#333]">
            {activeTab === 'about' && (
              <div>
                <p className="font-bold text-[#222] mb-1.5">
                  Publicado el {video.publishedDate}
                </p>
                <p
                  className={`whitespace-pre-line text-[12.5px] leading-[1.5] text-[#333] max-w-[70ch] ${
                    descExpanded ? '' : 'line-clamp-3'
                  }`}
                >
                  {video.description || 'Sin descripción.'}
                </p>

                {descExpanded && (
                  <dl className="mt-3 pt-3 border-t border-[#eee] grid grid-cols-1 sm:grid-cols-[110px_1fr] gap-y-1.5 text-[12px]">
                    <dt className="font-bold text-[#555]">Categoría</dt>
                    <dd className="text-[#167ac6]">{video.category}</dd>
                    <dt className="font-bold text-[#555]">Licencia</dt>
                    <dd className="text-[#666]">Licencia estándar de R&G Media</dd>
                  </dl>
                )}

                <button
                  type="button"
                  onClick={() => setDescExpanded((e) => !e)}
                  className="w-full mt-3 pt-2 border-t border-[#e2e2e2] text-center text-[11px] font-bold text-[#767676] hover:text-[#222] tracking-[0.02em]"
                >
                  {descExpanded ? 'MOSTRAR MENOS' : 'MOSTRAR MÁS'}
                </button>
              </div>
            )}

            {activeTab === 'addTo' && (
              <div className="space-y-3">
                <h3 className="font-bold text-[#222] text-[13px]">Guardar en una lista</h3>
                <div className="space-y-2 text-[12.5px]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isWatchLater}
                      onChange={(e) =>
                        onToggleWatchLater(e as unknown as React.MouseEvent, video.id)
                      }
                      className="accent-[#167ac6]"
                    />
                    <span>Ver más tarde</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isLiked}
                      onChange={() => onToggleLike(video.id)}
                      className="accent-[#167ac6]"
                    />
                    <span>Videos que me gustan</span>
                  </label>
                  {customPlaylists.map((pl) => (
                    <label key={pl.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pl.videoIds.includes(video.id)}
                        onChange={() => onTogglePlaylistVideo(pl.id, video.id)}
                        className="accent-[#167ac6]"
                      />
                      <span>{pl.name}</span>
                    </label>
                  ))}
                </div>

                <form
                  onSubmit={handleCreatePlaylist}
                  className="flex items-center gap-2 pt-2 border-t border-[#eee] max-w-sm"
                >
                  <input
                    type="text"
                    value={newPlaylistName}
                    onChange={(e) => setNewPlaylistName(e.target.value)}
                    placeholder="Nueva lista de reproducción..."
                    className="flex-1 px-2 py-1 text-[12px] border border-[#ccc] rounded-[2px] focus:outline-none focus:border-[#167ac6]"
                  />
                  <button
                    type="submit"
                    className="rg-classic-btn px-3 py-1 text-[12px] font-medium rounded-[2px]"
                  >
                    Crear
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'share' && (
              <div className="space-y-3">
                <h3 className="font-bold text-[#222] text-[13px]">Compartir este video</h3>
                <div className="flex items-center gap-2 max-w-md">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="flex-1 px-2.5 py-1.5 text-[12px] bg-[#fafafa] border border-[#ccc] rounded-[2px] text-[#333] tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={handleCopyShare}
                    className="px-3 py-1.5 bg-[#ffcc00] hover:bg-[#f0b400] border border-[#e0a800] text-[#1a1a1a] text-[12px] font-bold rounded-[2px] flex items-center gap-1.5 shrink-0"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedLink ? 'Copiado' : 'Copiar'}
                  </button>
                </div>

                <label className="flex items-center gap-2 text-[12px] text-[#555] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareStartAt}
                    onChange={(e) => setShareStartAt(e.target.checked)}
                    className="accent-[#167ac6]"
                  />
                  <span>Empezar en 0:09</span>
                </label>
              </div>
            )}

            {activeTab === 'more' && (
              <div className="space-y-2.5 text-[12.5px]">
                <button
                  type="button"
                  onClick={() => {
                    setReported(true);
                    onNotify('Gracias, hemos registrado tu aviso.');
                  }}
                  disabled={reported}
                  className="rg-classic-btn px-3 py-1.5 text-[12px] rounded-[2px] flex items-center gap-1.5 disabled:opacity-60"
                >
                  <Flag className="w-3.5 h-3.5" />
                  {reported ? 'Video reportado' : 'Reportar'}
                </button>
              </div>
            )}
          </section>

          {/* COMMENTS CARD */}
          <section className="rg-card mt-2.5 px-4 py-3.5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#e2e2e2]">
              <h2 className="text-[12px] font-bold text-[#555] tracking-[0.02em] tabular-nums">
                TODOS LOS COMENTARIOS ({sortedComments.length})
              </h2>
              <select
                value={commentSort}
                onChange={(e) => setCommentSort(e.target.value as 'top' | 'recent')}
                aria-label="Ordenar comentarios"
                className="text-[11px] font-bold text-[#555] bg-[#f8f8f8] border border-[#d3d3d3] px-2 py-1 rounded-[2px] focus:outline-none"
              >
                <option value="recent">Más recientes</option>
                <option value="top">Mejores comentarios</option>
              </select>
            </div>

            {currentUserId ? (
              <form onSubmit={handlePostComment} className="mt-3.5 mb-4 flex items-start gap-2.5">
                <UserAvatar
                  name={currentUserName}
                  avatarUrl={currentUserId ? profilesMap[currentUserId]?.avatarUrl : undefined}
                  sizeClass="w-[40px] h-[40px]"
                  textClass="text-[13px]"
                />
                <div className="flex-1 min-w-0">
                  <textarea
                    rows={commentFocused || commentText ? 3 : 2}
                    value={commentText}
                    onFocus={() => setCommentFocused(true)}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Añadir un comentario público..."
                    className="w-full px-2.5 py-2 text-[13px] text-[#222] border border-[#ccc] rounded-[2px] focus:outline-none focus:border-[#167ac6] resize-y"
                  />
                  {(commentFocused || commentText) && (
                    <div className="mt-2 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCommentText('');
                          setCommentFocused(false);
                        }}
                        className="rg-classic-btn px-3 py-1 text-[12px] rounded-[2px]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={!commentText.trim()}
                        className="px-3 py-1 bg-[#ffcc00] hover:bg-[#f0b400] disabled:opacity-50 border border-[#e0a800] text-[#1a1a1a] text-[12px] font-bold rounded-[2px]"
                      >
                        Comentar
                      </button>
                    </div>
                  )}
                </div>
              </form>
            ) : (
              <div className="mt-3.5 mb-4 p-3 bg-[#fafafa] border border-[#e2e2e2] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#555]">
                <span>Inicia sesión para publicar un comentario en este video.</span>
                <button
                  type="button"
                  onClick={onRequireAuth}
                  className="px-3 py-1 bg-[#ffcc00] hover:bg-[#f0b400] border border-[#e0a800] text-[#1a1a1a] text-[11px] font-bold rounded-[2px]"
                >
                  Iniciar sesión
                </button>
              </div>
            )}

            <div className="space-y-4">
              {sortedComments.length === 0 ? (
                <p className="text-[12px] text-[#767676] py-2">
                  Aún no hay comentarios. ¡Sé el primero en opinar!
                </p>
              ) : (
                sortedComments.map((c) => {
                  const vote = commentVotes[c.id];
                  const likeCount = c.likes + (vote === 'like' ? 1 : 0);
                  return (
                    <article key={c.id} className="flex items-start gap-2.5">
                      <UserAvatar
                        name={(c.authorId && profilesMap[c.authorId]?.displayName) || c.author}
                        avatarUrl={(c.authorId && profilesMap[c.authorId]?.avatarUrl) || c.avatarUrl}
                        sizeClass="w-[38px] h-[38px]"
                        textClass="text-[12px]"
                        bgColor={c.avatarBg}
                        fgColor={c.avatarFg || '#ffcc00'}
                        bordered={false}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
                          <span className="font-bold text-[#167ac6]">
                            {(c.authorId && profilesMap[c.authorId]?.displayName) || c.author}
                          </span>
                          <ChannelBadges
                            isVerified={Boolean(c.authorId && profilesMap[c.authorId]?.isVerified)}
                            isAdmin={Boolean(c.authorId && profilesMap[c.authorId]?.isAdmin)}
                            size="sm"
                          />
                          <span className="text-[#767676] text-[11px]">{c.dateLabel}</span>
                        </div>
                        <p className="mt-0.5 text-[13px] text-[#222] leading-[1.4]">{c.text}</p>
                        <div className="mt-1.5 flex items-center gap-3 text-[11px] text-[#767676]">
                          <button
                            type="button"
                            onClick={() => handleCommentVote(c.id, 'like')}
                            className={`flex items-center gap-1 hover:text-[#222] ${
                              vote === 'like' ? 'text-[#167ac6] font-bold' : ''
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span className="tabular-nums">{likeCount}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCommentVote(c.id, 'dislike')}
                            className={`flex items-center hover:text-[#222] ${
                              vote === 'dislike' ? 'text-[#222]' : ''
                            }`}
                            aria-label="No me gusta este comentario"
                          >
                            <ThumbsDown className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* RIGHT RECOMMENDED VIDEOS COLUMN */}
        <aside className="w-full lg:w-[340px] xl:w-[365px] shrink-0 rg-card p-3">
          <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#e2e2e2]">
            <h2 className="text-[13px] font-bold text-[#333]">Videos recomendados</h2>
            <button
              type="button"
              onClick={onToggleAutoplay}
              className="flex items-center gap-1.5 text-[11px] text-[#767676] hover:text-[#222]"
              aria-pressed={autoplay}
            >
              <span>Auto</span>
              <span
                className={`relative inline-flex w-[28px] h-[14px] rounded-full transition-colors ${
                  autoplay ? 'bg-[#ffcc00]' : 'bg-[#ccc]'
                }`}
              >
                <span
                  className={`absolute top-[2px] w-[10px] h-[10px] rounded-full bg-white shadow transition-transform ${
                    autoplay ? 'left-[16px]' : 'left-[2px]'
                  }`}
                />
              </span>
            </button>
          </div>

          {recommendedVideos.length === 0 ? (
            <p className="py-6 text-center text-[12px] text-[#767676]">
              Aún no hay más videos recomendados.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recommendedVideos.map((rec) => (
                <article key={rec.id} className="group flex gap-2 items-start">
                  <div className="w-[126px] xl:w-[138px] shrink-0">
                    <VideoThumbnail
                      video={rec}
                      size="compact"
                      isWatchLater={watchLaterIds.includes(rec.id)}
                      onToggleWatchLater={onToggleWatchLater}
                      onClick={() => onOpenVideo(rec.id)}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onOpenVideo(rec.id)}
                      className="text-left text-[12.5px] font-bold leading-[1.25] text-[#222] group-hover:text-[#167ac6] line-clamp-2"
                    >
                      {rec.title}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectChannel(
                          rec.authorId,
                          profilesMap[rec.authorId]?.displayName || rec.authorName
                        )
                      }
                      className="mt-0.5 flex items-center gap-1 text-[11px] text-[#767676] hover:text-[#222] max-w-full text-left"
                    >
                      <span className="truncate">
                        por {profilesMap[rec.authorId]?.displayName || rec.authorName}
                      </span>
                      <ChannelBadges
                        isVerified={profilesMap[rec.authorId]?.isVerified}
                        isAdmin={profilesMap[rec.authorId]?.isAdmin}
                        size="sm"
                      />
                    </button>
                    <div className="text-[11px] text-[#767676] tabular-nums">
                      {formatViews(rec.views)} vistas
                    </div>
                    {rec.isNew && (
                      <span className="inline-block mt-1 px-1 py-0 text-[9px] font-bold text-[#666] border border-[#ccc] leading-[13px] rounded-[1px]">
                        NUEVO
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
