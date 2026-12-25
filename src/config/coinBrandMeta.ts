import type { AllowedCoinId } from '../types/market';

export interface CoinBrandMeta {
  color: string;
  softBg: string;
  glyph: string;
}

export const COIN_BRAND_META: Record<AllowedCoinId, CoinBrandMeta> = {
  bitcoin: { color: '#F7931A', softBg: 'rgba(247, 147, 26, 0.14)', glyph: '₿' },
  ethereum: { color: '#627EEA', softBg: 'rgba(98, 126, 234, 0.14)', glyph: 'Ξ' },
  solana: { color: '#7C3AED', softBg: 'rgba(124, 58, 237, 0.14)', glyph: '◎' },
  ripple: { color: '#0085C0', softBg: 'rgba(0, 133, 192, 0.14)', glyph: '✕' },
  cardano: { color: '#0033AD', softBg: 'rgba(0, 51, 173, 0.14)', glyph: '₳' },
  chainlink: { color: '#2A5ADA', softBg: 'rgba(42, 90, 218, 0.14)', glyph: '⬡' },
  litecoin: { color: '#345D9D', softBg: 'rgba(52, 93, 157, 0.14)', glyph: 'Ł' },
};
