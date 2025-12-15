// DCF Valuation Calculation Utilities

/**
 * Calculate growth rate between two values
 */
export const calculateGrowthRate = (current, previous) => {
  if (!previous || previous === 0) return 0;
  return ((current - previous) / Math.abs(previous)) * 100;
};

/**
 * Calculate average growth rate from an array of values
 */
export const calculateAverageGrowth = (values) => {
  if (!values || values.length < 2) return 0;
  
  const growthRates = [];
  for (let i = 1; i < values.length; i++) {
    if (values[i - 1] && values[i - 1] !== 0) {
      growthRates.push(calculateGrowthRate(values[i], values[i - 1]));
    }
  }
  
  if (growthRates.length === 0) return 0;
  return growthRates.reduce((sum, rate) => sum + rate, 0) / growthRates.length;
};

/**
 * Calculate EBIT margin as percentage
 */
export const calculateEBITMargin = (ebit, revenue) => {
  if (!revenue || revenue === 0) return 0;
  return (ebit / revenue) * 100;
};

/**
 * Calculate sales/capital ratio
 */
export const calculateSalesCapitalRatio = (sales, investedCapital) => {
  if (!investedCapital || investedCapital === 0) return 0;
  return sales / investedCapital;
};

/**
 * Calculate Return on Invested Capital (ROIC)
 */
export const calculateROIC = (ebit, investedCapital, taxRate = 0.25) => {
  if (!investedCapital || investedCapital === 0) return 0;
  const nopat = ebit * (1 - taxRate);
  return (nopat / investedCapital) * 100;
};

/**
 * Calculate reinvestment rate
 */
export const calculateReinvestmentRate = (reinvestment, ebit, taxRate = 0.25) => {
  const nopat = ebit * (1 - taxRate);
  if (!nopat || nopat === 0) return 0;
  return (reinvestment / nopat) * 100;
};

/**
 * Project revenue for future years
 */
export const projectRevenue = (baseRevenue, growthRate, years) => {
  const projections = [];
  let currentRevenue = baseRevenue;
  
  for (let i = 0; i < years; i++) {
    currentRevenue = currentRevenue * (1 + growthRate / 100);
    projections.push(currentRevenue);
  }
  
  return projections;
};

/**
 * Calculate EBIT from revenue and margin
 */
export const calculateEBITFromMargin = (revenue, ebitMargin) => {
  return revenue * (ebitMargin / 100);
};

/**
 * Calculate EBIT after tax (NOPAT)
 */
export const calculateNOPAT = (ebit, taxRate) => {
  return ebit * (1 - taxRate / 100);
};

/**
 * Calculate reinvestment based on sales/capital ratio and revenue growth
 */
export const calculateReinvestment = (revenueChange, salesCapitalRatio) => {
  if (!salesCapitalRatio || salesCapitalRatio === 0) return 0;
  return revenueChange / salesCapitalRatio;
};

/**
 * Calculate Free Cash Flow (FCF)
 */
export const calculateFCF = (nopat, reinvestment) => {
  return nopat - reinvestment;
};

/**
 * Calculate discount factor for a given year
 */
export const calculateDiscountFactor = (costOfCapital, year) => {
  return Math.pow(1 + costOfCapital / 100, year);
};

/**
 * Calculate Present Value
 */
export const calculatePresentValue = (fcf, discountFactor) => {
  return fcf / discountFactor;
};

/**
 * Calculate Terminal Value using Gordon Growth Model
 */
export const calculateTerminalValue = (terminalFCF, costOfCapital, terminalGrowthRate) => {
  if (costOfCapital <= terminalGrowthRate) {
    throw new Error('Cost of capital must be greater than terminal growth rate');
  }
  return terminalFCF / ((costOfCapital - terminalGrowthRate) / 100);
};

/**
 * Calculate Enterprise Value
 */
export const calculateEnterpriseValue = (pvOfFCFs, pvOfTerminalValue) => {
  return pvOfFCFs + pvOfTerminalValue;
};

/**
 * Calculate Equity Value
 */
export const calculateEquityValue = (enterpriseValue, cash, debt, minorityInterest = 0, investments = 0) => {
  return enterpriseValue + cash + investments - debt - minorityInterest;
};

/**
 * Calculate Per Share Value
 */
export const calculatePerShareValue = (equityValue, sharesOutstanding) => {
  if (!sharesOutstanding || sharesOutstanding === 0) return 0;
  return equityValue / sharesOutstanding;
};

/**
 * Calculate Margin of Safety
 */
export const calculateMarginOfSafety = (fairValue, currentPrice) => {
  if (!currentPrice || currentPrice === 0) return 0;
  return ((fairValue - currentPrice) / currentPrice) * 100;
};

