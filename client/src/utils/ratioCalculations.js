// Calculate ratios from financial statements data

export const calculateRatiosFromStatements = (financialStatements, years) => {
  if (!financialStatements || !years || years.length === 0) {
    return {};
  }

  const ratios = {
    profitability: {},
    liquidity: {},
    leverage: {},
    valuation: {},
    growth: {}
  };

  const incomeStatement = financialStatements.incomestatement || [];
  const balanceSheet = financialStatements.balancesheet || [];
  const cashFlow = financialStatements.cashflow || [];
  const shareUnitData = financialStatements.shareunitdata || [];

  // Helper to find value by row name
  const getValue = (rows, rowName, yearIndex) => {
    const row = rows.find(r => r.name.toLowerCase().includes(rowName.toLowerCase()));
    if (row && row.values && row.values[yearIndex] !== undefined) {
      return parseFloat(row.values[yearIndex]) || 0;
    }
    return 0;
  };

  years.forEach((year, yearIdx) => {
    // Income Statement values
    const revenue = getValue(incomeStatement, 'Revenue', yearIdx);
    const costOfSales = getValue(incomeStatement, 'Cost of sales', yearIdx);
    const grossProfit = getValue(incomeStatement, 'Gross Profit', yearIdx);
    const operatingProfit = getValue(incomeStatement, 'Operating profit', yearIdx);
    const ebit = operatingProfit; // Use operating profit as EBIT
    const ebt = getValue(incomeStatement, 'Income Before Tax (EBT)', yearIdx);
    const tax = getValue(incomeStatement, 'Tax', yearIdx);
    const netProfit = getValue(incomeStatement, 'Profit for the year', yearIdx);
    const financeCosts = getValue(incomeStatement, 'Finance costs', yearIdx);

    // Balance Sheet values
    const totalAssets = getValue(balanceSheet, 'Total Assets', yearIdx);
    const currentAssets = getValue(balanceSheet, 'Total Current Assets', yearIdx);
    const currentLiabilities = getValue(balanceSheet, 'Total Current Liabilities', yearIdx);
    const totalEquity = getValue(balanceSheet, 'Total Equity', yearIdx);
    const totalLiabilities = getValue(balanceSheet, 'Total Liabilities', yearIdx);
    const cash = getValue(balanceSheet, 'Cash and equivalents', yearIdx);
    const inventories = getValue(balanceSheet, 'Inventories', yearIdx);
    const receivables = getValue(balanceSheet, 'Trade and other receivables', yearIdx);
    const shortTermDebt = getValue(balanceSheet, 'Interest bearing borrowings', yearIdx);
    const longTermDebt = getValue(balanceSheet, 'Long term payable', yearIdx);
    const totalDebt = shortTermDebt + longTermDebt;

    // Cash Flow values
    const freeCashFlow = getValue(cashFlow, 'Free Cash Flow', yearIdx);
    const cashFromOps = getValue(cashFlow, 'Cash from operations', yearIdx);

    // Share/Unit Data
    const sharePrice = getValue(shareUnitData, 'Share price', yearIdx);
    const issuedShares = getValue(shareUnitData, 'Issued Shares', yearIdx);
    const eps = getValue(shareUnitData, 'EPS/Share', yearIdx);
    const nav = getValue(shareUnitData, 'NAV/Share', yearIdx);
    const marketCap = getValue(shareUnitData, 'MrktCap', yearIdx);

    // Profitability Ratios
    if (revenue > 0) {
      ratios.profitability[`ebitMargin_${year}`] = (ebit / revenue) * 100;
      ratios.profitability[`netProfitMargin_${year}`] = (netProfit / revenue) * 100;
      ratios.profitability[`grossMargin_${year}`] = (grossProfit / revenue) * 100;
    }
    if (totalEquity > 0) {
      ratios.profitability[`roe_${year}`] = (netProfit / totalEquity) * 100;
    }
    if (totalAssets > 0) {
      ratios.profitability[`roa_${year}`] = (netProfit / totalAssets) * 100;
    }
    if (totalEquity + totalDebt > 0) {
      ratios.profitability[`roic_${year}`] = (ebit / (totalEquity + totalDebt)) * 100;
    }

    // Liquidity Ratios
    if (currentLiabilities > 0) {
      ratios.liquidity[`currentRatio_${year}`] = currentAssets / currentLiabilities;
      ratios.liquidity[`quickRatio_${year}`] = (currentAssets - inventories) / currentLiabilities;
      ratios.liquidity[`cashRatio_${year}`] = cash / currentLiabilities;
    }

    // Leverage Ratios
    if (totalEquity > 0) {
      ratios.leverage[`debtToEquity_${year}`] = totalDebt / totalEquity;
    }
    if (totalAssets > 0) {
      ratios.leverage[`debtToAssets_${year}`] = totalDebt / totalAssets;
      ratios.leverage[`equityRatio_${year}`] = totalEquity / totalAssets;
    }
    if (ebit > 0) {
      ratios.leverage[`interestCoverage_${year}`] = ebit / (financeCosts || 1);
    }
    if (ebit > 0) {
      ratios.leverage[`debtToEbitda_${year}`] = totalDebt / (ebit * 1.2); // Approximate EBITDA
    }

    // Valuation Ratios
    if (netProfit > 0 && issuedShares > 0) {
      ratios.valuation[`pe_${year}`] = (marketCap || (sharePrice * issuedShares / 1000)) / netProfit;
    }
    if (totalEquity > 0 && issuedShares > 0) {
      ratios.valuation[`pb_${year}`] = (marketCap || (sharePrice * issuedShares / 1000)) / totalEquity;
    }
    if (ebit > 0) {
      ratios.valuation[`evEbit_${year}`] = (marketCap || (sharePrice * issuedShares / 1000)) / ebit;
    }
    if (revenue > 0) {
      ratios.valuation[`priceToSales_${year}`] = (marketCap || (sharePrice * issuedShares / 1000)) / revenue;
    }

    // Growth Ratios (compare with previous year)
    if (yearIdx > 0) {
      const prevYear = years[yearIdx - 1];
      const prevRevenue = getValue(incomeStatement, 'Revenue', yearIdx - 1);
      const prevNetProfit = getValue(incomeStatement, 'Profit for the year', yearIdx - 1);
      const prevTotalAssets = getValue(balanceSheet, 'Total Assets', yearIdx - 1);

      if (prevRevenue > 0) {
        ratios.growth[`revenueGrowth_${year}`] = ((revenue - prevRevenue) / prevRevenue) * 100;
      }
      if (prevNetProfit > 0) {
        ratios.growth[`profitGrowth_${year}`] = ((netProfit - prevNetProfit) / prevNetProfit) * 100;
      }
      if (prevTotalAssets > 0) {
        ratios.growth[`assetGrowth_${year}`] = ((totalAssets - prevTotalAssets) / prevTotalAssets) * 100;
      }
    }
  });

  return ratios;
};

// Update ratios in localStorage
export const updateRatiosInStorage = (companyId, ratios) => {
  if (!companyId) return;
  
  const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
  const companyIndex = storedCompanies.findIndex(c => c.id === companyId);
  
  if (companyIndex !== -1) {
    storedCompanies[companyIndex].calculatedRatios = ratios;
    localStorage.setItem('companies', JSON.stringify(storedCompanies));
    
    // Trigger event for components to update
    const event = new CustomEvent('ratiosUpdated', { detail: ratios });
    window.dispatchEvent(event);
  }
};

