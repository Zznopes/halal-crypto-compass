/**
 * Pure Quantitative Technical & Valuation Indicators Engine
 * Shared by scripts/daily_update.mjs, tests/indicators.test.mjs, and src/utils/indicators.ts.
 */

function roundTo(value, decimals = 2) {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * 1. Simple Moving Average (SMA)
 * Arithmetic mean of the last `period` daily closing prices.
 * Returns null if fewer than `period` data points are supplied.
 */
export function calculateSMA(prices, period) {
  if (!Array.isArray(prices) || period <= 0 || prices.length < period) {
    return null;
  }
  const slice = prices.slice(-period);
  let sum = 0;
  for (let i = 0; i < slice.length; i += 1) {
    if (!Number.isFinite(slice[i])) return null;
    sum += slice[i];
  }
  return sum / period;
}

/**
 * Trend Regime Label from Price, SMA 50, and SMA 200.
 */
export function classifyTrendRegime(price, sma50, sma200) {
  if (!Number.isFinite(price) || !Number.isFinite(sma50) || !Number.isFinite(sma200)) {
    return 'Pullback in Long-Term Uptrend';
  }
  if (price > sma50 && sma50 > sma200) {
    return 'Uptrend (Bullish Structure)';
  }
  if (price < sma50 && sma50 < sma200) {
    return 'Downtrend (Bearish Structure)';
  }
  if (price >= sma200 && price <= sma50) {
    return 'Pullback in Long-Term Uptrend';
  }
  if (price <= sma200 && price >= sma50) {
    return 'Recovery Attempt Below Long-Term Trend';
  }
  // Remaining tie cases (e.g., price > sma50 && sma50 === sma200)
  return price >= sma200
    ? 'Uptrend (Bullish Structure)'
    : 'Downtrend (Bearish Structure)';
}

/**
 * 2. 14-Day Relative Strength Index (RSI-14 — Wilder's Smoothing)
 */
export function calculateRSI14(prices, period = 14) {
  if (!Array.isArray(prices) || prices.length < period + 1) {
    return 50;
  }

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i += 1) {
    const change = prices[i] - prices[i - 1];
    if (change >= 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period + 1; i < prices.length; i += 1) {
    const change = prices[i] - prices[i - 1];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
  }

  if (avgLoss === 0 && avgGain === 0) return 50;
  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);
  return roundTo(clamp(rsi, 0, 100), 2);
}

/**
 * Plain-English RSI Zone Mapping
 */
export function classifyRsiZone(rsi) {
  if (rsi < 30) return 'Oversold — Historically Strong Value Zone';
  if (rsi < 45) return 'Cooling / Accumulation Friendly';
  if (rsi <= 60) return 'Neutral / Balanced';
  if (rsi <= 70) return 'Warming Up — Avoid Chasing Green Candles';
  return 'Overbought — High Short-Term Pullback Risk';
}

/**
 * 3. Support & Resistance Levels (30-day & 90-day closing lows and highs)
 */
export function calculateSupportResistance(prices) {
  if (!Array.isArray(prices) || prices.length === 0) {
    return {
      support1Usd: 0,
      support2Usd: 0,
      resistance1Usd: 0,
      resistance2Usd: 0,
    };
  }
  const last30 = prices.slice(-30);
  const last90 = prices.slice(-90);

  return {
    support1Usd: Math.min(...last30),
    support2Usd: Math.min(...last90),
    resistance1Usd: Math.max(...last30),
    resistance2Usd: Math.max(...last90),
  };
}

/**
 * 4. 30-Day Annualized Volatility (%)
 * Standard deviation of daily log returns over 30 days * sqrt(365) * 100.
 */
export function calculateVolatility30d(prices) {
  if (!Array.isArray(prices) || prices.length < 3) {
    return 0;
  }
  const windowPrices = prices.slice(-31);
  const logReturns = [];
  for (let i = 1; i < windowPrices.length; i += 1) {
    const prev = windowPrices[i - 1];
    const curr = windowPrices[i];
    if (prev > 0 && curr > 0) {
      logReturns.push(Math.log(curr / prev));
    }
  }
  if (logReturns.length < 2) return 0;

  const mean = logReturns.reduce((acc, r) => acc + r, 0) / logReturns.length;
  const variance =
    logReturns.reduce((acc, r) => acc + (r - mean) ** 2, 0) /
    (logReturns.length - 1);
  const stdDev = Math.sqrt(variance);
  return roundTo(stdDev * Math.sqrt(365) * 100, 2);
}

export function classifyVolatility(volatilityPct) {
  if (volatilityPct < 50) return 'Moderate (<50%)';
  if (volatilityPct <= 80) return 'Elevated (50%–80%)';
  return 'High (>80%)';
}

