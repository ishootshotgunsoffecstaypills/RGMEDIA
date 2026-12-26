import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { AuthModal } from './components/AuthModal';
import { EditProfileModal } from './components/EditProfileModal';
import { HomeFeed } from './components/HomeFeed';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { UploadModal } from './components/UploadModal';
import { WatchView } from './components/WatchView';
import { supabase } from './lib/supabase';
import {
  ensureUserProfile,
  fetchChannelSubscriberCount,
  fetchCommentsForVideo,
  fetchProfilesMap,
  fetchUserReactions,
  fetchUserSubscriptions,
  fetchVideosFromSupabase,
  incrementVideoViews,
  postCommentToSupabase,
  setVideoReaction,
  toggleSubscriptionInSupabase,
} from './services/supabaseMedia';
import {
  CommentItem,
  ProfileInfo,
  SidebarRoute,
  SubscriptionItem,
  UserState,
  VideoItem,
} from './types';

const STORAGE_KEY = 'rg_media_user_prefs_v2';

const DEFAULT_USER_STATE: UserState = {
  likedVideoIds: [],
  dislikedVideoIds: [],
  watchLaterIds: [],
  historyIds: [],
  customPlaylists: [],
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
      likedVideoIds: [],
      dislikedVideoIds: [],
    };
  } catch {
    return DEFAULT_USER_STATE;
  }
}

