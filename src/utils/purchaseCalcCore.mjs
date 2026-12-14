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

/**
 * Aggregates recorded spot purchases across all 7 Shariah-allowlisted coins
 * into a unified portfolio summary with per-coin allocation weights and a
 * base MYR live value for 1-click Zakat Calculator handoff.
 */
export function calculateUnifiedPortfolioSummary({
  purchasesByCoin = {},
  coins = [],
  targetCurrency = 'MYR',
  usdToMyr = 4.35,
  sellFeePct = 0,
}) {
  const rawRows = [];
  let totalPurchases = 0;
  let totalCost = 0;
  let totalLiveValue = 0;

  for (const coin of coins) {
    if (!coin || !coin.id) continue;
    const coinPurchases = Array.isArray(purchasesByCoin[coin.id])
      ? purchasesByCoin[coin.id]
      : [];
    if (coinPurchases.length === 0) continue;

    const currentPrice =
      targetCurrency === 'MYR'
        ? toSafeNonNegative(coin.priceMyr)
        : toSafeNonNegative(coin.priceUsd);

    const summary = calculatePurchaseSummary({
      purchases: coinPurchases,
      currentPriceInCurrency: currentPrice,
      targetCurrency,
      usdToMyr,
      sellFeePct,
    });

    if (summary.totalCoins <= 0) continue;

    totalPurchases += summary.purchaseCount;
    totalCost += summary.totalCost;
    totalLiveValue += summary.currentValueNet;

    rawRows.push({
      coinId: coin.id,
      symbol: coin.symbol,
      name: coin.name,
      purchaseCount: summary.purchaseCount,
      totalCoins: summary.totalCoins,
      totalCost: summary.totalCost,
      breakEvenPrice: summary.breakEvenPrice,
      currentPrice,
      currentValueNet: summary.currentValueNet,
      unrealizedPnl: summary.unrealizedPnl,
      unrealizedPnlPct: summary.unrealizedPnlPct,
      allocationPct: 0,
    });
  }

  const breakdown = rawRows
    .map((row) => ({
      ...row,
      allocationPct:
        totalLiveValue > 0 ? (row.currentValueNet / totalLiveValue) * 100 : 0,
    }))
    .sort((a, b) => b.currentValueNet - a.currentValueNet);

  const totalUnrealizedPnl = totalLiveValue - totalCost;
  const totalUnrealizedPnlPct =
    totalCost > 0 ? (totalUnrealizedPnl / totalCost) * 100 : 0;
  const totalLiveValueMyr = convertCurrencyAmount(
    totalLiveValue,
    targetCurrency,
    'MYR',
    usdToMyr
  );

  return {
    activeCoinCount: breakdown.length,
    totalPurchases,
    totalCost,
    totalLiveValue,
    totalLiveValueMyr,
    totalUnrealizedPnl,
    totalUnrealizedPnlPct,
    breakdown,
  };
}

/**
 * Simulates a hypothetical next spot purchase ("What-If Average-Down")
 * without mutating the user's saved purchase list.
 */
export function simulateNextBuy({
  purchases = [],
  currentPriceInCurrency = 0,
  targetCurrency = 'MYR',
  usdToMyr = 4.35,
  sellFeePct = 0,
  nextSpend = 0,
  nextBuyPrice = 0,
  nextBuyFeePct = 0,
}) {
  const before = calculatePurchaseSummary({
    purchases,
    currentPriceInCurrency,
    targetCurrency,
    usdToMyr,
    sellFeePct,
  });

  const spend = toSafePositive(nextSpend);
  const price = toSafePositive(nextBuyPrice);
  const feePct = toSafeNonNegative(nextBuyFeePct);

  if (spend <= 0 || price <= 0) {
    return {
      addedCoins: 0,
      nextSpend: spend,
      nextBuyPrice: price,
      oldBreakEvenPrice: before.breakEvenPrice,
      newBreakEvenPrice: before.breakEvenPrice,
      breakEvenDelta: 0,
      breakEvenDeltaPct: 0,
      oldTotalCoins: before.totalCoins,
      newTotalCoins: before.totalCoins,
      oldTotalCost: before.totalCost,
      newTotalCost: before.totalCost,
      newPctGainNeededToBreakEven: before.pctGainNeededToBreakEven,
      improvesBreakEven: false,
    };
  }

  const addedCoins = spend / price;
  const virtualPurchase = {
    id: '__what_if_preview__',
    coinId: purchases[0]?.coinId ?? 'bitcoin',
    currency: targetCurrency,
    amount: addedCoins,
    unitRate: price,
    totalSpent: spend,
    buyFeePct: feePct,
  };

  const after = calculatePurchaseSummary({
    purchases: [...purchases, virtualPurchase],
    currentPriceInCurrency,
    targetCurrency,
    usdToMyr,
    sellFeePct,
  });

  const breakEvenDelta =
    before.breakEvenPrice > 0
      ? after.breakEvenPrice - before.breakEvenPrice
      : 0;
  const breakEvenDeltaPct =
    before.breakEvenPrice > 0
      ? (breakEvenDelta / before.breakEvenPrice) * 100
      : 0;

  return {
    addedCoins,
    nextSpend: spend,
    nextBuyPrice: price,
    oldBreakEvenPrice: before.breakEvenPrice,
    newBreakEvenPrice: after.breakEvenPrice,
    breakEvenDelta,
    breakEvenDeltaPct,
    oldTotalCoins: before.totalCoins,
    newTotalCoins: after.totalCoins,
    oldTotalCost: before.totalCost,
    newTotalCost: after.totalCost,
    newPctGainNeededToBreakEven: after.pctGainNeededToBreakEven,
    improvesBreakEven:
      before.breakEvenPrice > 0 && after.breakEvenPrice < before.breakEvenPrice,
  };
}

