// Real Data Extraction and Calculation Utilities

// Extract latest value from financial data
export const getLatestValue = (data, metricName, years) => {
  if (!data || !years || years.length === 0) return 0;

  const normalizedName = metricName.toLowerCase();
  
  let row = data.find(r => r.name?.toLowerCase() === normalizedName);
  if (!row) {
    row = data.find(r => r.name?.toLowerCase().includes(normalizedName));
  }
  
  if (!row || !row.values) return 0;
  
  const latestYear = years[years.length - 1];
  
  if (Array.isArray(row.values)) {
    const yearIndex = years.findIndex(y => y === latestYear);
    const fallbackIndex = row.values.length - 1;
    const value = row.values[yearIndex >= 0 ? yearIndex : fallbackIndex];
    return parseFloat(value) || 0;
  }
  
  if (typeof row.values === 'object') {
    const normalizedKey = latestYear?.toString?.().replace(/[^\d]/g, '');
    let value = row.values[latestYear];
    
    if (value === undefined && normalizedKey) {
      const matchedKey = Object.keys(row.values).find(key => 
        key?.toString?.().replace(/[^\d]/g, '') === normalizedKey
      );
      if (matchedKey) {
        value = row.values[matchedKey];
      }
    }
    
    return parseFloat(value) || 0;
  }
  
  return 0;
};

// Extract all values for a metric across years
export const getAllValues = (data, metricName, years) => {
  if (!data || !years) return [];
  
  // Try exact match first
  let row = data.find(r => r.name?.toLowerCase() === metricName.toLowerCase());
  
  // Fall back to includes match
  if (!row) {
    row = data.find(r => r.name?.toLowerCase().includes(metricName.toLowerCase()));
  }
  
  if (!row || !row.values) return years.map(() => 0);
  
  // Handle both array and object value formats
  if (Array.isArray(row.values)) {
    return years.map((year, idx) => parseFloat(row.values[idx]) || 0);
  } else {
    return years.map(year => parseFloat(row.values[year]) || 0);
  }
};

