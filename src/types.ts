export type ThumbnailArtId =
  | 'pawn_mystery'
  | 'cinema_trailer'
  | 'creepypasta_eye'
  | 'sketch_comedy'
  | 'noir_hd_clip'
  | 'retro_concert'
  | 'charity_stream'
  | 'reaction_duo'
  | 'tabletop_cards'
  | 'war_map_fps'
  | 'sunset_drive'
  | 'april_fools_gadget'
  | 'synthwave_rack'
  | 'vinyl_shop'
  | 'drum_studio'
  | 'orchestra_notes'
  | 'indie_festival'
  | 'film_reel_essay'
  | 'user_upload';

export type VideoCategory =
  | 'Recomendados'
  | 'Gaming'
  | 'Música'
  | 'Cine y Animación'
  | 'Ciencia y Tecnología'
  | 'Entretenimiento';

export type HomeShelfKey = 'recommended' | 'newForYou' | 'gaming' | 'musicCulture';

export interface Channel {
  id: string;
  name: string;
  handle: string;
  verified: boolean;
  avatarBg: string;
  avatarFg: string;
  initials: string;
  baseSubscribers: number;
  bannerColor: string;
  description: string;
}

export interface CommentItem {
  id: string;
  author: string;
  avatarBg: string;
  avatarFg?: string;
  initials: string;
  dateLabel: string;
  timestamp: number;
  text: string;
  likes: number;
  likedByMe?: boolean;
  dislikedByMe?: boolean;
  repliesCount?: number;
  pinned?: boolean;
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
  isRemote?: boolean;
  authorId?: string;
  authorName?: string;
  artId?: ThumbnailArtId;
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
  | 'search';

export type WatchTab = 'about' | 'addTo' | 'share' | 'more';

export interface PlaylistItem {
  id: string;
  name: string;
  videoIds: string[];
}

export interface UserState {
  subscribedChannelIds: string[];
  likedVideoIds: string[];
  dislikedVideoIds: string[];
  watchLaterIds: string[];
  historyIds: string[];
  customPlaylists: PlaylistItem[];
  commentsByVideo: Record<string, CommentItem[]>;
  uploadedVideos: VideoItem[];
  autoplay: boolean;
}
