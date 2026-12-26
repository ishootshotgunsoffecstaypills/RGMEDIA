import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { AuthModal } from './components/AuthModal';
import { HomeFeed } from './components/HomeFeed';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { UploadModal } from './components/UploadModal';
import { WatchView } from './components/WatchView';
import { CURRENT_USER, INITIAL_SUBSCRIBED_IDS, VIDEOS } from './data/mockData';
import { supabase } from './lib/supabase';
import {
  ensureUserProfile,
  fetchCommentsForVideo,
  fetchUserReactions,
  fetchVideosFromSupabase,
  incrementVideoViews,
  postCommentToSupabase,
  setVideoReaction,
} from './services/supabaseMedia';
import { CommentItem, SidebarRoute, UserState, VideoItem } from './types';

const STORAGE_KEY = 'rg_media_classic_state_v1';

const DEFAULT_USER_STATE: UserState = {
  subscribedChannelIds: INITIAL_SUBSCRIBED_IDS,
  likedVideoIds: ['vid-animacion-cafeteria'],
  dislikedVideoIds: [],
  watchLaterIds: ['vid-misterio-anguilas', 'vid-bajo-estudio'],
  historyIds: ['vid-escenas-escopetas', 'vid-animacion-cafeteria'],
  customPlaylists: [
    { id: 'pl-favoritos', name: 'Favoritos', videoIds: ['vid-robot-aniversario'] },
  ],
  commentsByVideo: {},
  uploadedVideos: [],
  autoplay: true,
};

function loadInitialState(): UserState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_USER_STATE;
    const parsed = JSON.parse(raw) as Partial<UserState>;
    return {
      ...DEFAULT_USER_STATE,
      ...parsed,
    };
  } catch {
    return DEFAULT_USER_STATE;
  }
}

