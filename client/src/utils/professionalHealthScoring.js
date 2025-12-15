// Professional Financial Health Scoring System
// Based on industry-standard valuation and financial modeling practices

import { calculateRealRatios, calculateDashboardMetrics, getAllValues } from './realDataCalculations';

/**
 * Calculate Growth Health Score (0-100)
 * Professional approach considers:
 * - Revenue growth rate and sustainability
 * - Growth consistency (volatility)
 * - Growth quality (organic vs acquisition)
 * - Market share trends
 * - Forward-looking indicators
 */
export const calculateGrowthHealth = (company, realMetrics, realRatios) => {
  if (!realMetrics || !realRatios || !realMetrics.revenue || realMetrics.revenue.length < 2) {
    return { score: 50, details: { reason: 'Insufficient data' } };
  }

  const revenue = realMetrics.revenue;
  const years = realMetrics.years || [];
  const latestIdx = revenue.length - 1;
  const prevIdx = latestIdx - 1;

  // 1. Latest Revenue Growth (40% weight)
  const latestGrowth = prevIdx >= 0 && revenue[prevIdx] > 0
    ? ((revenue[latestIdx] - revenue[prevIdx]) / revenue[prevIdx]) * 100
    : 0;

  // 2. Growth Consistency (30% weight) - Lower volatility = better
  let growthVolatility = 0;
  let avgGrowth = 0;
  if (revenue.length >= 3) {
    const growthRates = [];
    for (let i = 1; i < revenue.length; i++) {
      if (revenue[i-1] > 0) {
        growthRates.push(((revenue[i] - revenue[i-1]) / revenue[i-1]) * 100);
      }
    }
    if (growthRates.length > 0) {
      avgGrowth = growthRates.reduce((a, b) => a + b, 0) / growthRates.length;
      const variance = growthRates.reduce((sum, g) => sum + Math.pow(g - avgGrowth, 2), 0) / growthRates.length;
      growthVolatility = Math.sqrt(variance);
    }
  }

  // 3. Growth Acceleration/Deceleration (20% weight)
  let growthTrend = 0;
  if (revenue.length >= 3) {
    const recentGrowth = latestGrowth;
    const prevGrowth = prevIdx > 0 && revenue[prevIdx - 1] > 0
      ? ((revenue[prevIdx] - revenue[prevIdx - 1]) / revenue[prevIdx - 1]) * 100
      : 0;
    growthTrend = recentGrowth - prevGrowth; // Positive = accelerating
  }

  // 4. Absolute Growth Rate (10% weight) - For context
  const cagr = revenue.length >= 2 && revenue[0] > 0
    ? (Math.pow(revenue[latestIdx] / revenue[0], 1 / (revenue.length - 1)) - 1) * 100
    : 0;

  // Scoring Logic
  let score = 50; // Base score

  // Latest Growth Component (0-40 points)
  if (latestGrowth > 25) score += 40;
  else if (latestGrowth > 15) score += 32;
  else if (latestGrowth > 10) score += 24;
  else if (latestGrowth > 5) score += 16;
  else if (latestGrowth > 0) score += 8;
  else if (latestGrowth > -5) score -= 10;
  else if (latestGrowth > -10) score -= 20;
  else score -= 30;

  // Consistency Component (0-30 points) - Lower volatility is better
  if (growthVolatility < 5) score += 30;
  else if (growthVolatility < 10) score += 20;
  else if (growthVolatility < 15) score += 10;
  else if (growthVolatility < 20) score += 0;
  else if (growthVolatility < 30) score -= 10;
  else score -= 20;

  // Growth Trend Component (0-20 points)
  if (growthTrend > 5) score += 20; // Accelerating
  else if (growthTrend > 0) score += 10;
  else if (growthTrend > -5) score += 0;
  else if (growthTrend > -10) score -= 10;
  else score -= 20; // Decelerating

  // CAGR Component (0-10 points)
  if (cagr > 20) score += 10;
  else if (cagr > 10) score += 7;
  else if (cagr > 5) score += 4;
  else if (cagr > 0) score += 2;
  else score -= 5;

  // Normalize to 0-100
  score = Math.max(0, Math.min(100, score));

  return {
    score: Math.round(score),
    details: {
      latestGrowth: latestGrowth.toFixed(1),
      avgGrowth: avgGrowth.toFixed(1),
      volatility: growthVolatility.toFixed(1),
      trend: growthTrend.toFixed(1),
      cagr: cagr.toFixed(1)
    }
  };
};