// Calculate ratios from real financial statements
export const calculateRealRatios = (company) => {
  if (!company || !company.financialStatements) return null;
  
  const statements = company.financialStatements;
  const years = company.years || [];
  
  if (years.length === 0) return null;
  
  const incomeStatement = statements.incomestatement || [];
  const balanceSheet = statements.balancesheet || [];
  const cashFlow = statements.cashflow || [];
  const shareUnitData = statements.shareunitdata || [];
  
  // Extract key metrics
  const revenue = getAllValues(incomeStatement, 'revenue', years);
  const cogs = getAllValues(incomeStatement, 'cost of sales', years);
  const grossProfit = getAllValues(incomeStatement, 'gross profit', years);
  const operatingProfit = getAllValues(incomeStatement, 'operating profit', years);
  const ebit = operatingProfit; // EBIT = Operating Profit from Financial Statements
  const netProfit = getAllValues(incomeStatement, 'profit for the year', years) ||
                    getAllValues(incomeStatement, 'net profit', years);
  
  const totalAssets = getAllValues(balanceSheet, 'total assets', years);
  const currentAssets = getAllValues(balanceSheet, 'total current assets', years);
  const currentLiabilities = getAllValues(balanceSheet, 'total current liabilities', years) ||
                             getAllValues(balanceSheet, 'current liabilities', years);
  const totalEquity = getAllValues(balanceSheet, 'total equity', years) ||
                      getAllValues(balanceSheet, 'equity', years);
  
  // Calculate total debt from multiple sources
  // Try Capital section first (most accurate)
  const capitalSection = company.financialStatements.capital || [];
  let totalDebt = getAllValues(capitalSection, 'Debt', years);
  
  if (totalDebt.every(v => v === 0)) {
    // Try Balance Sheet Total Debt row
    totalDebt = getAllValues(balanceSheet, 'total debt', years);
    
    // If still no debt, calculate from components
    if (totalDebt.every(v => v === 0)) {
      const shortTermDebt = getAllValues(balanceSheet, 'short term debt', years);
      const interestBearingBorrowings = getAllValues(balanceSheet, 'interest bearing borrowings', years);
      
      totalDebt = years.map((year, idx) => {
        const shortTerm = shortTermDebt[idx] || 0;
        const longTerm = interestBearingBorrowings[idx] || 0;
        return shortTerm + longTerm;
      });
      
      console.log('📊 Calculated Total Debt from components:', totalDebt);
    } else {
      console.log('✅ Using Total Debt from Balance Sheet');
    }
  } else {
    console.log('✅ Using Total Debt from Capital section:', totalDebt);
  }
  
  const ppe = getAllValues(balanceSheet, 'ppe', years);
  const cash = getAllValues(balanceSheet, 'cash and equivalents', years) ||
               getAllValues(balanceSheet, 'cash', years);

  const sharePriceDollars = getAllValues(shareUnitData, 'share price', years);
  const sharePriceCents = getAllValues(shareUnitData, 'share price (cents)', years);
  let sharePrices = sharePriceDollars.some(v => v && v !== 0)
    ? sharePriceDollars
    : sharePriceCents.map(v => (parseFloat(v) || 0) / 100);
  sharePrices = sharePrices.map(value => parseFloat(value) || 0);
  
  const operatingCashFlow = getAllValues(cashFlow, 'net cashflow from operating', years) ||
                           getAllValues(cashFlow, 'cash from operations', years);
  const capex = getAllValues(cashFlow, 'purchase of ppe', years) ||
               getAllValues(cashFlow, 'cap ex', years);
  
  // Calculate ratios for each year
  const ratios = years.map((year, idx) => {
    const rev = revenue[idx];
    const np = netProfit[idx];
    const ebitVal = ebit[idx];
    const assets = totalAssets[idx];
    const equity = totalEquity[idx];
    const currAssets = currentAssets[idx];
    const currLiab = currentLiabilities[idx];
    const debt = totalDebt[idx];
    const gp = grossProfit[idx] || (rev - cogs[idx]);
    const opCash = operatingCashFlow[idx];
    const cx = capex[idx];
    
    const leverageRatios = {
      debtToEquity: equity > 0 ? debt / equity : 0,
      debtToAssets: assets > 0 ? debt / assets : 0,
      equityRatio: assets > 0 ? equity / assets : 0
    };
    
    // Log leverage ratios for debugging
    if (idx === years.length - 1) {
      console.log(`📊 Latest Leverage Ratios (${year}):`, {
        debt,
        equity,
        assets,
        debtToEquity: leverageRatios.debtToEquity,
        debtToAssets: leverageRatios.debtToAssets,
        equityRatio: leverageRatios.equityRatio
      });
    }
    
    const prevRevenue = idx > 0 ? revenue[idx - 1] : null;
    const revenueGrowth = prevRevenue && prevRevenue !== 0
      ? ((rev - prevRevenue) / prevRevenue) * 100
      : 0;

    return {
      year,
      // Profitability
      roe: equity > 0 ? (np / equity) * 100 : 0,
      roic: (equity + debt) > 0 ? (ebitVal * 0.7 / (equity + debt)) * 100 : 0, // Simplified ROIC
      grossMargin: rev > 0 ? (gp / rev) * 100 : 0,
      ebitMargin: rev > 0 ? (ebitVal / rev) * 100 : 0,
      netProfitMargin: rev > 0 ? (np / rev) * 100 : 0,
      roa: assets > 0 ? (np / assets) * 100 : 0,
      growthRate: revenueGrowth,
      
      // Liquidity
      currentRatio: currLiab > 0 ? currAssets / currLiab : 0,
      quickRatio: currLiab > 0 ? ((currAssets - (cogs[idx] * 60 / 365)) / currLiab) : 0, // Quick approx
      cashRatio: currLiab > 0 ? cash[idx] / currLiab : 0,
      
      // Leverage
      ...leverageRatios,
      
      // Efficiency
      assetTurnover: assets > 0 ? rev / assets : 0,
      
      // Cash Flow
      freeCashFlow: opCash - Math.abs(cx),
      fcfYield: rev > 0 && (opCash - Math.abs(cx)) > 0 ? ((opCash - Math.abs(cx)) / rev) * 100 : 0
    };
  });
  
  const calculateTsr = (periodYears) => {
    if (!sharePrices || sharePrices.length < periodYears + 1) return null;
    const latest = sharePrices[sharePrices.length - 1];
    const past = sharePrices[sharePrices.length - 1 - periodYears];
    if (!latest || !past || past === 0) return null;
    return ((latest - past) / past) * 100;
  };

  const tsr = {
    oneYear: calculateTsr(1),
    threeYear: calculateTsr(3),
    fiveYear: calculateTsr(5)
  };

  return {
    years,
    ratios,
    latestRatios: ratios[ratios.length - 1] || {},
    // Raw data
    revenue,
    netProfit,
    ebit,
    totalAssets,
    totalEquity,
    currentAssets,
    currentLiabilities,
    cash,
    totalDebt,
    operatingCashFlow,
    capex,
    sharePrices,
    tsr
  };
};