export default function App() {
  const [userState, setUserState] = useState<UserState>(loadInitialState);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [remoteVideos, setRemoteVideos] = useState<VideoItem[]>([]);
  const [remoteCommentsByVideo, setRemoteCommentsByVideo] = useState<
    Record<string, CommentItem[]>
  >({});
  const [schemaReady, setSchemaReady] = useState<boolean>(true);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [route, setRoute] = useState<SidebarRoute>('home');
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [overlaySidebarOpen, setOverlaySidebarOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const displayName = useMemo(() => {
    if (!authUser) return CURRENT_USER.name;
    return (
      (authUser.user_metadata?.display_name as string | undefined)?.trim() ||
      authUser.email?.split('@')[0] ||
      'Usuario R&G'
    );
  }, [authUser]);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  // Persist local UI library (history, watch later, sample playlists)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
    } catch {
      // Ignore storage quota errors
    }
  }, [userState]);

  // Listen to Supabase Auth session changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user ?? null;
      setAuthUser(user);
      if (user) {
        ensureUserProfile(user);
        fetchUserReactions(user.id).then(({ likedIds, dislikedIds }) => {
          setUserState((prev) => ({
            ...prev,
            likedVideoIds: Array.from(
              new Set([...likedIds, ...prev.likedVideoIds.filter((id) => id.startsWith('vid-'))])
            ),
            dislikedVideoIds: Array.from(
              new Set([
                ...dislikedIds,
                ...prev.dislikedVideoIds.filter((id) => id.startsWith('vid-')),
              ])
            ),
          }));
        });
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      setAuthUser(user);
      if (user) {
        ensureUserProfile(user);
        fetchUserReactions(user.id).then(({ likedIds, dislikedIds }) => {
          setUserState((prev) => ({
            ...prev,
            likedVideoIds: Array.from(new Set([...likedIds, ...prev.likedVideoIds.filter((id) => id.startsWith('vid-'))])),
            dislikedVideoIds: Array.from(
              new Set([...dislikedIds, ...prev.dislikedVideoIds.filter((id) => id.startsWith('vid-'))])
            ),
          }));
        });
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Load real videos from Supabase
  const refreshRemoteVideos = async () => {
    const result = await fetchVideosFromSupabase();
    setSchemaReady(result.schemaReady);
    if (result.schemaReady) {
      setRemoteVideos(result.videos);
    }
  };

  useEffect(() => {
    refreshRemoteVideos();
  }, []);

  // Support clicking notifications inside TopBar dropdown
  useEffect(() => {
    const onOpenFromEvent = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (id) handleOpenVideo(id);
    };
    window.addEventListener('rg-open-video', onOpenFromEvent);
    return () => window.removeEventListener('rg-open-video', onOpenFromEvent);
  }, []);

  const allVideos = useMemo(
    () => [...remoteVideos, ...userState.uploadedVideos, ...VIDEOS],
    [remoteVideos, userState.uploadedVideos]
  );

  const activeVideo = useMemo(
    () => (activeVideoId ? allVideos.find((v) => v.id === activeVideoId) || null : null),
    [activeVideoId, allVideos]
  );

  // Load comments & increment views when opening a remote Supabase video
  useEffect(() => {
    if (!activeVideo || !activeVideo.isRemote) return;
    const vidId = activeVideo.id;

    fetchCommentsForVideo(vidId).then((comments) => {
      setRemoteCommentsByVideo((prev) => ({ ...prev, [vidId]: comments }));
    });

    incrementVideoViews(vidId).then((freshViews) => {
      if (freshViews !== null) {
        setRemoteVideos((prev) =>
          prev.map((v) => (v.id === vidId ? { ...v, views: freshViews } : v))
        );
      }
    });
  }, [activeVideo?.id]);

  const handleOpenVideo = (videoId: string) => {
    setActiveVideoId(videoId);
    setOverlaySidebarOpen(false);
    setUserState((prev) => ({
      ...prev,
      historyIds: [videoId, ...prev.historyIds.filter((id) => id !== videoId)].slice(0, 40),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHome = () => {
    setActiveVideoId(null);
    setActiveChannelId(null);
    setRoute('home');
    setSearchQuery('');
    setOverlaySidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextRoute: SidebarRoute) => {
    setActiveVideoId(null);
    setRoute(nextRoute);
    if (nextRoute !== 'channel_view') setActiveChannelId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectChannel = (channelId: string) => {
    setActiveVideoId(null);
    setActiveChannelId(channelId);
    setRoute(channelId === 'ch-my-channel' ? 'my_channel' : 'channel_view');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (q: string) => {
    setActiveVideoId(null);
    setSearchQuery(q);
    setRoute('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSidebar = () => {
    if (activeVideo || window.innerWidth < 1024) {
      setOverlaySidebarOpen((o) => !o);
    } else {
      setDesktopSidebarOpen((o) => !o);
    }
  };

  const handleOpenAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    showToast('Has cerrado sesión.');
  };

  const handleToggleSubscribe = (channelId: string) => {
    setUserState((prev) => {
      const exists = prev.subscribedChannelIds.includes(channelId);
      const next = exists
        ? prev.subscribedChannelIds.filter((id) => id !== channelId)
        : [...prev.subscribedChannelIds, channelId];
      showToast(exists ? 'Suscripción cancelada.' : '¡Te has suscrito al canal!');
      return { ...prev, subscribedChannelIds: next };
    });
  };

  const handleToggleLike = async (videoId: string) => {
    const target = allVideos.find((v) => v.id === videoId);
    if (target?.isRemote) {
      if (!authUser) {
        showToast('Inicia sesión para dar "Me gusta".');
        handleOpenAuth('login');
        return;
      }
      const alreadyLiked = userState.likedVideoIds.includes(videoId);
      const nextReaction = alreadyLiked ? null : 'like';
      try {
        const counts = await setVideoReaction(videoId, authUser.id, nextReaction);
        setUserState((prev) => ({
          ...prev,
          likedVideoIds: alreadyLiked
            ? prev.likedVideoIds.filter((id) => id !== videoId)
            : [videoId, ...prev.likedVideoIds],
          dislikedVideoIds: prev.dislikedVideoIds.filter((id) => id !== videoId),
        }));
        if (counts) {
          setRemoteVideos((prev) =>
            prev.map((v) =>
              v.id === videoId
                ? { ...v, baseLikes: counts.likes, baseDislikes: counts.dislikes }
                : v
            )
          );
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'No se pudo guardar el Me gusta.');
      }
      return;
    }

    setUserState((prev) => {
      const liked = prev.likedVideoIds.includes(videoId);
      return {
        ...prev,
        likedVideoIds: liked
          ? prev.likedVideoIds.filter((id) => id !== videoId)
          : [videoId, ...prev.likedVideoIds],
        dislikedVideoIds: prev.dislikedVideoIds.filter((id) => id !== videoId),
      };
    });
  };

  const handleToggleDislike = async (videoId: string) => {
    const target = allVideos.find((v) => v.id === videoId);
    if (target?.isRemote) {
      if (!authUser) {
        showToast('Inicia sesión para valorar este video.');
        handleOpenAuth('login');
        return;
      }
      const alreadyDisliked = userState.dislikedVideoIds.includes(videoId);
      const nextReaction = alreadyDisliked ? null : 'dislike';
      try {
        const counts = await setVideoReaction(videoId, authUser.id, nextReaction);
        setUserState((prev) => ({
          ...prev,
          dislikedVideoIds: alreadyDisliked
            ? prev.dislikedVideoIds.filter((id) => id !== videoId)
            : [videoId, ...prev.dislikedVideoIds],
          likedVideoIds: prev.likedVideoIds.filter((id) => id !== videoId),
        }));
        if (counts) {
          setRemoteVideos((prev) =>
            prev.map((v) =>
              v.id === videoId
                ? { ...v, baseLikes: counts.likes, baseDislikes: counts.dislikes }
                : v
            )
          );
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'No se pudo guardar tu valoración.');
      }
      return;
    }

    setUserState((prev) => {
      const disliked = prev.dislikedVideoIds.includes(videoId);
      return {
        ...prev,
        dislikedVideoIds: disliked
          ? prev.dislikedVideoIds.filter((id) => id !== videoId)
          : [videoId, ...prev.dislikedVideoIds],
        likedVideoIds: prev.likedVideoIds.filter((id) => id !== videoId),
      };
    });
  };

  const handleToggleWatchLater = (e: React.MouseEvent, videoId: string) => {
    e.stopPropagation();
    setUserState((prev) => {
      const exists = prev.watchLaterIds.includes(videoId);
      showToast(exists ? 'Eliminado de Ver más tarde.' : 'Guardado en Ver más tarde.');
      return {
        ...prev,
        watchLaterIds: exists
          ? prev.watchLaterIds.filter((id) => id !== videoId)
          : [videoId, ...prev.watchLaterIds],
      };
    });
  };

  const handleAddComment = async (videoId: string, text: string) => {
    const target = allVideos.find((v) => v.id === videoId);
    if (target?.isRemote) {
      if (!authUser) {
        showToast('Inicia sesión para publicar comentarios.');
        handleOpenAuth('login');
        return;
      }
      try {
        const saved = await postCommentToSupabase({
          videoId,
          userId: authUser.id,
          authorName: displayName,
          body: text,
        });
        setRemoteCommentsByVideo((prev) => ({
          ...prev,
          [videoId]: [saved, ...(prev[videoId] || [])],
        }));
        showToast('Comentario guardado en Supabase.');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'No se pudo guardar el comentario.');
      }
      return;
    }

    const newComment: CommentItem = {
      id: `c-user-${Date.now()}`,
      author: displayName,
      avatarBg: CURRENT_USER.avatarBg,
      avatarFg: CURRENT_USER.avatarFg,
      initials: displayName.slice(0, 2).toUpperCase() || CURRENT_USER.initials,
      dateLabel: 'hace un momento',
      timestamp: Date.now(),
      text,
      likes: 0,
    };
    setUserState((prev) => ({
      ...prev,
      commentsByVideo: {
        ...prev.commentsByVideo,
        [videoId]: [newComment, ...(prev.commentsByVideo[videoId] || [])],
      },
    }));
    showToast('Comentario publicado.');
  };

  const handleCreatePlaylist = (name: string, videoId: string) => {
    const newPl = {
      id: `pl-${Date.now()}`,
      name,
      videoIds: [videoId],
    };
    setUserState((prev) => ({
      ...prev,
      customPlaylists: [...prev.customPlaylists, newPl],
    }));
    showToast(`Video añadido a "${name}".`);
  };

  const handleTogglePlaylistVideo = (playlistId: string, videoId: string) => {
    setUserState((prev) => ({
      ...prev,
      customPlaylists: prev.customPlaylists.map((pl) => {
        if (pl.id !== playlistId) return pl;
        const exists = pl.videoIds.includes(videoId);
        return {
          ...pl,
          videoIds: exists
            ? pl.videoIds.filter((id) => id !== videoId)
            : [...pl.videoIds, videoId],
        };
      }),
    }));
  };

  const handlePublishVideo = (newVideo: VideoItem) => {
    setRemoteVideos((prev) => [newVideo, ...prev]);
    setSchemaReady(true);
    showToast('¡Video real subido y guardado en Supabase!');
    handleOpenVideo(newVideo.id);
  };

  const handleClearHistory = () => {
    setUserState((prev) => ({ ...prev, historyIds: [] }));
    showToast('Historial borrado.');
  };

  const isWatchPage = Boolean(activeVideo);
  const activeExtraComments = activeVideo
    ? activeVideo.isRemote
      ? remoteCommentsByVideo[activeVideo.id] || []
      : userState.commentsByVideo[activeVideo.id] || []
    : [];

  return (
    <div className="min-h-screen bg-[#f1f1f1] text-[#222]">
      <TopBar
        searchQuery={searchQuery}
        currentUser={authUser}
        displayName={displayName}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onToggleSidebar={handleToggleSidebar}
        onGoHome={handleGoHome}
        onOpenUpload={() => setUploadOpen(true)}
        onOpenAuth={handleOpenAuth}
        onSignOut={handleSignOut}
        onNavigate={handleNavigate}
      />

      {!isWatchPage && (
        <Sidebar
          activeRoute={route}
          activeChannelId={activeChannelId}
          subscribedChannelIds={userState.subscribedChannelIds}
          isOpen={desktopSidebarOpen}
          isOverlay={false}
          onNavigate={handleNavigate}
          onSelectChannel={handleSelectChannel}
          onCloseOverlay={() => setOverlaySidebarOpen(false)}
        />
      )}

      <Sidebar
        activeRoute={route}
        activeChannelId={activeChannelId}
        subscribedChannelIds={userState.subscribedChannelIds}
        isOpen={overlaySidebarOpen}
        isOverlay={true}
        onNavigate={handleNavigate}
        onSelectChannel={handleSelectChannel}
        onCloseOverlay={() => setOverlaySidebarOpen(false)}
      />

      <main
        className={`pt-[50px] min-h-screen transition-[padding] duration-150 ${
          !isWatchPage && desktopSidebarOpen ? 'lg:pl-[220px]' : ''
        }`}
      >
        {!schemaReady && !isWatchPage && (
          <div className="mx-3 sm:mx-5 mt-3 px-4 py-2.5 bg-[#fff9db] border border-[#e0a800] text-[12px] text-[#4a3600] flex flex-wrap items-center justify-between gap-2">
            <span>
              Conectado a Supabase. Ejecuta el script SQL en el SQL Editor para habilitar la
              subida real, vistas, likes y comentarios persistentes.
            </span>
            <button
              type="button"
              onClick={refreshRemoteVideos}
              className="rg-classic-btn px-2.5 py-1 text-[11px] font-bold rounded-[2px]"
            >
              Reintentar
            </button>
          </div>
        )}

        {activeVideo ? (
          <WatchView
            video={activeVideo}
            allVideos={allVideos}
            subscribedChannelIds={userState.subscribedChannelIds}
            likedVideoIds={userState.likedVideoIds}
            dislikedVideoIds={userState.dislikedVideoIds}
            watchLaterIds={userState.watchLaterIds}
            customPlaylists={userState.customPlaylists}
            extraComments={activeExtraComments}
            autoplay={userState.autoplay}
            onToggleAutoplay={() =>
              setUserState((prev) => ({ ...prev, autoplay: !prev.autoplay }))
            }
            onOpenVideo={handleOpenVideo}
            onSelectChannel={handleSelectChannel}
            onToggleSubscribe={handleToggleSubscribe}
            onToggleLike={handleToggleLike}
            onToggleDislike={handleToggleDislike}
            onToggleWatchLater={handleToggleWatchLater}
            onAddComment={handleAddComment}
            onCreatePlaylist={handleCreatePlaylist}
            onTogglePlaylistVideo={handleTogglePlaylistVideo}
            onNotify={showToast}
          />
        ) : (
          <div className="px-3 sm:px-5 py-3.5">
            <HomeFeed
              route={route}
              activeChannelId={activeChannelId}
              searchQuery={searchQuery}
              allVideos={allVideos}
              subscribedChannelIds={userState.subscribedChannelIds}
              watchLaterIds={userState.watchLaterIds}
              historyIds={userState.historyIds}
              likedVideoIds={userState.likedVideoIds}
              onOpenVideo={handleOpenVideo}
              onSelectChannel={handleSelectChannel}
              onToggleWatchLater={handleToggleWatchLater}
              onToggleSubscribe={handleToggleSubscribe}
              onClearHistory={handleClearHistory}
              onOpenUpload={() => setUploadOpen(true)}
            />
          </div>
        )}
      </main>

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={showToast}
      />

      <UploadModal
        isOpen={uploadOpen}
        currentUser={authUser}
        authorName={displayName}
        onClose={() => setUploadOpen(false)}
        onRequireAuth={() => handleOpenAuth('login')}
        onPublish={handlePublishVideo}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-50 bg-[#282828] text-white text-[12px] px-4 py-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.3)] rounded-[2px]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