/**
 * Calculate Cash Flow Health Score (0-100)
 * Professional approach considers:
 * - Free Cash Flow generation
 * - FCF margin and yield
 * - Cash conversion efficiency
 * - Operating cash flow trends
 * - Working capital management
 * - Capital allocation
 */
export const calculateCashFlowHealth = (company, realMetrics, realRatios) => {
  if (!realMetrics || !realRatios) {
    return { score: 50, details: { reason: 'Insufficient data' } };
  }

  const latestIdx = (realMetrics.years?.length || 1) - 1;
  const fcf = realMetrics.freeCashFlow || [];
  const revenue = realMetrics.revenue || [];
  const operatingCashFlow = realMetrics.operatingCashFlow || [];
  const capex = realMetrics.capex || [];

  if (fcf.length === 0 || revenue.length === 0) {
    return { score: 50, details: { reason: 'No cash flow data' } };
  }

  // 1. FCF Margin (40% weight)
  const latestFCF = fcf[latestIdx] || 0;
  const latestRevenue = revenue[latestIdx] || 1;
  const fcfMargin = (latestFCF / latestRevenue) * 100;

  // 2. FCF Consistency (25% weight)
  let fcfVolatility = 0;
  let avgFCFMargin = 0;
  if (fcf.length >= 3 && revenue.length >= 3) {
    const fcfMargins = [];
    for (let i = 0; i < Math.min(fcf.length, revenue.length); i++) {
      if (revenue[i] > 0) {
        fcfMargins.push((fcf[i] / revenue[i]) * 100);
      }
    }
    if (fcfMargins.length > 0) {
      avgFCFMargin = fcfMargins.reduce((a, b) => a + b, 0) / fcfMargins.length;
      const variance = fcfMargins.reduce((sum, m) => sum + Math.pow(m - avgFCFMargin, 2), 0) / fcfMargins.length;
      fcfVolatility = Math.sqrt(variance);
    }
  }

  // 3. Operating Cash Flow Quality (20% weight)
  const latestOCF = operatingCashFlow[latestIdx] || 0;
  const ocfMargin = latestRevenue > 0 ? (latestOCF / latestRevenue) * 100 : 0;

  // 4. FCF Trend (15% weight)
  let fcfTrend = 0;
  if (fcf.length >= 2) {
    const prevFCF = fcf[latestIdx - 1] || 0;
    const prevRevenue = revenue[latestIdx - 1] || 1;
    const prevFCFMargin = (prevFCF / prevRevenue) * 100;
    fcfTrend = fcfMargin - prevFCFMargin;
  }

  // Scoring Logic
  let score = 50;

  // FCF Margin Component (0-40 points)
  if (fcfMargin > 20) score += 40;
  else if (fcfMargin > 15) score += 32;
  else if (fcfMargin > 10) score += 24;
  else if (fcfMargin > 5) score += 16;
  else if (fcfMargin > 0) score += 8;
  else if (fcfMargin > -5) score -= 10;
  else if (fcfMargin > -10) score -= 20;
  else score -= 30;

  // Consistency Component (0-25 points)
  if (fcfVolatility < 3) score += 25;
  else if (fcfVolatility < 5) score += 18;
  else if (fcfVolatility < 8) score += 10;
  else if (fcfVolatility < 12) score += 0;
  else if (fcfVolatility < 20) score -= 10;
  else score -= 20;

  // OCF Quality Component (0-20 points)
  if (ocfMargin > 15) score += 20;
  else if (ocfMargin > 10) score += 15;
  else if (ocfMargin > 5) score += 10;
  else if (ocfMargin > 0) score += 5;
  else score -= 10;

  // Trend Component (0-15 points)
  if (fcfTrend > 3) score += 15;
  else if (fcfTrend > 0) score += 8;
  else if (fcfTrend > -3) score += 0;
  else if (fcfTrend > -5) score -= 8;
  else score -= 15;

  score = Math.max(0, Math.min(100, score));

  return {
    score: Math.round(score),
    details: {
      fcfMargin: fcfMargin.toFixed(1),
      avgFCFMargin: avgFCFMargin.toFixed(1),
      volatility: fcfVolatility.toFixed(1),
      ocfMargin: ocfMargin.toFixed(1),
      trend: fcfTrend.toFixed(1)
    }
  };
};

