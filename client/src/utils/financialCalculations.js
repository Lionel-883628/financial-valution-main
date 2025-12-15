// Financial calculation utilities

// Helper to get values as array (handles both array and object formats)
const getValuesAsArray = (row) => {
  if (!row || !row.values) return [];
  if (Array.isArray(row.values)) return row.values;
  // If values is an object, convert to array (object has year keys)
  return Object.values(row.values);
};

// Calculate totals for Income Statement
export const calculateIncomeStatementTotals = (rows, rowIndex) => {
  const calculations = {
    // Gross Profit = Revenue - Cost of sales
    grossProfit: (revenueIdx, costOfSalesIdx) => {
      if (rows[revenueIdx] && rows[costOfSalesIdx]) {
        const revenueValues = getValuesAsArray(rows[revenueIdx]);
        const costValues = getValuesAsArray(rows[costOfSalesIdx]);
        return revenueValues.map((rev, idx) => {
          const revenue = parseFloat(rev) || 0;
          const cost = parseFloat(costValues[idx]) || 0;
          return revenue - cost;
        });
      }
      return [];
    },
    // Operating profit = Profit before depreciation + Depreciation + Other operating income + Administration expenses
    operatingProfit: (profitBeforeDepIdx, depIdx, otherIncomeIdx, adminIdx) => {
      if (rows[profitBeforeDepIdx]) {
        const profitBeforeDepValues = getValuesAsArray(rows[profitBeforeDepIdx]);
        const depValues = getValuesAsArray(rows[depIdx]);
        const otherIncomeValues = getValuesAsArray(rows[otherIncomeIdx]);
        const adminValues = getValuesAsArray(rows[adminIdx]);
        return profitBeforeDepValues.map((profitBeforeDep, idx) => {
          const profitBefore = parseFloat(profitBeforeDep) || 0;
          const depreciation = parseFloat(depValues[idx]) || 0;
          const otherIncome = parseFloat(otherIncomeValues[idx]) || 0;
          const adminExp = parseFloat(adminValues[idx]) || 0;
          // ADD all four components
          return profitBefore + depreciation + otherIncome + adminExp;
        });
      }
      return [];
    },
    // EBT = Share of profit from JV + Fair value adjustments + Net interest paid + Net monetary loss + Interest received + Finance costs
    ebt: (ebitIdx, finCostIdx, intRecIdx, netMonIdx, netIntIdx, fvIdx, jvIdx, opProfitIdx) => {
      const ebitValues = getValuesAsArray(rows[ebitIdx]);
      const finCostValues = getValuesAsArray(rows[finCostIdx]);
      const intRecValues = getValuesAsArray(rows[intRecIdx]);
      const netMonValues = getValuesAsArray(rows[netMonIdx]);
      const netIntValues = getValuesAsArray(rows[netIntIdx]);
      const fvValues = getValuesAsArray(rows[fvIdx]);
      const jvValues = getValuesAsArray(rows[jvIdx]);
      const opProfitValues = getValuesAsArray(rows[opProfitIdx]);
      
      // Get length from first available array
      const length = ebitValues.length || finCostValues.length || intRecValues.length || 
                     netMonValues.length || netIntValues.length || fvValues.length || 
                     jvValues.length || opProfitValues.length || 0;
      
      return Array(length).fill(0).map((_, idx) => {
        const ebit = parseFloat(ebitValues[idx]) || 0;
        const finCost = parseFloat(finCostValues[idx]) || 0;
        const intRec = parseFloat(intRecValues[idx]) || 0;
        const netMon = parseFloat(netMonValues[idx]) || 0;
        const netInt = parseFloat(netIntValues[idx]) || 0;
        const fv = parseFloat(fvValues[idx]) || 0;
        const jv = parseFloat(jvValues[idx]) || 0;
        const opProfit = parseFloat(opProfitValues[idx]) || 0;
        // EBT = EBIT + Finance costs + Interest received + Net monetary loss + Net interest paid + Fair value adjustments + Share of profit from joint venture + Operating profit
        return ebit + finCost + intRec + netMon + netInt + fv + jv + opProfit;
      });
    },
    // Profit from continuing operations = EBT + Tax
    profitFromContinuing: (ebtIdx, taxIdx) => {
      console.log('💰 profitFromContinuing called with ebtIdx:', ebtIdx, 'taxIdx:', taxIdx);
      
      if (rows[ebtIdx]) {
        const ebtValues = getValuesAsArray(rows[ebtIdx]);
        const taxValues = getValuesAsArray(rows[taxIdx]);
        
        console.log('EBT values (array):', ebtValues);
        console.log('Tax values (array):', taxValues);
        
        const result = ebtValues.map((ebt, idx) => {
          const ebtVal = parseFloat(ebt) || 0;
          const tax = parseFloat(taxValues[idx]) || 0;
          const sum = ebtVal + tax;
          console.log(`Year ${idx}: EBT=${ebtVal} + Tax=${tax} = ${sum}`);
          return sum;
        });
        
        console.log('💰 Final result:', result);
        return result;
      }
      console.warn('⚠️ EBT row not found, returning empty array');
      return [];
    },
    // Profit for the year = Profit from continuing operations + Profit from discontinued operations
    profitForYear: (profitContIdx, discOpsIdx) => {
      console.log('📅 profitForYear called with profitContIdx:', profitContIdx, 'discOpsIdx:', discOpsIdx);
      
      if (rows[profitContIdx]) {
        const profitContValues = getValuesAsArray(rows[profitContIdx]);
        const discOpsValues = getValuesAsArray(rows[discOpsIdx]);
        
        console.log('Profit from continuing values (array):', profitContValues);
        console.log('Discontinued operations values (array):', discOpsValues);
        
        const result = profitContValues.map((profitCont, idx) => {
          const profitContVal = parseFloat(profitCont) || 0;
          const discOps = parseFloat(discOpsValues[idx]) || 0;
          const sum = profitContVal + discOps;
          console.log(`Year ${idx}: ProfitCont=${profitContVal} + DiscOps=${discOps} = ${sum}`);
          return sum;
        });
        
        console.log('📅 Final result:', result);
        return result;
      }
      console.warn('⚠️ Profit from continuing row not found, returning empty array');
      return [];
    },
    // Total comprehensive income = Profit for the year + Other comprehensive income
    totalComprehensiveIncome: (profitIdx, ociIdx) => {
      if (rows[profitIdx]) {
        const profitValues = getValuesAsArray(rows[profitIdx]);
        const ociValues = getValuesAsArray(rows[ociIdx]);
        return profitValues.map((profit, idx) => {
          const profitVal = parseFloat(profit) || 0;
          const oci = parseFloat(ociValues[idx]) || 0;
          return profitVal + oci;
        });
      }
      return [];
    },
    // Basic income attributable to owners of parent = Income attributable to shareholders - Non controlling interests
    basicIncomeOwnersParent: (incomeShareholdersIdx, nciIdx) => {
      if (rows[incomeShareholdersIdx]) {
        const incomeValues = getValuesAsArray(rows[incomeShareholdersIdx]);
        const nciValues = getValuesAsArray(rows[nciIdx]);
        return incomeValues.map((income, idx) => {
          const incomeVal = parseFloat(income) || 0;
          const nci = parseFloat(nciValues[idx]) || 0;
          return incomeVal - nci;
        });
      }
      return [];
    },
    // Comprehensive income attributable to owners of parent = Income attributable to shareholders - Non controlling interests
    comprehensiveIncomeOwnersParent: (incomeShareholdersIdx, nciIdx) => {
      if (rows[incomeShareholdersIdx]) {
        const incomeValues = getValuesAsArray(rows[incomeShareholdersIdx]);
        const nciValues = getValuesAsArray(rows[nciIdx]);
        return incomeValues.map((income, idx) => {
          const incomeVal = parseFloat(income) || 0;
          const nci = parseFloat(nciValues[idx]) || 0;
          return incomeVal - nci;
        });
      }
      return [];
    },
    // Income attributable to shareholders = Profit from continuing operations
    incomeAttributableShareholders: (profitFromContinuingIdx) => {
      if (rows[profitFromContinuingIdx]) {
        const profitValues = getValuesAsArray(rows[profitFromContinuingIdx]);
        return profitValues.map(profit => parseFloat(profit) || 0);
      }
      return [];
    },
    // Income attributable to shareholders (comprehensive) = Total comprehensive income
    incomeAttributableShareholdersComp: (totalCompIdx) => {
      if (rows[totalCompIdx]) {
        const totalCompValues = getValuesAsArray(rows[totalCompIdx]);
        return totalCompValues.map(totalComp => parseFloat(totalComp) || 0);
      }
      return [];
    },
    // Basic income attributable to owners (comprehensive) = Total comprehensive income
    basicIncomeOwnersComp: (totalCompIdx) => {
      if (rows[totalCompIdx]) {
        const totalCompValues = getValuesAsArray(rows[totalCompIdx]);
        return totalCompValues.map(totalComp => parseFloat(totalComp) || 0);
      }
      return [];
    },
    // Earnings per share calculation = (Comprehensive income owners / Issued Shares) × 100
    earningsPerShare: (compIncomeOwnersIdx, issuedSharesIdx) => {
      if (rows[compIncomeOwnersIdx] && rows[issuedSharesIdx]) {
        const compIncomeValues = getValuesAsArray(rows[compIncomeOwnersIdx]);
        const sharesValues = getValuesAsArray(rows[issuedSharesIdx]);
        return compIncomeValues.map((income, idx) => {
          const incomeVal = parseFloat(income) || 0;
          const shares = parseFloat(sharesValues[idx]) || 0;
          if (shares === 0) return 0;
          return (incomeVal / shares) * 100;
        });
      }
      return [];
    },
    // Tax Rate = -Tax / Income Before Tax (EBT) * 100 (as percentage)
    // Note: Tax is negative (expense), so we negate it to get positive percentage
    taxRate: (taxIdx, ebtIdx) => {
      if (rows[taxIdx] && rows[ebtIdx]) {
        const taxValues = getValuesAsArray(rows[taxIdx]);
        const ebtValues = getValuesAsArray(rows[ebtIdx]);
        return taxValues.map((tax, idx) => {
          const taxVal = parseFloat(tax) || 0;
          const ebtVal = parseFloat(ebtValues[idx]) || 0;
          if (ebtVal === 0) return 0; // Avoid division by zero
          const taxRate = (-taxVal / ebtVal) * 100; // FIXED: Negate tax (since it's negative)
          console.log(`📊 Tax Rate calc: Tax=${taxVal}, EBT=${ebtVal}, Rate=${taxRate.toFixed(2)}%`);
          return taxRate;
        });
      }
      return [];
    }
  };
  return calculations;
};

