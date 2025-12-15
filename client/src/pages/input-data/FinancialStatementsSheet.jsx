import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Upload, Download, Trash2, Plus, Save, Calculator, Calendar, BarChart3, FileText, DollarSign, Activity } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocation } from 'react-router-dom';
import { recalculateSection } from '../../utils/financialCalculations';
import { calculateRatiosFromStatements, updateRatiosInStorage } from '../../utils/ratioCalculations';
import ComprehensiveFinancialStatements from '../../components/FinancialStatements';

const FinancialStatementsSheet = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [fileToUpload, setFileToUpload] = useState(location.state?.file || null);
  
  const [activeTab, setActiveTab] = useState('incomestatement');
  const [companyInfo, setCompanyInfo] = useState({
    name: '',
    industry: '',
    ticker: '',
    exchange: '',
    country: ''
  });
  
  // Login credentials for this company
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [years, setYears] = useState(['2012', '2013', '2014', '2015', '2016']);
  const [forecastYears, setForecastYears] = useState([]); // Track which years are forecasts
  
  // Separate state for each financial statement
  const [incomeStatement, setIncomeStatement] = useState([]);
  const [balanceSheet, setBalanceSheet] = useState([]);
  const [cashFlowStatement, setCashFlowStatement] = useState([]);
  const [shareUnitData, setShareUnitData] = useState([]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationMessage, setCalculationMessage] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedUploadType, setSelectedUploadType] = useState('auto');
  const [recentUploads, setRecentUploads] = useState([]);

  // Define metrics for each statement type
  const statementMetrics = {
    incomestatement: [
      'Revenue',
      'Cost of sales',
      'Gross Profit',
      'Depreciation',
      'Administration expenses',
      'Other operating income',
      'Operating profit',
      'Share of profit from joint venture',
      'Fair value adjustments',
      'Net interest paid',
      'Net monetary loss',
      'Interest received',
      'Finance costs',
      'Earnings before interest and tax (EBIT)',
      'Income Before Tax (EBT)',
      'Tax',
      'Profit from discontinued operations',
      'Profit for the year',
      'Net profit',
      'Other comprehensive income',
      'Total comprehensive income',
      'Basic income attributable to owners of parent',
      'Comprehensive income attributable to owners of parent',
      'Non controlling interests',
      'Income attributable to shareholders',
      'Basic earnings per share',
      'Headline earnings per share',
      'Diluted earnings per share',
      'Sales/share',
      'Dividends'
    ],
    balancesheet: [
      'PPE',
      'Deferred tax asset',
      'Investment in Property',
      'Intangible asset',
      'Investments',
      'Total Non current Assets',
      'Inventories',
      'Prepayment and deposits',
      'Trade and other receivables',
      'Contracts in progress and contracts receivables',
      'Short term investments',
      'Tax Assets',
      'Cash and equivalents',
      'Cash and bank balances',
      'Assets classified as held for sale',
      'Loans',
      'Current assets',
      'Total Current Assets',
      'Total Assets',
      'Equity attributable to equity holders of the parent',
      'Non-controlling interest',
      'Minority interest',
      'Total Equity',
      'Equity',
      'Provisions',
      'Deferred consideration',
      'Interest bearing borrowings',
      'Short term debt',
      'Trade and other payables',
      'Finance lease liabilities',
      'Discontinued operations',
      'Liabilities directly associated with assets in disposal group',
      'Current liabilities',
      'Total Current Liabilities',
      'Long term payable',
      'Long term debt',
      'Non current Liabilities',
      'Non current liabilities',
      'Total Liabilities',
      'TOTAL LIABILITIES AND EQUITY'
    ],
    cashflow: [
      'Profit for the year',
      'Depreciation',
      'Changes in working capital',
      'Cash generated from operations',
      'Net Operating cashflow',
      'Dividend paid',
      'Finance cost',
      'Income tax paid',
      'Net cash generated from discontinued operations',
      'Net cashflow from operating activities',
      'Purchase of PPE to expand operations',
      'Capex',
      'Purchase of shares',
      'Acquisition of short term investments',
      'Additions of intangible assets',
      'Disposal of investment property',
      'Purchase of Tbills',
      'Proceeds on disposal of PPE',
      'Net cash inflows from disposed subsidiaries',
      'Net cash outflows on loss of control of subsidiary',
      'Dividends received',
      'Disposal of available for sale financial assets',
      'Net cashflow from investing activities',
      'Issuance of equity',
      'Proceeds from borrowings',
      'Decrease in borrowings',
      'Repayment of borrowings',
      'Dividends paid to the owners of the parent',
      'Cashflow from financing activities',
      'Net increase in cash and cash equivalents',
      'Cash from operations',
      'Cap Ex',
      'Free Cash Flow',
      'Cash balances'
    ],
    shareunitdata: [
      'Share price',
      'Share Price (cents)',
      'Share price (previous day closing price)',
      'Issued Shares',
      'EPS/Share',
      'EPS',
      'NAV/Share',
      'MrktCap',
      'Preferred shares',
      'Dividend',
      'Enterprise value (EV)'
    ]
  };

  // Tab configuration
  const tabs = [
    { id: 'incomestatement', name: 'Income Statement', icon: FileText, color: 'blue' },
    { id: 'balancesheet', name: 'Balance Sheet', icon: BarChart3, color: 'green' },
    { id: 'cashflow', name: 'Cash Flow', icon: DollarSign, color: 'purple' },
    { id: 'shareunitdata', name: 'Share/Unit Data', icon: Activity, color: 'orange' }
  ];

  // Initialize all statements on mount
  useEffect(() => {
    console.log('🔄 FinancialStatementsSheet mounted/user changed');
    console.log('👤 Current user:', user);
    console.log('🏢 Current companyId:', user?.companyId);
    loadAllStatements();
    
    // Listen for company switches
    const handleCompanySwitch = () => {
      console.log('📢 Company switched - reloading financial statements');
      loadAllStatements();
    };
    
    // Listen for financial data updates
    const handleFinancialUpdate = () => {
      loadAllStatements();
    };
    
    window.addEventListener('companySwitched', handleCompanySwitch);
    window.addEventListener('financialDataUpdated', handleFinancialUpdate);
    
    return () => {
      window.removeEventListener('companySwitched', handleCompanySwitch);
      window.removeEventListener('financialDataUpdated', handleFinancialUpdate);
    };
  }, [user]);

  // Handle file upload from route state
  useEffect(() => {
    if (fileToUpload) {
      handleFileUploadFromState(fileToUpload);
      setFileToUpload(null);
    }
  }, [fileToUpload]);

  const handleFileUploadFromState = async (file) => {
    setIsLoading(true);
    setError('');

    try {
      const fileData = await file.arrayBuffer();
      const workbook = XLSX.read(fileData, { type: 'array' });
      
      const statementTypes = {
        'incomestatement': ['income statement', 'income', 'p&l', 'profit and loss'],
        'balancesheet': ['balance sheet', 'balance', 'bs'],
        'cashflow': ['cash flow', 'cashflow', 'cf', 'statement of cash'],
        'shareunitdata': ['share', 'unit data', 'share data']
      };

      let processedStatements = {};

      for (const sheetName of workbook.SheetNames) {
        const sheetLower = sheetName.toLowerCase();
        
        let matchedStatementType = null;
        for (const [statementType, keywords] of Object.entries(statementTypes)) {
          if (keywords.some(keyword => sheetLower.includes(keyword))) {
            matchedStatementType = statementType;
            break;
          }
        }

        if (matchedStatementType) {
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
          const parsedData = parseSheetData(jsonData, matchedStatementType);
          
          if (parsedData && parsedData.rows.length > 0) {
            processedStatements[matchedStatementType] = parsedData.rows;
            if (parsedData.years && parsedData.years.length > 0) {
              setYears(parsedData.years);
            }
          }
        }
      }

      if (processedStatements.incomestatement) setIncomeStatement(processedStatements.incomestatement);
      if (processedStatements.balancesheet) setBalanceSheet(processedStatements.balancesheet);
      if (processedStatements.cashflow) setCashFlowStatement(processedStatements.cashflow);
      if (processedStatements.shareunitdata) setShareUnitData(processedStatements.shareunitdata);

      if (Object.keys(processedStatements).length > 0) {
        saveAllStatements(false);
        setSuccessMessage(`✅ Imported ${Object.keys(processedStatements).length} statement(s)! Running calculations...`);
        setTimeout(() => runAllCalculations(), 500);
      }
      
    } catch (err) {
      console.error('Error parsing file:', err);
      setError('Failed to parse Excel file');
      setTimeout(() => setError(''), 4000);
    } finally {
      setIsLoading(false);
    }
  };

  const loadAllStatements = () => {
    if (!user?.companyId) {
      console.log('⚠️ No user or companyId, skipping load');
      return;
    }

    console.log('📂 Loading data for company:', user.companyId);
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    console.log('📦 Total companies in storage:', storedCompanies.length);
    
    const company = storedCompanies.find(c => c.id === user.companyId);

    if (company) {
      console.log('✅ Found company data:', company.companyInfo?.name);
      console.log('📊 Has financial statements:', !!company.financialStatements);
      console.log('📅 Years in company data:', company.years);
      
      setCompanyInfo(company.companyInfo || { name: '', industry: '', ticker: '', exchange: '', country: '' });
      setLoginEmail(company.email || user?.email || '');
      setLoginPassword(company.password || '');
      
      // Load years FIRST before loading statements
      const loadedYears = company.years || ['2012', '2013', '2014', '2015', '2016'];
      setYears(loadedYears);
      setForecastYears(company.forecastYears || []);
      
      // Load financial statements (they should already have values)
      if (company.financialStatements) {
        const statements = company.financialStatements;
        console.log('📥 Loading statements from company data');
        
        setIncomeStatement(statements.incomestatement || []);
        setBalanceSheet(statements.balancesheet || []);
        setCashFlowStatement(statements.cashflow || []);
        setShareUnitData(statements.shareunitdata || []);
        
        console.log('✅ Loaded Income Statement rows:', statements.incomestatement?.length);
        console.log('✅ Sample row:', statements.incomestatement?.[0]);
      } else {
        console.log('⚠️ No financial statements found, initializing empty');
        // Initialize all with empty data
        setIncomeStatement([]);
        setBalanceSheet([]);
        setCashFlowStatement([]);
        setShareUnitData([]);
      }
    } else {
      console.log('⚠️ Company not found in storage for ID:', user.companyId);
      // New company - initialize all statements
      setCompanyInfo({
        name: user.companyName || user.username || '',
        industry: '',
        ticker: '',
        exchange: '',
        country: ''
      });
      setIncomeStatement([]);
      setBalanceSheet([]);
      setCashFlowStatement([]);
      setShareUnitData([]);
    }
  };

  const statementLabels = {
    incomestatement: 'Income Statement',
    balancesheet: 'Balance Sheet',
    cashflow: 'Cash Flow',
    shareunitdata: 'Share / Unit Data'
  };
  const templateEligibleTabs = ['incomestatement', 'balancesheet', 'cashflow'];

  const initializeStatement = (statementType) => {
    const metrics = statementMetrics[statementType] || [];
    return metrics.map((metric, idx) => ({
      id: `${statementType}-metric-${idx}`,
      name: metric,
      values: years.reduce((acc, year) => ({ ...acc, [year]: '' }), {})
    }));
  };

  // Get current statement data based on active tab
  const getCurrentStatementData = () => {
    switch (activeTab) {
      case 'incomestatement': return incomeStatement;
      case 'balancesheet': return balanceSheet;
      case 'cashflow': return cashFlowStatement;
      case 'shareunitdata': return shareUnitData;
      default: return [];
    }
  };

  const setCurrentStatementData = (data) => {
    switch (activeTab) {
      case 'incomestatement': setIncomeStatement(data); break;
      case 'balancesheet': setBalanceSheet(data); break;
      case 'cashflow': setCashFlowStatement(data); break;
      case 'shareunitdata': setShareUnitData(data); break;
    }
    setIsEditing(true);
  };

  // Save all statements to localStorage
  const saveAllStatements = (showMessage = true) => {
    if (!user?.companyId) {
      setError('User not authenticated');
      console.log('❌ Save failed: No user or companyId');
      return;
    }

    console.log('💾 Saving all statements for company:', user.companyId);
    console.log('📊 Current state - Income Statement rows:', incomeStatement.length);
    console.log('📊 Current state - Balance Sheet rows:', balanceSheet.length);
    console.log('📊 Current state - Cash Flow rows:', cashFlowStatement.length);
    console.log('📊 Current state - Share Data rows:', shareUnitData.length);

    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const existingCompany = storedCompanies.find(c => c.id === user.companyId);
    
    // IMPORTANT: Don't read from localStorage - that would overwrite changes!
    // Instead, read from localStorage ONLY for the comprehensive financial statements data
    // (which is managed separately)
    const comprehensiveData = existingCompany?.financialStatements || {};
    
    const allStatements = {
      incomestatement: comprehensiveData.incomestatement || incomeStatement,
      balancesheet: comprehensiveData.balancesheet || balanceSheet,
      cashflow: comprehensiveData.cashflow || cashFlowStatement,
      shareunitdata: comprehensiveData.shareunitdata || shareUnitData
    };

    console.log('💾 Saving statements - Income Statement rows:', allStatements.incomestatement?.length);

    const companyData = {
      id: user.companyId,
      email: loginEmail || existingCompany?.email || user?.email || '',
      companyInfo,
      financialStatements: allStatements,
      years,
      forecastYears,
      password: loginPassword || existingCompany?.password || '',
      submittedAt: existingCompany?.submittedAt || new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };

    const companyIndex = storedCompanies.findIndex(c => c.id === user.companyId);
    
    if (companyIndex !== -1) {
      storedCompanies[companyIndex] = { ...storedCompanies[companyIndex], ...companyData };
    } else {
      storedCompanies.push(companyData);
    }
    
    localStorage.setItem('companies', JSON.stringify(storedCompanies));
    
    console.log('✅ SAVE COMPLETE!');
    console.log('💾 Company data saved:', companyData);
    console.log('📊 Total companies in storage after save:', storedCompanies.length);
    
    // Verify the save by reading back
    const verification = JSON.parse(localStorage.getItem('companies') || '[]');
    const savedCompany = verification.find(c => c.id === user.companyId);
    console.log('✅ Verification - Company found after save:', !!savedCompany);
    console.log('✅ Verification - Financial statements saved:', !!savedCompany?.financialStatements);
    console.log('✅ Verification - Years saved:', savedCompany?.years);

    if (showMessage) {
      setSuccessMessage('✅ All financial statements saved successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    }
    
    // Dispatch event to notify other components
    const event = new CustomEvent('financialDataUpdated');
    window.dispatchEvent(event);
  };

  // Run calculations across all statements
  const runAllCalculations = async () => {
    if (!user?.companyId) return;
    
    setIsCalculating(true);
    setCalculationMessage('Running calculations across all statements...');
    
    try {
      // Calculate Income Statement
      setCalculationMessage('Calculating Income Statement...');
      await new Promise(resolve => setTimeout(resolve, 300));
      const calculatedIncome = recalculateSection('incomestatement', incomeStatement);
      setIncomeStatement(calculatedIncome);
      
      // Calculate Balance Sheet
      setCalculationMessage('Calculating Balance Sheet...');
      await new Promise(resolve => setTimeout(resolve, 300));
      const calculatedBalance = recalculateSection('balancesheet', balanceSheet);
      setBalanceSheet(calculatedBalance);
      
      // Calculate Cash Flow
      setCalculationMessage('Calculating Cash Flow...');
      await new Promise(resolve => setTimeout(resolve, 300));
      const calculatedCashFlow = recalculateSection('cashflow', cashFlowStatement);
      setCashFlowStatement(calculatedCashFlow);
      
      // Save all calculated statements
      const allStatements = {
        incomestatement: calculatedIncome,
        balancesheet: calculatedBalance,
        cashflow: calculatedCashFlow,
        shareunitdata: shareUnitData
      };
      
      // Calculate ratios
      setCalculationMessage('Calculating financial ratios...');
      await new Promise(resolve => setTimeout(resolve, 300));
      const ratios = calculateRatiosFromStatements(allStatements, years);
      updateRatiosInStorage(user.companyId, ratios);
      
      // Save everything
      saveAllStatements(false);
      
      setCalculationMessage('✓ All calculations completed!');
      setTimeout(() => {
        setIsCalculating(false);
        setCalculationMessage('');
      }, 2000);
      
      setSuccessMessage('✅ All calculations completed! All statements and ratios updated.');
      setTimeout(() => setSuccessMessage(''), 5000);
      
    } catch (err) {
      console.error('Error during calculations:', err);
      setError('Failed to complete calculations. Please try again.');
      setTimeout(() => setError(''), 4000);
      setIsCalculating(false);
      setCalculationMessage('');
    }
  };

  // Update metric value
  const updateMetricValue = (metricId, year, value) => {
    const currentData = getCurrentStatementData();
    const updatedData = currentData.map(metric => {
      if (metric.id === metricId) {
        let processedValue = value;
        
        if (typeof processedValue === 'string') {
          processedValue = processedValue.trim();
        }
        
        if (processedValue === '' || processedValue === '-') {
          processedValue = '';
        } else {
          const cleanedValue = String(processedValue).replace(/,/g, '');
          const numValue = parseFloat(cleanedValue);
          
          if (!isNaN(numValue)) {
            processedValue = numValue;
          } else {
            processedValue = value;
          }
        }
        
        return {
          ...metric,
          values: {
            ...metric.values,
            [year]: processedValue
          }
        };
      }
      return metric;
    });
    
    setCurrentStatementData(updatedData);
  };

  // Update metric name
  const updateMetricName = (metricId, name) => {
    const currentData = getCurrentStatementData();
    const updatedData = currentData.map(metric => {
      if (metric.id === metricId) {
        return { ...metric, name };
      }
      return metric;
    });
    setCurrentStatementData(updatedData);
  };

  // Delete metric
  const deleteMetric = (metricId) => {
    const currentData = getCurrentStatementData();
    const updatedData = currentData.filter(metric => metric.id !== metricId);
    setCurrentStatementData(updatedData);
    saveAllStatements(false);
  };

  // Add new metric to current statement
  const addNewMetric = () => {
    const currentData = getCurrentStatementData();
    const newMetric = {
      id: `${activeTab}-metric-${Date.now()}`,
      name: '',
      values: years.reduce((acc, year) => ({ ...acc, [year]: '' }), {})
    };
    setCurrentStatementData([...currentData, newMetric]);
  };

  // Add new year
  const addNewYear = (isForecast = false) => {
    const lastYear = years[years.length - 1] || '2020';
    const nextYear = String(parseInt(lastYear) + 1);
    const yearType = isForecast ? 'Forecast' : 'Historical';
    
    const newYear = prompt(
      `➕ Add ${yearType} Fiscal Year\n\nCurrent years: ${years.join(', ')}\nSuggested next year: ${nextYear}\n\nEnter the fiscal year (4 digits):`,
      nextYear
    );
    
    if (newYear && /^\d{4}$/.test(newYear)) {
      if (years.includes(newYear)) {
        setError(`❌ FY${newYear} already exists`);
        setTimeout(() => setError(''), 4000);
        return;
      }
      
      const sortedYears = [...years, newYear].sort((a, b) => parseInt(a) - parseInt(b));
      setYears(sortedYears);
      
      // Add to forecast years if it's a forecast
      if (isForecast) {
        setForecastYears([...forecastYears, newYear]);
      }
      
      // Add empty values for all metrics in all statements
      setIncomeStatement(incomeStatement.map(m => ({ ...m, values: { ...m.values, [newYear]: '' } })));
      setBalanceSheet(balanceSheet.map(m => ({ ...m, values: { ...m.values, [newYear]: '' } })));
      setCashFlowStatement(cashFlowStatement.map(m => ({ ...m, values: { ...m.values, [newYear]: '' } })));
      setShareUnitData(shareUnitData.map(m => ({ ...m, values: { ...m.values, [newYear]: '' } })));
      
      setIsEditing(true);
      setSuccessMessage(`✅ ${yearType} FY${newYear} added to all statements!`);
      setTimeout(() => setSuccessMessage(''), 4000);
      
      // Save and notify other components
      setTimeout(() => {
        saveAllStatements(false);
        // Dispatch event to update other pages
        const event = new CustomEvent('financialDataUpdated');
        window.dispatchEvent(event);
      }, 100);
    } else if (newYear) {
      setError('❌ Invalid year format. Please enter a 4-digit year');
      setTimeout(() => setError(''), 4000);
    }
  };

  // Remove year
  const removeYear = (yearToRemove) => {
    if (years.length <= 1) {
      setError('⚠️ Cannot remove the last year');
      setTimeout(() => setError(''), 4000);
      return;
    }
    
    if (window.confirm(`Remove FY${yearToRemove} from all statements?`)) {
      const updatedYears = years.filter(year => year !== yearToRemove);
      setYears(updatedYears);
      
      // Remove from forecast years if applicable
      setForecastYears(forecastYears.filter(year => year !== yearToRemove));
      
      // Remove from all statements
      setIncomeStatement(incomeStatement.map(m => {
        const { [yearToRemove]: removed, ...rest } = m.values;
        return { ...m, values: rest };
      }));
      setBalanceSheet(balanceSheet.map(m => {
        const { [yearToRemove]: removed, ...rest } = m.values;
        return { ...m, values: rest };
      }));
      setCashFlowStatement(cashFlowStatement.map(m => {
        const { [yearToRemove]: removed, ...rest } = m.values;
        return { ...m, values: rest };
      }));
      setShareUnitData(shareUnitData.map(m => {
        const { [yearToRemove]: removed, ...rest } = m.values;
        return { ...m, values: rest };
      }));
      
      setIsEditing(true);
      setSuccessMessage(`✅ FY${yearToRemove} removed from all statements`);
      setTimeout(() => setSuccessMessage(''), 4000);
      
      // Save and notify other components
      setTimeout(() => {
        saveAllStatements(false);
        // Dispatch event to update other pages
        const event = new CustomEvent('financialDataUpdated');
        window.dispatchEvent(event);
      }, 100);
    }
  };

  // Check if row is a total/calculated row that should be highlighted
  const isTotalRow = (metricName) => {
    if (!metricName) return false;
    const name = metricName.toLowerCase();
    
    // All "Total" rows
    if (name.includes('total')) return true;
    
    // Calculated rows
    const calculatedRows = [
      'gross profit',
      'operating profit',
      'ebt',
      'income before tax',
      'profit for the year',
      'net profit',
      'comprehensive income',
      'free cash flow',
      'net cashflow',
      'net increase in cash',
      'net cash from',
      'cashflow from'
    ];
    
    return calculatedRows.some(keyword => name.includes(keyword));
  };

  // Get row styling based on metric name
  const getRowStyle = (metricName) => {
    if (!metricName) return {};
    const name = metricName.toLowerCase();
    
    // Major totals - Yellow with double underline
    if (name.includes('total liabilities and equity') || 
        name.includes('total assets') ||
        name.includes('total equity')) {
      return {
        backgroundColor: '#fef3c7',
        borderTop: '3px double #ca8a04',
        borderBottom: '3px double #ca8a04',
        fontWeight: 'bold'
      };
    }
    
    // Sub-totals - Blue with single underline
    if (name.includes('total non current') || 
        name.includes('total current') ||
        name.includes('total liabilities') ||
        name.includes('total comprehensive')) {
      return {
        backgroundColor: '#dbeafe',
        borderTop: '2px solid #3b82f6',
        borderBottom: '2px solid #3b82f6',
        fontWeight: 'bold'
      };
    }
    
    // Profit calculations - Green with underline
    if (name.includes('gross profit') || 
        name.includes('operating profit') ||
        name.includes('profit for the year') ||
        name.includes('net profit')) {
      return {
        backgroundColor: '#dcfce7',
        borderTop: '2px solid #16a34a',
        borderBottom: '1px solid #16a34a',
        fontWeight: 'bold'
      };
    }
    
    // Cash flow totals - Purple with underline
    if (name.includes('free cash flow') ||
        name.includes('net cashflow') ||
        name.includes('net cash from') ||
        name.includes('cashflow from') ||
        name.includes('net increase in cash')) {
      return {
        backgroundColor: '#f3e8ff',
        borderTop: '2px solid #9333ea',
        borderBottom: '1px solid #9333ea',
        fontWeight: 'bold'
      };
    }
    
    // EBT, EBIT - Orange highlight
    if (name.includes('ebit') || name.includes('ebt') || name.includes('income before tax')) {
      return {
        backgroundColor: '#ffedd5',
        borderTop: '1px solid #f97316',
        fontWeight: '600'
      };
    }
    
    return {};
  };

  // Format cell display - FIXED to properly show negative values
  const formatCellDisplay = (value, metricName = '') => {
    if (value === '' || value === null || value === undefined) return '-';
    
    const num = typeof value === 'number' ? value : parseFloat(value);
    if (isNaN(num)) return value;
    
    // Handle tax rate percentage
    if (metricName && metricName.toLowerCase().includes('tax rate')) {
      return `${num.toFixed(2)}%`;
    }
    
    // Handle EPS and Share Price with decimals
    if (metricName && (metricName.toLowerCase().includes('eps') || metricName.toLowerCase().includes('share price'))) {
      return num.toFixed(2);
    }
    
    // For integers - preserve negative sign
    if (num % 1 === 0) {
      const formatted = Math.abs(num).toLocaleString('en-US');
      return num < 0 ? `-${formatted}` : formatted;
    }
    
    // For decimals - preserve negative sign
    const formatted = Math.abs(num).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return num < 0 ? `-${formatted}` : formatted;
  };

  // Handle file upload
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setError('');
    setIsLoading(true);

    try {
      const fileData = await file.arrayBuffer();
      const workbook = XLSX.read(fileData, { type: 'array' });
      
      const statementTypes = {
        'incomestatement': ['income statement', 'income', 'p&l', 'profit and loss'],
        'balancesheet': ['balance sheet', 'balance', 'bs'],
        'cashflow': ['cash flow', 'cashflow', 'cf', 'statement of cash'],
        'shareunitdata': ['share', 'unit data', 'share data']
      };

      let processedStatements = {};

      // Process each sheet
      for (const sheetName of workbook.SheetNames) {
        const sheetLower = sheetName.toLowerCase();
        
        let matchedStatementType = null;
        for (const [statementType, keywords] of Object.entries(statementTypes)) {
          if (keywords.some(keyword => sheetLower.includes(keyword))) {
            matchedStatementType = statementType;
            break;
          }
        }

        if (matchedStatementType) {
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
          const parsedData = parseSheetData(jsonData, matchedStatementType);
          
          if (parsedData && parsedData.rows.length > 0) {
            processedStatements[matchedStatementType] = parsedData.rows;
            if (parsedData.years && parsedData.years.length > 0) {
              setYears(parsedData.years);
            }
          }
        }
      }

      // Update statements
      if (processedStatements.incomestatement) setIncomeStatement(processedStatements.incomestatement);
      if (processedStatements.balancesheet) setBalanceSheet(processedStatements.balancesheet);
      if (processedStatements.cashflow) setCashFlowStatement(processedStatements.cashflow);
      if (processedStatements.shareunitdata) setShareUnitData(processedStatements.shareunitdata);

      if (Object.keys(processedStatements).length > 0) {
        saveAllStatements(false);
        setSuccessMessage(`✅ Imported ${Object.keys(processedStatements).length} statement(s)! Running calculations...`);
        
        setTimeout(() => {
          runAllCalculations();
        }, 500);
      } else {
        setError('No recognized financial statements found in the file');
        setTimeout(() => setError(''), 4000);
      }
      
    } catch (err) {
      console.error('Error parsing Excel file:', err);
      setError('Failed to parse Excel file');
      setTimeout(() => setError(''), 4000);
    } finally {
      setIsLoading(false);
    }
  };

  const parseSheetData = (data, statementType) => {
    if (!data || data.length === 0) return null;

    let headerRowIndex = -1;
    let yearColumns = [];

    for (let i = 0; i < Math.min(20, data.length); i++) {
      const row = data[i];
      if (Array.isArray(row)) {
        const potentialYears = row.slice(1).filter(cell => {
          const cellStr = String(cell).trim();
          return /^(FY)?\d{4}$/.test(cellStr) || /^\d{4}$/.test(cellStr) || /^Dec\s*\d{4}$/i.test(cellStr);
        });
        
        if (potentialYears.length >= 2) {
          headerRowIndex = i;
          yearColumns = row.map((cell, idx) => {
            const cellStr = String(cell).trim();
            if (idx === 0) return 'metric';
            
            // Handle various year formats: "2014", "FY2014", "Dec 2014", "Dec2014"
            if (/^(FY)?\d{4}$/.test(cellStr)) {
              return cellStr.replace('FY', '');
            }
            if (/^Dec\s*\d{4}$/i.test(cellStr)) {
              return cellStr.replace(/^Dec\s*/i, '');
            }
            if (/^\d{4}$/.test(cellStr)) {
              return cellStr;
            }
            
            return null;
          }).filter(Boolean);
          break;
        }
      }
    }

    if (headerRowIndex === -1) return null;

    const extractedYears = yearColumns.filter(y => y !== 'metric');
    const rows = [];

    for (let i = headerRowIndex + 1; i < data.length; i++) {
      const row = data[i];
      if (!Array.isArray(row) || row.length === 0) continue;
      
      const metricName = String(row[0]).trim();
      if (!metricName || metricName === '') continue;

      // Import ALL rows - don't skip anything!
      // (Previously was skipping section headers, but this also skipped real data)

      const values = {};
      extractedYears.forEach((year) => {
        const colIndex = yearColumns.indexOf(year);
        if (colIndex !== -1 && row[colIndex] !== undefined) {
          const value = row[colIndex];
          
          // Handle different value formats
          let numValue;
          if (typeof value === 'number') {
            numValue = value;
          } else if (typeof value === 'string') {
            const cleaned = value.replace(/,/g, '').replace(/[()]/g, '').replace(/\$/g, '').trim();
            numValue = parseFloat(cleaned);
          } else {
            numValue = null;
          }
          
          values[year] = (numValue !== null && !isNaN(numValue)) ? numValue : '';
        } else {
          values[year] = '';
        }
      });

      rows.push({
        id: `${statementType}-metric-${i}`,
        name: metricName,
        values: values
      });
      
      console.log(`Imported row ${i}: ${metricName} with ${Object.keys(values).length} years`);
    }

    console.log(`Total rows imported for ${statementType}:`, rows.length);
    return { rows, years: extractedYears };
  };

  const getStatementRowsForTemplate = (statementKey) => {
    const dataMap = {
      incomestatement: incomeStatement,
      balancesheet: balanceSheet,
      cashflow: cashFlowStatement,
      shareunitdata: shareUnitData
    };
    const rows = dataMap[statementKey];
    if (rows && rows.length > 0) {
      return rows;
    }
    return initializeStatement(statementKey);
  };

  const buildTemplateAoA = (statementKey) => {
    const rows = getStatementRowsForTemplate(statementKey);
    const header = ['Metric', ...years.map(year => `FY${year}`)];
    const body = rows.map(metric => [
      metric.name || '',
      ...years.map(year => {
        const value = metric.values?.[year];
        return value === undefined || value === null ? '' : value;
      })
    ]);
    return [header, ...body];
  };

  const downloadTemplateFile = (format = 'xlsx', statementKey = activeTab) => {
    const sheetName = statementLabels[statementKey] || 'Statement';
    if (!templateEligibleTabs.includes(statementKey) && statementKey !== 'shareunitdata') {
      setError('Template download is available for Income Statement, Balance Sheet, and Cash Flow.');
      setTimeout(() => setError(''), 4000);
      return;
    }
    if (!years || years.length === 0) {
      setError('Please configure years before downloading a template.');
      setTimeout(() => setError(''), 4000);
      return;
    }
    const aoa = buildTemplateAoA(statementKey);
    const worksheet = XLSX.utils.aoa_to_sheet(aoa);
    const fileBase = `${sheetName.replace(/\s+/g, '_')}_Template_${years[0]}-${years[years.length - 1]}`;

    if (format === 'csv') {
      const csv = XLSX.utils.sheet_to_csv(worksheet);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${fileBase}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(link.href), 500);
    } else {
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, worksheet, sheetName);
      XLSX.writeFile(wb, `${fileBase}.xlsx`);
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    
    const exportStatement = (data, sheetName) => {
      const exportData = [];
      const headerRow = ['Metric', ...years.map(y => `FY${y}`)];
      exportData.push(headerRow);
      
      data.forEach(metric => {
        const row = [metric.name, ...years.map(year => metric.values[year] || '')];
        exportData.push(row);
      });
      
      const ws = XLSX.utils.aoa_to_sheet(exportData);
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
    };
    
    exportStatement(incomeStatement, 'Income Statement');
    exportStatement(balanceSheet, 'Balance Sheet');
    exportStatement(cashFlowStatement, 'Cash Flow');
    exportStatement(shareUnitData, 'Share Unit Data');
    
    const fileName = `${companyInfo.name || 'Financial_Statements'}_${new Date().getTime()}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  const currentData = getCurrentStatementData();
  const currentTab = tabs.find(t => t.id === activeTab);
  
  // Handle file selection from modal
  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setShowUploadModal(false);
    setIsLoading(true);
    setError('');

    try {
      let workbook;
      if (file.name?.toLowerCase().endsWith('.csv')) {
        const text = await file.text();
        workbook = XLSX.read(text, { type: 'string' });
      } else {
      const fileData = await file.arrayBuffer();
        workbook = XLSX.read(fileData, { type: 'array' });
      }
      let importedSections = [];
      
      if (selectedUploadType === 'auto') {
        // Auto-detect sheets
        const statementTypes = {
          'incomestatement': ['income statement', 'income', 'p&l', 'profit and loss'],
          'balancesheet': ['balance sheet', 'balance', 'bs'],
          'cashflow': ['cash flow', 'cashflow', 'cf', 'statement of cash'],
          'shareunitdata': ['share', 'unit data', 'share data']
        };

        let processedStatements = {};

        for (const sheetName of workbook.SheetNames) {
          const sheetLower = sheetName.toLowerCase();
          
          let matchedStatementType = null;
          for (const [statementType, keywords] of Object.entries(statementTypes)) {
            if (keywords.some(keyword => sheetLower.includes(keyword))) {
              matchedStatementType = statementType;
              break;
            }
          }

          if (matchedStatementType) {
            const worksheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
            const parsedData = parseSheetData(jsonData, matchedStatementType);
            
            if (parsedData && parsedData.rows.length > 0) {
              processedStatements[matchedStatementType] = parsedData.rows;
              if (parsedData.years && parsedData.years.length > 0) {
                setYears(parsedData.years);
              }
            }
          }
        }

        if (processedStatements.incomestatement) setIncomeStatement(processedStatements.incomestatement);
        if (processedStatements.balancesheet) setBalanceSheet(processedStatements.balancesheet);
        if (processedStatements.cashflow) setCashFlowStatement(processedStatements.cashflow);
        if (processedStatements.shareunitdata) setShareUnitData(processedStatements.shareunitdata);

        if (Object.keys(processedStatements).length > 0) {
          importedSections = Object.keys(processedStatements);
          setSuccessMessage(`✅ Auto-detected and imported ${Object.keys(processedStatements).length} statement(s)!`);
          setTimeout(() => runAllCalculations(), 500);
        } else {
          setError('No recognized sheets found. Please use manual selection.');
          setTimeout(() => setError(''), 4000);
        }
      } else {
        // Manual selection - use first sheet or selected sheet
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
        const parsedData = parseSheetData(jsonData, selectedUploadType);
        
        if (parsedData && parsedData.rows.length > 0) {
          if (parsedData.years && parsedData.years.length > 0) {
            setYears(parsedData.years);
          }
          
          // Update the specific statement
          switch(selectedUploadType) {
            case 'incomestatement':
              setIncomeStatement(parsedData.rows);
              setActiveTab('incomestatement');
              break;
            case 'balancesheet':
              setBalanceSheet(parsedData.rows);
              setActiveTab('balancesheet');
              break;
            case 'cashflow':
              setCashFlowStatement(parsedData.rows);
              setActiveTab('cashflow');
              break;
            case 'shareunitdata':
              setShareUnitData(parsedData.rows);
              setActiveTab('shareunitdata');
              break;
          }
          
          setSuccessMessage(`✅ Imported ${tabs.find(t => t.id === selectedUploadType)?.name}!`);
          setTimeout(() => runAllCalculations(), 500);
        }
        importedSections = [selectedUploadType];
      }
      
      saveAllStatements(false);
      if (importedSections.length) {
        setRecentUploads(prev => {
          const entry = {
            name: file.name,
            type: (file.name.split('.').pop() || file.type || '').toUpperCase(),
            sections: importedSections.map(section => statementLabels[section] || section),
            timestamp: new Date().toISOString()
          };
          return [entry, ...prev].slice(0, 4);
        });
      }
      
    } catch (err) {
      console.error('Error parsing Excel file:', err);
      setError('Failed to parse Excel file');
      setTimeout(() => setError(''), 4000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-full mx-auto">
      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setShowUploadModal(false)}>
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-4">Select Statement Type to Upload</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
              {/* Auto-detect option */}
              <div
                onClick={() => setSelectedUploadType('auto')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedUploadType === 'auto' 
                    ? 'border-blue-600 bg-blue-50' 
                    : 'border-gray-300 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                    <Activity className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-900">Auto-Detect</p>
                    <p className="text-xs text-gray-600">Multi-sheet file</p>
                  </div>
                  {selectedUploadType === 'auto' && (
                    <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-600">System will automatically detect sheet types (Income Statement, Balance Sheet, etc.)</p>
              </div>

              {/* Manual selection options */}
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <div
                    key={tab.id}
                    onClick={() => setSelectedUploadType(tab.id)}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedUploadType === tab.id 
                        ? `border-${tab.color}-600 bg-${tab.color}-50` 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-10 h-10 bg-${tab.color}-100 rounded-lg flex items-center justify-center`}>
                        <Icon className={`h-5 w-5 text-${tab.color}-600`} />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-900">{tab.name}</p>
                        <p className="text-xs text-gray-600">Single sheet</p>
                      </div>
                      {selectedUploadType === tab.id && (
                        <div className={`w-5 h-5 bg-${tab.color}-600 rounded-full flex items-center justify-center`}>
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between items-center">
              <button
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium"
              >
                Cancel
              </button>
              <label className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 cursor-pointer flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Choose File & Upload
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Financial Statements</h1>
          <p className="text-base text-gray-600">
            {companyInfo.name || 'Enter your company financial statements'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              saveAllStatements();
              setIsEditing(false);
              // Reload data to sync state
              setTimeout(() => loadAllStatements(), 100);
            }}
            className={`px-4 py-2 text-white text-sm font-medium rounded hover:bg-blue-700 flex items-center gap-2 shadow-sm ${
              isEditing ? 'bg-blue-600 animate-pulse' : 'bg-blue-500'
            }`}
          >
            <Save className="h-4 w-4" />
            {isEditing ? 'Save Changes' : 'Save All'}
          </button>
          <button
            onClick={runAllCalculations}
            disabled={isCalculating}
            className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700 disabled:bg-gray-400 flex items-center gap-2 shadow-sm"
          >
            <Calculator className="h-4 w-4" />
            {isCalculating ? 'Calculating...' : 'Calculate All Statements'}
          </button>
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded hover:bg-purple-700 flex items-center gap-2"
            disabled={isLoading}
          >
            <Upload className="h-4 w-4" />
            Upload Excel
          </button>
          <button
            onClick={exportToExcel}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded hover:bg-indigo-700 flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export All
          </button>
          <button
            onClick={() => downloadTemplateFile('xlsx')}
            disabled={!templateEligibleTabs.includes(activeTab)}
            className={`px-4 py-2 text-white text-sm font-medium rounded flex items-center gap-2 ${
              templateEligibleTabs.includes(activeTab)
                ? 'bg-cyan-600 hover:bg-cyan-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Download className="h-4 w-4" />
            Template (XLSX)
          </button>
          <button
            onClick={() => downloadTemplateFile('csv')}
            disabled={!templateEligibleTabs.includes(activeTab)}
            className={`px-4 py-2 text-white text-sm font-medium rounded flex items-center gap-2 ${
              templateEligibleTabs.includes(activeTab)
                ? 'bg-teal-500 hover:bg-teal-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Download className="h-4 w-4" />
            Template (CSV)
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded text-sm text-green-800 flex items-center gap-2">
          <Calculator className="h-4 w-4" />
          {successMessage}
        </div>
      )}

      {isCalculating && (
        <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded text-sm text-blue-800 flex items-center gap-2">
          <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          {calculationMessage}
        </div>
      )}

      {recentUploads.length > 0 && (
        <div className="mb-4 bg-white border border-gray-200 rounded p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-900">Recent Imports</h3>
            <span className="text-xs text-gray-500">Showing {recentUploads.length} file{recentUploads.length > 1 ? 's' : ''}</span>
          </div>
          <div className="space-y-2">
            {recentUploads.map((upload, idx) => (
              <div key={`${upload.name}-${idx}`} className="flex flex-wrap items-center gap-3 border border-gray-100 rounded px-3 py-2 bg-gray-50 text-xs">
                <div className="font-semibold text-gray-900">{upload.name}</div>
                {upload.type && (
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold">{upload.type}</span>
                )}
                <span className="text-gray-500">{new Date(upload.timestamp).toLocaleString()}</span>
                <div className="flex flex-wrap gap-1">
                  {upload.sections?.map((section) => (
                    <span key={`${upload.name}-${section}`} className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                      {section}
                    </span>
                  ))}
          </div>
        </div>
            ))}
          </div>
        </div>
      )}

      {/* Company Info */}
      <div className="bg-white border border-gray-200 p-4 mb-4 rounded">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Company Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input
            type="text"
            value={companyInfo.name || ''}
            onChange={(e) => { setCompanyInfo({ ...companyInfo, name: e.target.value }); setIsEditing(true); }}
            className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Company Name"
          />
          <input
            type="text"
            value={companyInfo.industry || ''}
            onChange={(e) => { setCompanyInfo({ ...companyInfo, industry: e.target.value }); setIsEditing(true); }}
            className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Industry"
          />
          <input
            type="text"
            value={companyInfo.ticker || ''}
            onChange={(e) => { setCompanyInfo({ ...companyInfo, ticker: e.target.value }); setIsEditing(true); }}
            className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ticker"
          />
          <input
            type="text"
            value={companyInfo.exchange || ''}
            onChange={(e) => { setCompanyInfo({ ...companyInfo, exchange: e.target.value }); setIsEditing(true); }}
            className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Exchange"
          />
          <input
            type="text"
            value={companyInfo.country || ''}
            onChange={(e) => { setCompanyInfo({ ...companyInfo, country: e.target.value }); setIsEditing(true); }}
            className="px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Country"
          />
        </div>
      </div>

      {/* Auto-Save Notice */}
      <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              <p className="text-sm font-semibold text-blue-900">
                💾 Auto-Save Active: Data saves automatically when you click away from cells or add/remove years
              </p>
            </div>
          </div>
          {isEditing && (
            <div className="px-3 py-1.5 bg-orange-100 border-2 border-orange-300 rounded-lg">
              <p className="text-xs font-bold text-orange-800">
                ⚠️ Unsaved Changes - Click "Save Changes" button
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Fiscal Years Management */}
      <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-bold text-gray-900">Fiscal Years (Master Control)</span>
            <span className="px-2 py-0.5 bg-blue-600 text-white text-xs font-semibold rounded-full">{years.length}</span>
            {forecastYears.length > 0 && (
              <span className="px-2 py-0.5 bg-purple-600 text-white text-xs font-semibold rounded-full">
                {forecastYears.length} Forecast
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => addNewYear(false)}
              className="px-4 py-2 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700 flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Historical Year
            </button>
            <button
              onClick={() => addNewYear(true)}
              className="px-4 py-2 bg-purple-600 text-white text-xs font-semibold rounded-lg hover:bg-purple-700 flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Forecast Year
            </button>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {years.map((year, idx) => {
            const isForecast = forecastYears.includes(year);
            return (
              <div 
                key={year} 
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 hover:border-opacity-80 ${
                  isForecast 
                    ? 'bg-purple-100 border-purple-300 hover:border-purple-400' 
                    : 'bg-white border-blue-200 hover:border-blue-400'
                }`}
              >
                <span className={`text-sm font-bold ${isForecast ? 'text-purple-900' : 'text-gray-900'}`}>
                  FY{year}
                  {isForecast && <span className="ml-1 text-xs text-purple-600">(F)</span>}
                </span>
                {years.length > 1 && (
                  <button
                    onClick={() => removeYear(year)}
                    className="p-1 text-red-500 hover:text-white hover:bg-red-500 rounded"
                    title={`Remove FY${year}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Comprehensive Financial Statements - All Statements Display */}
      <ComprehensiveFinancialStatements forecastYears={forecastYears} />
    </div>
  );
};

export default FinancialStatementsSheet;