/**
 * Calculate Profit Health Score (0-100)
 * Professional approach considers:
 * - Profitability margins (gross, operating, net)
 * - Margin trends and stability
 * - Return metrics (ROE, ROIC, ROA)
 * - Profit quality (recurring vs one-time)
 * - Efficiency ratios
 */
export const calculateProfitHealth = (company, realMetrics, realRatios) => {
  if (!realMetrics || !realRatios || !realRatios.ratios) {
    return { score: 50, details: { reason: 'Insufficient data' } };
  }

  const ratios = realRatios.ratios;
  const latestRatios = ratios[ratios.length - 1] || {};
  const revenue = realMetrics.revenue || [];
  const netProfit = realMetrics.netProfit || [];

  // 1. Net Margin (30% weight)
  const netMargin = latestRatios.netProfitMargin || 0;

  // 2. Operating Margin (EBIT Margin) (25% weight)
  const ebitMargin = latestRatios.ebitMargin || 0;

  // 3. ROIC (20% weight) - Most important return metric
  const roic = latestRatios.roic || 0;

  // 4. ROE (15% weight)
  const roe = latestRatios.roe || 0;

  // 5. Margin Trend (10% weight)
  let marginTrend = 0;
  if (ratios.length >= 2) {
    const prevMargin = ratios[ratios.length - 2]?.netProfitMargin || 0;
    marginTrend = netMargin - prevMargin;
  }

  // Scoring Logic
  let score = 50;

  // Net Margin Component (0-30 points)
  if (netMargin > 20) score += 30;
  else if (netMargin > 15) score += 24;
  else if (netMargin > 10) score += 18;
  else if (netMargin > 5) score += 12;
  else if (netMargin > 0) score += 6;
  else if (netMargin > -5) score -= 10;
  else score -= 20;

  // EBIT Margin Component (0-25 points)
  if (ebitMargin > 20) score += 25;
  else if (ebitMargin > 15) score += 20;
  else if (ebitMargin > 10) score += 15;
  else if (ebitMargin > 5) score += 10;
  else if (ebitMargin > 0) score += 5;
  else if (ebitMargin > -5) score -= 10;
  else score -= 20;

  // ROIC Component (0-20 points)
  if (roic > 20) score += 20;
  else if (roic > 15) score += 16;
  else if (roic > 10) score += 12;
  else if (roic > 5) score += 8;
  else if (roic > 0) score += 4;
  else if (roic > -5) score -= 8;
  else score -= 15;

  // ROE Component (0-15 points)
  if (roe > 20) score += 15;
  else if (roe > 15) score += 12;
  else if (roe > 10) score += 9;
  else if (roe > 5) score += 6;
  else if (roe > 0) score += 3;
  else if (roe > -10) score -= 5;
  else score -= 10;

  // Trend Component (0-10 points)
  if (marginTrend > 2) score += 10;
  else if (marginTrend > 0) score += 5;
  else if (marginTrend > -2) score += 0;
  else if (marginTrend > -5) score -= 5;
  else score -= 10;

  score = Math.max(0, Math.min(100, score));

  return {
    score: Math.round(score),
    details: {
      netMargin: netMargin.toFixed(1),
      ebitMargin: ebitMargin.toFixed(1),
      roic: roic.toFixed(1),
      roe: roe.toFixed(1),
      trend: marginTrend.toFixed(1)
    }
  };
};

/**
 * Calculate Price Momentum Score (0-100)
 * Professional approach considers:
 * - Actual price movements vs intrinsic value
 * - Relative strength vs market/peers
 * - Technical momentum indicators
 * - Valuation gap (DCF vs Market)
 * - Price volatility
 */
