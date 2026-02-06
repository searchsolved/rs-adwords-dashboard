// ─── Static demo data for mockup ─────────────────────────────────────────────
// Mirrors SA360 schema + SEO metrics. All monetary values in GBP.
// Data tailored to RS Components Shopping campaigns.

export type AdGroup = {
  date: string;
  accountName: string;
  campaignName: string;
  adGroupName: string;
  // PPC
  ppcClicks: number;
  ppcCost: number;
  ppcImpressions: number;
  ppcConversions: number;
  ppcConvValue: number;
  ppcActive: boolean;
  // SEO
  seoRank: number;
  seoRankPrev: number;
  seoClicks: number;
  seoImpressions: number;
  seoCtr: number;
  searchVolume: number;
  // Derived
  incrementalityPct: number; // estimated % of PPC clicks that are truly incremental
  estimatedWaste: number;    // £ wasted on non-incremental clicks
  revenueOpportunity: number; // £ estimated revenue if gap is filled
  // Status
  status: "cannibalised" | "gap" | "seo_drop" | "balanced";
  priorityScore: number;     // 1-100, higher = act first
  // Meta
  ldts: string;
};

export type KeywordRow = {
  date: string;
  accountName: string;
  campaignName: string;
  adGroupName: string;
  keyword: string;
  matchType: "Broad" | "Phrase" | "Exact" | "Negative Broad" | "Negative Phrase" | "Negative Exact";
  clicks: number;
  cost: number;
  ldts: string;
  isNegative: boolean;
};

export type Alert = {
  adGroupName: string;
  campaignName: string;
  type: "SEO_DROP" | "CANNIBALISATION" | "COVERAGE_GAP";
  severity: "high" | "medium" | "low";
  message: string;
  seoRank: number;
  rankDelta: number;
  currentCost: number;
  estimatedImpact: number;  // £ impact if action is taken
  action: "INCREASE_BID" | "DECREASE_BID" | "ACTIVATE_PPC" | "PAUSE_PPC";
  priorityScore: number;
};

export type TrendPoint = {
  week: string;
  seoRank: number;
  ppcCost: number;
  ppcClicks: number;
  seoClicks: number;
};

export type ReallocationItem = {
  adGroupName: string;
  campaignName: string;
  direction: "save" | "invest";
  amount: number;
  reason: string;
};

const LDTS = "2026-02-03T06:00:00Z";
const DATE = "2026-02-03";
const ACCOUNT = "RS Components UK";

// Incrementality: when SEO rank is strong, most PPC clicks would have happened
// organically anyway. This estimates truly incremental %.
function calcIncrementality(seoRank: number, ppcActive: boolean): number {
  if (!ppcActive) return 0;
  if (seoRank <= 1) return 0.10;  // only 10% of PPC clicks are incremental
  if (seoRank <= 3) return 0.20;
  if (seoRank <= 5) return 0.30;
  if (seoRank <= 10) return 0.55;
  if (seoRank <= 20) return 0.75;
  return 0.90; // weak SEO = PPC is mostly incremental
}

function calcStatus(seoRank: number, seoRankPrev: number, ppcActive: boolean): AdGroup["status"] {
  const drop = seoRank - seoRankPrev;
  if (seoRank <= 5 && ppcActive) return "cannibalised";
  if (drop >= 5) return "seo_drop";
  if (seoRank > 20 && !ppcActive) return "gap";
  return "balanced";
}

function calcPriority(ag: Omit<AdGroup, "priorityScore">): number {
  let score = 0;
  // Higher volume = higher priority
  score += Math.min(30, (ag.searchVolume / 50000) * 30);
  // Higher waste = higher priority
  score += Math.min(30, (ag.estimatedWaste / 1000) * 30);
  // Higher opportunity = higher priority
  score += Math.min(20, (ag.revenueOpportunity / 2000) * 20);
  // SEO drop = urgency
  const drop = ag.seoRank - ag.seoRankPrev;
  if (drop >= 5) score += 20;
  else if (drop >= 3) score += 10;
  return Math.round(Math.min(100, score));
}

