import { useState } from 'react';
import { INSTITUTION_CONFIG } from '../../config/institutionConfig';

interface InstitutionCrestProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-9 h-9',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
};

export function InstitutionCrest({ size = 'md', variant = 'dark' }: InstitutionCrestProps) {
  const [imgError, setImgError] = useState(false);
  const { logoUrl, monogram, name, palette } = INSTITUTION_CONFIG;

  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt={`Escudo oficial de ${name}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${SIZE_CLASSES[size]} object-contain shrink-0`}
      />
    );
  }

  const shieldFill = variant === 'dark' ? '#173154' : palette.primary;
  const strokeColor = palette.accent;
  const textColor = '#FFFFFF';

  return (
    <svg
      viewBox="0 0 64 72"
      aria-label={`Escudo institucional de ${name}`}
      role="img"
      className={`${SIZE_CLASSES[size]} shrink-0`}
    >
      {/* Escudo heráldico exterior */}
      <path
        d="M8 6 H56 V34 C56 50 44 61 32 67 C20 61 8 50 8 34 Z"
        fill={shieldFill}
        stroke={strokeColor}
        strokeWidth="2.5"
      />
      {/* Filete interior dorado mate */}
      <path
        d="M13 11 H51 V34 C51 47 41.5 56.2 32 61.4 C22.5 56.2 13 47 13 34 Z"
        fill="none"
        stroke={strokeColor}
        strokeOpacity="0.65"
        strokeWidth="1.2"
      />
      {/* Franja superior borgoña */}
      <path d="M13.6 11.6 H50.4 V22 H13.6 Z" fill={palette.secondary} />
      <line x1="13.6" y1="22" x2="50.4" y2="22" stroke={strokeColor} strokeWidth="1" />
      {/* Estrella académica discreta */}
      <circle cx="32" cy="16.8" r="2.1" fill={strokeColor} />
      {/* Monograma institucional */}
      <text
        x="32"
        y="42"
        textAnchor="middle"
        fill={textColor}
        fontSize="14.5"
        fontWeight="700"
        letterSpacing="1.2"
        fontFamily="Source Serif 4, Georgia, serif"
      >
        {monogram}
      </text>
      {/* Libro abierto estilizado inferior */}
      <path
        d="M23 50 Q27.5 47.8 32 50 Q36.5 47.8 41 50"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
