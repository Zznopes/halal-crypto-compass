export type AcademyWidgetId = 'dca-simulator' | 'drawdown-calc' | 'buffett-checklist';

export type AcademyBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'quote'; text: string; attribution?: string }
  | {
      type: 'callout';
      tone: 'emerald' | 'amber' | 'slate';
      title: string;
      items?: string[];
      body?: string;
    }
  | {
      type: 'list';
      ordered?: boolean;
      items: { label?: string; text: string }[];
    }
  | {
      type: 'table';
      headers: string[];
      rows: string[][];
    }
  | {
      type: 'principle';
      number: number;
      title: string;
      teaching: string;
      explanation: string;
      bulletPoints?: { label: string; text: string }[];
      practicalRule: string;
    }
  | {
      type: 'widget';
      widgetId: AcademyWidgetId;
    };

export interface AcademySection {
  id: string;
  title: string;
  blocks: AcademyBlock[];
}

export interface AcademyModule {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  readingTimeMinutes: number;
  sections: AcademySection[];
}

/**
 * COMPLETE, UNABRIDGED INVESTMENT ACADEMY CURRICULUM (Section 7 of Specification)
 * Zero placeholders, zero summarization.
 */
export const ACADEMY_MODULES: AcademyModule[] = [
  {
    id: 'module-1',
    number: 1,
    title: 'Investing vs. Speculating — The Foundation of Wealth',
    subtitle: 'Inspired by Benjamin Graham ("The Intelligent Investor") and Warren Buffett',
    readingTimeMinutes: 6,
    sections: [
      {
        id: 'm1-s1',
        title: '1.1 The Exact Definition of Investing',
        blocks: [
          {
            type: 'paragraph',
            text: "Benjamin Graham—Warren Buffett's teacher and mentor—wrote one of the most important sentences in financial history:",
          },
          {
            type: 'quote',
            text: '"An investment operation is one which, upon thorough analysis, promises safety of principal and an adequate return. Operations not meeting these requirements are speculative."',
            attribution: 'Benjamin Graham, The Intelligent Investor',
          },
          {
            type: 'paragraph',
            text: 'Notice the three non-negotiable pillars:',
          },
          {
            type: 'list',
            ordered: true,
            items: [
              {
                label: 'Thorough Analysis:',
                text: 'You understand what you are buying, how it works, its supply mechanics, its risks, and why it has real long-term value. Buying a coin because a video went viral is not analysis.',
              },
              {
                label: 'Safety of Principal:',
                text: 'Your first priority is protecting your hard-earned money from permanent catastrophic loss—not chasing a 10x overnight jackpot.',
              },
              {
                label: 'Adequate Return:',
                text: 'You aim for solid, realistic long-term wealth growth over years, not instant riches in days.',
              },
            ],
          },
        ],
      },
      {
        id: 'm1-s2',
        title: '1.2 Investor vs. Speculator Comparison Table',
        blocks: [
          {
            type: 'table',
            headers: [
              'Dimension',
              'True Long-Term Investor',
              'Short-Term Speculator / Gambler',
            ],
            rows: [
              [
                'Primary Question',
                '"What is this asset\'s real utility, security, and value over the next 5–10 years?"',
                '"Will someone pay more for this tomorrow or next week?"',
              ],
              [
                'Time Horizon',
                '4 to 10+ years (across full market cycles)',
                'Minutes, hours, days, or weeks',
              ],
              [
                'Reaction to a 30% Drop',
                'Calm; evaluates fundamentals and sees a cheaper accumulation price',
                'Panics, sells at the bottom, or takes reckless leverage to "win it back"',
              ],
              [
                'Position Sizing',
                'Uses only surplus savings after an emergency fund; never borrows money',
                'Uses rent money, emergency savings, or borrowed margin/leverage',
              ],
              [
                'Information Diet',
                'Reads fundamentals, network metrics, macro cycles, and classic investing books',
                'Refreshes 1-minute price charts and social media hype all day',
              ],
              [
                'Shariah Alignment',
                'Aligns strongly with ethical wealth stewardship (Mal) and avoids Maysir',
                'Closely resembles gambling (Maysir) and excessive uncertainty (Gharar)',
              ],
            ],
          },
        ],
      },
      {
        id: 'm1-s3',
        title: '1.3 Why This Matters Even More in Crypto',
        blocks: [
          {
            type: 'paragraph',
            text: "Cryptocurrency markets trade 24 hours a day, 7 days a week, 365 days a year, with far higher volatility than traditional blue-chip stocks. A 20%–40% pullback during a bull market and a 60%–80% drawdown during a bear market have occurred multiple times in Bitcoin's history. Without an investor's framework, volatility turns smart people into emotional sellers at the worst possible moments.",
          },
        ],
      },
    ],
  },
  {
    id: 'module-2',
    number: 2,
    title: "Warren Buffett's 10 Timeless Principles (Applied to Halal Investing)",
    subtitle:
      'Drawn from Warren Buffett\'s Berkshire Hathaway Shareholder Letters, "The Essays of Warren Buffett", "The Warren Buffett Way", and "The Intelligent Investor"',
    readingTimeMinutes: 14,
    sections: [
      {
        id: 'm2-s1',
        title: 'Principles 1 to 5: Competence, Intrinsic Value, Margin of Safety, Mr. Market & Moats',
        blocks: [
          {
            type: 'principle',
            number: 1,
            title: 'Stay Inside Your Circle of Competence',
            teaching:
              '"Know your circle of competence, and stick within it. The size of that circle is not very important; knowing its boundaries, however, is vital."',
            explanation:
              'You do not need to understand 10,000 different coins or complex financial derivatives to build wealth. Most investors lose money when they step outside what they genuinely understand—buying obscure tokens whose code, tokenomics, or legal/Shariah status they cannot explain in 3 plain sentences.',
            practicalRule:
              'Before buying any asset, write down in plain words: (1) What problem does this network solve? (2) Why is it Shariah-compliant? (3) How is its supply controlled? (4) What could cause it to fail? If you cannot answer these clearly, pass.',
          },
          {
            type: 'principle',
            number: 2,
            title: 'Focus on Intrinsic Value & Fundamental Utility (Not Just the Price Ticker)',
            teaching: '"Price is what you pay. Value is what you get."',
            explanation:
              'A falling price does not automatically mean an asset is "bad," and a rising price does not mean it is "good." In traditional stocks, value comes from future cash flows and business strength. In digital assets (which do not pay dividends), fundamental value comes from network security, decentralization, real-world adoption, scarcity (supply cap), developer ecosystem, and regulatory clarity.',
            practicalRule:
              'Never confuse a low unit price (e.g., a $0.50 coin) with being "cheap." Always look at Market Capitalization (Price × Circulating Supply) and Fully Diluted Valuation / FDV (Price × Max Supply) to know what the entire network is actually valued at.',
          },
          {
            type: 'principle',
            number: 3,
            title: 'Demand a Margin of Safety',
            teaching:
              '"The three most important words in investing are: Margin of Safety." (From Benjamin Graham)',
            explanation:
              'Engineers build a bridge to hold 30,000 kg even if only 10,000 kg trucks cross it. That extra buffer protects against miscalculations and unexpected storms. In investing, a Margin of Safety means refusing to overpay during hype, buying when prices are well below euphoric highs (or near/below long-term moving averages), and never putting 100% of your capital in at a single price point.',
            practicalRule:
              'Build your margin of safety through staggered entries (DCA + Laddered Limit Orders), buying stronger allocations during fearful drawdowns, and keeping cash reserves so you are never forced to sell during a dip.',
          },
          {
            type: 'principle',
            number: 4,
            title: 'Master "Mr. Market" (Emotional Volatility Is Your Servant)',
            teaching:
              'Benjamin Graham invented the famous Mr. Market parable, which Buffett calls the single greatest lesson on market behavior:',
            explanation:
              'Imagine you own a business with a moody partner named Mr. Market. Every single day, Mr. Market shows up at your door offering to either buy your share or sell you his share at a specific price.',
            bulletPoints: [
              {
                label: 'Euphoric Days:',
                text: 'Some days he is euphoric and only sees sunny skies—so he demands an absurdly high price.',
              },
              {
                label: 'Terrified Days:',
                text: 'Other days he is terrified and depressed—so he offers to sell you his share at a massive discount.',
              },
              {
                label: 'The Crucial Rule:',
                text: 'Mr. Market never minds if you ignore him! He will be back tomorrow with a new quote. Mr. Market is there to serve you, not to instruct you.',
              },
            ],
            practicalRule:
              "Never let daily red or green candles dictate your opinion of an asset's long-term quality. Use Mr. Market's panic to accumulate quality Shariah assets slowly, and ignore his euphoric FOMO traps.",
          },
          {
            type: 'principle',
            number: 5,
            title: 'Look for a Durable "Economic Moat" (Network Effects)',
            teaching:
              '"In business, I look for economic castles protected by unbreachable moats."',
            explanation:
              'A moat is a structural competitive advantage that makes it extremely hard for copycats to destroy a leader. Almost anyone can copy open-source blockchain code in an afternoon—so what protects top digital assets?',
            bulletPoints: [
              {
                label: "Bitcoin's Moat:",
                text: 'Unmatched global Proof-of-Work hashpower security, true decentralization (no CEO or central issuer), fixed 21 million scarcity, highest liquidity, institutional adoption, and the Lindy Effect (the longer a non-perishable technology survives, the longer it is likely to survive).',
              },
              {
                label: "Ethereum's Moat:",
                text: 'Largest smart-contract developer ecosystem, deepest liquidity, battle-tested network uptime, and massive infrastructure built on top of it.',
              },
            ],
            practicalRule:
              'Anchor the core of any long-term crypto allocation in high-moat leaders rather than chasing unproven "next Bitcoin" clones.',
          },
        ],
      },
      {
        id: 'm2-s2',
        title: 'Principles 6 to 10: Capital Preservation, Compounding, Contrarianism, Focus & Zero Leverage',
        blocks: [
          {
            type: 'principle',
            number: 6,
            title: 'Rule No. 1 — Never Lose Money; Rule No. 2 — Never Forget Rule No. 1',
            teaching:
              'Avoiding catastrophic permanent loss matters infinitely more than hitting occasional home runs.',
            explanation: 'The Brutal Mathematics of Losses:',
            bulletPoints: [
              {
                label: 'A -10% loss',
                text: 'requires an +11.1% gain to break even.',
              },
              {
                label: 'A -25% loss',
                text: 'requires a +33.3% gain to break even.',
              },
              {
                label: 'A -50% loss',
                text: 'requires a +100.0% gain to break even.',
              },
              {
                label: 'A -75% loss',
                text: 'requires a +300.0% gain to break even.',
              },
              {
                label: 'A -90% loss',
                text: 'requires a +900.0% gain to break even!',
              },
            ],
            practicalRule:
              'This is why surviving bear markets without getting wiped out by scams, leverage, or junk altcoins is the #1 secret of successful investors. Preserve your capital first.',
          },
          {
            type: 'widget',
            widgetId: 'drawdown-calc',
          },
          {
            type: 'principle',
            number: 7,
            title: 'Harness Patience & Long-Term Compounding',
            teaching:
              '"The stock market is a device for transferring money from the impatient to the patient." And "Someone\'s sitting in the shade today because someone planted a tree a long time ago."',
            explanation:
              "Over 90% of Warren Buffett's personal net worth was accumulated after his 65th birthday—not because his returns suddenly tripled, but because compounding accelerates exponentially with time. Interrupting compounding through constant panic-selling, overtrading, and fees destroys wealth silently.",
            practicalRule:
              'Commit to a multi-year investment horizon (at least 4+ years—one full Bitcoin halving cycle) for capital allocated to digital assets. Judge your strategy by disciplined execution, not by what the price did this afternoon.',
          },
          {
            type: 'principle',
            number: 8,
            title: 'Be Contrarian — Fear When Others Are Greedy, Greedy When Others Are Fearful',
            teaching:
              '"Be fearful when others are greedy, and greedy only when others are fearful."',
            explanation:
              'Human crowds naturally feel safest buying when prices have already skyrocketed and headlines are ecstatic—which is statistically when risk is highest. Conversely, when headlines declare "crypto is dead" and the Fear & Greed Index drops below 25, most weak hands have already sold—which is historically when long-term risk/reward is best.',
            practicalRule:
              "Pair this app's Fear & Greed Gauge with your emotions. When you feel urgent excitement (FOMO) to buy immediately, pause 24 hours. When everyone is gloomy and prices are discounted, follow your calm DCA plan.",
          },
          {
            type: 'principle',
            number: 9,
            title: 'Concentration in High Quality Beats Diworsification',
            teaching:
              '"Wide diversification is only required when investors do not understand what they are doing."',
            explanation:
              'Buying 40 tiny speculative coins does not make you safer—it dilutes your attention and exposes you to projects with weak fundamentals or questionable Shariah status. Focusing on a small, deeply understood watchlist of proven, Shariah-compliant assets lets you track every risk clearly.',
            practicalRule:
              'Keep your portfolio simple and transparent. Most disciplined crypto investors focus heavily on 1–3 core assets (like BTC and ETH) before even considering smaller Tier 2 positions.',
          },
          {
            type: 'principle',
            number: 10,
            title: 'Strictly Avoid Leverage and Debt',
            teaching:
              '"There are only three ways a smart person can go broke: liquor, ladies, and leverage." And "If you\'re smart, you\'re going to make a lot of money without borrowing."',
            explanation:
              'With spot ownership, if an asset drops 40%, you still own 100% of your coins and can wait years for recovery. With 5x or 10x leverage, a temporary 10%–20% dip liquidates your entire account permanently—even if the price triples the next month! Furthermore, margin borrowing involves Riba (interest) and Gharar, making it impermissible under Shariah.',
            practicalRule:
              'Spot ownership ONLY. Never borrow money, use credit cards, or touch futures/leverage to invest.',
          },
        ],
      },
    ],
  },
  {
    id: 'module-3',
    number: 3,
    title: 'Complete Guide to Investment Methods & Execution Strategies',
    subtitle:
      'Dollar-Cost Averaging, Dynamic Value-Weighted Allocation, Core-Satellite Portfolios, Maker Limit Orders & Exit Discipline',
    readingTimeMinutes: 10,
    sections: [
      {
        id: 'm3-s1',
        title: '3.1 Dollar-Cost Averaging (DCA) — The Gold Standard for Busy Investors',
        blocks: [
          {
            type: 'list',
            items: [
              {
                label: 'What It Is:',
                text: 'Investing a fixed amount of money (e.g., RM 120 or $50) on a fixed schedule (e.g., every month or every two weeks) regardless of whether the price is up or down.',
              },
              {
                label: 'Why It Works:',
                text: 'When prices are high, your fixed RM 120 buys fewer units. When prices crash, your fixed RM 120 automatically buys more units—lowering your average cost per coin mathematically and removing the stress of trying to predict exact bottoms.',
              },
            ],
          },
          {
            type: 'callout',
            tone: 'emerald',
            title: 'Worked Real-World Example (RM 120/month over 5 volatile months)',
            items: [
              'Month 1: BTC at RM 240,000 → RM 120 buys 0.000500 BTC',
              'Month 2: BTC drops to RM 200,000 → RM 120 buys 0.000600 BTC',
              'Month 3: BTC crashes to RM 160,000 → RM 120 buys 0.000750 BTC',
              'Month 4: BTC recovers to RM 200,000 → RM 120 buys 0.000600 BTC',
              'Month 5: BTC returns to RM 220,000 (still below Month 1!) → RM 120 buys 0.000545 BTC',
              'Result: Total invested = RM 600. Total BTC owned = 0.002995 BTC. Average cost = RM 200,334/BTC. At Month 5\'s price of RM 220,000, your portfolio is worth RM 658.90 (+9.8% profit)—even though Bitcoin is still 8.3% lower than when you started!',
            ],
          },
          {
            type: 'widget',
            widgetId: 'dca-simulator',
          },
        ],
      },
      {
        id: 'm3-s2',
        title: '3.2 Dynamic / Value-Weighted DCA (Enhanced Buffett Approach)',
        blocks: [
          {
            type: 'paragraph',
            text: "Instead of buying identically during extreme euphoria and extreme panic, you set clear pre-committed rules tied to objective data (like this app's DCA Zone Score):",
          },
          {
            type: 'list',
            items: [
              {
                label: 'Strong Accumulation Zone (Score 75–100):',
                text: 'Deploy 125%–150% of your base monthly budget (using reserved cash dry powder).',
              },
              {
                label: 'Steady DCA Zone (Score 55–74):',
                text: 'Deploy 100% of your normal monthly budget.',
              },
              {
                label: 'Neutral Zone (Score 35–54):',
                text: 'Deploy 75%–100% via patient Maker Limit orders below spot price.',
              },
              {
                label: 'Overheated / Euphoria Zone (Score 0–34):',
                text: 'Pause extra buys (save cash dry powder) or review your laddered profit-taking plan.',
              },
            ],
          },
        ],
      },
      {
        id: 'm3-s3',
        title: '3.3 Core-Satellite Portfolio Construction (Educational Frameworks)',
        blocks: [
          {
            type: 'callout',
            tone: 'amber',
            title: 'Prerequisite: Emergency Fund First',
            body: 'Never invest money you need for daily living, tuition, or emergencies. Build a 3–6 month cash emergency fund first.',
          },
          {
            type: 'list',
            items: [
              {
                label: 'Framework A — Conservative Halal Crypto Starter:',
                text: '80% Bitcoin (BTC) / 20% Ethereum (ETH). Simplest to manage, highest liquidity and network security.',
              },
              {
                label: 'Framework B — Balanced Core-Satellite:',
                text: '65% Bitcoin (BTC) / 25% Ethereum (ETH) / 10% Split across 1–2 vetted Tier-2 Shariah coins (e.g., SOL, LINK, or ADA).',
              },
              {
                label: 'Framework C — Whole-Wealth Perspective:',
                text: 'Remember that crypto is a high-volatility asset class. Many prudent investors cap total crypto exposure at 5%–20% of their total investable net worth alongside Shariah-compliant equities/ETFs, sukuk/Tabung Haji/ASB-style savings, and emergency cash.',
              },
            ],
          },
        ],
      },
      {
        id: 'm3-s4',
        title: '3.4 Smart Execution: Maker Limit Orders vs. Market Orders',
        blocks: [
          {
            type: 'list',
            items: [
              {
                label: 'Market / Instant Buy Orders:',
                text: 'Execute immediately at whatever sellers are asking. You pay the highest exchange spread + higher taker/instant fees (often 0.40%–1.00%+).',
              },
              {
                label: 'Maker Limit Orders:',
                text: 'You place an order in the order book slightly below the current market price (e.g., at support levels). Because you add liquidity to the exchange, many regulated exchanges charge 0.00% or much lower Maker fees.',
              },
              {
                label: 'Rule of Thumb:',
                text: "Always use Laddered Maker Limit Orders (supported in Tab 2's planner) instead of impulsive instant buys.",
              },
            ],
          },
        ],
      },
      {
        id: 'm3-s5',
        title: '3.5 Rebalancing & Laddered Profit-Taking (Exit Discipline)',
        blocks: [
          {
            type: 'list',
            items: [
              {
                label: 'Why You Need an Exit Plan Before Prices Boom:',
                text: 'Buying is easy; knowing when to trim risk during euphoria is hard.',
              },
              {
                label: 'Laddered Scaling Out:',
                text: 'Instead of trying to guess the exact single peak (impossible), disciplined investors pre-define milestones (e.g., when a coin doubles/triples AND enters Extreme Greed > 80 + RSI > 75, sell 10%–15% into cash or rebalance back to target weights). This locks in real-world gains while keeping 85%+ invested if the trend continues higher.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'module-4',
    number: 4,
    title: 'How to Read Market Analysis (Beginner-to-Pro Visual Glossary)',
    subtitle:
      'Master Market Cap, Supply Dilution, Moving Averages, RSI-14, Support/Resistance, and Bitcoin Halving Cycles',
    readingTimeMinutes: 8,
    sections: [
      {
        id: 'm4-s1',
        title: 'The 6 Essential Technical & Valuation Building Blocks',
        blocks: [
          {
            type: 'list',
            ordered: true,
            items: [
              {
                label: 'Market Cap vs. Coin Price:',
                text: 'Market Cap = Price × Circulating Supply. A $2 coin with 50 billion supply ($100B Market Cap) is much larger and harder to double than a $100 coin with 10 million supply ($1B Market Cap). Never fall for the "cheap unit price" illusion!',
              },
              {
                label: 'Circulating Supply vs. Max Supply (Inflation & Scarcity):',
                text: "If only 20% of a token's max supply is circulating, massive future unlocks can dilute holders. Bitcoin's strict 21,000,000 hard cap (~94%+ already mined) gives it predictable scarcity.",
              },
              {
                label: 'Moving Averages (SMA 20, SMA 50, SMA 200):',
                text: 'SMA 20 (Short-term) reflects the past ~3 weeks of momentum. SMA 50 (Medium-term) acts as common swing support/resistance during active trends. SMA 200 (Long-term Institutional Line) is the widely watched dividing line between long-term bull regimes (price above SMA 200) and bear/accumulation regimes (price below SMA 200). Golden Cross: SMA 50 crosses above SMA 200 (bullish momentum shift). Death Cross: SMA 50 crosses below SMA 200 (bearish trend warning—often lagging).',
              },
              {
                label: 'Relative Strength Index (RSI-14):',
                text: 'Measures speed and magnitude of recent price moves on a 0–100 scale. Above 70 means buyers may be exhausted short-term (overbought); below 30 means sellers may be exhausted (oversold). Key nuance: In strong bull markets, RSI can stay above 60 for weeks; in bear markets, it can stay below 40. Always combine RSI with trend and sentiment—never use RSI alone.',
              },
              {
                label: 'Support & Resistance:',
                text: 'Support: A price floor where buyers have historically stepped in repeatedly. Resistance: A price ceiling where sellers have historically taken profit. Role Reversal: When resistance breaks convincingly on strong volume, it often turns into new support (and vice versa).',
              },
              {
                label: 'Bitcoin 4-Year Halving Cycle:',
                text: "Roughly every 4 years (210,000 blocks), Bitcoin's new supply mined per block is cut in half. Historically, Bitcoin markets have moved in broad multi-year cycles: Accumulation (post-crash boredom) → Markup (gradual bull expansion) → Euphoria / Distribution (parabolic headlines, high greed) → Markdown (bear market reset). Past cycles never guarantee exact future dates, but understanding cycle psychology prevents buying at euphoric peaks.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'module-5',
    number: 5,
    title: 'Investor Psychology & The 7 Cognitive Biases That Destroy Returns',
    subtitle: 'Behavioral Finance Guardrails & Pre-Trade Self-Audit',
    readingTimeMinutes: 7,
    sections: [
      {
        id: 'm5-s1',
        title: '5.1 The 7 Cognitive Biases & Investor Counter-Rules',
        blocks: [
          {
            type: 'table',
            headers: [
              'Cognitive Bias',
              'What It Looks Like in Crypto',
              "The Investor's Counter-Rule",
            ],
            rows: [
              [
                '1. FOMO (Fear of Missing Out)',
                'Coin pumps +25% in 3 days; you abandon your plan and buy a huge lump sum at the top.',
                'Enforce a mandatory 24-hour cooling-off rule. Never buy a green candle above RSI 70 outside your scheduled DCA.',
              ],
              [
                '2. Panic Selling (Loss Aversion)',
                'Losing money hurts psychologically ~2x more than gaining feels good; you sell everything during a -35% crash.',
                "Zoom out to the 4-year chart. Re-read your original thesis: did the coin's fundamental network break, or is Mr. Market just panicking?",
              ],
              [
                '3. Confirmation Bias',
                'Only watching bullish influencers who agree with the coin you already own while ignoring risks.',
                'Actively read the strongest bear case against every coin you hold.',
              ],
              [
                '4. Anchoring Bias',
                'Refusing to buy a strong asset at RM 200,000 because "it used to be RM 100,000," OR holding a dying coin waiting to get back to your exact entry price.',
                "Evaluate every coin based on today's fundamentals and valuation—the market does not know or care what price you paid.",
              ],
              [
                '5. Recency Bias',
                'Assuming that because prices went up (or down) for the last 2 weeks, they will go up (or down) forever.',
                'Check the 200-day SMA, ATH Drawdown, and historical cycle charts to keep perspective.',
              ],
              [
                '6. Disposition Effect',
                'Selling your strongest winners too early for a tiny profit while holding weak losers hoping they recover.',
                'Let high-conviction quality compound over years; only trim systematically on clear overheated rules.',
              ],
              [
                '7. Overtrading & Action Bias',
                'Feeling that checking charts and trading daily makes you "productive," while racking up fees and bad timing.',
                'Remember Buffett\'s rule: "Lethargy bordering on sloth remains the cornerstone of our investment style." Automate DCA and spend your time building skills and income!',
              ],
            ],
          },
          {
            type: 'widget',
            widgetId: 'buffett-checklist',
          },
        ],
      },
    ],
  },
  {
    id: 'module-6',
    number: 6,
    title: 'Shariah-Compliant (Halal) Digital Asset Investing — Full Framework',
    subtitle: 'Riba, Gharar, Maysir, Spot Possession (Qabd), Regulatory Screening & Zakat',
    readingTimeMinutes: 7,
    sections: [
      {
        id: 'm6-s1',
        title: '6.1 The 4 Core Shariah Pillars for Halal Investing',
        blocks: [
          {
            type: 'list',
            ordered: true,
            items: [
              {
                label: 'Free from Riba (Interest / Usury):',
                text: 'Avoid any protocol or account feature that generates guaranteed fixed interest from lending/borrowing, margin loans, or conventional interest-backed yield products.',
              },
              {
                label: 'Free from Gharar (Excessive Uncertainty & Ambiguity):',
                text: 'Avoid opaque projects with unclear ownership, anonymous teams with hidden mint functions, and derivative contracts (futures, options, perpetuals, CFDs) where you never actually own the underlying asset.',
              },
              {
                label: 'Free from Maysir (Gambling / Pure Speculation):',
                text: 'Avoid zero-utility meme tokens, casino/betting tokens, and high-frequency leveraged trading that relies on blind luck rather than genuine economic utility and research.',
              },
              {
                label: 'Permissible Core Utility & Real Spot Ownership (Qabd):',
                text: 'The underlying blockchain network must serve lawful technological or payment utility—not prohibited industries (gambling, adult entertainment, alcohol, conventional interest banking)—and you must purchase real spot digital assets on regulated exchanges (such as SC Malaysia-licensed DAX platforms).',
              },
            ],
          },
        ],
      },
      {
        id: 'm6-s2',
        title: '6.2 How Regulatory Shariah Screening Works (e.g., SC Malaysia SAC)',
        blocks: [
          {
            type: 'paragraph',
            text: 'In Malaysia, the Shariah Advisory Council (SAC) of the Securities Commission Malaysia evaluates digital assets traded on regulated Digital Asset Exchanges (DAX) based on whether the digital currency/token serves as a valid medium of exchange or technology-backed utility asset, has transparent underlying governance/usage, and avoids prohibited elements. Because crypto projects can upgrade or change tokenomics over time, investors must review official Shariah status lists periodically.',
          },
        ],
      },
      {
        id: 'm6-s3',
        title: '6.3 Zakat on Digital Assets (Educational Overview)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Digital assets held for investment/wealth growth are generally treated similarly to trade goods (Urud al-Tijarah) or liquid wealth for Zakat calculation by major Islamic finance bodies (including Malaysian state Zakat authorities).',
          },
          {
            type: 'list',
            ordered: true,
            items: [
              {
                label: 'Nisab Condition:',
                text: 'Total Zakatable wealth meets or exceeds the value of 85 grams of gold.',
              },
              {
                label: 'Haul Condition:',
                text: 'The wealth has been held for 1 complete lunar year (Hijri year).',
              },
              {
                label: 'Zakat Rate:',
                text: '2.5% of the net market value on the Zakat due date.',
              },
            ],
          },
          {
            type: 'callout',
            tone: 'emerald',
            title: 'Practice With the Interactive Zakat Estimator',
            body: 'Use the interactive Zakat Estimator in Tab 3 (Shariah Compliance Hub) to practice calculating this in MYR or USD, and confirm final obligations with your local Zakat authority.',
          },
        ],
      },
    ],
  },
];

export const BUFFETT_SHARIAH_CHECKLIST_ITEMS: string[] = [
  '1. Verified on Official Shariah Allowlist: This asset is one of the 7 verified Shariah-compliant coins (BTC, ETH, SOL, XRP, ADA, LINK, LTC) and I have verified current regulatory SAC status.',
  '2. Spot Purchase Only — Zero Leverage / Zero Riba: I am buying 100% unleveraged spot assets with my own cash—zero margin loans, zero futures/perpetuals, and zero interest-bearing lending pools.',
  '3. Emergency Fund Already Intact: My 3–6 month cash living/emergency reserve is untouched before investing a single ringgit or dollar.',
  '4. 4+ Year Time Horizon: I will not need this invested money for rent, tuition, bills, or family commitments over the next 4+ years (one full market cycle).',
  '5. Circle of Competence Test: I can explain in 3 plain sentences what problem this network solves, how its supply works, and what could cause it to fail.',
  '6. Checked Market Cap & Supply Scarcity: I evaluated total Market Capitalization and Max/Circulating Supply—I am not fooled by a low unit coin price.',
  '7. Checked RSI-14 & Fear/Greed (Zero FOMO): I checked momentum and crowd sentiment, enforced a 24-hour cooling-off pause if excited, and am not chasing a vertical green candle.',
  '8. Using Maker Limit Orders: I am placing patient Maker Limit orders below spot / near support rather than smashing an expensive instant Market Buy button.',
  '9. Prudent Position Sizing: This purchase keeps my total crypto allocation within my disciplined risk cap alongside diversified real-world savings.',
  '10. Mr. Market Volatility Readiness: If this coin drops -30% tomorrow morning, I am emotionally and financially prepared to stay calm and stick to my long-term plan.',
];
