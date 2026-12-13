import React from 'react';
import { ArenaId } from '../types/game';

export type BilaMood = 'happy' | 'teasing' | 'surprised' | 'proud' | 'detective' | 'party';

export const BilaAvatar: React.FC<{ mood?: BilaMood; size?: number; className?: string }> = ({
  mood = 'happy',
  size = 56,
  className = '',
}) => {
  const accentMap: Record<BilaMood, string> = {
    happy: '#8B78C6',
    teasing: '#EF927E',
    surprised: '#F2CF7A',
    proud: '#65A887',
    detective: '#202A44',
    party: '#F4D7DF',
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Bila companion avatar"
    >
      {/* Background badge */}
      <circle cx="40" cy="40" r="37" fill={accentMap[mood]} fillOpacity="0.22" stroke="#202A44" strokeWidth="2.5" />
      {/* Hair back */}
      <path d="M18 42C18 24 27 16 40 16C53 16 62 24 62 42V55C62 59 57 62 53 60L40 56L27 60C23 62 18 59 18 55V42Z" fill="#202A44" />
      {/* Party hat if party mood */}
      {mood === 'party' && (
        <path d="M31 19L40 4L49 19H31Z" fill="#EF927E" stroke="#202A44" strokeWidth="2" strokeLinejoin="round" />
      )}
      {mood === 'party' && <circle cx="40" cy="4" r="2.5" fill="#F2CF7A" stroke="#202A44" strokeWidth="1.5" />}
      {/* Face */}
      <circle cx="40" cy="42" r="17" fill="#FDE6D8" stroke="#202A44" strokeWidth="2.2" />
      {/* Hair bangs */}
      <path d="M23 37C25 26 34 22 44 23C52 24 57 30 57 37C52 33 46 31 39 32C32 33 27 35 23 37Z" fill="#202A44" />
      {/* Cheeks */}
      <circle cx="29" cy="46" r="2.8" fill="#EF927E" fillOpacity="0.45" />
      <circle cx="51" cy="46" r="2.8" fill="#EF927E" fillOpacity="0.45" />
      {/* Eyes */}
      {mood === 'teasing' ? (
        <>
          <path d="M30 41C31.5 39 34.5 39 36 41" stroke="#202A44" strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="47" cy="41" r="2.3" fill="#202A44" />
        </>
      ) : mood === 'proud' ? (
        <>
          <path d="M30 41C31.5 38.5 34.5 38.5 36 41" stroke="#202A44" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M44 41C45.5 38.5 48.5 38.5 50 41" stroke="#202A44" strokeWidth="2.3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="33" cy="41" r="2.4" fill="#202A44" />
          <circle cx="47" cy="41" r="2.4" fill="#202A44" />
          <circle cx="33.8" cy="40.2" r="0.8" fill="#FFFFFF" />
          <circle cx="47.8" cy="40.2" r="0.8" fill="#FFFFFF" />
        </>
      )}
      {/* Detective monocle */}
      {mood === 'detective' && (
        <circle cx="47" cy="41" r="5.5" stroke="#F2CF7A" strokeWidth="2" />
      )}
      {/* Mouth */}
      {mood === 'surprised' ? (
        <circle cx="40" cy="49.5" r="2.8" fill="#EF927E" stroke="#202A44" strokeWidth="1.8" />
      ) : mood === 'teasing' ? (
        <path d="M35 48.5C37.5 51.5 43.5 51 45.5 47.5" stroke="#202A44" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <path d="M35.5 48C37.5 51 42.5 51 44.5 48" stroke="#202A44" strokeWidth="2.2" strokeLinecap="round" />
      )}
      {/* Little hair pin */}
      <rect x="49" y="27" width="7" height="3" rx="1.5" transform="rotate(20 49 27)" fill="#F2CF7A" stroke="#202A44" strokeWidth="1.2" />
    </svg>
  );
};

