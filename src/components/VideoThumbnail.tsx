import React, { useState } from 'react';
import { Check, Clock, Play } from 'lucide-react';
import { sanitizeMediaUrl } from '../lib/supabase';
import { VideoItem } from '../types';

interface VideoThumbnailProps {
  video: VideoItem;
  className?: string;
  showBadges?: boolean;
  isWatchLater?: boolean;
  onToggleWatchLater?: (e: React.MouseEvent, videoId: string) => void;
  onClick?: () => void;
  size?: 'grid' | 'compact' | 'player';
}

export const VideoThumbnail: React.FC<VideoThumbnailProps> = ({
  video,
  className = '',
  showBadges = true,
  isWatchLater = false,
  onToggleWatchLater,
  onClick,
  size = 'grid',
}) => {
  const [imgError, setImgError] = useState(false);
  const safeImgUrl = sanitizeMediaUrl(video.imageUrl);

  const mediaContent = (
    <>
      {safeImgUrl && !imgError ? (
        <img
          src={safeImgUrl}
          alt={video.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
        />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-3 text-center text-white transition-transform duration-200 group-hover:scale-[1.02]"
          style={{
            background: `linear-gradient(135deg, ${video.uploadAccent || '#e0a800'} 0%, #1f2937 100%)`,
          }}
        >
          <Play className="w-8 h-8 opacity-90 mb-1.5 fill-white" />
          <span className="text-[11px] font-bold leading-snug line-clamp-2 max-w-[92%]">
            {video.title}
          </span>
        </div>
      )}

      {showBadges && (
        <>
          {video.isHD && size === 'grid' && (
            <span className="absolute top-1 left-1 bg-black/75 text-white text-[9px] font-bold px-1 leading-[13px] tracking-tight rounded-[1px] pointer-events-none">
              HD
            </span>
          )}

          <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[11px] font-bold px-1 leading-[15px] rounded-[1px] tabular-nums pointer-events-none">
            {video.duration}
          </span>
        </>
      )}
    </>
  );

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden bg-[#181818] select-none ${className}`}
    >
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          aria-label={`Reproducir ${video.title}`}
          className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-[#167ac6] focus-visible:outline-offset-[-2px]"
        >
          {mediaContent}
        </button>
      ) : (
        mediaContent
      )}

      {showBadges && onToggleWatchLater && size !== 'player' && (
        <button
          type="button"
          title={isWatchLater ? 'Quitar de Ver más tarde' : 'Ver más tarde'}
          aria-label={isWatchLater ? 'Quitar de Ver más tarde' : 'Ver más tarde'}
          onClick={(e) => onToggleWatchLater(e, video.id)}
          className={`absolute top-1 right-1 z-10 p-1 rounded-[2px] bg-black/80 text-white transition-opacity ${
            isWatchLater
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
          } hover:bg-black`}
        >
          {isWatchLater ? (
            <Check className="w-3.5 h-3.5 text-[#7ddc7d]" />
          ) : (
            <Clock className="w-3.5 h-3.5" />
          )}
        </button>
      )}
    </div>
  );
};