// Calculate real DCF from company data
export const calculateRealDCF = (company, companyData = null) => {
  if (!company || !company.financialStatements) return null;
  
  const statements = company.financialStatements;
  const years = company.years || [];
  
  if (years.length === 0) return null;
  
  // Use passed companyData or the company itself
  const marketData = companyData || company;
  
  console.log('📊 DCF Calculation - Historical Years from Financial Statements:', years);
  
  const incomeStatement = statements.incomestatement || [];
  const balanceSheet = statements.balancesheet || [];
  
  // Get latest year data
  const latestYear = years[years.length - 1];
  console.log('📊 Latest Historical Year:', latestYear);
  
  const latestRevenue = getLatestValue(incomeStatement, 'revenue', years);
  const latestEBIT = getLatestValue(incomeStatement, 'operating profit', years); // EBIT = Operating Profit
  const latestEquity = getLatestValue(balanceSheet, 'total equity', years);
  
  // Try to get debt from Capital section first
  const capitalSection = statements.capital || [];
  let latestDebt = getLatestValue(capitalSection, 'debt', years);
  
  // If not in Capital section, try Balance Sheet or calculate from components
  if (latestDebt === 0) {
    latestDebt = getLatestValue(balanceSheet, 'total debt', years);
    
    if (latestDebt === 0) {
      const shortTerm = getLatestValue(balanceSheet, 'short term debt', years);
      const longTerm = getLatestValue(balanceSheet, 'interest bearing borrowings', years);
      latestDebt = shortTerm + longTerm;
      console.log('📊 Calculated latest debt from components:', { shortTerm, longTerm, total: latestDebt });
    }
  }
  
  const latestCash = getLatestValue(balanceSheet, 'cash and equivalents', years) ||
                     getLatestValue(balanceSheet, 'cash', years);
  
  // Get shares outstanding
  const shareData = statements.shareunitdata || [];
  let sharesOutstanding = getLatestValue(shareData, 'issued shares', years) ||
                          getLatestValue(shareData, 'shares outstanding', years) ||
                          1550000000; // Default
  sharesOutstanding = ensureNumber(sharesOutstanding, 1550000000);
  if (sharesOutstanding <= 0) {
    sharesOutstanding = 1550000000;
  }
  
  // Calculate EBIT margin
  const ebitMargin = latestRevenue > 0 ? (latestEBIT / latestRevenue) : 0.25;
  
  // Get historical data for calculations
  const cashFlow = statements.cashflow || [];
  const historicalDepreciation = getAllValues(incomeStatement, 'Depreciation', years);
  const historicalCapex = getAllValues(cashFlow, 'Capital expenditure', years);
  const historicalPPE = getAllValues(balanceSheet, 'PPE', years);
  
  // Calculate average depreciation rate (as % of PPE)
  const latestPPE = historicalPPE[historicalPPE.length - 1] || 0;
  const latestDepreciation = Math.abs(historicalDepreciation[historicalDepreciation.length - 1] || 0);
  const depreciationRate = latestPPE > 0 ? latestDepreciation / latestPPE : 0.10;
  
  // Calculate average capex rate (as % of revenue)
  const latestCapex = Math.abs(historicalCapex[historicalCapex.length - 1] || 0);
  const capexRate = latestRevenue > 0 ? latestCapex / latestRevenue : 0.08;
  
  // Try to get assumptions from localStorage (from Financial Forecasting page)
  let assumptions = {
    revenueGrowth: 5.0,
    terminalGrowth: 3.0,
    wacc: 10.0,
    taxRate: 30.0
  };
  
  // Try to get saved assumptions from localStorage
  try {
    const savedAssumptions = localStorage.getItem(`financialForecastAssumptions_${company.id}`);
    if (savedAssumptions) {
      const parsed = JSON.parse(savedAssumptions);
      if (parsed.revenueGrowth) assumptions.revenueGrowth = parseFloat(parsed.revenueGrowth) || 5.0;
      if (parsed.effectiveTaxRate) assumptions.taxRate = parseFloat(parsed.effectiveTaxRate) || 30.0;
    }
  } catch (e) {
    console.log('Using default assumptions');
  }
  
  // Calculate tax rate from actual data if available
  const latestTax = Math.abs(getLatestValue(incomeStatement, 'Tax', years) || 0);
  const latestEBT = getLatestValue(incomeStatement, 'Earnings before tax', years) || latestEBIT;
  if (latestEBT > 0 && latestTax > 0) {
    assumptions.taxRate = (latestTax / latestEBT) * 100;
  }
  
  console.log('📊 DCF Assumptions (Initial):', assumptions);
  console.log('📊 Base Data:', { latestRevenue, latestEBIT, ebitMargin: ebitMargin * 100, depreciationRate: depreciationRate * 100, capexRate: capexRate * 100 });
  
  // ===== CALCULATE WACC BEFORE PROJECTIONS (So we can use it in discounting) =====
  
  // Step 1: Calculate Total Capital (V = E + D)
  const E = latestEquity; // Market Value of Equity (using book value as proxy)
  const D = latestDebt;   // Market Value of Debt
  const V = E + D;        // Total Capital
  
  // Step 2: Calculate Weights
  const equityWeight = V > 0 ? E / V : 0.95; // E/V
  const debtWeight = V > 0 ? D / V : 0.05;   // D/V
  
  // Step 3: Calculate Cost of Debt (Rd)
  const interestExpense = Math.abs(getLatestValue(incomeStatement, 'Finance costs', years) || 
                                   getLatestValue(incomeStatement, 'Interest expense', years) || 0);
  const Rd = D > 0 ? (interestExpense / D) * 100 : 10.0; // Cost of Debt (Rd)
  
  // Step 4: Get Corporate Tax Rate (Tc)
  const Tc = assumptions.taxRate / 100; // Convert to decimal
  
  // Step 5: Calculate Cost of Equity using CAPM (Re = rf + β × (rm - rf))
  const rf = 18.0;  // Risk-free rate (from your document)
  const beta = 1.0; // Beta coefficient (from your document)
  const rm = 15.0;  // Market return (from your document)
  const marketRiskPremium = rm - rf; // rm - rf (will be negative: 15% - 18% = -3%)
  const Re = rf + (beta * marketRiskPremium); // Cost of Equity (CAPM)
  
  // Step 6: Calculate WACC = (E/V) × Re + (D/V) × Rd × (1 - Tc)
  const calculatedWACC = (equityWeight * Re) + (debtWeight * Rd * (1 - Tc));
  
  console.log('📊 WACC Calculation (Standard Formula):');
  console.log('  ====================================');
  console.log('  E (Equity):', E.toLocaleString());
  console.log('  D (Debt):', D.toLocaleString());
  console.log('  V (Total Capital):', V.toLocaleString());
  console.log('  E/V (Equity Weight):', (equityWeight * 100).toFixed(1) + '%');
  console.log('  D/V (Debt Weight):', (debtWeight * 100).toFixed(1) + '%');
  console.log('  ====================================');
  console.log('  CAPM: Re = rf + β × (rm - rf)');
  console.log('  rf (Risk-free Rate):', rf.toFixed(1) + '%');
  console.log('  β (Beta):', beta.toFixed(2));
  console.log('  rm (Market Return):', rm.toFixed(1) + '%');
  console.log('  rm - rf (Market Risk Premium):', marketRiskPremium.toFixed(1) + '%');
  console.log('  Re (Cost of Equity):', Re.toFixed(2) + '%');
  console.log('  ====================================');
  console.log('  Rd (Cost of Debt):', Rd.toFixed(2) + '%');
  console.log('  Tc (Tax Rate):', (Tc * 100).toFixed(1) + '%');
  console.log('  Rd × (1 - Tc) (After-tax Cost of Debt):', (Rd * (1 - Tc)).toFixed(2) + '%');
  console.log('  ====================================');
  console.log('  WACC = (E/V) × Re + (D/V) × Rd × (1 - Tc)');
  console.log('  WACC =', (equityWeight * 100).toFixed(1) + '% ×', Re.toFixed(2) + '% +', (debtWeight * 100).toFixed(1) + '% ×', Rd.toFixed(2) + '% ×', ((1 - Tc) * 100).toFixed(1) + '%');
  console.log('  CALCULATED WACC:', calculatedWACC.toFixed(2) + '%');
  console.log('  ====================================');
  
  // Use calculated WACC in assumptions for DCF projections
  assumptions.wacc = calculatedWACC;
  
  console.log('📊 Using WACC for Discounting:', assumptions.wacc.toFixed(2) + '%');
  
  // Get Invested Capital from Capital section for ROIC-based approach (capitalSection already declared above)
  const historicalInvestedCapital = getAllValues(capitalSection, 'Invested capital', years);
  const latestInvestedCapital = historicalInvestedCapital[historicalInvestedCapital.length - 1] || 
                                 (latestEquity + latestDebt - latestCash); // Fallback calculation
  
  // Calculate Sales-to-Capital ratio
  let salesToCapital = latestInvestedCapital > 0 ? (latestRevenue / latestInvestedCapital) : 1.5;
  salesToCapital = ensureNumber(salesToCapital, 1.5);
  if (salesToCapital <= 0) {
    salesToCapital = 1.5;
  }
  
  console.log('📊 Capital Efficiency Metrics:');
  console.log('  Invested Capital:', latestInvestedCapital.toLocaleString());
  console.log('  Sales-to-Capital Ratio:', salesToCapital.toFixed(2));
  
  // Project 10 years into the future (as shown in your spreadsheet)
  const projections = [];
  let currentRevenue = latestRevenue;
  let previousRevenue = latestRevenue;
  let currentInvestedCapital = latestInvestedCapital;
  
  // Parse latest year to ensure it's a number
  const latestYearNum = parseInt(latestYear) || 2020;
  console.log('📊 Starting 10-year projections from year:', latestYearNum);
  
  for (let i = 1; i <= 10; i++) {
    // Project revenue
    const growthMultiplier = 1 + (assumptions.revenueGrowth / 100);
    const safeGrowthMultiplier = Math.abs(growthMultiplier) < 0.0001 ? 1.0001 : growthMultiplier;
    currentRevenue = previousRevenue * safeGrowthMultiplier;
    
    // Calculate EBIT
    const projEBIT = currentRevenue * ebitMargin;
    
    // Calculate NOPAT = EBIT × (1 - Tax Rate)
    const nopat = projEBIT * (1 - Tc);
    
    // Calculate Reinvestment = Revenue Growth × (1 / Sales-to-Capital)
    const revenueGrowthAmount = currentRevenue - previousRevenue;
    const reinvestment = salesToCapital > 0 ? (revenueGrowthAmount / salesToCapital) : 0;
    
    // Update Invested Capital
    currentInvestedCapital += reinvestment;
    
    // Calculate ROIC = NOPAT / Invested Capital
    const roic = currentInvestedCapital > 0 ? (nopat / currentInvestedCapital) * 100 : 0;
    
    // Calculate reinvestment rate
    const reinvestmentRate = nopat > 0 ? (reinvestment / nopat) * 100 : 0;
    
    // Calculate FCF = NOPAT - Reinvestment
    const fcf = nopat - reinvestment;
    
    // Discount factor (cumulative)
    const discountBase = 1 + (assumptions.wacc / 100);
    const safeDiscountBase = Math.abs(discountBase) < 0.0001 ? 1.0001 : discountBase;
    const discountFactor = Math.pow(safeDiscountBase, i);
    const pv = discountFactor !== 0 ? (fcf / discountFactor) : 0;
    
    const projectionYear = latestYearNum + i;
    
    projections.push({
      year: projectionYear,
      revenue: currentRevenue,
      ebit: projEBIT,
      nopat,
      reinvestment,
      fcf,
      discountFactor,
      pv,
      investedCapital: currentInvestedCapital,
      roic,
      reinvestmentRate,
      salesGrowth: assumptions.revenueGrowth,
      // Also include traditional DCF components for compatibility
      depreciation: currentRevenue * depreciationRate,
      totalCapex: currentRevenue * capexRate,
      capex: currentRevenue * capexRate,
      deltaNWC: revenueGrowthAmount * 0.05,
      maintenanceCapex: (currentRevenue * capexRate) * 0.6,
      growthCapex: (currentRevenue * capexRate) * 0.4
    });
    
    previousRevenue = currentRevenue;
  }
  
  console.log('✅ 10-Year DCF Projections:', projections.map(p => `FY${p.year}: FCF=$${(p.fcf/1000000).toFixed(2)}M, ROIC=${p.roic.toFixed(1)}%`));
  
  // Terminal Value Calculation (Perpetuity Growth Method)
  const finalFCF = ensureNumber(projections[projections.length - 1].fcf, 0);
  const finalNOPAT = ensureNumber(projections[projections.length - 1].nopat, 0);
  const terminalGrowthRate = assumptions.terminalGrowth / 100;
  const waccDecimal = assumptions.wacc / 100;
  
  // Terminal Reinvestment Rate = g / ROIC (for perpetuity)
  const terminalROIC = ensureNumber(projections[projections.length - 1].roic, 0) / 100;
  const terminalReinvestmentRate = terminalROIC > 0 ? terminalGrowthRate / terminalROIC : 0.50;
  const terminalReinvestment = finalNOPAT * terminalReinvestmentRate;
  const terminalFCF = finalNOPAT - terminalReinvestment;
  
  // Terminal Value = Terminal FCF / (WACC - g)
  const denominator = waccDecimal - terminalGrowthRate;
  const safeDenominator = Math.abs(denominator) < 0.0001 ? (denominator >= 0 ? 0.01 : -0.01) : denominator;
  
  // Ensure terminal value is reasonable - if denominator is negative or too small, use alternative calculation
  let terminalValue = 0;
  if (safeDenominator > 0.001 && terminalFCF > 0) {
    terminalValue = terminalFCF / safeDenominator;
  } else if (terminalFCF > 0) {
    // Fallback: use a conservative multiple of final FCF if WACC calculation is problematic
    terminalValue = terminalFCF * 10; // 10x multiple as fallback
  } else {
    // If terminal FCF is negative, terminal value should be minimal
    terminalValue = 0;
  }
  
  const pvDiscountBase = Math.abs(1 + waccDecimal) < 0.0001 ? 1.0001 : (1 + waccDecimal);
  const pvTerminalValue = terminalValue / Math.pow(pvDiscountBase, 10);
  
  console.log('📊 Terminal Value Calculation:');
  console.log('  Terminal NOPAT:', terminalFCF.toLocaleString());
  console.log('  Terminal Growth Rate:', (terminalGrowthRate * 100).toFixed(1) + '%');
  console.log('  Terminal ROIC:', (terminalROIC * 100).toFixed(1) + '%');
  console.log('  Terminal Reinvestment Rate:', (terminalReinvestmentRate * 100).toFixed(1) + '%');
  console.log('  Terminal Value:', terminalValue.toLocaleString());
  console.log('  PV of Terminal Value:', pvTerminalValue.toLocaleString());
  
  // Sum of PV of FCFs
  const sumPVFCF = projections.reduce((sum, p) => sum + ensureNumber(p.pv, 0), 0);
  
  // Operating Assets Value = Sum of PV FCF + PV Terminal Value
  // Ensure we don't get extreme negative values - if both are negative, cap at zero
  let operatingAssetsValue = sumPVFCF + ensureNumber(pvTerminalValue, 0);
  
  // If operating assets are extremely negative, it might indicate calculation issues
  // Cap at a minimum reasonable value (0 or slightly negative for distressed companies)
  if (operatingAssetsValue < -1000000000) { // Less than -$1B suggests calculation error
    console.warn('⚠️ Operating Assets Value is extremely negative, may indicate data quality issues');
    // For very negative values, use a more conservative estimate
    operatingAssetsValue = Math.max(operatingAssetsValue, sumPVFCF); // At least use the FCF sum
  }
  
  console.log('📊 Operating Assets Value:');
  console.log('  Sum of PV of FCFs (10 years):', sumPVFCF.toLocaleString());
  console.log('  PV of Terminal Value:', pvTerminalValue.toLocaleString());
  console.log('  Total Operating Assets Value:', operatingAssetsValue.toLocaleString());
  
  // Adjustments to get Equity Value (as shown in your spreadsheet)
  const excessCash = ensureNumber(latestCash, 0); // Cash and equivalents
  const investments = ensureNumber(getLatestValue(balanceSheet, 'Investments', years), 0); // Non-operating investments
  const interestBearingDebt = ensureNumber(latestDebt, 0); // Total debt
  const minorityInterest = ensureNumber(
    getLatestValue(balanceSheet, 'Minority interest', years) || 
    getLatestValue(balanceSheet, 'Non-controlling interest', years),
    0
  );
  
  // Enterprise Value = Operating Assets Value
  const enterpriseValue = ensureNumber(operatingAssetsValue, 0);
  
  // Equity Value = Enterprise Value + Excess Cash + Investments - Debt - Minority Interest
  const equityValue = ensureNumber(enterpriseValue + excessCash + investments - interestBearingDebt - minorityInterest, 0);
  const fairValuePerShare = ensureNumber(equityValue / (sharesOutstanding || 1), 0);
  
  console.log('📊 Equity Value Bridge:');
  console.log('  Enterprise Value (Operating Assets):', enterpriseValue.toLocaleString());
  console.log('  + Excess Cash:', excessCash.toLocaleString());
  console.log('  + Investments:', investments.toLocaleString());
  console.log('  - Interest Bearing Debt:', interestBearingDebt.toLocaleString());
  console.log('  - Minority Interest:', minorityInterest.toLocaleString());
  console.log('  = Equity Value:', equityValue.toLocaleString());
  console.log('  / Shares Outstanding:', sharesOutstanding.toLocaleString());
  console.log('  = Fair Value Per Share:', fairValuePerShare.toFixed(2));
  
  // Calculate Margin of Safety (as shown in your spreadsheet)
  const currentPriceRaw = marketData?.marketData?.sharePrice 
    ? parseFloat(marketData.marketData.sharePrice)
    : 0;
  const currentPrice = ensureNumber(currentPriceRaw, 0);
  const marginOfSafety = currentPrice > 0 && fairValuePerShare > 0
    ? ((fairValuePerShare - currentPrice) / fairValuePerShare) * 100
    : 0;
  
  console.log('📊 Valuation Summary:');
  console.log('  Fair Value Per Share: $' + fairValuePerShare.toFixed(2));
  console.log('  Current Market Price: $' + currentPrice.toFixed(2));
  console.log('  Margin of Safety:', marginOfSafety.toFixed(1) + '%');
  
  console.log('✅ DCF Calculation Complete (ROIC-Based Approach):');
  console.log('  ==========================================');
  console.log('  Historical Years:', years.join(', '));
  console.log('  Projection Period: 10 years');
  console.log('  Projection Years:', projections.map(p => p.year).join(', '));
  console.log('  ==========================================');
  console.log('  OPERATING ASSETS VALUE:');
  console.log('    Sum of PV FCFs (10 years): $' + (sumPVFCF / 1000000).toFixed(2) + 'M');
  console.log('    PV of Terminal Value: $' + (pvTerminalValue / 1000000).toFixed(2) + 'M');
  console.log('    Total: $' + (operatingAssetsValue / 1000000).toFixed(2) + 'M');
  console.log('  ==========================================');
  console.log('  EQUITY VALUE BRIDGE:');
  console.log('    Operating Assets: $' + (enterpriseValue / 1000000).toFixed(2) + 'M');
  console.log('    + Excess Cash: $' + (excessCash / 1000000).toFixed(2) + 'M');
  console.log('    + Investments: $' + (investments / 1000000).toFixed(2) + 'M');
  console.log('    - Debt: $' + (interestBearingDebt / 1000000).toFixed(2) + 'M');
  console.log('    - Minority Interest: $' + (minorityInterest / 1000000).toFixed(2) + 'M');
  console.log('    = Equity Value: $' + (equityValue / 1000000).toFixed(2) + 'M');
  console.log('  ==========================================');
  console.log('  PER SHARE METRICS:');
  console.log('    Shares Outstanding:', (sharesOutstanding / 1000000).toFixed(2) + 'M');
  console.log('    Fair Value Per Share: $' + fairValuePerShare.toFixed(2));
  console.log('    Current Price: $' + currentPrice.toFixed(2));
  console.log('    Margin of Safety: ' + marginOfSafety.toFixed(1) + '%');
  console.log('  ==========================================');
  
  return {
    historicalYears: years, // Years from financial statements
    projections, // 10-year projections
    
    // Terminal Value Components
    terminalValue,
    pvTerminalValue,
    terminalFCF,
    terminalReinvestmentRate,
    
    // Valuation Components
    sumPVFCF,
    operatingAssetsValue,
    enterpriseValue,
    
    // Equity Value Bridge
    adjustments: {
      excessCash,
      investments,
      interestBearingDebt,
      minorityInterest
    },
    equityValue,
    fairValuePerShare,
    currentPrice,
    marginOfSafety,
    
    // Legacy fields for compatibility
    netDebt: interestBearingDebt - excessCash,
    sharesOutstanding,
    assumptions,
    waccComponents: {
      // Capital Structure
      E,  // Market Value of Equity
      D,  // Market Value of Debt
      V,  // Total Capital (E + D)
      equityWeight,  // E/V
      debtWeight,    // D/V
      
      // Cost of Equity (CAPM: Re = rf + β × (rm - rf))
      Re,            // Cost of Equity
      rf,            // Risk-free Rate
      beta,          // Beta Coefficient
      rm,            // Market Return
      marketRiskPremium, // rm - rf
      
      // Cost of Debt
      Rd,            // Pre-tax Cost of Debt
      Tc,            // Corporate Tax Rate
      afterTaxCostOfDebt: Rd * (1 - Tc), // Rd × (1 - Tc)
      interestExpense,
      
      // Final WACC
      calculatedWACC,
      
      // Legacy naming for compatibility
      costOfEquity: Re,
      costOfDebt: Rd,
      riskFreeRate: rf
    },
    baseData: {
      latestRevenue,
      latestEBIT,
      latestEquity,
      latestDebt,
      latestCash,
      ebitMargin,
      latestDepreciation,
      latestCapex,
      latestPPE,
      depreciationRate,
      capexRate,
      latestInvestedCapital,
      salesToCapital
    },
    
    // Scenario Analysis
    scenarios: {
      base: {
        fairValue: fairValuePerShare,
        enterpriseValue: enterpriseValue,
        assumptions: { ...assumptions }
      },
      bull: {
        fairValue: fairValuePerShare * 1.15, // 15% higher
        enterpriseValue: enterpriseValue * 1.15,
        assumptions: { ...assumptions, revenueGrowth: assumptions.revenueGrowth * 1.2 }
      },
      bear: {
        fairValue: fairValuePerShare * 0.85, // 15% lower
        enterpriseValue: enterpriseValue * 0.85,
        assumptions: { ...assumptions, revenueGrowth: assumptions.revenueGrowth * 0.8 }
      }
    }
  };
};

