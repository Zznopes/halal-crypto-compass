/**
 * Pure Luno Malaysia & Hata Malaysia Shariah-Certified Coin Guide Dataset
 *
 * Covers the 15 officially Shariah-certified digital assets available across
 * Luno Malaysia (14) and Hata Malaysia (15; includes WLD exclusive to Hata MY).
 *
 * NOTE: This educational encyclopedia dataset is intentionally separate from
 * `src/config/shariahAllowlistCore.mjs` (the strict 7-coin allowlist governing
 * automated market ingestion, live feeds, wallets, and alerts).
 */

export const LUNO_HATA_RESEARCH_META = Object.freeze({
  lunoTotalMyrCoins: 52,
  lunoShariahCoins: 14,
  hataOrderbookMyrCoins: 23,
  hataInstantBuyMyrCoins: 89,
  hataShariahCoins: 15,
  combinedShariahCoins: 15,
  sharedOnBothApps: 14,
  hataExclusiveCoins: 1,
  lastVerifiedLabel:
    'Verified against Luno Malaysia & Hata Malaysia MYR catalogues & SC Malaysia SAC rulings',
});

export const COIN_GUIDE_CATEGORIES = Object.freeze([
  Object.freeze({
    id: 'digital-money-payments',
    number: 1,
    title: 'Digital Gold & Peer-to-Peer Cash',
    shortLabel: 'Digital Cash',
    summary:
      'Decentralized digital money secured by Proof-of-Work scarcity to store long-term purchasing power or pay person-to-person without bank intermediaries.',
    howSimilarAndDifferent:
      'All three share Bitcoin’s fixed-supply UTXO architecture. Bitcoin (BTC) prioritizes maximum decentralization and institutional store-of-value security ("digital gold"), while Litecoin (LTC) and Bitcoin Cash (BCH) optimize faster or cheaper everyday retail payments.',
  }),
  Object.freeze({
    id: 'cross-border-remittance',
    number: 2,
    title: 'Cross-Border Banking & Remittance Rails',
    shortLabel: 'Global Payments',
    summary:
      'High-speed payment settlement ledgers built to move money across borders and currencies in 3–5 seconds for fractions of a sen without energy-intensive mining.',
    howSimilarAndDifferent:
      'Both XRP and Stellar (XLM) settle international transfers in seconds and share early architectural roots. XRP targets banks, remittance companies, and institutional liquidity corridors, whereas XLM focuses on individual remittances, NGO payouts, and cash-to-digital ramps in emerging markets.',
  }),
  Object.freeze({
    id: 'smart-contract-l1',
    number: 3,
    title: 'Programmable Smart-Contract Layer-1 Platforms',
    shortLabel: 'Smart-Contract L1s',
    summary:
      'Base-layer blockchain "operating systems" where developers deploy decentralized applications (dApps) and users spend the native coin as network gas.',
    howSimilarAndDifferent:
      'All four compete as programmable Layer-1 foundations: Ethereum (ETH) leads in global liquidity and institutional trust; Solana (SOL) maximizes single-chain speed and sub-sen consumer fees; Cardano (ADA) emphasizes academic peer-review and formal verification; Avalanche (AVAX) enables customizable institutional Subnets with sub-second finality.',
  }),
  Object.freeze({
    id: 'multichain-scaling',
    number: 4,
    title: 'Multi-Chain Scaling & Interoperability Networks',
    shortLabel: 'Multi-Chain & Scaling',
    summary:
      'Modular networks that relieve single-blockchain congestion and allow dozens of specialized blockchains to communicate and share liquidity.',
    howSimilarAndDifferent:
      'Instead of putting every app on one chain, all three connect multiple chains: Polygon (POL) scales Ethereum directly via Layer-2 networks and AggLayer; Polkadot (DOT) unites specialized chains under shared Relay Chain security; Cosmos (ATOM) powers the IBC standard letting sovereign blockchains exchange data and tokens.',
  }),
  Object.freeze({
    id: 'web3-infrastructure-dex-identity',
    number: 5,
    title: 'Web3 Oracles, Spot DEX & Digital Identity',
    shortLabel: 'Oracles, DEX & Identity',
    summary:
      'Specialized utility protocols built to solve one vital Web3 problem: tamper-proof real-world data feeds, transparent automated spot trading, or human verification.',
    howSimilarAndDifferent:
      'Rather than competing as general Layer-1 blockchains, each powers a focused utility layer: Chainlink (LINK) delivers verified real-world prices/data to smart contracts, Uniswap (UNI) governs automated spot token liquidity pools, and Worldcoin (WLD) provides privacy-preserving Proof-of-Personhood (World ID) in the AI era.',
  }),
]);