/**
 * Card 1: Pure Spot Swing Strategy Stress-Test Calculator (Static Math).
 * Evaluates a single partial/full spot sell -> rebuy cycle, consecutive +X% scalp swings
 * needed to recover original invested capital at a reference price, and the +10%
 * Missed Breakout opportunity cost vs. simply holding (HODL).
 * 100% Spot-Only — Zero Leverage, Zero Margin, Zero Short-Selling.
 */
export function calculateSwingStressTest({
  currentCoins = 0,
  investedCapital = 0,
  sellPrice = 0,
  rebuyPrice = 0,
  portionPct = 50,
  targetScalpPct = 3,
  feePct = 0,
  referencePrice = 0,
}) {
  const coins = toSafePositive(currentCoins);
  const capital = toSafeNonNegative(investedCapital);
  const sell = toSafePositive(sellPrice);
  const rebuy = toSafePositive(rebuyPrice);
  const validPortion =
    portionPct === 25 || portionPct === 50 || portionPct === 100 ? portionPct : 50;
  const p = validPortion / 100;
  const scalpRate = toSafePositive(targetScalpPct) / 100;
  const feeRate = Math.min(50, toSafeNonNegative(feePct)) / 100;
  const refPrice = toSafePositive(referencePrice);

  const soldCoins = coins * p;
  const keptCoins = coins - soldCoins;
  const cashFromSell = soldCoins * sell * (1 - feeRate);

  const soldPortionCostBasis = capital * p;
  const lockedInPnl = soldCoins > 0 && sell > 0 ? cashFromSell - soldPortionCostBasis : 0;
  const lockedInPnlPct =
    soldPortionCostBasis > 0 ? (lockedInPnl / soldPortionCostBasis) * 100 : 0;

  const reboughtCoins =
    rebuy > 0 && sell > 0 ? (cashFromSell * (1 - feeRate)) / rebuy : 0;
  const newTotalCoins = rebuy > 0 && sell > 0 ? keptCoins + reboughtCoins : coins;
  const coinDelta = newTotalCoins - coins;
  const effectiveGainPct = coins > 0 ? (coinDelta / coins) * 100 : 0;

  const oldBreakEvenPrice = coins > 0 && capital > 0 ? capital / coins : 0;
  const newBreakEvenPrice =
    newTotalCoins > 0 && capital > 0 ? capital / newTotalCoins : 0;

  // Consecutive +targetScalpPct% winning swings needed to reach investedCapital at refPrice
  const valueAtReferenceNow = coins * refPrice;
  const targetCoinsAtReference = refPrice > 0 && capital > 0 ? capital / refPrice : 0;

  const portionMultiplierPerScalp = (1 + scalpRate) * (1 - feeRate) * (1 - feeRate);
  const totalPortfolioMultiplierPerSwing =
    1 - p + p * portionMultiplierPerScalp;
  const netGrowthPerScalpSwingPct = (totalPortfolioMultiplierPerSwing - 1) * 100;

  let consecutiveSwingsNeeded = null;
  let alreadyAtCapitalTarget = false;
  let feeExceedsScalp = false;

  if (coins > 0 && capital > 0 && refPrice > 0) {
    if (valueAtReferenceNow >= capital - 1e-9) {
      consecutiveSwingsNeeded = 0;
      alreadyAtCapitalTarget = true;
    } else if (totalPortfolioMultiplierPerSwing <= 1 + 1e-9) {
      consecutiveSwingsNeeded = null;
      feeExceedsScalp = true;
    } else {
      const rawSwings =
        Math.log(capital / valueAtReferenceNow) /
        Math.log(totalPortfolioMultiplierPerSwing);
      consecutiveSwingsNeeded = Math.max(1, Math.ceil(rawSwings - 1e-9));
    }
  }

  // Missed Breakout Warning (+10% jump above sellPrice while sitting in cash)
  const breakoutPrice10Pct = sell * 1.1;
  const hodlValueAtBreakout = coins * breakoutPrice10Pct;
  const swingCashSideValueAtBreakout = keptCoins * breakoutPrice10Pct + cashFromSell;
  const missedBreakoutLoss =
    coins > 0 && sell > 0
      ? Math.max(0, hodlValueAtBreakout - swingCashSideValueAtBreakout)
      : 0;
  const coinsIfFomoRebuy =
    breakoutPrice10Pct > 0
      ? keptCoins + (cashFromSell * (1 - feeRate)) / breakoutPrice10Pct
      : coins;
  const coinsLostIfFomoRebuy =
    coins > 0 && sell > 0 ? Math.max(0, coins - coinsIfFomoRebuy) : 0;

  return {
    portionFraction: p,
    soldCoins,
    keptCoins,
    cashFromSell,
    soldPortionCostBasis,
    lockedInPnl,
    lockedInPnlPct,
    reboughtCoins,
    newTotalCoins,
    coinDelta,
    effectiveGainPct,
    oldBreakEvenPrice,
    newBreakEvenPrice,
    valueAtReferenceNow,
    targetCoinsAtReference,
    netGrowthPerScalpSwingPct,
    consecutiveSwingsNeeded,
    alreadyAtCapitalTarget,
    feeExceedsScalp,
    breakoutPrice10Pct,
    hodlValueAtBreakout,
    swingCashSideValueAtBreakout,
    missedBreakoutLoss,
    coinsLostIfFomoRebuy,
  };
}

