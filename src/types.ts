export type VideoCategory =
  | 'Recomendados'
  | 'Gaming'
  | 'Música'
  | 'Cine y Animación'
  | 'Ciencia y Tecnología'
  | 'Entretenimiento';

export type HomeShelfKey = 'recommended' | 'newForYou' | 'gaming' | 'musicCulture';

export interface ProfileInfo {
  id: string;
  displayName: string;
  description: string;
  avatarUrl?: string;
  avatarColor: string;
  isAdmin: boolean;
  isVerified: boolean;
}

export interface SubscriptionItem {
  channelId: string;
  channelName: string;
  avatarBg: string;
  avatarUrl?: string;
  initials: string;
}

export interface CommentItem {
  id: string;
  authorId?: string;
  author: string;
  avatarBg: string;
  avatarFg?: string;
  avatarUrl?: string;
  initials: string;
  dateLabel: string;
  timestamp: number;
  text: string;
  likes: number;
  likedByMe?: boolean;
  dislikedByMe?: boolean;
  repliesCount?: number;
}

export interface SubtitleCue {
  startSec: number;
  endSec: number;
  text: string;
}

export interface VideoItem {
  id: string;
  title: string;
  channelId: string;
  authorId: string;
  authorName: string;
  views: number;
  publishedAgo: string;
  publishedDate: string;
  duration: string;
  durationSeconds: number;
  isHD?: boolean;
  isNew?: boolean;
  category: VideoCategory;
  shelf: HomeShelfKey;
  imageUrl?: string;
  videoUrl?: string;
  uploadAccent?: string;
  baseLikes: number;
  baseDislikes: number;
  description: string;
  tags: string[];
  subtitles: SubtitleCue[];
  comments: CommentItem[];
}

export type SidebarRoute =
  | 'home'
  | 'my_channel'
  | 'trending'
  | 'subscriptions'
  | 'history'
  | 'watch_later'
  | 'liked'
  | 'category_gaming'
  | 'category_music'
  | 'category_cinema'
  | 'category_science'
  | 'channel_view'
  | 'search'
  | 'admin_panel';

export type WatchTab = 'about' | 'addTo' | 'share' | 'more';

export interface PlaylistItem {
  id: string;
  name: string;
  videoIds: string[];
}

export interface UserState {
  likedVideoIds: string[];
  dislikedVideoIds: string[];
  watchLaterIds: string[];
  historyIds: string[];
  customPlaylists: PlaylistItem[];
  autoplay: boolean;
}
