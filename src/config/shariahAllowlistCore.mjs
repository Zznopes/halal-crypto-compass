/**
 * Strict Shariah-Compliant Coin Allowlist (Single Source of Truth)
 * Shared between scripts/daily_update.mjs, unit tests, and the React frontend.
 *
 * DO NOT add coins outside these 7 verified digital assets.
 */

export const SHARIAH_ALLOWLIST = Object.freeze([
  Object.freeze({
    id: 'bitcoin',
    symbol: 'BTC',
    name: 'Bitcoin',
    tier: 'Tier 1 — Core Store of Value',
    tierGroup: 'Tier 1',
    sacMeeting: '234th SAC Meeting (20 July 2020)',
    shariahStatus: 'Shariah-Compliant (SC Malaysia SAC, 234th Meeting — 20 Jul 2020)',
    coreUtility:
      'Decentralized peer-to-peer digital scarcity network (21M hard cap, Proof-of-Work).',
    screeningRationale:
      'Recognized digital medium of exchange and store-of-value commodity asset with transparent open-source consensus and zero built-in riba/interest mechanics.',
  }),
  Object.freeze({
    id: 'ethereum',
    symbol: 'ETH',
    name: 'Ethereum',
    tier: 'Tier 1 — Core Smart Contracts',
    tierGroup: 'Tier 1',
    sacMeeting: '234th SAC Meeting (20 July 2020)',
    shariahStatus: 'Shariah-Compliant (SC Malaysia SAC, 234th Meeting — 20 Jul 2020)',
    coreUtility:
      'Leading programmable blockchain powering decentralized infrastructure and token standards.',
    screeningRationale:
      'General-purpose programmable computation and settlement infrastructure token serving permissible technological utility when held as spot asset.',
  }),
  Object.freeze({
    id: 'solana',
    symbol: 'SOL',
    name: 'Solana',
    tier: 'Tier 2 — High-Speed Layer 1',
    tierGroup: 'Tier 2',
    sacMeeting: '264th SAC Meeting (12 Jan 2023)',
    shariahStatus: 'Shariah-Compliant (SC Malaysia SAC, 264th Meeting — 12 Jan 2023)',
    coreUtility:
      'High-throughput, low-fee smart contract blockchain for consumer and payment applications.',
    screeningRationale:
      'Layer-1 utility protocol token paying network transaction and compute fees across real-time payment and infrastructure apps.',
  }),
  Object.freeze({
    id: 'ripple',
    symbol: 'XRP',
    name: 'XRP',
    tier: 'Tier 2 — Cross-Border Settlement',
    tierGroup: 'Tier 2',
    sacMeeting: '234th SAC Meeting (20 July 2020)',
    shariahStatus: 'Shariah-Compliant (SC Malaysia SAC, 234th Meeting — 20 Jul 2020)',
    coreUtility:
      'Fast, low-cost cross-border payment and settlement ledger network.',
    screeningRationale:
      'Payment settlement and liquidity bridge asset facilitating rapid cross-border value transfer without interest-bearing debt claims.',
  }),
  Object.freeze({
    id: 'cardano',
    symbol: 'ADA',
    name: 'Cardano',
    tier: 'Tier 2 — Research-Driven L1',
    tierGroup: 'Tier 2',
    sacMeeting: '264th SAC Meeting (12 Jan 2023)',
    shariahStatus: 'Shariah-Compliant (SC Malaysia SAC, 264th Meeting — 12 Jan 2023)',
    coreUtility:
      'Peer-reviewed Proof-of-Stake smart contract platform focused on formal verification.',
    screeningRationale:
      'Formally verified smart-contract infrastructure utility asset reviewed and endorsed for spot trading on regulated exchanges.',
  }),
  Object.freeze({
    id: 'chainlink',
    symbol: 'LINK',
    name: 'Chainlink',
    tier: 'Tier 2 — Oracle Infrastructure',
    tierGroup: 'Tier 2',
    sacMeeting: '265th SAC Meeting (9 Feb 2023)',
    shariahStatus: 'Shariah-Compliant (SC Malaysia SAC, 265th Meeting — 9 Feb 2023)',
    coreUtility:
      'Decentralized oracle network connecting real-world data securely to smart contracts.',
    screeningRationale:
      'Essential middleware utility token compensating verified oracle node operators for delivering tamper-resistant data feeds.',
  }),
  Object.freeze({
    id: 'litecoin',
    symbol: 'LTC',
    name: 'Litecoin',
    tier: 'Tier 2 — Digital Payments',
    tierGroup: 'Tier 2',
    sacMeeting: '234th SAC Meeting (20 July 2020)',
    shariahStatus: 'Shariah-Compliant (SC Malaysia SAC, 234th Meeting — 20 Jul 2020)',
    coreUtility:
      "Fast, low-fee peer-to-peer payment network modeled on Bitcoin's architecture (84M cap).",
    screeningRationale:
      'Hard-capped peer-to-peer payment currency operating on open Proof-of-Work consensus for everyday digital transactions.',
  }),
]);

export const ALLOWED_COIN_IDS = Object.freeze(SHARIAH_ALLOWLIST.map((c) => c.id));
export const ALLOWED_SYMBOLS = Object.freeze(SHARIAH_ALLOWLIST.map((c) => c.symbol));

const ALLOWED_ID_SET = new Set(ALLOWED_COIN_IDS);
const ALLOWED_SYMBOL_SET = new Set(ALLOWED_SYMBOLS);

export const EXPLICITLY_BLOCKED_EXAMPLES = Object.freeze({
  memeAndGambling: ['DOGE', 'SHIB', 'PEPE', 'WIF', 'FLOKI', 'ROLLBIT'],
  ribaAndLending: ['AAVE', 'COMP', 'MKR', 'MORPHO', 'PENDLE'],
  privacyAndUnverified: ['XMR', 'ZEC', 'TORN'],
});

export function isAllowedCoinId(id) {
  return typeof id === 'string' && ALLOWED_ID_SET.has(id.trim().toLowerCase());
}

export function isAllowedSymbol(symbol) {
  return typeof symbol === 'string' && ALLOWED_SYMBOL_SET.has(symbol.trim().toUpperCase());
}

export function assertAllowedCoinId(id) {
  const normalized = typeof id === 'string' ? id.trim().toLowerCase() : '';
  if (!ALLOWED_ID_SET.has(normalized)) {
    throw new Error(
      `Shariah compliance violation: coin ID "${id}" is not in the verified 7-coin SHARIAH_ALLOWLIST.`
    );
  }
  return normalized;
}

export function assertAllowedSymbol(symbol) {
  const normalized = typeof symbol === 'string' ? symbol.trim().toUpperCase() : '';
  if (!ALLOWED_SYMBOL_SET.has(normalized)) {
    throw new Error(
      `Shariah compliance violation: ticker "${symbol}" is not in the verified 7-coin SHARIAH_ALLOWLIST.`
    );
  }
  return normalized;
}

export function filterStrictlyAllowedCoins(items, getId = (item) => item?.id) {
  if (!Array.isArray(items)) return [];
  return items.filter((item) => isAllowedCoinId(getId(item)));
}

export function getAllowedCoinById(id) {
  const normalized = assertAllowedCoinId(id);
  return SHARIAH_ALLOWLIST.find((c) => c.id === normalized);
}