export default function App() {
  const [userState, setUserState] = useState<UserState>(loadInitialState);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [profilesMap, setProfilesMap] = useState<Record<string, ProfileInfo>>({});
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loadingVideos, setLoadingVideos] = useState<boolean>(true);
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [commentsByVideo, setCommentsByVideo] = useState<Record<string, CommentItem[]>>({});
  const [channelSubCount, setChannelSubCount] = useState<number>(0);
  const [schemaReady, setSchemaReady] = useState<boolean>(true);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [route, setRoute] = useState<SidebarRoute>('home');
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);
  const [activeChannelName, setActiveChannelName] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [overlaySidebarOpen, setOverlaySidebarOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const currentProfile = useMemo<ProfileInfo | null>(() => {
    if (!authUser) return null;
    const saved = profilesMap[authUser.id];
    if (saved) return saved;
    return {
      id: authUser.id,
      displayName:
        (authUser.user_metadata?.display_name as string | undefined)?.trim() ||
        authUser.email?.split('@')[0] ||
        'Usuario R&G',
      description: '',
      avatarColor: '#ffcc00',
    };
  }, [authUser, profilesMap]);

  const displayName = currentProfile?.displayName || '';

  const subscribedChannelIds = useMemo(
    () => subscriptions.map((s) => s.channelId),
    [subscriptions]
  );

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  // Persist lightweight local preferences (watch later, history, custom playlists)
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          watchLaterIds: userState.watchLaterIds,
          historyIds: userState.historyIds,
          customPlaylists: userState.customPlaylists,
          autoplay: userState.autoplay,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    userState.watchLaterIds,
    userState.historyIds,
    userState.customPlaylists,
    userState.autoplay,
  ]);

  const loadSignedInUserData = async (user: User) => {
    await ensureUserProfile(user);
    const [reactions, subs, pMap] = await Promise.all([
      fetchUserReactions(user.id),
      fetchUserSubscriptions(user.id),
      fetchProfilesMap(),
    ]);
    setUserState((prev) => ({
      ...prev,
      likedVideoIds: reactions.likedIds,
      dislikedVideoIds: reactions.dislikedIds,
    }));
    setSubscriptions(subs);
    setProfilesMap(pMap);
  };

  // Listen to Supabase Auth session
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user ?? null;
      setAuthUser(user);
      if (user) {
        loadSignedInUserData(user);
      } else {
        setSubscriptions([]);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      setAuthUser(user);
      if (user) {
        loadSignedInUserData(user);
      } else {
        setSubscriptions([]);
        setUserState((prev) => ({ ...prev, likedVideoIds: [], dislikedVideoIds: [] }));
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const refreshProfiles = async () => {
    const map = await fetchProfilesMap();
    setProfilesMap(map);
  };

  // Load 100% real videos and profiles from Supabase
  const refreshVideos = async () => {
    setLoadingVideos(true);
    const [result, pMap] = await Promise.all([fetchVideosFromSupabase(), fetchProfilesMap()]);
    setSchemaReady(result.schemaReady);
    setVideos(result.schemaReady ? result.videos : []);
    setProfilesMap(pMap);
    setLoadingVideos(false);
  };

  useEffect(() => {
    refreshVideos();
  }, []);

  const activeVideo = useMemo(
    () => (activeVideoId ? videos.find((v) => v.id === activeVideoId) || null : null),
    [activeVideoId, videos]
  );

  // Load comments, increment views, and fetch channel subscriber count when opening a video
  useEffect(() => {
    if (!activeVideo) return;
    const vidId = activeVideo.id;
    const authorId = activeVideo.authorId;

    fetchCommentsForVideo(vidId).then((list) => {
      setCommentsByVideo((prev) => ({ ...prev, [vidId]: list }));
    });

    fetchChannelSubscriberCount(authorId).then((count) => {
      setChannelSubCount(count);
    });

    incrementVideoViews(vidId).then((freshViews) => {
      if (freshViews !== null) {
        setVideos((prev) =>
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
    setActiveChannelName(null);
    setRoute('home');
    setSearchQuery('');
    setOverlaySidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextRoute: SidebarRoute) => {
    setActiveVideoId(null);
    setRoute(nextRoute);
    if (nextRoute !== 'channel_view') {
      setActiveChannelId(null);
      setActiveChannelName(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectChannel = (channelId: string, channelName: string) => {
    setActiveVideoId(null);
    setActiveChannelId(channelId);
    setActiveChannelName(channelName);
    setRoute(authUser && channelId === authUser.id ? 'my_channel' : 'channel_view');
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

  const handleToggleSubscribe = async (channelId: string, channelName: string) => {
    if (!authUser) {
      showToast('Inicia sesión para suscribirte a este canal.');
      handleOpenAuth('login');
      return;
    }
    if (channelId === authUser.id) return;

    const currentlySubscribed = subscribedChannelIds.includes(channelId);
    try {
      const nowSubscribed = await toggleSubscriptionInSupabase({
        subscriberId: authUser.id,
        channelId,
        channelName,
        currentlySubscribed,
      });

      const refreshedSubs = await fetchUserSubscriptions(authUser.id);
      setSubscriptions(refreshedSubs);

      if (activeVideo?.authorId === channelId) {
        const freshCount = await fetchChannelSubscriberCount(channelId);
        setChannelSubCount(freshCount);
      }

      showToast(nowSubscribed ? `¡Suscrito a ${channelName}!` : 'Suscripción cancelada.');
    } catch (err) {
      showToast(
        err instanceof Error
          ? `Error de suscripción: ${err.message}`
          : 'No se pudo actualizar la suscripción.'
      );
    }
  };

  const handleToggleLike = async (videoId: string) => {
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
        setVideos((prev) =>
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
  };

  const handleToggleDislike = async (videoId: string) => {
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
        setVideos((prev) =>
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
      setCommentsByVideo((prev) => ({
        ...prev,
        [videoId]: [saved, ...(prev[videoId] || [])],
      }));
      showToast('Comentario publicado.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'No se pudo guardar el comentario.');
    }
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
    setVideos((prev) => [newVideo, ...prev]);
    setSchemaReady(true);
    showToast('¡Video subido y guardado en Supabase!');
    handleOpenVideo(newVideo.id);
  };

  const handleClearHistory = () => {
    setUserState((prev) => ({ ...prev, historyIds: [] }));
    showToast('Historial borrado.');
  };

  const handleProfileSaved = (updated: ProfileInfo) => {
    setProfilesMap((prev) => ({ ...prev, [updated.id]: updated }));
    setVideos((prev) =>
      prev.map((v) => (v.authorId === updated.id ? { ...v, authorName: updated.displayName } : v))
    );
    showToast('Canal actualizado correctamente.');
    refreshProfiles();
  };

  const isWatchPage = Boolean(activeVideo);

  return (
    <div className="min-h-screen bg-[#f1f1f1] text-[#222]">
      <TopBar
        searchQuery={searchQuery}
        currentUser={authUser}
        displayName={displayName}
        currentAvatarUrl={currentProfile?.avatarUrl}
        recentVideos={videos}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onToggleSidebar={handleToggleSidebar}
        onGoHome={handleGoHome}
        onOpenUpload={() => setUploadOpen(true)}
        onOpenEditProfile={() => setEditProfileOpen(true)}
        onOpenAuth={handleOpenAuth}
        onSignOut={handleSignOut}
        onOpenVideo={handleOpenVideo}
        onNavigate={handleNavigate}
      />

      {!isWatchPage && (
        <Sidebar
          activeRoute={route}
          activeChannelId={activeChannelId}
          isSignedIn={Boolean(authUser)}
          subscriptions={subscriptions}
          profilesMap={profilesMap}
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
        isSignedIn={Boolean(authUser)}
        subscriptions={subscriptions}
        profilesMap={profilesMap}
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
              No se encontraron las tablas en Supabase. Ejecuta el script SQL en el SQL Editor
              para habilitar videos, suscripciones, vistas, likes y comentarios.
            </span>
            <button
              type="button"
              onClick={refreshVideos}
              className="rg-classic-btn px-2.5 py-1 text-[11px] font-bold rounded-[2px]"
            >
              Reintentar
            </button>
          </div>
        )}

        {activeVideo ? (
          <WatchView
            video={activeVideo}
            allVideos={videos}
            currentUserId={authUser?.id ?? null}
            currentUserName={displayName}
            profilesMap={profilesMap}
            subscribedChannelIds={subscribedChannelIds}
            channelSubscriberCount={channelSubCount}
            likedVideoIds={userState.likedVideoIds}
            dislikedVideoIds={userState.dislikedVideoIds}
            watchLaterIds={userState.watchLaterIds}
            customPlaylists={userState.customPlaylists}
            comments={commentsByVideo[activeVideo.id] || []}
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
            onRequireAuth={() => handleOpenAuth('login')}
            onNotify={showToast}
          />
        ) : (
          <div className="px-3 sm:px-5 py-3.5">
            <HomeFeed
              route={route}
              activeChannelId={activeChannelId}
              activeChannelName={activeChannelName}
              currentUserId={authUser?.id ?? null}
              currentUserName={displayName}
              profilesMap={profilesMap}
              searchQuery={searchQuery}
              allVideos={videos}
              loading={loadingVideos}
              subscribedChannelIds={subscribedChannelIds}
              watchLaterIds={userState.watchLaterIds}
              historyIds={userState.historyIds}
              likedVideoIds={userState.likedVideoIds}
              onOpenVideo={handleOpenVideo}
              onSelectChannel={handleSelectChannel}
              onToggleWatchLater={handleToggleWatchLater}
              onToggleSubscribe={handleToggleSubscribe}
              onClearHistory={handleClearHistory}
              onOpenUpload={() => setUploadOpen(true)}
              onOpenEditProfile={() => setEditProfileOpen(true)}
              onRequireAuth={() => handleOpenAuth('login')}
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

      {authUser && currentProfile && (
        <EditProfileModal
          isOpen={editProfileOpen}
          userId={authUser.id}
          profile={currentProfile}
          onClose={() => setEditProfileOpen(false)}
          onSaved={handleProfileSaved}
        />
      )}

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
