import React from 'react';
import type { AllowedCoinId } from '../../types/market';
import { COIN_BRAND_META } from '../../config/coinBrandMeta';

interface CoinAvatarProps {
  coinId: AllowedCoinId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CoinAvatarProps['size']>, string> = {
  xs: 'w-5 h-5 text-[10px]',
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-11 h-11 text-base',
};

export const CoinAvatar: React.FC<CoinAvatarProps> = ({
  coinId,
  size = 'md',
  className = '',
}) => {
  const meta = COIN_BRAND_META[coinId];
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-full font-extrabold text-white shrink-0 select-none shadow-sm ${SIZE_CLASSES[size]} ${className}`}
      style={{ backgroundColor: meta.color }}
    >
      {meta.glyph}
    </span>
  );
};