// Calculate totals for Balance Sheet
export const calculateBalanceSheetTotals = (rows, rowIndex) => {
  const calculations = {
    // Total Non-current Assets = sum of PPE, Deferred tax asset, Investment in Property, Intangible asset, Investments
    totalNonCurrentAssets: (ppeIdx, defTaxIdx, invPropIdx, intangIdx, invIdx) => {
      const ppeValues = getValuesAsArray(rows[ppeIdx]);
      const defTaxValues = getValuesAsArray(rows[defTaxIdx]);
      const invPropValues = getValuesAsArray(rows[invPropIdx]);
      const intangValues = getValuesAsArray(rows[intangIdx]);
      const invValues = getValuesAsArray(rows[invIdx]);
      return ppeValues.map((_, idx) => {
        const ppe = parseFloat(ppeValues[idx]) || 0;
        const defTax = parseFloat(defTaxValues[idx]) || 0;
        const invProp = parseFloat(invPropValues[idx]) || 0;
        const intang = parseFloat(intangValues[idx]) || 0;
        const inv = parseFloat(invValues[idx]) || 0;
        return ppe + defTax + invProp + intang + inv;
      });
    },
    // Total Current Assets = sum of all current asset items
    totalCurrentAssets: (inventoriesIdx, prepayIdx, receivablesIdx, contractsIdx, shortInvIdx, taxAssetsIdx, cashIdx, cashBankIdx, heldForSaleIdx, loansIdx) => {
      const inventoriesValues = getValuesAsArray(rows[inventoriesIdx]);
      const prepayValues = getValuesAsArray(rows[prepayIdx]);
      const receivablesValues = getValuesAsArray(rows[receivablesIdx]);
      const contractsValues = getValuesAsArray(rows[contractsIdx]);
      const shortInvValues = getValuesAsArray(rows[shortInvIdx]);
      const taxAssetsValues = getValuesAsArray(rows[taxAssetsIdx]);
      const cashValues = getValuesAsArray(rows[cashIdx]);
      const cashBankValues = getValuesAsArray(rows[cashBankIdx]);
      const heldForSaleValues = getValuesAsArray(rows[heldForSaleIdx]);
      const loansValues = getValuesAsArray(rows[loansIdx]);
      return inventoriesValues.map((_, idx) => {
        const inventories = parseFloat(inventoriesValues[idx]) || 0;
        const prepay = parseFloat(prepayValues[idx]) || 0;
        const receivables = parseFloat(receivablesValues[idx]) || 0;
        const contracts = parseFloat(contractsValues[idx]) || 0;
        const shortInv = parseFloat(shortInvValues[idx]) || 0;
        const taxAssets = parseFloat(taxAssetsValues[idx]) || 0;
        const cash = parseFloat(cashValues[idx]) || 0;
        const cashBank = parseFloat(cashBankValues[idx]) || 0;
        const heldForSale = parseFloat(heldForSaleValues[idx]) || 0;
        const loans = parseFloat(loansValues[idx]) || 0;
        return inventories + prepay + receivables + contracts + shortInv + taxAssets + cash + cashBank + heldForSale + loans;
      });
    },
    // Total Assets = Total Non-current Assets + Total Current Assets
    totalAssets: (nonCurrentIdx, currentIdx) => {
      if (rows[nonCurrentIdx] && rows[currentIdx]) {
        const nonCurrentValues = getValuesAsArray(rows[nonCurrentIdx]);
        const currentValues = getValuesAsArray(rows[currentIdx]);
        return nonCurrentValues.map((nonCurrent, idx) => {
          const nonCurrentVal = parseFloat(nonCurrent) || 0;
          const currentVal = parseFloat(currentValues[idx]) || 0;
          return nonCurrentVal + currentVal;
        });
      }
      return [];
    },
    // Equity attributable to equity holders of the parent = sum of all equity components
    equityAttributableToHolders: (shareCapitalIdx, sharePremiumIdx, nonDistribIdx, revalReserveIdx, forexReserveIdx, equityLoansIdx, retainedEarnIdx) => {
      const shareCapitalValues = getValuesAsArray(rows[shareCapitalIdx]);
      const sharePremiumValues = getValuesAsArray(rows[sharePremiumIdx]);
      const nonDistribValues = getValuesAsArray(rows[nonDistribIdx]);
      const revalReserveValues = getValuesAsArray(rows[revalReserveIdx]);
      const forexReserveValues = getValuesAsArray(rows[forexReserveIdx]);
      const equityLoansValues = getValuesAsArray(rows[equityLoansIdx]);
      const retainedEarnValues = getValuesAsArray(rows[retainedEarnIdx]);
      return shareCapitalValues.map((_, idx) => {
        const shareCap = parseFloat(shareCapitalValues[idx]) || 0;
        const sharePrem = parseFloat(sharePremiumValues[idx]) || 0;
        const nonDistrib = parseFloat(nonDistribValues[idx]) || 0;
        const revalReserve = parseFloat(revalReserveValues[idx]) || 0;
        const forexReserve = parseFloat(forexReserveValues[idx]) || 0;
        const equityLoans = parseFloat(equityLoansValues[idx]) || 0;
        const retainedEarn = parseFloat(retainedEarnValues[idx]) || 0;
        return shareCap + sharePrem + nonDistrib + revalReserve + forexReserve + equityLoans + retainedEarn;
      });
    },
    // Total Equity = Equity attributable to equity holders of the parent + Non-controlling interest + Minority interest
    totalEquity: (equityHoldersIdx, nciIdx, minorityIdx) => {
      const equityValues = getValuesAsArray(rows[equityHoldersIdx]);
      const nciValues = getValuesAsArray(rows[nciIdx]);
      const minorityValues = getValuesAsArray(rows[minorityIdx]);
      return equityValues.map((equity, idx) => {
          const equityVal = parseFloat(equity) || 0;
        const nci = parseFloat(nciValues[idx]) || 0;
        const minority = parseFloat(minorityValues[idx]) || 0;
        return equityVal + nci + minority;
      });
    },
    // Non Current Liabilities = Deferred tax liability + Long term payable + Finance lease liabilities + Interest bearing borrowings
    nonCurrentLiabilities: (deferredTaxLiabIdx, longTermPayableIdx, finLeaseIdx, intBearingIdx) => {
      const deferredTaxValues = getValuesAsArray(rows[deferredTaxLiabIdx]);
      const longTermPayableValues = getValuesAsArray(rows[longTermPayableIdx]);
      const finLeaseValues = getValuesAsArray(rows[finLeaseIdx]);
      const intBearingValues = getValuesAsArray(rows[intBearingIdx]);
      return deferredTaxValues.map((_, idx) => {
        const deferredTax = parseFloat(deferredTaxValues[idx]) || 0;
        const longTermPayable = parseFloat(longTermPayableValues[idx]) || 0;
        const finLease = parseFloat(finLeaseValues[idx]) || 0;
        const intBearing = parseFloat(intBearingValues[idx]) || 0;
        console.log(`🧮 Non Current Liabilities calc: DeferredTax=${deferredTax}, LongTermPayable=${longTermPayable}, FinLease=${finLease}, IntBearing=${intBearing}, Total=${deferredTax + longTermPayable + finLease + intBearing}`);
        return deferredTax + longTermPayable + finLease + intBearing;
      });
    },
    // Total Current Liabilities = sum of all current liability items
    totalCurrentLiabilities: (provisionsIdx, defConsiderIdx, intBearingIdx, shortTermDebtIdx, tradePayIdx, finLeaseIdx, subcontractorsIdx, discOpsIdx, disposalIdx) => {
      const provisionsValues = getValuesAsArray(rows[provisionsIdx]);
      const defConsiderValues = getValuesAsArray(rows[defConsiderIdx]);
      const intBearingValues = getValuesAsArray(rows[intBearingIdx]);
      const shortTermDebtValues = getValuesAsArray(rows[shortTermDebtIdx]);
      const tradePayValues = getValuesAsArray(rows[tradePayIdx]);
      const finLeaseValues = getValuesAsArray(rows[finLeaseIdx]);
      const subcontractorsValues = getValuesAsArray(rows[subcontractorsIdx]);
      const discOpsValues = getValuesAsArray(rows[discOpsIdx]);
      const disposalValues = getValuesAsArray(rows[disposalIdx]);
      return provisionsValues.map((_, idx) => {
        const provisions = parseFloat(provisionsValues[idx]) || 0;
        const defConsider = parseFloat(defConsiderValues[idx]) || 0;
        const intBearing = parseFloat(intBearingValues[idx]) || 0;
        const shortTermDebt = parseFloat(shortTermDebtValues[idx]) || 0;
        const tradePay = parseFloat(tradePayValues[idx]) || 0;
        const finLease = parseFloat(finLeaseValues[idx]) || 0;
        const subcontractors = parseFloat(subcontractorsValues[idx]) || 0;
        const discOps = parseFloat(discOpsValues[idx]) || 0;
        const disposal = parseFloat(disposalValues[idx]) || 0;
        return provisions + defConsider + intBearing + shortTermDebt + tradePay + finLease + subcontractors + discOps + disposal;
      }) || [];
    },
    // Total Liabilities = Non-current Liabilities + Total Current Liabilities
    totalLiabilities: (nonCurrentLiabIdx, currentLiabIdx) => {
      if (rows[nonCurrentLiabIdx] && rows[currentLiabIdx]) {
        const nonCurrentValues = getValuesAsArray(rows[nonCurrentLiabIdx]);
        const currentValues = getValuesAsArray(rows[currentLiabIdx]);
        return nonCurrentValues.map((nonCurrent, idx) => {
          const nonCurrentVal = parseFloat(nonCurrent) || 0;
          const currentVal = parseFloat(currentValues[idx]) || 0;
          return nonCurrentVal + currentVal;
        });
      }
      return [];
    },
    // TOTAL LIABILITIES AND EQUITY = Total Liabilities + Total Equity
    totalLiabilitiesAndEquity: (totalLiabIdx, totalEquityIdx) => {
      if (rows[totalLiabIdx] && rows[totalEquityIdx]) {
        const liabValues = getValuesAsArray(rows[totalLiabIdx]);
        const equityValues = getValuesAsArray(rows[totalEquityIdx]);
        return liabValues.map((liab, idx) => {
          const liabVal = parseFloat(liab) || 0;
          const equityVal = parseFloat(equityValues[idx]) || 0;
          return liabVal + equityVal;
        });
      }
      return [];
    },
    // Invested Capital = Interest bearing borrowings (NC) + Finance lease liabilities (CURRENT ONLY) + Interest bearing borrowings (C) + Total Equity - Cash
    investedCapital: (intBearingNonCurrentIdx, finLeaseCurrentIdx, intBearingCurrentIdx, totalEquityIdx, cashEquivIdx) => {
      const intBearingNonCurrentValues = getValuesAsArray(rows[intBearingNonCurrentIdx]);
      const finLeaseCurrentValues = getValuesAsArray(rows[finLeaseCurrentIdx]);
      const intBearingCurrentValues = getValuesAsArray(rows[intBearingCurrentIdx]);
      const totalEquityValues = getValuesAsArray(rows[totalEquityIdx]);
      const cashEquivValues = getValuesAsArray(rows[cashEquivIdx]);
      return intBearingNonCurrentValues.map((_, idx) => {
        const intBearingNC = parseFloat(intBearingNonCurrentValues[idx]) || 0;
        const finLeaseC = parseFloat(finLeaseCurrentValues[idx]) || 0;
        const intBearingC = parseFloat(intBearingCurrentValues[idx]) || 0;
        const totalEquity = parseFloat(totalEquityValues[idx]) || 0;
        const cashEquiv = parseFloat(cashEquivValues[idx]) || 0;
        const total = intBearingNC + finLeaseC + intBearingC + totalEquity - cashEquiv;
        console.log(`💰 Invested Capital: IntBearingNC=${intBearingNC} + FinLeaseCURRENT=${finLeaseC} + IntBearingC=${intBearingC} + TotalEquity=${totalEquity} - Cash=${cashEquiv} = ${total}`);
        return total;
      });
    },
    // Non working capital = -(Inventories current - Inventories previous) - (Contracts in progress current - Contracts previous) + (Trade payables current - Trade payables previous)
    nonWorkingCapital: (inventoriesIdx, contractsIdx, tradePayablesIdx) => {
      const inventoriesValues = getValuesAsArray(rows[inventoriesIdx]);
      const contractsValues = getValuesAsArray(rows[contractsIdx]);
      const tradePayablesValues = getValuesAsArray(rows[tradePayablesIdx]);
      
      return inventoriesValues.map((_, idx) => {
        if (idx === 0) return 0; // First year has no previous year to compare
        
        const inventoriesCurrent = parseFloat(inventoriesValues[idx]) || 0;
        const inventoriesPrevious = parseFloat(inventoriesValues[idx - 1]) || 0;
        
        const contractsCurrent = parseFloat(contractsValues[idx]) || 0;
        const contractsPrevious = parseFloat(contractsValues[idx - 1]) || 0;
        
        const tradePayablesCurrent = parseFloat(tradePayablesValues[idx]) || 0;
        const tradePayablesPrevious = parseFloat(tradePayablesValues[idx - 1]) || 0;
        
        const inventoriesChange = inventoriesCurrent - inventoriesPrevious;
        const contractsChange = contractsCurrent - contractsPrevious;
        const tradePayablesChange = tradePayablesCurrent - tradePayablesPrevious;
        
        const result = -(inventoriesChange) - (contractsChange) + (tradePayablesChange);
        
        console.log(`  💰 Non-working capital[${idx}]: -(Inv change=${inventoriesChange}) - (Contracts change=${contractsChange}) + (TradePayables change=${tradePayablesChange}) = ${result}`);
        
        return result;
      });
    }
  };
  return calculations;
};

