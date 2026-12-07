import React from 'react';
import { ProjectColor } from '../types';

interface ProjectIconProps {
  color: ProjectColor;
  size?: 'sm' | 'md' | 'lg';
}

const COLOR_MAP: Record<
  ProjectColor,
  {
    bg: string;
    starFrom: string;
    starTo: string;
    dot: string;
  }
> = {
  purple: {
    bg: 'bg-[#F5F0FF]',
    starFrom: '#A855F7',
    starTo: '#7E22CE',
    dot: 'bg-[#9333EA]',
  },
  blue: {
    bg: 'bg-[#EEF4FF]',
    starFrom: '#3B82F6',
    starTo: '#1D4ED8',
    dot: 'bg-[#2563EB]',
  },
  cyan: {
    bg: 'bg-[#E9F9FB]',
    starFrom: '#22D3EE',
    starTo: '#0891B2',
    dot: 'bg-[#0EA5E9]',
  },
  indigo: {
    bg: 'bg-[#EEF0FF]',
    starFrom: '#818CF8',
    starTo: '#4F46E5',
    dot: 'bg-[#6366F1]',
  },
  emerald: {
    bg: 'bg-[#EBFBF5]',
    starFrom: '#34D399',
    starTo: '#059669',
    dot: 'bg-[#10B981]',
  },
};

export const ProjectDot: React.FC<{ color: ProjectColor }> = ({ color }) => (
  <span className={`inline-block w-2.5 h-2.5 rounded-[3px] shrink-0 ${COLOR_MAP[color].dot}`} />
);

export const ProjectIcon: React.FC<ProjectIconProps> = ({ color, size = 'md' }) => {
  const palette = COLOR_MAP[color];
  const dim = size === 'sm' ? 'w-8 h-8 rounded-md' : size === 'lg' ? 'w-11 h-11 rounded-xl' : 'w-10 h-10 rounded-lg';
  const svgDim = size === 'sm' ? 18 : size === 'lg' ? 26 : 22;
  const gradId = `star-grad-${color}-${size}`;

  return (
    <div className={`${dim} ${palette.bg} flex items-center justify-center shrink-0`}>
      <svg width={svgDim} height={svgDim} viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="4" y1="4" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop stopColor={palette.starFrom} />
            <stop offset="1" stopColor={palette.starTo} />
          </linearGradient>
        </defs>
        {/* Signature asymmetric 4-point star emblem from reference design */}
        <path
          d="M14 2.5C15.1 9.1 18.9 12.9 25.5 14C18.9 15.1 15.1 18.9 14 25.5C12.9 18.9 9.1 15.1 2.5 14C9.1 12.9 12.9 9.1 14 2.5Z"
          fill={`url(#${gradId})`}
        />
      </svg>
    </div>
  );
};