/**
 * Card 2: Executes a 100% spot-only paper swing trade (SELL owned coins -> virtual cash,
 * or BUY coins using virtual cash). Never allows short-selling or margin borrowing.
 */
export function executePaperSwingTrade({
  portfolio,
  type,
  portionPct = 50,
  priceUsd = 0,
  feePercent,
  id = `sim_${Date.now()}`,
  timestamp = new Date().toISOString(),
}) {
  if (!portfolio) return null;
  const execPriceUsd = toSafePositive(priceUsd);
  if (execPriceUsd <= 0) return null;

  const validPortion =
    portionPct === 25 || portionPct === 50 || portionPct === 100 ? portionPct : 50;
  const p = validPortion / 100;
  const portionLabel = `${validPortion}%`;
  const resolvedFeePct = Math.min(
    50,
    toSafeNonNegative(feePercent ?? portfolio.feePercent ?? 0)
  );
  const feeRate = resolvedFeePct / 100;

  const currentCoins = toSafeNonNegative(portfolio.currentCoins);
  const virtualCashUsd = toSafeNonNegative(portfolio.virtualCashUsd);
  const prevPoolAvgSell = toSafeNonNegative(portfolio.cashPoolAvgNetSellPriceUsd);
  const prevWins = Math.max(0, Math.trunc(Number(portfolio.wins) || 0));
  const prevCycles = Math.max(0, Math.trunc(Number(portfolio.completedCycles) || 0));

  if (type === 'SELL') {
    if (currentCoins <= 1e-12) return null;
    const soldCoins = validPortion === 100 ? currentCoins : currentCoins * p;
    const grossUsd = soldCoins * execPriceUsd;
    const netCashAddedUsd = grossUsd * (1 - feeRate);
    if (netCashAddedUsd <= 0) return null;

    const nextCoins = validPortion === 100 ? 0 : Math.max(0, currentCoins - soldCoins);
    const nextCashUsd = virtualCashUsd + netCashAddedUsd;

    // Weighted average effective sell rate of the virtual cash pool
    const prevEquivalentCoins =
      prevPoolAvgSell > 0 && virtualCashUsd > 0 ? virtualCashUsd / prevPoolAvgSell : 0;
    const totalEquivalentCoins = prevEquivalentCoins + soldCoins;
    const nextPoolAvgSell =
      totalEquivalentCoins > 0 ? nextCashUsd / totalEquivalentCoins : execPriceUsd * (1 - feeRate);

    return {
      portfolio: {
        startingCoins: toSafeNonNegative(portfolio.startingCoins),
        currentCoins: nextCoins,
        virtualCashUsd: nextCashUsd,
        feePercent: resolvedFeePct,
        cashPoolAvgNetSellPriceUsd: nextPoolAvgSell,
        wins: prevWins,
        completedCycles: prevCycles,
      },
      trade: {
        id,
        timestamp,
        type: 'SELL',
        portion: portionLabel,
        priceUsd: execPriceUsd,
        coinAmount: soldCoins,
        usdValue: netCashAddedUsd,
        feePercent: resolvedFeePct,
      },
    };
  }

  if (type === 'BUY') {
    if (virtualCashUsd <= 1e-8) return null;
    const cashSpentUsd = validPortion === 100 ? virtualCashUsd : virtualCashUsd * p;
    const netInvestedUsd = cashSpentUsd * (1 - feeRate);
    const boughtCoins = netInvestedUsd / execPriceUsd;
    if (boughtCoins <= 0) return null;

    const nextCoins = currentCoins + boughtCoins;
    const nextCashUsd = validPortion === 100 ? 0 : Math.max(0, virtualCashUsd - cashSpentUsd);

    let nextWins = prevWins;
    let nextCycles = prevCycles;
    let cycleOutcome;
    let cycleCoinDelta;

    if (prevPoolAvgSell > 0) {
      const coinsOriginallySoldForCash = cashSpentUsd / prevPoolAvgSell;
      cycleCoinDelta = boughtCoins - coinsOriginallySoldForCash;
      nextCycles += 1;
      if (cycleCoinDelta > 1e-12) {
        nextWins += 1;
        cycleOutcome = 'WIN';
      } else {
        cycleOutcome = 'LOSS';
      }
    }

    return {
      portfolio: {
        startingCoins: toSafeNonNegative(portfolio.startingCoins),
        currentCoins: nextCoins,
        virtualCashUsd: nextCashUsd,
        feePercent: resolvedFeePct,
        cashPoolAvgNetSellPriceUsd: nextCashUsd > 1e-8 ? prevPoolAvgSell : 0,
        wins: nextWins,
        completedCycles: nextCycles,
      },
      trade: {
        id,
        timestamp,
        type: 'BUY',
        portion: portionLabel,
        priceUsd: execPriceUsd,
        coinAmount: boughtCoins,
        usdValue: cashSpentUsd,
        feePercent: resolvedFeePct,
        ...(cycleOutcome ? { cycleOutcome, cycleCoinDelta } : {}),
      },
    };
  }

  return null;
}