// Calculate totals for Cash Flow
export const calculateCashFlowTotals = (rows, rowIndex) => {
  const calculations = {
    // Cash generated from operations = Profit for the year + Depreciation + Changes in working capital
    cashGeneratedFromOperations: (profitIdx, depreciationIdx, workingCapitalIdx) => {
      const profitValues = getValuesAsArray(rows[profitIdx]);
      const depreciationValues = getValuesAsArray(rows[depreciationIdx]);
      const workingCapitalValues = getValuesAsArray(rows[workingCapitalIdx]);
      return profitValues.map((profit, idx) => {
        const profitVal = parseFloat(profit) || 0;
        const depreciation = parseFloat(depreciationValues[idx]) || 0;
        const workingCapital = parseFloat(workingCapitalValues[idx]) || 0;
        return profitVal + depreciation + workingCapital;
      });
    },
    // Net cashflow from operating activities = Cash generated from operations + Dividend paid + Finance cost + net cash generated from discontinued operations + Income tax paid
    netCashflowOperating: (cashGenIdx, divPaidIdx, finCostIdx, discOpsIdx, taxPaidIdx) => {
      const cashGenValues = getValuesAsArray(rows[cashGenIdx]);
      const divPaidValues = getValuesAsArray(rows[divPaidIdx]);
      const finCostValues = getValuesAsArray(rows[finCostIdx]);
      const discOpsValues = getValuesAsArray(rows[discOpsIdx]);
      const taxPaidValues = getValuesAsArray(rows[taxPaidIdx]);
      return cashGenValues.map((cashGen, idx) => {
          const cashGenVal = parseFloat(cashGen) || 0;
        const divPaid = parseFloat(divPaidValues[idx]) || 0;
        const finCost = parseFloat(finCostValues[idx]) || 0;
        const discOps = parseFloat(discOpsValues[idx]) || 0;
        const taxPaid = parseFloat(taxPaidValues[idx]) || 0;
        const total = cashGenVal + divPaid + finCost + discOps + taxPaid;
        console.log(`💰 Net cashflow from operating: CashGen=${cashGenVal} + DivPaid=${divPaid} + FinCost=${finCost} + DiscOps=${discOps} + TaxPaid=${taxPaid} = ${total}`);
        return total;
      });
    },
    // Capital expenditure = Proceeds on disposal of PPE + Net cash inflows from disposed subsidiaries + Purchase of PPE to expand operations
    capitalExpenditure: (dispPpeIdx, dispSubsIdx, ppeIdx) => {
      const dispPpeValues = getValuesAsArray(rows[dispPpeIdx]);
      const dispSubsValues = getValuesAsArray(rows[dispSubsIdx]);
      const ppeValues = getValuesAsArray(rows[ppeIdx]);
      return dispPpeValues.map((_, idx) => {
        const dispPpe = parseFloat(dispPpeValues[idx]) || 0;
        const dispSubs = parseFloat(dispSubsValues[idx]) || 0;
        const ppe = parseFloat(ppeValues[idx]) || 0;
        const total = dispPpe + dispSubs + ppe;
        console.log(`💰 Capital expenditure: DispPPE=${dispPpe} + DispSubs=${dispSubs} + PPE=${ppe} = ${total}`);
        return total;
      });
    },
    // Net cashflow from investing activities = sum of all 12 investing items
    netCashflowInvesting: (ppeIdx, sharesIdx, shortInvIdx, intangIdx, dispInvPropIdx, tbillsIdx, dispPpeIdx, dispSubsIdx, discOpsInvIdx, lossControlIdx, divRecIdx, dispAssetsIdx) => {
      const ppeValues = getValuesAsArray(rows[ppeIdx]);
      const sharesValues = getValuesAsArray(rows[sharesIdx]);
      const shortInvValues = getValuesAsArray(rows[shortInvIdx]);
      const intangValues = getValuesAsArray(rows[intangIdx]);
      const dispInvPropValues = getValuesAsArray(rows[dispInvPropIdx]);
      const tbillsValues = getValuesAsArray(rows[tbillsIdx]);
      const dispPpeValues = getValuesAsArray(rows[dispPpeIdx]);
      const dispSubsValues = getValuesAsArray(rows[dispSubsIdx]);
      const discOpsInvValues = getValuesAsArray(rows[discOpsInvIdx]);
      const lossControlValues = getValuesAsArray(rows[lossControlIdx]);
      const divRecValues = getValuesAsArray(rows[divRecIdx]);
      const dispAssetsValues = getValuesAsArray(rows[dispAssetsIdx]);
      return ppeValues.map((_, idx) => {
        const ppe = parseFloat(ppeValues[idx]) || 0;
        const shares = parseFloat(sharesValues[idx]) || 0;
        const shortInv = parseFloat(shortInvValues[idx]) || 0;
        const intang = parseFloat(intangValues[idx]) || 0;
        const dispInvProp = parseFloat(dispInvPropValues[idx]) || 0;
        const tbills = parseFloat(tbillsValues[idx]) || 0;
        const dispPpe = parseFloat(dispPpeValues[idx]) || 0;
        const dispSubs = parseFloat(dispSubsValues[idx]) || 0;
        const discOpsInv = parseFloat(discOpsInvValues[idx]) || 0;
        const lossControl = parseFloat(lossControlValues[idx]) || 0;
        const divRec = parseFloat(divRecValues[idx]) || 0;
        const dispAssets = parseFloat(dispAssetsValues[idx]) || 0;
        const total = ppe + shares + shortInv + intang + dispInvProp + tbills + dispPpe + dispSubs + discOpsInv + lossControl + divRec + dispAssets;
        console.log(`💰 Net cashflow from investing: PPE=${ppe} + Shares=${shares} + ShortInv=${shortInv} + Intang=${intang} + DispInvProp=${dispInvProp} + Tbills=${tbills} + DispPPE=${dispPpe} + DispSubs=${dispSubs} + DiscOpsInv=${discOpsInv} + LossControl=${lossControl} + DivRec=${divRec} + DispAssets=${dispAssets} = ${total}`);
        return total;
      });
    },
    // Cashflow from financing activities = sum of all financing items
    cashflowFinancing: (equityIdx, borrowProceedsIdx, borrowDecreaseIdx, borrowRepayIdx, divPaidFinIdx) => {
      const equityValues = getValuesAsArray(rows[equityIdx]);
      const borrowProceedsValues = getValuesAsArray(rows[borrowProceedsIdx]);
      const borrowDecreaseValues = getValuesAsArray(rows[borrowDecreaseIdx]);
      const borrowRepayValues = getValuesAsArray(rows[borrowRepayIdx]);
      const divPaidValues = getValuesAsArray(rows[divPaidFinIdx]);
      return equityValues.map((_, idx) => {
        const equity = parseFloat(equityValues[idx]) || 0;
        const borrowProceeds = parseFloat(borrowProceedsValues[idx]) || 0;
        const borrowDecrease = parseFloat(borrowDecreaseValues[idx]) || 0;
        const borrowRepay = parseFloat(borrowRepayValues[idx]) || 0;
        const divPaid = parseFloat(divPaidValues[idx]) || 0;
        return equity + borrowProceeds + borrowDecrease + borrowRepay + divPaid;
      });
    },
    // Net increase in cash = Operating + Investing + Financing
    netIncreaseCash: (operatingIdx, investingIdx, financingIdx) => {
      if (rows[operatingIdx] && rows[investingIdx] && rows[financingIdx]) {
        const operatingValues = getValuesAsArray(rows[operatingIdx]);
        const investingValues = getValuesAsArray(rows[investingIdx]);
        const financingValues = getValuesAsArray(rows[financingIdx]);
        return operatingValues.map((_, idx) => {
          const operating = parseFloat(operatingValues[idx]) || 0;
          const investing = parseFloat(investingValues[idx]) || 0;
          const financing = parseFloat(financingValues[idx]) || 0;
          return operating + investing + financing;
        });
      }
      return [];
    },
    // Free Cash Flow = Cap Ex + Cash from operations
    freeCashFlow: (cashOpsIdx, capExIdx) => {
      if (rows[cashOpsIdx] && rows[capExIdx]) {
        const cashOpsValues = getValuesAsArray(rows[cashOpsIdx]);
        const capExValues = getValuesAsArray(rows[capExIdx]);
        return cashOpsValues.map((_, idx) => {
          const cashOps = parseFloat(cashOpsValues[idx]) || 0;
          const capEx = parseFloat(capExValues[idx]) || 0;
          const total = capEx + cashOps;
          console.log(`💰 Free Cash Flow: CapEx=${capEx} + CashOps=${cashOps} = ${total}`);
          return total;
        });
      }
      return [];
    },
    // Reinvestment = Capex + Depreciation + Non working capital
    reinvestment: (capexIdx, depreciationIdx, nonWorkingCapitalIdx) => {
      const capexValues = getValuesAsArray(rows[capexIdx]);
      const depreciationValues = getValuesAsArray(rows[depreciationIdx]);
      const nonWorkingCapitalValues = getValuesAsArray(rows[nonWorkingCapitalIdx]);
      return capexValues.map((_, idx) => {
        const capex = parseFloat(capexValues[idx]) || 0;
        const depreciation = parseFloat(depreciationValues[idx]) || 0;
        const nonWorkingCapital = parseFloat(nonWorkingCapitalValues[idx]) || 0;
        return capex + depreciation + nonWorkingCapital;
      });
    }
  };
  return calculations;
};

// Find row index by name
export const findRowIndex = (rows, rowName) => {
  if (!rows || !Array.isArray(rows)) {
    return -1;
  }
  
  const lowerName = rowName.toLowerCase().trim();
  
  // Handle special case: Revenue/TurnoverRevenue are interchangeable
  if (lowerName === 'revenue' || lowerName === 'turnoverrevenue') {
    const idx = rows.findIndex(row => row && row.name && 
      (row.name.toLowerCase().trim() === 'revenue' || row.name.toLowerCase().trim() === 'turnoverrevenue')
    );
    return idx;
  }
  
  return rows.findIndex(row => 
    row && row.name && row.name.toLowerCase().trim() === lowerName
  );
};

// Find the Nth occurrence of a row by name (for duplicate row names)
export const findRowIndexOccurrence = (rows, rowName, occurrence = 1) => {
  if (!rows || !Array.isArray(rows) || occurrence < 1) {
    return -1;
  }
  
  const lowerName = rowName.toLowerCase().trim();
  let count = 0;
  
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row && row.name && row.name.toLowerCase().trim() === lowerName) {
      count++;
      if (count === occurrence) {
        return i;
      }
    }
  }
  
  return -1;
};