function buildAdGroup(
  campaign: string, name: string,
  ppc: { clicks: number; cost: number; impr: number; conv: number; convVal: number; active: boolean },
  seo: { rank: number; rankPrev: number; clicks: number; impr: number; ctr: number; vol: number },
): AdGroup {
  const inc = calcIncrementality(seo.rank, ppc.active);
  const waste = ppc.active ? Math.round(ppc.cost * (1 - inc)) : 0;
  // Revenue opportunity for gaps: estimate from volume * avg conversion rate * avg order value
  const revOpp = seo.rank > 20 && !ppc.active
    ? Math.round(seo.vol * 0.03 * 0.035 * 95 / 4) // 3% CTR * 3.5% conv rate * £95 AOV, weekly
    : seo.rank > 15 ? Math.round(seo.vol * 0.02 * 0.035 * 95 / 4) : 0;
  const status = calcStatus(seo.rank, seo.rankPrev, ppc.active);

  const partial: Omit<AdGroup, "priorityScore"> = {
    date: DATE, accountName: ACCOUNT, campaignName: campaign, adGroupName: name,
    ppcClicks: ppc.clicks, ppcCost: ppc.cost, ppcImpressions: ppc.impr,
    ppcConversions: ppc.conv, ppcConvValue: ppc.convVal, ppcActive: ppc.active,
    seoRank: seo.rank, seoRankPrev: seo.rankPrev, seoClicks: seo.clicks,
    seoImpressions: seo.impr, seoCtr: seo.ctr, searchVolume: seo.vol,
    incrementalityPct: inc, estimatedWaste: waste, revenueOpportunity: revOpp,
    status, ldts: LDTS,
  };

  return { ...partial, priorityScore: calcPriority(partial) };
}

function buildAlert(
  adGroupName: string, campaignName: string,
  type: Alert["type"], severity: Alert["severity"],
  message: string, seoRank: number, rankDelta: number,
  currentCost: number, estimatedImpact: number,
  action: Alert["action"], priorityScore: number,
): Alert {
  return { adGroupName, campaignName, type, severity, message, seoRank, rankDelta, currentCost, estimatedImpact, action, priorityScore };
}