export const OpeningWorldIllustration: React.FC = () => (
  <svg viewBox="0 0 420 260" className="w-full max-w-[420px] h-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    {/* Orbit rings */}
    <ellipse cx="210" cy="145" rx="168" ry="52" stroke="#DCD6F7" strokeWidth="2" strokeDasharray="6 6" />
    <ellipse cx="210" cy="145" rx="124" ry="38" stroke="#C6E8E8" strokeWidth="2" />
    {/* Floating small planets */}
    <g className="animate-float-slow">
      <circle cx="62" cy="76" r="18" fill="#DCD6F7" stroke="#202A44" strokeWidth="2.2" />
      <ellipse cx="62" cy="76" rx="28" ry="7" transform="rotate(-16 62 76)" stroke="#8B78C6" strokeWidth="2" />
    </g>
    <g className="animate-float-gentle">
      <circle cx="354" cy="72" r="14" fill="#C6E8E8" stroke="#202A44" strokeWidth="2.2" />
      <circle cx="349" cy="68" r="3" fill="#4C9C98" />
    </g>
    {/* Central imaginary world island */}
    <g className="animate-float-gentle">
      <path d="M126 146C126 100 164 62 210 62C256 62 294 100 294 146C294 192 256 218 210 218C164 218 126 192 126 146Z" fill="#FFFFFF" stroke="#202A44" strokeWidth="2.5" />
      <path d="M132 154C154 140 185 158 214 144C244 130 272 146 289 156C282 192 248 215 210 215C170 215 138 192 132 154Z" fill="#C6E8E8" />
      {/* Tiny landmarks on the miniature world */}
      <rect x="165" y="106" width="22" height="36" rx="4" fill="#DCD6F7" stroke="#202A44" strokeWidth="2" />
      <path d="M162 106L176 92L190 106H162Z" fill="#8B78C6" stroke="#202A44" strokeWidth="2" strokeLinejoin="round" />
      <rect x="200" y="96" width="28" height="46" rx="5" fill="#F2CF7A" stroke="#202A44" strokeWidth="2" />
      <circle cx="214" cy="112" r="6" fill="#FFFFFF" stroke="#202A44" strokeWidth="1.8" />
      <rect x="238" y="114" width="20" height="28" rx="4" fill="#F4D7DF" stroke="#202A44" strokeWidth="2" />
      <circle cx="248" cy="107" r="7" fill="#EF927E" stroke="#202A44" strokeWidth="2" />
    </g>
    {/* Decorative twinkling stars */}
    <path d="M108 40L111 47L118 50L111 53L108 60L105 53L98 50L105 47L108 40Z" fill="#F2CF7A" stroke="#202A44" strokeWidth="1.5" className="animate-twinkle" />
    <path d="M312 192L314 198L320 200L314 202L312 208L310 202L304 200L310 198L312 192Z" fill="#EF927E" stroke="#202A44" strokeWidth="1.5" className="animate-twinkle" />
    <circle cx="96" cy="186" r="4" fill="#8B78C6" className="animate-twinkle" />
    <circle cx="332" cy="134" r="3.5" fill="#4C9C98" className="animate-twinkle" />
  </svg>
);

