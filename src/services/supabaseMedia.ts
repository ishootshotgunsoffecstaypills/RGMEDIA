import type { User } from '@supabase/supabase-js';
import {
  ALLOWED_IMAGE_TYPES,
  ALLOWED_VIDEO_TYPES,
  buildSafeStoragePath,
  isMissingTableError,
  MAX_THUMBNAIL_BYTES,
  MAX_VIDEO_BYTES,
  sanitizeMediaUrl,
  STORAGE_BUCKETS,
  supabase,
} from '../lib/supabase';
import { CommentItem, ProfileInfo, SubscriptionItem, VideoCategory, VideoItem } from '../types';
import { getInitials, parseDurationToSeconds } from '../utils/formatters';

interface SupabaseProfileRow {
  id: string;
  display_name: string | null;
  description: string | null;
  avatar_url: string | null;
  avatar_color: string | null;
  is_admin?: boolean | null;
  is_verified?: boolean | null;
}

export interface SupabaseVideoRow {
  id: string;
  user_id: string | null;
  author_name: string | null;
  title: string;
  description: string | null;
  category: string | null;
  duration: string | null;
  duration_seconds: number | null;
  video_url: string | null;
  thumbnail_url: string | null;
  accent_color: string | null;
  views: number | null;
  likes_count: number | null;
  dislikes_count: number | null;
  created_at: string;
}

export interface SupabaseCommentRow {
  id: string;
  video_id: string;
  user_id: string | null;
  author_name: string;
  body: string;
  likes_count: number | null;
  created_at: string;
}

interface SupabaseSubscriptionRow {
  channel_id: string;
  channel_name: string;
}