/**
 * Calculate Cost of Equity (CAPM)
 */
export const calculateCostOfEquity = (riskFreeRate, beta, marketRiskPremium) => {
  return riskFreeRate + (beta * marketRiskPremium);
};

/**
 * Calculate Cost of Debt
 */
export const calculateCostOfDebt = (interestExpense, debt, taxRate) => {
  if (!debt || debt === 0) return 0;
  const interestRate = (interestExpense / debt) * 100;
  return interestRate * (1 - taxRate / 100);
};

/**
 * Calculate WACC (Weighted Average Cost of Capital)
 */
export const calculateWACC = (equityValue, debt, costOfEquity, costOfDebt) => {
  const totalValue = equityValue + debt;
  if (totalValue === 0) return costOfEquity;
  
  const equityWeight = equityValue / totalValue;
  const debtWeight = debt / totalValue;
  
  return (equityWeight * costOfEquity) + (debtWeight * costOfDebt);
};

/**
 * Generate complete DCF projections
 */
export const generateDCFProjections = (params) => {
  const {
    // Historical data
    baseRevenue,
    baseEBIT,
    baseInvestedCapital,
    
    // Assumptions
    revenueGrowthRate,
    ebitMargin,
    salesCapitalRatio,
    costOfCapital,
    terminalGrowthRate,
    taxRate,
    projectionYears = 10,
    
    // Capital structure
    cash = 0,
    debt = 0,
    investments = 0,
    minorityInterest = 0,
    sharesOutstanding,
    currentPrice = 0
  } = params;

  const projections = [];
  let previousRevenue = baseRevenue;
  let cumulativeInvestedCapital = baseInvestedCapital;

  // Project each year
  for (let year = 1; year <= projectionYears; year++) {
    // Calculate revenue
    const revenue = previousRevenue * (1 + revenueGrowthRate / 100);
    const revenueChange = revenue - previousRevenue;
    
    // Calculate EBIT
    const ebit = calculateEBITFromMargin(revenue, ebitMargin);
    
    // Calculate NOPAT (EBIT after tax)
    const nopat = calculateNOPAT(ebit, taxRate);
    
    // Calculate Reinvestment
    const reinvestment = calculateReinvestment(revenueChange, salesCapitalRatio);
    
    // Update invested capital
    cumulativeInvestedCapital += reinvestment;
    
    // Calculate FCF
    const fcf = calculateFCF(nopat, reinvestment);
    
    // Calculate discount factor and PV
    const discountFactor = calculateDiscountFactor(costOfCapital, year);
    const pv = calculatePresentValue(fcf, discountFactor);
    
    // Calculate metrics
    const roic = calculateROIC(ebit, cumulativeInvestedCapital, taxRate / 100);
    const reinvestmentRate = calculateReinvestmentRate(reinvestment, ebit, taxRate / 100);
    
    projections.push({
      year,
      revenue,
      ebit,
      ebitMargin: calculateEBITMargin(ebit, revenue),
      nopat,
      reinvestment,
      investedCapital: cumulativeInvestedCapital,
      fcf,
      discountFactor,
      pv,
      roic,
      reinvestmentRate
    });
    
    previousRevenue = revenue;
  }

  // Calculate Terminal Value
  const lastProjection = projections[projections.length - 1];
  const terminalFCF = lastProjection.fcf * (1 + terminalGrowthRate / 100);
  const terminalValue = calculateTerminalValue(terminalFCF, costOfCapital, terminalGrowthRate);
  const pvTerminalValue = calculatePresentValue(terminalValue, lastProjection.discountFactor);

  // Sum PV of FCFs
  const sumPVFCF = projections.reduce((sum, p) => sum + p.pv, 0);

  // Calculate Enterprise Value
  const enterpriseValue = calculateEnterpriseValue(sumPVFCF, pvTerminalValue);

  // Calculate Equity Value
  const equityValue = calculateEquityValue(
    enterpriseValue,
    cash,
    debt,
    minorityInterest,
    investments
  );

  // Calculate Per Share Value
  const fairValuePerShare = calculatePerShareValue(equityValue, sharesOutstanding);

  // Calculate Margin of Safety
  const marginOfSafety = calculateMarginOfSafety(fairValuePerShare, currentPrice);

  return {
    projections,
    terminalValue,
    terminalFCF,
    pvTerminalValue,
    sumPVFCF,
    enterpriseValue,
    equityValue,
    fairValuePerShare,
    marginOfSafety,
    assumptions: {
      revenueGrowthRate,
      ebitMargin,
      salesCapitalRatio,
      costOfCapital,
      terminalGrowthRate,
      taxRate,
      projectionYears
    },
    capitalStructure: {
      cash,
      debt,
      investments,
      minorityInterest,
      sharesOutstanding,
      currentPrice
    }
  };
};

