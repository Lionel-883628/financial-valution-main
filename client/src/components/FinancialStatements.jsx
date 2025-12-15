
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { recalculateSection, findRowIndex, calculateCrossSectionMetrics } from '../utils/financialCalculations';
import { calculateRatiosFromStatements, updateRatiosInStorage } from '../utils/ratioCalculations';

const ComprehensiveFinancialStatements = ({ forecastYears: propForecastYears = null }) => {
  const { user } = useAuth();
  const [isCalculating, setIsCalculating] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [editingCell, setEditingCell] = useState(null); // Track currently editing cell
  const [editingValue, setEditingValue] = useState(''); // Track editing value
  const [lastSaved, setLastSaved] = useState(null); // Track last save time
  const justSavedRef = useRef(false); // Prevent double-save on Enter+Blur
  const syncedRef = useRef(false); // Prevent multiple syncs
  const [forceSync, setForceSync] = useState(0); // Force sync when template changes
  
  // Load years from localStorage or use defaults
  const loadYears = () => {
    if (!user?.companyId) {
      console.log('⚠️ No companyId, using default years');
      return ['2015', '2016'];
    }
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    const loadedYears = company?.years || company?.financialStatementYears || ['2015', '2016'];
    console.log('📅 Loaded years from localStorage:', loadedYears);
    console.log('📊 Company ID:', user.companyId);
    console.log('📊 Company name:', company?.name);
    return loadedYears;
  };

  const [years, setYears] = useState(() => loadYears());
  const [forecastYears, setForecastYears] = useState(() => {
    // Use prop if provided, otherwise load from localStorage
    if (propForecastYears !== null) return new Set(propForecastYears);
    if (!user?.companyId) return new Set();
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    return new Set(company?.forecastYears || []);
  });

  // Update forecastYears ONLY on initial mount (not on every prop change)
  useEffect(() => {
    if (propForecastYears !== null && propForecastYears.length > 0) {
      console.log('📅 Initializing forecast years from prop:', propForecastYears);
      setForecastYears(new Set(propForecastYears));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array = only run on mount
  const [showAddYearInput, setShowAddYearInput] = useState(false);
  const [newYearInput, setNewYearInput] = useState('');
  
  // Load financial statements data from localStorage
  const loadFinancialStatements = () => {
    if (!user?.companyId) return null;
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);
    return company?.financialStatements || null;
  };

  const [financialStatements, setFinancialStatements] = useState(() => {
    const saved = loadFinancialStatements();
    return saved || {
      incomestatement: null,
      balancesheet: null,
      cashflow: null,
      shareunitdata: null,
      capital: null
    };
  });

  // Save financial statements to localStorage
  const saveFinancialStatements = (statements) => {
    if (!user?.companyId) {
      console.error('❌ Cannot save: No companyId');
      return;
    }
    
    console.log('💾 saveFinancialStatements called');
    console.log('💾 Statements to save:', {
      incomestatement: statements.incomestatement?.length,
      balancesheet: statements.balancesheet?.length,
      cashflow: statements.cashflow?.length,
      shareunitdata: statements.shareunitdata?.length
    });
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const companyIndex = storedCompanies.findIndex(c => c.id === user.companyId);
    
    if (companyIndex !== -1) {
      // Save statements
      storedCompanies[companyIndex].financialStatements = statements;
      
      // Save years to multiple locations for compatibility with all tabs
      storedCompanies[companyIndex].years = years;
      storedCompanies[companyIndex].financialStatementYears = years;
      storedCompanies[companyIndex].forecastYears = Array.from(forecastYears);
      
      localStorage.setItem('companies', JSON.stringify(storedCompanies));
      
      console.log('✅ Saved to localStorage:', {
        companyIndex: companyIndex,
        years: years,
        forecastYears: Array.from(forecastYears),
        statements: Object.keys(statements),
        incomeStatementRows: statements.incomestatement?.length
      });
    } else {
      console.error('❌ Company not found in storage, cannot save!');
    }
  };

  // Manual Save & Recalculate All
  const saveAndRecalculateAll = async () => {
    if (!user?.companyId) return;
    
    setIsCalculating(true);
    setSaveMessage('Recalculating all statements...');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const newStatements = { ...financialStatements };
      
      // Recalculate each section
      if (newStatements.incomeStatement) {
        newStatements.incomeStatement = recalculateSection('incomestatement', newStatements.incomeStatement);
      }
      if (newStatements.balanceSheet) {
        newStatements.balanceSheet = recalculateSection('balancesheet', newStatements.balanceSheet);
      }
      if (newStatements.cashFlow) {
        newStatements.cashFlow = recalculateSection('cashflow', newStatements.cashFlow);
      }
      
      setFinancialStatements(newStatements);
      saveFinancialStatements(newStatements);
      
      // Calculate ratios
      setSaveMessage('Calculating ratios...');
      await new Promise(resolve => setTimeout(resolve, 200));
      const ratios = calculateRatiosFromStatements(newStatements, years);
      updateRatiosInStorage(user.companyId, ratios);
      
      // Dispatch update event
      const event = new CustomEvent('financialDataUpdated', { detail: newStatements });
      window.dispatchEvent(event);
      
      setSaveMessage('✅ All calculations completed! Data saved and synced.');
      setTimeout(() => setSaveMessage(''), 4000);
    } catch (error) {
      setSaveMessage('❌ Error during calculations');
      setTimeout(() => setSaveMessage(''), 3000);
    } finally {
      setIsCalculating(false);
    }
  };

  // Save years configuration and trigger system-wide update
  const saveYears = () => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const companyIndex = storedCompanies.findIndex(c => c.id === user.companyId);
    
    if (companyIndex !== -1) {
      // Save to multiple places for compatibility
      storedCompanies[companyIndex].years = years;
      storedCompanies[companyIndex].financialStatementYears = years;
      storedCompanies[companyIndex].forecastYears = Array.from(forecastYears);
      localStorage.setItem('companies', JSON.stringify(storedCompanies));
      
      console.log('Years saved:', years);
      console.log('Forecast years saved:', Array.from(forecastYears));
      
      // Dispatch event to notify all tabs
      window.dispatchEvent(new CustomEvent('financialDataUpdated'));
      
      // Show confirmation
      setSaveMessage(`✅ Years updated! ${years.length} total years (${forecastYears.size} forecast)`);
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  // Add a new year
  const addYear = () => {
    const lastYear = years[years.length - 1];
    const nextYear = lastYear ? String(parseInt(lastYear) + 1) : '2024';
    
    const yearToAdd = prompt(
      `➕ Add New Year\n\nCurrent years: ${years.join(', ')}\nSuggested: ${nextYear}\n\nEnter year (e.g., 2024, 2025):`,
      nextYear
    );
    
    if (!yearToAdd) return;
    
    const trimmedYear = yearToAdd.trim();
    
    if (!trimmedYear) {
      alert('❌ Please enter a year');
      return;
    }
    
    if (years.includes(trimmedYear)) {
      alert('❌ This year already exists!');
      return;
    }
    
    // Smart sorting: FY years (pure numbers) first, then HY periods
    const newYears = [...years, trimmedYear].sort((a, b) => {
      const isAFullYear = /^\d{4}$/.test(a);
      const isBFullYear = /^\d{4}$/.test(b);
      
      // Both are full years - sort numerically
      if (isAFullYear && isBFullYear) {
        return parseInt(a) - parseInt(b);
      }
      
      // Put full years before half years
      if (isAFullYear && !isBFullYear) return -1;
      if (!isAFullYear && isBFullYear) return 1;
      
      // Both are half years - try to sort by embedded year, then alphabetically
      const yearA = a.match(/\d{4}/)?.[0];
      const yearB = b.match(/\d{4}/)?.[0];
      
      if (yearA && yearB && yearA !== yearB) {
        return parseInt(yearA) - parseInt(yearB);
      }
      
      // Same year or no year - alphabetical sort
      return a.localeCompare(b);
    });
    const insertIndex = newYears.indexOf(trimmedYear);
    
    setYears(newYears);
    
    // Update all financial statements to include new year column at correct position
    const newStatements = { ...financialStatements };
    Object.keys(newStatements).forEach(sectionKey => {
      if (Array.isArray(newStatements[sectionKey])) {
        newStatements[sectionKey] = newStatements[sectionKey].map(row => {
          if (!row) return null;
          const newValues = [...(row.values || [])];
          newValues.splice(insertIndex, 0, ''); // Insert empty value at correct position
          return {
            ...row,
            values: newValues
          };
        }).filter(Boolean);
      }
    });
    
    setFinancialStatements(newStatements);
    saveFinancialStatements(newStatements);
    saveYears();
    
    setSaveMessage(`✅ Period ${trimmedYear} added and saved to all statements!`);
    setTimeout(() => setSaveMessage(''), 3000);
  };

  // Remove a year
  const removeYear = (yearIndex) => {
    if (years.length <= 1) {
      alert('❌ Cannot remove the last year! You must have at least one year.');
      return;
    }
    
    const yearToRemove = years[yearIndex];
    
    if (!window.confirm(`⚠️ Remove FY${yearToRemove} from ALL statements and tabs?\n\nThis will delete all data for this year across the entire system.`)) {
      return;
    }
    
    const newYears = years.filter((_, idx) => idx !== yearIndex);
    setYears(newYears);
    
    // Update all financial statements to remove the year column
    const newStatements = { ...financialStatements };
    Object.keys(newStatements).forEach(sectionKey => {
      if (Array.isArray(newStatements[sectionKey])) {
        newStatements[sectionKey] = newStatements[sectionKey].map(row => {
          if (!row) return null;
          return {
            ...row,
            values: (row.values || []).filter((_, idx) => idx !== yearIndex)
          };
        }).filter(Boolean);
      }
    });
    
    // Remove from forecast years if applicable
    if (forecastYears.has(yearToRemove)) {
      const newForecastYears = new Set(forecastYears);
      newForecastYears.delete(yearToRemove);
      setForecastYears(newForecastYears);
    }
    
    setFinancialStatements(newStatements);
    saveFinancialStatements(newStatements);
    saveYears();
    
    setSaveMessage(`✅ Year ${yearToRemove} removed from all statements and saved!`);
    setTimeout(() => setSaveMessage(''), 3000);
  };

  // Toggle forecast status for a year
  const toggleForecast = (year) => {
    console.log('🔄 Toggling forecast for year:', year);
    console.log('📅 Current forecast years:', Array.from(forecastYears));
    
    const newForecastYears = new Set(forecastYears);
    const wasForecast = newForecastYears.has(year);
    
    if (wasForecast) {
      console.log('✅ Removing from forecast');
      newForecastYears.delete(year);
    } else {
      console.log('✅ Adding to forecast');
      newForecastYears.add(year);
    }
    
    console.log('📅 New forecast years:', Array.from(newForecastYears));
    
    setForecastYears(newForecastYears);
    
    // Save immediately with the new forecast years
    setTimeout(() => {
      if (!user?.companyId) return;
      
      const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
      const companyIndex = storedCompanies.findIndex(c => c.id === user.companyId);
      
      if (companyIndex !== -1) {
        storedCompanies[companyIndex].years = years;
        storedCompanies[companyIndex].financialStatementYears = years;
        storedCompanies[companyIndex].forecastYears = Array.from(newForecastYears);
        localStorage.setItem('companies', JSON.stringify(storedCompanies));
        
        console.log('💾 Saved forecast years:', Array.from(newForecastYears));
        
        // Dispatch event to notify all tabs
        window.dispatchEvent(new CustomEvent('financialDataUpdated'));
      }
    }, 10);
    
    setSaveMessage(`✅ Year ${year} marked as ${wasForecast ? 'Historical' : 'Forecast'}`);
    setTimeout(() => setSaveMessage(''), 2000);
  };

  // Add a custom year
  const addCustomYear = () => {
    const year = newYearInput.trim();
    
    if (!year || year.length === 0) {
      alert('Please enter a year or period name.');
      return;
    }
    
    if (years.includes(year)) {
      alert('This year/period already exists.');
      return;
    }
    
    // Smart sorting: FY years (pure numbers) first, then HY periods
    const newYears = [...years, year].sort((a, b) => {
      const isAFullYear = /^\d{4}$/.test(a);
      const isBFullYear = /^\d{4}$/.test(b);
      
      // Both are full years - sort numerically
      if (isAFullYear && isBFullYear) {
        return parseInt(a) - parseInt(b);
      }
      
      // Put full years before half years
      if (isAFullYear && !isBFullYear) return -1;
      if (!isAFullYear && isBFullYear) return 1;
      
      // Both are half years - try to sort by embedded year, then alphabetically
      const yearA = a.match(/\d{4}/)?.[0];
      const yearB = b.match(/\d{4}/)?.[0];
      
      if (yearA && yearB && yearA !== yearB) {
        return parseInt(yearA) - parseInt(yearB);
      }
      
      // Same year or no year - alphabetical sort
      return a.localeCompare(b);
    });
    setYears(newYears);
    
    // Find the index where this year should be inserted
    const insertIndex = newYears.indexOf(year);
    
    // Update all financial statements to include new year column at correct position
    const newStatements = { ...financialStatements };
    Object.keys(newStatements).forEach(sectionKey => {
      if (Array.isArray(newStatements[sectionKey])) {
        newStatements[sectionKey] = newStatements[sectionKey].map(row => {
          if (!row) return null;
          const newValues = [...(row.values || [])];
          newValues.splice(insertIndex, 0, '');
          return {
            ...row,
            values: newValues
          };
        }).filter(Boolean);
      }
    });
    
    setFinancialStatements(newStatements);
    saveFinancialStatements(newStatements);
    saveYears();
    setNewYearInput('');
    setShowAddYearInput(false);
    
    setSaveMessage(`✅ Year "${year}" added to all statements!`);
    setTimeout(() => setSaveMessage(''), 3000);
  };

  // Update value in financial statements with automatic calculations
  const updateStatementValue = (sectionKey, rowName, yearIndex, value, exactRowIndex = null) => {
    console.log('=== UPDATE STATEMENT VALUE ===');
    console.log('Section:', sectionKey);
    console.log('Row Name:', rowName);
    console.log('Year Index:', yearIndex, '(Year:', years[yearIndex], ')');
    console.log('Value:', value);
    console.log('Exact Row Index:', exactRowIndex);
    
    setFinancialStatements(prevStatements => {
      const newStatements = JSON.parse(JSON.stringify(prevStatements)); // Deep copy
    
    if (!newStatements[sectionKey]) {
      newStatements[sectionKey] = [];
    }
    
      console.log('Current saved rows:', newStatements[sectionKey].map(r => r?.name));
      
      // Use exact row index if provided (for duplicate row names), otherwise find by name
      let rowIndex;
      if (exactRowIndex !== null && exactRowIndex >= 0 && exactRowIndex < newStatements[sectionKey].length) {
        rowIndex = exactRowIndex;
        console.log('✅ Using exact row index:', rowIndex, 'for row name:', rowName);
      } else {
        // Find the row by name instead of using index
        rowIndex = newStatements[sectionKey].findIndex(r => r && r.name === rowName);
        console.log('Found row index by name search:', rowIndex, 'for row name:', rowName);
      }
      
      // If row doesn't exist, create it
      if (rowIndex === -1) {
        console.log('Creating new row:', rowName);
        newStatements[sectionKey].push({
          name: rowName,
          values: Array(years.length).fill(''),
          isSubHeader: false
        });
        rowIndex = newStatements[sectionKey].length - 1;
    }
    
    if (!newStatements[sectionKey][rowIndex].values) {
        newStatements[sectionKey][rowIndex].values = Array(years.length).fill('');
      }
      
      // Ensure values is an array
      if (!Array.isArray(newStatements[sectionKey][rowIndex].values)) {
        newStatements[sectionKey][rowIndex].values = Array(years.length).fill('');
      }
      
      // Ensure array has enough elements
      while (newStatements[sectionKey][rowIndex].values.length < years.length) {
        newStatements[sectionKey][rowIndex].values.push('');
    }
    
    // Parse the value
    let parsedValue = value;
    if (value === '' || value === '-') {
      parsedValue = '';
    } else {
        const cleaned = value.toString().replace(/,/g, '').replace(/[()]/g, '').trim();
        const num = parseFloat(cleaned);
        parsedValue = isNaN(num) ? '' : num;
    }
    
      console.log('Saving to row:', rowName, 'at index:', rowIndex, 'yearIndex:', yearIndex, 'parsedValue:', parsedValue);
      console.log('Before update, row values:', newStatements[sectionKey][rowIndex].values);
      
      // Update the value at the correct year index
    newStatements[sectionKey][rowIndex].values[yearIndex] = parsedValue;
    
      console.log('After update, row values:', newStatements[sectionKey][rowIndex].values);
      console.log('Updated row name:', newStatements[sectionKey][rowIndex].name);
      
      // Recalculate totals IMMEDIATELY (auto-calculation like Excel)
      try {
        console.log('🔄 Starting recalculation for section:', sectionKey);
        console.log('Number of rows before recalc:', newStatements[sectionKey].length);
        
    const recalculatedRows = recalculateSection(sectionKey, newStatements[sectionKey]);
        
        console.log('✅ Recalculation complete. Rows returned:', recalculatedRows.length);
        console.log('📏 Original rows count:', newStatements[sectionKey].length);
        
        // SAFETY CHECK: Ensure row counts match
        if (recalculatedRows.length !== newStatements[sectionKey].length) {
          console.error('❌ ROW COUNT MISMATCH!');
          console.error('Expected:', newStatements[sectionKey].length, 'Got:', recalculatedRows.length);
          console.error('This would cause data loss! Skipping recalculation.');
        } else {
          // IMPORTANT: Preserve the calculated values but keep original row order
          recalculatedRows.forEach((recalcRow, idx) => {
            if (recalcRow && newStatements[sectionKey][idx]) {
              const rowName = newStatements[sectionKey][idx].name;
              const originalName = newStatements[sectionKey][idx].name;
              const recalcName = recalcRow.name;
              
              // SAFETY: Verify row names match (same position)
              if (originalName !== recalcName) {
                console.warn(`⚠️ Row mismatch at index ${idx}: Original="${originalName}" vs Recalc="${recalcName}"`);
              }
              
              // Only update values, keep name and isSubHeader intact
              newStatements[sectionKey][idx].values = recalcRow.values;
              
              // Log specific important rows
              if (rowName === 'Profit from continuing operations' || rowName === 'Profit for the year') {
                console.log(`🔵 DISPLAY UPDATE - ${rowName}:`, newStatements[sectionKey][idx].values);
                console.log(`🔵 Type:`, Array.isArray(newStatements[sectionKey][idx].values) ? 'ARRAY' : typeof newStatements[sectionKey][idx].values);
              }
            }
          });
        }
        
        console.log('📊 Running cross-section calculations (EPS, NAV/share, MrktCap, Capital, etc.)...');
        console.log('📊 Before cross-section - Capital rows:', newStatements.capital?.length);
        // Calculate cross-section metrics (like EPS, MrktCap, NAV/share)
        calculateCrossSectionMetrics(newStatements);
        console.log('✅ Cross-section calculations complete');
        console.log('📊 After cross-section - Capital rows:', newStatements.capital?.length);
        
        // Log the calculated cross-section values
        if (newStatements.shareunitdata) {
          const mrktCapRow = newStatements.shareunitdata.find(r => r && r.name === 'MrktCap($000s)');
          if (mrktCapRow) {
            console.log('  💰 MrktCap($000s) after cross-section calc:', mrktCapRow.values);
          }
          const navShareRow = newStatements.shareunitdata.find(r => r && r.name === 'NAV/Share');
          if (navShareRow) {
            console.log('  💰 NAV/Share after cross-section calc:', navShareRow.values);
          }
          const epsShareRow = newStatements.shareunitdata.find(r => r && r.name === 'EPS/Share');
          if (epsShareRow) {
            console.log('  💰 EPS/Share after cross-section calc:', epsShareRow.values);
          }
        }
        if (newStatements.capital) {
          const investedCapitalRow = newStatements.capital.find(r => r && r.name === 'Invested capital');
          if (investedCapitalRow) {
            console.log('  💰 Invested capital after calc:', investedCapitalRow.values);
          }
        }
        
      } catch (error) {
        console.error('❌ Error recalculating section:', error);
        console.error('Error stack:', error.stack);
      }
      
      // Save to localStorage immediately
      console.log('💾 SAVING TO LOCALSTORAGE');
      console.log('💾 Section being saved:', sectionKey);
      console.log('💾 Number of rows being saved:', newStatements[sectionKey]?.length);
      console.log('💾 First 5 rows being saved:', newStatements[sectionKey]?.slice(0, 5).map(r => ({ name: r.name, values: r.values })));
      
    saveFinancialStatements(newStatements);
      setLastSaved(new Date());
      
      // VERIFY: Check what was actually saved
      setTimeout(() => {
        const stored = JSON.parse(localStorage.getItem('companies') || '[]');
        const company = stored.find(c => c.id === user?.companyId);
        console.log('✅ VERIFICATION - Rows in storage after save:', company?.financialStatements?.[sectionKey]?.length);
      }, 100);
      
      // Show save confirmation
      setSaveMessage(`✅ Auto-saved: ${rowName} = ${parsedValue || 'cleared'} (Calculations updated)`);
      setTimeout(() => setSaveMessage(''), 2000);
    
    // Trigger recalculation of ratios and other metrics
    triggerGlobalRecalculation(newStatements);
      
      return newStatements;
    });
  };

  // Link statements together (e.g., Net Income from IS to Balance Sheet)
  const linkStatements = (statements, sectionKey, rowName, yearIndex) => {
    // Link Net Income from Income Statement to Balance Sheet Retained Earnings
    if (sectionKey === 'incomestatement' && rowName === 'Profit for the year') {
      const profitForYearIdx = findRowIndex(statements.incomestatement || [], 'Profit for the year');
      if (profitForYearIdx !== -1 && statements.incomestatement && statements.balancesheet) {
        const retainedEarningsIdx = findRowIndex(statements.balancesheet, 'Retained earnings');
        if (retainedEarningsIdx !== -1 && statements.incomestatement[profitForYearIdx]) {
          const netIncome = statements.incomestatement[profitForYearIdx].values[yearIndex];
          if (statements.balancesheet[retainedEarningsIdx]) {
            if (!statements.balancesheet[retainedEarningsIdx].values) {
              statements.balancesheet[retainedEarningsIdx].values = [];
            }
            // Update retained earnings (simplified - in reality would need to add to previous balance)
            statements.balancesheet[retainedEarningsIdx].values[yearIndex] = netIncome;
          }
        }
      }
    }
    
    // Link Cash from Cash Flow to Balance Sheet Cash
    if (sectionKey === 'cashflow') {
      const cashOpsIdx = findRowIndex(statements.cashflow || [], 'Cash from operations');
      if (cashOpsIdx !== -1 && statements.cashflow && statements.balancesheet) {
        const cashIdx = findRowIndex(statements.balancesheet, 'Cash and equivalents');
        if (cashIdx !== -1 && statements.cashflow[cashOpsIdx]) {
          const cashOps = statements.cashflow[cashOpsIdx].values[yearIndex];
          if (statements.balancesheet[cashIdx]) {
            if (!statements.balancesheet[cashIdx].values) {
              statements.balancesheet[cashIdx].values = [];
            }
            // Update cash (simplified)
            statements.balancesheet[cashIdx].values[yearIndex] = cashOps;
          }
        }
      }
    }
  };

  // Trigger recalculation of ratios and metrics across all tabs
  const triggerGlobalRecalculation = (statements) => {
    // Import ratio calculations dynamically to avoid circular dependencies
    import('../utils/ratioCalculations').then(({ calculateRatiosFromStatements, updateRatiosInStorage }) => {
      const years = ['2008', '2009', '2010', '2011', '2012', '2013', '2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023'];
      const ratios = calculateRatiosFromStatements(statements, years);
      if (user?.companyId) {
        updateRatiosInStorage(user.companyId, ratios);
      }
    });
    
    // Trigger event for components to update
    const event = new CustomEvent('financialDataUpdated', { detail: statements });
    window.dispatchEvent(event);
  };

  // Format number with commas (no negatives shown)
  const formatValue = (value, rowName = '') => {
    if (value === '' || value === null || value === undefined || value === '-') return '-';
    if (typeof value === 'string' && value.includes('%')) return value;
    const num = typeof value === 'number' ? value : parseFloat(value);
    if (isNaN(num)) return '-';
    
    const lowerRowName = rowName.toLowerCase();
    
    // Percentage fields get % symbol and 2 decimals
    const percentageFields = [
      'tax rate',
      'reinvestment rate',
      'roic',
      'wacc',
      'growth'
    ];
    
    const isPercentageField = percentageFields.includes(lowerRowName);
    
    if (isPercentageField) {
      // FIXED: Preserve negative sign for percentage fields
      const formatted = Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return (num < 0 ? '-' : '') + formatted + '%';
    }
    
    // Earnings per share fields - show exactly 2 decimals (no % sign)
    const epsFields = [
      'basic earnings per share',
      'headline earnings per share',
      'diluted earnings per share'
    ];
    
    const isEpsField = epsFields.includes(lowerRowName);
    
    if (isEpsField) {
      const formatted = Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return (num < 0 ? '-' : '') + formatted;
    }
    
    // Share/Unit Data fields and per-share metrics - show decimals
    const decimalFields = [
      'share price (cents)',
      'issued shares',
      'diluted shares',
      'treasury shares',
      'sales/share',
      'nav/share',
      'cash generated per share',
      'eps/share'
    ];
    
    const needsDecimals = decimalFields.includes(lowerRowName);
    
    if (needsDecimals) {
      // FIXED: Preserve negative sign for decimal fields
      const formatted = Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 4 });
      return (num < 0 ? '-' : '') + formatted;
    }
    
    // FIXED: For regular financial numbers, preserve negative sign
    const formatted = Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    return (num < 0 ? '-' : '') + formatted;
  };

  // Check if row is a total/calculated row (should be read-only)
  const isTotalRow = (rowName) => {
    const lowerName = rowName.toLowerCase();
    
    // Only mark ACTUAL calculated totals as read-only, not input fields
    const calculatedTotals = [
      'gross profit',
      'operating profit',
      'earnings before interest and tax (ebit)',
      'income before tax',
      'ebt',
      'profit from continuing operations',
      'profit for the year',
      'total comprehensive income',
      'income attributable to shareholders',
      'basic income attributable to owners of parent',
      'comprehensive income attributable to owners of parent',
      'basic earnings per share',
      'headline earnings per share',
      'diluted earnings per share',
      'sales/share',
      'tax rate',
      'total non current assets',
      'total current assets',
      'total assets',
      'equity attributable to equity holders of the parent',
      'total equity',
      'nav/share',
      'non current liabilities',
      'total current liabilities',
      'total liabilities',
      'total liabilities and equity',
      'invested capital',
      'non working capital',
      'net operating cashflow',
      'net cashflow from operating activities',
      'net cashflow from investing activities',
      'cashflow from financing activities',
      'net increase in cash and cash equivalents',
      'cash generated per share',
      'free cash flow',
      'reinvestment',
      'reinvestment rate',
      'mrktcap($000s)',
      'capital expenditure',
      'cap ex',
      'capex',
      'depreciation', // In Capital section (synced from Income Statement)
      'non-working capital', // In Capital section (synced from Balance Sheet)
      'shares outstanding',
      'equity value',
      'cash', // In Capital section (synced from Balance Sheet)
      'debt',
      'net debt',
      'minority interest', // In Capital section (synced from Balance Sheet)
      'total capital',
      'roic'
    ];
    
    // Must match exactly (not just contain the word)
    return calculatedTotals.some(total => lowerName === total);
  };

  // Get cell background color based on row type
  const getRowBgColor = (rowName, isSubHeader = false) => {
    if (isSubHeader) return 'bg-blue-800';
    
    // Major totals - Yellow background with bold
    if (rowName.includes('TOTAL LIABILITIES AND EQUITY') || 
        rowName.includes('Total Assets') ||
        rowName.includes('Total Equity')) {
      return 'bg-yellow-100 border-t-2 border-b-2 border-yellow-600';
    }
    
    // Sub-totals - Blue background
    if (rowName.includes('Total Non current') || 
        rowName.includes('Total Current') ||
        rowName.includes('Total Liabilities') ||
        rowName.includes('Total comprehensive income')) {
      return 'bg-blue-100 border-t border-b border-blue-400';
    }
    
    // Calculated profit rows - Green background
    if (rowName.includes('Gross Profit') || 
        rowName.includes('Operating profit') ||
        rowName.includes('Profit for the year')) {
      return 'bg-green-50 border-t border-green-300';
    }
    
    // Cash flow totals - Purple background
    if (rowName.includes('Free Cash Flow') ||
        rowName.includes('Net cashflow') ||
        rowName.includes('Net increase in cash')) {
      return 'bg-purple-50 border-t border-purple-300';
    }
    
    return '';
  };

  // Initialize rows with correct number of years
  const initializeRows = (rowCount) => {
    return Array(rowCount).fill('');
  };

  // Income Statement data structure - matches your exact format
  const incomeStatementRows = [
    // Section 1: Operating Profit Calculation
    { name: 'Revenue', values: initializeRows(years.length) },
    { name: 'Cost of sales', values: initializeRows(years.length) },
    { name: 'Gross Profit', values: initializeRows(years.length) },
    { name: 'Profit before depreciation and fair value adjustments', values: initializeRows(years.length) },
    { name: 'Depreciation', values: initializeRows(years.length) },
    { name: 'Other operating income', values: initializeRows(years.length) },
    { name: 'Administration expenses', values: initializeRows(years.length) },
    { name: 'Operating profit', values: initializeRows(years.length), isSubHeader: true },
    
    // Section 2: Income Before Tax (EBT) Calculation
    { name: 'Earnings before interest and tax (EBIT)', values: initializeRows(years.length) },
    { name: 'Share of profit from joint venture', values: initializeRows(years.length) },
    { name: 'Fair value adjustments', values: initializeRows(years.length) },
    { name: 'Net interest paid', values: initializeRows(years.length) },
    { name: 'Net monetary loss', values: initializeRows(years.length) },
    { name: 'Interest received', values: initializeRows(years.length) },
    { name: 'Finance costs', values: initializeRows(years.length) },
    { name: 'Income Before Tax (EBT)', values: initializeRows(years.length), isSubHeader: true },
    
    // Section 3: Profit for the Year and Comprehensive Income
    { name: 'Tax', values: initializeRows(years.length) },
    { name: 'Profit from continuing operations', values: initializeRows(years.length), isSubHeader: true },
    { name: 'Profit from discontinued operations', values: initializeRows(years.length) },
    { name: 'Profit for the year', values: initializeRows(years.length) },
    { name: 'Other comprehensive income', values: initializeRows(years.length) },
    { name: 'Total comprehensive income', values: initializeRows(years.length) },
    
    // Section 4: Income Attributable to Owners and Shareholders
    { name: 'Basic income attributable to owners of parent', values: initializeRows(years.length) },
    { name: 'Comprehensive income attributable to owners of parent', values: initializeRows(years.length) },
    { name: 'Non controlling interests', values: initializeRows(years.length) },
    { name: 'Income attributable to shareholders', values: initializeRows(years.length) },
    
    // Section 5: Earnings Per Share and Other Information
    { name: 'Basic earnings per share', values: initializeRows(years.length) },
    { name: 'Headline earnings per share', values: initializeRows(years.length) },
    { name: 'Diluted earnings per share', values: initializeRows(years.length) },
    { name: 'Sales/share', values: initializeRows(years.length) },
    { name: 'Dividends', values: initializeRows(years.length) },
    { name: 'Tax rate', values: initializeRows(years.length) }
  ];

  // Balance Sheet data structure - stores all years (display filtered in renderSection)
  const balanceSheetYearCount = years.length; // Store all years, display may be limited
  const balanceSheetRows = [
    { name: 'PPE', values: initializeRows(balanceSheetYearCount) },
    { name: 'Deferred tax asset', values: initializeRows(balanceSheetYearCount) },
    { name: 'Investment in Property', values: initializeRows(balanceSheetYearCount) },
    { name: 'Intangible asset', values: initializeRows(balanceSheetYearCount) },
    { name: 'Investments', values: initializeRows(balanceSheetYearCount) },
    { name: 'Total Non current Assets', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Current Assets', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Inventories', values: initializeRows(balanceSheetYearCount) },
    { name: 'Prepayment and deposits', values: initializeRows(balanceSheetYearCount) },
    { name: 'Trade and other receivables', values: initializeRows(balanceSheetYearCount) },
    { name: 'Contracts in progress and contracts receivables', values: initializeRows(balanceSheetYearCount) },
    { name: 'Short term investments', values: initializeRows(balanceSheetYearCount) },
    { name: 'Tax Assets', values: initializeRows(balanceSheetYearCount) },
    { name: 'Cash and equivalents', values: initializeRows(balanceSheetYearCount) },
    { name: 'Assets classified as held for sale', values: initializeRows(balanceSheetYearCount) },
    { name: 'Loans', values: initializeRows(balanceSheetYearCount) },
    { name: 'Total Current Assets', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Assets in disposal group as held for sale', values: initializeRows(balanceSheetYearCount) },
    { name: 'Total Assets', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Equity and Liabilities', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Share Capital', values: initializeRows(balanceSheetYearCount) },
    { name: 'Share Premium', values: initializeRows(balanceSheetYearCount) },
    { name: 'Non-distributable reserve', values: initializeRows(balanceSheetYearCount) },
    { name: 'Revaluation reserve', values: initializeRows(balanceSheetYearCount) },
    { name: 'Foreign currency translation reserve', values: initializeRows(balanceSheetYearCount) },
    { name: 'Equity component of shareholders loans', values: initializeRows(balanceSheetYearCount) },
    { name: 'Retained earnings', values: initializeRows(balanceSheetYearCount) },
    { name: 'Equity attributable to equity holders of the parent', values: initializeRows(balanceSheetYearCount) },
    { name: 'Non-controlling interest', values: initializeRows(balanceSheetYearCount) },
    { name: 'Total Equity', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Deferred tax liability', values: initializeRows(balanceSheetYearCount) },
    { name: 'Long term payable', values: initializeRows(balanceSheetYearCount) },
    { name: 'Finance lease liabilities', values: initializeRows(balanceSheetYearCount) },
    { name: 'Interest bearing borrowings', values: initializeRows(balanceSheetYearCount) },
    { name: 'Non current Liabilities', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Current Liabilities', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Provisions', values: initializeRows(balanceSheetYearCount) },
    { name: 'Deferred consideration', values: initializeRows(balanceSheetYearCount) },
    { name: 'Interest bearing borrowings', values: initializeRows(balanceSheetYearCount) },
    { name: 'Trade and other payables', values: initializeRows(balanceSheetYearCount) },
    { name: 'Finance lease liabilities', values: initializeRows(balanceSheetYearCount) },
    { name: 'Subcontractors', values: initializeRows(balanceSheetYearCount) },
    { name: 'Discontinued operations', values: initializeRows(balanceSheetYearCount) },
    { name: 'Liabilities directly associated with assets in disposal group', values: initializeRows(balanceSheetYearCount) },
    { name: 'Total Current Liabilities', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Total Liabilities', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'TOTAL LIABILITIES AND EQUITY', values: initializeRows(balanceSheetYearCount), isSubHeader: true }
  ];

  // Cash Flow data structure - uses last 10 years or all if less than 10
  const cashFlowRows = [
    { name: 'Cash generated from operations', values: initializeRows(balanceSheetYearCount) },
    { name: 'Dividend paid', values: initializeRows(balanceSheetYearCount) },
    { name: 'Finance cost', values: initializeRows(balanceSheetYearCount) },
    { name: 'Net cash generated from discontinued operations', values: initializeRows(balanceSheetYearCount) },
    { name: 'Income tax paid', values: initializeRows(balanceSheetYearCount) },
    { name: 'Net cashflow from operating activities', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Net cash generated from investing activities', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Purchase of PPE to expand operations', values: initializeRows(balanceSheetYearCount) },
    { name: 'Purchase of shares', values: initializeRows(balanceSheetYearCount) },
    { name: 'Acquisition of short term investments', values: initializeRows(balanceSheetYearCount) },
    { name: 'Additions of intangible assets', values: initializeRows(balanceSheetYearCount) },
    { name: 'Disposal of investment property', values: initializeRows(balanceSheetYearCount) },
    { name: 'Purchase of Tbills', values: initializeRows(balanceSheetYearCount) },
    { name: 'Proceeds on disposal of PPE', values: initializeRows(balanceSheetYearCount) },
    { name: 'Net cash inflows from disposed subsidiaries', values: initializeRows(balanceSheetYearCount) },
    { name: 'Net cash invested from discontinued operations', values: initializeRows(balanceSheetYearCount) },
    { name: 'Net cash outflows on loss of control of subsidiary', values: initializeRows(balanceSheetYearCount) },
    { name: 'Dividends received', values: initializeRows(balanceSheetYearCount) },
    { name: 'Disposal of available for sale financial assets', values: initializeRows(balanceSheetYearCount) },
    { name: 'Net cashflow from investing activities', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Net cashflow from financing activities', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Issuance of equity', values: initializeRows(balanceSheetYearCount) },
    { name: 'Proceeds from borrowings', values: initializeRows(balanceSheetYearCount) },
    { name: 'Decrease in borrowings', values: initializeRows(balanceSheetYearCount) },
    { name: 'Repayment of borrowings', values: initializeRows(balanceSheetYearCount) },
    { name: 'Disposal of investment property', values: initializeRows(balanceSheetYearCount) },
    { name: 'Dividends paid to the owners of the parent', values: initializeRows(balanceSheetYearCount) },
    { name: 'Cashflow from financing activities', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Net increase in cash and cash equivalents', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Capital expenditure', values: initializeRows(balanceSheetYearCount) },
    { name: 'FREE CASHFLOW', values: initializeRows(balanceSheetYearCount), isSubHeader: true },
    { name: 'Cash from operations', values: initializeRows(balanceSheetYearCount) },
    { name: 'Cap Ex', values: initializeRows(balanceSheetYearCount) },
    { name: 'Free Cash Flow', values: initializeRows(balanceSheetYearCount) },
    { name: 'Free Cash Flow to Equity (FCFE)', values: initializeRows(balanceSheetYearCount) }
  ];

  // Share/Unit Data structure - uses last 10 years or all if less than 10
  const shareUnitDataRows = [
    { name: 'Share price (cents)', values: initializeRows(balanceSheetYearCount) },
    { name: 'Issued Shares', values: initializeRows(balanceSheetYearCount) },
    { name: 'Diluted Shares', values: initializeRows(balanceSheetYearCount) },
    { name: 'Treasury Shares', values: initializeRows(balanceSheetYearCount) },
    { name: 'MrktCap($000s)', values: initializeRows(balanceSheetYearCount) },
    { name: 'EPS/Share', values: initializeRows(balanceSheetYearCount) },
    { name: 'NAV/Share', values: initializeRows(balanceSheetYearCount) }
  ];

  // Capital structure - uses last 10 years or all if less than 10
  const capitalRows = [
    { name: 'Invested capital', values: initializeRows(balanceSheetYearCount) },
    { name: 'Capex', values: initializeRows(balanceSheetYearCount) },
    { name: 'Depreciation', values: initializeRows(balanceSheetYearCount) },
    { name: 'Non-working capital', values: initializeRows(balanceSheetYearCount) },
    { name: 'Reinvestment', values: initializeRows(balanceSheetYearCount) },
    { name: 'Reinvestment rate', values: initializeRows(balanceSheetYearCount) },
    { name: 'ROIC', values: initializeRows(balanceSheetYearCount) },
    { name: 'WACC', values: initializeRows(balanceSheetYearCount) },
    { name: 'Growth', values: initializeRows(balanceSheetYearCount) },
    { name: 'Terminal Value', values: initializeRows(balanceSheetYearCount) },
    { name: 'Enterprise Value', values: initializeRows(balanceSheetYearCount) },
    { name: 'Fair Value per Share', values: initializeRows(balanceSheetYearCount) },
    { name: 'Shares Outstanding', values: initializeRows(balanceSheetYearCount) },
    { name: 'Equity Value', values: initializeRows(balanceSheetYearCount) },
    { name: 'Net Debt', values: initializeRows(balanceSheetYearCount) },
    { name: 'Cash', values: initializeRows(balanceSheetYearCount) },
    { name: 'Debt', values: initializeRows(balanceSheetYearCount) },
    { name: 'Minority Interest', values: initializeRows(balanceSheetYearCount) },
    { name: 'Preferred Stock', values: initializeRows(balanceSheetYearCount) },
    { name: 'Total Capital', values: initializeRows(balanceSheetYearCount) }
  ];

  // Merge saved data with default rows and recalculate
  const mergeRowsWithSavedData = (defaultRows, sectionKey, sectionYears) => {
    if (!defaultRows || !Array.isArray(defaultRows)) {
      return [];
    }
    
    const savedRows = financialStatements[sectionKey];
    
    // If NO saved data, return defaults
    if (!savedRows || !Array.isArray(savedRows) || savedRows.length === 0) {
      return defaultRows;
    }
    
      // Determine the year mapping for this section
      const allYears = years;
      const yearMapping = sectionYears.map(sectionYear => allYears.indexOf(sectionYear));
      
    // SMART MERGE LOGIC:
    // If saved rows are significantly less than default (< 50%), use default template with saved values merged in
    // If saved rows are similar to or more than default, preserve user's custom format (Excel upload)
    const useDefaultTemplate = savedRows.length < (defaultRows.length * 0.5);
    
    if (useDefaultTemplate) {
      // User has incomplete data - use default template and merge in saved values
      console.log(`Using default template for ${sectionKey} (${savedRows.length} saved rows < 50% of ${defaultRows.length} default rows)`);
      
      // Track which saved rows have been used (to handle duplicate names correctly)
      const usedSavedRowIndices = new Set();
      
      const mergedRows = defaultRows.map((defaultRow) => {
        if (!defaultRow) return null;
        
        // Find matching saved row that hasn't been used yet
        let savedRowIndex = -1;
        for (let i = 0; i < savedRows.length; i++) {
          if (usedSavedRowIndices.has(i)) continue; // Skip already used rows
          const r = savedRows[i];
          if (r && (r.name === defaultRow.name || r.name.toLowerCase() === defaultRow.name.toLowerCase())) {
            savedRowIndex = i;
            break;
          }
        }
        
        const savedRow = savedRowIndex !== -1 ? savedRows[savedRowIndex] : null;
        
        if (savedRow) {
          usedSavedRowIndices.add(savedRowIndex); // Mark this saved row as used
          
          // Log duplicate row matching for debugging
          if (defaultRows.filter(r => r && r.name === defaultRow.name).length > 1) {
            console.log(`🔄 Matched duplicate row "${defaultRow.name}" - used savedRow[${savedRowIndex}]`);
          }
          // Use saved values
          let rowValues = savedRow.values;
          
          // Convert object format to array if needed
          if (rowValues && typeof rowValues === 'object' && !Array.isArray(rowValues)) {
            rowValues = allYears.map(year => rowValues[year] !== undefined ? rowValues[year] : '');
          }
          
          if (rowValues && Array.isArray(rowValues)) {
            // Map saved values to section years
            const mappedValues = sectionYears.map((_, valIdx) => {
              const fullYearIndex = yearMapping[valIdx];
              if (fullYearIndex !== -1 && rowValues[fullYearIndex] !== undefined) {
                return rowValues[fullYearIndex];
              }
              return '';
            });
            
          return {
              name: defaultRow.name,
              values: mappedValues,
              isSubHeader: defaultRow.isSubHeader || false
            };
          }
        }
        
        // No saved data for this row - return default with empty values
        return {
          name: defaultRow.name,
          values: sectionYears.map(() => ''),
          isSubHeader: defaultRow.isSubHeader || false
        };
      }).filter(Boolean);
      
      console.log(`Merged rows for ${sectionKey}:`, mergedRows.length, 'rows (default template with saved values)');
      return mergedRows;
      
    } else {
      // User has complete custom format (Excel upload) - preserve it
      console.log(`Preserving custom format for ${sectionKey} (${savedRows.length} saved rows >= 50% of ${defaultRows.length} default rows)`);
      
      const mergedRows = savedRows.map((savedRow) => {
        if (!savedRow) return null;
        
        // Find matching default row (for metadata like isSubHeader)
        const defaultRow = defaultRows.find(r => r && r.name === savedRow.name);
        
        // Handle both array and object formats for values
        let rowValues = savedRow.values;
        
        // Convert object format to array if needed
        if (rowValues && typeof rowValues === 'object' && !Array.isArray(rowValues)) {
          rowValues = allYears.map(year => rowValues[year] !== undefined ? rowValues[year] : '');
        }
        
        if (rowValues && Array.isArray(rowValues)) {
          // Map saved values to section years
          const mappedValues = sectionYears.map((_, valIdx) => {
              const fullYearIndex = yearMapping[valIdx];
            if (fullYearIndex !== -1 && rowValues[fullYearIndex] !== undefined) {
              return rowValues[fullYearIndex];
            }
            return '';
          });
          
          return {
            name: savedRow.name,
            values: mappedValues,
            isSubHeader: defaultRow?.isSubHeader || savedRow.isSubHeader || false
          };
        }
        
        // Fallback: return with empty values
        return {
          name: savedRow.name,
          values: sectionYears.map(() => ''),
          isSubHeader: defaultRow?.isSubHeader || savedRow.isSubHeader || false
        };
      }).filter(Boolean);
      
      // ADD NEW TEMPLATE ROWS in correct order (not at the end!)
      // Build final list following template order, inserting new rows where they belong
      const finalRows = [];
      
      // Track which merged rows have been used (to handle duplicate names correctly)
      const usedMergedRowIndices = new Set();
      
      defaultRows.forEach(defaultRow => {
        if (!defaultRow) return;
        
        // Check if this row exists in user's saved data (find first unused match)
        let mergedRowIndex = -1;
        for (let i = 0; i < mergedRows.length; i++) {
          if (usedMergedRowIndices.has(i)) continue; // Skip already used rows
          const r = mergedRows[i];
          if (r && r.name === defaultRow.name) {
            mergedRowIndex = i;
            break;
          }
        }
        
        const savedRow = mergedRowIndex !== -1 ? mergedRows[mergedRowIndex] : null;
        
        if (savedRow) {
          // Row exists in saved data - use it
          usedMergedRowIndices.add(mergedRowIndex); // Mark as used
          
          // Log duplicate row matching for debugging
          if (defaultRows.filter(r => r && r.name === defaultRow.name).length > 1) {
            console.log(`🔄 Matched duplicate row "${defaultRow.name}" - used mergedRow[${mergedRowIndex}]`);
          }
          
          finalRows.push(savedRow);
        } else {
          // New template row not in saved data - add it with empty values
          console.log(`➕ Inserting new template row at correct position: ${defaultRow.name}`);
          finalRows.push({
            name: defaultRow.name,
            values: sectionYears.map(() => ''),
            isSubHeader: defaultRow.isSubHeader || false
          });
        }
      });
      
      // Add any extra rows from saved data that weren't used (custom rows from Excel)
      mergedRows.forEach((savedRow, idx) => {
        if (usedMergedRowIndices.has(idx)) {
          return; // This row was already added
        }
        console.log(`➕ Adding custom row from Excel: ${savedRow.name}`);
        finalRows.push(savedRow);
      });
      
      console.log(`Merged rows for ${sectionKey}:`, finalRows.length, 'rows (custom format + new template rows in correct order)');
      return finalRows;
    }
  };

  // Sync merged rows back to state (for auto-calculations to work)
  useEffect(() => {
    // Sync on mount, when years change, or when forced
    // Force sync is triggered when template structure changes (like adding new rows)
    if (syncedRef.current && years.length === syncedRef.current.yearsLength && forceSync === 0) {
      return; // Already synced for this year configuration
    }
    
    const syncMergedRowsToState = () => {
      const newStatements = { ...financialStatements };
      let needsUpdate = false;
      
      // Income Statement
      const incomeRows = mergeRowsWithSavedData(incomeStatementRows, 'incomestatement', years);
      if (incomeRows.length > (newStatements.incomestatement?.length || 0)) {
        newStatements.incomestatement = incomeRows;
        needsUpdate = true;
        console.log('🔄 Syncing Income Statement: Updated state from', financialStatements.incomestatement?.length, 'to', incomeRows.length, 'rows');
      }
      
      // Balance Sheet
      const balanceRows = mergeRowsWithSavedData(balanceSheetRows, 'balancesheet', years.slice(-10));
      if (balanceRows.length > (newStatements.balancesheet?.length || 0)) {
        newStatements.balancesheet = balanceRows;
        needsUpdate = true;
        console.log('🔄 Syncing Balance Sheet: Updated state from', financialStatements.balancesheet?.length, 'to', balanceRows.length, 'rows');
      }
      
      // Cash Flow
      const cashFlowMergedRows = mergeRowsWithSavedData(cashFlowRows, 'cashflow', years.slice(-10));
      if (cashFlowMergedRows.length > (newStatements.cashflow?.length || 0)) {
        newStatements.cashflow = cashFlowMergedRows;
        needsUpdate = true;
        console.log('🔄 Syncing Cash Flow: Updated state from', financialStatements.cashflow?.length, 'to', cashFlowMergedRows.length, 'rows');
      }
      
      // Share/Unit Data
      const shareRows = mergeRowsWithSavedData(shareUnitDataRows, 'shareunitdata', years);
      if (shareRows.length > (newStatements.shareunitdata?.length || 0)) {
        newStatements.shareunitdata = shareRows;
        needsUpdate = true;
        console.log('🔄 Syncing Share/Unit Data: Updated state from', financialStatements.shareunitdata?.length, 'to', shareRows.length, 'rows');
      }
      
      // Capital section
      const capitalMergedRows = mergeRowsWithSavedData(capitalRows, 'capital', years.slice(-10));
      if (capitalMergedRows.length > (newStatements.capital?.length || 0)) {
        newStatements.capital = capitalMergedRows;
        needsUpdate = true;
        console.log('🔄 Syncing Capital: Updated state from', financialStatements.capital?.length, 'to', capitalMergedRows.length, 'rows');
      }
      
      if (needsUpdate) {
        console.log('✅ Merged rows synced to state - auto-calculations will now work!');
        
        // Run cross-section calculations immediately after sync
        console.log('🔷 Running cross-section calculations after sync...');
        calculateCrossSectionMetrics(newStatements);
        console.log('✅ Cross-section calculations complete after sync');
        
        setFinancialStatements(newStatements);
        saveFinancialStatements(newStatements);
        
        // Mark as synced for this year configuration
        syncedRef.current = { yearsLength: years.length };
      }
    };
    
    // Run sync after component mounts and financial data loads
    const timer = setTimeout(syncMergedRowsToState, 100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [years.length, forceSync]); // Re-sync when years.length or forceSync changes
  
  // Trigger sync when component mounts to pick up new template rows
  useEffect(() => {
    setForceSync(Date.now());
  }, []);

  // Listen for financial data updates from other components
  useEffect(() => {
    const handleFinancialUpdate = () => {
      const saved = loadFinancialStatements();
      if (saved) {
        console.log('🔄 Financial data updated from external source');
        setFinancialStatements(saved);
      }
      
      // Reload years in case they changed
      const newYears = loadYears();
      if (JSON.stringify(newYears) !== JSON.stringify(years)) {
        console.log('📅 Years changed, updating from', years, 'to', newYears);
        setYears(newYears);
      }
    };

    window.addEventListener('financialDataUpdated', handleFinancialUpdate);
    return () => window.removeEventListener('financialDataUpdated', handleFinancialUpdate);
  }, [years]);
  
  // Run cross-section calculations when financial statements are loaded/updated
  useEffect(() => {
    if (financialStatements.incomestatement && financialStatements.balancesheet && financialStatements.capital) {
      console.log('🔷 Triggering cross-section calculations on data load/update...');
      const statements = { ...financialStatements };
      calculateCrossSectionMetrics(statements);
      
      // Only update if calculations changed values
      const hasChanges = JSON.stringify(statements) !== JSON.stringify(financialStatements);
      if (hasChanges) {
        console.log('✅ Capital calculations complete - updating state');
        setFinancialStatements(statements);
        saveFinancialStatements(statements);
      } else {
        console.log('✅ Capital calculations complete - no changes needed');
      }
    }
  }, [financialStatements.incomestatement, financialStatements.balancesheet, financialStatements.cashflow, financialStatements.shareunitdata]);

  // Update rows when years change to ensure proper column count
  // Note: All sections store data for ALL years, but display may be limited to last 10
  useEffect(() => {
    const newStatements = { ...financialStatements };
    let needsUpdate = false;

    Object.keys(newStatements).forEach(sectionKey => {
      if (Array.isArray(newStatements[sectionKey])) {
        // All sections should store data for ALL years (not just displayed ones)
        const expectedCount = years.length;
        newStatements[sectionKey] = newStatements[sectionKey].map(row => {
          if (!row) return null;
          // Handle both array and object formats for values
          let rowValues = row.values;
          
          // If values is an object (new format), convert to array based on years
          if (rowValues && typeof rowValues === 'object' && !Array.isArray(rowValues)) {
            rowValues = years.map(year => rowValues[year] !== undefined ? rowValues[year] : '');
          }
          
          const currentCount = rowValues ? rowValues.length : 0;
          if (currentCount !== expectedCount) {
            needsUpdate = true;
            if (currentCount < expectedCount) {
              // Add missing columns at the end
              const missing = expectedCount - currentCount;
              return {
                ...row,
                values: [...(rowValues || []), ...Array(missing).fill('')]
              };
            } else {
              // Remove extra columns from the end (keep first expectedCount)
              return {
                ...row,
                values: Array.isArray(rowValues) ? rowValues.slice(0, expectedCount) : rowValues
              };
            }
          }
          return row;
        }).filter(Boolean); // Remove any null rows
      }
    });

    if (needsUpdate) {
      setFinancialStatements(newStatements);
      saveFinancialStatements(newStatements);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [years.length]);

  // Render a section
  const renderSection = (sectionKey, defaultRows, sectionYears, displayTitle) => {
    let rows = [];
    
    try {
      rows = mergeRowsWithSavedData(defaultRows, sectionKey, sectionYears);
      
      // Validate that rows is an array and all rows have values
      if (!Array.isArray(rows)) {
        console.error('mergeRowsWithSavedData returned non-array:', rows);
        rows = defaultRows;
      }
      
      // Ensure all rows have proper structure
      rows = rows.map(row => {
        if (!row) return null;
        if (!row.values) {
          return {
            ...row,
            values: Array(sectionYears.length).fill('')
          };
        }
        if (!Array.isArray(row.values)) {
          return {
            ...row,
            values: Array(sectionYears.length).fill('')
          };
        }
        return row;
      }).filter(Boolean);
      
    } catch (error) {
      console.error('Error in renderSection:', error);
      rows = defaultRows;
    }
    
    return (
      <div className="bg-white border border-gray-300 rounded-lg overflow-hidden mb-4">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 text-xs">
            <thead>
              <tr>
                <th className="border border-gray-300 px-3 py-2 text-left font-bold bg-blue-900 text-white min-w-[300px] sticky left-0 z-20">
                  {displayTitle}
                </th>
              {sectionYears.map((year, idx) => {
                const isForecast = forecastYears.has(year);
                const isTemplate = year === 'Template';
                return (
                  <th 
                    key={idx} 
                    className={`border border-gray-300 px-2 py-2 text-center font-bold text-white min-w-[120px] ${
                      isTemplate ? 'bg-gray-500' : isForecast ? 'bg-purple-700' : 'bg-blue-900'
                    }`}
                  >
                    {isTemplate ? (
                      <div className="flex flex-col">
                        <span className="text-xs">Structure Preview</span>
                        <span className="text-[10px] opacity-75">(Add periods above)</span>
                      </div>
                    ) : (
                      <>Dec {year}{isForecast ? ' (F)' : ''}</>
                    )}
                  </th>
                );
              })}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIdx) => {
                const bgColor = getRowBgColor(row.name, row.isSubHeader);
                const isTotal = isTotalRow(row.name);
                
                return (
                  <tr key={rowIdx} className={`hover:bg-gray-100 ${bgColor}`}>
                    <td className={`border border-gray-300 px-3 py-1.5 text-left sticky left-0 z-10 ${
                      row.isSubHeader ? 'bg-blue-800 text-white font-bold' : 
                      isTotal ? 'bg-gray-100 font-bold' : 'bg-gray-50 font-medium'
                    }`} title={`Row: ${row.name}`}>
                      {row.name}
                    </td>
                    {row.values.map((value, valIdx) => {
                      const formattedValue = formatValue(value, row.name);
                      // FIXED: Check for negative values properly (handles both number and string types)
                      const numericValue = typeof value === 'number' ? value : parseFloat(value);
                      const isNegative = !isNaN(numericValue) && numericValue < 0;
                      const isForecastCol = forecastYears.has(sectionYears[valIdx]);
                      const isTemplateCol = sectionYears[valIdx] === 'Template';
                      const cellKey = `${sectionKey}-${rowIdx}-${valIdx}`;
                      const isEditing = editingCell === cellKey;
                      const displayValue = isEditing ? editingValue : (formattedValue === '-' ? '' : formattedValue);
                      
                      return (
                        <td key={valIdx} className={`border border-gray-300 px-2 py-1.5 text-right ${
                          isNegative ? 'text-red-600 font-semibold' : isTotal ? 'text-gray-900 font-bold' : 'text-gray-900'
                        } ${row.isSubHeader ? 'bg-blue-800 text-white font-bold' : isTemplateCol ? 'bg-gray-200' : isForecastCol ? 'bg-purple-50' : ''}`}>
                          {row.isSubHeader ? (
                            <span className="font-bold text-white">{formattedValue}</span>
                          ) : isTotal || isTemplateCol ? (
                            <span className={`font-bold ${isNegative ? 'text-red-600' : isTemplateCol ? 'text-gray-400' : 'text-gray-900'}`}>
                              {isTemplateCol ? '-' : formattedValue}
                            </span>
                          ) : (
                            <input
                              type="text"
                              inputMode="numeric"
                              value={displayValue}
                              title={`Edit ${row.name} for ${sectionYears[valIdx]}`}
                              onFocus={(e) => {
                                console.log('FOCUS on row:', row.name, 'rowIdx:', rowIdx);
                                justSavedRef.current = false; // Reset on focus
                                setEditingCell(cellKey);
                                // Show raw number when focusing
                                const rawValue = value === '' || value === null || value === undefined 
                                  ? '' 
                                  : typeof value === 'number' 
                                    ? value.toString() 
                                    : value;
                                setEditingValue(rawValue);
                              }}
                              onChange={(e) => {
                                console.log('CHANGE on row:', row.name, 'new value:', e.target.value);
                                setEditingValue(e.target.value);
                              }}
                              onBlur={(e) => {
                                // Skip if we just saved from Enter/Tab (prevents double-save)
                                if (justSavedRef.current) {
                                  console.log('⏭️ Skipping blur save (already saved from Enter/Tab)');
                                  justSavedRef.current = false;
                                  return;
                                }
                                
                                console.log('BLUR on row:', row.name, 'rowIdx:', rowIdx, 'final value:', e.target.value);
                                const newValue = e.target.value;
                                const fullYearIndex = years.indexOf(sectionYears[valIdx]);
                                console.log('Calling updateStatementValue with rowName:', row.name, 'exactRowIndex:', rowIdx);
                                updateStatementValue(sectionKey, row.name, fullYearIndex !== -1 ? fullYearIndex : valIdx, newValue, rowIdx);
                                setEditingCell(null);
                                setEditingValue('');
                              }}
                              onKeyDown={(e) => {
                                // Trigger calculation on Enter or Tab
                                if (e.key === 'Enter' || e.key === 'Tab') {
                                  e.preventDefault(); // Prevent default to handle it ourselves
                                  console.log(`⚡ ${e.key} pressed on row:`, row.name, 'rowIdx:', rowIdx, '- Triggering immediate calculation!');
                                  justSavedRef.current = true; // Mark as saved to prevent blur double-save
                                  const newValue = e.target.value;
                                  const fullYearIndex = years.indexOf(sectionYears[valIdx]);
                                  // Trigger calculation immediately with exact row index
                                  updateStatementValue(sectionKey, row.name, fullYearIndex !== -1 ? fullYearIndex : valIdx, newValue, rowIdx);
                                  setEditingCell(null);
                                  setEditingValue('');
                                  e.target.blur();
                                }
                              }}
                              className="w-full px-1 py-0.5 border-0 rounded text-xs text-right focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-blue-50 bg-transparent"
                              placeholder="0"
                            />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="mb-6">
        {/* Save Status Banner */}
        {saveMessage && (
          <div className="mb-3 p-3 bg-green-50 border-2 border-green-300 rounded-lg animate-fade-in">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <p className="text-sm font-semibold text-green-800">{saveMessage}</p>
            </div>
          </div>
        )}
        
        {/* Auto-Save Indicator */}
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <p className="text-sm font-semibold text-blue-800">
                💾 Auto-Save Enabled: All changes save automatically when you tab/click away
              </p>
            </div>
            {lastSaved && (
              <p className="text-xs text-blue-600 font-medium">
                Last saved: {lastSaved.toLocaleTimeString()}
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Comprehensive Financial Statements</h2>
            <p className="text-sm text-gray-600">Complete financial data across all statements • Click any cell to edit</p>
          </div>
        </div>
        
        {/* Professional Year Management Panel */}
        <div className="bg-white border border-gray-300 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-900">Fiscal Years Management</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={addYear}
                className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors flex items-center gap-2 shadow-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Next Year
              </button>
              {!showAddYearInput ? (
                <button
                  onClick={() => setShowAddYearInput(true)}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm"
                >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                  Add Custom Year
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-md border border-gray-300">
                  <input
                    type="text"
                    value={newYearInput}
                    onChange={(e) => setNewYearInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addCustomYear()}
                    placeholder="YYYY"
                    className="px-2 py-1 border border-gray-300 rounded text-sm w-20 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    maxLength={4}
                    autoFocus
                    title="Enter year (e.g., 2024)"
                  />
                  <button
                    onClick={addCustomYear}
                    className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => {
                      setShowAddYearInput(false);
                      setNewYearInput('');
                    }}
                    className="px-3 py-1 bg-gray-200 text-gray-700 text-xs font-medium rounded hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
          
          {/* Years Display */}
          <div className="border-t border-gray-200 pt-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-medium text-gray-700">Active Years ({years.length}):</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {years.map((year, idx) => (
                  <div 
                    key={idx} 
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border transition-all ${
                      forecastYears.has(year) 
                        ? 'bg-blue-50 border-blue-300' 
                        : 'bg-gray-50 border-gray-300'
                    }`}
                  >
                    <span className={`text-sm font-medium ${
                      forecastYears.has(year) ? 'text-blue-900' : 'text-gray-900'
                    }`}>
                      {year}
                      {forecastYears.has(year) && (
                        <span className="ml-1 text-blue-600 font-bold">F</span>
                      )}
                    </span>
                  <button
                    onClick={() => toggleForecast(year)}
                    className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${
                      forecastYears.has(year) 
                        ? 'bg-blue-600 text-white hover:bg-blue-700' 
                        : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                    }`}
                    title={forecastYears.has(year) ? 'Remove Forecast' : 'Mark as Forecast'}
                  >
                    {forecastYears.has(year) ? '✓ Forecast' : 'Mark F'}
                  </button>
                  {years.length > 1 && (
                    <button
                      onClick={() => {
                        if (window.confirm(`Remove year ${year}? This will delete all data for this year.`)) {
                          removeYear(idx);
                        }
                      }}
                      className="px-1.5 py-0.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                      title="Remove Year"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Show notice if no years */}
      {years.length === 0 ? (
        <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-8 text-center">
          <p className="text-lg font-bold text-yellow-900 mb-2">⚠️ No Fiscal Years Configured</p>
          <p className="text-sm text-yellow-800">Please go to "Financial Statements" page to set up your fiscal years and enter financial data.</p>
        </div>
      ) : (
        <>
      {/* Income Statement - All years */}
      {renderSection('incomestatement', incomeStatementRows, years, 'INCOME STATEMENT')}

      {/* Balance Sheet - All years (or last 10 if more than 10) */}
      {renderSection('balancesheet', balanceSheetRows, years.length > 10 ? years.slice(-10) : years, 'BALANCE SHEET')}

      {/* Cash Flow - All years (or last 10 if more than 10) */}
      {renderSection('cashflow', cashFlowRows, years.length > 10 ? years.slice(-10) : years, 'CASH FLOW')}

      {/* Share/Unit Data - All years (or last 10 if more than 10) */}
      {renderSection('shareunitdata', shareUnitDataRows, years.length > 10 ? years.slice(-10) : years, 'SHARE/UNIT DATA')}

      {/* Capital - All years (or last 10 if more than 10) */}
      {renderSection('capital', capitalRows, years.length > 10 ? years.slice(-10) : years, 'CAPITAL')}
        </>
      )}
    </div>
  );
};

export default ComprehensiveFinancialStatements;