export const adGroups: AdGroup[] = [
  // Shopping - Brand
  buildAdGroup("Shopping - Brand", "Siemens PLCs",
    { clicks: 389, cost: 1284, impr: 8600, conv: 28, convVal: 4200, active: true },
    { rank: 2, rankPrev: 3, clicks: 2240, impr: 8400, ctr: 0.267, vol: 33600 }),
  buildAdGroup("Shopping - Brand", "Fluke Multimeters",
    { clicks: 356, cost: 1068, impr: 7900, conv: 24, convVal: 3120, active: true },
    { rank: 3, rankPrev: 3, clicks: 1950, impr: 7800, ctr: 0.25, vol: 31200 }),
  buildAdGroup("Shopping - Brand", "TE Connectivity Connectors",
    { clicks: 298, cost: 894, impr: 6800, conv: 18, convVal: 1980, active: true },
    { rank: 4, rankPrev: 5, clicks: 1080, impr: 4800, ctr: 0.225, vol: 19200 }),
  buildAdGroup("Shopping - Brand", "Phoenix Contact Terminal Blocks",
    { clicks: 445, cost: 1558, impr: 10200, conv: 32, convVal: 3840, active: true },
    { rank: 19, rankPrev: 11, clicks: 410, impr: 11400, ctr: 0.036, vol: 45600 }),
  buildAdGroup("Shopping - Brand", "Schneider Electric MCBs",
    { clicks: 274, cost: 822, impr: 6100, conv: 16, convVal: 1760, active: true },
    { rank: 3, rankPrev: 4, clicks: 1340, impr: 5200, ctr: 0.258, vol: 20800 }),
  buildAdGroup("Shopping - Brand", "ABB Contactors",
    { clicks: 312, cost: 1092, impr: 7200, conv: 20, convVal: 2600, active: true },
    { rank: 21, rankPrev: 14, clicks: 178, impr: 8650, ctr: 0.021, vol: 34600 }),

  // Shopping - Generic
  buildAdGroup("Shopping - Generic", "Cable Ties",
    { clicks: 210, cost: 504, impr: 4800, conv: 14, convVal: 686, active: true },
    { rank: 3, rankPrev: 4, clicks: 1420, impr: 5680, ctr: 0.25, vol: 22700 }),
  buildAdGroup("Shopping - Generic", "Circuit Breakers",
    { clicks: 386, cost: 1351, impr: 8800, conv: 26, convVal: 3380, active: true },
    { rank: 7, rankPrev: 5, clicks: 580, impr: 6450, ctr: 0.09, vol: 25800 }),
  buildAdGroup("Shopping - Generic", "DIN Rail Power Supplies",
    { clicks: 0, cost: 0, impr: 0, conv: 0, convVal: 0, active: false },
    { rank: 32, rankPrev: 26, clicks: 52, impr: 4250, ctr: 0.012, vol: 17000 }),
  buildAdGroup("Shopping - Generic", "Heat Shrink Tubing",
    { clicks: 0, cost: 0, impr: 0, conv: 0, convVal: 0, active: false },
    { rank: 5, rankPrev: 6, clicks: 610, impr: 2850, ctr: 0.214, vol: 11400 }),
  buildAdGroup("Shopping - Generic", "Terminal Blocks",
    { clicks: 0, cost: 0, impr: 0, conv: 0, convVal: 0, active: false },
    { rank: 38, rankPrev: 30, clicks: 34, impr: 4650, ctr: 0.007, vol: 18600 }),
  buildAdGroup("Shopping - Generic", "Raspberry Pi Kits",
    { clicks: 478, cost: 1195, impr: 11200, conv: 35, convVal: 2450, active: true },
    { rank: 2, rankPrev: 2, clicks: 2680, impr: 9400, ctr: 0.285, vol: 37600 }),
  buildAdGroup("Shopping - Generic", "LED Strip Lights",
    { clicks: 186, cost: 465, impr: 4200, conv: 12, convVal: 960, active: true },
    { rank: 9, rankPrev: 8, clicks: 360, impr: 3600, ctr: 0.10, vol: 14400 }),

  // Shopping - Clearance
  buildAdGroup("Shopping - Clearance", "Electronic Components Sale",
    { clicks: 268, cost: 456, impr: 5600, conv: 16, convVal: 960, active: true },
    { rank: 2, rankPrev: 3, clicks: 1280, impr: 4250, ctr: 0.301, vol: 17000 }),
  buildAdGroup("Shopping - Clearance", "Clearance Tools & Equipment",
    { clicks: 142, cost: 284, impr: 3100, conv: 8, convVal: 440, active: true },
    { rank: 4, rankPrev: 4, clicks: 620, impr: 2480, ctr: 0.25, vol: 9900 }),
  buildAdGroup("Shopping - Clearance", "Reduced Connectors",
    { clicks: 118, cost: 236, impr: 2500, conv: 5, convVal: 275, active: true },
    { rank: 18, rankPrev: 12, clicks: 82, impr: 1950, ctr: 0.042, vol: 7800 }),

  // Shopping - Specialist
  buildAdGroup("Shopping - Specialist", "IP67 Rated Connectors",
    { clicks: 165, cost: 578, impr: 3400, conv: 12, convVal: 1560, active: true },
    { rank: 1, rankPrev: 1, clicks: 1680, impr: 3500, ctr: 0.48, vol: 14000 }),
  buildAdGroup("Shopping - Specialist", "Thermal Paste & Compounds",
    { clicks: 148, cost: 370, impr: 3200, conv: 10, convVal: 550, active: true },
    { rank: 2, rankPrev: 3, clicks: 1120, impr: 2800, ctr: 0.40, vol: 11200 }),
  buildAdGroup("Shopping - Specialist", "ESD Protection Equipment",
    { clicks: 198, cost: 594, impr: 4400, conv: 14, convVal: 1260, active: true },
    { rank: 1, rankPrev: 2, clicks: 2890, impr: 4825, ctr: 0.599, vol: 19300 }),
  buildAdGroup("Shopping - Specialist", "ATEX Rated Equipment",
    { clicks: 0, cost: 0, impr: 0, conv: 0, convVal: 0, active: false },
    { rank: 42, rankPrev: 35, clicks: 18, impr: 1350, ctr: 0.013, vol: 5400 }),
  buildAdGroup("Shopping - Specialist", "Panel Mount Fuse Holders",
    { clicks: 134, cost: 402, impr: 2900, conv: 9, convVal: 765, active: true },
    { rank: 16, rankPrev: 10, clicks: 96, impr: 2425, ctr: 0.04, vol: 9700 }),
];