/**
 * 5. All-Time High (ATH) Drawdown (%)
 * (Current Price - ATH) / ATH * 100
 */
export function calculateAthDrawdown(currentPrice, athPrice) {
  if (!Number.isFinite(currentPrice) || !Number.isFinite(athPrice) || athPrice <= 0) {
    return 0;
  }
  const raw = ((currentPrice - athPrice) / athPrice) * 100;
  return roundTo(Math.min(0, raw), 2);
}

/**
 * 6. Transparent Shariah DCA Zone Score (0 to 100)
 *
 * - Component A — RSI Value Score (30 pts):
 *   Linearly scales from 30 pts at RSI <= 25 down to 0 pts at RSI >= 75.
 * - Component B — Distance from SMA 200 (25 pts):
 *   25 pts if price is >= 15% below SMA 200; 20 pts if 5%–15% below;
 *   15 pts near SMA 200 (±5%); 10 pts if 5%–25% above;
 *   5 pts if > 25% above SMA 200; 0 pts if > 50% above SMA 200.
 * - Component C — Market Sentiment Contrarian Score (25 pts):
 *   (100 - FearAndGreedValue) * 0.25
 * - Component D — ATH Drawdown Cushion (20 pts):
 *   20 pts if drawdown < -50%; 14 pts between -30% and -50%;
 *   8 pts between -15% and -30%; 2 pts if within 15% of ATH.
 */
export function calculateDcaScore({
  rsi14,
  price,
  sma200,
  fearGreedValue,
  athDrawdownPct,
}) {
  // Component A: RSI Value Score (0 - 30)
  let rsiPts = 0;
  if (rsi14 <= 25) {
    rsiPts = 30;
  } else if (rsi14 >= 75) {
    rsiPts = 0;
  } else {
    rsiPts = roundTo(((75 - rsi14) / 50) * 30, 1);
  }

  // Component B: Distance from SMA 200 (0 - 25)
  let sma200Pts = 15;
  if (Number.isFinite(sma200) && sma200 > 0 && Number.isFinite(price)) {
    const pctFromSma200 = ((price - sma200) / sma200) * 100;
    if (pctFromSma200 <= -15) {
      sma200Pts = 25;
    } else if (pctFromSma200 < -5) {
      sma200Pts = 20;
    } else if (pctFromSma200 <= 5) {
      sma200Pts = 15;
    } else if (pctFromSma200 <= 25) {
      sma200Pts = 10;
    } else if (pctFromSma200 <= 50) {
      sma200Pts = 5;
    } else {
      sma200Pts = 0;
    }
  }

  // Component C: Market Sentiment Contrarian Score (0 - 25)
  const clampedFng = clamp(Number.isFinite(fearGreedValue) ? fearGreedValue : 50, 0, 100);
  const sentimentPts = roundTo((100 - clampedFng) * 0.25, 1);

  // Component D: ATH Drawdown Cushion (0 - 20)
  let drawdownPts = 2;
  if (athDrawdownPct < -50) {
    drawdownPts = 20;
  } else if (athDrawdownPct <= -30) {
    drawdownPts = 14;
  } else if (athDrawdownPct <= -15) {
    drawdownPts = 8;
  } else {
    drawdownPts = 2;
  }

  const total = Math.round(clamp(rsiPts + sma200Pts + sentimentPts + drawdownPts, 0, 100));

  return {
    total,
    zone: classifyDcaZone(total),
    breakdown: {
      rsiPts,
      sma200Pts,
      sentimentPts,
      drawdownPts,
    },
  };
}

export function classifyDcaZone(totalScore) {
  if (totalScore >= 75) return 'Strong Accumulation Zone';
  if (totalScore >= 55) return 'Steady DCA Zone';
  if (totalScore >= 35) return 'Neutral / Hold Zone';
  return 'Overheated / Caution Zone';
}

export function getBuffettSentimentLens(fearGreedValue) {
  if (fearGreedValue <= 24) {
    return 'Extreme Fear dominates headlines. Warren Buffett reminds us to "be greedy only when others are fearful"—historically a strong environment for calm, scheduled DCA into top-tier assets.';
  }
  if (fearGreedValue <= 44) {
    return 'Market fear is elevated. Historically, disciplined investors prepare watchlists and stick to scheduled accumulation rather than panicking with Mr. Market.';
  }
  if (fearGreedValue <= 55) {
    return 'Sentiment is balanced and neutral. Focus on fundamental network quality, patient Maker Limit orders, and consistent long-term habits.';
  }
  if (fearGreedValue <= 74) {
    return 'Optimism and greed are rising. Stick strictly to your pre-committed DCA budget and resist increasing position sizes out of FOMO.';
  }
  return 'Extreme Greed is flashing caution. Buffett teaches us to "be fearful when others are greedy"—avoid chasing parabolic green candles and review your rebalancing discipline.';
}
