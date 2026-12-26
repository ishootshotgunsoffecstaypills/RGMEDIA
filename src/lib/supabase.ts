import { createClient } from '@supabase/supabase-js';

// Note: Only the project root URL and public browser anon key belong on the client.
// Normalize trailing /rest/v1/ so Auth and Storage endpoints resolve accurately.
const RAW_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://ilhezcwbeqfailxwfhre.supabase.co/rest/v1/';
export const SUPABASE_URL = RAW_URL.trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');

export const SUPABASE_ANON_KEY = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsaGV6Y3diZXFmYWlseHdmaHJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgyOTkwMDUsImV4cCI6MjExMzg3NTAwNX0.WoohkwxixBcxuCLQEBjSY2F20gyAxQNwDYMhfcxcIko'
).trim();

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export const STORAGE_BUCKETS = {
  videos: 'videos',
  thumbnails: 'thumbnails',
} as const;

export const ALLOWED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
]);

export const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB
export const MAX_THUMBNAIL_BYTES = 5 * 1024 * 1024; // 5 MB

export function sanitizeMediaUrl(url?: string | null): string | undefined {
  if (!url || typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function buildSafeStoragePath(userId: string, file: File, fallbackExt: string): string {
  const mimeMap: Record<string, string> = {
    'video/mp4': 'mp4',
    'video/webm': 'webm',
    'video/ogg': 'ogv',
    'video/quicktime': 'mov',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  };
  const safeExt = mimeMap[file.type] || fallbackExt;
  const rand = Math.random().toString(36).slice(2, 10);
  const safeUserId = userId.replace(/[^a-zA-Z0-9_-]/g, '');
  return `${safeUserId}/${Date.now()}-${rand}.${safeExt}`;
}

export function isMissingTableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { code?: string; message?: string };
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    Boolean(err.message?.includes('Could not find the table'))
  );
}