// ─── Alerts (priority-scored, with £ impact) ─────────────────────────────────
export const alerts: Alert[] = [
  // CANNIBALISATION
  buildAlert("Siemens PLCs", "Shopping - Brand", "CANNIBALISATION", "high",
    "SEO ranks #2. Only 20% of PPC clicks are incremental — 80% would come from organic.", 2, -1, 1284, 1027, "DECREASE_BID", 92),
  buildAlert("Raspberry Pi Kits", "Shopping - Generic", "CANNIBALISATION", "high",
    "SEO ranks #2 with 28.5% CTR. Only 20% of PPC clicks incremental — major cannibalisation.", 2, 0, 1195, 956, "DECREASE_BID", 90),
  buildAlert("Fluke Multimeters", "Shopping - Brand", "CANNIBALISATION", "high",
    "SEO ranks #3. Only 20% of PPC clicks are incremental — 80% would come from organic.", 3, 0, 1068, 854, "DECREASE_BID", 88),
  buildAlert("ESD Protection Equipment", "Shopping - Specialist", "CANNIBALISATION", "high",
    "SEO ranks #1 with 60% CTR. Only 10% of PPC clicks incremental.", 1, -1, 594, 535, "PAUSE_PPC", 85),
  buildAlert("IP67 Rated Connectors", "Shopping - Specialist", "CANNIBALISATION", "medium",
    "SEO ranks #1 with 48% CTR. Only 10% of PPC clicks incremental.", 1, 0, 578, 520, "PAUSE_PPC", 78),
  buildAlert("Electronic Components Sale", "Shopping - Clearance", "CANNIBALISATION", "medium",
    "SEO ranks #2 with 30% CTR. Most PPC clicks redundant.", 2, -1, 456, 365, "DECREASE_BID", 75),
  buildAlert("Schneider Electric MCBs", "Shopping - Brand", "CANNIBALISATION", "medium",
    "SEO ranks #3. ~20% of PPC clicks incremental, 80% wasted.", 3, -1, 822, 658, "DECREASE_BID", 74),
  buildAlert("TE Connectivity Connectors", "Shopping - Brand", "CANNIBALISATION", "medium",
    "SEO ranks #4. ~30% of PPC clicks incremental, 70% wasted.", 4, -1, 894, 626, "DECREASE_BID", 72),
  buildAlert("Cable Ties", "Shopping - Generic", "CANNIBALISATION", "medium",
    "SEO ranks #3 with 25% CTR. Most PPC clicks not incremental.", 3, -1, 504, 403, "DECREASE_BID", 68),
  buildAlert("Thermal Paste & Compounds", "Shopping - Specialist", "CANNIBALISATION", "medium",
    "SEO ranks #2 with 40% CTR. Only 20% of PPC clicks incremental.", 2, -1, 370, 296, "DECREASE_BID", 65),
  buildAlert("Clearance Tools & Equipment", "Shopping - Clearance", "CANNIBALISATION", "low",
    "SEO ranks #4. ~30% of PPC clicks incremental.", 4, 0, 284, 199, "DECREASE_BID", 55),

  // SEO_DROP
  buildAlert("Phoenix Contact Terminal Blocks", "Shopping - Brand", "SEO_DROP", "high",
    "SEO rank fell 8 positions (11→19). 45,600 vol keyword losing organic visibility fast.", 19, 8, 1558, 1300, "INCREASE_BID", 95),
  buildAlert("ABB Contactors", "Shopping - Brand", "SEO_DROP", "high",
    "SEO rank fell 7 positions (14→21). Now off page 2.", 21, 7, 1092, 950, "INCREASE_BID", 90),
  buildAlert("Panel Mount Fuse Holders", "Shopping - Specialist", "SEO_DROP", "medium",
    "SEO rank fell 6 positions (10→16). Approaching page 2.", 16, 6, 402, 340, "INCREASE_BID", 68),
  buildAlert("Reduced Connectors", "Shopping - Clearance", "SEO_DROP", "medium",
    "SEO rank fell 6 positions (12→18). Losing visibility on clearance terms.", 18, 6, 236, 190, "INCREASE_BID", 55),

  // COVERAGE_GAP
  buildAlert("DIN Rail Power Supplies", "Shopping - Generic", "COVERAGE_GAP", "high",
    "No PPC and SEO rank #32. 17,000 vol — est. £107/wk revenue missed.", 32, 6, 0, 107, "ACTIVATE_PPC", 72),
  buildAlert("Terminal Blocks", "Shopping - Generic", "COVERAGE_GAP", "high",
    "No PPC and SEO rank #38. 18,600 vol — est. £117/wk revenue missed.", 38, 8, 0, 117, "ACTIVATE_PPC", 70),
  buildAlert("ATEX Rated Equipment", "Shopping - Specialist", "COVERAGE_GAP", "low",
    "No PPC and SEO rank #42. 5,400 vol — small but specialist opportunity.", 42, 7, 0, 34, "ACTIVATE_PPC", 30),
].sort((a, b) => b.priorityScore - a.priorityScore);