export const LUNO_HATA_SHARIAH_COINS = Object.freeze([
  // 1. Digital Gold & Peer-to-Peer Cash (3)
  Object.freeze({
    id: 'bitcoin',
    symbol: 'BTC',
    name: 'Bitcoin',
    categoryId: 'digital-money-payments',
    brandColor: '#F7931A',
    glyph: '₿',
    launchYear: 2009,
    consensus: 'Proof-of-Work (SHA-256 Mining)',
    supplyModel: 'Fixed hard cap of 21,000,000 BTC (halving every ~4 years)',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: 'bitcoin',
    sacMeeting: '234th SAC Meeting (20 July 2020)',
    tagline: 'The original scarce digital commodity and decentralized store of value.',
    realWorldAnalogy:
      'Digital gold vault with an unchangeable 21-million bar ceiling that anyone can verify online.',
    whatItActuallyIs:
      'Bitcoin is the first and most secure public blockchain ledger, allowing people anywhere in the world to hold and transfer digital value directly without a bank or central government. No company, founder, or central bank controls its software rules or can print extra coins beyond 21 million.',
    tokenUtility:
      'BTC functions as both a global store-of-value reserve asset and a permissionless settlement currency. Users pay small network fees in BTC to miners who verify transactions and defend the ledger with immense global computing power.',
    howItComparesToPeers:
      'Compared with Litecoin (LTC) and Bitcoin Cash (BCH), Bitcoin has by far the largest liquidity, institutional adoption, and security budget. Its 10-minute blocks make it slower and pricier for small coffee purchases than LTC or BCH, so investors treat BTC as digital reserve wealth rather than pocket cash.',
    shariahRationale:
      'Endorsed as a permissible digital commodity/medium of exchange with transparent open-source rules, no central issuer taking interest, and zero built-in riba or gambling mechanics when held as a spot asset.',
    investorRisks:
      'Sharp multi-year drawdown cycles (historically 50%–80% in bear markets), slow base-layer throughput during congestion, and long-term questions about how transaction fees will sustain miner security once block subsidies shrink.',
  }),
  Object.freeze({
    id: 'litecoin',
    symbol: 'LTC',
    name: 'Litecoin',
    categoryId: 'digital-money-payments',
    brandColor: '#345D9D',
    glyph: 'Ł',
    launchYear: 2011,
    consensus: 'Proof-of-Work (Scrypt Mining)',
    supplyModel: 'Fixed hard cap of 84,000,000 LTC (4x Bitcoin supply)',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: 'litecoin',
    sacMeeting: '234th SAC Meeting (20 July 2020)',
    tagline: 'Lightweight peer-to-peer payment coin built for faster, cheaper transfers than Bitcoin.',
    realWorldAnalogy:
      'Digital silver coins designed for quicker everyday checkout alongside Bitcoin’s gold bars.',
    whatItActuallyIs:
      'Launched in 2011 as an early fork of Bitcoin’s codebase, Litecoin keeps Bitcoin’s simple, resilient architecture but speeds up block confirmation times from ~10 minutes to ~2.5 minutes. It has operated continuously with near-perfect uptime for over a decade.',
    tokenUtility:
      'LTC is used primarily for fast, low-cost peer-to-peer value transfers and moving funds cheaply between regulated exchanges. Its predictable scarcity (84M cap) also gives it simple monetary transparency.',
    howItComparesToPeers:
      'Litecoin confirms four times faster than Bitcoin (BTC) and typically costs far less per transfer. Unlike Bitcoin Cash (BCH), which relies on larger block sizes with SHA-256, Litecoin uses Scrypt mining merged with other networks and has historically enjoyed broader exchange and payment-processor support.',
    shariahRationale:
      'Approved as a straightforward Proof-of-Work peer-to-peer payment currency with transparent issuance and no interest-bearing debt claims.',
    investorRisks:
      'Faces tough competition for everyday payments from newer, near-instant networks like Solana (SOL), XRP, and Stellar (XLM), and tends to attract less institutional reserve demand than Bitcoin.',
  }),
  Object.freeze({
    id: 'bitcoin-cash',
    symbol: 'BCH',
    name: 'Bitcoin Cash',
    categoryId: 'digital-money-payments',
    brandColor: '#0AC18E',
    glyph: '฿',
    launchYear: 2017,
    consensus: 'Proof-of-Work (SHA-256 Mining)',
    supplyModel: 'Fixed hard cap of 21,000,000 BCH (mirrors Bitcoin halving schedule)',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: null,
    sacMeeting: '247th SAC Meeting (23 August 2021)',
    tagline: 'Big-block Bitcoin fork optimized for low-fee peer-to-peer retail cash payments.',
    realWorldAnalogy:
      'A wider express highway built off Bitcoin’s blueprint so small everyday payments stay cheap.',
    whatItActuallyIs:
      'Bitcoin Cash split off from Bitcoin in 2017 following a debate over how Bitcoin should scale. Its community increased the maximum block size dramatically so far more transactions can fit on the base blockchain directly, keeping fees under a cent even when busy.',
    tokenUtility:
      'BCH serves as a peer-to-peer digital cash medium designed for merchant checkouts, micro-transfers, and everyday spending without needing separate Layer-2 payment channels.',
    howItComparesToPeers:
      'BCH shares BTC’s exact 21M cap and SHA-256 mining algorithm, but favors cheap on-chain retail payments over running tiny nodes at home. Compared with Litecoin (LTC), BCH focuses more on large-block scaling and simple smart tokens (CashTokens), while LTC has slightly longer uptime history.',
    shariahRationale:
      'Recognized by SC Malaysia’s SAC as a transparent digital payment currency operating on open Proof-of-Work consensus without riba or prohibited core industries.',
    investorRisks:
      'Smaller developer ecosystem, lower merchant liquidity, and much weaker global security hashpower compared with Bitcoin. Historically suffers high volatility and lower mindshare relative to BTC and modern fast Layer-1s.',
  }),

  // 2. Cross-Border Banking & Remittance Rails (2)
  Object.freeze({
    id: 'ripple',
    symbol: 'XRP',
    name: 'XRP',
    categoryId: 'cross-border-remittance',
    brandColor: '#0085C0',
    glyph: '✕',
    launchYear: 2012,
    consensus: 'XRP Ledger Federated Consensus (No Mining)',
    supplyModel: '100,000,000,000 initial max supply (gradual escrow release, tiny fee burn)',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: 'ripple',
    sacMeeting: '234th SAC Meeting (20 July 2020)',
    tagline: 'Institutional cross-border liquidity bridge settling global transfers in 3–5 seconds.',
    realWorldAnalogy:
      'A digital SWIFT upgrade that lets two banks convert MYR to EUR or USD in seconds without parking idle cash overseas.',
    whatItActuallyIs:
      'XRP is the native digital asset of the XRP Ledger (XRPL), a fast public payment ledger launched in 2012. Ripple Labs builds enterprise software that uses XRP as an optional on-demand liquidity bridge so banks and payment providers can move funds internationally without pre-funded foreign accounts.',
    tokenUtility:
      'XRP pays tiny anti-spam transaction fees (permanently burned), reserves wallet/trustline slots on XRPL, and acts as an instant bridge asset converting one local currency into another across borders.',
    howItComparesToPeers:
      'Compared with Stellar (XLM), XRP is tailored toward larger institutional corridors, banks, and payment fintechs. XLM shares similar fast consensus roots but leans more heavily toward consumer remittances, non-profit aid distribution, and local cash-in/cash-out agent networks.',
    shariahRationale:
      'Classified as a permissible payment settlement and liquidity utility token facilitating real cross-border value transfers with zero interest-bearing debt mechanics.',
    investorRisks:
      'A large portion of XRP supply has historically sat in Ripple-controlled escrow accounts creating ongoing unlock overhang. Token price does not represent equity ownership in Ripple Labs, and banks can use XRPL tech without always holding XRP long-term.',
  }),
  Object.freeze({
    id: 'stellar',
    symbol: 'XLM',
    name: 'Stellar',
    categoryId: 'cross-border-remittance',
    brandColor: '#08B5E5',
    glyph: '✦',
    launchYear: 2014,
    consensus: 'Stellar Consensus Protocol (SCP Federated Quorum)',
    supplyModel: 'Fixed ~50,000,000,000 max supply (after 2019 burn of excess tokens)',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: null,
    sacMeeting: '286th SAC Meeting (10 December 2024)',
    tagline: 'Open remittance network connecting everyday wallets, fintechs, and cash-payout partners.',
    realWorldAnalogy:
      'A low-cost digital Western Union rail letting migrant workers send money home and pick up local cash instantly.',
    whatItActuallyIs:
      'Founded in 2014 with backing from the non-profit Stellar Development Foundation, Stellar is a public payment blockchain focused on financial inclusion. It links local money-transfer "anchors" so users can convert cash into digital tokens and send them across borders in seconds.',
    tokenUtility:
      'Lumens (XLM) cover minimal transaction fees, prevent network spam via small minimum wallet reserves, and act as an intermediary conversion asset between illiquid local currency pairs on Stellar’s built-in decentralized exchange.',
    howItComparesToPeers:
      'Like XRP, Stellar settles in 3–5 seconds for fractions of a sen without mining. The main difference is mission and customer base: Stellar targets everyday remittances, NGO disbursements, and emerging-market cash access (including MoneyGram corridors), while XRP targets institutional bank liquidity.',
    shariahRationale:
      'Approved by the SC Malaysia SAC at its 286th meeting (Dec 2024) as a compliant payment and remittance infrastructure utility token with transparent settlement and no built-in riba.',
    investorRisks:
      'Strong real-world remittance activity does not automatically translate into high XLM token demand because transaction fees are tiny. Also faces fierce competition from faster Layer-1 networks and regulated fintech payment apps.',
  }),

  // 3. Programmable Smart-Contract Layer-1 Platforms (4)
  Object.freeze({
    id: 'ethereum',
    symbol: 'ETH',
    name: 'Ethereum',
    categoryId: 'smart-contract-l1',
    brandColor: '#627EEA',
    glyph: 'Ξ',
    launchYear: 2015,
    consensus: 'Proof-of-Stake (PoS Validators)',
    supplyModel: 'No fixed cap; dynamic issuance offset by EIP-1559 transaction fee burning',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: 'ethereum',
    sacMeeting: '234th SAC Meeting (20 July 2020)',
    tagline: 'The world’s largest programmable blockchain and settlement hub for Web3 apps.',
    realWorldAnalogy:
      'A global decentralized App Store and neutral digital courthouse where software contracts run automatically.',
    whatItActuallyIs:
      'Ethereum introduced "smart contracts"—self-executing code that runs transparently on a shared global computer without a central server. It hosts the largest ecosystem of developers, digital asset registries, enterprise tokenization pilots, and Layer-2 scaling networks in crypto.',
    tokenUtility:
      'Every action on Ethereum—sending tokens, minting digital records, or running a smart contract—requires paying "gas" fees in ETH. ETH also secures the network via validator participation and serves as the primary settlement asset across Layer-2 chains.',
    howItComparesToPeers:
      'Ethereum has the deepest liquidity, longest smart-contract track record, and broadest developer tooling of any Layer-1. However, base-layer fees can spike during congestion compared with Solana (SOL) or Avalanche (AVAX), so Ethereum relies on Layer-2 rollups like Polygon (POL) for cheap everyday transactions.',
    shariahRationale:
      'Endorsed by SC Malaysia’s SAC as a permissible programmable infrastructure utility token when held as a spot asset. Note: Shariah compliance of ETH does not make every app built on top of Ethereum halal (avoid riba lending dApps).',
    investorRisks:
      'Competing Layer-1s fight for retail apps, while migrating traffic to Layer-2 rollups can sometimes lower mainnet fee burning. Smart-contract bugs on third-party apps also remain an ecosystem risk.',
  }),
  Object.freeze({
    id: 'solana',
    symbol: 'SOL',
    name: 'Solana',
    categoryId: 'smart-contract-l1',
    brandColor: '#7C3AED',
    glyph: '◎',
    launchYear: 2020,
    consensus: 'Proof-of-Stake + Proof-of-History (PoH)',
    supplyModel: 'No hard cap; disinflationary schedule tapering toward 1.5% annual issuance',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: 'solana',
    sacMeeting: '264th SAC Meeting (12 January 2023)',
    tagline: 'High-speed, ultra-low-fee smart-contract blockchain built for consumer-scale apps.',
    realWorldAnalogy:
      'A modern fiber-optic payment expressway handling thousands of fast micro-transactions per second on one shared lane.',
    whatItActuallyIs:
      'Solana is a high-performance Layer-1 blockchain engineered to keep everything on one fast, unified network rather than splitting users across separate Layer-2 chains. By combining Proof-of-History timekeeping with parallel execution, it delivers sub-second confirmations for fractions of a sen.',
    tokenUtility:
      'SOL pays transaction and compute fees for all apps on the network, funds account storage rent deposits, and compensates validators securing the high-throughput chain.',
    howItComparesToPeers:
      'Compared with Ethereum (ETH), Solana prioritizes raw single-chain speed and simplicity for mobile payments and consumer apps at the cost of much higher validator hardware requirements. Against Cardano (ADA) and Avalanche (AVAX), Solana leads in retail transaction volume and consumer developer momentum.',
    shariahRationale:
      'Approved by SC Malaysia’s SAC as a Layer-1 technological utility token supporting real-time payment and software compute infrastructure on regulated spot exchanges.',
    investorRisks:
      'Past network outages raised reliability questions during extreme traffic spikes, and high hardware requirements raise centralization trade-offs. Ongoing ecosystem hype can also fuel sharp boom-and-bust volatility—stay away from meme tokens launched on Solana.',
  }),
  Object.freeze({
    id: 'cardano',
    symbol: 'ADA',
    name: 'Cardano',
    categoryId: 'smart-contract-l1',
    brandColor: '#0033AD',
    glyph: '₳',
    launchYear: 2017,
    consensus: 'Ouroboros Proof-of-Stake (Peer-Reviewed)',
    supplyModel: 'Fixed hard cap of 45,000,000,000 ADA (gradual reserve distribution)',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: 'cardano',
    sacMeeting: '264th SAC Meeting (12 January 2023)',
    tagline: 'Research-first smart-contract platform built on peer-reviewed engineering and formal verification.',
    realWorldAnalogy:
      'A carefully audited civil-engineering bridge where blueprints are mathematically checked before pouring concrete.',
    whatItActuallyIs:
      'Cardano is a Proof-of-Stake Layer-1 blockchain developed through academic peer review and formal verification methods—techniques borrowed from aerospace and high-security software. It prioritizes predictable upgrades, energy efficiency, and decentralized community governance.',
    tokenUtility:
      'ADA pays transaction and smart-contract execution fees, enables holders to vote on treasury upgrades through Cardano’s governance model, and underpins validator security across the Ouroboros network.',
    howItComparesToPeers:
      'Whereas Solana (SOL) ships rapidly to chase high speed and Ethereum (ETH) dominates institutional liquidity, Cardano moves deliberately with a strict security-first philosophy. It shares a fixed hard cap (45B ADA), unlike ETH’s and SOL’s uncapped issuance models.',
    shariahRationale:
      'Evaluated and endorsed by SC Malaysia’s SAC as a formally verified smart-contract infrastructure utility asset suitable for spot ownership.',
    investorRisks:
      'Slower rollout speed has caused Cardano to trail Ethereum and Solana in active user counts, app revenue, and real-world transaction volume. Strong academic foundations do not guarantee commercial network dominance.',
  }),
  Object.freeze({
    id: 'avalanche',
    symbol: 'AVAX',
    name: 'Avalanche',
    categoryId: 'smart-contract-l1',
    brandColor: '#E84142',
    glyph: '▲',
    launchYear: 2020,
    consensus: 'Avalanche Snow Consensus (Proof-of-Stake)',
    supplyModel: 'Hard cap of 720,000,000 AVAX (all transaction fees are permanently burned)',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: null,
    sacMeeting: '271st SAC Meeting (10 August 2023)',
    tagline: 'Sub-second smart-contract platform featuring customizable enterprise and gaming L1 Subnets.',
    realWorldAnalogy:
      'A business park where companies share the main power grid while building their own private, custom-ruled office towers.',
    whatItActuallyIs:
      'Avalanche is a fast Layer-1 platform using a unique "Snow" consensus family that finalizes transactions in under a second. Its standout feature is allowing enterprises, games, and regulated institutions to launch their own dedicated sovereign blockchains (Subnets / Avalanche L1s) with tailored compliance rules.',
    tokenUtility:
      'AVAX pays gas fees on the primary network (100% burned rather than handed to validators), funds validator participation across custom Avalanche L1s, and bridges assets across the ecosystem.',
    howItComparesToPeers:
      'Unlike Solana’s single-chain model, Avalanche scales out horizontally through independent L1 Subnets that keep heavy games or institutional apps from slowing down other users. It stays Ethereum-compatible (EVM), making it easy for ETH developers to deploy compared with Cardano (ADA).',
    shariahRationale:
      'Endorsed at the 271st SAC Meeting (Aug 2023) as a compliant smart-contract and enterprise infrastructure utility asset.',
    investorRisks:
      'Many custom Avalanche L1s can run with lower direct AVAX fee burn than expected if activity fragments across independent chains. Competition from Ethereum Layer-2s (like POL, Arbitrum, and Optimism) for enterprise pilots is intense.',
  }),

  // 4. Multi-Chain Scaling & Interoperability Networks (3)
  Object.freeze({
    id: 'polygon',
    symbol: 'POL',
    name: 'Polygon',
    categoryId: 'multichain-scaling',
    brandColor: '#8247E5',
    glyph: '◈',
    launchYear: 2017,
    consensus: 'Proof-of-Stake + ZK-Rollup Proofs (AggLayer)',
    supplyModel: 'Upgraded from MATIC (10B) to POL with ~2% annual ecosystem/validator emission',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: null,
    sacMeeting: '271st SAC Meeting (10 August 2023)',
    tagline: 'Ethereum’s multi-chain scaling ecosystem connecting low-fee Layer-2 chains via AggLayer.',
    realWorldAnalogy:
      'An express subway network built directly beneath Ethereum so millions of riders move cheaply while settling back to the main city.',
    whatItActuallyIs:
      'Polygon (formerly MATIC, upgraded to ticker POL) helps Ethereum handle mainstream brands, payments, and apps without high gas fees. Its ecosystem spans the Polygon PoS chain, zero-knowledge (ZK) rollup toolkits, and the AggLayer designed to unify liquidity across connected chains.',
    tokenUtility:
      'POL is the gas token on Polygon PoS and a unified "hyperproductive" ecosystem token designed to secure multiple Polygon chains, coordinate AggLayer cross-chain settlement, and pay protocol governance functions.',
    howItComparesToPeers:
      'All three multi-chain projects link networks together, but Polygon focuses specifically on scaling Ethereum and inheriting Ethereum security/tooling. Polkadot (DOT) and Cosmos (ATOM) build independent multi-chain ecosystems outside Ethereum’s direct rollup orbit.',
    shariahRationale:
      'Approved by SC Malaysia’s SAC (originally under Polygon/MATIC at the 271st meeting, Aug 2023) as a scaling infrastructure utility token with genuine network demand.',
    investorRisks:
      'Faces brutal competition from rival Ethereum Layer-2 networks (Arbitrum, Optimism, Base, Starknet). Additionally, the transition from fixed-cap MATIC to POL introduced modest ongoing annual inflation (~2%) that investors should factor into long-term valuation.',
  }),
  Object.freeze({
    id: 'polkadot',
    symbol: 'DOT',
    name: 'Polkadot',
    categoryId: 'multichain-scaling',
    brandColor: '#E6007A',
    glyph: '●',
    launchYear: 2020,
    consensus: 'Nominated Proof-of-Stake (Shared Relay Chain)',
    supplyModel: 'No hard cap; ongoing annual inflation funding network security & treasury',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: null,
    sacMeeting: '279th SAC Meeting (16 May 2024)',
    tagline: 'Modular "blockchain of blockchains" unifying specialized chains under one shared security hub.',
    realWorldAnalogy:
      'An international airport hub where every airline runs its own terminal (specialized chain) while sharing one unified security checkpoint.',
    whatItActuallyIs:
      'Created by Ethereum co-founder Gavin Wood, Polkadot allows developers to build custom, purpose-built blockchains ("parachains" / rollups) instead of squeezing every app onto one chain. Its central Relay Chain coordinates cross-chain messages and provides shared security to every connected chain.',
    tokenUtility:
      'DOT is used for on-chain community governance voting, purchasing blockspace/coretime for apps needing Polkadot’s shared security, and securing the central Relay Chain.',
    howItComparesToPeers:
      'Compared with Cosmos (ATOM), Polkadot enforces unified shared security through its Relay Chain so smaller new chains are protected from day one. Compared with Polygon (POL), Polkadot is an independent Layer-0 ecosystem rather than an Ethereum Layer-2 scaling suite.',
    shariahRationale:
      'Classified as Shariah-compliant by SC Malaysia’s SAC at the 279th meeting (May 2024) as a blockchain interoperability and shared-security infrastructure token.',
    investorRisks:
      'Complex technical architecture has slowed mainstream app adoption compared with Ethereum Layer-2s and Solana. High historical token inflation has also weighed on DOT’s market price unless ecosystem coretime demand grows substantially.',
  }),
  Object.freeze({
    id: 'cosmos',
    symbol: 'ATOM',
    name: 'Cosmos',
    categoryId: 'multichain-scaling',
    brandColor: '#2E3148',
    glyph: '⚛',
    launchYear: 2019,
    consensus: 'Tendermint / CometBFT Proof-of-Stake',
    supplyModel: 'No fixed hard cap; dynamic annual inflation tied to network security participation',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: null,
    sacMeeting: '279th SAC Meeting (16 May 2024)',
    tagline: 'The "Internet of Blockchains" powering sovereign app-chains linked by the open IBC protocol.',
    realWorldAnalogy:
      'Standardized shipping containers and ports that let completely independent cities trade goods freely without merging into one country.',
    whatItActuallyIs:
      'Cosmos provides open-source software kits (Cosmos SDK and CometBFT) that make it easy for teams to launch their own sovereign blockchains. Its flagship innovation—IBC (Inter-Blockchain Communication)—lets independent chains swap data and tokens securely without fragile third-party bridges.',
    tokenUtility:
      'ATOM secures the Cosmos Hub (the ecosystem’s central coordination chain), pays Cosmos Hub transaction fees, and lets holders govern Hub upgrades and interchain security policies.',
    howItComparesToPeers:
      'Unlike Polkadot (DOT), where connected chains plug tightly into one central security hub, Cosmos prioritizes full sovereignty—every chain chooses its own validators and rules. Unlike Polygon (POL), Cosmos technology powers dozens of standalone networks across crypto.',
    shariahRationale:
      'Endorsed by SC Malaysia’s SAC at the 279th meeting (May 2024) as an interoperability and software infrastructure utility asset for spot ownership.',
    investorRisks:
      'A classic investor caveat is "value capture": many hugely successful networks use free Cosmos SDK and IBC software without needing to buy or hold ATOM. Dynamic inflation has also historically diluted passive holders.',
  }),

  // 5. Web3 Oracles, Spot DEX & Digital Identity (3)
  Object.freeze({
    id: 'chainlink',
    symbol: 'LINK',
    name: 'Chainlink',
    categoryId: 'web3-infrastructure-dex-identity',
    brandColor: '#2A5ADA',
    glyph: '⬡',
    launchYear: 2017,
    consensus: 'Decentralized Oracle Network (DON)',
    supplyModel: 'Fixed total supply of 1,000,000,000 LINK (majority circulating)',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: 'chainlink',
    sacMeeting: '265th SAC Meeting (9 February 2023)',
    tagline: 'Essential middleware oracle network delivering verified real-world data to smart contracts.',
    realWorldAnalogy:
      'The tamper-proof news wire and courier service that brings verified gold prices, weather, and bank data onto isolated blockchains.',
    whatItActuallyIs:
      'Blockchains are isolated islands—they cannot safely look up today’s stock price, flight delay, or bank reserve balance on their own. Chainlink solves this by aggregating data from dozens of independent node operators and delivering cryptographically verified feeds across nearly every major blockchain.',
    tokenUtility:
      'LINK compensates independent oracle node operators for delivering reliable price feeds, randomness, proof-of-reserve checks, and cross-chain messaging (CCIP) connecting traditional banking systems with public blockchains.',
    howItComparesToPeers:
      'Chainlink is not a rival to Layer-1 chains like Ethereum or Solana—it powers all of them at once. Within this specialized utility category, LINK handles verified data/cross-chain pipes, Uniswap (UNI) handles automated spot token swapping, and Worldcoin (WLD) handles human identity verification.',
    shariahRationale:
      'Approved by SC Malaysia’s SAC as essential blockchain middleware compensating verified node operators for real data-delivery utility without riba.',
    investorRisks:
      'Strong protocol adoption across banks and blockchains does not always translate directly into token fee capture unless enterprise usage pays in LINK. Remaining treasury supply releases and niche oracle competitors (like Pyth) are worth monitoring.',
  }),
  Object.freeze({
    id: 'uniswap',
    symbol: 'UNI',
    name: 'Uniswap',
    categoryId: 'web3-infrastructure-dex-identity',
    brandColor: '#FF007A',
    glyph: '∪',
    launchYear: 2020,
    consensus: 'Protocol Governance Token (Ethereum & Multi-L2)',
    supplyModel: 'Fixed initial cap of 1,000,000,000 UNI (vested ecosystem/team allocations)',
    lunoMalaysia: true,
    hataMalaysia: true,
    coreWatchlistCoinId: null,
    sacMeeting: '265th SAC Meeting (9 February 2023)',
    tagline: 'Governance token behind the leading decentralized spot token exchange (AMM DEX).',
    realWorldAnalogy:
      'A transparent, software-run currency exchange kiosk where trades execute straight from user wallets using shared liquidity pools.',
    whatItActuallyIs:
      'Uniswap pioneered the Automated Market Maker (AMM) model—an open-source decentralized exchange where anyone can swap two supported tokens directly on-chain with no central company holding custody of customer funds. It processes more spot decentralized trading volume than any rival.',
    tokenUtility:
      'UNI is the governance token of the Uniswap protocol, giving holders voting rights over software upgrades, multi-chain deployments, treasury grants, and potential protocol fee-switch decisions.',
    howItComparesToPeers:
      'Unlike Chainlink (data middleware) or Worldcoin (digital identity), Uniswap is a consumer-facing decentralized spot exchange. Unlike traditional centralized exchanges (such as Luno or Hata), trades happen peer-to-pool via audited smart contracts—though investors still must screen which individual token pairs they trade.',
    shariahRationale:
      'Endorsed by SC Malaysia’s SAC at the 265th meeting (Feb 2023) for spot ownership of the governance token powering a decentralized spot exchange mechanism (distinct from interest-based lending protocols).',
    investorRisks:
      'UNI’s direct cash-flow/fee-capture mechanism has historically been limited because swap fees go to liquidity providers rather than token holders. Investors must also remember that while UNI is SAC-certified, many tokens traded on the open Uniswap app are NOT Shariah-compliant.',
  }),
  Object.freeze({
    id: 'worldcoin',
    symbol: 'WLD',
    name: 'Worldcoin',
    categoryId: 'web3-infrastructure-dex-identity',
    brandColor: '#1E293B',
    glyph: '⊕',
    launchYear: 2023,
    consensus: 'ERC-20 Token on World Chain / Ethereum Optimism L2',
    supplyModel: '10,000,000,000 initial max supply (multi-year gradual unlock schedule)',
    lunoMalaysia: false,
    hataMalaysia: true,
    coreWatchlistCoinId: null,
    sacMeeting: '280th SAC Meeting (11 June 2024)',
    tagline: 'Privacy-preserving global Proof-of-Personhood identity network built for the AI era.',
    realWorldAnalogy:
      'A digital "verified human passport" confirming you are a real unique person—not an AI bot—without revealing your name or IC.',
    whatItActuallyIs:
      'Available in Malaysia on Hata MY (not currently listed on Luno MY), Worldcoin (World Network) aims to distinguish real humans from AI bots online. Users verify uniqueness via an Orb device to receive a zero-knowledge "World ID" stored privately on their phone for human-only logins and community apps.',
    tokenUtility:
      'WLD serves as the ecosystem utility and governance token inside World App and World Chain—used for verified-human community incentives, ecosystem payments, and future governance participation.',
    howItComparesToPeers:
      'While Chainlink (LINK) verifies external real-world market data and Uniswap (UNI) enables automated spot swapping, Worldcoin focuses entirely on human identity verification. It is the only Shariah-certified coin in this 15-coin guide currently exclusive to Hata Malaysia rather than listed on both apps.',
    shariahRationale:
      'Carries the official "Shariah" badge on Hata Malaysia and was classified as Shariah-compliant by SC Malaysia’s SAC at the 280th meeting (11 June 2024) as a digital identity/utility infrastructure token for spot ownership.',
    investorRisks:
      'Heavy multi-year token unlock inflation creates significant selling pressure relative to low circulating float. Biometric iris-scanning hardware has also triggered data-privacy scrutiny and regulatory restrictions in several countries outside Malaysia.',
  }),
]);