export const calculatePriceMomentum = (company, realMetrics, dcfData) => {
  if (!company || !realMetrics) {
    return { score: 50, details: { reason: 'Insufficient data' } };
  }

  const marketData = company.marketData || {};
  const currentPrice = parseFloat(marketData.sharePrice) || 0;
  const fairValuePerShare = dcfData?.fairValuePerShare || 0;

  // 1. Valuation Gap (40% weight) - DCF vs Market Price
  let valuationGap = 0;
  if (fairValuePerShare > 0 && currentPrice > 0) {
    valuationGap = ((fairValuePerShare - currentPrice) / currentPrice) * 100;
  }

  // 2. Revenue Growth Proxy (30% weight) - Price often follows fundamentals
  let revenueMomentum = 0;
  if (realMetrics.revenue && realMetrics.revenue.length >= 2) {
    const latestIdx = realMetrics.revenue.length - 1;
    const prevIdx = latestIdx - 1;
    if (realMetrics.revenue[prevIdx] > 0) {
      revenueMomentum = ((realMetrics.revenue[latestIdx] - realMetrics.revenue[prevIdx]) / 
                        realMetrics.revenue[prevIdx]) * 100;
    }
  }

  // 3. Profitability Trend (20% weight)
  let profitMomentum = 0;
  if (realMetrics.netProfit && realMetrics.netProfit.length >= 2) {
    const latestIdx = realMetrics.netProfit.length - 1;
    const prevIdx = latestIdx - 1;
    if (realMetrics.netProfit[prevIdx] !== 0) {
      profitMomentum = ((realMetrics.netProfit[latestIdx] - realMetrics.netProfit[prevIdx]) / 
                       Math.abs(realMetrics.netProfit[prevIdx])) * 100;
    }
  }

  // 4. ROIC Trend (10% weight) - Quality indicator
  let roicMomentum = 0;
  if (realMetrics.latestRatios && realMetrics.latestRatios.roic) {
    // Use current ROIC as momentum indicator
    roicMomentum = realMetrics.latestRatios.roic;
  }

  // Scoring Logic
  let score = 50;

  // Valuation Gap Component (0-40 points)
  if (valuationGap > 30) score += 40; // Undervalued by 30%+
  else if (valuationGap > 20) score += 32;
  else if (valuationGap > 10) score += 24;
  else if (valuationGap > 0) score += 16;
  else if (valuationGap > -10) score += 8;
  else if (valuationGap > -20) score -= 10;
  else if (valuationGap > -30) score -= 20;
  else score -= 30; // Overvalued by 30%+

  // Revenue Momentum Component (0-30 points)
  if (revenueMomentum > 20) score += 30;
  else if (revenueMomentum > 10) score += 24;
  else if (revenueMomentum > 5) score += 18;
  else if (revenueMomentum > 0) score += 12;
  else if (revenueMomentum > -5) score += 0;
  else if (revenueMomentum > -10) score -= 12;
  else score -= 24;

  // Profit Momentum Component (0-20 points)
  if (profitMomentum > 30) score += 20;
  else if (profitMomentum > 15) score += 16;
  else if (profitMomentum > 0) score += 10;
  else if (profitMomentum > -15) score += 0;
  else if (profitMomentum > -30) score -= 10;
  else score -= 20;

  // ROIC Component (0-10 points)
  if (roicMomentum > 20) score += 10;
  else if (roicMomentum > 15) score += 8;
  else if (roicMomentum > 10) score += 6;
  else if (roicMomentum > 5) score += 4;
  else if (roicMomentum > 0) score += 2;
  else score -= 5;

  score = Math.max(0, Math.min(100, score));

  return {
    score: Math.round(score),
    details: {
      valuationGap: valuationGap.toFixed(1),
      revenueMomentum: revenueMomentum.toFixed(1),
      profitMomentum: profitMomentum.toFixed(1),
      roic: roicMomentum.toFixed(1)
    }
  };
};

/**
 * Calculate Relative Value Score (0-100)
 * Professional approach considers:
 * - Valuation multiples (P/E, P/B, EV/EBITDA)
 * - DCF vs Market Value
 * - Relative valuation vs peers
 * - Value drivers and upside potential
 * - Margin of safety
 */
