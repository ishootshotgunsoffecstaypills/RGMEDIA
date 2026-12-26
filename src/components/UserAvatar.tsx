import React, { useEffect, useState } from 'react';
import { sanitizeMediaUrl } from '../lib/supabase';
import { getInitials } from '../utils/formatters';

interface UserAvatarProps {
  name: string;
  avatarUrl?: string;
  sizeClass?: string;
  textClass?: string;
  bgColor?: string;
  fgColor?: string;
  bordered?: boolean;
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  avatarUrl,
  sizeClass = 'w-8 h-8',
  textClass = 'text-[11px]',
  bgColor = '#ffcc00',
  fgColor = '#1a1a1a',
  bordered = true,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const safeUrl = sanitizeMediaUrl(avatarUrl);

  useEffect(() => {
    setImgFailed(false);
  }, [safeUrl]);

  if (safeUrl && !imgFailed) {
    return (
      <img
        src={safeUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-[2px] object-cover shrink-0 bg-[#222] ${
          bordered ? 'border border-[#e0a800]' : ''
        } ${className}`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} rounded-[2px] flex items-center justify-center font-bold shrink-0 select-none ${
        bordered ? 'border border-[#e0a800]' : ''
      } ${textClass} ${className}`}
      style={{ backgroundColor: bgColor, color: fgColor }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
};