// ─── Budget reallocation ─────────────────────────────────────────────────────
export const reallocation: ReallocationItem[] = [
  // Savings (from cannibalised)
  { adGroupName: "Siemens PLCs", campaignName: "Shopping - Brand", direction: "save", amount: 1027, reason: "SEO #2 — 80% non-incremental clicks" },
  { adGroupName: "Raspberry Pi Kits", campaignName: "Shopping - Generic", direction: "save", amount: 956, reason: "SEO #2, 28.5% CTR — 80% non-incremental" },
  { adGroupName: "Fluke Multimeters", campaignName: "Shopping - Brand", direction: "save", amount: 854, reason: "SEO #3 — 80% non-incremental clicks" },
  { adGroupName: "Schneider Electric MCBs", campaignName: "Shopping - Brand", direction: "save", amount: 658, reason: "SEO #3 — 80% non-incremental clicks" },
  { adGroupName: "TE Connectivity Connectors", campaignName: "Shopping - Brand", direction: "save", amount: 626, reason: "SEO #4 — 70% non-incremental clicks" },
  { adGroupName: "ESD Protection Equipment", campaignName: "Shopping - Specialist", direction: "save", amount: 535, reason: "SEO #1, 60% CTR — pause PPC" },
  { adGroupName: "IP67 Rated Connectors", campaignName: "Shopping - Specialist", direction: "save", amount: 520, reason: "SEO #1, 48% CTR — pause PPC" },
  { adGroupName: "Cable Ties", campaignName: "Shopping - Generic", direction: "save", amount: 403, reason: "SEO #3 — 80% non-incremental clicks" },
  { adGroupName: "Electronic Components Sale", campaignName: "Shopping - Clearance", direction: "save", amount: 365, reason: "SEO #2 — 80% non-incremental clicks" },
  { adGroupName: "Thermal Paste & Compounds", campaignName: "Shopping - Specialist", direction: "save", amount: 296, reason: "SEO #2 — 80% non-incremental clicks" },
  { adGroupName: "Clearance Tools & Equipment", campaignName: "Shopping - Clearance", direction: "save", amount: 199, reason: "SEO #4 — 70% non-incremental clicks" },
  // Investments (into gaps / drops)
  { adGroupName: "Phoenix Contact Terminal Blocks", campaignName: "Shopping - Brand", direction: "invest", amount: 650, reason: "SEO dropped 8 positions — cover with Shopping ads" },
  { adGroupName: "ABB Contactors", campaignName: "Shopping - Brand", direction: "invest", amount: 500, reason: "SEO dropped off page 2 — increase bids" },
  { adGroupName: "DIN Rail Power Supplies", campaignName: "Shopping - Generic", direction: "invest", amount: 400, reason: "No PPC, no SEO — 17,000 vol gap" },
  { adGroupName: "Terminal Blocks", campaignName: "Shopping - Generic", direction: "invest", amount: 350, reason: "No PPC, SEO rank #38 — 18,600 vol gap" },
  { adGroupName: "Panel Mount Fuse Holders", campaignName: "Shopping - Specialist", direction: "invest", amount: 200, reason: "SEO rank falling — boost PPC to cover" },
  { adGroupName: "ATEX Rated Equipment", campaignName: "Shopping - Specialist", direction: "invest", amount: 120, reason: "No coverage at all — test budget" },
];