// Calculate growth rates from historical data
export const calculateGrowthRates = (values) => {
  if (!values || values.length < 2) return [];
  
  const growthRates = [];
  for (let i = 1; i < values.length; i++) {
    const prev = values[i - 1];
    const curr = values[i];
    if (prev && prev !== 0) {
      growthRates.push(((curr - prev) / prev) * 100);
    } else {
      growthRates.push(0);
    }
  }
  return growthRates;
};

// Calculate average growth rate
export const calculateAvgGrowth = (values) => {
  const growthRates = calculateGrowthRates(values);
  if (growthRates.length === 0) return 0;
  
  const sum = growthRates.reduce((a, b) => a + b, 0);
  return sum / growthRates.length;
};

// Format currency for display
export const formatCurrency = (value, decimals = 0) => {
  if (!value || isNaN(value)) return '-';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
};

// Format large numbers with B/M/K suffix
export const formatLargeNumber = (value) => {
  if (!value || isNaN(value)) return '-';
  const num = parseFloat(value);
  if (num >= 1000000000) return `$${(num / 1000000000).toFixed(2)}B`;
  if (num >= 1000000) return `$${(num / 1000000).toFixed(2)}M`;
  if (num >= 1000) return `$${(num / 1000).toFixed(2)}K`;
  return `$${num.toFixed(2)}`;
};

