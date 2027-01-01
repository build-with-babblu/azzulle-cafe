import React from 'react';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M32 54C32 42 35.5 29.5 47.5 14C37.5 18 29.5 25.5 26 36C24.5 30 20 24.5 13 21.5C21.5 28 28.5 38 32 54Z"
      fill="url(#azzulleLeafGold)"
    />
    <path
      d="M31.5 43C34.5 34.5 41 28 51 25C43.5 30.5 38 37.5 34.5 48.5"
      fill="url(#azzulleLeafDark)"
      fillOpacity="0.88"
    />
    <defs>
      <linearGradient id="azzulleLeafGold" x1="13" y1="14" x2="48" y2="54" gradientUnits="userSpaceOnUse">
        <stop stopColor="#D7B77F" />
        <stop offset="0.55" stopColor="#8C6A3D" />
        <stop offset="1" stopColor="#4A351D" />
      </linearGradient>
      <linearGradient id="azzulleLeafDark" x1="31" y1="25" x2="51" y2="48.5" gradientUnits="userSpaceOnUse">
        <stop stopColor="#B99156" />
        <stop offset="1" stopColor="#5B4327" />
      </linearGradient>
    </defs>
  </svg>
);

export const LeafIconSmall: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2.5C8 6.5 7 11.5 7 14C7 17.5 9.2 20.5 12 21.5C14.8 20.5 17 17.5 17 14C17 11.5 16 6.5 12 2.5Z"
      stroke="currentColor"
      strokeWidth="1.4"
    />
    <path d="M12 5.5V19.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);