export const ArenaEmblem: React.FC<{ arenaId: ArenaId; size?: number }> = ({ arenaId, size = 44 }) => {
  switch (arenaId) {
    case 'brain-lab':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="3" y="3" width="42" height="42" rx="12" fill="#DCD6F7" stroke="#202A44" strokeWidth="2" />
          <path d="M18 16C14.5 16 12 18.8 12 22C12 24 13 25.5 14.5 26.5C13.5 28 14 31 17 32C18.5 32.5 21 32 23 31V17C21.5 16.2 19.5 16 18 16Z" fill="#8B78C6" stroke="#202A44" strokeWidth="1.8" />
          <path d="M30 16C33.5 16 36 18.8 36 22C36 24 35 25.5 33.5 26.5C34.5 28 34 31 31 32C29.5 32.5 27 32 25 31V17C26.5 16.2 28.5 16 30 16Z" fill="#FFFFFF" stroke="#202A44" strokeWidth="1.8" />
          <circle cx="34" cy="13" r="3" fill="#F2CF7A" stroke="#202A44" strokeWidth="1.5" />
        </svg>
      );
    case 'reflex-zone':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="3" y="3" width="42" height="42" rx="12" fill="#C6E8E8" stroke="#202A44" strokeWidth="2" />
          <circle cx="24" cy="25" r="11" fill="#FFFFFF" stroke="#202A44" strokeWidth="2" />
          <rect x="21" y="10" width="6" height="3" rx="1" fill="#4C9C98" stroke="#202A44" strokeWidth="1.5" />
          <path d="M24 18V25L29 28" stroke="#EF927E" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'mystery-room':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="3" y="3" width="42" height="42" rx="12" fill="#202A44" stroke="#151D32" strokeWidth="2" />
          <circle cx="22" cy="22" r="8.5" fill="#F2CF7A" fillOpacity="0.25" stroke="#F2CF7A" strokeWidth="2.2" />
          <path d="M28.5 28.5L36 36" stroke="#F2CF7A" strokeWidth="3" strokeLinecap="round" />
          <circle cx="20" cy="20" r="2" fill="#FFFFFF" />
        </svg>
      );
    case 'arcade-park':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="3" y="3" width="42" height="42" rx="12" fill="#FCE4DC" stroke="#202A44" strokeWidth="2" />
          <rect x="11" y="17" width="26" height="16" rx="6" fill="#EF927E" stroke="#202A44" strokeWidth="2" />
          <path d="M18 22V28M15 25H21" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="29" cy="23.5" r="2" fill="#F2CF7A" />
          <circle cx="32" cy="26.5" r="2" fill="#FFFFFF" />
        </svg>
      );
    case 'strategy-arena':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="3" y="3" width="42" height="42" rx="12" fill="#E1E8EE" stroke="#202A44" strokeWidth="2" />
          <path d="M16 35H32L30 29H18L16 35Z" fill="#4C9C98" stroke="#202A44" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M19 29L21 18H27L29 29H19Z" fill="#FFFFFF" stroke="#202A44" strokeWidth="1.8" />
          <path d="M24 11V16M21.5 13.5H26.5" stroke="#202A44" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'creative-corner':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="3" y="3" width="42" height="42" rx="12" fill="#F4D7DF" stroke="#202A44" strokeWidth="2" />
          <path d="M24 12C16.8 12 12 17.2 12 24C12 30.8 17.2 35 23 35C25 35 26 33.8 26 32.5C26 31.3 25 30.2 26 29C27 28 36 28.5 36 22.5C36 16.5 30.8 12 24 12Z" fill="#FFFFFF" stroke="#202A44" strokeWidth="1.8" />
          <circle cx="19" cy="20" r="2.2" fill="#EF927E" />
          <circle cx="25" cy="17.5" r="2.2" fill="#F2CF7A" />
          <circle cx="30" cy="21" r="2.2" fill="#4C9C98" />
          <circle cx="18.5" cy="27" r="2.2" fill="#8B78C6" />
        </svg>
      );
    case 'red-devils-zone':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <rect x="3" y="3" width="42" height="42" rx="12" fill="#B91C1C" stroke="#151D32" strokeWidth="2" />
          <circle cx="24" cy="24" r="11" fill="#FFFFFF" stroke="#151D32" strokeWidth="2" />
          <path d="M24 18L28.5 21.5L26.8 27H21.2L19.5 21.5L24 18Z" fill="#151D32" />
          <path d="M24 13V18M28.5 21.5L34 19M19.5 21.5L14 19M21.2 27L18 33M26.8 27L30 33" stroke="#151D32" strokeWidth="1.6" />
        </svg>
      );
  }
};
