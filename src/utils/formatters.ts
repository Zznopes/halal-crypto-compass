import type { CurrencyCode } from '../types/market';

export function convertUsdToCurrency(
  usdValue: number,
  currency: CurrencyCode,
  usdToMyr: number
): number {
  if (!Number.isFinite(usdValue)) return 0;
  return currency === 'MYR' ? usdValue * usdToMyr : usdValue;
}

export function formatCurrency(
  usdValue: number,
  currency: CurrencyCode,
  usdToMyr: number,
  options?: { compact?: boolean }
): string {
  const converted = convertUsdToCurrency(usdValue, currency, usdToMyr);
  return formatDirectCurrency(converted, currency, options);
}

export function formatDirectCurrency(
  amount: number,
  currency: CurrencyCode,
  options?: { compact?: boolean }
): string {
  if (!Number.isFinite(amount)) {
    return currency === 'MYR' ? 'RM 0.00' : '$0.00';
  }

  const prefix = currency === 'MYR' ? 'RM ' : '$';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (options?.compact) {
    if (abs >= 1_000_000_000_000) {
      return `${sign}${prefix}${(abs / 1_000_000_000_000).toFixed(2)}T`;
    }
    if (abs >= 1_000_000_000) {
      return `${sign}${prefix}${(abs / 1_000_000_000).toFixed(2)}B`;
    }
    if (abs >= 1_000_000) {
      return `${sign}${prefix}${(abs / 1_000_000).toFixed(2)}M`;
    }
    if (abs >= 10_000) {
      return `${sign}${prefix}${(abs / 1_000).toFixed(1)}K`;
    }
  }

  let fractionDigits = 2;
  if (abs >= 1000) {
    fractionDigits = 0;
  } else if (abs >= 1) {
    fractionDigits = 2;
  } else if (abs > 0) {
    fractionDigits = 4;
  }

  return `${sign}${prefix}${abs.toLocaleString('en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}`;
}

export function formatSignedPct(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'N/A';
  }
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(digits)}%`;
}

export function formatNumberCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'Uncapped';
  }
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2)}B`;
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }
  return value.toLocaleString('en-US');
}

export function formatKualaLumpurTimestamp(isoString: string): string {
  if (!isoString) return 'Unknown';
  try {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat('en-MY', {
      timeZone: 'Asia/Kuala_Lumpur',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(d) + ' MYT';
  } catch {
    return isoString;
  }
}