/**
 * Card 2 Benchmark: Compares live Swing Sim total value (coins + virtual cash)
 * against simply holding (HODL) the starting coin balance at the exact same live price.
 */
export function calculateSwingSimBenchmark({
  portfolio,
  livePriceUsd = 0,
  targetCurrency = 'USD',
  usdToMyr = 4.35,
}) {
  const startingCoins = toSafeNonNegative(portfolio?.startingCoins);
  const currentCoins = toSafeNonNegative(portfolio?.currentCoins);
  const virtualCashUsd = toSafeNonNegative(portfolio?.virtualCashUsd);
  const priceUsd = toSafeNonNegative(livePriceUsd);
  const wins = Math.max(0, Math.trunc(Number(portfolio?.wins) || 0));
  const completedCycles = Math.max(
    0,
    Math.trunc(Number(portfolio?.completedCycles) || 0)
  );

  const simCoinValueUsd = currentCoins * priceUsd;
  const simTotalValueUsd = simCoinValueUsd + virtualCashUsd;
  const hodlTotalValueUsd = startingCoins * priceUsd;
  const edgeVsHodlUsd = simTotalValueUsd - hodlTotalValueUsd;
  const edgeVsHodlPct =
    hodlTotalValueUsd > 0 ? (edgeVsHodlUsd / hodlTotalValueUsd) * 100 : 0;

  const simTotalValue = convertCurrencyAmount(
    simTotalValueUsd,
    'USD',
    targetCurrency,
    usdToMyr
  );
  const hodlTotalValue = convertCurrencyAmount(
    hodlTotalValueUsd,
    'USD',
    targetCurrency,
    usdToMyr
  );
  const edgeVsHodl = simTotalValue - hodlTotalValue;
  const virtualCashInCurrency = convertCurrencyAmount(
    virtualCashUsd,
    'USD',
    targetCurrency,
    usdToMyr
  );
  const simCoinValueInCurrency = convertCurrencyAmount(
    simCoinValueUsd,
    'USD',
    targetCurrency,
    usdToMyr
  );
  const winRatePct =
    completedCycles > 0 ? (wins / completedCycles) * 100 : null;

  return {
    simTotalValue,
    hodlTotalValue,
    edgeVsHodl,
    edgeVsHodlPct,
    virtualCashInCurrency,
    simCoinValueInCurrency,
    coinDeltaVsHodl: currentCoins - startingCoins,
    winRatePct,
  };
}
