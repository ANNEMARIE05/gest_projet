import React, { useState } from 'react';
import { User } from '../types';

interface AvatarProps {
  user?: Pick<User, 'firstName' | 'lastName' | 'avatar'>;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-7 h-7 text-[11px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-14 h-14 text-base',
};

const FALLBACK_BG = [
  'bg-[#ECEBFF] text-[#5B58E6]',
  'bg-[#E0F7F4] text-[#0F766E]',
  'bg-[#E8F1FF] text-[#1D4ED8]',
  'bg-[#FEF3E2] text-[#B45309]',
];

export const Avatar: React.FC<AvatarProps> = ({ user, size = 'md', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  const initials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
    : 'KL';

  const colorIdx = user
    ? (user.firstName.charCodeAt(0) + user.lastName.charCodeAt(0)) % FALLBACK_BG.length
    : 0;

  if (user?.avatar && !imgError) {
    return (
      <img
        src={user.avatar}
        alt={`${user.firstName} ${user.lastName}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover shrink-0 ring-2 ring-white ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={user ? `${user.firstName} ${user.lastName}` : 'Utilisateur'}
      className={`${SIZE_CLASSES[size]} ${FALLBACK_BG[colorIdx]} rounded-full font-semibold flex items-center justify-center shrink-0 ring-2 ring-white select-none ${className}`}
    >
      {initials}
    </div>
  );
};
