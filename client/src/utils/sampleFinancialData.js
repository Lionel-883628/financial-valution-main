// Sample Financial Data with Proper Logic and Relationships
// This shows how a real company's financial statements should be structured

export const createSampleFinancialData = (years) => {
  // Base year assumptions (you can scale these for your company)
  const baseRevenue = 1000000;
  const revenueGrowth = 0.15; // 15% annual growth
  
  const incomeStatement = [];
  const balanceSheet = [];
  const cashFlow = [];
  const shareUnitData = [];
  
  years.forEach((year, idx) => {
    // Calculate revenue with growth
    const revenue = baseRevenue * Math.pow(1 + revenueGrowth, idx);
    
    // Income Statement Logic
    const cogs = revenue * 0.60; // 60% of revenue
    const grossProfit = revenue - cogs; // Auto-calculated
    
    const profitBeforeDepreciation = revenue * 0.20; // 20% of revenue
    const depreciation = revenue * 0.03; // 3% of revenue
    const otherOperatingIncome = revenue * 0.02; // 2% of revenue
    const administrationExpenses = revenue * 0.12; // 12% of revenue
    
    const operatingProfit = profitBeforeDepreciation - depreciation + otherOperatingIncome - administrationExpenses;
    
    const shareOfProfitJV = revenue * 0.001; // 0.1% of revenue
    const fairValueAdjustments = 0;
    const netInterestPaid = revenue * 0.02; // 2% of revenue
    const netMonetaryLoss = revenue * 0.015; // 1.5% of revenue
    const interestReceived = revenue * 0.005; // 0.5% of revenue
    const financeCosts = revenue * 0.025; // 2.5% of revenue
    
    const ebt = operatingProfit + shareOfProfitJV + fairValueAdjustments - netInterestPaid - netMonetaryLoss + interestReceived - financeCosts;
    const tax = ebt > 0 ? ebt * 0.30 : 0; // 30% tax rate
    const profitFromDiscontinued = 0;
    const profitForYear = ebt - tax + profitFromDiscontinued;
    
    const oci = revenue * 0.001;
    const totalComprehensiveIncome = profitForYear + oci;
    
    // Balance Sheet Logic
    const ppe = revenue * 1.2; // PPE = 120% of revenue
    const deferredTaxAsset = revenue * 0.05;
    const investmentProperty = revenue * 0.10;
    const intangibleAsset = revenue * 0.02;
    const investments = revenue * 0.08;
    const totalNonCurrentAssets = ppe + deferredTaxAsset + investmentProperty + intangibleAsset + investments;
    
    const inventories = revenue * 0.15; // Inventory = 15% of revenue
    const prepayments = revenue * 0.03;
    const receivables = revenue * 0.12; // Receivables = 12% of revenue
    const contractsReceivable = revenue * 0.05;
    const shortTermInvestments = revenue * 0.02;
    const taxAssets = revenue * 0.01;
    const cash = revenue * 0.10; // Cash = 10% of revenue
    const totalCurrentAssets = inventories + prepayments + receivables + contractsReceivable + shortTermInvestments + taxAssets + cash;
    
    const totalAssets = totalNonCurrentAssets + totalCurrentAssets;
    
    const shareCapital = revenue * 0.20;
    const sharePremium = revenue * 0.05;
    const nonDistributableReserve = revenue * 0.30;
    const retainedEarnings = profitForYear; // Links to Income Statement
    const equityHolders = shareCapital + sharePremium + nonDistributableReserve + retainedEarnings;
    const nci = revenue * 0.01;
    const totalEquity = equityHolders + nci;
    
    const deferredTaxLiability = revenue * 0.04;
    const longTermBorrowings = revenue * 0.15;
    const nonCurrentLiabilities = deferredTaxLiability + longTermBorrowings;
    
    const provisions = revenue * 0.03;
    const shortTermBorrowings = revenue * 0.08;
    const tradePayables = revenue * 0.10; // Payables = 10% of revenue
    const totalCurrentLiabilities = provisions + shortTermBorrowings + tradePayables;
    
    const totalLiabilities = nonCurrentLiabilities + totalCurrentLiabilities;
    const totalLiabAndEquity = totalLiabilities + totalEquity; // Should equal Total Assets
    
    // Cash Flow Logic
    const cashFromOperations = profitForYear + depreciation + (revenue * 0.02); // Add back non-cash items
    const dividendPaid = revenue * 0.02;
    const finCostCash = financeCosts;
    const taxPaid = tax;
    const netCashOperating = cashFromOperations - dividendPaid - finCostCash - taxPaid;
    
    const purchasePPE = revenue * 0.08; // CapEx
    const disposalProceeds = revenue * 0.01;
    const netCashInvesting = -purchasePPE + disposalProceeds;
    
    const borrowingProceeds = revenue * 0.05;
    const borrowingRepayment = revenue * 0.03;
    const cashFlowFinancing = borrowingProceeds - borrowingRepayment - dividendPaid;
    
    const netIncreaseCash = netCashOperating + netCashInvesting + cashFlowFinancing;
    const freeCashFlow = cashFromOperations - purchasePPE;
    
    // Share Data
    const issuedShares = 100000000; // 100M shares
    const marketPrice = 5.50; // $5.50 per share
    const marketCap = (issuedShares * marketPrice) / 1000; // In thousands
    
    // Store values for this year
    if (idx === 0) {
      // Initialize row structures
      // Income Statement
      incomeStatement.push(
        { name: 'Revenue', values: [] },
        { name: 'Cost of sales', values: [] },
        { name: 'Gross Profit', values: [] },
        { name: 'Profit before depreciation and fair value adjustments', values: [] },
        { name: 'Depreciation', values: [] },
        { name: 'Other operating income', values: [] },
        { name: 'Administration expenses', values: [] },
        { name: 'Operating profit', values: [] },
        { name: 'Earnings before interest and tax (EBIT)', values: [] },
        { name: 'Share of profit from joint venture', values: [] },
        { name: 'Fair value adjustments', values: [] },
        { name: 'Net interest paid', values: [] },
        { name: 'Net monetary loss', values: [] },
        { name: 'Interest received', values: [] },
        { name: 'Finance costs', values: [] },
        { name: 'Income Before Tax (EBT)', values: [] },
        { name: 'Tax', values: [] },
        { name: 'Profit from discontinued operations', values: [] },
        { name: 'Profit for the year', values: [] },
        { name: 'Other comprehensive income', values: [] },
        { name: 'Total comprehensive income', values: [] },
        { name: 'Basic income attributable to owners of parent', values: [] },
        { name: 'Comprehensive income attributable to owners of parent', values: [] },
        { name: 'Non controlling interests', values: [] },
        { name: 'Income attributable to shareholders', values: [] },
        { name: 'Basic earnings per share', values: [] },
        { name: 'Headline earnings per share', values: [] },
        { name: 'Diluted earnings per share', values: [] },
        { name: 'Sales/share', values: [] },
        { name: 'Dividends', values: [] },
        { name: 'Tax rate', values: [] }
      );
      
      // Balance Sheet
      balanceSheet.push(
        { name: 'PPE', values: [] },
        { name: 'Deferred tax asset', values: [] },
        { name: 'Investment in Property', values: [] },
        { name: 'Intangible asset', values: [] },
        { name: 'Investments', values: [] },
        { name: 'Total Non current Assets', values: [] },
        { name: 'Inventories', values: [] },
        { name: 'Prepayment and deposits', values: [] },
        { name: 'Trade and other receivables', values: [] },
        { name: 'Contracts in progress and contracts receivables', values: [] },
        { name: 'Short term investments', values: [] },
        { name: 'Tax Assets', values: [] },
        { name: 'Cash and equivalents', values: [] },
        { name: 'Total Current Assets', values: [] },
        { name: 'Total Assets', values: [] },
        { name: 'Share Capital', values: [] },
        { name: 'Share Premium', values: [] },
        { name: 'Non distributable reserve', values: [] },
        { name: 'Retained earnings', values: [] },
        { name: 'Equity attributable to equity holders of the parent', values: [] },
        { name: 'Non-controlling interest', values: [] },
        { name: 'Total Equity', values: [] },
        { name: 'Deferred tax liability', values: [] },
        { name: 'Interest bearing borrowings', values: [] },
        { name: 'Non current Liabilities', values: [] },
        { name: 'Provisions', values: [] },
        { name: 'Short term borrowings', values: [] },
        { name: 'Trade and other payables', values: [] },
        { name: 'Total Current liabilities', values: [] },
        { name: 'Total Liabilities', values: [] },
        { name: 'TOTAL LIABILITIES AND EQUITY', values: [] }
      );
      
      // Cash Flow
      cashFlow.push(
        { name: 'Cash from operations', values: [] },
        { name: 'Dividend paid', values: [] },
        { name: 'Finance cost', values: [] },
        { name: 'Income tax paid', values: [] },
        { name: 'Net cashflow from operating activities', values: [] },
        { name: 'Purchase of PPE to expand operations', values: [] },
        { name: 'Proceeds on disposal of PPE', values: [] },
        { name: 'Net cashflow from investing activities', values: [] },
        { name: 'Proceeds from borrowings', values: [] },
        { name: 'Repayment of borrowings', values: [] },
        { name: 'Cashflow from financing activities', values: [] },
        { name: 'Net increase in cash and cash equivalents', values: [] },
        { name: 'Free Cash Flow', values: [] }
      );
      
      // Share/Unit Data
      shareUnitData.push(
        { name: 'Share price (cents)', values: [] },
        { name: 'Issued Shares', values: [] },
        { name: 'Market Cap', values: [] },
        { name: 'NAV/share', values: [] }
      );
    }
    
    // Add values for this year to each row
    // Income Statement values
    incomeStatement[0].values.push(revenue);
    incomeStatement[1].values.push(cogs);
    incomeStatement[2].values.push(grossProfit);
    incomeStatement[3].values.push(profitBeforeDepreciation);
    incomeStatement[4].values.push(depreciation);
    incomeStatement[5].values.push(otherOperatingIncome);
    incomeStatement[6].values.push(administrationExpenses);
    incomeStatement[7].values.push(operatingProfit);
    incomeStatement[8].values.push(operatingProfit); // EBIT = Operating profit (same value typically)
    incomeStatement[9].values.push(shareOfProfitJV);
    incomeStatement[10].values.push(fairValueAdjustments);
    incomeStatement[11].values.push(netInterestPaid);
    incomeStatement[12].values.push(netMonetaryLoss);
    incomeStatement[13].values.push(interestReceived);
    incomeStatement[14].values.push(financeCosts);
    incomeStatement[15].values.push(ebt);
    incomeStatement[16].values.push(tax);
    incomeStatement[17].values.push(profitFromDiscontinued);
    incomeStatement[18].values.push(profitForYear);
    incomeStatement[19].values.push(oci);
    incomeStatement[20].values.push(totalComprehensiveIncome);
    incomeStatement[21].values.push(profitFromContinuingOps); // Basic income attributable to owners of parent
    incomeStatement[22].values.push(0); // Comprehensive income attributable to owners of parent
    incomeStatement[23].values.push(0); // Non controlling interests
    incomeStatement[24].values.push(profitFromContinuingOps); // Income attributable to shareholders
    incomeStatement[25].values.push(0); // Basic earnings per share
    incomeStatement[26].values.push(0); // Headline earnings per share
    incomeStatement[27].values.push(0); // Diluted earnings per share
    incomeStatement[28].values.push(0); // Sales/share
    incomeStatement[29].values.push(dividendPaid);
    incomeStatement[30].values.push(ebt !== 0 ? (-tax / ebt) * 100 : 0); // Tax rate % (negative tax since it's an expense)
    
    // Balance Sheet values
    balanceSheet[0].values.push(ppe);
    balanceSheet[1].values.push(deferredTaxAsset);
    balanceSheet[2].values.push(investmentProperty);
    balanceSheet[3].values.push(intangibleAsset);
    balanceSheet[4].values.push(investments);
    balanceSheet[5].values.push(totalNonCurrentAssets);
    balanceSheet[6].values.push(inventories);
    balanceSheet[7].values.push(prepayments);
    balanceSheet[8].values.push(receivables);
    balanceSheet[9].values.push(contractsReceivable);
    balanceSheet[10].values.push(shortTermInvestments);
    balanceSheet[11].values.push(taxAssets);
    balanceSheet[12].values.push(cash);
    balanceSheet[13].values.push(totalCurrentAssets);
    balanceSheet[14].values.push(totalAssets);
    balanceSheet[15].values.push(shareCapital);
    balanceSheet[16].values.push(sharePremium);
    balanceSheet[17].values.push(nonDistributableReserve);
    balanceSheet[18].values.push(retainedEarnings);
    balanceSheet[19].values.push(equityHolders);
    balanceSheet[20].values.push(nci);
    balanceSheet[21].values.push(totalEquity);
    balanceSheet[22].values.push(deferredTaxLiability);
    balanceSheet[23].values.push(longTermBorrowings);
    balanceSheet[24].values.push(nonCurrentLiabilities);
    balanceSheet[25].values.push(provisions);
    balanceSheet[26].values.push(shortTermBorrowings);
    balanceSheet[27].values.push(tradePayables);
    balanceSheet[28].values.push(totalCurrentLiabilities);
    balanceSheet[29].values.push(totalLiabilities);
    balanceSheet[30].values.push(totalLiabAndEquity);
    
    // Cash Flow values
    cashFlow[0].values.push(cashFromOperations);
    cashFlow[1].values.push(dividendPaid);
    cashFlow[2].values.push(finCostCash);
    cashFlow[3].values.push(taxPaid);
    cashFlow[4].values.push(netCashOperating);
    cashFlow[5].values.push(purchasePPE);
    cashFlow[6].values.push(disposalProceeds);
    cashFlow[7].values.push(netCashInvesting);
    cashFlow[8].values.push(borrowingProceeds);
    cashFlow[9].values.push(borrowingRepayment);
    cashFlow[10].values.push(cashFlowFinancing);
    cashFlow[11].values.push(netIncreaseCash);
    cashFlow[12].values.push(freeCashFlow);
    
    // Share/Unit Data values
    shareUnitData[0].values.push(marketPrice);
    shareUnitData[1].values.push(issuedShares);
    shareUnitData[2].values.push(marketCap);
    shareUnitData[3].values.push(totalEquity / issuedShares); // NAV per share
  });
  
  return {
    incomestatement: incomeStatement,
    balancesheet: balanceSheet,
    cashflow: cashFlow,
    shareunitdata: shareUnitData
  };
};

// Sample data showing proper financial statement logic
export const getSampleDataForDemo = () => {
  const years = ['2020', '2021', '2022', '2023', '2024'];
  return createSampleFinancialData(years);
};

export default {
  createSampleFinancialData,
  getSampleDataForDemo
};