// Calculate cross-section metrics (e.g., EPS that needs both Income Statement and Share Data)
export const calculateCrossSectionMetrics = (allStatements) => {
  if (!allStatements) return;
  
  const incomeStatement = allStatements.incomestatement;
  const balanceSheet = allStatements.balancesheet;
  const cashFlow = allStatements.cashflow;
  const shareData = allStatements.shareunitdata;
  const capital = allStatements.capital;
  
  // Calculate EPS metrics (Income Statement + Share Data)
  if (incomeStatement && shareData) {
    console.log('📊 Starting EPS calculations...');
    const basicEpsIdx = findRowIndex(incomeStatement, 'Basic earnings per share');
    const dilutedEpsIdx = findRowIndex(incomeStatement, 'Diluted earnings per share');
    const headlineEpsIdx = findRowIndex(incomeStatement, 'Headline earnings per share');
    const compIncomeOwnersIdx = findRowIndex(incomeStatement, 'Comprehensive income attributable to owners of parent');
    const basicIncomeOwnersIdx = findRowIndex(incomeStatement, 'Basic income attributable to owners of parent');
    const issuedSharesIdx = findRowIndex(shareData, 'Issued Shares');
    
    console.log('  Row indices found:');
    console.log('    Basic EPS:', basicEpsIdx);
    console.log('    Diluted EPS:', dilutedEpsIdx);
    console.log('    Headline EPS:', headlineEpsIdx);
    console.log('    Comprehensive income attributable to owners:', compIncomeOwnersIdx);
    console.log('    Issued Shares:', issuedSharesIdx);
    
    if (compIncomeOwnersIdx !== -1 && issuedSharesIdx !== -1) {
      const compIncomeValues = getValuesAsArray(incomeStatement[compIncomeOwnersIdx]);
      const sharesValues = getValuesAsArray(shareData[issuedSharesIdx]);
      
      console.log('  📈 Comprehensive income values:', compIncomeValues);
      console.log('  📈 Issued Shares values:', sharesValues);
      
      // Calculate Basic EPS = (Comprehensive income owners / Issued Shares) × 100
      if (basicEpsIdx !== -1) {
        incomeStatement[basicEpsIdx].values = compIncomeValues.map((income, idx) => {
          const incomeVal = parseFloat(income) || 0;
          const shares = parseFloat(sharesValues[idx]) || 0;
          if (shares === 0) {
            console.log(`  ⚠️ Year ${idx}: Shares = 0, skipping Basic EPS`);
            return 0;
          }
          const result = (incomeVal / shares) * 100;
          console.log(`  ✅ Year ${idx}: Basic EPS = (${incomeVal} / ${shares}) × 100 = ${result.toFixed(2)}`);
          return result;
        });
      }
      
      // Calculate Headline earnings per share (same as Basic EPS)
      if (headlineEpsIdx !== -1) {
        incomeStatement[headlineEpsIdx].values = compIncomeValues.map((income, idx) => {
          const incomeVal = parseFloat(income) || 0;
          const shares = parseFloat(sharesValues[idx]) || 0;
          if (shares === 0) return 0;
          return (incomeVal / shares) * 100;
        });
      }
    } else {
      console.log('  ⚠️ Cannot calculate Basic/Headline EPS: Missing required rows');
      if (compIncomeOwnersIdx === -1) console.log('    Missing: Comprehensive income attributable to owners of parent');
      if (issuedSharesIdx === -1) console.log('    Missing: Issued Shares');
    }
    
    // Calculate Diluted EPS = (Total Comprehensive Income / Issued Shares) × 100
    const totalCompIncomeIdx = findRowIndex(incomeStatement, 'Total comprehensive income');
    if (dilutedEpsIdx !== -1 && totalCompIncomeIdx !== -1 && issuedSharesIdx !== -1) {
      const totalCompIncomeValues = getValuesAsArray(incomeStatement[totalCompIncomeIdx]);
      const sharesValues = getValuesAsArray(shareData[issuedSharesIdx]);
      
      console.log('  📈 Diluted EPS calculation:');
      console.log('    Total comprehensive income index:', totalCompIncomeIdx);
      console.log('    Total comprehensive income values:', totalCompIncomeValues);
      
      incomeStatement[dilutedEpsIdx].values = totalCompIncomeValues.map((income, idx) => {
        const incomeVal = parseFloat(income) || 0;
        const shares = parseFloat(sharesValues[idx]) || 0;
        if (shares === 0) {
          console.log(`  ⚠️ Year ${idx}: Shares = 0, skipping Diluted EPS`);
          return 0;
        }
        const result = (incomeVal / shares) * 100;
        console.log(`  ✅ Year ${idx}: Diluted EPS = (${incomeVal} / ${shares}) × 100 = ${result.toFixed(2)}`);
        return result;
      });
    } else {
      console.log('  ⚠️ Cannot calculate Diluted EPS: Missing required rows');
      if (dilutedEpsIdx === -1) console.log('    Missing: Diluted earnings per share');
      if (totalCompIncomeIdx === -1) console.log('    Missing: Total comprehensive income');
      if (issuedSharesIdx === -1) console.log('    Missing: Issued Shares');
    }
  }
  // Calculate Cash generated per share (Cash Flow + Share Data)
  if (cashFlow && shareData) {
    const cashPerShareIdx = findRowIndex(cashFlow, 'Cash generated per share');
    const netCashOpIdx = findRowIndex(cashFlow, 'Net cashflow from operating activities');
    const issuedSharesIdx = findRowIndex(shareData, 'Issued Shares');
    
    if (cashPerShareIdx !== -1 && netCashOpIdx !== -1 && issuedSharesIdx !== -1) {
      const netCashOpValues = getValuesAsArray(cashFlow[netCashOpIdx]);
      const sharesValues = getValuesAsArray(shareData[issuedSharesIdx]);
      
      // Calculate Cash generated per share = (Net cashflow from operating / Issued Shares) × 100
      cashFlow[cashPerShareIdx].values = netCashOpValues.map((cashflow, idx) => {
        const cashflowVal = parseFloat(cashflow) || 0;
        const shares = parseFloat(sharesValues[idx]) || 0;
        if (shares === 0) return 0;
        return (cashflowVal / shares) * 100;
      });
    }
  }
  
  // Calculate Market Capitalization (Share Data)
  if (shareData) {
    const mrktCapIdx = findRowIndex(shareData, 'MrktCap($000s)');
    const issuedSharesIdx = findRowIndex(shareData, 'Issued Shares');
    const sharePriceIdx = findRowIndex(shareData, 'Share price (cents)');
    
    console.log('💰 Calculating MrktCap($000s)...');
    console.log('  MrktCap index:', mrktCapIdx);
    console.log('  Issued Shares index:', issuedSharesIdx);
    console.log('  Share price index:', sharePriceIdx);
    
    if (mrktCapIdx !== -1 && issuedSharesIdx !== -1 && sharePriceIdx !== -1) {
      const sharesValues = getValuesAsArray(shareData[issuedSharesIdx]);
      const sharePriceValues = getValuesAsArray(shareData[sharePriceIdx]);
      
      // Calculate MrktCap = Issued Shares × Share price (cents) / 100
      shareData[mrktCapIdx].values = sharesValues.map((shares, idx) => {
        const sharesVal = parseFloat(shares) || 0;
        const priceVal = parseFloat(sharePriceValues[idx]) || 0;
        const mrktCap = (sharesVal * priceVal) / 100;
        console.log(`  MrktCap calc: Shares=${sharesVal} × Price=${priceVal} / 100 = ${mrktCap}`);
        return mrktCap;
      });
      console.log('  ✅ MrktCap($000s) calculated:', shareData[mrktCapIdx].values);
    } else {
      console.log('  ⚠️ Some rows not found for MrktCap calculation');
    }
  }
  
  // Calculate Sales per share (Income Statement + Share Data)
  if (incomeStatement && shareData) {
    const salesPerShareIdx = findRowIndex(incomeStatement, 'Sales/share');
    const revenueIdx = findRowIndex(incomeStatement, 'Revenue');
    const issuedSharesIdx = findRowIndex(shareData, 'Issued Shares');
    
    if (salesPerShareIdx !== -1 && revenueIdx !== -1 && issuedSharesIdx !== -1) {
      const revenueValues = getValuesAsArray(incomeStatement[revenueIdx]);
      const sharesValues = getValuesAsArray(shareData[issuedSharesIdx]);
      
      // Calculate Sales/share = Revenue / Issued Shares
      incomeStatement[salesPerShareIdx].values = revenueValues.map((revenue, idx) => {
        const revenueVal = parseFloat(revenue) || 0;
        const shares = parseFloat(sharesValues[idx]) || 0;
        if (shares === 0) return 0;
        return revenueVal / shares;
      });
    }
  }
  
  // Calculate NAV per share (Balance Sheet + Share Data) → saves to Share/Unit Data
  if (balanceSheet && shareData) {
    const navPerShareIdx = findRowIndex(shareData, 'NAV/Share');
    const totalEquityIdx = findRowIndex(balanceSheet, 'Total Equity');
    const issuedSharesIdx = findRowIndex(shareData, 'Issued Shares');
    
    console.log('💰 Calculating NAV/Share...');
    console.log('  NAV/Share index in Share Data:', navPerShareIdx);
    console.log('  Total Equity index in Balance Sheet:', totalEquityIdx);
    console.log('  Issued Shares index in Share Data:', issuedSharesIdx);
    
    if (navPerShareIdx !== -1 && totalEquityIdx !== -1 && issuedSharesIdx !== -1) {
      const totalEquityValues = getValuesAsArray(balanceSheet[totalEquityIdx]);
      const sharesValues = getValuesAsArray(shareData[issuedSharesIdx]);
      
      console.log('  Total Equity values:', totalEquityValues);
      console.log('  Issued Shares values:', sharesValues);
      
      // Calculate NAV/Share = (Total Equity / Issued Shares) × 100
      shareData[navPerShareIdx].values = totalEquityValues.map((equity, idx) => {
        const equityVal = parseFloat(equity) || 0;
        const shares = parseFloat(sharesValues[idx]) || 0;
        if (shares === 0) return 0;
        const navPerShare = (equityVal / shares) * 100;
        console.log(`  NAV/Share calc: Equity=${equityVal} / Shares=${shares} × 100 = ${navPerShare}`);
        return navPerShare;
      });
      console.log('  ✅ NAV/Share calculated:', shareData[navPerShareIdx].values);
    } else {
      console.log('  ⚠️ Some rows not found for NAV/Share calculation');
    }
  }
  
  // Sync EPS/Share in Share Data from Basic earnings per share in Income Statement
  if (incomeStatement && shareData) {
    const epsShareIdx = findRowIndex(shareData, 'EPS/Share');
    const basicEpsIdx = findRowIndex(incomeStatement, 'Basic earnings per share');
    
    if (epsShareIdx !== -1 && basicEpsIdx !== -1) {
      const basicEpsValues = getValuesAsArray(incomeStatement[basicEpsIdx]);
      console.log('📋 Syncing EPS/Share from Basic earnings per share:', basicEpsValues);
      shareData[epsShareIdx].values = [...basicEpsValues];
      console.log('  ✅ EPS/Share synced:', shareData[epsShareIdx].values);
    }
  }
  
  // Calculate Reinvestment rate (Cash Flow + Income Statement)
  if (cashFlow && incomeStatement) {
    const reinvestmentRateIdx = findRowIndex(cashFlow, 'Reinvestment rate');
    const reinvestmentIdx = findRowIndex(cashFlow, 'Reinvestment');
    const revenueIdx = findRowIndex(incomeStatement, 'Revenue');
    
    if (reinvestmentRateIdx !== -1 && reinvestmentIdx !== -1 && revenueIdx !== -1) {
      const reinvestmentValues = getValuesAsArray(cashFlow[reinvestmentIdx]);
      const revenueValues = getValuesAsArray(incomeStatement[revenueIdx]);
      
      // Calculate Reinvestment rate = Reinvestment / Revenue
      cashFlow[reinvestmentRateIdx].values = reinvestmentValues.map((reinvestment, idx) => {
        const reinvestmentVal = parseFloat(reinvestment) || 0;
        const revenueVal = parseFloat(revenueValues[idx]) || 0;
        if (revenueVal === 0) return 0;
        return (reinvestmentVal / revenueVal) * 100; // Return as percentage
      });
    }
  }
  
  // Sync Capital expenditure across sections (Cash Flow → Capital)
  if (cashFlow && capital) {
    const capitalExpIdx = findRowIndex(cashFlow, 'Capital expenditure');
    const capExIdx = findRowIndex(capital, 'Capex');
    
    if (capitalExpIdx !== -1 && capExIdx !== -1) {
      const capitalExpValues = getValuesAsArray(cashFlow[capitalExpIdx]);
      
      // Only sync if Capital expenditure has calculated values
      const hasValues = capitalExpValues.some(v => v !== '' && v !== null && v !== undefined && v !== 0);
      
      if (hasValues) {
        console.log('📋 Cross-section sync: Capital expenditure → Capex (Capital section)');
        capital[capExIdx].values = [...capitalExpValues];
      }
    }
  }
  
  // Calculate Invested Capital (Balance Sheet → Capital section)
  // Invested Capital = Interest bearing borrowings (NC) + Finance lease liabilities (CURRENT) + Interest bearing borrowings (C) + Total Equity - Cash
  if (balanceSheet && capital) {
    console.log('🔷 Starting Capital section calculations...');
    console.log('🔷 Balance Sheet rows available:', balanceSheet?.length);
    console.log('🔷 Capital rows available:', capital?.length);
    
    const investedCapitalIdx = findRowIndex(capital, 'Invested capital');
    
    if (investedCapitalIdx !== -1) {
      // Find both Interest bearing borrowings rows (non-current and current)
      const intBearingIndices = [];
      const finLeaseIndices = [];
      balanceSheet.forEach((row, idx) => {
        if (row && row.name === 'Interest bearing borrowings') {
          intBearingIndices.push(idx);
        }
        if (row && row.name === 'Finance lease liabilities') {
          finLeaseIndices.push(idx);
        }
      });
      
      const totalEquityIdx = findRowIndex(balanceSheet, 'Total Equity');
      const cashEquivIdx = findRowIndex(balanceSheet, 'Cash and equivalents');
      
      console.log('💰 Calculating Invested Capital (cross-section)...');
      console.log('  Interest bearing borrowings indices:', intBearingIndices);
      console.log('  Finance lease liabilities indices:', finLeaseIndices);
      console.log('  Total Equity index:', totalEquityIdx);
      console.log('  Cash and equivalents index:', cashEquivIdx);
      
      if (intBearingIndices.length === 2 && finLeaseIndices.length === 2 && totalEquityIdx !== -1 && cashEquivIdx !== -1) {
        const intBearingNCValues = getValuesAsArray(balanceSheet[intBearingIndices[0]]);
        const finLeaseCValues = getValuesAsArray(balanceSheet[finLeaseIndices[1]]); // Current only
        const intBearingCValues = getValuesAsArray(balanceSheet[intBearingIndices[1]]);
        const totalEquityValues = getValuesAsArray(balanceSheet[totalEquityIdx]);
        const cashEquivValues = getValuesAsArray(balanceSheet[cashEquivIdx]);
        
        capital[investedCapitalIdx].values = intBearingNCValues.map((_, idx) => {
          const intBearingNC = parseFloat(intBearingNCValues[idx]) || 0;
          const finLeaseC = parseFloat(finLeaseCValues[idx]) || 0;
          const intBearingC = parseFloat(intBearingCValues[idx]) || 0;
          const totalEquity = parseFloat(totalEquityValues[idx]) || 0;
          const cashEquiv = parseFloat(cashEquivValues[idx]) || 0;
          const total = intBearingNC + finLeaseC + intBearingC + totalEquity - cashEquiv;
          console.log(`  💰 Invested Capital[${idx}]: IntBearingNC=${intBearingNC} + FinLeaseCURRENT=${finLeaseC} + IntBearingC=${intBearingC} + TotalEquity=${totalEquity} - Cash=${cashEquiv} = ${total}`);
          return total;
        });
        console.log('  ✅ Invested Capital calculated and saved to Capital section:', capital[investedCapitalIdx].values);
      } else {
        console.log('  ⚠️ Some rows not found for Invested Capital calculation');
        console.log('    Need 2 Interest bearing borrowings, 2 Finance lease, Total Equity, Cash');
        console.log('    Found:', intBearingIndices.length, 'int bearing,', finLeaseIndices.length, 'fin lease');
      }
    }
  }
  
  // Sync Depreciation (Income Statement → Capital section)
  if (incomeStatement && capital) {
    const depreciationCapitalIdx = findRowIndex(capital, 'Depreciation');
    const depreciationIncomeIdx = findRowIndex(incomeStatement, 'Depreciation');
    
    if (depreciationCapitalIdx !== -1 && depreciationIncomeIdx !== -1) {
      const depreciationValues = getValuesAsArray(incomeStatement[depreciationIncomeIdx]);
      capital[depreciationCapitalIdx].values = [...depreciationValues];
      console.log('📋 Synced Depreciation: Income Statement → Capital');
    }
  }
  
  // Sync Non-working capital (Balance Sheet → Capital section)
  if (balanceSheet && capital) {
    const nonWorkingCapitalIdx = findRowIndex(capital, 'Non-working capital');
    const nonWorkingCapitalBSIdx = findRowIndex(balanceSheet, 'Non working capital');
    
    if (nonWorkingCapitalIdx !== -1 && nonWorkingCapitalBSIdx !== -1) {
      const nonWorkingCapitalValues = getValuesAsArray(balanceSheet[nonWorkingCapitalBSIdx]);
      capital[nonWorkingCapitalIdx].values = [...nonWorkingCapitalValues];
      console.log('📋 Synced Non-working capital: Balance Sheet → Capital');
    }
  }
  
  // Sync Shares Outstanding (Share Data → Capital section)
  if (shareData && capital) {
    const sharesOutstandingIdx = findRowIndex(capital, 'Shares Outstanding');
    const issuedSharesIdx = findRowIndex(shareData, 'Issued Shares');
    
    if (sharesOutstandingIdx !== -1 && issuedSharesIdx !== -1) {
      const issuedSharesValues = getValuesAsArray(shareData[issuedSharesIdx]);
      capital[sharesOutstandingIdx].values = [...issuedSharesValues];
      console.log('📋 Synced Shares Outstanding: Share Data → Capital');
    }
  }
  
  // Sync Equity Value (Balance Sheet → Capital section)
  if (balanceSheet && capital) {
    const equityValueIdx = findRowIndex(capital, 'Equity Value');
    const totalEquityIdx = findRowIndex(balanceSheet, 'Total Equity');
    
    if (equityValueIdx !== -1 && totalEquityIdx !== -1) {
      const totalEquityValues = getValuesAsArray(balanceSheet[totalEquityIdx]);
      capital[equityValueIdx].values = [...totalEquityValues];
      console.log('📋 Synced Equity Value: Balance Sheet → Capital');
    }
  }
  
  // Sync Cash (Balance Sheet → Capital section)
  if (balanceSheet && capital) {
    const cashCapitalIdx = findRowIndex(capital, 'Cash');
    const cashEquivIdx = findRowIndex(balanceSheet, 'Cash and equivalents');
    
    if (cashCapitalIdx !== -1 && cashEquivIdx !== -1) {
      const cashEquivValues = getValuesAsArray(balanceSheet[cashEquivIdx]);
      capital[cashCapitalIdx].values = [...cashEquivValues];
      console.log('📋 Synced Cash: Balance Sheet → Capital');
    }
  }
  
  // Calculate Debt (Balance Sheet → Capital section)
  // Debt = Interest bearing borrowings (NC) + Interest bearing borrowings (C) + Finance lease (NC) + Finance lease (C) + Short term debt
  if (balanceSheet && capital) {
    const debtIdx = findRowIndex(capital, 'Debt');
    
    if (debtIdx !== -1) {
      // Find all borrowing rows
      const intBearingIndices = [];
      const finLeaseIndices = [];
      balanceSheet.forEach((row, idx) => {
        if (row && row.name === 'Interest bearing borrowings') {
          intBearingIndices.push(idx);
        }
        if (row && row.name === 'Finance lease liabilities') {
          finLeaseIndices.push(idx);
        }
      });
      
      const shortTermDebtIdx = findRowIndex(balanceSheet, 'Short term debt');
      
      console.log('💰 Calculating Total Debt...');
      console.log('  Interest bearing borrowings indices:', intBearingIndices);
      console.log('  Finance lease liabilities indices:', finLeaseIndices);
      console.log('  Short term debt index:', shortTermDebtIdx);
      
      if (intBearingIndices.length === 2 && finLeaseIndices.length === 2) {
        const intBearingNCValues = getValuesAsArray(balanceSheet[intBearingIndices[0]]);
        const intBearingCValues = getValuesAsArray(balanceSheet[intBearingIndices[1]]);
        const finLeaseNCValues = getValuesAsArray(balanceSheet[finLeaseIndices[0]]);
        const finLeaseCValues = getValuesAsArray(balanceSheet[finLeaseIndices[1]]);
        const shortTermDebtValues = shortTermDebtIdx !== -1 ? getValuesAsArray(balanceSheet[shortTermDebtIdx]) : [];
        
        capital[debtIdx].values = intBearingNCValues.map((_, idx) => {
          const intBearingNC = parseFloat(intBearingNCValues[idx]) || 0;
          const intBearingC = parseFloat(intBearingCValues[idx]) || 0;
          const finLeaseNC = parseFloat(finLeaseNCValues[idx]) || 0;
          const finLeaseC = parseFloat(finLeaseCValues[idx]) || 0;
          const shortTermDebt = parseFloat(shortTermDebtValues[idx]) || 0;
          const totalDebt = intBearingNC + intBearingC + finLeaseNC + finLeaseC + shortTermDebt;
          console.log(`  💰 Debt[${idx}]: IntBearingNC=${intBearingNC} + IntBearingC=${intBearingC} + FinLeaseNC=${finLeaseNC} + FinLeaseC=${finLeaseC} + ShortTerm=${shortTermDebt} = ${totalDebt}`);
          return totalDebt;
        });
        console.log('  ✅ Total Debt calculated:', capital[debtIdx].values);
      }
    }
  }
  
  // Calculate Net Debt (Capital section)
  // Net Debt = Debt - Cash
  if (capital) {
    const netDebtIdx = findRowIndex(capital, 'Net Debt');
    const debtIdx = findRowIndex(capital, 'Debt');
    const cashIdx = findRowIndex(capital, 'Cash');
    
    if (netDebtIdx !== -1 && debtIdx !== -1 && cashIdx !== -1) {
      const debtValues = getValuesAsArray(capital[debtIdx]);
      const cashValues = getValuesAsArray(capital[cashIdx]);
      
      capital[netDebtIdx].values = debtValues.map((debt, idx) => {
        const debtVal = parseFloat(debt) || 0;
        const cashVal = parseFloat(cashValues[idx]) || 0;
        const netDebt = debtVal - cashVal;
        console.log(`  💰 Net Debt[${idx}]: Debt=${debtVal} - Cash=${cashVal} = ${netDebt}`);
        return netDebt;
      });
      console.log('  ✅ Net Debt calculated:', capital[netDebtIdx].values);
    }
  }
  
  // Sync Minority Interest (Balance Sheet → Capital section)
  if (balanceSheet && capital) {
    const minorityInterestCapitalIdx = findRowIndex(capital, 'Minority Interest');
    const minorityInterestBSIdx = findRowIndex(balanceSheet, 'Minority interest');
    
    if (minorityInterestCapitalIdx !== -1 && minorityInterestBSIdx !== -1) {
      const minorityInterestValues = getValuesAsArray(balanceSheet[minorityInterestBSIdx]);
      capital[minorityInterestCapitalIdx].values = [...minorityInterestValues];
      console.log('📋 Synced Minority Interest: Balance Sheet → Capital');
    }
  }
  
  // Calculate Total Capital (Capital section)
  // Total Capital = Debt + Equity Value
  if (capital) {
    const totalCapitalIdx = findRowIndex(capital, 'Total Capital');
    const debtIdx = findRowIndex(capital, 'Debt');
    const equityValueIdx = findRowIndex(capital, 'Equity Value');
    
    if (totalCapitalIdx !== -1 && debtIdx !== -1 && equityValueIdx !== -1) {
      const debtValues = getValuesAsArray(capital[debtIdx]);
      const equityValues = getValuesAsArray(capital[equityValueIdx]);
      
      capital[totalCapitalIdx].values = debtValues.map((debt, idx) => {
        const debtVal = parseFloat(debt) || 0;
        const equityVal = parseFloat(equityValues[idx]) || 0;
        const totalCapital = debtVal + equityVal;
        console.log(`  💰 Total Capital[${idx}]: Debt=${debtVal} + Equity=${equityVal} = ${totalCapital}`);
        return totalCapital;
      });
      console.log('  ✅ Total Capital calculated:', capital[totalCapitalIdx].values);
    }
  }
  
  // Calculate Reinvestment (Capital section)
  // Reinvestment = Capex - Depreciation + Non-working capital
  if (capital) {
    const reinvestmentIdx = findRowIndex(capital, 'Reinvestment');
    const capexIdx = findRowIndex(capital, 'Capex');
    const depreciationIdx = findRowIndex(capital, 'Depreciation');
    const nonWorkingCapitalIdx = findRowIndex(capital, 'Non-working capital');
    
    if (reinvestmentIdx !== -1 && capexIdx !== -1 && depreciationIdx !== -1 && nonWorkingCapitalIdx !== -1) {
      const capexValues = getValuesAsArray(capital[capexIdx]);
      const depreciationValues = getValuesAsArray(capital[depreciationIdx]);
      const nonWorkingCapitalValues = getValuesAsArray(capital[nonWorkingCapitalIdx]);
      
      capital[reinvestmentIdx].values = capexValues.map((capex, idx) => {
        const capexVal = parseFloat(capex) || 0;
        const depreciationVal = parseFloat(depreciationValues[idx]) || 0;
        const nonWorkingCapitalVal = parseFloat(nonWorkingCapitalValues[idx]) || 0;
        const reinvestment = capexVal - depreciationVal + nonWorkingCapitalVal;
        console.log(`  💰 Reinvestment[${idx}]: Capex=${capexVal} - Depreciation=${depreciationVal} + NonWorkingCapital=${nonWorkingCapitalVal} = ${reinvestment}`);
        return reinvestment;
      });
      console.log('  ✅ Reinvestment calculated:', capital[reinvestmentIdx].values);
    }
  }
  
  // Calculate Reinvestment rate (Capital section)
  // Reinvestment rate = Reinvestment / Revenue
  if (incomeStatement && capital) {
    const reinvestmentRateIdx = findRowIndex(capital, 'Reinvestment rate');
    const reinvestmentIdx = findRowIndex(capital, 'Reinvestment');
    const revenueIdx = findRowIndex(incomeStatement, 'Revenue');
    
    if (reinvestmentRateIdx !== -1 && reinvestmentIdx !== -1 && revenueIdx !== -1) {
      const reinvestmentValues = getValuesAsArray(capital[reinvestmentIdx]);
      const revenueValues = getValuesAsArray(incomeStatement[revenueIdx]);
      
      capital[reinvestmentRateIdx].values = reinvestmentValues.map((reinvestment, idx) => {
        const reinvestmentVal = parseFloat(reinvestment) || 0;
        const revenueVal = parseFloat(revenueValues[idx]) || 0;
        if (revenueVal === 0) return 0;
        const reinvestmentRate = (reinvestmentVal / revenueVal) * 100; // Return as percentage
        console.log(`  💰 Reinvestment rate[${idx}]: Reinvestment=${reinvestmentVal} / Revenue=${revenueVal} × 100 = ${reinvestmentRate}%`);
        return reinvestmentRate;
      });
      console.log('  ✅ Reinvestment rate calculated:', capital[reinvestmentRateIdx].values);
    }
  }
  
  // Calculate ROIC (Return on Invested Capital)
  // ROIC = EBIT / Invested Capital
  if (incomeStatement && capital) {
    const roicIdx = findRowIndex(capital, 'ROIC');
    const ebitIdx = findRowIndex(incomeStatement, 'Earnings before interest and tax (EBIT)');
    const investedCapitalIdx = findRowIndex(capital, 'Invested capital');
    
    if (roicIdx !== -1 && ebitIdx !== -1 && investedCapitalIdx !== -1) {
      const ebitValues = getValuesAsArray(incomeStatement[ebitIdx]);
      const investedCapitalValues = getValuesAsArray(capital[investedCapitalIdx]);
      
      capital[roicIdx].values = ebitValues.map((ebit, idx) => {
        const ebitVal = parseFloat(ebit) || 0;
        const investedCapitalVal = parseFloat(investedCapitalValues[idx]) || 0;
        if (investedCapitalVal === 0) return 0;
        const roic = (ebitVal / investedCapitalVal) * 100; // Return as percentage
        console.log(`  💰 ROIC[${idx}]: EBIT=${ebitVal} / InvestedCapital=${investedCapitalVal} × 100 = ${roic}%`);
        return roic;
      });
      console.log('  ✅ ROIC calculated:', capital[roicIdx].values);
    }
  }
};