// ─── Keyword data (SA360 schema) ─────────────────────────────────────────────
export const keywordRows: KeywordRow[] = [
  // Siemens PLCs
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Brand", adGroupName: "Siemens PLCs", keyword: "siemens plc", matchType: "Broad", clicks: 245, cost: 808, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Brand", adGroupName: "Siemens PLCs", keyword: "siemens s7 1200", matchType: "Broad", clicks: 144, cost: 476, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Brand", adGroupName: "Siemens PLCs", keyword: "siemens logo plc", matchType: "Phrase", clicks: 0, cost: 0, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Brand", adGroupName: "Siemens PLCs", keyword: "siemens plc training", matchType: "Negative Broad", clicks: 0, cost: 0, ldts: LDTS, isNegative: true },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Brand", adGroupName: "Siemens PLCs", keyword: "siemens plc programming software", matchType: "Negative Exact", clicks: 0, cost: 0, ldts: LDTS, isNegative: true },

  // Fluke Multimeters
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Brand", adGroupName: "Fluke Multimeters", keyword: "fluke multimeter", matchType: "Broad", clicks: 218, cost: 654, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Brand", adGroupName: "Fluke Multimeters", keyword: "fluke 117", matchType: "Broad", clicks: 138, cost: 414, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Brand", adGroupName: "Fluke Multimeters", keyword: "fluke calibration", matchType: "Negative Phrase", clicks: 0, cost: 0, ldts: LDTS, isNegative: true },

  // Phoenix Contact
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Brand", adGroupName: "Phoenix Contact Terminal Blocks", keyword: "phoenix contact terminal blocks", matchType: "Broad", clicks: 290, cost: 1015, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Brand", adGroupName: "Phoenix Contact Terminal Blocks", keyword: "phoenix contact uk", matchType: "Broad", clicks: 155, cost: 543, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Brand", adGroupName: "Phoenix Contact Terminal Blocks", keyword: "phoenix contact catalogue", matchType: "Negative Exact", clicks: 0, cost: 0, ldts: LDTS, isNegative: true },

  // Cable Ties
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Generic", adGroupName: "Cable Ties", keyword: "cable ties", matchType: "Broad", clicks: 140, cost: 336, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Generic", adGroupName: "Cable Ties", keyword: "nylon cable ties", matchType: "Phrase", clicks: 70, cost: 168, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Generic", adGroupName: "Cable Ties", keyword: "cable tie gun", matchType: "Negative Broad", clicks: 0, cost: 0, ldts: LDTS, isNegative: true },

  // Raspberry Pi
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Generic", adGroupName: "Raspberry Pi Kits", keyword: "raspberry pi 5", matchType: "Broad", clicks: 310, cost: 775, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Generic", adGroupName: "Raspberry Pi Kits", keyword: "raspberry pi starter kit", matchType: "Broad", clicks: 168, cost: 420, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Generic", adGroupName: "Raspberry Pi Kits", keyword: "raspberry pi projects", matchType: "Negative Phrase", clicks: 0, cost: 0, ldts: LDTS, isNegative: true },

  // ESD Protection
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Specialist", adGroupName: "ESD Protection Equipment", keyword: "esd wrist strap", matchType: "Broad", clicks: 128, cost: 384, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Specialist", adGroupName: "ESD Protection Equipment", keyword: "anti static mat", matchType: "Broad", clicks: 70, cost: 210, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Specialist", adGroupName: "ESD Protection Equipment", keyword: "esd training", matchType: "Negative Exact", clicks: 0, cost: 0, ldts: LDTS, isNegative: true },

  // Electronic Components Sale
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Clearance", adGroupName: "Electronic Components Sale", keyword: "electronic components sale", matchType: "Broad", clicks: 175, cost: 298, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Clearance", adGroupName: "Electronic Components Sale", keyword: "cheap electronic components uk", matchType: "Broad", clicks: 93, cost: 158, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Clearance", adGroupName: "Electronic Components Sale", keyword: "free electronic components", matchType: "Negative Exact", clicks: 0, cost: 0, ldts: LDTS, isNegative: true },

  // IP67 Connectors
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Specialist", adGroupName: "IP67 Rated Connectors", keyword: "ip67 connector", matchType: "Broad", clicks: 105, cost: 368, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Specialist", adGroupName: "IP67 Rated Connectors", keyword: "waterproof circular connector", matchType: "Phrase", clicks: 60, cost: 210, ldts: LDTS, isNegative: false },
  { date: DATE, accountName: ACCOUNT, campaignName: "Shopping - Specialist", adGroupName: "IP67 Rated Connectors", keyword: "ip67 meaning", matchType: "Negative Exact", clicks: 0, cost: 0, ldts: LDTS, isNegative: true },
];

