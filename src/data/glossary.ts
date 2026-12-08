export interface GlossaryEntry {
  term: string;
  shortTitle: string;
  explanation: string;
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
  rsi14: {
    term: 'RSI-14 (Relative Strength Index)',
    shortTitle: '14-Day Momentum Speedometer (0–100)',
    explanation:
      'Measures how fast and strongly a coin has moved over the last 14 days on a 0 to 100 scale. Readings below 30 indicate exhausted sellers (oversold value territory), while readings above 70 warn that short-term buyers may be overheated (overbought).',
  },
  sma200: {
    term: 'SMA 200 (200-Day Moving Average)',
    shortTitle: 'Long-Term Institutional Trend Line',
    explanation:
      'The average closing price over the past 200 days, widely watched by institutional investors to separate bull trends from bear trends. Prices near or below the 200-day SMA historically offer stronger long-term accumulation value than prices stretched far above it.',
  },
  sma50: {
    term: 'SMA 50 (50-Day Moving Average)',
    shortTitle: 'Medium-Term Trend & Swing Guide',
    explanation:
      'The average closing price over the past 50 days (~7 weeks). Healthy uptrends often bounce off the 50-day SMA as dynamic support during normal pullbacks.',
  },
  sma20: {
    term: 'SMA 20 (20-Day Moving Average)',
    shortTitle: 'Short-Term Momentum Line',
    explanation:
      'The average closing price over the past 20 days (~3 weeks). It tracks immediate price momentum and shows whether a coin is stretched short-term.',
  },
  athDrawdown: {
    term: 'ATH Drawdown (%)',
    shortTitle: 'Discount From All-Time High Peak',
    explanation:
      'Shows how far the current price sits below its highest historical peak in percentage terms. Buying quality Shariah-compliant networks at deep drawdowns (-30% to -60%+) builds a Benjamin Graham Margin of Safety compared to buying near peak euphoria.',
  },
  marketCap: {
    term: 'Market Capitalization',
    shortTitle: 'Total Network Valuation (Price × Supply)',
    explanation:
      'Calculated by multiplying the current coin price by its circulating supply. Always judge how big or expensive a crypto network is by its total Market Cap—never fall for the illusion that a $0.50 coin is "cheaper" than a $100 coin.',
  },
  makerLimit: {
    term: 'Maker Limit Order',
    shortTitle: 'Patient Price-Target Order With Lower Fees',
    explanation:
      'An order placed on the exchange order book below the current market price that waits for dips to come to you. Because you add liquidity ("make" the market) instead of panic-buying instantly, regulated exchanges typically charge 0% or much lower Maker fees.',
  },
  volatility30d: {
    term: '30-Day Annualized Volatility',
    shortTitle: 'Magnitude of Recent Price Swings',
    explanation:
      'Measures how wildly daily prices have swung over the last 30 days, scaled to an annual percentage. Higher volatility (>80%) means sharper daily drops and spikes—requiring smaller, calmer position sizes and zero leverage.',
  },
  dcaScore: {
    term: 'Shariah DCA Zone Score (0–100)',
    shortTitle: 'Transparent Rule-Based Accumulation Meter',
    explanation:
      'Combines RSI-14 (30 pts), distance from the 200-day SMA (25 pts), contrarian Fear & Greed sentiment (25 pts), and ATH Drawdown cushion (20 pts). Higher scores (55–100) indicate calmer or discounted conditions friendly to scheduled Dollar-Cost Averaging.',
  },
  supportResistance: {
    term: 'Support & Resistance Levels',
    shortTitle: 'Historical Buyer Floors & Seller Ceilings',
    explanation:
      'Support is a historical price floor (30-day and 90-day lows) where buyers previously stepped in; Resistance is a price ceiling (30-day and 90-day highs) where sellers took profits. Placing limit orders near support helps avoid buying local tops.',
  },
  fearGreed: {
    term: 'Crypto Fear & Greed Index (0–100)',
    shortTitle: 'Crowd Emotion Thermometer',
    explanation:
      'Tracks overall crypto crowd emotion from 0 (Extreme Fear) to 100 (Extreme Greed). Following Warren Buffett, disciplined investors treat high fear as a signal to stay calm and accumulate, and extreme greed as a warning not to chase hype.',
  },
  supplyScarcity: {
    term: 'Circulating vs. Max Supply',
    shortTitle: 'Token Issuance & Dilution Check',
    explanation:
      'Compares how many coins already exist today against the maximum number that can ever exist. Coins with a high share already circulating (like Bitcoin with >94% of its 21M cap mined) face minimal future supply dilution.',
  },
};
