/**
 * Pure Spot Purchase, Weighted Average Cost-Basis & Break-Even Calculator Engine
 * Shared by src/utils/purchaseCalc.ts and tests/indicators.test.mjs.
 * 100% Spot-Only — Zero Leverage, Zero Margin, Zero Riba.
 */

function toSafePositive(value) {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

function toSafeNonNegative(value) {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

/**
 * Given any 2 positive values among (amount, totalSpent, unitRate),
 * resolves the missing/dependent 3rd value using: totalSpent = amount * unitRate.
 *
 * @param {object} params
 * @param {number} params.amount - Coin quantity bought (e.g., 0.001 BTC)
 * @param {number} params.totalSpent - Total fiat spent (e.g., 250 MYR)
 * @param {number} params.unitRate - Price per 1 coin at purchase (e.g., 250000 MYR/BTC)
 * @param {'amount' | 'totalSpent' | 'unitRate'} [params.solveFor] - Explicit field to compute
 */
export function resolvePurchaseTriplet({
  amount = 0,
  totalSpent = 0,
  unitRate = 0,
  solveFor,
}) {
  const a = toSafePositive(amount);
  const t = toSafePositive(totalSpent);
  const r = toSafePositive(unitRate);

  if (solveFor === 'amount') {
    const computedAmount = r > 0 ? t / r : 0;
    return { amount: computedAmount, totalSpent: t, unitRate: r };
  }
  if (solveFor === 'totalSpent') {
    const computedTotal = a * r;
    return { amount: a, totalSpent: computedTotal, unitRate: r };
  }
  if (solveFor === 'unitRate') {
    const computedRate = a > 0 ? t / a : 0;
    return { amount: a, totalSpent: t, unitRate: computedRate };
  }

  // Auto-infer which single value is missing
  if (a > 0 && t > 0 && r === 0) {
    return { amount: a, totalSpent: t, unitRate: t / a };
  }
  if (t > 0 && r > 0 && a === 0) {
    return { amount: t / r, totalSpent: t, unitRate: r };
  }
  if (a > 0 && r > 0 && t === 0) {
    return { amount: a, totalSpent: a * r, unitRate: r };
  }

  return { amount: a, totalSpent: t, unitRate: r };
}

/**
 * Converts a monetary amount between MYR and USD using the provided usdToMyr FX rate.
 */
export function convertCurrencyAmount(value, fromCurrency, toCurrency, usdToMyr) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  if (fromCurrency === toCurrency) return num;
  const fx = toSafePositive(usdToMyr) || 4.35;
  if (fromCurrency === 'USD' && toCurrency === 'MYR') {
    return num * fx;
  }
  if (fromCurrency === 'MYR' && toCurrency === 'USD') {
    return num / fx;
  }
  return num;
}

/**
 * Aggregates multiple spot purchases into weighted average cost, break-even rate,
 * and live unrealized P&L in the chosen display currency.
 */
export function calculatePurchaseSummary({
  purchases = [],
  currentPriceInCurrency = 0,
  targetCurrency = 'MYR',
  usdToMyr = 4.35,
  sellFeePct = 0,
}) {
  const safeCurrentPrice = toSafeNonNegative(currentPriceInCurrency);
  const safeSellFeeRate = Math.min(99, toSafeNonNegative(sellFeePct)) / 100;

  let totalCoins = 0;
  let totalSpentWithoutFees = 0;
  let totalBuyFees = 0;
  const entries = [];

  for (const raw of purchases) {
    if (!raw) continue;
    const amount = toSafePositive(raw.amount);
    if (amount <= 0) continue;

    const entryCurrency = raw.currency === 'USD' ? 'USD' : 'MYR';
    const rawTotalSpent =
      toSafePositive(raw.totalSpent) ||
      amount * toSafePositive(raw.unitRate);
    if (rawTotalSpent <= 0) continue;

    const rawUnitRate = toSafePositive(raw.unitRate) || rawTotalSpent / amount;
    const buyFeePct = toSafeNonNegative(raw.buyFeePct);

    const convertedTotalSpent = convertCurrencyAmount(
      rawTotalSpent,
      entryCurrency,
      targetCurrency,
      usdToMyr
    );
    const convertedUnitRate = convertCurrencyAmount(
      rawUnitRate,
      entryCurrency,
      targetCurrency,
      usdToMyr
    );
    const convertedBuyFeeAmount = convertedTotalSpent * (buyFeePct / 100);
    const convertedTotalCost = convertedTotalSpent + convertedBuyFeeAmount;

    const currentLotValue = amount * safeCurrentPrice;
    const lotNetValue = currentLotValue * (1 - safeSellFeeRate);
    const lotPnl = lotNetValue - convertedTotalCost;
    const lotPnlPct =
      convertedTotalCost > 0 ? (lotPnl / convertedTotalCost) * 100 : 0;

    totalCoins += amount;
    totalSpentWithoutFees += convertedTotalSpent;
    totalBuyFees += convertedBuyFeeAmount;

    entries.push({
      ...raw,
      amount,
      unitRate: rawUnitRate,
      totalSpent: rawTotalSpent,
      buyFeePct,
      convertedUnitRate,
      convertedTotalSpent,
      convertedBuyFeeAmount,
      convertedTotalCost,
      currentLotValue,
      lotPnl,
      lotPnlPct,
    });
  }

  const totalCost = totalSpentWithoutFees + totalBuyFees;
  const averageBuyPrice = totalCoins > 0 ? totalCost / totalCoins : 0;
  const breakEvenPrice =
    totalCoins > 0 && safeSellFeeRate < 1
      ? averageBuyPrice / (1 - safeSellFeeRate)
      : 0;

  const currentValueGross = totalCoins * safeCurrentPrice;
  const currentValueNet = currentValueGross * (1 - safeSellFeeRate);
  const unrealizedPnl = totalCoins > 0 ? currentValueNet - totalCost : 0;
  const unrealizedPnlPct =
    totalCost > 0 ? (unrealizedPnl / totalCost) * 100 : 0;

  const priceDeltaToBreakEven =
    totalCoins > 0 ? breakEvenPrice - safeCurrentPrice : 0;
  const pctGainNeededToBreakEven =
    totalCoins > 0 && safeCurrentPrice > 0
      ? ((breakEvenPrice - safeCurrentPrice) / safeCurrentPrice) * 100
      : 0;

  return {
    purchaseCount: entries.length,
    totalCoins,
    totalSpentWithoutFees,
    totalBuyFees,
    totalCost,
    averageBuyPrice,
    breakEvenPrice,
    currentValueGross,
    currentValueNet,
    unrealizedPnl,
    unrealizedPnlPct,
    priceDeltaToBreakEven,
    pctGainNeededToBreakEven,
    isInProfit: totalCoins > 0 && unrealizedPnl > 0,
    entries,
  };
}

/**
 * Calculates the exact coin price required to achieve a target net profit percentage
 * after optional spot sell fee.
 */
export function calculateTargetProfitRate({
  totalCost = 0,
  totalCoins = 0,
  currentPriceInCurrency = 0,
  targetProfitPct = 0,
  sellFeePct = 0,
}) {
  const cost = toSafePositive(totalCost);
  const coins = toSafePositive(totalCoins);
  const currentPrice = toSafeNonNegative(currentPriceInCurrency);
  const pct = Number.isFinite(Number(targetProfitPct))
    ? Number(targetProfitPct)
    : 0;
  const sellFeeRate = Math.min(99, toSafeNonNegative(sellFeePct)) / 100;

  if (cost <= 0 || coins <= 0) {
    return {
      targetProfitPct: pct,
      requiredPrice: 0,
      pctMoveFromCurrent: null,
      projectedGrossValue: 0,
      projectedNetValue: 0,
      projectedNetProfit: 0,
    };
  }

  const projectedNetValue = cost * (1 + pct / 100);
  const projectedGrossValue = projectedNetValue / (1 - sellFeeRate);
  const requiredPrice = projectedGrossValue / coins;
  const projectedNetProfit = projectedNetValue - cost;
  const pctMoveFromCurrent =
    currentPrice > 0 ? ((requiredPrice - currentPrice) / currentPrice) * 100 : null;

  return {
    targetProfitPct: pct,
    requiredPrice,
    pctMoveFromCurrent,
    projectedGrossValue,
    projectedNetValue,
    projectedNetProfit,
  };
}
