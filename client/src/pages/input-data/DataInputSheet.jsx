import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Upload, Download, Trash2, Plus, Save, Edit, Calculator, Calendar, BarChart3 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocation } from 'react-router-dom';
import { recalculateSection } from '../../utils/financialCalculations';
import { calculateRatiosFromStatements, updateRatiosInStorage } from '../../utils/ratioCalculations';

const DataInputSheet = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [fileToUpload, setFileToUpload] = useState(location.state?.file || null);
  const [companyInfo, setCompanyInfo] = useState({
    name: '',
    industry: '',
    ticker: '',
    exchange: '',
    country: ''
  });

  const [marketData, setMarketData] = useState({
    sharePrice: '',
    changeFromPreviousDay: '',
    percentageChange: '',
    prevClose: '',
    week52Range: '',
    marketCap: ''
  });

  // Standard financial metrics based on the exact format from your image
  const standardMetrics = [
    'intangible assets',
    'Adjusted book value',
    'Interest expense',
    'Capex',
    'Gross profit',
    'DCF',
    'Earnings before interest and tax (EBIT)',
    'Share Price (cents)',
    'Share price (previous day closing price)',
    'Earnings attributable for shareholders',
    'Net profit',
    'Revenue',
    'Equity',
    'Issued Shares',
    'Cash and bank balances',
    'Minority interest',
    'Preferred shares',
    'Net Operating cashflow',
    'Cash generated from operations',
    'Current assets',
    'Current liabilities',
    'Non current liabilities',
    'Trade Receivables',
    'Cost of Sales',
    'Total Inventory',
    'Short term debt',
    'Long term debt',
    'Non current assets',
    'Free Cash Flow',
    'Cash balances',
    'Dividend',
    'Enterprise value (EV)',
    'Tax Rate',
    'Net book value',
    'Invested Capital',
    'EPS'
  ];

  // Initialize with default years to match the image format
  const defaultYears = ['2012', '2013', '2014', '2015', '2016'];

  const [financialData, setFinancialData] = useState([]);
  const [years, setYears] = useState(defaultYears);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationMessage, setCalculationMessage] = useState('');

  // Initialize financial data with standard metrics if empty
  useEffect(() => {
    if (financialData.length === 0) {
      const initialData = standardMetrics.map((metric, idx) => ({
        id: `metric-${idx}`,
        name: metric,
        values: {}
      }));
      
      defaultYears.forEach(year => {
        initialData.forEach(metric => {
          metric.values[year] = '';
        });
      });
      
      setFinancialData(initialData);
      setYears(defaultYears);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load company data on mount
  useEffect(() => {
    loadCompanyData();
    
    // Listen for company switches
    const handleCompanySwitch = () => {
      console.log('📢 Company switched - reloading data input');
      loadCompanyData();
    };
    
    // Listen for financial data updates from other components
    const handleFinancialUpdate = () => {
      loadCompanyData();
    };
    
    window.addEventListener('companySwitched', handleCompanySwitch);
    window.addEventListener('financialDataUpdated', handleFinancialUpdate);
    return () => {
      window.removeEventListener('companySwitched', handleCompanySwitch);
      window.removeEventListener('financialDataUpdated', handleFinancialUpdate);
    };
  }, [user]);
  
  // Reset to default layout
  const resetToDefault = () => {
    if (window.confirm('Reset to default layout?\n\nThis will clear all current data and load the standard 36 metrics with 5 years (FY2012-FY2016).')) {
      const initialData = standardMetrics.map((metric, idx) => ({
        id: `metric-${idx}`,
        name: metric,
        values: {}
      }));
      
      defaultYears.forEach(year => {
        initialData.forEach(metric => {
          metric.values[year] = '';
        });
      });
      
      setFinancialData(initialData);
      setYears(defaultYears);
      setIsEditing(true);
      saveCompanyData(false);
      setSuccessMessage('✅ Reset to default layout with 36 metrics and 5 years!');
      setTimeout(() => setSuccessMessage(''), 4000);
    }
  };

  // Handle file upload from route state
  useEffect(() => {
    if (fileToUpload) {
      const processFile = async () => {
        setError('');
        setIsLoading(true);
        setUploadedFile(fileToUpload);

        try {
          const fileData = await fileToUpload.arrayBuffer();
          const workbook = XLSX.read(fileData, { type: 'array' });
          
          const sheetName = workbook.SheetNames.find(name => 
            name.toLowerCase().includes('data input') || 
            name.toLowerCase().includes('input') ||
            name.toLowerCase().includes('masimba')
          ) || workbook.SheetNames[0];
          
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

          parseExcelData(jsonData);
          setIsEditing(true);
          
        } catch (err) {
          console.error('Error parsing Excel file:', err);
          setError('Failed to parse Excel file. Please ensure it is a valid Excel file.');
        } finally {
          setIsLoading(false);
          setFileToUpload(null); // Clear after processing
        }
      };
      processFile();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileToUpload]);

  const loadCompanyData = () => {
    if (!user?.companyId) return;

    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const company = storedCompanies.find(c => c.id === user.companyId);

    if (company) {
      setCompanyInfo(company.companyInfo || { name: '', industry: '', ticker: '', exchange: '', country: '' });
      setMarketData(company.marketData || { sharePrice: '', changeFromPreviousDay: '', percentageChange: '', prevClose: '', week52Range: '', marketCap: '' });
      
      // Only use saved data if it exists and has content, otherwise initialize with standard metrics
      if (company.financialData && company.financialData.length > 0) {
        setFinancialData(company.financialData);
        setYears(company.years || defaultYears);
      } else {
        // Initialize with standard metrics
        const initialData = standardMetrics.map((metric, idx) => ({
          id: `metric-${idx}`,
          name: metric,
          values: {}
        }));
        
        defaultYears.forEach(year => {
          initialData.forEach(metric => {
            metric.values[year] = '';
          });
        });
        
        setFinancialData(initialData);
        setYears(defaultYears);
      }
    } else {
      // Initialize with company name from user
      setCompanyInfo({
        name: user.companyName || user.username || '',
        industry: '',
        ticker: '',
        exchange: '',
        country: ''
      });
      
      // Initialize with standard metrics
      const initialData = standardMetrics.map((metric, idx) => ({
        id: `metric-${idx}`,
        name: metric,
        values: {}
      }));
      
      defaultYears.forEach(year => {
        initialData.forEach(metric => {
          metric.values[year] = '';
        });
      });
      
      setFinancialData(initialData);
      setYears(defaultYears);
    }
  };

  // Auto-save company data
  const saveCompanyData = (showMessage = true) => {
    if (!user?.companyId) {
      setError('User not authenticated');
      return;
    }

    const companyData = {
      id: user.companyId,
      companyInfo,
      marketData,
      financialData,
      years,
      password: JSON.parse(localStorage.getItem('companies') || '[]').find(c => c.id === user.companyId)?.password || '',
      submittedAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };

    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const companyIndex = storedCompanies.findIndex(c => c.id === user.companyId);
    
    if (companyIndex !== -1) {
      storedCompanies[companyIndex] = companyData;
    } else {
      storedCompanies.push(companyData);
    }
    
    localStorage.setItem('companies', JSON.stringify(storedCompanies));

    if (showMessage) {
      setSuccessMessage('Data saved successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    }
    
    // Dispatch event to notify other components
    const event = new CustomEvent('financialDataUpdated');
    window.dispatchEvent(event);
  };

  // Handle file upload
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setError('');
    setIsLoading(true);
    setUploadedFile(file);

    try {
      const fileData = await file.arrayBuffer();
      const workbook = XLSX.read(fileData, { type: 'array' });
      
      // Check if this is a multi-sheet workbook with statement types
      const statementTypes = {
        'incomestatement': ['income statement', 'income', 'p&l', 'profit and loss'],
        'balancesheet': ['balance sheet', 'balance', 'bs'],
        'cashflow': ['cash flow', 'cashflow', 'cf', 'statement of cash'],
        'shareunitdata': ['share', 'unit data', 'share data'],
        'capital': ['capital', 'equity']
      };

      let processedStatements = {};
      let processedDataInput = false;

      // Process each sheet
      for (const sheetName of workbook.SheetNames) {
        const sheetLower = sheetName.toLowerCase();
        
        // Check if this sheet matches a statement type
        let matchedStatementType = null;
        for (const [statementType, keywords] of Object.entries(statementTypes)) {
          if (keywords.some(keyword => sheetLower.includes(keyword))) {
            matchedStatementType = statementType;
            break;
          }
        }

        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

        if (matchedStatementType) {
          // Parse as financial statement
          const statementData = parseStatementData(jsonData, matchedStatementType);
          if (statementData && statementData.length > 0) {
            processedStatements[matchedStatementType] = statementData;
          }
        } else if (sheetLower.includes('data input') || sheetLower.includes('input') || !processedDataInput) {
          // Parse as data input sheet
          parseExcelData(jsonData);
          processedDataInput = true;
        }
      }

      // Save financial statements if any were found
      if (Object.keys(processedStatements).length > 0) {
        saveFinancialStatements(processedStatements);
        setSuccessMessage(`Successfully imported ${Object.keys(processedStatements).length} financial statement(s)! Running automatic calculations...`);
        
        // Run automatic calculations after a short delay
        setTimeout(() => {
          runAutomaticCalculations();
        }, 500);
      }

      setIsEditing(true);
      
    } catch (err) {
      console.error('Error parsing Excel file:', err);
      setError('Failed to parse Excel file. Please ensure it is a valid Excel file.');
    } finally {
      setIsLoading(false);
    }
  };

  // Parse statement data (Income Statement, Balance Sheet, etc.)
  const parseStatementData = (data, statementType) => {
    if (!data || data.length === 0) return null;

    // Find header row
    let headerRowIndex = -1;
    let yearColumns = [];

    for (let i = 0; i < Math.min(20, data.length); i++) {
      const row = data[i];
      if (Array.isArray(row)) {
        const potentialYears = row.slice(1).filter(cell => {
          const cellStr = String(cell).trim();
          return /^(FY)?\d{4}$/.test(cellStr) || /^\d{4}$/.test(cellStr) || /^Dec\s+\d{4}$/i.test(cellStr);
        });
        
        if (potentialYears.length >= 2) {
          headerRowIndex = i;
          yearColumns = row.map((cell, idx) => {
            const cellStr = String(cell).trim();
            if (idx === 0) return 'metric';
            if (/^(FY)?\d{4}$/.test(cellStr) || /^\d{4}$/.test(cellStr)) {
              return cellStr.replace('FY', '').replace(/^Dec\s+/i, '');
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

    // Parse rows
    for (let i = headerRowIndex + 1; i < data.length; i++) {
      const row = data[i];
      if (!Array.isArray(row) || row.length === 0) continue;
      
      const metricName = String(row[0]).trim();
      if (!metricName || metricName === '') continue;

      // Skip section headers (all caps, long)
      if (metricName.toUpperCase() === metricName && metricName.length > 30 && 
          !metricName.includes('(') && !metricName.includes('/')) {
        continue;
      }

      const values = extractedYears.map((year) => {
        const colIndex = yearColumns.indexOf(year);
        if (colIndex !== -1 && row[colIndex] !== undefined) {
          const value = row[colIndex];
          const numValue = typeof value === 'number' ? value : 
                          typeof value === 'string' ? parseFloat(value.replace(/,/g, '').replace(/[()]/g, '')) : null;
          return isNaN(numValue) ? '' : numValue;
        }
        return '';
      });

      rows.push({
        name: metricName,
        values: values
      });
    }

    return rows;
  };

  // Save financial statements to localStorage
  const saveFinancialStatements = (statements) => {
    if (!user?.companyId) return;
    
    const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
    const companyIndex = storedCompanies.findIndex(c => c.id === user.companyId);
    
    if (companyIndex !== -1) {
      if (!storedCompanies[companyIndex].financialStatements) {
        storedCompanies[companyIndex].financialStatements = {};
      }
      Object.assign(storedCompanies[companyIndex].financialStatements, statements);
      localStorage.setItem('companies', JSON.stringify(storedCompanies));
    }
  };

  // Run automatic calculations on financial statements
  const runAutomaticCalculations = async () => {
    if (!user?.companyId) return;
    
    setIsCalculating(true);
    setCalculationMessage('Running automatic calculations...');
    
    try {
      const storedCompanies = JSON.parse(localStorage.getItem('companies') || '[]');
      const company = storedCompanies.find(c => c.id === user.companyId);
      
      if (company && company.financialStatements) {
        // Run calculations for each statement type
        const statements = company.financialStatements;
        const calculatedStatements = {};
        
        // Calculate Income Statement totals
        if (statements.incomestatement) {
          setCalculationMessage('Calculating Income Statement metrics...');
          await new Promise(resolve => setTimeout(resolve, 300)); // Small delay for UX
          calculatedStatements.incomestatement = recalculateSection('incomestatement', statements.incomestatement);
        }
        
        // Calculate Balance Sheet totals
        if (statements.balancesheet) {
          setCalculationMessage('Calculating Balance Sheet totals...');
          await new Promise(resolve => setTimeout(resolve, 300));
          calculatedStatements.balancesheet = recalculateSection('balancesheet', statements.balancesheet);
        }
        
        // Calculate Cash Flow totals
        if (statements.cashflow) {
          setCalculationMessage('Calculating Cash Flow metrics...');
          await new Promise(resolve => setTimeout(resolve, 300));
          calculatedStatements.cashflow = recalculateSection('cashflow', statements.cashflow);
        }
        
        // Copy other statements as-is
        Object.keys(statements).forEach(key => {
          if (!calculatedStatements[key]) {
            calculatedStatements[key] = statements[key];
          }
        });
        
        // Save calculated statements back
        saveFinancialStatements(calculatedStatements);
        
        // Extract years from any statement
        const anyStatement = Object.values(calculatedStatements)[0];
        const extractedYears = [];
        if (anyStatement && anyStatement.length > 0 && anyStatement[0].values) {
          // Assuming values array corresponds to years
          const firstRow = anyStatement[0];
          if (Array.isArray(firstRow.values)) {
            // If values is an array, years should be separate
            extractedYears.push(...years); // Use existing years
          }
        }
        
        // Calculate all financial ratios
        setCalculationMessage('Calculating financial ratios...');
        await new Promise(resolve => setTimeout(resolve, 300));
        const ratios = calculateRatiosFromStatements(calculatedStatements, extractedYears.length > 0 ? extractedYears : years);
        updateRatiosInStorage(user.companyId, ratios);
        
        setCalculationMessage('✓ All calculations completed successfully!');
        setTimeout(() => {
          setIsCalculating(false);
          setCalculationMessage('');
        }, 2000);
        
        // Show success message
        setSuccessMessage('All financial calculations completed! Derived metrics and ratios have been updated.');
        setTimeout(() => setSuccessMessage(''), 5000);
        
      }
    } catch (err) {
      console.error('Error during automatic calculations:', err);
      setError('Failed to complete automatic calculations. Please try again.');
      setTimeout(() => setError(''), 4000);
      setIsCalculating(false);
      setCalculationMessage('');
    }
  };

  // Parse Excel data into structured format
  const parseExcelData = (data) => {
    if (!data || data.length === 0) {
      setError('Excel file appears to be empty or invalid.');
      return;
    }

    // Find header row (first row with year columns like FY2012, FY2013, etc.)
    let headerRowIndex = -1;
    let yearColumns = [];

    for (let i = 0; i < Math.min(20, data.length); i++) {
      const row = data[i];
      if (Array.isArray(row)) {
        // Look for year patterns (FY2012, FY2013, 2012, etc.)
        const potentialYears = row.slice(1).filter(cell => {
          const cellStr = String(cell).trim();
          return /^(FY)?\d{4}$/.test(cellStr) || /^\d{4}$/.test(cellStr);
        });
        
        if (potentialYears.length >= 2) {
          headerRowIndex = i;
          yearColumns = row.map((cell, idx) => {
            const cellStr = String(cell).trim();
            if (idx === 0) return 'metric';
            if (/^(FY)?\d{4}$/.test(cellStr) || /^\d{4}$/.test(cellStr)) {
              return cellStr.replace('FY', '').replace('FY', ''); // Remove FY prefix
            }
            return null;
          }).filter(Boolean);
          break;
        }
      }
    }

    if (headerRowIndex === -1) {
      setError('Could not find financial data structure. Expected columns with years (e.g., FY2012, FY2013).');
      return;
    }

    // Extract years (remove 'metric' from the array)
    const extractedYears = yearColumns.filter(y => y !== 'metric');
    setYears(extractedYears);

    // Parse financial metrics
    const metrics = [];
    for (let i = headerRowIndex + 1; i < data.length; i++) {
      const row = data[i];
      if (!Array.isArray(row) || row.length === 0) continue;
      
      const metricName = String(row[0]).trim();
      if (!metricName || metricName === '') continue;

      // Skip section headers or empty rows
      if (metricName.toUpperCase() === metricName && metricName.length > 30) {
        continue;
      }

      const metricData = {
        id: `metric-${i}`,
        name: metricName,
        values: {}
      };

      // Extract values for each year
      extractedYears.forEach((year) => {
        const colIndex = yearColumns.indexOf(year);
        if (colIndex !== -1 && row[colIndex] !== undefined) {
          const value = row[colIndex];
          // Try to parse as number
          const numValue = typeof value === 'number' ? value : 
                          typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : null;
          metricData.values[year] = isNaN(numValue) ? '' : numValue;
        } else {
          metricData.values[year] = '';
        }
      });

      metrics.push(metricData);
    }

    setFinancialData(metrics);
    saveCompanyData(false); // Auto-save after parsing
  };

  // Add new metric row
  const addNewMetric = () => {
    const newMetric = {
      id: `metric-${Date.now()}`,
      name: '',
      values: {}
    };
    
    years.forEach(year => {
      newMetric.values[year] = '';
    });

    setFinancialData([...financialData, newMetric]);
    setIsEditing(true);
  };

  // Delete metric row
  const deleteMetric = (id) => {
    const updatedData = financialData.filter(metric => metric.id !== id);
    setFinancialData(updatedData);
    setIsEditing(true);
    saveCompanyData(false);
  };

  // Update metric value
  const updateMetricValue = (metricId, year, value) => {
    setFinancialData(financialData.map(metric => {
      if (metric.id === metricId) {
        // Handle input value processing
        let processedValue = value;
        
        // Trim whitespace
        if (typeof processedValue === 'string') {
          processedValue = processedValue.trim();
        }
        
        // Handle empty or dash
        if (processedValue === '' || processedValue === '-') {
          processedValue = '';
        } 
        // Try to parse as number (handle negatives, decimals, commas)
        else {
          // Remove commas for parsing
          const cleanedValue = String(processedValue).replace(/,/g, '');
          const numValue = parseFloat(cleanedValue);
          
          if (!isNaN(numValue)) {
            processedValue = numValue;
          } else {
            // Keep as string if it's not a valid number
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
    }));
    setIsEditing(true);
  };

  // Update metric name
  const updateMetricName = (metricId, name) => {
    setFinancialData(financialData.map(metric => {
      if (metric.id === metricId) {
        return { ...metric, name };
      }
      return metric;
    }));
    setIsEditing(true);
  };

  // Add new year column with better UX
  const addNewYear = () => {
    const lastYear = years[years.length - 1] || '2020';
    const nextYear = String(parseInt(lastYear) + 1);
    
    // Create a custom modal-like prompt
    const newYear = prompt(
      `➕ Add New Fiscal Year\n\n` +
      `Current years: ${years.join(', ')}\n` +
      `Suggested next year: ${nextYear}\n\n` +
      `Enter the fiscal year (4 digits):`,
      nextYear
    );
    
    if (newYear && /^\d{4}$/.test(newYear)) {
      if (years.includes(newYear)) {
        setError(`❌ FY${newYear} already exists in your timeline`);
        setTimeout(() => setError(''), 4000);
        return;
      }
      
      const sortedYears = [...years, newYear].sort((a, b) => parseInt(a) - parseInt(b));
      setYears(sortedYears);
      
      // Add empty values for all metrics
      setFinancialData(financialData.map(metric => ({
        ...metric,
        values: {
          ...metric.values,
          [newYear]: ''
        }
      })));
      
      setIsEditing(true);
      setSuccessMessage(`✅ FY${newYear} added successfully! You can now enter data for this year.`);
      setTimeout(() => setSuccessMessage(''), 4000);
      saveCompanyData(false);
    } else if (newYear) {
      setError('❌ Invalid year format. Please enter a 4-digit year (e.g., 2024)');
      setTimeout(() => setError(''), 4000);
    }
  };

  // Remove year column with better confirmation
  const removeYear = (yearToRemove) => {
    if (years.length <= 1) {
      setError('⚠️ Cannot remove the last year. At least one fiscal year must remain in your timeline.');
      setTimeout(() => setError(''), 4000);
      return;
    }
    
    const hasData = financialData.some(metric => {
      const value = metric.values[yearToRemove];
      return value !== '' && value !== null && value !== undefined;
    });
    
    const confirmMessage = hasData
      ? `⚠️ WARNING: Remove FY${yearToRemove}?\n\n` +
        `This year contains financial data that will be PERMANENTLY deleted.\n\n` +
        `Are you sure you want to continue?`
      : `Remove FY${yearToRemove}?\n\nThis year has no data entered yet.`;
    
    if (window.confirm(confirmMessage)) {
      const updatedYears = years.filter(year => year !== yearToRemove);
      setYears(updatedYears);
      
      // Remove values for this year from all metrics
      setFinancialData(financialData.map(metric => {
        const updatedValues = { ...metric.values };
        delete updatedValues[yearToRemove];
        return {
          ...metric,
          values: updatedValues
        };
      }));
      
      setIsEditing(true);
      setSuccessMessage(`✅ FY${yearToRemove} removed successfully from your timeline.`);
      setTimeout(() => setSuccessMessage(''), 4000);
      saveCompanyData(false);
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    
    // Prepare data array
    const exportData = [];
    
    // Header row
    const headerRow = ['Metric', ...years.map(y => `FY${y}`)];
    exportData.push(headerRow);
    
    // Data rows
    financialData.forEach(metric => {
      const row = [
        metric.name,
        ...years.map(year => metric.values[year] || '')
      ];
      exportData.push(row);
    });
    
    const ws = XLSX.utils.aoa_to_sheet(exportData);
    XLSX.utils.book_append_sheet(wb, ws, 'Data Input');
    
    // Save file
    const fileName = `${companyInfo.name || 'Financial_Data'}_${new Date().getTime()}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  // Format number for display
  const formatNumber = (value) => {
    if (value === '' || value === null || value === undefined || value === '-') return '-';
    const num = typeof value === 'number' ? value : parseFloat(value);
    if (isNaN(num)) return value;
    return num.toLocaleString('en-US', { 
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
  };

  // Display value in input (show empty if no value, preserve numbers and strings)
  const displayValue = (value) => {
    if (value === '' || value === null || value === undefined) return '';
    // Return as-is for editing, formatting happens on blur/display
    if (typeof value === 'number') {
      return value.toString();
    }
    return value;
  };

  // Format cell value for display (with commas, decimals, percentages)
  const formatCellDisplay = (value, metricName = '') => {
    if (value === '' || value === null || value === undefined) return '-';
    
    const num = typeof value === 'number' ? value : parseFloat(value);
    if (isNaN(num)) return value;
    
    // Handle percentage fields
    if (metricName && metricName.toLowerCase().includes('tax rate')) {
      return `${num.toFixed(2)}%`;
    }
    
    // Handle decimal fields (EPS, Share Price)
    if (metricName && (
      metricName.toLowerCase().includes('eps') || 
      metricName.toLowerCase().includes('share price')
    )) {
      return num.toFixed(2);
    }
    
    // For integers, show with commas but no decimals
    if (num % 1 === 0) {
      return num.toLocaleString('en-US');
    }
    
    // For decimals, show 2 decimal places with commas
    return num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  return (
    <div className="w-full px-6 py-3">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 mb-1">Data Input Sheet</h1>
          <p className="text-sm text-gray-600">
            {companyInfo.name || 'Enter your company financial data'}
          </p>
        </div>
        <div className="flex gap-2">
          {isEditing && (
            <button
              onClick={() => {
                saveCompanyData();
                setIsEditing(false);
              }}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              Save Changes
            </button>
          )}
          <button
            onClick={runAutomaticCalculations}
            disabled={isCalculating}
            className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Calculator className="h-4 w-4" />
            {isCalculating ? 'Calculating...' : 'Run Calculations'}
          </button>
          <button
            onClick={resetToDefault}
            className="px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded hover:bg-orange-700 flex items-center gap-2"
            title="Reset to default layout (36 metrics, 5 years)"
          >
            <Edit className="h-4 w-4" />
            Reset Layout
          </button>
          {financialData.length > 0 && (
            <button
              onClick={exportToExcel}
              className="px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded hover:bg-purple-700 flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export Excel
            </button>
          )}
        </div>
      </div>

      {/* Company Information Section */}
      <div className="bg-white border border-gray-200 p-4 mb-4 rounded">
        <h2 className="text-base font-semibold text-gray-900 mb-3">Company Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Company Name</label>
            <input
              type="text"
              value={companyInfo.name || ''}
              onChange={(e) => {
                setCompanyInfo({ ...companyInfo, name: e.target.value });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter company name"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Industry</label>
            <input
              type="text"
              value={companyInfo.industry || ''}
              onChange={(e) => {
                setCompanyInfo({ ...companyInfo, industry: e.target.value });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter industry"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Ticker Symbol</label>
            <input
              type="text"
              value={companyInfo.ticker || ''}
              onChange={(e) => {
                setCompanyInfo({ ...companyInfo, ticker: e.target.value });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., AAPL"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Exchange</label>
            <input
              type="text"
              value={companyInfo.exchange || ''}
              onChange={(e) => {
                setCompanyInfo({ ...companyInfo, exchange: e.target.value });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., NASDAQ"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Country</label>
            <input
              type="text"
              value={companyInfo.country || ''}
              onChange={(e) => {
                setCompanyInfo({ ...companyInfo, country: e.target.value });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter country"
            />
          </div>
        </div>
      </div>

      {/* Market Data Section */}
      <div className="bg-white border border-gray-200 p-4 mb-4 rounded">
        <h2 className="text-base font-semibold text-gray-900 mb-3">Market Data</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Share Price</label>
            <input
              type="number"
              value={marketData.sharePrice || ''}
              onChange={(e) => {
                setMarketData({ ...marketData, sharePrice: e.target.value });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Change from Previous Day</label>
            <input
              type="number"
              value={marketData.changeFromPreviousDay || ''}
              onChange={(e) => {
                setMarketData({ ...marketData, changeFromPreviousDay: e.target.value });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Percentage Change (%)</label>
            <input
              type="number"
              value={marketData.percentageChange || ''}
              onChange={(e) => {
                setMarketData({ ...marketData, percentageChange: e.target.value });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Previous Close</label>
            <input
              type="number"
              value={marketData.prevClose || ''}
              onChange={(e) => {
                setMarketData({ ...marketData, prevClose: e.target.value });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">52-Week Range</label>
            <input
              type="text"
              value={marketData.week52Range || ''}
              onChange={(e) => {
                setMarketData({ ...marketData, week52Range: e.target.value });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 10.00 - 50.00"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Market Cap</label>
            <input
              type="number"
              value={marketData.marketCap || ''}
              onChange={(e) => {
                setMarketData({ ...marketData, marketCap: e.target.value });
                setIsEditing(true);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>
        </div>
      </div>

      {/* Financial Data Section */}
      <div className="bg-white border-2 border-gray-200 p-4 rounded-xl shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              Historical Financial Data
            </h2>
            <p className="text-xs text-gray-600 mt-1">
              Enter your company's financial metrics for each fiscal year
            </p>
          </div>
          <div className="flex gap-2">
            <label className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 cursor-pointer flex items-center gap-2 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5">
              <Upload className="h-4 w-4" />
              Upload Excel
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
                disabled={isLoading}
              />
            </label>
          </div>
        </div>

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

        {isLoading && (
          <div className="text-center py-8 mb-4">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-sm text-gray-600">Processing Excel file...</p>
          </div>
        )}

        {/* Years Management - Enhanced */}
        {years.length > 0 && (
          <div className="mb-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-bold text-gray-900">Fiscal Years</span>
                <span className="px-2 py-0.5 bg-blue-600 text-white text-xs font-semibold rounded-full">{years.length}</span>
              </div>
              <button
                onClick={addNewYear}
                className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-semibold rounded-lg hover:from-green-600 hover:to-green-700 shadow-md hover:shadow-lg transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
              >
                <Plus className="h-4 w-4" />
                Add New Year
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {years.map((year, idx) => (
                <div 
                  key={year} 
                  className="group relative flex items-center gap-2 px-4 py-2 bg-white rounded-lg border-2 border-blue-200 hover:border-blue-400 hover:shadow-md transition-all"
                >
                  <span className="text-sm font-bold text-gray-900">FY{year}</span>
                  {years.length > 1 && (
                    <button
                      onClick={() => removeYear(year)}
                      className="p-1 text-red-500 hover:text-white hover:bg-red-500 rounded transition-all"
                      title={`Remove FY${year}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {idx === 0 && (
                    <span className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-blue-600 text-white text-[9px] font-bold rounded-full">
                      Start
                    </span>
                  )}
                  {idx === years.length - 1 && idx > 0 && (
                    <span className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-purple-600 text-white text-[9px] font-bold rounded-full">
                      Latest
                    </span>
                  )}
                </div>
              ))}
            </div>
            
            <div className="mt-3 p-2 bg-blue-100 border border-blue-300 rounded">
              <p className="text-[10px] text-blue-800">
                💡 <strong>Tip:</strong> Click "Add New Year" to extend your timeline. Years are automatically sorted chronologically.
              </p>
            </div>
          </div>
        )}

        {/* Financial Data Table - Matching Your Format */}
        <div className="bg-white border border-gray-300 rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  {/* Company Name Header - Top Left Cell - Blue Background, White Text */}
                  <th className="border border-gray-300 px-4 py-2 text-left font-bold bg-blue-900 text-white min-w-[250px] sticky left-0 z-10" style={{ backgroundColor: '#1e40af' }}>
                    <input
                      type="text"
                      value={companyInfo.name || 'OTHER COMPANIES'}
                      onChange={(e) => {
                        setCompanyInfo({ ...companyInfo, name: e.target.value });
                        setIsEditing(true);
                      }}
                      onBlur={() => saveCompanyData(false)}
                      className="w-full px-2 py-1 bg-transparent text-white placeholder-blue-200 border-0 focus:outline-none focus:bg-blue-800 font-bold text-sm uppercase"
                      placeholder="OTHER COMPANIES"
                      style={{ color: 'white', backgroundColor: 'transparent' }}
                    />
                  </th>
                  {/* Fiscal Year Headers - Blue Background, White Text, Centered */}
                  {years.map(year => (
                    <th key={year} className="border border-gray-300 px-3 py-2 text-center font-bold bg-blue-900 text-white min-w-[120px]" style={{ backgroundColor: '#1e40af' }}>
                      FY{year}
                    </th>
                  ))}
                  {/* Actions Column Header */}
                  <th className="border border-gray-300 px-2 py-2 text-center font-bold bg-blue-900 text-white min-w-[50px] sticky right-0 z-10" style={{ backgroundColor: '#1e40af' }}>
                    <Trash2 className="h-3 w-3 mx-auto" style={{ color: 'white' }} />
                  </th>
                </tr>
              </thead>
              <tbody>
                {financialData.map((metric, idx) => (
                  <tr key={metric.id} className="hover:bg-gray-50">
                    {/* Metric Name Column - White Background, Left-Aligned */}
                    <td className="border border-gray-300 px-4 py-2 bg-white text-left sticky left-0 z-10">
                      <input
                        type="text"
                        value={metric.name || ''}
                        onChange={(e) => updateMetricName(metric.id, e.target.value)}
                        onBlur={() => saveCompanyData(false)}
                        className="w-full px-2 py-1 border-0 bg-transparent focus:outline-none focus:bg-gray-100 text-sm text-gray-900"
                        placeholder="Enter metric name"
                      />
                    </td>
                    {/* Data Cells - Right-Aligned Numbers */}
                    {years.map(year => {
                      const cellValue = metric.values[year];
                      const isNegative = typeof cellValue === 'number' && cellValue < 0;
                      const formattedDisplay = formatCellDisplay(cellValue, metric.name);
                      
                      return (
                        <td 
                          key={year} 
                          className="border border-gray-300 px-3 py-2 text-right bg-white"
                        >
                          <input
                            type="text"
                            inputMode="numeric"
                            value={formattedDisplay}
                            onChange={(e) => {
                              const rawValue = e.target.value;
                              updateMetricValue(metric.id, year, rawValue);
                            }}
                            onFocus={(e) => {
                              if (cellValue !== '' && cellValue !== null && cellValue !== undefined) {
                                const num = typeof cellValue === 'number' ? cellValue : parseFloat(cellValue);
                                if (!isNaN(num)) {
                                  e.target.value = num.toString();
                                }
                              }
                            }}
                            onBlur={(e) => {
                              saveCompanyData(false);
                              const val = e.target.value;
                              if (val === '' || val === '-' || val.trim() === '') {
                                updateMetricValue(metric.id, year, '');
                                return;
                              }
                              
                              const cleanedVal = val.replace(/,/g, '').replace(/%/g, '').trim();
                              
                              if (cleanedVal !== '' && !isNaN(parseFloat(cleanedVal))) {
                                const numVal = parseFloat(cleanedVal);
                                updateMetricValue(metric.id, year, numVal);
                              } else {
                                updateMetricValue(metric.id, year, '');
                              }
                            }}
                            className="w-full px-2 py-1 border-0 bg-transparent text-right focus:outline-none focus:bg-blue-50 text-sm"
                            style={{ 
                              textAlign: 'right',
                              color: isNegative ? '#dc2626' : '#000000'
                            }}
                            placeholder="-"
                          />
                        </td>
                      );
                    })}
                    {/* Delete Button Column */}
                    <td className="border border-gray-300 px-2 py-2 bg-white text-center sticky right-0 z-10">
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete "${metric.name || 'this metric'}"?`)) {
                            deleteMetric(metric.id);
                          }
                        }}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Delete row"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {/* Empty state */}
                {financialData.length === 0 && (
                  <tr>
                    <td colSpan={years.length + 2} className="border border-gray-300 px-4 py-8 text-center bg-white">
                      <div className="space-y-2">
                        <p className="font-medium text-gray-900">No financial data entered yet.</p>
                        <p className="text-xs text-gray-600">Click "Add New Metric Row" below to add your first metric.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {/* Table Footer */}
          <div className="p-3 bg-gray-50 border-t border-gray-300 flex items-center justify-between">
            <button
              onClick={addNewMetric}
              className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded hover:bg-green-700 flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add New Metric Row
            </button>
            {isEditing && (
              <span className="text-xs text-orange-600 flex items-center gap-2">
                <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
                You have unsaved changes
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataInputSheet;