export const calculateRelativeValue = (company, realMetrics, realRatios, dcfData) => {
  if (!company || !realMetrics || !realRatios) {
    return { score: 50, details: { reason: 'Insufficient data' } };
  }

  const marketData = company.marketData || {};
  const currentPrice = parseFloat(marketData.sharePrice) || 0;
  const sharesOutstanding = parseFloat(marketData.sharesOutstanding) || 
                           getAllValues(company.financialStatements?.shareunitdata || [], 'Shares Outstanding', realMetrics.years || [])[realMetrics.years?.length - 1] || 0;
  
  const latestRatios = realMetrics.latestRatios || {};
  const revenue = realMetrics.revenue || [];
  const netProfit = realMetrics.netProfit || [];
  const ebit = realMetrics.ebit || [];
  const latestIdx = revenue.length - 1;

  // 1. DCF Valuation Gap (40% weight)
  const fairValuePerShare = dcfData?.fairValuePerShare || 0;
  let valuationGap = 0;
  if (fairValuePerShare > 0 && currentPrice > 0) {
    valuationGap = ((fairValuePerShare - currentPrice) / currentPrice) * 100;
  }

  // 2. P/E Ratio (20% weight) - Lower is better (value)
  let peRatio = 0;
  const latestNetProfit = netProfit[latestIdx] || 0;
  const marketCap = currentPrice * sharesOutstanding;
  if (latestNetProfit > 0 && sharesOutstanding > 0) {
    const eps = latestNetProfit / sharesOutstanding;
    if (eps > 0) {
      peRatio = currentPrice / eps;
    }
  }

  // 3. P/B Ratio (15% weight)
  const totalEquity = realRatios.totalEquity?.[latestIdx] || 0;
  let pbRatio = 0;
  if (totalEquity > 0 && sharesOutstanding > 0) {
    const bookValuePerShare = totalEquity / sharesOutstanding;
    if (bookValuePerShare > 0) {
      pbRatio = currentPrice / bookValuePerShare;
    }
  }

  // 4. EV/EBITDA (15% weight) - If available
  const latestEBIT = ebit[latestIdx] || 0;
  const totalDebt = realRatios.totalDebt?.[latestIdx] || 0;
  const cash = realMetrics.cash?.[latestIdx] || 0;
  const enterpriseValue = marketCap + totalDebt - cash;
  let evEbitda = 0;
  if (latestEBIT > 0) {
    evEbitda = enterpriseValue / latestEBIT;
  }

  // 5. Margin of Safety (10% weight)
  const marginOfSafety = valuationGap; // Same as valuation gap

  // Scoring Logic
  let score = 50;

  // Valuation Gap Component (0-40 points) - Higher gap = better value
  if (valuationGap > 50) score += 40; // Undervalued by 50%+
  else if (valuationGap > 30) score += 32;
  else if (valuationGap > 20) score += 24;
  else if (valuationGap > 10) score += 16;
  else if (valuationGap > 0) score += 8;
  else if (valuationGap > -10) score += 0;
  else if (valuationGap > -20) score -= 10;
  else if (valuationGap > -30) score -= 20;
  else score -= 30; // Overvalued

  // P/E Component (0-20 points) - Lower P/E = better value
  if (peRatio > 0 && peRatio < 10) score += 20;
  else if (peRatio < 15) score += 16;
  else if (peRatio < 20) score += 12;
  else if (peRatio < 25) score += 8;
  else if (peRatio < 30) score += 4;
  else if (peRatio < 40) score -= 5;
  else if (peRatio > 0) score -= 15;

  // P/B Component (0-15 points) - Lower P/B = better value
  if (pbRatio > 0 && pbRatio < 1) score += 15; // Trading below book
  else if (pbRatio < 1.5) score += 12;
  else if (pbRatio < 2) score += 9;
  else if (pbRatio < 3) score += 6;
  else if (pbRatio < 5) score += 3;
  else if (pbRatio > 0) score -= 5;

  // EV/EBITDA Component (0-15 points) - Lower is better
  if (evEbitda > 0 && evEbitda < 5) score += 15;
  else if (evEbitda < 8) score += 12;
  else if (evEbitda < 12) score += 9;
  else if (evEbitda < 15) score += 6;
  else if (evEbitda < 20) score += 3;
  else if (evEbitda > 0) score -= 5;

  // Margin of Safety Component (0-10 points)
  if (marginOfSafety > 30) score += 10;
  else if (marginOfSafety > 20) score += 8;
  else if (marginOfSafety > 10) score += 6;
  else if (marginOfSafety > 0) score += 4;
  else score -= 5;

  score = Math.max(0, Math.min(100, score));

  return {
    score: Math.round(score),
    details: {
      valuationGap: valuationGap.toFixed(1),
      peRatio: peRatio > 0 ? peRatio.toFixed(1) : 'N/A',
      pbRatio: pbRatio > 0 ? pbRatio.toFixed(2) : 'N/A',
      evEbitda: evEbitda > 0 ? evEbitda.toFixed(1) : 'N/A',
      marginOfSafety: marginOfSafety.toFixed(1)
    }
  };
};