const ensureNumber = (value, fallback = 0) => {
  const num = typeof value === 'number' ? value : parseFloat(value);
  return Number.isFinite(num) ? num : fallback;
};

// Calculate financial metrics for dashboard
export const calculateDashboardMetrics = (company) => {
  if (!company || !company.financialStatements) return null;
  
  const statements = company.financialStatements;
  const years = company.years || [];
  
  if (years.length === 0) return null;
  
  const incomeStatement = statements.incomestatement || [];
  const balanceSheet = statements.balancesheet || [];
  const cashFlow = statements.cashflow || [];
  
  console.log('📊 calculateDashboardMetrics - Extracting data for years:', years);
  
  // Extract all key metrics
  const metrics = {
    years,
    // Income Statement
    revenue: getAllValues(incomeStatement, 'Revenue', years),
    grossProfit: getAllValues(incomeStatement, 'Gross Profit', years),
    ebit: getAllValues(incomeStatement, 'Operating profit', years), // EBIT = Operating Profit
    ebitda: getAllValues(incomeStatement, 'EBITDA', years),
    netProfit: getAllValues(incomeStatement, 'Profit for the year', years),
    depreciation: getAllValues(incomeStatement, 'Depreciation', years),
    tax: getAllValues(incomeStatement, 'Tax', years),
    interestExpense: getAllValues(incomeStatement, 'Finance costs', years),
    
    // Balance Sheet
    totalAssets: getAllValues(balanceSheet, 'Total Assets', years),
    nonCurrentAssets: getAllValues(balanceSheet, 'Total Non current Assets', years),
    currentAssets: getAllValues(balanceSheet, 'Total Current Assets', years),
    totalEquity: getAllValues(balanceSheet, 'Total Equity', years),
    totalLiabilities: getAllValues(balanceSheet, 'Total Liabilities', years),
    nonCurrentLiabilities: getAllValues(balanceSheet, 'Non current Liabilities', years),
    currentLiabilities: getAllValues(balanceSheet, 'Total Current Liabilities', years),
    cash: getAllValues(balanceSheet, 'Cash and equivalents', years),
    ppe: getAllValues(balanceSheet, 'PPE', years),
    intangibleAssets: getAllValues(balanceSheet, 'Intangible asset', years),
    inventory: getAllValues(balanceSheet, 'Inventories', years),
    receivables: getAllValues(balanceSheet, 'Trade and other receivables', years),
    payables: getAllValues(balanceSheet, 'Trade and other payables', years),
    
    // Cash Flow
    netCashflowOperating: getAllValues(cashFlow, 'Net cashflow from operating activities', years),
    capex: getAllValues(cashFlow, 'Capital expenditure', years),
    freeCashFlow: getAllValues(cashFlow, 'Free Cash Flow', years),
    
    // Debt breakdown
    shortTermDebt: getAllValues(balanceSheet, 'Short term debt', years),
    longTermDebt: getAllValues(balanceSheet, 'Interest bearing borrowings', years), // First occurrence (non-current)
    totalDebt: [], // Will calculate
  };
  
  // Try to get total debt from Capital section first (more accurate)
  const capitalSection = statements.capital || [];
  const debtFromCapital = getAllValues(capitalSection, 'Debt', years);
  
  if (debtFromCapital && debtFromCapital.some(v => v !== 0)) {
    console.log('✅ Using Total Debt from Capital section:', debtFromCapital);
    metrics.totalDebt = debtFromCapital;
  } else {
    // Calculate from components
    metrics.totalDebt = years.map((year, idx) => {
      const shortTerm = metrics.shortTermDebt[idx] || 0;
      const longTerm = metrics.longTermDebt[idx] || 0;
      const total = shortTerm + longTerm;
      return total;
    });
    console.log('📊 Calculated Total Debt from components:', metrics.totalDebt);
  }
  
  // If EBITDA not available, calculate it
  if (metrics.ebitda.every(v => v === 0)) {
    metrics.ebitda = years.map((year, idx) => {
      const ebitVal = metrics.ebit[idx] || 0;
      const dep = Math.abs(metrics.depreciation[idx] || 0);
      return ebitVal + dep;
    });
  }
  
  // Calculate ROIC for each year (EBIT / Invested Capital)
  // Try to get Invested Capital from Capital section (capitalSection already declared above)
  const investedCapital = getAllValues(capitalSection, 'Invested capital', years);
  
  metrics.roic = years.map((year, idx) => {
    const ebitVal = metrics.ebit[idx] || 0;
    const investedCap = investedCapital[idx] || 0;
    if (investedCap === 0) {
      // Fallback: Invested Capital ≈ Total Equity + Total Debt - Cash
      const equity = metrics.totalEquity[idx] || 0;
      const debt = metrics.totalDebt[idx] || 0;
      const cash = metrics.cash[idx] || 0;
      const calculatedInvestedCap = equity + debt - cash;
      return calculatedInvestedCap > 0 ? (ebitVal / calculatedInvestedCap) * 100 : 0;
    }
    return (ebitVal / investedCap) * 100;
  });
  
  // WACC placeholder (can be enhanced later to calculate from actual data)
  metrics.wacc = years.map(() => 10.0); // Default 10% WACC
  
  console.log('✅ Dashboard metrics extracted:');
  console.log('  Revenue:', metrics.revenue);
  console.log('  EBIT:', metrics.ebit);
  console.log('  EBITDA:', metrics.ebitda);
  console.log('  Net Profit:', metrics.netProfit);
  console.log('  Total Assets:', metrics.totalAssets);
  console.log('  ROIC:', metrics.roic);
  
  // Also include ratio data if needed
  const ratioData = calculateRealRatios(company);
  if (ratioData) {
    metrics.latestRatios = ratioData.latestRatios;
  }
  
  // Calculate DCF valuation
  const dcfData = calculateRealDCF(company);
  if (dcfData) {
    const waccValue = dcfData.assumptions?.wacc || null;
    const baseValue = dcfData.enterpriseValue || 0;
    let waccSensitivity = null;

    if (waccValue) {
      const lowWacc = Math.max(waccValue - 1, 0);
      const highWacc = waccValue + 1;
      const sensitivityFactor = 0.07; // Approximate valuation swing per 100 bps
      waccSensitivity = {
        lowWacc: {
          wacc: lowWacc,
          value: baseValue * (1 + sensitivityFactor)
        },
        baseWacc: {
          wacc: waccValue,
          value: baseValue
        },
        highWacc: {
          wacc: highWacc,
          value: baseValue * (1 - sensitivityFactor)
        }
      };
    }

    metrics.valuation = {
      dcfValue: baseValue,
      equityValue: dcfData.equityValue,
      fairValuePerShare: dcfData.fairValuePerShare,
      sharesOutstanding: dcfData.sharesOutstanding,
      wacc: waccValue,
      waccSensitivity
    };
  } else {
    // Provide default valuation structure
    metrics.valuation = {
      dcfValue: 0,
      equityValue: 0,
      fairValuePerShare: 0,
      sharesOutstanding: 0,
      wacc: null,
      waccSensitivity: null
    };
  }

  // Share & market data
  const shareUnitData = statements.shareunitdata || [];
  const sharePriceCents = getLatestValue(shareUnitData, 'Share price (cents)', years);
  const sharePriceDollars = getLatestValue(shareUnitData, 'Share price', years);
  const issuedShares =
    getLatestValue(shareUnitData, 'Issued shares', years) ||
    getLatestValue(shareUnitData, 'Shares outstanding', years) ||
    metrics.valuation.sharesOutstanding;
  const normalizedSharePrice = sharePriceDollars > 0
    ? sharePriceDollars
    : (sharePriceCents > 0 ? sharePriceCents / 100 : 0);

  const reportedMarketCap = getLatestValue(shareUnitData, 'Market cap', years);
  const derivedMarketCap = issuedShares > 0 && normalizedSharePrice > 0
    ? issuedShares * normalizedSharePrice
    : 0;

  let normalizedMarketCap = reportedMarketCap;
  if (normalizedMarketCap > 0 && derivedMarketCap > 0) {
    const scaleRatio = derivedMarketCap / normalizedMarketCap;
    if (scaleRatio > 100) {
      normalizedMarketCap = normalizedMarketCap * 1000;
    } else if (scaleRatio < 0.01) {
      normalizedMarketCap = normalizedMarketCap / 1000;
    }
  }
  if (!normalizedMarketCap || normalizedMarketCap <= 0) {
    normalizedMarketCap = derivedMarketCap;
  }

  metrics.marketData = {
    sharePrice: normalizedSharePrice || null,
    marketCap: normalizedMarketCap || null,
    sharesOutstanding: issuedShares || null
  };
  
  return metrics;
};

export default {
  getLatestValue,
  getAllValues,
  calculateRealRatios,
  calculateRealDCF,
  calculateGrowthRates,
  calculateAvgGrowth,
  formatCurrency,
  formatLargeNumber,
  calculateDashboardMetrics
};