function formatRelativeEs(isoDate: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (diffSec < 60) return 'hace un momento';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs} h`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `hace ${days} día${days === 1 ? '' : 's'}`;
  const months = Math.floor(days / 30);
  if (months < 12) return `hace ${months} mes${months === 1 ? '' : 'es'}`;
  const years = Math.floor(months / 12);
  return `hace ${years} año${years === 1 ? '' : 's'}`;
}

function mapVideoRow(row: SupabaseVideoRow): VideoItem {
  const duration = row.duration || '0:30';
  const durationSeconds = row.duration_seconds || parseDurationToSeconds(duration);
  const categoryValues: VideoCategory[] = [
    'Recomendados',
    'Gaming',
    'Música',
    'Cine y Animación',
    'Ciencia y Tecnología',
    'Entretenimiento',
  ];
  const category = categoryValues.includes(row.category as VideoCategory)
    ? (row.category as VideoCategory)
    : 'Entretenimiento';

  const safeThumb = sanitizeMediaUrl(row.thumbnail_url);
  const safeVideo = sanitizeMediaUrl(row.video_url);
  const authorId = row.user_id || 'anon';
  const authorName = row.author_name?.trim() || 'Creador R&G';

  return {
    id: row.id,
    title: row.title,
    channelId: authorId,
    authorId,
    authorName,
    views: Number(row.views || 0),
    publishedAgo: formatRelativeEs(row.created_at),
    publishedDate: new Date(row.created_at).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    duration,
    durationSeconds,
    isHD: true,
    isNew: Date.now() - new Date(row.created_at).getTime() < 7 * 24 * 60 * 60 * 1000,
    category,
    shelf: category === 'Gaming' ? 'gaming' : category === 'Música' ? 'musicCulture' : 'recommended',
    imageUrl: safeThumb,
    videoUrl: safeVideo,
    uploadAccent: row.accent_color || '#e0a800',
    baseLikes: Number(row.likes_count || 0),
    baseDislikes: Number(row.dislikes_count || 0),
    description: row.description || '',
    tags: [category, 'R&G Media'],
    subtitles: [],
    comments: [],
  };
}

function mapCommentRow(row: SupabaseCommentRow): CommentItem {
  return {
    id: row.id,
    authorId: row.user_id || undefined,
    author: row.author_name,
    avatarBg: '#2b2b2b',
    avatarFg: '#ffcc00',
    initials: getInitials(row.author_name),
    dateLabel: formatRelativeEs(row.created_at),
    timestamp: new Date(row.created_at).getTime(),
    text: row.body,
    likes: Number(row.likes_count || 0),
  };
}

function mapProfileRow(row: SupabaseProfileRow): ProfileInfo {
  return {
    id: row.id,
    displayName: row.display_name?.trim() || 'Usuario R&G',
    description: row.description || '',
    avatarUrl: sanitizeMediaUrl(row.avatar_url),
    avatarColor: row.avatar_color || '#ffcc00',
    isAdmin: Boolean(row.is_admin),
    isVerified: Boolean(row.is_verified),
  };
}

export async function fetchProfilesMap(): Promise<Record<string, ProfileInfo>> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, description, avatar_url, avatar_color, is_admin, is_verified');

  if (error || !data) {
    // Fallback if new columns haven't been added via SQL yet
    const fallbackWithDesc = await supabase
      .from('profiles')
      .select('id, display_name, description, avatar_url, avatar_color');

    if (!fallbackWithDesc.error && fallbackWithDesc.data) {
      const map: Record<string, ProfileInfo> = {};
      for (const row of fallbackWithDesc.data as SupabaseProfileRow[]) {
        map[row.id] = mapProfileRow(row);
      }
      return map;
    }

    const fallbackRes = await supabase
      .from('profiles')
      .select('id, display_name, avatar_color');
    if (fallbackRes.error || !fallbackRes.data) return {};
    const map: Record<string, ProfileInfo> = {};
    for (const row of fallbackRes.data as Array<{
      id: string;
      display_name: string | null;
      avatar_color: string | null;
    }>) {
      map[row.id] = {
        id: row.id,
        displayName: row.display_name?.trim() || 'Usuario R&G',
        description: '',
        avatarColor: row.avatar_color || '#ffcc00',
        isAdmin: false,
        isVerified: false,
      };
    }
    return map;
  }

  const map: Record<string, ProfileInfo> = {};
  for (const row of data as SupabaseProfileRow[]) {
    map[row.id] = mapProfileRow(row);
  }
  return map;
}

export async function uploadProfileAvatar(userId: string, file: File): Promise<string> {
  const err = validateThumbnailFile(file);
  if (err) throw new Error(err);

  // Store inside user's own folder in 'thumbnails' bucket so existing RLS allows upload
  const safePath = buildSafeStoragePath(userId, file, 'jpg');
  const avatarPath = safePath.replace('/', '/avatar-');

  const { error: uploadErr } = await supabase.storage
    .from(STORAGE_BUCKETS.thumbnails)
    .upload(avatarPath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(`Error al subir la foto de perfil: ${uploadErr.message}`);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKETS.thumbnails).getPublicUrl(avatarPath);
  return data.publicUrl;
}

export async function updateChannelProfile(params: {
  userId: string;
  displayName: string;
  description: string;
  avatarUrl: string | null;
}): Promise<ProfileInfo> {
  const cleanName = params.displayName.trim().slice(0, 60) || 'Usuario R&G';
  const cleanDesc = params.description.trim().slice(0, 500);
  const safeAvatar = params.avatarUrl ? sanitizeMediaUrl(params.avatarUrl) || null : null;

  const { data, error } = await supabase
    .from('profiles')
    .upsert(
      {
        id: params.userId,
        display_name: cleanName,
        description: cleanDesc,
        avatar_url: safeAvatar,
        avatar_color: '#ffcc00',
      },
      { onConflict: 'id' }
    )
    .select('id, display_name, description, avatar_url, avatar_color, is_admin, is_verified')
    .single();

  if (error) {
    // Retry select without role columns if schema migration hasn't been executed yet
    const retry = await supabase
      .from('profiles')
      .upsert(
        {
          id: params.userId,
          display_name: cleanName,
          description: cleanDesc,
          avatar_url: safeAvatar,
          avatar_color: '#ffcc00',
        },
        { onConflict: 'id' }
      )
      .select('id, display_name, description, avatar_url, avatar_color')
      .single();

    if (retry.error) {
      throw new Error(
        `No se pudo guardar el perfil. Si aún no actualizaste la tabla "profiles", ejecuta el SQL actualizado. (${retry.error.message})`
      );
    }

    supabase.auth.updateUser({ data: { display_name: cleanName } }).catch(() => {});
    return mapProfileRow(retry.data as SupabaseProfileRow);
  }

  // Keep auth user_metadata display_name in sync silently
  supabase.auth.updateUser({ data: { display_name: cleanName } }).catch(() => {});

  return mapProfileRow(data as SupabaseProfileRow);
}

export async function deleteVideoAsAdmin(videoId: string): Promise<void> {
  const { error } = await supabase.from('videos').delete().eq('id', videoId);
  if (error) {
    throw new Error(
      `No se pudo eliminar el video. Verifica que tengas permisos de administrador en Supabase. (${error.message})`
    );
  }
}

export async function setChannelVerifiedAsAdmin(
  targetUserId: string,
  verified: boolean
): Promise<boolean> {
  const { data, error } = await supabase.rpc('admin_set_verified', {
    target_user_id: targetUserId,
    verified,
  });
  if (error) {
    throw new Error(
      `No se pudo actualizar el estado de verificado. Ejecuta el SQL de roles en Supabase. (${error.message})`
    );
  }
  return Boolean(data);
}

export async function deleteChannelAsAdmin(targetUserId: string): Promise<void> {
  const { error } = await supabase.rpc('admin_delete_channel', {
    target_user_id: targetUserId,
  });
  if (error) {
    throw new Error(
      `No se pudo eliminar el canal. Ejecuta el SQL de roles en Supabase. (${error.message})`
    );
  }
}

export async function ensureUserProfile(user: User, displayName?: string): Promise<void> {
  const cleanName = (
    displayName ||
    (user.user_metadata?.display_name as string | undefined) ||
    user.email?.split('@')[0] ||
    'Usuario R&G'
  ).trim();

  const { error } = await supabase.from('profiles').upsert(
    {
      id: user.id,
      display_name: cleanName.slice(0, 60),
      avatar_color: '#ffcc00',
    },
    { onConflict: 'id' }
  );

  if (error && !isMissingTableError(error)) {
    console.warn('No se pudo sincronizar el perfil:', error.message);
  }
}

export async function fetchVideosFromSupabase(): Promise<{
  videos: VideoItem[];
  schemaReady: boolean;
  error?: string;
}> {
  const { data, error } = await supabase
    .from('videos')
    .select(
      'id, user_id, author_name, title, description, category, duration, duration_seconds, video_url, thumbnail_url, accent_color, views, likes_count, dislikes_count, created_at'
    )
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    if (isMissingTableError(error)) {
      return { videos: [], schemaReady: false };
    }
    return { videos: [], schemaReady: false, error: error.message };
  }

  return {
    videos: (data as SupabaseVideoRow[]).map(mapVideoRow),
    schemaReady: true,
  };
}

export async function fetchCommentsForVideo(videoId: string): Promise<CommentItem[]> {
  const { data, error } = await supabase
    .from('comments')
    .select('id, video_id, user_id, author_name, body, likes_count, created_at')
    .eq('video_id', videoId)
    .order('created_at', { ascending: false })
    .limit(100);

  if (error || !data) return [];
  return (data as SupabaseCommentRow[]).map(mapCommentRow);
}

export async function postCommentToSupabase(params: {
  videoId: string;
  userId: string;
  authorName: string;
  body: string;
}): Promise<CommentItem> {
  const cleanBody = params.body.trim().slice(0, 1000);
  if (!cleanBody) throw new Error('El comentario no puede estar vacío.');

  const { data, error } = await supabase
    .from('comments')
    .insert({
      video_id: params.videoId,
      user_id: params.userId,
      author_name: params.authorName.trim().slice(0, 60),
      body: cleanBody,
    })
    .select('id, video_id, user_id, author_name, body, likes_count, created_at')
    .single();

  if (error) throw new Error(error.message);
  return mapCommentRow(data as SupabaseCommentRow);
}

export async function incrementVideoViews(videoId: string): Promise<number | null> {
  const { data, error } = await supabase.rpc('increment_video_views', {
    target_video_id: videoId,
  });
  if (error) return null;
  return typeof data === 'number' ? data : null;
}

export async function fetchUserReactions(userId: string): Promise<{
  likedIds: string[];
  dislikedIds: string[];
}> {
  const { data, error } = await supabase
    .from('video_reactions')
    .select('video_id, reaction')
    .eq('user_id', userId);

  if (error || !data) return { likedIds: [], dislikedIds: [] };
  const likedIds: string[] = [];
  const dislikedIds: string[] = [];
  for (const row of data as { video_id: string; reaction: 'like' | 'dislike' }[]) {
    if (row.reaction === 'like') likedIds.push(row.video_id);
    if (row.reaction === 'dislike') dislikedIds.push(row.video_id);
  }
  return { likedIds, dislikedIds };
}

export async function setVideoReaction(
  videoId: string,
  userId: string,
  reaction: 'like' | 'dislike' | null
): Promise<{ likes: number; dislikes: number } | null> {
  if (reaction === null) {
    const { error } = await supabase
      .from('video_reactions')
      .delete()
      .eq('video_id', videoId)
      .eq('user_id', userId);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('video_reactions').upsert(
      {
        video_id: videoId,
        user_id: userId,
        reaction,
      },
      { onConflict: 'video_id,user_id' }
    );
    if (error) throw new Error(error.message);
  }

  const { data } = await supabase
    .from('videos')
    .select('likes_count, dislikes_count')
    .eq('id', videoId)
    .single();

  if (!data) return null;
  return {
    likes: Number(data.likes_count || 0),
    dislikes: Number(data.dislikes_count || 0),
  };
}

export async function fetchUserSubscriptions(userId: string): Promise<SubscriptionItem[]> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('channel_id, channel_name')
    .eq('subscriber_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return (data as SupabaseSubscriptionRow[]).map((row) => ({
    channelId: row.channel_id,
    channelName: row.channel_name,
    avatarBg: '#2b2b2b',
    initials: getInitials(row.channel_name),
  }));
}

export async function toggleSubscriptionInSupabase(params: {
  subscriberId: string;
  channelId: string;
  channelName: string;
  currentlySubscribed: boolean;
}): Promise<boolean> {
  if (params.currentlySubscribed) {
    const { error } = await supabase
      .from('subscriptions')
      .delete()
      .eq('subscriber_id', params.subscriberId)
      .eq('channel_id', params.channelId);
    if (error) throw new Error(error.message);
    return false;
  } else {
    const { error } = await supabase.from('subscriptions').upsert(
      {
        subscriber_id: params.subscriberId,
        channel_id: params.channelId,
        channel_name: params.channelName.trim().slice(0, 60),
      },
      { onConflict: 'subscriber_id,channel_id' }
    );
    if (error) throw new Error(error.message);
    return true;
  }
}

export async function fetchChannelSubscriberCount(channelId: string): Promise<number> {
  const { data, error } = await supabase.rpc('get_channel_subscriber_count', {
    target_channel_id: channelId,
  });
  if (error || typeof data !== 'number') return 0;
  return data;
}

export function validateVideoFile(file: File): string | null {
  if (!ALLOWED_VIDEO_TYPES.has(file.type)) {
    return 'Formato de video no permitido. Usa MP4, WebM, OGG o MOV.';
  }
  if (file.size > MAX_VIDEO_BYTES) {
    return 'El archivo de video supera el límite de 100 MB.';
  }
  return null;
}

export function validateThumbnailFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Formato de miniatura no permitido. Usa JPG, PNG, WebP o GIF.';
  }
  if (file.size > MAX_THUMBNAIL_BYTES) {
    return 'La miniatura supera el límite de 5 MB.';
  }
  return null;
}

export async function uploadRealVideo(params: {
  userId: string;
  authorName: string;
  title: string;
  description: string;
  category: VideoCategory;
  duration: string;
  accentColor: string;
  videoFile: File;
  thumbnailFile?: File | null;
  onProgress?: (label: string) => void;
}): Promise<VideoItem> {
  const videoErr = validateVideoFile(params.videoFile);
  if (videoErr) throw new Error(videoErr);

  if (params.thumbnailFile) {
    const thumbErr = validateThumbnailFile(params.thumbnailFile);
    if (thumbErr) throw new Error(thumbErr);
  }

  params.onProgress?.('Subiendo archivo de video...');
  const videoPath = buildSafeStoragePath(params.userId, params.videoFile, 'mp4');
  const { error: videoUploadErr } = await supabase.storage
    .from(STORAGE_BUCKETS.videos)
    .upload(videoPath, params.videoFile, {
      contentType: params.videoFile.type,
      upsert: false,
    });

  if (videoUploadErr) {
    throw new Error(`Error al subir el video al bucket "videos": ${videoUploadErr.message}`);
  }

  const { data: videoUrlData } = supabase.storage
    .from(STORAGE_BUCKETS.videos)
    .getPublicUrl(videoPath);

  let thumbnailUrl: string | null = null;
  if (params.thumbnailFile) {
    params.onProgress?.('Subiendo miniatura...');
    const thumbPath = buildSafeStoragePath(params.userId, params.thumbnailFile, 'jpg');
    const { error: thumbUploadErr } = await supabase.storage
      .from(STORAGE_BUCKETS.thumbnails)
      .upload(thumbPath, params.thumbnailFile, {
        contentType: params.thumbnailFile.type,
        upsert: false,
      });

    if (thumbUploadErr) {
      throw new Error(
        `Error al subir la miniatura al bucket "thumbnails": ${thumbUploadErr.message}`
      );
    }

    const { data: thumbUrlData } = supabase.storage
      .from(STORAGE_BUCKETS.thumbnails)
      .getPublicUrl(thumbPath);
    thumbnailUrl = thumbUrlData.publicUrl;
  }

  params.onProgress?.('Guardando información en la base de datos...');
  const durationSeconds = parseDurationToSeconds(params.duration);
  const { data, error: insertErr } = await supabase
    .from('videos')
    .insert({
      user_id: params.userId,
      author_name: params.authorName.trim().slice(0, 60),
      title: params.title.trim().slice(0, 140),
      description: params.description.trim().slice(0, 3000),
      category: params.category,
      duration: params.duration,
      duration_seconds: durationSeconds,
      video_url: videoUrlData.publicUrl,
      thumbnail_url: thumbnailUrl,
      accent_color: params.accentColor,
      views: 0,
      likes_count: 0,
      dislikes_count: 0,
    })
    .select(
      'id, user_id, author_name, title, description, category, duration, duration_seconds, video_url, thumbnail_url, accent_color, views, likes_count, dislikes_count, created_at'
    )
    .single();

  if (insertErr) {
    throw new Error(`Error al guardar el video en la tabla "videos": ${insertErr.message}`);
  }

  return mapVideoRow(data as SupabaseVideoRow);
}