/**
 * Extract financial data from company statements
 */
export const extractFinancialData = (companyData, year) => {
  const findMetric = (name) => {
    return companyData.financialData?.find(m => 
      m.name?.toLowerCase().includes(name.toLowerCase())
    );
  };

  const getValue = (metric, yearKey) => {
    if (!metric || !metric.values) return 0;
    const value = metric.values[yearKey];
    return parseFloat(value) || 0;
  };

  // Extract key metrics
  const revenue = findMetric('revenue') || findMetric('sales');
  const ebit = findMetric('ebit') || findMetric('earnings before interest and tax');
  const investedCapital = findMetric('invested capital');
  const cash = findMetric('cash');
  const debt = findMetric('debt') || findMetric('interest bearing borrowings');
  const taxRate = findMetric('tax rate');
  const sharesOutstanding = findMetric('issued shares') || findMetric('shares outstanding');
  const minorityInterest = findMetric('minority interest');
  const investments = findMetric('investments');

  return {
    revenue: getValue(revenue, year),
    ebit: getValue(ebit, year),
    investedCapital: getValue(investedCapital, year),
    cash: getValue(cash, year),
    debt: getValue(debt, year),
    taxRate: getValue(taxRate, year),
    sharesOutstanding: getValue(sharesOutstanding, year),
    minorityInterest: getValue(minorityInterest, year),
    investments: getValue(investments, year),
    // Store metrics for accessing other years
    revenueMetric: revenue,
    ebitMetric: ebit,
    investedCapitalMetric: investedCapital
  };
};

/**
 * Calculate historical metrics for analysis
 */
export const calculateHistoricalMetrics = (companyData, years) => {
  const metrics = {
    revenues: [],
    ebits: [],
    margins: [],
    growthRates: [],
    investedCapitals: [],
    roics: []
  };

  const revenueMetric = companyData.financialData?.find(m => 
    m.name?.toLowerCase().includes('revenue')
  );
  const ebitMetric = companyData.financialData?.find(m => 
    m.name?.toLowerCase().includes('ebit')
  );
  const investedCapitalMetric = companyData.financialData?.find(m => 
    m.name?.toLowerCase().includes('invested capital')
  );
  const taxRateMetric = companyData.financialData?.find(m => 
    m.name?.toLowerCase().includes('tax rate')
  );

  years.forEach((year, idx) => {
    const revenue = parseFloat(revenueMetric?.values?.[year]) || 0;
    const ebit = parseFloat(ebitMetric?.values?.[year]) || 0;
    const investedCapital = parseFloat(investedCapitalMetric?.values?.[year]) || 0;
    const taxRate = parseFloat(taxRateMetric?.values?.[year]) || 25;

    metrics.revenues.push(revenue);
    metrics.ebits.push(ebit);
    metrics.margins.push(calculateEBITMargin(ebit, revenue));
    metrics.investedCapitals.push(investedCapital);
    
    if (investedCapital !== 0) {
      metrics.roics.push(calculateROIC(ebit, investedCapital, taxRate / 100));
    }

    if (idx > 0) {
      const prevRevenue = parseFloat(revenueMetric?.values?.[years[idx - 1]]) || 0;
      metrics.growthRates.push(calculateGrowthRate(revenue, prevRevenue));
    }
  });

  return {
    ...metrics,
    avgRevenueGrowth: calculateAverageGrowth(metrics.revenues),
    avgEBITMargin: metrics.margins.length > 0 
      ? metrics.margins.reduce((sum, m) => sum + m, 0) / metrics.margins.length 
      : 0,
    avgROIC: metrics.roics.length > 0 
      ? metrics.roics.reduce((sum, r) => sum + r, 0) / metrics.roics.length 
      : 0
  };
};

export default {
  calculateGrowthRate,
  calculateAverageGrowth,
  calculateEBITMargin,
  calculateSalesCapitalRatio,
  calculateROIC,
  calculateReinvestmentRate,
  projectRevenue,
  calculateEBITFromMargin,
  calculateNOPAT,
  calculateReinvestment,
  calculateFCF,
  calculateDiscountFactor,
  calculatePresentValue,
  calculateTerminalValue,
  calculateEnterpriseValue,
  calculateEquityValue,
  calculatePerShareValue,
  calculateMarginOfSafety,
  calculateCostOfEquity,
  calculateCostOfDebt,
  calculateWACC,
  generateDCFProjections,
  extractFinancialData,
  calculateHistoricalMetrics
};