// Recalculate all totals for a section
export const recalculateSection = (sectionKey, rows) => {
  if (!rows || !Array.isArray(rows)) {
    console.warn('⚠️ recalculateSection called with invalid rows');
    return [];
  }
  
  console.log('🔧 recalculateSection - Input rows:', rows.length);
  
  // CRITICAL: Preserve ALL existing data, don't reset anything
  const newRows = rows.filter(row => row !== null && row !== undefined).map(row => {
    // Deep clone to avoid mutation
    const clonedRow = JSON.parse(JSON.stringify(row));
    
    // Ensure values exists (but preserve existing values!)
    if (!clonedRow.values) {
      clonedRow.values = [];
    }
    
    return clonedRow;
  });
  
  console.log('🔧 After cloning, rows:', newRows.length);
  console.log('🔧 Sample row 0:', newRows[0]?.name, '- values:', newRows[0]?.values);
  
  if (sectionKey === 'incomestatement') {
    // Check Profit before depreciation BEFORE any calculations
    const profitBeforeDepIdx = findRowIndex(newRows, 'Profit before depreciation and fair value adjustments');
    if (profitBeforeDepIdx !== -1) {
      console.log('🔍 BEFORE CALC - Profit before depreciation values:', newRows[profitBeforeDepIdx].values);
    }
    
    // Calculate Gross Profit
    const revenueIdx = findRowIndex(newRows, 'Revenue');
    const costOfSalesIdx = findRowIndex(newRows, 'Cost of sales');
    const grossProfitIdx = findRowIndex(newRows, 'Gross Profit');
    
    if (revenueIdx !== -1 && costOfSalesIdx !== -1 && grossProfitIdx !== -1) {
      const calc = calculateIncomeStatementTotals(newRows);
      newRows[grossProfitIdx].values = calc.grossProfit(revenueIdx, costOfSalesIdx);
    }
    
    // Calculate Operating profit
    const opProfitIdx = findRowIndex(newRows, 'Operating profit');
    if (opProfitIdx !== -1 && profitBeforeDepIdx !== -1) {
      const depIdx = findRowIndex(newRows, 'Depreciation');
      const otherIncomeIdx = findRowIndex(newRows, 'Other operating income');
      const adminIdx = findRowIndex(newRows, 'Administration expenses');
      
      console.log('🧮 Calculating Operating Profit using:');
      console.log('  - Profit before dep (idx:', profitBeforeDepIdx, '):', newRows[profitBeforeDepIdx]?.values);
      console.log('  - Depreciation (idx:', depIdx, '):', newRows[depIdx]?.values);
      console.log('  - Other income (idx:', otherIncomeIdx, '):', newRows[otherIncomeIdx]?.values);
      console.log('  - Admin exp (idx:', adminIdx, '):', newRows[adminIdx]?.values);
      
      const calc = calculateIncomeStatementTotals(newRows);
      newRows[opProfitIdx].values = calc.operatingProfit(profitBeforeDepIdx, depIdx, otherIncomeIdx, adminIdx);
      
      console.log('✅ Operating Profit calculated:', newRows[opProfitIdx].values);
      
      // VERIFY: Profit before depreciation should NOT have changed
      console.log('✅ AFTER CALC - Profit before depreciation values:', newRows[profitBeforeDepIdx].values);
    }
    
    // Calculate EBT
    const ebtIdx = findRowIndex(newRows, 'Income Before Tax (EBT)');
    if (ebtIdx !== -1) {
      const ebitIdx = findRowIndex(newRows, 'Earnings before interest and tax (EBIT)');
      const finCostIdx = findRowIndex(newRows, 'Finance costs');
      const intRecIdx = findRowIndex(newRows, 'Interest received');
      const netMonIdx = findRowIndex(newRows, 'Net monetary loss');
      const netIntIdx = findRowIndex(newRows, 'Net interest paid');
      const fvIdx = findRowIndex(newRows, 'Fair value adjustments');
      const jvIdx = findRowIndex(newRows, 'Share of profit from joint venture');
      const opProfitIdx = findRowIndex(newRows, 'Operating profit');
      const calc = calculateIncomeStatementTotals(newRows);
      newRows[ebtIdx].values = calc.ebt(ebitIdx, finCostIdx, intRecIdx, netMonIdx, netIntIdx, fvIdx, jvIdx, opProfitIdx);
    }
    
    // Calculate Profit from continuing operations
    const profitContIdx = findRowIndex(newRows, 'Profit from continuing operations');
    if (profitContIdx !== -1) {
      console.log('🔍 Found "Profit from continuing operations" at index:', profitContIdx);
      console.log('Current row before calc:', JSON.stringify(newRows[profitContIdx]));
      
      const taxIdx = findRowIndex(newRows, 'Tax');
      console.log('🔍 EBT index:', ebtIdx, 'Tax index:', taxIdx);
      
      if (ebtIdx !== -1) {
        // Get current values
        const ebtRow = newRows[ebtIdx];
        const taxRow = newRows[taxIdx];
        console.log('EBT row values:', ebtRow?.values);
        console.log('Tax row values:', taxRow?.values);
        
        const calc = calculateIncomeStatementTotals(newRows);
        const calculatedValues = calc.profitFromContinuing(ebtIdx, taxIdx);
        console.log('📊 Calculated values for Profit from continuing:', calculatedValues);
        
        // Ensure values is an array
        if (Array.isArray(calculatedValues)) {
          newRows[profitContIdx].values = calculatedValues;
          console.log('✅ Assigned to row:', newRows[profitContIdx].values);
        } else {
          console.error('❌ Calculated values is not an array:', typeof calculatedValues);
        }
      } else {
        console.warn('⚠️ Cannot calculate Profit from continuing - EBT not found');
      }
    } else {
      console.warn('⚠️ Row "Profit from continuing operations" not found in statement');
      console.log('Available rows:', newRows.map(r => r?.name).filter(Boolean));
    }
    
    // Calculate Profit for the year
    const profitIdx = findRowIndex(newRows, 'Profit for the year');
    if (profitIdx !== -1) {
      console.log('🔍 Found "Profit for the year" at index:', profitIdx);
      console.log('Current row before calc:', JSON.stringify(newRows[profitIdx]));
      
      if (profitContIdx !== -1) {
      const discOpsIdx = findRowIndex(newRows, 'Profit from discontinued operations');
        console.log('🔍 Profit from continuing index:', profitContIdx, 'Discontinued ops index:', discOpsIdx);
        
        // Get current values
        const profitContRow = newRows[profitContIdx];
        const discOpsRow = newRows[discOpsIdx];
        console.log('Profit from continuing row values:', profitContRow?.values);
        console.log('Discontinued ops row values:', discOpsRow?.values);
        
      const calc = calculateIncomeStatementTotals(newRows);
        const calculatedValues = calc.profitForYear(profitContIdx, discOpsIdx);
        console.log('📊 Calculated values for Profit for the year:', calculatedValues);
        
        // Ensure values is an array
        if (Array.isArray(calculatedValues)) {
          newRows[profitIdx].values = calculatedValues;
          console.log('✅ Assigned to row:', newRows[profitIdx].values);
        } else {
          console.error('❌ Calculated values is not an array:', typeof calculatedValues);
        }
      } else {
        console.warn('⚠️ Cannot calculate Profit for the year - Profit from continuing not found');
      }
    } else {
      console.warn('⚠️ Row "Profit for the year" not found in statement');
    }
    
    // Calculate Total comprehensive income
    const totalCompIdx = findRowIndex(newRows, 'Total comprehensive income');
    if (profitIdx !== -1 && totalCompIdx !== -1) {
      const ociIdx = findRowIndex(newRows, 'Other comprehensive income');
      const calc = calculateIncomeStatementTotals(newRows);
      newRows[totalCompIdx].values = calc.totalComprehensiveIncome(profitIdx, ociIdx);
    }
    
    // Calculate Income attributable to shareholders (= Profit from continuing operations)
    const incomeShareholdersIdx = findRowIndex(newRows, 'Income attributable to shareholders');
    if (incomeShareholdersIdx !== -1 && profitContIdx !== -1) {
      const calc = calculateIncomeStatementTotals(newRows);
      newRows[incomeShareholdersIdx].values = calc.incomeAttributableShareholders(profitContIdx);
      console.log('✅ Income attributable to shareholders = Profit from continuing operations');
      console.log('   Values:', newRows[incomeShareholdersIdx].values);
    }
    
    // Calculate Basic income attributable to owners of parent (NOW uses updated Income attributable)
    const basicIncomeOwnersIdx = findRowIndex(newRows, 'Basic income attributable to owners of parent');
    if (basicIncomeOwnersIdx !== -1) {
      const nciIdx = findRowIndex(newRows, 'Non controlling interests');
      if (incomeShareholdersIdx !== -1 && nciIdx !== -1) {
        const calc = calculateIncomeStatementTotals(newRows);
        newRows[basicIncomeOwnersIdx].values = calc.basicIncomeOwnersParent(incomeShareholdersIdx, nciIdx);
        console.log('✅ Basic income attributable = Income to shareholders - NCI');
      }
    }
    
    // Calculate Tax Rate = (Tax / EBT) * 100 as percentage
    const taxRateIdx = findRowIndex(newRows, 'Tax rate');
    const taxIdx = findRowIndex(newRows, 'Tax');
    if (taxRateIdx !== -1 && taxIdx !== -1 && ebtIdx !== -1) {
      console.log('🧮 Calculating Tax Rate...');
      console.log('  Tax row index:', taxIdx);
      console.log('  EBT row index:', ebtIdx);
      console.log('  Tax Rate row index:', taxRateIdx);
      const calc = calculateIncomeStatementTotals(newRows);
      newRows[taxRateIdx].values = calc.taxRate(taxIdx, ebtIdx);
      console.log('  Tax Rate values:', newRows[taxRateIdx].values);
    } else {
      console.log('⚠️ Tax Rate calculation skipped:', { taxRateIdx, taxIdx, ebtIdx });
    }
    
    // Calculate Comprehensive income attributable to owners of parent
    const compIncomeOwnersIdx = findRowIndex(newRows, 'Comprehensive income attributable to owners of parent');
    if (compIncomeOwnersIdx !== -1 && incomeShareholdersIdx !== -1) {
      const nciIdx = findRowIndex(newRows, 'Non controlling interests');
      if (nciIdx !== -1) {
        const calc = calculateIncomeStatementTotals(newRows);
        newRows[compIncomeOwnersIdx].values = calc.comprehensiveIncomeOwnersParent(incomeShareholdersIdx, nciIdx);
      }
    }
  }
  
  if (sectionKey === 'balancesheet') {
    console.log('🏦 BALANCE SHEET CALCULATIONS STARTING...');
    console.log('🏦 Total rows in Balance Sheet:', newRows.length);
    
    // NOTE: Interest bearing borrowings and Finance lease liabilities appear TWICE:
    // - Once in Non-Current Liabilities (long-term)
    // - Once in Current Liabilities (short-term)
    // They are SEPARATE values and should NOT be synced!
    
    // Calculate Total Non-current Assets
    const totalNonCurrentIdx = findRowIndex(newRows, 'Total Non current Assets');
    if (totalNonCurrentIdx !== -1) {
      const ppeIdx = findRowIndex(newRows, 'PPE');
      const defTaxIdx = findRowIndex(newRows, 'Deferred tax asset');
      const invPropIdx = findRowIndex(newRows, 'Investment in Property');
      const intangIdx = findRowIndex(newRows, 'Intangible asset');
      const invIdx = findRowIndex(newRows, 'Investments');
      const calc = calculateBalanceSheetTotals(newRows);
      newRows[totalNonCurrentIdx].values = calc.totalNonCurrentAssets(ppeIdx, defTaxIdx, invPropIdx, intangIdx, invIdx);
    }
    
    // Calculate Total Current Assets
    const totalCurrentIdx = findRowIndex(newRows, 'Total Current Assets');
    if (totalCurrentIdx !== -1) {
      const inventoriesIdx = findRowIndex(newRows, 'Inventories');
      const prepayIdx = findRowIndex(newRows, 'Prepayment and deposits');
      const receivablesIdx = findRowIndex(newRows, 'Trade and other receivables');
      const contractsIdx = findRowIndex(newRows, 'Contracts in progress and contracts receivables');
      const shortInvIdx = findRowIndex(newRows, 'Short term investments');
      const taxAssetsIdx = findRowIndex(newRows, 'Tax Assets');
      const cashIdx = findRowIndex(newRows, 'Cash and equivalents');
      const cashBankIdx = findRowIndex(newRows, 'Cash and bank balances');
      const heldForSaleIdx = findRowIndex(newRows, 'Assets classified as held for sale');
      const loansIdx = findRowIndex(newRows, 'Loans');
      const calc = calculateBalanceSheetTotals(newRows);
      newRows[totalCurrentIdx].values = calc.totalCurrentAssets(inventoriesIdx, prepayIdx, receivablesIdx, contractsIdx, shortInvIdx, taxAssetsIdx, cashIdx, cashBankIdx, heldForSaleIdx, loansIdx);
    }
    
    // Calculate Total Assets
    const totalAssetsIdx = findRowIndex(newRows, 'Total Assets');
    if (totalNonCurrentIdx !== -1 && totalCurrentIdx !== -1 && totalAssetsIdx !== -1) {
      const calc = calculateBalanceSheetTotals(newRows);
      newRows[totalAssetsIdx].values = calc.totalAssets(totalNonCurrentIdx, totalCurrentIdx);
    }
    
    // Calculate Equity attributable to equity holders of the parent
    const equityHoldersIdx = findRowIndex(newRows, 'Equity attributable to equity holders of the parent');
    if (equityHoldersIdx !== -1) {
      const shareCapitalIdx = findRowIndex(newRows, 'Share Capital');
      const sharePremiumIdx = findRowIndex(newRows, 'Share Premium');
      const nonDistribIdx = findRowIndex(newRows, 'Non-distributable reserve');
      const revalReserveIdx = findRowIndex(newRows, 'Revaluation reserve');
      const forexReserveIdx = findRowIndex(newRows, 'Foreign currency translation reserve');
      const equityLoansIdx = findRowIndex(newRows, 'Equity component of shareholders loans');
      const retainedEarnIdx = findRowIndex(newRows, 'Retained earnings');
      const calc = calculateBalanceSheetTotals(newRows);
      newRows[equityHoldersIdx].values = calc.equityAttributableToHolders(shareCapitalIdx, sharePremiumIdx, nonDistribIdx, revalReserveIdx, forexReserveIdx, equityLoansIdx, retainedEarnIdx);
    }
    
    // Calculate Total Equity
    const totalEquityIdx = findRowIndex(newRows, 'Total Equity');
    if (totalEquityIdx !== -1 && equityHoldersIdx !== -1) {
      const nciIdx = findRowIndex(newRows, 'Non-controlling interest');
      const minorityIdx = findRowIndex(newRows, 'Minority interest');
      const calc = calculateBalanceSheetTotals(newRows);
      newRows[totalEquityIdx].values = calc.totalEquity(equityHoldersIdx, nciIdx, minorityIdx);
    }
    
    // Calculate Non Current Liabilities = Deferred tax liability + Long term payable + Finance lease liabilities + Interest bearing borrowings
    const nonCurrentLiabIdx = findRowIndex(newRows, 'Non current Liabilities');
    if (nonCurrentLiabIdx !== -1) {
      const deferredTaxLiabIdx = findRowIndex(newRows, 'Deferred tax liability');
      const longTermPayableIdx = findRowIndex(newRows, 'Long term payable');
      const finLeaseIdx = findRowIndex(newRows, 'Finance lease liabilities');
      const intBearingIdx = findRowIndex(newRows, 'Interest bearing borrowings');
      
      console.log('🧮 Calculating Non Current Liabilities...');
      console.log('  Deferred tax liability index:', deferredTaxLiabIdx);
      console.log('  Long term payable index:', longTermPayableIdx);
      console.log('  Finance lease liabilities (NON-CURRENT - 1st occurrence) index:', finLeaseIdx);
      console.log('  Interest bearing borrowings (NON-CURRENT - 1st occurrence) index:', intBearingIdx);
      
      if (deferredTaxLiabIdx !== -1 && longTermPayableIdx !== -1 && finLeaseIdx !== -1 && intBearingIdx !== -1) {
        const calc = calculateBalanceSheetTotals(newRows);
        newRows[nonCurrentLiabIdx].values = calc.nonCurrentLiabilities(deferredTaxLiabIdx, longTermPayableIdx, finLeaseIdx, intBearingIdx);
        console.log('  Non Current Liabilities values:', newRows[nonCurrentLiabIdx].values);
      } else {
        console.log('⚠️ Some rows not found for Non Current Liabilities calculation');
      }
    }
    
    // Calculate Total Current Liabilities
    const totalCurrentLiabIdx = findRowIndex(newRows, 'Total Current Liabilities');
    if (totalCurrentLiabIdx !== -1) {
      const provisionsIdx = findRowIndex(newRows, 'Provisions');
      const defConsiderIdx = findRowIndex(newRows, 'Deferred consideration');
      // Use 2nd occurrence for Current Liabilities (1st is Non-Current)
      const intBearingIdx = findRowIndexOccurrence(newRows, 'Interest bearing borrowings', 2);
      const shortTermDebtIdx = findRowIndex(newRows, 'Short term debt');
      const tradePayIdx = findRowIndex(newRows, 'Trade and other payables');
      // Use 2nd occurrence for Current Liabilities (1st is Non-Current)
      const finLeaseIdx = findRowIndexOccurrence(newRows, 'Finance lease liabilities', 2);
      const subcontractorsIdx = findRowIndex(newRows, 'Subcontractors');
      const discOpsIdx = findRowIndex(newRows, 'Discontinued operations');
      const disposalIdx = findRowIndex(newRows, 'Liabilities directly associated with assets in disposal group');
      
      console.log('🧮 Calculating Total Current Liabilities...');
      console.log('  Interest bearing borrowings (CURRENT - 2nd occurrence) index:', intBearingIdx);
      console.log('  Finance lease liabilities (CURRENT - 2nd occurrence) index:', finLeaseIdx);
      
      const calc = calculateBalanceSheetTotals(newRows);
      newRows[totalCurrentLiabIdx].values = calc.totalCurrentLiabilities(provisionsIdx, defConsiderIdx, intBearingIdx, shortTermDebtIdx, tradePayIdx, finLeaseIdx, subcontractorsIdx, discOpsIdx, disposalIdx);
      console.log('  ✅ Total Current Liabilities values:', newRows[totalCurrentLiabIdx].values);
    }
    
    // Calculate Total Liabilities
    const totalLiabIdx = findRowIndex(newRows, 'Total Liabilities');
    if (totalLiabIdx !== -1 && nonCurrentLiabIdx !== -1 && totalCurrentLiabIdx !== -1) {
      const calc = calculateBalanceSheetTotals(newRows);
      newRows[totalLiabIdx].values = calc.totalLiabilities(nonCurrentLiabIdx, totalCurrentLiabIdx);
    }
    
    // Calculate TOTAL LIABILITIES AND EQUITY
    const totalLiabEquityIdx = findRowIndex(newRows, 'TOTAL LIABILITIES AND EQUITY');
    if (totalLiabIdx !== -1 && totalEquityIdx !== -1 && totalLiabEquityIdx !== -1) {
      const calc = calculateBalanceSheetTotals(newRows);
      newRows[totalLiabEquityIdx].values = calc.totalLiabilitiesAndEquity(totalLiabIdx, totalEquityIdx);
    }
    
    // NOTE: Invested Capital is now calculated in cross-section calculations (Balance Sheet → Capital section)
    
    // Calculate Non working capital = -(Inventories change) - (Contracts change) + (Trade payables change)
    const nonWorkingCapitalIdx = findRowIndex(newRows, 'Non working capital');
    if (nonWorkingCapitalIdx !== -1) {
      const inventoriesIdx = findRowIndex(newRows, 'Inventories');
      const contractsIdx = findRowIndex(newRows, 'Contracts in progress and contracts receivables');
      const tradePayablesIdx = findRowIndex(newRows, 'Trade and other payables');
      
      console.log('💰 Calculating Non-working capital...');
      console.log('  Inventories index:', inventoriesIdx);
      console.log('  Contracts in progress index:', contractsIdx);
      console.log('  Trade and other payables index:', tradePayablesIdx);
      
      if (inventoriesIdx !== -1 && contractsIdx !== -1 && tradePayablesIdx !== -1) {
        const calc = calculateBalanceSheetTotals(newRows);
        newRows[nonWorkingCapitalIdx].values = calc.nonWorkingCapital(inventoriesIdx, contractsIdx, tradePayablesIdx);
        console.log('  ✅ Non-working capital calculated:', newRows[nonWorkingCapitalIdx].values);
      } else {
        console.log('  ⚠️ Some rows not found for Non-working capital calculation');
      }
    }
  }
  
  if (sectionKey === 'cashflow') {
    console.log('💰 CASH FLOW CALCULATIONS STARTING...');
    console.log('💰 Total rows in Cash Flow:', newRows.length);
    
    // NOTE: "Cash generated from operations" is now a manual input field (not auto-calculated)
    // User enters this value directly from their financial statements
      const cashGenIdx = findRowIndex(newRows, 'Cash generated from operations');
    
    // Calculate Net cashflow from operating activities
    // Formula: Cash generated from operations + Dividend paid + Finance cost + net cash generated from discontinued operations + Income tax paid
    const netCashOpActivitiesIdx = findRowIndex(newRows, 'Net cashflow from operating activities');
    
    console.log('💰 Searching for "Net cashflow from operating activities"...');
    console.log('  Found at index:', netCashOpActivitiesIdx);
    console.log('  All Cash Flow row names:', newRows.map(r => r?.name));
    
    if (netCashOpActivitiesIdx !== -1 && cashGenIdx !== -1) {
      const divPaidIdx = findRowIndex(newRows, 'Dividend paid');
      const finCostIdx = findRowIndex(newRows, 'Finance cost');
      const discOpsIdx = findRowIndex(newRows, 'Net cash generated from discontinued operations');
      const taxPaidIdx = findRowIndex(newRows, 'Income tax paid');
      
      console.log('💰 Calculating Net cashflow from operating activities...');
      console.log('  Cash generated from operations index:', cashGenIdx, '- value:', newRows[cashGenIdx]?.values);
      console.log('  Dividend paid index:', divPaidIdx, '- value:', newRows[divPaidIdx]?.values);
      console.log('  Finance cost index:', finCostIdx, '- value:', newRows[finCostIdx]?.values);
      console.log('  Net cash from discontinued ops index:', discOpsIdx, '- value:', newRows[discOpsIdx]?.values);
      console.log('  Income tax paid index:', taxPaidIdx, '- value:', newRows[taxPaidIdx]?.values);
      
      if (divPaidIdx !== -1 && finCostIdx !== -1 && discOpsIdx !== -1 && taxPaidIdx !== -1) {
      const calc = calculateCashFlowTotals(newRows);
        newRows[netCashOpActivitiesIdx].values = calc.netCashflowOperating(cashGenIdx, divPaidIdx, finCostIdx, discOpsIdx, taxPaidIdx);
        console.log('  ✅ Net cashflow from operating activities calculated:', newRows[netCashOpActivitiesIdx].values);
      } else {
        console.log('⚠️ Some rows not found for Net cashflow from operating activities calculation');
        console.log('  Missing:', { divPaidIdx, finCostIdx, discOpsIdx, taxPaidIdx });
      }
    } else {
      console.log('⚠️ Net cashflow from operating activities or Cash generated from operations not found!');
    }
    
    // Calculate Net cashflow from investing activities (sum of all 12 investing items)
    const netCashInvIdx = findRowIndex(newRows, 'Net cashflow from investing activities');
    if (netCashInvIdx !== -1) {
      const ppeIdx = findRowIndex(newRows, 'Purchase of PPE to expand operations');
      const sharesIdx = findRowIndex(newRows, 'Purchase of shares');
      const shortInvIdx = findRowIndex(newRows, 'Acquisition of short term investments');
      const intangIdx = findRowIndex(newRows, 'Additions of intangible assets');
      const dispInvPropIdx = findRowIndex(newRows, 'Disposal of investment property');
      const tbillsIdx = findRowIndex(newRows, 'Purchase of Tbills');
      const dispPpeIdx = findRowIndex(newRows, 'Proceeds on disposal of PPE');
      const dispSubsIdx = findRowIndex(newRows, 'Net cash inflows from disposed subsidiaries');
      const discOpsInvIdx = findRowIndex(newRows, 'Net cash invested from discontinued operations');
      const lossControlIdx = findRowIndex(newRows, 'Net cash outflows on loss of control of subsidiary');
      const divRecIdx = findRowIndex(newRows, 'Dividends received');
      const dispAssetsIdx = findRowIndex(newRows, 'Disposal of available for sale financial assets');
      
      console.log('💰 Calculating Net cashflow from investing activities...');
      console.log('  Found 12 investing items:', {
        ppeIdx, sharesIdx, shortInvIdx, intangIdx, dispInvPropIdx, tbillsIdx,
        dispPpeIdx, dispSubsIdx, discOpsInvIdx, lossControlIdx, divRecIdx, dispAssetsIdx
      });
      
      const calc = calculateCashFlowTotals(newRows);
      newRows[netCashInvIdx].values = calc.netCashflowInvesting(ppeIdx, sharesIdx, shortInvIdx, intangIdx, dispInvPropIdx, tbillsIdx, dispPpeIdx, dispSubsIdx, discOpsInvIdx, lossControlIdx, divRecIdx, dispAssetsIdx);
      console.log('  ✅ Net cashflow from investing activities calculated:', newRows[netCashInvIdx].values);
    }
    
    // Calculate Capital expenditure = Proceeds on disposal of PPE + Net cash inflows from disposed subsidiaries + Purchase of PPE to expand operations
    const capExIdx = findRowIndex(newRows, 'Capital expenditure');
    if (capExIdx !== -1) {
      const dispPpeIdx = findRowIndex(newRows, 'Proceeds on disposal of PPE');
      const dispSubsIdx = findRowIndex(newRows, 'Net cash inflows from disposed subsidiaries');
      const ppeIdx = findRowIndex(newRows, 'Purchase of PPE to expand operations');
      
      console.log('💰 Calculating Capital expenditure...');
      console.log('  Proceeds on disposal of PPE index:', dispPpeIdx);
      console.log('  Net cash inflows from disposed subs index:', dispSubsIdx);
      console.log('  Purchase of PPE index:', ppeIdx);
      
      if (dispPpeIdx !== -1 && dispSubsIdx !== -1 && ppeIdx !== -1) {
        const calc = calculateCashFlowTotals(newRows);
        const calculatedValues = calc.capitalExpenditure(dispPpeIdx, dispSubsIdx, ppeIdx);
        newRows[capExIdx].values = calculatedValues;
        console.log('  ✅ Capital expenditure calculated:', calculatedValues);
        
        // Sync to "Cap Ex" (same values)
        const capExAltIdx = findRowIndex(newRows, 'Cap Ex');
        if (capExAltIdx !== -1) {
          newRows[capExAltIdx].values = [...calculatedValues];
          console.log('  📋 Synced Capital expenditure → Cap Ex');
        }
        
        // Also sync to "Capex" if it exists (Balance Sheet section)
        const capexIdx = findRowIndex(newRows, 'Capex');
        if (capexIdx !== -1) {
          newRows[capexIdx].values = [...calculatedValues];
          console.log('  📋 Synced Capital expenditure → Capex');
        }
      } else {
        console.log('⚠️ Some rows not found for Capital expenditure calculation');
      }
    }
    
    // Calculate Cashflow from financing activities
    const cashFinIdx = findRowIndex(newRows, 'Cashflow from financing activities');
    if (cashFinIdx !== -1) {
      const equityIdx = findRowIndex(newRows, 'Issuance of equity');
      const borrowProceedsIdx = findRowIndex(newRows, 'Proceeds from borrowings');
      const borrowDecreaseIdx = findRowIndex(newRows, 'Decrease in borrowings');
      const borrowRepayIdx = findRowIndex(newRows, 'Repayment of borrowings');
      const divPaidFinIdx = findRowIndex(newRows, 'Dividends paid to the owners of the parent');
      const calc = calculateCashFlowTotals(newRows);
      newRows[cashFinIdx].values = calc.cashflowFinancing(equityIdx, borrowProceedsIdx, borrowDecreaseIdx, borrowRepayIdx, divPaidFinIdx);
    }
    
    // Calculate Net increase in cash
    const netIncreaseIdx = findRowIndex(newRows, 'Net increase in cash and cash equivalents');
    if (netIncreaseIdx !== -1 && netCashOpActivitiesIdx !== -1 && netCashInvIdx !== -1 && cashFinIdx !== -1) {
      const calc = calculateCashFlowTotals(newRows);
      newRows[netIncreaseIdx].values = calc.netIncreaseCash(netCashOpActivitiesIdx, netCashInvIdx, cashFinIdx);
    }
    
    // Calculate Free Cash Flow = Cap Ex + Cash from Operations
    const freeCashFlowIdx = findRowIndex(newRows, 'Free Cash Flow');
    if (freeCashFlowIdx !== -1) {
      const cashOpsIdx = findRowIndex(newRows, 'Cash from operations');
      const capExIdx = findRowIndex(newRows, 'Cap Ex');
      
      console.log('💰 Calculating Free Cash Flow...');
      console.log('  Cash from operations index:', cashOpsIdx);
      console.log('  Cap Ex index:', capExIdx);
      
      if (cashOpsIdx !== -1 && capExIdx !== -1) {
      const calc = calculateCashFlowTotals(newRows);
      newRows[freeCashFlowIdx].values = calc.freeCashFlow(cashOpsIdx, capExIdx);
        console.log('  ✅ Free Cash Flow calculated:', newRows[freeCashFlowIdx].values);
      } else {
        console.log('⚠️ Cash from operations or Cap Ex not found for Free Cash Flow calculation');
      }
    }
    
    // Calculate Reinvestment
    const reinvestmentIdx = findRowIndex(newRows, 'Reinvestment');
    if (reinvestmentIdx !== -1) {
      const capexIdx = findRowIndex(newRows, 'Capex');
      const depreciationIdx = findRowIndex(newRows, 'Depreciation');
      const nonWorkingCapitalIdx = findRowIndex(newRows, 'Non working capital');
      const calc = calculateCashFlowTotals(newRows);
      newRows[reinvestmentIdx].values = calc.reinvestment(capexIdx, depreciationIdx, nonWorkingCapitalIdx);
    }
  }
  
  // Log final state before returning
  console.log('🎯 RECALCULATION COMPLETE - Returning rows:', newRows.length);
  if (sectionKey === 'incomestatement') {
    const profitFromContIdx = findRowIndex(newRows, 'Profit from continuing operations');
    const profitYearIdx = findRowIndex(newRows, 'Profit for the year');
    
    if (profitFromContIdx !== -1) {
      console.log('📌 Profit from continuing operations VALUES:', newRows[profitFromContIdx].values);
      console.log('📌 Profit from continuing operations TYPE:', Array.isArray(newRows[profitFromContIdx].values) ? 'ARRAY' : typeof newRows[profitFromContIdx].values);
    }
    if (profitYearIdx !== -1) {
      console.log('📌 Profit for the year VALUES:', newRows[profitYearIdx].values);
      console.log('📌 Profit for the year TYPE:', Array.isArray(newRows[profitYearIdx].values) ? 'ARRAY' : typeof newRows[profitYearIdx].values);
    }
  }
  
  return newRows;
};