// ─── Trends ──────────────────────────────────────────────────────────────────
export const trendData: Record<string, TrendPoint[]> = {
  "Siemens PLCs": [
    { week: "W1", seoRank: 5, ppcCost: 1050, ppcClicks: 320, seoClicks: 1520 },
    { week: "W2", seoRank: 5, ppcCost: 1075, ppcClicks: 328, seoClicks: 1540 },
    { week: "W3", seoRank: 4, ppcCost: 1100, ppcClicks: 336, seoClicks: 1720 },
    { week: "W4", seoRank: 4, ppcCost: 1130, ppcClicks: 345, seoClicks: 1750 },
    { week: "W5", seoRank: 3, ppcCost: 1160, ppcClicks: 354, seoClicks: 1880 },
    { week: "W6", seoRank: 3, ppcCost: 1190, ppcClicks: 363, seoClicks: 1920 },
    { week: "W7", seoRank: 3, ppcCost: 1210, ppcClicks: 370, seoClicks: 1960 },
    { week: "W8", seoRank: 2, ppcCost: 1240, ppcClicks: 378, seoClicks: 2100 },
    { week: "W9", seoRank: 2, ppcCost: 1255, ppcClicks: 382, seoClicks: 2140 },
    { week: "W10", seoRank: 2, ppcCost: 1268, ppcClicks: 386, seoClicks: 2180 },
    { week: "W11", seoRank: 2, ppcCost: 1276, ppcClicks: 388, seoClicks: 2210 },
    { week: "W12", seoRank: 2, ppcCost: 1284, ppcClicks: 389, seoClicks: 2240 },
  ],
  "Phoenix Contact Terminal Blocks": [
    { week: "W1", seoRank: 8, ppcCost: 1280, ppcClicks: 370, seoClicks: 1340 },
    { week: "W2", seoRank: 9, ppcCost: 1310, ppcClicks: 378, seoClicks: 1180 },
    { week: "W3", seoRank: 10, ppcCost: 1340, ppcClicks: 387, seoClicks: 1040 },
    { week: "W4", seoRank: 11, ppcCost: 1370, ppcClicks: 396, seoClicks: 910 },
    { week: "W5", seoRank: 12, ppcCost: 1400, ppcClicks: 405, seoClicks: 780 },
    { week: "W6", seoRank: 13, ppcCost: 1420, ppcClicks: 410, seoClicks: 720 },
    { week: "W7", seoRank: 14, ppcCost: 1445, ppcClicks: 417, seoClicks: 650 },
    { week: "W8", seoRank: 15, ppcCost: 1470, ppcClicks: 425, seoClicks: 580 },
    { week: "W9", seoRank: 16, ppcCost: 1495, ppcClicks: 432, seoClicks: 520 },
    { week: "W10", seoRank: 17, ppcCost: 1520, ppcClicks: 438, seoClicks: 470 },
    { week: "W11", seoRank: 18, ppcCost: 1540, ppcClicks: 442, seoClicks: 435 },
    { week: "W12", seoRank: 19, ppcCost: 1558, ppcClicks: 445, seoClicks: 410 },
  ],
  "DIN Rail Power Supplies": [
    { week: "W1", seoRank: 18, ppcCost: 0, ppcClicks: 0, seoClicks: 395 },
    { week: "W2", seoRank: 19, ppcCost: 0, ppcClicks: 0, seoClicks: 365 },
    { week: "W3", seoRank: 20, ppcCost: 0, ppcClicks: 0, seoClicks: 310 },
    { week: "W4", seoRank: 22, ppcCost: 0, ppcClicks: 0, seoClicks: 240 },
    { week: "W5", seoRank: 24, ppcCost: 0, ppcClicks: 0, seoClicks: 190 },
    { week: "W6", seoRank: 25, ppcCost: 0, ppcClicks: 0, seoClicks: 172 },
    { week: "W7", seoRank: 27, ppcCost: 0, ppcClicks: 0, seoClicks: 142 },
    { week: "W8", seoRank: 28, ppcCost: 0, ppcClicks: 0, seoClicks: 115 },
    { week: "W9", seoRank: 29, ppcCost: 0, ppcClicks: 0, seoClicks: 88 },
    { week: "W10", seoRank: 30, ppcCost: 0, ppcClicks: 0, seoClicks: 72 },
    { week: "W11", seoRank: 31, ppcCost: 0, ppcClicks: 0, seoClicks: 58 },
    { week: "W12", seoRank: 32, ppcCost: 0, ppcClicks: 0, seoClicks: 52 },
  ],
};

// ─── Computed helpers ────────────────────────────────────────────────────────
export function getCannibalised() {
  return adGroups.filter((ag) => ag.status === "cannibalised");
}
export function getCoverageGaps() {
  return adGroups.filter((ag) => ag.status === "gap");
}
export function getSeoDrops() {
  return adGroups.filter((ag) => ag.status === "seo_drop");
}
export function getCampaigns(): string[] {
  return [...new Set(adGroups.map((ag) => ag.campaignName))];
}
export function getTotalWaste() {
  return adGroups.reduce((s, ag) => s + ag.estimatedWaste, 0);
}
export function getTotalSavings() {
  return reallocation.filter((r) => r.direction === "save").reduce((s, r) => s + r.amount, 0);
}
export function getTotalInvestment() {
  return reallocation.filter((r) => r.direction === "invest").reduce((s, r) => s + r.amount, 0);
}
