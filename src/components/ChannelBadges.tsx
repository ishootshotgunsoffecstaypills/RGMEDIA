import React from 'react';
import { Check } from 'lucide-react';

interface ChannelBadgesProps {
  isVerified?: boolean;
  isAdmin?: boolean;
  size?: 'sm' | 'md';
}

export const ChannelBadges: React.FC<ChannelBadgesProps> = ({
  isVerified = false,
  isAdmin = false,
  size = 'sm',
}) => {
  if (!isVerified && !isAdmin) return null;

  const iconSize = size === 'md' ? 'w-[14px] h-[14px]' : 'w-[12px] h-[12px]';
  const checkSize = size === 'md' ? 'w-[9px] h-[9px]' : 'w-[8px] h-[8px]';
  const tagClass =
    size === 'md'
      ? 'px-1.5 py-[1px] text-[9.5px] leading-[13px]'
      : 'px-1 py-[0px] text-[8.5px] leading-[12px]';

  return (
    <span className="inline-flex items-center gap-1 shrink-0 align-middle">
      {isVerified && (
        <span
          title="Canal verificado"
          aria-label="Canal verificado"
          className={`${iconSize} rounded-full bg-[#888888] inline-flex items-center justify-center shrink-0`}
        >
          <Check className={`${checkSize} text-white stroke-[3.5]`} />
        </span>
      )}
      {isAdmin && (
        <span
          title="Personal administrador de R&G Media"
          className={`${tagClass} bg-[#ffcc00] border border-[#d49c00] text-[#1a1a1a] font-bold tracking-[0.03em] rounded-[1px] uppercase whitespace-nowrap`}
        >
          STAFF / ADMIN
        </span>
      )}
    </span>
  );
};