export function filterCoinGuideProfiles({
  coins = LUNO_HATA_SHARIAH_COINS,
  exchangeFilter = 'ALL',
  categoryFilter = 'ALL',
  query = '',
} = {}) {
  if (!Array.isArray(coins)) return [];
  const safeQuery =
    typeof query === 'string' ? query.trim().slice(0, 80).toLowerCase() : '';

  return coins.filter((coin) => {
    if (exchangeFilter === 'BOTH' && !(coin.lunoMalaysia && coin.hataMalaysia)) {
      return false;
    }
    if (exchangeFilter === 'LUNO' && !coin.lunoMalaysia) {
      return false;
    }
    if (exchangeFilter === 'HATA' && !coin.hataMalaysia) {
      return false;
    }
    if (exchangeFilter === 'HATA_ONLY' && !(!coin.lunoMalaysia && coin.hataMalaysia)) {
      return false;
    }
    if (categoryFilter !== 'ALL' && coin.categoryId !== categoryFilter) {
      return false;
    }
    if (!safeQuery) return true;

    const haystack = [
      coin.name,
      coin.symbol,
      coin.tagline,
      coin.realWorldAnalogy,
      coin.whatItActuallyIs,
      coin.tokenUtility,
      coin.howItComparesToPeers,
      coin.sacMeeting,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(safeQuery);
  });
}

export function groupCoinsByCategory(coins = LUNO_HATA_SHARIAH_COINS) {
  if (!Array.isArray(coins)) return [];
  return COIN_GUIDE_CATEGORIES.map((category) => ({
    category,
    coins: coins.filter((coin) => coin.categoryId === category.id),
  })).filter((group) => group.coins.length > 0);
}
